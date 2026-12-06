"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  MessageCircle,
  X,
  Send,
  Sparkles,
  Bot,
  User,
  Ticket,
  Minimize2,
  Loader2,
} from "lucide-react";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

const SUGGESTED_QUESTIONS = [
  "How do I connect via SSH?",
  "What GPUs are available?",
  "How is billing calculated?",
  "How to fix CUDA OOM errors?",
];

// Simulated session ID for this widget instance
function getSessionId() {
  if (typeof window === "undefined") {
    return "default-session";
  }

  let sessionId = localStorage.getItem("chat-session-id");

  if (!sessionId) {
    sessionId = crypto.randomUUID();
    localStorage.setItem("chat-session-id", sessionId);
  }

  return sessionId;
}

interface AIChatWidgetProps {
  initialOpen?: boolean;
  isEmbedded?: boolean;
}

export default function AIChatWidget({ initialOpen = false, isEmbedded = false }: AIChatWidgetProps = {}) {
  const [isOpen, setIsOpen] = useState(initialOpen);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [sessionId] = useState(getSessionId);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const [isLoadingHistory, setIsLoadingHistory] = useState(false);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  useEffect(() => {
    if (isOpen) {
      if (inputRef.current) {
        inputRef.current.focus();
      }
      
      // Fetch history if messages are empty
      if (messages.length === 0 && !isLoadingHistory) {
        setIsLoadingHistory(true);
        fetch(`/api/chat/sessions/${sessionId}/messages`)
          .then((res) => res.json())
          .then((data) => {
            if (data && Array.isArray(data) && data.length > 0) {
              setMessages(
                data.map((m: any) => ({
                  role: m.role,
                  content: m.content,
                  timestamp: new Date(m.created_at || Date.now()),
                }))
              );
            }
          })
          .catch((err) => console.error("[AIChatWidget] Error loading history:", err))
          .finally(() => setIsLoadingHistory(false));
      }
    }
  }, [isOpen, sessionId]);

  const sendMessage = async (contentToSend?: string) => {
    const messageText = contentToSend || input;
    if (!messageText.trim() || isTyping) return;

    const userMessage: ChatMessage = {
      role: "user",
      content: messageText.trim(),
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    if (!contentToSend) setInput("");
    setIsTyping(true);

    try {
      const response = await fetch(`/api/chat/sessions/${sessionId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: messageText.trim(),
          history: messages,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let assistantMessageContent = "";

      const assistantMessagePlaceholder: ChatMessage = {
        role: "assistant",
        content: "",
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, assistantMessagePlaceholder]);

      if (reader) {
        let sseBuffer = "";
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          sseBuffer += decoder.decode(value, { stream: true });
          const lines = sseBuffer.split("\n\n");
          sseBuffer = lines.pop() || "";

          for (const line of lines) {
            if (line.startsWith("data: ")) {
              const dataStr = line.slice(6);
              if (dataStr === "[DONE]") continue;

              try {
                const parsed = JSON.parse(dataStr);
                if (parsed.text) {
                  assistantMessageContent += parsed.text;
                  setMessages((prev) => {
                    const newMsgs = [...prev];
                    const lastIdx = newMsgs.length - 1;
                    const lastMsg = newMsgs[lastIdx];
                    if (lastMsg && lastMsg.role === "assistant") {
                      newMsgs[lastIdx] = {
                        ...lastMsg,
                        content: assistantMessageContent,
                      };
                    }
                    return newMsgs;
                  });
                }
              } catch (e) {
                console.error("JSON parse error in SSE chunk", e);
              }
            }
          }
        }
      }
    } catch (error) {
      console.error("Chat API error:", error);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "Désolé, une erreur s'est produite lors de la connexion au serveur AI. Veuillez réessayer.",
          timestamp: new Date(),
        },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage();
  };

  return (
    <>
      {/* Floating Trigger Button (only if not embedded) */}
      {!isEmbedded && !isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-xl shadow-primary/25 transition-all duration-300 hover:scale-110 hover:bg-primary/90 focus:outline-none focus:ring-4 focus:ring-primary/30"
          aria-label="Open AI Chat Assistant"
        >
          <Sparkles className="h-6 w-6" />
          <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-4 w-4 bg-emerald-400 border-2 border-primary" />
          </span>
        </button>
      )}

      {/* Chat panel */}
      {(isOpen || isEmbedded) && (
        <div
          className={`${
            isEmbedded
              ? "w-full h-full flex flex-col bg-card"
              : "fixed bottom-6 right-6 z-50 flex w-[400px] max-w-[calc(100vw-2rem)] flex-col rounded-2xl border border-border bg-card shadow-2xl shadow-black/30 overflow-hidden"
          }`}
          style={!isEmbedded ? { height: "min(600px, calc(100vh - 6rem))" } : {}}
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-border bg-gradient-to-r from-primary/10 via-primary/5 to-transparent px-4 py-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/20 border border-primary/30">
                <Sparkles className="h-4 w-4 text-primary" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-foreground">AI Assistant</h3>
                <p className="text-[10px] text-muted-foreground">Powered by MyDGX Knowledge Base</p>
              </div>
            </div>
            {!isEmbedded && (
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setIsOpen(false)}
                  className="rounded-lg p-1.5 text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
                  aria-label="Close chat"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
            {messages.length === 0 && (
              <div className="text-center py-8">
                <div className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 border border-primary/20 mb-4">
                  <Bot className="h-7 w-7 text-primary" />
                </div>
                <h4 className="text-sm font-semibold text-foreground mb-1">
                  Hi! I&apos;m the MyDGX AI Assistant
                </h4>
                <p className="text-xs text-muted-foreground mb-6 max-w-[250px] mx-auto">
                  Ask me about GPU instances, pricing, setup guides, or anything else.
                </p>

                {/* Suggested questions */}
                <div className="space-y-2">
                  {SUGGESTED_QUESTIONS.map((q) => (
                    <button
                      key={q}
                      onClick={() => sendMessage(q)}
                      className="w-full rounded-lg border border-border bg-secondary/30 px-3 py-2 text-left text-xs text-muted-foreground transition-all hover:bg-secondary hover:text-foreground hover:border-primary/20"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((msg, i) => (
              <div
                key={i}
                className={`flex gap-2.5 ${msg.role === "user" ? "flex-row-reverse" : ""}`}
              >
                <div
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${msg.role === "assistant"
                    ? "bg-primary/20 text-primary"
                    : "bg-secondary text-muted-foreground"
                    }`}
                >
                  {msg.role === "assistant" ? (
                    <Bot className="h-3.5 w-3.5" />
                  ) : (
                    <User className="h-3.5 w-3.5" />
                  )}
                </div>
                <div
                  className={`max-w-[80%] rounded-xl px-3.5 py-2.5 text-sm leading-relaxed ${msg.role === "assistant"
                    ? "bg-secondary/50 text-foreground border border-border"
                    : "bg-primary text-primary-foreground whitespace-pre-wrap"
                    }`}
                >
                  {msg.role === "assistant" ? (
                    <ReactMarkdown
                      remarkPlugins={[remarkGfm]}
                      components={{
                        h1: ({ children }) => (
                          <h1 className="text-base font-semibold text-foreground mt-3 mb-1.5 first:mt-0">
                            {children}
                          </h1>
                        ),
                        h2: ({ children }) => (
                          <h2 className="text-sm font-semibold text-foreground mt-3 mb-1.5 first:mt-0">
                            {children}
                          </h2>
                        ),
                        h3: ({ children }) => (
                          <h3 className="text-sm font-semibold text-foreground mt-2.5 mb-1 first:mt-0">
                            {children}
                          </h3>
                        ),
                        p: ({ children }) => (
                          <p className="mb-2 last:mb-0">{children}</p>
                        ),
                        ul: ({ children }) => (
                          <ul className="list-disc pl-4 mb-2 space-y-1 last:mb-0">
                            {children}
                          </ul>
                        ),
                        ol: ({ children }) => (
                          <ol className="list-decimal pl-4 mb-2 space-y-1 last:mb-0">
                            {children}
                          </ol>
                        ),
                        li: ({ children }) => (
                          <li className="leading-relaxed">{children}</li>
                        ),
                        strong: ({ children }) => (
                          <strong className="font-semibold text-foreground">
                            {children}
                          </strong>
                        ),
                        pre: ({ children }) => (
                          <pre className="bg-background/90 border border-border rounded-lg p-2.5 my-2 overflow-x-auto text-xs font-mono">
                            {children}
                          </pre>
                        ),
                        code: ({ className, children, ...props }) => {
                          const isBlock = Boolean(className);
                          return isBlock ? (
                            <code className={`${className} font-mono text-xs`} {...props}>
                              {children}
                            </code>
                          ) : (
                            <code
                              className="bg-background/80 border border-border rounded px-1.5 py-0.5 text-xs font-mono"
                              {...props}
                            >
                              {children}
                            </code>
                          );
                        },
                        a: ({ href, children }) => (
                          <a
                            href={href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-primary underline underline-offset-2 hover:opacity-80"
                          >
                            {children}
                          </a>
                        ),
                      }}
                    >
                      {msg.content}
                    </ReactMarkdown>
                  ) : (
                    msg.content
                  )}
                </div>
              </div>
            ))}

            {/* Typing indicator */}
            {isTyping && (
              <div className="flex gap-2.5">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/20 text-primary">
                  <Bot className="h-3.5 w-3.5" />
                </div>
                <div className="rounded-xl bg-secondary/50 border border-border px-4 py-3">
                  <div className="flex items-center gap-1.5">
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />
                    <span className="text-xs text-muted-foreground">Thinking...</span>
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Footer */}
          <div className="border-t border-border p-3">
            {/* Escalation button */}
            {messages.length > 2 && (
              <div className="mb-2">
                <Link
                  href={`/support/tickets/new?sessionId=${sessionId}`}
                  className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-border bg-secondary/30 px-3 py-2 text-xs font-medium text-muted-foreground transition-all hover:bg-secondary hover:text-foreground hover:border-primary/20"
                >
                  <Ticket className="h-3.5 w-3.5" />
                  Create a support ticket instead
                </Link>
              </div>
            )}

            <form onSubmit={handleSubmit} className="flex items-center gap-2">
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask a question..."
                className="flex-1 h-10 rounded-lg border border-border bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50"
                disabled={isTyping}
              />
              <button
                type="submit"
                disabled={!input.trim() || isTyping}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground transition-all hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
