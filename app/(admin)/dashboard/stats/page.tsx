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

// ─── Types ───────────────────────────────────────────────────────────────────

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
  const [loading, setLoading] = useState(true);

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

    // Set states
    setMetrics({
      openTickets: openCount,
      avgResponseHours: avgHours,
      kbViews: totalViews,
      activeCustomers: activeCustCount,
    });
    setTicketVolumeData(finalTicketVolume);
    setCategoryData(catChartData.length > 0 ? catChartData : []);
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
          Analytics Dashboard
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Live statistics from Supabase database.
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
    </div>
  );
}
