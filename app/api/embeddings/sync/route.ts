import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

// Verify required env variables
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

export async function POST(req: Request) {
  try {
    if (!GEMINI_API_KEY) {
      return NextResponse.json({ error: 'GEMINI_API_KEY is not configured' }, { status: 500 });
    }

    const authHeader = req.headers.get('authorization');
    const cronSecret = process.env.CRON_SECRET;
    
    // Simple protection: either a cron secret or an authenticated admin session
    let isAdmin = false;
    
    if (authHeader === `Bearer ${cronSecret}`) {
      isAdmin = true;
    } else {
      const supabase = await createClient();
      const { data: { user } } = await supabase.auth.getUser();
      
      if (user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', user.id)
          .single();
          
        if (profile?.role === 'admin' || profile?.role === 'agent') {
          isAdmin = true;
        }
      }
    }

    if (!isAdmin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Since we need to bypass RLS to read all and insert into kb_embeddings,
    // we should technically use the service_role key here if we are a cron job.
    // For this implementation, we will use the user's session which already has admin rights
    // based on our RLS policies (admins can read all articles, agents can read all).
    const supabase = await createClient();

    // 1. Fetch articles
    const { data: articles, error: articlesError } = await supabase
      .from('kb_articles')
      .select('id, title, content, is_published, metadata')
      .eq('is_published', true);

    if (articlesError) throw articlesError;

    // 2. Fetch FAQs
    const { data: faqs, error: faqsError } = await supabase
      .from('faqs')
      .select('id, question, answer, is_published')
      .eq('is_published', true);

    if (faqsError) throw faqsError;

    const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
    const embeddingModel = genAI.getGenerativeModel({ model: 'gemini-embedding-001' });

    let processedCount = 0;
    const errors: any[] = [];

    // Process Articles
    for (const article of articles || []) {
      try {
        const textToEmbed = `Title: ${article.title}\n\nContent: ${article.content}`;
        const result = await embeddingModel.embedContent(textToEmbed);
        const embedding = result.embedding.values;

        // Upsert embedding
        const { error: upsertError } = await supabase
          .from('kb_embeddings')
          .upsert({
            content_type: 'article',
            content_id: article.id,
            embedding,
            chunk_text: textToEmbed.substring(0, 4000), // store a snippet for reference if needed
          }, { onConflict: 'content_type, content_id' });

        if (upsertError) throw upsertError;
        processedCount++;
      } catch (err: any) {
        errors.push({ id: article.id, type: 'article', error: err.message });
      }
    }

    // Process FAQs
    for (const faq of faqs || []) {
      try {
        const textToEmbed = `Question: ${faq.question}\n\nAnswer: ${faq.answer}`;
        const result = await embeddingModel.embedContent(textToEmbed);
        const embedding = result.embedding.values;

        // Upsert embedding
        const { error: upsertError } = await supabase
          .from('kb_embeddings')
          .upsert({
            content_type: 'faq',
            content_id: faq.id,
            embedding,
            chunk_text: textToEmbed,
          }, { onConflict: 'content_type, content_id' });

        if (upsertError) throw upsertError;
        processedCount++;
      } catch (err: any) {
        errors.push({ id: faq.id, type: 'faq', error: err.message });
      }
    }

    return NextResponse.json({
      success: true,
      processed: processedCount,
      errors: errors.length > 0 ? errors : undefined
    });

  } catch (error: any) {
    console.error('Embedding sync error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
