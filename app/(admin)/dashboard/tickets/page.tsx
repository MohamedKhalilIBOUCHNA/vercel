"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Search,
  Filter,
  CheckCircle2,
  Clock,
  AlertCircle,
  User,
  Mail,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Loader2,
  X,
  Timer,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

// ─── Types ───────────────────────────────────────────────────────────────────

type TicketStatus = "open" | "in_progress" | "waiting_on_customer" | "resolved" | "closed";

const statusConfig: Record<TicketStatus, { label: string; color: string; bg: string; icon: any }> = {
  open: { label: "Open", color: "text-blue-400", bg: "bg-blue-500/10", icon: AlertCircle },
  in_progress: { label: "In Progress", color: "text-amber-400", bg: "bg-amber-500/10", icon: Clock },
  waiting_on_customer: { label: "Waiting on Customer", color: "text-orange-400", bg: "bg-orange-500/10", icon: Clock },
  resolved: { label: "Resolved", color: "text-emerald-400", bg: "bg-emerald-500/10", icon: CheckCircle2 },
  closed: { label: "Closed", color: "text-muted-foreground", bg: "bg-secondary", icon: CheckCircle2 },
};

const priorityConfig: Record<string, { label: string; dot: string; color: string }> = {
  low: { label: "Low", dot: "bg-green-500", color: "text-green-500" },
  medium: { label: "Medium", dot: "bg-amber-500", color: "text-amber-500" },
  high: { label: "High", dot: "bg-orange-500", color: "text-orange-500" },
  urgent: { label: "Urgent", dot: "bg-red-500", color: "text-red-500" },
};

interface Ticket {
  id: string;
  ticket_number: number;
  subject: string;
  description: string;
  status: TicketStatus;
  priority: string;
  category: string | null;
  created_by: string | null;
  assigned_to: string | null;
  created_at: string;
  updated_at: string;
  creator?: { full_name: string | null; company: string | null } | null;
  assignee?: { full_name: string | null } | null;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hours ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

function isNewTicket(ticket: Ticket): boolean {
  const diff = Date.now() - new Date(ticket.created_at).getTime();
  return diff < 24 * 60 * 60 * 1000 && ticket.status === "open";
}

// ─── Component ───────────────────────────────────────────────────────────────

export default function AdminTicketsPage() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [priorityFilter, setPriorityFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [showFilters, setShowFilters] = useState(false);

  // ── Fetch tickets from Supabase ──────────────────────────────────────────
  useEffect(() => {
    async function fetchTickets() {
      setLoading(true);
      const supabase = createClient();
      const { data, error } = await supabase
        .from("tickets")
        .select(`
          *,
          creator:profiles!tickets_created_by_fkey(full_name, company),
          assignee:profiles!tickets_assigned_to_fkey(full_name)
        `)
        .order("created_at", { ascending: false });

      if (!error && data) {
        setTickets(data as Ticket[]);
      } else {
        console.error("Error fetching tickets:", error);
      }
      setLoading(false);
    }
    fetchTickets();
  }, []);

  // ── Filter logic ─────────────────────────────────────────────────────────
  const filteredTickets = tickets.filter((t) => {
    const matchesStatus = statusFilter === "all" || t.status === statusFilter;
    const matchesPriority = priorityFilter === "all" || t.priority === priorityFilter;
    const query = searchQuery.toLowerCase();
    const matchesSearch =
      !query ||
      t.subject.toLowerCase().includes(query) ||
      `#${t.ticket_number}`.includes(query) ||
      (t.creator?.full_name || "").toLowerCase().includes(query) ||
      (t.creator?.company || "").toLowerCase().includes(query);
    return matchesStatus && matchesPriority && matchesSearch;
  });

  // Count active filters
  const activeFilters = (statusFilter !== "all" ? 1 : 0) + (priorityFilter !== "all" ? 1 : 0);

  return (
    <div className="flex h-[calc(100vh-64px)] overflow-hidden">
      {/* ════════ Main content area ════════ */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* ── Top toolbar (Freshdesk style) ── */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-border bg-card shrink-0">
          <div className="flex items-center gap-4">
            <input
              type="checkbox"
              className="h-4 w-4 rounded border-border accent-primary cursor-pointer"
            />
            <button className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
              Sort by:{" "}
              <span className="font-medium text-foreground">Date created</span>
              <ChevronDown className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="flex items-center gap-3">
            {/* Pagination info */}
            <span className="text-sm text-muted-foreground tabular-nums">
              {filteredTickets.length > 0
                ? `1 - ${filteredTickets.length} of ${filteredTickets.length}`
                : "0 tickets"}
            </span>

            {/* Pagination arrows */}
            <div className="flex items-center border border-border rounded-md">
              <button className="p-1.5 hover:bg-secondary text-muted-foreground transition-colors border-r border-border">
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button className="p-1.5 hover:bg-secondary text-muted-foreground transition-colors">
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            {/* Filters toggle */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-all ${
                showFilters
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:bg-secondary hover:text-foreground"
              }`}
            >
              <Filter className="h-4 w-4" />
              Filters{activeFilters > 0 ? ` (${activeFilters})` : ""}
            </button>
          </div>
        </div>

        {/* ── Ticket cards list ── */}
        <div className="flex-1 overflow-y-auto bg-background">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-24 gap-3">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <span className="text-sm text-muted-foreground">
                Loading tickets from Supabase...
              </span>
            </div>
          ) : filteredTickets.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 gap-3 text-muted-foreground">
              <Mail className="h-14 w-14 opacity-20" />
              <p className="text-lg font-medium">No tickets found</p>
              <p className="text-sm">
                {tickets.length === 0
                  ? "Your Supabase tickets table is empty."
                  : "Try adjusting your filters or search query."}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {filteredTickets.map((ticket) => {
                const sc = statusConfig[ticket.status] || statusConfig.open;
                const pc = priorityConfig[ticket.priority] || priorityConfig.medium;
                const StatusIcon = sc.icon;

                return (
                  <Link
                    key={ticket.id}
                    href={`/dashboard/tickets/${ticket.id}`}
                    className="flex items-start gap-4 px-5 py-4 hover:bg-secondary/20 transition-colors group"
                  >
                    {/* Checkbox */}
                    <input
                      type="checkbox"
                      className="h-4 w-4 mt-2 rounded border-border accent-primary cursor-pointer shrink-0"
                      onClick={(e) => e.stopPropagation()}
                      onChange={() => {}}
                    />

                    {/* Avatar circle */}
                    <div className="relative shrink-0 mt-0.5">
                      <div className="h-11 w-11 rounded-full bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/10 flex items-center justify-center text-sm font-bold text-primary select-none">
                        {(ticket.creator?.full_name || "?").charAt(0).toUpperCase()}
                      </div>
                    </div>

                    {/* Ticket content */}
                    <div className="flex-1 min-w-0 py-0.5">
                      {/* New badge */}
                      {isNewTicket(ticket) && (
                        <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-500/15 text-emerald-500 border border-emerald-500/20 mb-1">
                          New
                        </span>
                      )}

                      {/* Subject + ticket number */}
                      <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors truncate leading-tight">
                        {ticket.subject}{" "}
                        <span className="font-normal text-muted-foreground">
                          #{ticket.ticket_number}
                        </span>
                      </h3>

                      {/* Creator info line */}
                      <div className="flex items-center gap-1.5 mt-1.5 text-xs text-muted-foreground flex-wrap">
                        <Mail className="h-3 w-3 shrink-0" />
                        <span className="font-medium text-foreground/80">
                          {ticket.creator?.full_name || "Unknown"}
                        </span>
                        {ticket.creator?.company && (
                          <span className="text-muted-foreground">
                            ({ticket.creator.company})
                          </span>
                        )}
                        <span className="text-muted-foreground/50">·</span>
                        <span>Created {timeAgo(ticket.created_at)}</span>
                      </div>
                    </div>

                    {/* Right side: Priority / Agent / Status */}
                    <div className="flex flex-col items-end gap-2 shrink-0 pt-0.5 min-w-[140px]">
                      {/* Priority with color dot */}
                      <div className="flex items-center gap-2">
                        <span
                          className={`inline-block h-2.5 w-2.5 rounded-sm ${pc.dot}`}
                        />
                        <span className={`text-sm font-medium ${pc.color}`}>
                          {pc.label}
                        </span>
                        <ChevronDown className="h-3 w-3 text-muted-foreground/50" />
                      </div>

                      {/* Agent assigned */}
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <User className="h-3.5 w-3.5" />
                        <span className="truncate max-w-[100px]">
                          {ticket.assignee?.full_name
                            ? `-- / ${ticket.assignee.full_name}`
                            : "Unassigned"}
                        </span>
                        <ChevronDown className="h-3 w-3 text-muted-foreground/50" />
                      </div>

                      {/* Status */}
                      <div className="flex items-center gap-1.5">
                        <StatusIcon className={`h-3.5 w-3.5 ${sc.color}`} />
                        <span className={`text-xs font-medium ${sc.color}`}>
                          {sc.label}
                        </span>
                        <ChevronDown className="h-3 w-3 text-muted-foreground/50" />
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* ════════ Right filter panel (Freshdesk style) ════════ */}
      {showFilters && (
        <div className="w-80 border-l border-border bg-card shrink-0 flex flex-col overflow-hidden">
          {/* Filter header */}
          <div className="flex items-center justify-between px-5 py-3 border-b border-border">
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Filters
            </h3>
            {activeFilters > 0 && (
              <button
                onClick={() => {
                  setStatusFilter("all");
                  setPriorityFilter("all");
                }}
                className="text-xs text-primary hover:text-primary/80 font-medium transition-colors"
              >
                Clear all
              </button>
            )}
          </div>

          <div className="flex-1 overflow-y-auto px-5 py-4 space-y-6">
            {/* Search fields */}
            <div>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search tickets..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full h-9 rounded-lg border border-primary/50 bg-background pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
                />
              </div>
            </div>

            {/* Status filter */}
            <div>
              <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2.5 flex items-center gap-1">
                Status
                <ChevronDown className="h-3 w-3" />
              </label>
              <div className="space-y-0.5">
                {(["all", "open", "in_progress", "waiting_on_customer", "resolved", "closed"] as const).map(
                  (status) => {
                    const isActive = statusFilter === status;
                    const count =
                      status === "all"
                        ? tickets.length
                        : tickets.filter((t) => t.status === status).length;

                    return (
                      <button
                        key={status}
                        onClick={() => setStatusFilter(status)}
                        className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-all ${
                          isActive
                            ? "bg-primary/10 text-primary font-medium ring-1 ring-primary/20"
                            : "text-foreground/80 hover:bg-secondary/50"
                        }`}
                      >
                        {status === "all" ? (
                          <>
                            <div className="h-2 w-2 rounded-full bg-muted-foreground/40" />
                            <span>All Tickets</span>
                          </>
                        ) : (
                          <>
                            {(() => {
                              const Icon = statusConfig[status].icon;
                              return (
                                <Icon
                                  className={`h-4 w-4 ${statusConfig[status].color}`}
                                />
                              );
                            })()}
                            <span>{statusConfig[status].label}</span>
                          </>
                        )}
                        <span className="ml-auto text-xs tabular-nums text-muted-foreground">
                          {count}
                        </span>
                      </button>
                    );
                  }
                )}
              </div>
            </div>

            {/* Priority filter */}
            <div>
              <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2.5 flex items-center gap-1">
                Priority
                <ChevronDown className="h-3 w-3" />
              </label>
              <div className="space-y-0.5">
                <button
                  onClick={() => setPriorityFilter("all")}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-all ${
                    priorityFilter === "all"
                      ? "bg-primary/10 text-primary font-medium ring-1 ring-primary/20"
                      : "text-foreground/80 hover:bg-secondary/50"
                  }`}
                >
                  <div className="h-2 w-2 rounded-full bg-muted-foreground/40" />
                  <span>All</span>
                  <span className="ml-auto text-xs tabular-nums text-muted-foreground">
                    {tickets.length}
                  </span>
                </button>
                {(["low", "medium", "high", "urgent"] as const).map((priority) => {
                  const isActive = priorityFilter === priority;
                  const count = tickets.filter((t) => t.priority === priority).length;
                  return (
                    <button
                      key={priority}
                      onClick={() => setPriorityFilter(priority)}
                      className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-all ${
                        isActive
                          ? "bg-primary/10 text-primary font-medium ring-1 ring-primary/20"
                          : "text-foreground/80 hover:bg-secondary/50"
                      }`}
                    >
                      <span
                        className={`h-2.5 w-2.5 rounded-sm ${priorityConfig[priority].dot}`}
                      />
                      <span>{priorityConfig[priority].label}</span>
                      <span className="ml-auto text-xs tabular-nums text-muted-foreground">
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Active filter tags */}
            {activeFilters > 0 && (
              <div>
                <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2.5 block">
                  Applied filters
                </label>
                <div className="flex flex-wrap gap-2">
                  {statusFilter !== "all" && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium bg-primary/10 text-primary border border-primary/20">
                      {statusConfig[statusFilter as TicketStatus]?.label}
                      <button
                        onClick={() => setStatusFilter("all")}
                        className="hover:text-primary/60 transition-colors"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  )}
                  {priorityFilter !== "all" && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium bg-primary/10 text-primary border border-primary/20">
                      {priorityConfig[priorityFilter]?.label}
                      <button
                        onClick={() => setPriorityFilter("all")}
                        className="hover:text-primary/60 transition-colors"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  )}
                </div>
              </div>
            )}

            {/* Created date (visual only, like Freshdesk) */}
            <div>
              <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2.5 block">
                Created
              </label>
              <div className="relative">
                <select className="w-full h-9 rounded-lg border border-border bg-background px-3 text-sm text-foreground appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50">
                  <option>Last 30 days</option>
                  <option>Last 7 days</option>
                  <option>Last 24 hours</option>
                  <option>All time</option>
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground pointer-events-none" />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
