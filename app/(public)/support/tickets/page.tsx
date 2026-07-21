"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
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
  Loader2,
} from "lucide-react";
import { useLanguage } from "@/lib/useLanguage";
import { useTranslatedContent } from "@/hooks/useTranslatedContent";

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

// Composant pour afficher un ticket traduit
function TicketItem({ ticket, onClick }: { ticket: typeof sampleTickets[0]; onClick: () => void }) {
  const { language } = useLanguage();
  const sc = statusConfig[ticket.status];
  const pc = priorityConfig[ticket.priority];
  const messageCount = ticket.messages.length;

  // Traductions dynamiques
  const { translatedText: translatedSubject, isTranslating: translatingSubject } = useTranslatedContent(ticket.subject);
  const { translatedText: translatedCategory, isTranslating: translatingCategory } = useTranslatedContent(ticket.category);
  const { translatedText: translatedStatus, isTranslating: translatingStatus } = useTranslatedContent(sc.label);
  const { translatedText: translatedPriority, isTranslating: translatingPriority } = useTranslatedContent(pc.label);
  const { translatedText: translatedMessages, isTranslating: translatingMessages } = useTranslatedContent(messageCount > 1 ? "messages" : "message");
  const { translatedText: translatedUpdated, isTranslating: translatingUpdated } = useTranslatedContent("Updated");

  const displaySubject = language === "fr" ? translatedSubject : ticket.subject;
  const displayCategory = language === "fr" ? translatedCategory : ticket.category;
  const displayStatus = language === "fr" ? translatedStatus : sc.label;
  const displayPriority = language === "fr" ? translatedPriority : pc.label;
  const displayMessages = language === "fr" ? translatedMessages : (messageCount > 1 ? "messages" : "message");
  const displayUpdated = language === "fr" ? translatedUpdated : "Updated";

  return (
    <button
      onClick={onClick}
      className="w-full text-left group rounded-xl border border-border bg-card p-5 transition-all hover:border-primary/20 hover:shadow-lg hover:shadow-primary/5 hover:-translate-y-px"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2 mb-1.5">
            <span className="font-mono text-xs text-muted-foreground">
              {ticket.ticketNumber}
            </span>
            <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-medium ${sc.bg} ${sc.color}`}>
              {translatingStatus && language === "fr" ? "..." : displayStatus}
            </span>
            <span className={`text-[10px] font-medium ${pc.color}`}>
              ● {translatingPriority && language === "fr" ? "..." : displayPriority}
            </span>
          </div>
          <h3 className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors">
            {translatingSubject && language === "fr" ? "Traduction..." : displaySubject}
          </h3>
          <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
            <span>{translatingCategory && language === "fr" ? "..." : displayCategory}</span>
            <span className="flex items-center gap-1">
              <MessageSquare className="h-3 w-3" />
              {messageCount} {translatingMessages && language === "fr" ? "..." : displayMessages}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {translatingUpdated && language === "fr" ? "..." : displayUpdated} {new Date(ticket.updatedAt).toLocaleDateString()}
            </span>
          </div>
        </div>
        <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground/40 group-hover:text-primary transition-colors mt-1" />
      </div>
    </button>
  );
}

// Composant pour afficher les messages d'un ticket
function TicketMessage({ message, isAgent }: { message: typeof sampleTickets[0]['messages'][0]; isAgent: boolean }) {
  const { language } = useLanguage();
  const { translatedText: translatedMessage, isTranslating: translatingMessage } = useTranslatedContent(message.message);
  const { translatedText: translatedSender, isTranslating: translatingSender } = useTranslatedContent(isAgent ? "Support Agent" : "You");

  const displayMessage = language === "fr" ? translatedMessage : message.message;
  const displaySender = language === "fr" ? translatedSender : (isAgent ? "Support Agent" : "You");

  return (
    <div
      className={`rounded-xl border p-4 ${isAgent
        ? "border-primary/20 bg-primary/5 ml-4 sm:ml-8"
        : "border-border bg-card mr-4 sm:mr-8"
        }`}
    >
      <div className="flex items-center gap-2 mb-2">
        <div
          className={`h-7 w-7 rounded-full flex items-center justify-center text-xs font-bold ${isAgent
            ? "bg-primary/20 text-primary"
            : "bg-secondary text-muted-foreground"
            }`}
        >
          {isAgent ? "A" : "Y"}
        </div>
        <span className="text-sm font-medium text-foreground">
          {translatingSender && language === "fr" ? "..." : displaySender}
        </span>
        <span className="text-xs text-muted-foreground">
          {new Date(message.createdAt).toLocaleString()}
        </span>
      </div>
      <p className="text-sm text-muted-foreground leading-relaxed pl-9">
        {translatingMessage && language === "fr" ? "Traduction..." : displayMessage}
      </p>
    </div>
  );
}

export default function TicketsPage() {
  const { t, language } = useLanguage();
  const [selectedTicket, setSelectedTicket] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [replyText, setReplyText] = useState("");
  const [loading, setLoading] = useState(true);

  // Traductions UI
  const { translatedText: translatedBackToTickets, isTranslating: translatingBackToTickets } = useTranslatedContent("Back to tickets");
  const { translatedText: translatedPriority, isTranslating: translatingPriority } = useTranslatedContent("priority");
  const { translatedText: translatedCreated, isTranslating: translatingCreated } = useTranslatedContent("Created");
  const { translatedText: translatedTypeReply, isTranslating: translatingTypeReply } = useTranslatedContent("Type your reply...");
  const { translatedText: translatedAttachFile, isTranslating: translatingAttachFile } = useTranslatedContent("Attach file");
  const { translatedText: translatedSendReply, isTranslating: translatingSendReply } = useTranslatedContent("Send Reply");
  const { translatedText: translatedSupport, isTranslating: translatingSupport } = useTranslatedContent("Support");
  const { translatedText: translatedMyTickets, isTranslating: translatingMyTickets } = useTranslatedContent("My Tickets");
  const { translatedText: translatedTrackManage, isTranslating: translatingTrackManage } = useTranslatedContent("Track and manage your support requests.");
  const { translatedText: translatedNewTicket, isTranslating: translatingNewTicket } = useTranslatedContent("New Ticket");
  const { translatedText: translatedAll, isTranslating: translatingAll } = useTranslatedContent("All");
  const { translatedText: translatedNoTicketsFound, isTranslating: translatingNoTicketsFound } = useTranslatedContent("No tickets found");
  const { translatedText: translatedNoTicketsMatch, isTranslating: translatingNoTicketsMatch } = useTranslatedContent("No tickets match the selected filter.");
  const { translatedText: translatedNoTicketsSubmitted, isTranslating: translatingNoTicketsSubmitted } = useTranslatedContent("You haven't submitted any tickets yet.");
  const { translatedText: translatedSubmitFirst, isTranslating: translatingSubmitFirst } = useTranslatedContent("Submit your first ticket");

  // Traductions des statuts pour les filtres
  const { translatedText: translatedOpen, isTranslating: translatingOpen } = useTranslatedContent("Open");
  const { translatedText: translatedInProgress, isTranslating: translatingInProgress } = useTranslatedContent("In Progress");
  const { translatedText: translatedWaitingOnYou, isTranslating: translatingWaitingOnYou } = useTranslatedContent("Waiting on you");
  const { translatedText: translatedResolved, isTranslating: translatingResolved } = useTranslatedContent("Resolved");
  const { translatedText: translatedClosed, isTranslating: translatingClosed } = useTranslatedContent("Closed");

  useEffect(() => {
    // Simuler le chargement
    setTimeout(() => setLoading(false), 500);
  }, []);

  const filteredTickets = sampleTickets.filter(
    (t) => statusFilter === "all" || t.status === statusFilter
  );

  const activeTicket = sampleTickets.find((t) => t.id === selectedTicket);

  // Helper pour afficher le texte traduit
  const displayText = (translated: string, original: string, isTranslating: boolean): string => {
    if (language === "fr") {
      if (isTranslating) return "Traduction...";
      return translated || original;
    }
    return original;
  };

  // Helper pour les statuts traduits
  const getTranslatedStatus = (status: TicketStatus): string => {
    const map: Record<TicketStatus, string> = {
      open: translatedOpen,
      in_progress: translatedInProgress,
      waiting_on_customer: translatedWaitingOnYou,
      resolved: translatedResolved,
      closed: translatedClosed,
    };
    return displayText(map[status], statusConfig[status].label, false);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] gap-3">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <span className="text-sm text-muted-foreground">{t("loading")}</span>
      </div>
    );
  }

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
          {displayText(translatedBackToTickets, "Back to tickets", translatingBackToTickets)}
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
                  {getTranslatedStatus(activeTicket.status)}
                </span>
                <span className={`text-xs font-medium ${pc.color}`}>
                  {displayText(translatedPriority, "priority", translatingPriority)}
                </span>
              </div>
              <h1 className="text-xl font-bold text-foreground">
                {activeTicket.subject}
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">
                {activeTicket.category} · {displayText(translatedCreated, "Created", translatingCreated)}{" "}
                {new Date(activeTicket.createdAt).toLocaleDateString()}
              </p>
              {language === "fr" && (
                <span className="text-xs text-muted-foreground">🇫🇷 Traduction automatique</span>
              )}
            </div>
          </div>
        </div>

        {/* Messages thread */}
        <div className="space-y-4 mb-6">
          {activeTicket.messages.map((msg) => (
            <TicketMessage key={msg.id} message={msg} isAgent={msg.senderType === "agent"} />
          ))}
        </div>

        {/* Reply box */}
        {activeTicket.status !== "closed" && activeTicket.status !== "resolved" && (
          <div className="rounded-xl border border-border bg-card p-4">
            <textarea
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              placeholder={displayText(translatedTypeReply, "Type your reply...", translatingTypeReply)}
              rows={3}
              className="w-full rounded-lg border border-border bg-background px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition-all resize-y mb-3"
            />
            <div className="flex items-center justify-between">
              <button className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
                <Paperclip className="h-4 w-4" />
                {displayText(translatedAttachFile, "Attach file", translatingAttachFile)}
              </button>
              <button className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-all hover:bg-primary/90 disabled:opacity-50">
                <Send className="h-4 w-4" />
                {displayText(translatedSendReply, "Send Reply", translatingSendReply)}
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
        <Link href="/support" className="hover:text-foreground transition-colors">
          {displayText(translatedSupport, "Support", translatingSupport)}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="text-foreground font-medium">
          {displayText(translatedMyTickets, "My Tickets", translatingMyTickets)}
        </span>
      </nav>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">
            {displayText(translatedMyTickets, "My Tickets", translatingMyTickets)}
          </h1>
          <p className="mt-1 text-muted-foreground">
            {displayText(translatedTrackManage, "Track and manage your support requests.", translatingTrackManage)}
          </p>
          {language === "fr" && (
            <span className="text-xs text-muted-foreground">🇫🇷 Traduction automatique</span>
          )}
        </div>
        <Link
          href="/support/tickets/new"
          className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-all hover:bg-primary/90 hover:shadow-lg hover:shadow-primary/25 self-start"
        >
          <Plus className="h-4 w-4" />
          {displayText(translatedNewTicket, "New Ticket", translatingNewTicket)}
        </Link>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-2 mb-6 overflow-x-auto pb-2">
        <Filter className="h-4 w-4 shrink-0 text-muted-foreground" />
        {[
          { key: "all", label: displayText(translatedAll, "All", translatingAll) },
          { key: "open", label: getTranslatedStatus("open") },
          { key: "in_progress", label: getTranslatedStatus("in_progress") },
          { key: "waiting_on_customer", label: getTranslatedStatus("waiting_on_customer") },
          { key: "resolved", label: getTranslatedStatus("resolved") },
          { key: "closed", label: getTranslatedStatus("closed") },
        ].map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setStatusFilter(key)}
            className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium transition-all ${statusFilter === key
              ? "bg-primary text-primary-foreground"
              : "bg-secondary text-muted-foreground hover:text-foreground"
              }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Tickets List */}
      {filteredTickets.length === 0 ? (
        <div className="rounded-xl border border-border bg-card p-12 text-center">
          <Ticket className="h-12 w-12 text-muted-foreground/20 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-foreground mb-2">
            {displayText(translatedNoTicketsFound, "No tickets found", translatingNoTicketsFound)}
          </h3>
          <p className="text-sm text-muted-foreground mb-4">
            {statusFilter !== "all"
              ? displayText(translatedNoTicketsMatch, "No tickets match the selected filter.", translatingNoTicketsMatch)
              : displayText(translatedNoTicketsSubmitted, "You haven't submitted any tickets yet.", translatingNoTicketsSubmitted)}
          </p>
          <Link
            href="/support/tickets/new"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:text-primary/80"
          >
            <Plus className="h-4 w-4" />
            {displayText(translatedSubmitFirst, "Submit your first ticket", translatingSubmitFirst)}
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredTickets.map((ticket) => (
            <TicketItem
              key={ticket.id}
              ticket={ticket}
              onClick={() => setSelectedTicket(ticket.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}