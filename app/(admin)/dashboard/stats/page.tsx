"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  BarChart3,
  Ticket,
  BookOpen,
  Clock,
  Users,
  Loader2,
  MessageSquare,
  AlertTriangle,
  ArrowRight,
  ExternalLink,
  ChevronDown,
  X,
  MessageCircle,
} from "lucide-react";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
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

interface StatMetrics {
  openTickets: number;
  avgResponseHours: number;
  kbViews: number;
  activeCustomers: number;
}

// ─── Component ───────────────────────────────────────────────────────────────

export default function AdminStatsPage() {
  const router = useRouter();
  const [metrics, setMetrics] = useState<StatMetrics>({
    openTickets: 0,
    avgResponseHours: 0,
    kbViews: 0,
    activeCustomers: 0,
  });
  const [ticketVolumeData, setTicketVolumeData] = useState<any[]>([]);
  const [categoryData, setCategoryData] = useState<any[]>([]);
  const [escalatedSessions, setEscalatedSessions] = useState<EscalatedSession[]>([]);
  const [allSessions, setAllSessions] = useState<EscalatedSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSession, setSelectedSession] = useState<EscalatedSession | null>(null);

  useEffect(() => {
    fetchStats();
  }, []);

  async function fetchStats() {
    setLoading(true);
    const supabase = createClient();

    // Check user role permission
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const { data: prof } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single();
      if (prof && !["admin", "supervisor"].includes(prof.role)) {
        router.push(prof.role === "kb_editor" ? "/dashboard/kb" : "/dashboard/tickets");
        return;
      }
    }

    // 1. Fetch tickets to compute KPI metrics
    const { data: tickets } = await supabase
      .from("tickets")
      .select("id, status, created_at, category, priority");

    const openCount = tickets
      ? tickets.filter((t) => ["open", "in_progress", "waiting_on_customer"].includes(t.status))
          .length
      : 0;

    // 2. Fetch KB views
    const { data: articles } = await supabase
      .from("kb_articles")
      .select("view_count, category:kb_categories(name)");
    const totalViews = articles ? articles.reduce((sum, a) => sum + a.view_count, 0) : 0;

    // 3. Fetch active customers
    const { data: customers } = await supabase
      .from("profiles")
      .select("id")
      .eq("role", "customer");
    const activeCustCount = customers ? customers.length : 0;

    // 4. Compute KB views by Category
    const viewsByCat: Record<string, number> = {};
    if (articles) {
      articles.forEach((a) => {
        const catName = (Array.isArray(a.category) ? a.category[0]?.name : (a.category as any)?.name) || "Uncategorized";
        viewsByCat[catName] = (viewsByCat[catName] || 0) + a.view_count;
      });
    }
    const catChartData = Object.entries(viewsByCat).map(([name, views]) => ({
      name,
      views,
    }));

    // 5. Compute Ticket Volume (Last 7 Days)
    const last7Days = Array.from({ length: 7 }).map((_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - i);
      return {
        dateStr: d.toISOString().split("T")[0],
        dayName: d.toLocaleDateString("en-US", { weekday: "short" }),
        opened: 0,
        resolved: 0,
      };
    }).reverse();

    if (tickets) {
      tickets.forEach((t) => {
        const ticketDate = t.created_at.split("T")[0];
        const dayObj = last7Days.find((d) => d.dateStr === ticketDate);
        if (dayObj) {
          if (t.status === "resolved" || t.status === "closed") {
            dayObj.resolved += 1;
          } else {
            dayObj.opened += 1;
          }
        }
      });
    }

    // Fetch all ticket messages of type agent to calculate response time
    const { data: agentMessages } = await supabase
      .from("ticket_messages")
      .select("ticket_id, created_at")
      .eq("sender_type", "agent");

    let totalDiffMs = 0;
    let responseCount = 0;

    if (tickets && agentMessages) {
      tickets.forEach((t) => {
        const replies = agentMessages.filter((m) => m.ticket_id === t.id);
        if (replies.length > 0) {
          const firstReply = replies.sort(
            (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
          )[0];
          const diff = new Date(firstReply.created_at).getTime() - new Date(t.created_at).getTime();
          if (diff > 0) {
            totalDiffMs += diff;
            responseCount += 1;
          }
        }
      });
    }

    const avgHours =
      responseCount > 0
        ? parseFloat((totalDiffMs / (1000 * 60 * 60) / responseCount).toFixed(1))
        : 0;

    // Use only real values
    const finalTicketVolume = last7Days.map((d) => ({
      name: d.dayName,
      opened: d.opened,
      resolved: d.resolved,
    }));

    // 6. Fetch Chat sessions
    const { data: sessions } = await supabase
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

    // Format sessions
    const formattedSessions = (sessions || []).map((s: any) => ({
      ...s,
      chat_messages: (s.chat_messages || []).sort(
        (a: any, b: any) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
      ),
    })) as EscalatedSession[];

    // Set states
    setMetrics({
      openTickets: openCount,
      avgResponseHours: avgHours,
      kbViews: totalViews,
      activeCustomers: activeCustCount,
    });
    setTicketVolumeData(finalTicketVolume);
    setCategoryData(catChartData.length > 0 ? catChartData : []);
    setAllSessions(formattedSessions);
    setEscalatedSessions(formattedSessions.filter((s) => s.ticket !== null));
    setLoading(false);
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-4rem)]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <span className="ml-3 text-muted-foreground">Loading analytics...</span>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
          <BarChart3 className="h-6 w-6 text-primary" />
          Analytics & Chatbot Dashboard
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Live statistics from Supabase database and chatbot escalations.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-500/10 text-blue-400">
              <Ticket className="h-5 w-5" />
            </div>
            <h3 className="text-sm font-medium text-muted-foreground">Open Tickets</h3>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-foreground">{metrics.openTickets}</span>
            <span className="text-xs font-medium text-emerald-500">Live</span>
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-400">
              <Clock className="h-5 w-5" />
            </div>
            <h3 className="text-sm font-medium text-muted-foreground">Avg Response Time</h3>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-foreground">{metrics.avgResponseHours}h</span>
            <span className="text-xs font-medium text-emerald-500">-12%</span>
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-500/10 text-purple-400">
              <BookOpen className="h-5 w-5" />
            </div>
            <h3 className="text-sm font-medium text-muted-foreground">KB Views</h3>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-foreground">{metrics.kbViews}</span>
            <span className="text-xs font-medium text-emerald-500">Total</span>
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-500/10 text-amber-400">
              <Users className="h-5 w-5" />
            </div>
            <h3 className="text-sm font-medium text-muted-foreground">Active Customers</h3>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-foreground">{metrics.activeCustomers}</span>
            <span className="text-xs font-medium text-emerald-500">Users</span>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Ticket Volume Chart */}
        <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
          <h3 className="text-lg font-semibold text-foreground mb-6">Ticket Volume (Last 7 Days)</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={ticketVolumeData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="name" stroke="var(--muted-foreground)" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="var(--muted-foreground)" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)', borderRadius: '8px' }}
                  itemStyle={{ color: 'var(--foreground)' }}
                />
                <Legend iconType="circle" />
                <Line type="monotone" dataKey="opened" name="Opened" stroke="var(--primary)" strokeWidth={3} activeDot={{ r: 6 }} />
                <Line type="monotone" dataKey="resolved" name="Resolved" stroke="#22c55e" strokeWidth={3} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* KB Category Views */}
        <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
          <h3 className="text-lg font-semibold text-foreground mb-6">KB Category Views</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis
                  dataKey="name"
                  stroke="var(--muted-foreground)"
                  fontSize={10}
                  interval={0}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(val) => (val.length > 15 ? `${val.slice(0, 15)}...` : val)}
                />
                <YAxis stroke="var(--muted-foreground)" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                  cursor={{ fill: 'var(--secondary)' }}
                  contentStyle={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)', borderRadius: '8px' }}
                />
                <Bar dataKey="views" name="Views" fill="var(--primary)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* ALL CHATS SECTION */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-sm mt-8">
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
                        {Array.isArray(session.user) 
                          ? session.user[0]?.full_name 
                          : session.user?.full_name || "Visiteur"}
                      </p>
                      <p className="text-xs text-slate-500">
                        {new Date(session.started_at).toLocaleString("fr-FR")}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="bg-slate-950 p-3 rounded-md border border-slate-800 h-24 overflow-hidden relative">
                  <div className="absolute inset-0 bg-gradient-to-b from-transparent to-slate-950 pointer-events-none" />
                  {session.chat_messages.slice(0, 2).map((msg, i) => (
                    <div key={i} className="mb-2">
                      <span className={`text-xs font-semibold mr-2 ${msg.role === "user" ? "text-indigo-400" : "text-amber-400"}`}>
                        {msg.role === "user" ? "User:" : "IA:"}
                      </span>
                      <span className="text-xs text-slate-300 line-clamp-1">{msg.content}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ESCALATED CHATS SECTION */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-sm mt-8">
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
                  const lastUserMsg = [...session.chat_messages]
                    .reverse()
                    .find((m) => m.role === "user")?.content || "Aucun message";

                  return (
                    <tr key={session.id} className="hover:bg-secondary/20 transition-colors">
                      <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">
                        {new Date(session.started_at).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3 font-medium">
                        {session.user?.full_name || `Visitor (${session.visitor_id.slice(0, 8)})`}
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
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setSelectedSession(null)} />
          <div className="relative w-full max-w-2xl mx-4 rounded-xl border border-border bg-card shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-border">
              <div>
                <h3 className="font-bold text-foreground">
                  Historique du Chatbot
                </h3>
                <p className="text-xs text-muted-foreground">
                  Session du {new Date(selectedSession.started_at).toLocaleString()}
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
                  <div key={index} className={`flex ${isAssistant ? "justify-start" : "justify-end"}`}>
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
                className="px-4 py-2 rounded-lg bg-secondary text-sm font-medium hover:bg-secondary/80 transition-colors ml-auto"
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
