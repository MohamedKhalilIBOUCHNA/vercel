"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ChevronRight,
  Ticket,
  Clock,
  Filter,
  Plus,
  MessageSquare,
  ArrowLeft,
  Send,
  Paperclip,
} from "lucide-react";

type TicketStatus = "open" | "in_progress" | "waiting_on_customer" | "resolved" | "closed";

const statusConfig: Record<TicketStatus, { label: string; color: string; bg: string }> = {
  open: { label: "Open", color: "text-blue-400", bg: "bg-blue-500/10 border-blue-500/20" },
  in_progress: { label: "In Progress", color: "text-amber-400", bg: "bg-amber-500/10 border-amber-500/20" },
  waiting_on_customer: { label: "Waiting on you", color: "text-orange-400", bg: "bg-orange-500/10 border-orange-500/20" },
  resolved: { label: "Resolved", color: "text-emerald-400", bg: "bg-emerald-500/10 border-emerald-500/20" },
  closed: { label: "Closed", color: "text-muted-foreground", bg: "bg-secondary border-border" },
};

const priorityConfig: Record<string, { label: string; color: string }> = {
  low: { label: "Low", color: "text-blue-400" },
  medium: { label: "Medium", color: "text-amber-400" },
  high: { label: "High", color: "text-orange-400" },
  urgent: { label: "Urgent", color: "text-red-400" },
};

// Sample tickets
const sampleTickets = [
  {
    id: "t1",
    ticketNumber: "TK-1042",
    subject: "Cannot access DGX A100 node after credit top-up",
    status: "in_progress" as TicketStatus,
    priority: "high",
    category: "GPU & Infrastructure",
    createdAt: "2026-07-12T10:30:00Z",
    updatedAt: "2026-07-13T14:20:00Z",
    messages: [
      {
        id: "m1",
        senderType: "customer",
        message: "I topped up my account with 5000 MAD this morning but my DGX A100 instance is still showing as suspended. Can you check?",
        createdAt: "2026-07-12T10:30:00Z",
      },
      {
        id: "m2",
        senderType: "agent",
        message: "Hi! Thanks for reaching out. I can see the payment was received. It looks like there's a provisioning delay on node dgx-a100-03. I'm escalating to the infra team and will update you within 2 hours.",
        createdAt: "2026-07-12T11:15:00Z",
      },
      {
        id: "m3",
        senderType: "agent",
        message: "Update: The node has been reprovisioned and your instance should be accessible now. Please try connecting via SSH and let me know if it works.",
        createdAt: "2026-07-13T14:20:00Z",
      },
    ],
  },
  {
    id: "t2",
    ticketNumber: "TK-1038",
    subject: "Request for invoice with ICE and RC details",
    status: "resolved" as TicketStatus,
    priority: "medium",
    category: "Billing & Account",
    createdAt: "2026-07-10T09:00:00Z",
    updatedAt: "2026-07-11T16:00:00Z",
    messages: [
      {
        id: "m4",
        senderType: "customer",
        message: "I need a formal invoice with our company ICE and RC numbers for our accounting department. Company: TechCorp SARL, ICE: 002145678000045, RC: 123456.",
        createdAt: "2026-07-10T09:00:00Z",
      },
      {
        id: "m5",
        senderType: "agent",
        message: "Done! The updated invoice has been generated and sent to your email. You can also download it from your account dashboard under Billing > Invoices.",
        createdAt: "2026-07-11T16:00:00Z",
      },
    ],
  },
  {
    id: "t3",
    ticketNumber: "TK-1045",
    subject: "Docker container fails to start with GPU access",
    status: "open" as TicketStatus,
    priority: "urgent",
    category: "GPU & Infrastructure",
    createdAt: "2026-07-14T08:00:00Z",
    updatedAt: "2026-07-14T08:00:00Z",
    messages: [
      {
        id: "m6",
        senderType: "customer",
        message: "Getting error: 'docker: Error response from daemon: could not select device driver \"\" with capabilities: [[gpu]].' when running docker run --gpus all. This was working yesterday.",
        createdAt: "2026-07-14T08:00:00Z",
      },
    ],
  },
];

export default function TicketsPage() {
  const [selectedTicket, setSelectedTicket] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [replyText, setReplyText] = useState("");

  const filteredTickets = sampleTickets.filter(
    (t) => statusFilter === "all" || t.status === statusFilter
  );

  const activeTicket = sampleTickets.find((t) => t.id === selectedTicket);

  // Ticket detail view
  if (activeTicket) {
    const sc = statusConfig[activeTicket.status];
    const pc = priorityConfig[activeTicket.priority];

    return (
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        {/* Back */}
        <button
          onClick={() => setSelectedTicket(null)}
          className="flex items-center gap-1.5 text-sm font-medium text-primary hover:text-primary/80 transition-colors mb-6"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to tickets
        </button>

        {/* Ticket header */}
        <div className="rounded-xl border border-border bg-card p-6 mb-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="font-mono text-sm text-muted-foreground">
                  {activeTicket.ticketNumber}
                </span>
                <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${sc.bg} ${sc.color}`}>
                  {sc.label}
                </span>
                <span className={`text-xs font-medium ${pc.color}`}>
                  {pc.label} priority
                </span>
              </div>
              <h1 className="text-xl font-bold text-foreground">
                {activeTicket.subject}
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">
                {activeTicket.category} · Created{" "}
                {new Date(activeTicket.createdAt).toLocaleDateString()}
              </p>
            </div>
          </div>
        </div>

        {/* Messages thread */}
        <div className="space-y-4 mb-6">
          {activeTicket.messages.map((msg) => (
            <div
              key={msg.id}
              className={`rounded-xl border p-4 ${
                msg.senderType === "agent"
                  ? "border-primary/20 bg-primary/5 ml-4 sm:ml-8"
                  : "border-border bg-card mr-4 sm:mr-8"
              }`}
            >
              <div className="flex items-center gap-2 mb-2">
                <div
                  className={`h-7 w-7 rounded-full flex items-center justify-center text-xs font-bold ${
                    msg.senderType === "agent"
                      ? "bg-primary/20 text-primary"
                      : "bg-secondary text-muted-foreground"
                  }`}
                >
                  {msg.senderType === "agent" ? "A" : "Y"}
                </div>
                <span className="text-sm font-medium text-foreground">
                  {msg.senderType === "agent" ? "Support Agent" : "You"}
                </span>
                <span className="text-xs text-muted-foreground">
                  {new Date(msg.createdAt).toLocaleString()}
                </span>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed pl-9">
                {msg.message}
              </p>
            </div>
          ))}
        </div>

        {/* Reply box */}
        {activeTicket.status !== "closed" && activeTicket.status !== "resolved" && (
          <div className="rounded-xl border border-border bg-card p-4">
            <textarea
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              placeholder="Type your reply..."
              rows={3}
              className="w-full rounded-lg border border-border bg-background px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition-all resize-y mb-3"
            />
            <div className="flex items-center justify-between">
              <button className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
                <Paperclip className="h-4 w-4" />
                Attach file
              </button>
              <button className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-all hover:bg-primary/90 disabled:opacity-50">
                <Send className="h-4 w-4" />
                Send Reply
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Ticket list view
  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-sm text-muted-foreground mb-6">
        <Link href="/support" className="hover:text-foreground transition-colors">Support</Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="text-foreground font-medium">My Tickets</span>
      </nav>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">My Tickets</h1>
          <p className="mt-1 text-muted-foreground">
            Track and manage your support requests.
          </p>
        </div>
        <Link
          href="/support/tickets/new"
          className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-all hover:bg-primary/90 hover:shadow-lg hover:shadow-primary/25 self-start"
        >
          <Plus className="h-4 w-4" />
          New Ticket
        </Link>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-2 mb-6 overflow-x-auto pb-2">
        <Filter className="h-4 w-4 shrink-0 text-muted-foreground" />
        {["all", "open", "in_progress", "waiting_on_customer", "resolved", "closed"].map(
          (status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium transition-all ${
                statusFilter === status
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary text-muted-foreground hover:text-foreground"
              }`}
            >
              {status === "all"
                ? "All"
                : statusConfig[status as TicketStatus]?.label || status}
            </button>
          )
        )}
      </div>

      {/* Tickets List */}
      {filteredTickets.length === 0 ? (
        <div className="rounded-xl border border-border bg-card p-12 text-center">
          <Ticket className="h-12 w-12 text-muted-foreground/20 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-foreground mb-2">
            No tickets found
          </h3>
          <p className="text-sm text-muted-foreground mb-4">
            {statusFilter !== "all"
              ? "No tickets match the selected filter."
              : "You haven't submitted any tickets yet."}
          </p>
          <Link
            href="/support/tickets/new"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:text-primary/80"
          >
            <Plus className="h-4 w-4" />
            Submit your first ticket
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredTickets.map((ticket) => {
            const sc = statusConfig[ticket.status];
            const pc = priorityConfig[ticket.priority];
            return (
              <button
                key={ticket.id}
                onClick={() => setSelectedTicket(ticket.id)}
                className="w-full text-left group rounded-xl border border-border bg-card p-5 transition-all hover:border-primary/20 hover:shadow-lg hover:shadow-primary/5 hover:-translate-y-px"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 mb-1.5">
                      <span className="font-mono text-xs text-muted-foreground">
                        {ticket.ticketNumber}
                      </span>
                      <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-medium ${sc.bg} ${sc.color}`}>
                        {sc.label}
                      </span>
                      <span className={`text-[10px] font-medium ${pc.color}`}>
                        ● {pc.label}
                      </span>
                    </div>
                    <h3 className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors">
                      {ticket.subject}
                    </h3>
                    <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                      <span>{ticket.category}</span>
                      <span className="flex items-center gap-1">
                        <MessageSquare className="h-3 w-3" />
                        {ticket.messages.length} message{ticket.messages.length !== 1 ? "s" : ""}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        Updated {new Date(ticket.updatedAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                  <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground/40 group-hover:text-primary transition-colors mt-1" />
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
