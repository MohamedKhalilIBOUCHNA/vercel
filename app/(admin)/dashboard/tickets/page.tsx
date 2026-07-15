"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Search,
  Filter,
  MoreVertical,
  CheckCircle2,
  Clock,
  AlertCircle,
  User,
  ArrowUpDown,
  Mail,
} from "lucide-react";

type TicketStatus = "open" | "in_progress" | "waiting_on_customer" | "resolved" | "closed";

const statusConfig: Record<TicketStatus, { label: string; color: string; bg: string; icon: any }> = {
  open: { label: "Open", color: "text-blue-400", bg: "bg-blue-500/10", icon: AlertCircle },
  in_progress: { label: "In Progress", color: "text-amber-400", bg: "bg-amber-500/10", icon: Clock },
  waiting_on_customer: { label: "Waiting on Customer", color: "text-orange-400", bg: "bg-orange-500/10", icon: Clock },
  resolved: { label: "Resolved", color: "text-emerald-400", bg: "bg-emerald-500/10", icon: CheckCircle2 },
  closed: { label: "Closed", color: "text-muted-foreground", bg: "bg-secondary", icon: CheckCircle2 },
};

const priorityConfig: Record<string, { label: string; color: string }> = {
  low: { label: "Low", color: "text-blue-400" },
  medium: { label: "Medium", color: "text-amber-400" },
  high: { label: "High", color: "text-orange-400" },
  urgent: { label: "Urgent", color: "text-red-400" },
};

// Sample data
const initialTickets = [
  {
    id: "t1",
    ticketNumber: "TK-1042",
    subject: "Cannot access DGX A100 node after credit top-up",
    customer: "Ahmed K.",
    email: "ahmed@example.com",
    status: "open" as TicketStatus,
    priority: "high",
    category: "GPU & Infrastructure",
    assignedTo: null,
    createdAt: "2026-07-14T10:30:00Z",
    updatedAt: "2026-07-14T10:30:00Z",
  },
  {
    id: "t2",
    ticketNumber: "TK-1038",
    subject: "Request for invoice with ICE and RC details",
    customer: "TechCorp SARL",
    email: "billing@techcorp.ma",
    status: "in_progress" as TicketStatus,
    priority: "medium",
    category: "Billing & Account",
    assignedTo: "Agent Sarah",
    createdAt: "2026-07-13T09:00:00Z",
    updatedAt: "2026-07-13T16:00:00Z",
  },
  {
    id: "t3",
    ticketNumber: "TK-1045",
    subject: "Docker container fails to start with GPU access",
    customer: "Youssef M.",
    email: "youssef@research.univ.ma",
    status: "waiting_on_customer" as TicketStatus,
    priority: "urgent",
    category: "GPU & Infrastructure",
    assignedTo: "Agent Dave",
    createdAt: "2026-07-12T08:00:00Z",
    updatedAt: "2026-07-13T10:00:00Z",
  },
  {
    id: "t4",
    ticketNumber: "TK-1021",
    subject: "How do I upgrade to a corporate account?",
    customer: "Fatima Z.",
    email: "fatima@startup.ma",
    status: "resolved" as TicketStatus,
    priority: "low",
    category: "Account Access",
    assignedTo: "Agent Sarah",
    createdAt: "2026-07-10T14:20:00Z",
    updatedAt: "2026-07-11T09:15:00Z",
  },
];

export default function AdminTicketsPage() {
  const [tickets, setTickets] = useState(initialTickets);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredTickets = tickets.filter((t) => {
    const matchesStatus = statusFilter === "all" || t.status === statusFilter;
    const matchesSearch =
      t.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.ticketNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.customer.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.email.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Support Tickets</h1>
          <p className="text-sm text-muted-foreground">Manage and resolve customer inquiries.</p>
        </div>
        <div className="flex items-center gap-2">
          {/* Action buttons could go here */}
        </div>
      </div>

      {/* Filters and Search */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 rounded-xl border border-border bg-card p-4">
        <div className="flex items-center gap-2 overflow-x-auto pb-2 sm:pb-0 w-full sm:w-auto">
          <Filter className="h-4 w-4 shrink-0 text-muted-foreground" />
          {["all", "open", "in_progress", "waiting_on_customer", "resolved"].map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                statusFilter === status
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary text-muted-foreground hover:text-foreground"
              }`}
            >
              {status === "all" ? "All Tickets" : statusConfig[status as TicketStatus]?.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64 shrink-0">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search tickets, customers..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-9 rounded-md border border-border bg-background pl-9 pr-4 text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-1 focus:ring-primary/50 focus:border-primary/50"
          />
        </div>
      </div>

      {/* Tickets Table */}
      <div className="rounded-xl border border-border bg-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-secondary/50 text-xs uppercase text-muted-foreground border-b border-border">
              <tr>
                <th className="px-4 py-3 font-medium">Ticket Details</th>
                <th className="px-4 py-3 font-medium">Customer</th>
                <th className="px-4 py-3 font-medium">Status & Priority</th>
                <th className="px-4 py-3 font-medium">Assigned To</th>
                <th className="px-4 py-3 font-medium text-right">Updated</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredTickets.map((ticket) => {
                const sc = statusConfig[ticket.status];
                const pc = priorityConfig[ticket.priority];
                const StatusIcon = sc.icon;

                return (
                  <tr key={ticket.id} className="hover:bg-secondary/30 transition-colors group">
                    <td className="px-4 py-3">
                      <div className="flex flex-col min-w-0 max-w-[300px]">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-mono text-xs text-muted-foreground">{ticket.ticketNumber}</span>
                          <span className="truncate text-xs text-muted-foreground">{ticket.category}</span>
                        </div>
                        <span className="font-medium text-foreground truncate group-hover:text-primary transition-colors">
                          {ticket.subject}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-col">
                        <span className="font-medium text-foreground">{ticket.customer}</span>
                        <div className="flex items-center gap-1 text-xs text-muted-foreground mt-0.5">
                          <Mail className="h-3 w-3" />
                          <span className="truncate max-w-[150px]">{ticket.email}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-col gap-1.5 items-start">
                        <span className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-medium ${sc.bg} ${sc.color}`}>
                          <StatusIcon className="h-3 w-3" />
                          {sc.label}
                        </span>
                        <span className={`text-[10px] font-medium ${pc.color}`}>
                          ● {pc.label}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      {ticket.assignedTo ? (
                        <div className="flex items-center gap-2">
                          <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center text-[10px] font-bold text-primary">
                            {ticket.assignedTo.charAt(0)}
                          </div>
                          <span className="text-xs text-foreground">{ticket.assignedTo}</span>
                        </div>
                      ) : (
                        <button className="text-xs text-primary hover:text-primary/80 font-medium">
                          Assign to me
                        </button>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right text-xs text-muted-foreground whitespace-nowrap">
                      {new Date(ticket.updatedAt).toLocaleDateString()}<br/>
                      {new Date(ticket.updatedAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button className="rounded-md p-1.5 text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors">
                        <MoreVertical className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {filteredTickets.length === 0 && (
          <div className="p-12 text-center text-muted-foreground">
            No tickets found matching your criteria.
          </div>
        )}
      </div>
    </div>
  );
}
