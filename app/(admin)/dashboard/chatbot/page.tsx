"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  MessageSquare,
  Bot,
  AlertTriangle,
  Users,
  Search,
  ExternalLink,
  X,
  Loader2,
  CheckCircle2,
  Clock,
  Sparkles,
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
    email?: string | null;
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
  const [loading, setLoading] = useState(true);
  const [selectedSession, setSelectedSession] = useState<EscalatedSession | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<"all" | "escalated" | "resolved">("all");

  useEffect(() => {
    fetchSessions();
  }, []);

  async function fetchSessions() {
    setLoading(true);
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

    // Fetch Chat sessions with user profile & ticket details
    const { data: sessions, error } = await supabase
      .from("chat_sessions")
      .select(`
        id,
        visitor_id,
        started_at,
        ticket:tickets!chat_sessions_escalated_to_ticket_id_fkey(id, ticket_number, subject, status),
        user:profiles(full_name, email),
        chat_messages(role, content, created_at)
      `)
      .order("started_at", { ascending: false });

    if (error) {
      console.error("Error fetching chat sessions:", error);
    }

    const formatted = (sessions || []).map((s: any) => ({
      ...s,
      user: Array.isArray(s.user) ? s.user[0] : s.user,
      ticket: Array.isArray(s.ticket) ? s.ticket[0] : s.ticket,
      chat_messages: (s.chat_messages || []).sort(
        (a: any, b: any) =>
          new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
      ),
    })) as EscalatedSession[];

    setAllSessions(formatted);
    setLoading(false);
  }

  // Filtering
  const escalatedSessions = allSessions.filter((s) => s.ticket !== null);
  const resolvedByAISessions = allSessions.filter((s) => s.ticket === null);

  const displayedSessions = (
    activeTab === "escalated"
      ? escalatedSessions
      : activeTab === "resolved"
      ? resolvedByAISessions
      : allSessions
  ).filter((s) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    const userName = (s.user?.full_name || "Visiteur").toLowerCase();
    const userEmail = (s.user?.email || "").toLowerCase();
    const visitorId = s.visitor_id.toLowerCase();
    const ticketSubject = (s.ticket?.subject || "").toLowerCase();
    const ticketNum = s.ticket?.ticket_number?.toString() || "";
    const msgContent = s.chat_messages.some((m) =>
      m.content.toLowerCase().includes(q)
    );

    return (
      userName.includes(q) ||
      userEmail.includes(q) ||
      visitorId.includes(q) ||
      ticketSubject.includes(q) ||
      ticketNum.includes(q) ||
      msgContent
    );
  });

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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 border border-primary/20 text-primary">
              <Bot className="h-5 w-5" />
            </div>
            Conversations du Chatbot IA
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Historique complet des sessions de chat avec l'IA et suivi des escalades vers le support.
          </p>
        </div>

        {/* Quick Stats Pill */}
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <div className="rounded-lg border border-border bg-card px-3.5 py-2 text-xs font-medium flex items-center gap-2 shadow-sm">
            <Sparkles className="h-4 w-4 text-amber-500" />
            <span>Total sessions: <strong className="text-foreground">{allSessions.length}</strong></span>
          </div>
          <div className="rounded-lg border border-amber-500/20 bg-amber-500/10 px-3.5 py-2 text-xs font-medium text-amber-400 flex items-center gap-2 shadow-sm">
            <AlertTriangle className="h-4 w-4" />
            <span>Escaladées: <strong>{escalatedSessions.length}</strong></span>
          </div>
        </div>
      </div>

      {/* Controls: Search & Tabs */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 border-b border-border pb-4">
        {/* Filter Tabs */}
        <div className="flex items-center gap-1.5 bg-secondary/40 p-1 rounded-xl border border-border/50">
          <button
            onClick={() => setActiveTab("all")}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === "all"
                ? "bg-card text-foreground shadow-sm border border-border/50"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Toutes les conversations ({allSessions.length})
          </button>
          <button
            onClick={() => setActiveTab("escalated")}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === "escalated"
                ? "bg-amber-500/15 text-amber-400 shadow-sm border border-amber-500/30"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Escaladées ({escalatedSessions.length})
          </button>
          <button
            onClick={() => setActiveTab("resolved")}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === "resolved"
                ? "bg-emerald-500/15 text-emerald-400 shadow-sm border border-emerald-500/30"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Résolues par l'IA ({resolvedByAISessions.length})
          </button>
        </div>

        {/* Search Bar */}
        <div className="relative min-w-[260px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Rechercher par nom, question..."
            className="w-full pl-9 pr-4 py-1.5 rounded-lg border border-border bg-background text-xs text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition-all"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* ALL CHATS SECTION GRID */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-primary" />
            Sessions de chat ({displayedSessions.length})
          </h2>
        </div>

        {displayedSessions.length === 0 ? (
          <div className="text-center py-16 border-2 border-dashed border-border rounded-xl bg-card/30">
            <MessageSquare className="w-10 h-10 text-muted-foreground/40 mx-auto mb-3" />
            <p className="text-base font-semibold text-foreground">Aucune session trouvée</p>
            <p className="text-xs text-muted-foreground mt-1">
              {searchQuery
                ? "Essayez de modifier votre recherche ou le filtre sélectionné."
                : "Aucune conversation avec l'assistant n'a encore été enregistrée."}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {displayedSessions.map((session) => {
              const userName =
                session.user?.full_name ||
                `Visiteur (${session.visitor_id.slice(0, 8)})`;
              const msgCount = session.chat_messages.length;
              const isEscalated = !!session.ticket;

              return (
                <div
                  key={session.id}
                  className="rounded-xl border border-border bg-card p-4 hover:border-primary/40 hover:shadow-md transition-all cursor-pointer group flex flex-col justify-between"
                  onClick={() => setSelectedSession(session)}
                >
                  <div>
                    {/* Header */}
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center text-primary font-bold text-xs shrink-0">
                          {userName.charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-foreground truncate group-hover:text-primary transition-colors">
                            {userName}
                          </p>
                          <p className="text-[11px] text-muted-foreground flex items-center gap-1">
                            <Clock className="w-3 h-3 shrink-0" />
                            {new Date(session.started_at).toLocaleString("fr-FR")}
                          </p>
                        </div>
                      </div>

                      {/* Badge status */}
                      {isEscalated ? (
                        <span className="shrink-0 text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-400 border border-amber-500/30">
                          Ticket #{session.ticket?.ticket_number}
                        </span>
                      ) : (
                        <span className="shrink-0 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                          Résolu par IA
                        </span>
                      )}
                    </div>

                    {/* Preview box */}
                    <div className="bg-background/80 rounded-lg p-3 border border-border/60 h-24 overflow-hidden relative mb-3">
                      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-background/90 pointer-events-none" />
                      {session.chat_messages.length === 0 ? (
                        <p className="text-xs text-muted-foreground/60 italic">Session démarrée sans message.</p>
                      ) : (
                        session.chat_messages.slice(0, 2).map((msg, i) => (
                          <div key={i} className="mb-1.5 text-xs">
                            <span
                              className={`font-semibold mr-1.5 ${
                                msg.role === "user" ? "text-primary" : "text-amber-400"
                              }`}
                            >
                              {msg.role === "user" ? "Client:" : "IA:"}
                            </span>
                            <span className="text-muted-foreground line-clamp-1">
                              {msg.content}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  {/* Card Footer */}
                  <div className="flex items-center justify-between pt-2 border-t border-border/40 text-[11px] text-muted-foreground">
                    <span>{msgCount} message{msgCount > 1 ? "s" : ""}</span>
                    <span className="text-primary font-medium group-hover:underline flex items-center gap-1">
                      Voir la discussion →
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ESCALATED CHATS TABLE SECTION */}
      {escalatedSessions.length > 0 && (
        <div className="rounded-xl border border-amber-500/20 bg-card p-6 shadow-sm space-y-4 mt-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-amber-500" />
                Chatbot IA — Questions non résolues (Escaladées en Tickets)
              </h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                Conversations où l'assistant IA n'a pas pu résoudre le problème et a généré un ticket.
              </p>
            </div>
            <span className="text-xs font-semibold px-3 py-1 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20 self-start sm:self-auto">
              {escalatedSessions.length} ticket{escalatedSessions.length > 1 ? "s" : ""} généré{escalatedSessions.length > 1 ? "s" : ""}
            </span>
          </div>

          <div className="overflow-x-auto rounded-lg border border-border">
            <table className="w-full text-left text-xs">
              <thead className="bg-secondary/50 text-muted-foreground border-b border-border uppercase font-semibold">
                <tr>
                  <th className="px-4 py-3">Date & Heure</th>
                  <th className="px-4 py-3">Visiteur / Utilisateur</th>
                  <th className="px-4 py-3">Dernière Question</th>
                  <th className="px-4 py-3">Ticket Associé</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {escalatedSessions.map((session) => {
                  const lastUserMsg =
                    [...session.chat_messages]
                      .reverse()
                      .find((m) => m.role === "user")?.content || "Aucun message";

                  const userName =
                    session.user?.full_name ||
                    `Visiteur (${session.visitor_id.slice(0, 8)})`;

                  return (
                    <tr
                      key={session.id}
                      className="hover:bg-secondary/20 transition-colors"
                    >
                      <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">
                        {new Date(session.started_at).toLocaleString("fr-FR")}
                      </td>
                      <td className="px-4 py-3 font-semibold text-foreground whitespace-nowrap">
                        {userName}
                      </td>
                      <td className="px-4 py-3 max-w-xs truncate text-muted-foreground">
                        {lastUserMsg}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        {session.ticket ? (
                          <Link
                            href={`/dashboard/tickets/${session.ticket.id}`}
                            className="inline-flex items-center gap-1.5 text-primary hover:underline font-semibold"
                          >
                            #{session.ticket.ticket_number} - {session.ticket.subject}
                            <ExternalLink className="h-3 w-3" />
                          </Link>
                        ) : (
                          <span className="text-muted-foreground">Aucun</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <button
                          onClick={() => setSelectedSession(session)}
                          className="px-3 py-1.5 rounded-lg border border-border text-xs font-medium hover:bg-secondary hover:text-foreground transition-all"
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
        </div>
      )}

      {/* Chat History Modal */}
      {selectedSession && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setSelectedSession(null)}
          />
          <div className="relative w-full max-w-2xl rounded-2xl border border-border bg-card shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 flex flex-col max-h-[85vh]">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-border bg-card">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center text-primary font-bold text-sm">
                  <Bot className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-bold text-foreground text-base">
                    Historique de Conversation Chatbot
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    {selectedSession.user?.full_name || `Visiteur (${selectedSession.visitor_id.slice(0, 8)})`} • {new Date(selectedSession.started_at).toLocaleString("fr-FR")}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedSession(null)}
                className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Chat Messages Timeline */}
            <div className="p-6 overflow-y-auto space-y-4 bg-background flex-1">
              {selectedSession.chat_messages.length === 0 ? (
                <p className="text-center text-sm text-muted-foreground py-8">Aucun message échangé dans cette session.</p>
              ) : (
                selectedSession.chat_messages.map((msg, index) => {
                  const isAssistant = msg.role === "assistant";
                  return (
                    <div
                      key={index}
                      className={`flex ${
                        isAssistant ? "justify-start" : "justify-end"
                      }`}
                    >
                      <div
                        className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm shadow-sm ${
                          isAssistant
                            ? "bg-card border border-border text-foreground rounded-tl-none"
                            : "bg-primary text-primary-foreground rounded-tr-none"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-4 mb-1 border-b border-border/30 pb-1">
                          <span className="font-bold text-[10px] uppercase tracking-wider opacity-75">
                            {isAssistant ? "🤖 Chatbot IA" : "👤 Client"}
                          </span>
                          <span className="text-[10px] opacity-60">
                            {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        <p className="leading-relaxed whitespace-pre-wrap text-xs sm:text-sm">{msg.content}</p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-between px-6 py-4 border-t border-border bg-card">
              {selectedSession.ticket ? (
                <Link
                  href={`/dashboard/tickets/${selectedSession.ticket.id}`}
                  className="inline-flex items-center gap-1.5 text-xs text-primary hover:underline font-semibold"
                >
                  <span>Consulter le ticket #{selectedSession.ticket.ticket_number}</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </Link>
              ) : (
                <span className="text-xs text-emerald-400 font-medium flex items-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Résolu sans ticket
                </span>
              )}
              <button
                onClick={() => setSelectedSession(null)}
                className="px-4 py-2 rounded-lg bg-secondary text-xs font-semibold hover:bg-secondary/80 transition-colors ml-auto text-foreground"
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
