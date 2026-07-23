"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  MessageSquare,
  AlertTriangle,
  Users,
  ExternalLink,
  X,
  Loader2,
  MessageCircle,
  RefreshCw,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";

// ─── Types ───────────────────────────────────────────────────────────────────

interface EscalatedSession {
  id: string;
  visitor_id: string;
  started_at: string;
  ticket: {
    id: string;
    ticket_number: number;
    subject: string;
    status: string;
  } | null;
  user: {
    full_name: string | null;
  } | null;
  chat_messages: {
    role: "user" | "assistant";
    content: string;
    created_at: string;
  }[];
}

export default function AdminChatbotPage() {
  const router = useRouter();
  const [allSessions, setAllSessions] = useState<EscalatedSession[]>([]);
  const [escalatedSessions, setEscalatedSessions] = useState<EscalatedSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSession, setSelectedSession] = useState<EscalatedSession | null>(null);

  useEffect(() => {
    fetchSessions();

    // Auto-polling every 3 seconds for new chat sessions
    const interval = setInterval(() => {
      fetchSessions(false);
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  async function fetchSessions(showLoading = true) {
    if (showLoading) setLoading(true);
    const supabase = createClient();

    // Check user role permission
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      const { data: prof } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single();

      if (
        prof &&
        !["admin", "supervisor", "support_agent", "agent"].includes(prof.role)
      ) {
        router.push(
          prof.role === "kb_editor" ? "/dashboard/kb" : "/dashboard/tickets"
        );
        return;
      }
    }

    // Fetch Chat sessions with tickets & profile full_name
    const { data: sessions, error } = await supabase
      .from("chat_sessions")
      .select(`
        id,
        visitor_id,
        started_at,
        ticket:tickets!chat_sessions_escalated_to_ticket_id_fkey(id, ticket_number, subject, status),
        user:profiles(full_name),
        chat_messages(role, content, created_at)
      `)
      .order("started_at", { ascending: false });

    if (error) {
      console.error("Error fetching chat sessions:", error);
    }

    const formattedSessions = (sessions || []).map((s: any) => ({
      ...s,
      user: Array.isArray(s.user) ? s.user[0] : s.user,
      ticket: Array.isArray(s.ticket) ? s.ticket[0] : s.ticket,
      chat_messages: (s.chat_messages || []).sort(
        (a: any, b: any) =>
          new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
      ),
    })) as EscalatedSession[];

    setAllSessions(formattedSessions);
    setEscalatedSessions(formattedSessions.filter((s) => s.ticket !== null));
    if (showLoading) setLoading(false);
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-4rem)]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <span className="ml-3 text-muted-foreground">
          Chargement des conversations du Chatbot...
        </span>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <MessageCircle className="h-6 w-6 text-amber-500" />
            Conversations & Escalades du Chatbot IA
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Historique en temps réel de toutes les sessions de chat avec l'IA.
          </p>
        </div>
        <button
          onClick={() => fetchSessions(true)}
          className="flex items-center gap-2 text-xs border border-border px-3 py-2 rounded-lg bg-card hover:bg-secondary transition-colors"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Rafraîchir
        </button>
      </div>

      {/* ALL CHATS SECTION */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-sm">
        <h2 className="text-xl font-bold text-white mb-2 flex items-center gap-2">
          <MessageCircle className="w-5 h-5 text-amber-500" />
          Toutes les conversations du Chatbot
        </h2>
        <p className="text-sm text-slate-400 mb-6">
          Historique de toutes les sessions de chat avec l'IA.
        </p>

        {allSessions.length === 0 ? (
          <div className="text-center py-12 border-2 border-dashed border-slate-800 rounded-lg">
            <MessageSquare className="w-8 h-8 text-slate-600 mx-auto mb-3" />
            <p className="text-slate-400">Aucune session pour le moment.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {allSessions.map((session) => (
              <div
                key={session.id}
                className="p-4 border border-slate-800 rounded-lg hover:border-slate-700 hover:bg-slate-800/50 transition-colors cursor-pointer"
                onClick={() => setSelectedSession(session)}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center">
                      <Users className="w-4 h-4 text-slate-400" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-200">
                        {session.user?.full_name || "Visiteur"}
                      </p>
                      <p className="text-xs text-slate-500">
                        {new Date(session.started_at).toLocaleString("fr-FR")}
                      </p>
                    </div>
                  </div>
                  {session.ticket && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-500/20 text-amber-400 border border-amber-500/30">
                      Ticket #{session.ticket.ticket_number}
                    </span>
                  )}
                </div>

                <div className="bg-slate-950 p-3 rounded-md border border-slate-800 h-24 overflow-hidden relative">
                  <div className="absolute inset-0 bg-gradient-to-b from-transparent to-slate-950 pointer-events-none" />
                  {session.chat_messages.slice(0, 2).map((msg, i) => (
                    <div key={i} className="mb-2">
                      <span
                        className={`text-xs font-semibold mr-2 ${
                          msg.role === "user"
                            ? "text-indigo-400"
                            : "text-amber-400"
                        }`}
                      >
                        {msg.role === "user" ? "User:" : "IA:"}
                      </span>
                      <span className="text-xs text-slate-300 line-clamp-1">
                        {msg.content}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ESCALATED CHATS SECTION */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-sm">
        <h2 className="text-xl font-bold text-white mb-2 flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-amber-500" />
          Chatbot IA — Questions non résolues (Escaladées)
        </h2>
        <p className="text-sm text-slate-400 mb-6">
          Conversations où le chatbot IA n'a pas pu aider l'utilisateur et a dû créer un ticket.
        </p>

        {escalatedSessions.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 text-muted-foreground border border-dashed border-border rounded-lg bg-secondary/10">
            <MessageSquare className="h-10 w-10 opacity-20 mb-2" />
            <p className="text-sm">Aucune session escaladée pour le moment.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-xs uppercase bg-secondary/50 text-muted-foreground border-b border-border">
                <tr>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Visiteur / Utilisateur</th>
                  <th className="px-4 py-3">Dernière Question</th>
                  <th className="px-4 py-3">Ticket Associé</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {escalatedSessions.map((session) => {
                  const lastUserMsg =
                    [...session.chat_messages]
                      .reverse()
                      .find((m) => m.role === "user")?.content || "Aucun message";

                  return (
                    <tr
                      key={session.id}
                      className="hover:bg-secondary/20 transition-colors"
                    >
                      <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">
                        {new Date(session.started_at).toLocaleDateString("fr-FR")}
                      </td>
                      <td className="px-4 py-3 font-medium">
                        {session.user?.full_name ||
                          `Visitor (${session.visitor_id.slice(0, 8)})`}
                      </td>
                      <td className="px-4 py-3 max-w-xs truncate text-muted-foreground">
                        {lastUserMsg}
                      </td>
                      <td className="px-4 py-3">
                        {session.ticket ? (
                          <Link
                            href={`/dashboard/tickets/${session.ticket.id}`}
                            className="inline-flex items-center gap-1 text-primary hover:underline font-semibold"
                          >
                            #{session.ticket.ticket_number} - {session.ticket.subject}
                            <ExternalLink className="h-3 w-3" />
                          </Link>
                        ) : (
                          <span className="text-muted-foreground">Aucun</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          onClick={() => setSelectedSession(session)}
                          className="px-3 py-1.5 rounded-lg border border-border text-xs hover:bg-secondary hover:text-foreground transition-all"
                        >
                          Voir l'historique
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Chat History Modal */}
      {selectedSession && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setSelectedSession(null)}
          />
          <div className="relative w-full max-w-2xl mx-4 rounded-xl border border-border bg-card shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-border">
              <div>
                <h3 className="font-bold text-foreground">
                  Historique du Chatbot
                </h3>
                <p className="text-xs text-muted-foreground">
                  Session du{" "}
                  {new Date(selectedSession.started_at).toLocaleString("fr-FR")}
                </p>
              </div>
              <button
                onClick={() => setSelectedSession(null)}
                className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Chat Messages */}
            <div className="px-6 py-4 max-h-96 overflow-y-auto space-y-4 bg-secondary/10">
              {selectedSession.chat_messages.map((msg, index) => {
                const isAssistant = msg.role === "assistant";
                return (
                  <div
                    key={index}
                    className={`flex ${
                      isAssistant ? "justify-start" : "justify-end"
                    }`}
                  >
                    <div
                      className={`max-w-[80%] rounded-lg px-4 py-2.5 text-sm shadow-sm ${
                        isAssistant
                          ? "bg-card border border-border text-foreground"
                          : "bg-primary text-primary-foreground"
                      }`}
                    >
                      <p className="font-semibold text-[10px] uppercase tracking-wider mb-1 opacity-70">
                        {isAssistant ? "Chatbot IA" : "Utilisateur"}
                      </p>
                      <p className="leading-relaxed">{msg.content}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between px-6 py-4 border-t border-border bg-secondary/20">
              {selectedSession.ticket && (
                <Link
                  href={`/dashboard/tickets/${selectedSession.ticket.id}`}
                  className="inline-flex items-center gap-1.5 text-sm text-primary hover:underline font-semibold"
                >
                  Ouvrir le ticket #{selectedSession.ticket.ticket_number}
                  <ExternalLink className="h-4 w-4" />
                </Link>
              )}
              <button
                onClick={() => setSelectedSession(null)}
                className="px-4 py-2 rounded-lg bg-secondary text-sm font-medium hover:bg-secondary/80 transition-colors ml-auto text-foreground"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
