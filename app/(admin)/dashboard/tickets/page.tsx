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
  Trash2,
  CheckSquare,
  UserCheck,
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
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);

  // Sorting state
  const [sortBy, setSortBy] = useState<"created_at" | "priority" | "status">("created_at");
  const [showSortDropdown, setShowSortDropdown] = useState(false);

  // Bulk Selection state
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bulkProcessing, setBulkProcessing] = useState(false);

  // Inline edit state
  const [activeDropdown, setActiveDropdown] = useState<{ ticketId: string; type: "priority" | "status" | "assignee" } | null>(null);
  const [supportAgents, setSupportAgents] = useState<{ id: string; full_name: string | null }[]>([]);

  // ── Fetch tickets from Supabase ──────────────────────────────────────────
  useEffect(() => {
    fetchTickets();
  }, []);

  async function fetchTickets() {
    setLoading(true);
    const supabase = createClient();
    
    // Get logged-in user
    const { data: { user } } = await supabase.auth.getUser();
    if (user) setCurrentUserId(user.id);

    // Fetch all admins/agents
    const { data: agentsData } = await supabase
      .from("profiles")
      .select("id, full_name")
      .in("role", ["admin", "agent"])
      .order("full_name", { ascending: true });
    if (agentsData) {
      setSupportAgents(agentsData);
    }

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

  // Sort logic
  const priorityWeight: Record<string, number> = { urgent: 4, high: 3, medium: 2, low: 1 };
  const statusWeight: Record<string, number> = { open: 5, in_progress: 4, waiting_on_customer: 3, resolved: 2, closed: 1 };

  const sortedTickets = [...filteredTickets].sort((a, b) => {
    if (sortBy === "created_at") {
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    }
    if (sortBy === "priority") {
      return (priorityWeight[b.priority] || 0) - (priorityWeight[a.priority] || 0);
    }
    if (sortBy === "status") {
      return (statusWeight[b.status] || 0) - (statusWeight[a.status] || 0);
    }
    return 0;
  });

  // ── Checkboxes toggling ────────────────────────────────────────────────────
  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedIds(filteredTickets.map((t) => t.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectOne = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // ── Bulk Actions ──────────────────────────────────────────────────────────
  async function handleBulkDelete() {
    if (selectedIds.length === 0) return;
    if (!confirm(`Are you sure you want to delete the ${selectedIds.length} selected tickets?`)) return;
    setBulkProcessing(true);

    const supabase = createClient();
    const { error } = await supabase.from("tickets").delete().in("id", selectedIds);

    if (!error) {
      setSelectedIds([]);
      await fetchTickets();
    }
    setBulkProcessing(false);
  }

  async function handleBulkClose() {
    if (selectedIds.length === 0) return;
    setBulkProcessing(true);

    const supabase = createClient();
    const { error } = await supabase
      .from("tickets")
      .update({ status: "closed" })
      .in("id", selectedIds);

    if (!error) {
      setSelectedIds([]);
      await fetchTickets();
    }
    setBulkProcessing(false);
  }

  async function handleBulkAssignToMe() {
    if (selectedIds.length === 0 || !currentUserId) return;
    setBulkProcessing(true);

    const supabase = createClient();
    const { error } = await supabase
      .from("tickets")
      .update({ assigned_to: currentUserId })
      .in("id", selectedIds);

    if (!error) {
      setSelectedIds([]);
      await fetchTickets();
    }
    setBulkProcessing(false);
  }

  // ── Inline property update ────────────────────────────────────────────────
  async function updateTicketProperty(ticketId: string, property: string, value: string | null) {
    const supabase = createClient();
    const { error } = await supabase
      .from("tickets")
      .update({ [property]: value })
      .eq("id", ticketId);

    if (!error) {
      await fetchTickets();
    }
    setActiveDropdown(null);
  }

  // Count active filters
  const activeFilters = (statusFilter !== "all" ? 1 : 0) + (priorityFilter !== "all" ? 1 : 0);

  const isAllSelected =
    filteredTickets.length > 0 && selectedIds.length === filteredTickets.length;

  const sortLabelMap = {
    created_at: "Date created",
    priority: "Priority",
    status: "Status",
  };

  return (
    <div className="flex h-[calc(100vh-64px)] overflow-hidden">
      {/* ════════ Main content area ════════ */}
      <div className="flex-1 flex flex-col min-w-0">
        
        {/* ── Top toolbar (Freshdesk style) ── */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-border bg-card shrink-0 h-14">
          
          {selectedIds.length > 0 ? (
            /* ── Bulk Actions Bar ── */
            <div className="flex items-center gap-4 text-sm animate-in fade-in duration-200">
              <span className="font-semibold text-primary">
                {selectedIds.length} Selected
              </span>
              <div className="w-px h-5 bg-border mx-1" />
              
              <button
                onClick={handleBulkAssignToMe}
                disabled={bulkProcessing}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-border text-xs hover:bg-secondary transition-colors"
              >
                <UserCheck className="h-3.5 w-3.5" />
                Assign to me
              </button>
              
              <button
                onClick={handleBulkClose}
                disabled={bulkProcessing}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-border text-xs text-amber-500 hover:bg-amber-500/10 border-amber-500/20 transition-colors"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                Close Selected
              </button>
              
              <button
                onClick={handleBulkDelete}
                disabled={bulkProcessing}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-border text-xs text-red-400 hover:bg-red-500/10 border-red-500/20 transition-colors"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete Selected
              </button>

              <button
                onClick={() => setSelectedIds([])}
                className="text-xs text-muted-foreground hover:underline ml-2"
              >
                Cancel
              </button>
            </div>
          ) : (
            /* ── Standard Toolbar ── */
            <div className="flex items-center gap-4">
              <input
                type="checkbox"
                checked={isAllSelected}
                onChange={handleSelectAll}
                className="h-4 w-4 rounded border-border accent-primary cursor-pointer"
              />
              
              {/* Interactive Sort Dropdown */}
              <div className="relative">
                <button
                  onClick={() => setShowSortDropdown(!showSortDropdown)}
                  className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  Sort by:{" "}
                  <span className="font-medium text-foreground">
                    {sortLabelMap[sortBy]}
                  </span>
                  <ChevronDown className="h-3.5 w-3.5" />
                </button>

                {showSortDropdown && (
                  <>
                    <div
                      className="fixed inset-0 z-10"
                      onClick={() => setShowSortDropdown(false)}
                    />
                    <div className="absolute left-0 mt-2 w-48 rounded-lg border border-border bg-card shadow-2xl z-20 py-1 animate-in fade-in duration-150">
                      <button
                        onClick={() => {
                          setSortBy("created_at");
                          setShowSortDropdown(false);
                        }}
                        className={`w-full text-left px-4 py-2 text-xs hover:bg-secondary transition-colors ${
                          sortBy === "created_at" ? "font-bold text-primary" : "text-foreground"
                        }`}
                      >
                        Date created
                      </button>
                      <button
                        onClick={() => {
                          setSortBy("priority");
                          setShowSortDropdown(false);
                        }}
                        className={`w-full text-left px-4 py-2 text-xs hover:bg-secondary transition-colors ${
                          sortBy === "priority" ? "font-bold text-primary" : "text-foreground"
                        }`}
                      >
                        Priority
                      </button>
                      <button
                        onClick={() => {
                          setSortBy("status");
                          setShowSortDropdown(false);
                        }}
                        className={`w-full text-left px-4 py-2 text-xs hover:bg-secondary transition-colors ${
                          sortBy === "status" ? "font-bold text-primary" : "text-foreground"
                        }`}
                      >
                        Status
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          )}

          <div className="flex items-center gap-3">
            {/* Pagination info */}
            <span className="text-sm text-muted-foreground tabular-nums">
              {filteredTickets.length > 0
                ? `1 - ${filteredTickets.length} of ${filteredTickets.length}`
                : "0 tickets"}
            </span>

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
          ) : sortedTickets.length === 0 ? (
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
              {sortedTickets.map((ticket) => {
                const sc = statusConfig[ticket.status] || statusConfig.open;
                const pc = priorityConfig[ticket.priority] || priorityConfig.medium;
                const StatusIcon = sc.icon;
                const isSelected = selectedIds.includes(ticket.id);

                return (
                  <div
                    key={ticket.id}
                    className={`flex items-start gap-4 px-5 py-4 hover:bg-secondary/20 transition-all group ${
                      isSelected ? "bg-primary/[0.02]" : ""
                    }`}
                  >
                    {/* Active Checkbox */}
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => handleSelectOne(ticket.id)}
                      className="h-4 w-4 mt-2.5 rounded border-border accent-primary cursor-pointer shrink-0"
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
                        <Link href={`/dashboard/tickets/${ticket.id}`} className="hover:underline">
                          {ticket.subject}{" "}
                          <span className="font-normal text-muted-foreground">
                            #{ticket.ticket_number}
                          </span>
                        </Link>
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

                    {/* Right side: Priority / Agent / Status (Interactive dropdowns) */}
                    <div className="flex flex-col items-end gap-2.5 shrink-0 pt-0.5 min-w-[140px] select-none">
                      
                      {/* Priority Dropdown */}
                      <div className="relative">
                        <button
                          onClick={() =>
                            setActiveDropdown(
                              activeDropdown?.ticketId === ticket.id && activeDropdown?.type === "priority"
                                ? null
                                : { ticketId: ticket.id, type: "priority" }
                            )
                          }
                          className="flex items-center gap-1.5 hover:bg-secondary/40 px-2 py-1 rounded transition-colors text-right"
                        >
                          <span className={`inline-block h-2 w-2 rounded-full ${pc.dot}`} />
                          <span className={`text-sm font-medium ${pc.color}`}>{pc.label}</span>
                          <ChevronDown className="h-3 w-3 text-muted-foreground/40" />
                        </button>

                        {activeDropdown?.ticketId === ticket.id && activeDropdown?.type === "priority" && (
                          <>
                            <div
                              className="fixed inset-0 z-10"
                              onClick={() => setActiveDropdown(null)}
                            />
                            <div className="absolute right-0 mt-1 w-32 rounded-lg border border-border bg-card shadow-2xl z-20 py-1 animate-in fade-in duration-100">
                              {Object.entries(priorityConfig).map(([key, cfg]) => (
                                <button
                                  key={key}
                                  onClick={() => updateTicketProperty(ticket.id, "priority", key)}
                                  className={`w-full text-left px-3 py-1.5 text-xs hover:bg-secondary transition-colors flex items-center gap-1.5 ${
                                    ticket.priority === key ? "font-bold text-primary" : "text-foreground"
                                  }`}
                                >
                                  <span className={`h-1.5 w-1.5 rounded-full ${cfg.dot}`} />
                                  {cfg.label}
                                </button>
                              ))}
                            </div>
                          </>
                        )}
                      </div>

                      {/* Agent assigned Dropdown */}
                      <div className="relative">
                        <button
                          onClick={() =>
                            setActiveDropdown(
                              activeDropdown?.ticketId === ticket.id && activeDropdown?.type === "assignee"
                                ? null
                                : { ticketId: ticket.id, type: "assignee" }
                            )
                          }
                          className="flex items-center gap-1.5 hover:bg-secondary/40 px-2 py-1 rounded transition-colors text-xs text-muted-foreground"
                        >
                          <User className="h-3.5 w-3.5" />
                          <span className="truncate max-w-[100px]">
                            {ticket.assignee?.full_name || "Unassigned"}
                          </span>
                          <ChevronDown className="h-3 w-3 text-muted-foreground/40" />
                        </button>

                        {activeDropdown?.ticketId === ticket.id && activeDropdown?.type === "assignee" && (
                          <>
                            <div
                              className="fixed inset-0 z-10"
                              onClick={() => setActiveDropdown(null)}
                            />
                            <div className="absolute right-0 mt-1 w-44 rounded-lg border border-border bg-card shadow-2xl z-20 py-1 max-h-48 overflow-y-auto animate-in fade-in duration-100">
                              <button
                                onClick={() => updateTicketProperty(ticket.id, "assigned_to", null)}
                                className={`w-full text-left px-3 py-1.5 text-xs hover:bg-secondary transition-colors ${
                                  !ticket.assigned_to ? "font-bold text-primary" : "text-foreground"
                                }`}
                              >
                                Unassigned
                              </button>
                              {supportAgents.map((agent) => (
                                <button
                                  key={agent.id}
                                  onClick={() => updateTicketProperty(ticket.id, "assigned_to", agent.id)}
                                  className={`w-full text-left px-3 py-1.5 text-xs hover:bg-secondary transition-colors ${
                                    ticket.assigned_to === agent.id ? "font-bold text-primary" : "text-foreground"
                                  }`}
                                >
                                  {agent.full_name || "Unknown Agent"}
                                </button>
                              ))}
                            </div>
                          </>
                        )}
                      </div>

                      {/* Status Dropdown */}
                      <div className="relative">
                        <button
                          onClick={() =>
                            setActiveDropdown(
                              activeDropdown?.ticketId === ticket.id && activeDropdown?.type === "status"
                                ? null
                                : { ticketId: ticket.id, type: "status" }
                            )
                          }
                          className="flex items-center gap-1.5 hover:bg-secondary/40 px-2 py-1 rounded transition-colors"
                        >
                          <StatusIcon className={`h-3.5 w-3.5 ${sc.color}`} />
                          <span className={`text-xs font-medium ${sc.color}`}>{sc.label}</span>
                          <ChevronDown className="h-3 w-3 text-muted-foreground/40" />
                        </button>

                        {activeDropdown?.ticketId === ticket.id && activeDropdown?.type === "status" && (
                          <>
                            <div
                              className="fixed inset-0 z-10"
                              onClick={() => setActiveDropdown(null)}
                            />
                            <div className="absolute right-0 mt-1 w-44 rounded-lg border border-border bg-card shadow-2xl z-20 py-1 animate-in fade-in duration-100">
                              {Object.entries(statusConfig).map(([key, cfg]) => {
                                const Icon = cfg.icon;
                                return (
                                  <button
                                    key={key}
                                    onClick={() => updateTicketProperty(ticket.id, "status", key)}
                                    className={`w-full text-left px-3 py-1.5 text-xs hover:bg-secondary transition-colors flex items-center gap-1.5 ${
                                      ticket.status === key ? "font-bold text-primary" : "text-foreground"
                                    }`}
                                  >
                                    <Icon className={`h-3 w-3 ${cfg.color}`} />
                                    {cfg.label}
                                  </button>
                                );
                              })}
                            </div>
                          </>
                        )}
                      </div>

                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* ════════ Right filter panel (Freshdesk style) ════════ */}
      {showFilters && (
        <div className="w-80 border-l border-border bg-card shrink-0 flex flex-col overflow-hidden">
          {/* Header */}
          <div className="px-5 py-4 border-b border-border flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-primary" />
              <h3 className="font-bold text-foreground">Filters</h3>
            </div>
            <button
              onClick={() => setShowFilters(false)}
              className="p-1 rounded hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Form */}
          <div className="flex-1 overflow-y-auto p-5 space-y-6">
            {/* Status Filter */}
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2 block">
                Status
              </label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full h-9 rounded-lg border border-border bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
              >
                <option value="all">All Statuses</option>
                {Object.entries(statusConfig).map(([key, cfg]) => (
                  <option key={key} value={key}>
                    {cfg.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Priority Filter */}
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2 block">
                Priority
              </label>
              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="w-full h-9 rounded-lg border border-border bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
              >
                <option value="all">All Priorities</option>
                {Object.entries(priorityConfig).map(([key, cfg]) => (
                  <option key={key} value={key}>
                    {cfg.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Live Search Input */}
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2 block">
                Search Query
              </label>
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Subject, creator name..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full h-9 rounded-lg border border-border bg-background pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50"
                />
              </div>
            </div>
          </div>

          {/* Reset Filters */}
          <div className="p-5 border-t border-border shrink-0 bg-secondary/10">
            <button
              onClick={() => {
                setStatusFilter("all");
                setPriorityFilter("all");
                setSearchQuery("");
              }}
              disabled={activeFilters === 0 && !searchQuery}
              className="w-full py-2 rounded-lg border border-border bg-card text-xs font-semibold text-foreground hover:bg-secondary disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              Clear All Filters
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
