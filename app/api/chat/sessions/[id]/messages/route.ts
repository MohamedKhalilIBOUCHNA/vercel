import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: sessionId } = await params;
    const supabase = await createClient();
    const { data: messages, error } = await supabase
      .from("chat_messages")
      .select("role, content, created_at")
      .eq("session_id", sessionId)
      .order("created_at", { ascending: true });

    if (error) throw error;
    return NextResponse.json(messages || []);
  } catch (error: any) {
    console.error("Error fetching chat history:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  console.log("=== CHAT ROUTE CALLED ===");
  try {
    if (!GEMINI_API_KEY) {
      return NextResponse.json({ error: 'GEMINI_API_KEY not configured' }, { status: 500 });
    }

    const body = await req.json();

    const { message, history = [] } = body;
    const { id: sessionId } = await params;

    if (!message) {
      return NextResponse.json({ error: 'Message is required' }, { status: 400 });
    }
    ;
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    // Ensure session exists
    await supabase.from("chat_sessions").upsert({ 
      id: sessionId,
      user_id: user?.id || null,
      visitor_id: user?.id || sessionId 
    }, { onConflict: "id" });

    // Save user message
    const { error: userMessageError } = await supabase
      .from("chat_messages")
      .insert({
        session_id: sessionId,
        role: "user",
        content: message,
      });

    if (userMessageError) {
      console.error("Error saving user message:", userMessageError);
    }
    const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);

    // 1. Generate embedding for user's query
    const embeddingModel = genAI.getGenerativeModel({
      model: "gemini-embedding-001",
    }); const embedResult = await embeddingModel.embedContent(message);
    const queryEmbedding = embedResult.embedding.values;

    // 2. Perform similarity search in Supabase using pgvector
    // This requires a match_kb_embeddings RPC function in the database
    const { data: similarContexts, error: matchError } = await supabase.rpc('match_kb_embeddings', {
      query_embedding: queryEmbedding,
      match_threshold: 0.45,
      match_count: 5 // Get top 5 most relevant chunks
    });
    if (matchError) {
      throw matchError;
    }
    let contextText = "";
    if (similarContexts && similarContexts.length > 0) {
      contextText = "Relevant context from the knowledge base and FAQ:\n\n";
      similarContexts.forEach((ctx: any, index: number) => {
        contextText += `--- Context Snippet ${index + 1} ---\n${ctx.chunk_text}\n\n`;
      });
    }

    // 3. Construct the prompt for Gemini
    const systemInstruction = `You are a helpful, professional AI support assistant for mydgx.ma (a premium GPU cloud platform in Morocco).
Your goal is to help users troubleshoot issues, understand pricing, and configure their GPU instances (like RTX A6000, L40S, DGX A100).
Always base your answers primarily on the "Relevant context" provided. If the context does not contain the answer, you can use your general knowledge but clarify that it is not from official documentation.
Be concise, polite, and use markdown formatting (like code blocks for commands) where appropriate.
If the user asks a complex question that isn't answered in the context, suggest they create a support ticket.
Never invent pricing or GPU models that are not listed in the context.`;

    const chatModel = genAI.getGenerativeModel({
      model: 'gemini-3.5-flash-lite',
      systemInstruction: systemInstruction,
    });

    // Format and sanitize history for Gemini SDK (must start with 'user' and alternate roles)
    const formattedHistory: { role: 'user' | 'model'; parts: { text: string }[] }[] = [];
    for (const msg of history) {
      if (!msg?.content || typeof msg.content !== 'string' || !msg.content.trim()) continue;
      const role: 'user' | 'model' = msg.role === 'user' ? 'user' : 'model';
      if (formattedHistory.length === 0 && role !== 'user') continue;
      const prev = formattedHistory[formattedHistory.length - 1];
      if (prev && prev.role === role) {
        prev.parts[0].text += `\n\n${msg.content.trim()}`;
      } else {
        formattedHistory.push({
          role,
          parts: [{ text: msg.content.trim() }],
        });
      }
    }

    // Add context to the latest message implicitly
    let promptText = message;
    if (contextText) {
      promptText = `User Question: ${message}\n\n${contextText}`;
    }

    const chat = chatModel.startChat({
      history: formattedHistory,
    });

    // 4. Stream response using Server-Sent Events (SSE)
    const resultStream = await chat.sendMessageStream([{ text: promptText }]);
    const stream = new ReadableStream({
      async start(controller) {
        try {
          let fullResponse = "";
          for await (const chunk of resultStream.stream) {
            const chunkText = chunk.text();
            if (chunkText) {
              // SSE format requires "data: <payload>\n\n"
              fullResponse += chunkText;
              controller.enqueue(new TextEncoder().encode(`data: ${JSON.stringify({ text: chunkText })}\n\n`));
            }
          }
          await supabase.from("chat_messages").insert({
            session_id: sessionId,
            role: "assistant",
            content: fullResponse,
          });
          controller.enqueue(new TextEncoder().encode('data: [DONE]\n\n'));
          controller.close();
        } catch (error) {
          controller.error(error);
        }
      }
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    });

  } catch (error: any) {
    console.error('Chat endpoint error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
