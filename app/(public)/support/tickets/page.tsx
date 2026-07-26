"use client";

import Link from "next/link";
import { useState, useEffect, useRef } from "react";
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
  Check,
  CheckCheck,
  CornerUpLeft,
  X,
} from "lucide-react";
import { useLanguage } from "@/lib/useLanguage";
import { useTranslatedContent } from "@/hooks/useTranslatedContent";
import { createClient } from "@/lib/supabase/client";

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

// Composant pour afficher un ticket traduit
function TicketItem({ ticket, onClick }: { ticket: any; onClick: () => void }) {
  const { language } = useLanguage();
  const sc = statusConfig[ticket.status as TicketStatus] || statusConfig.open;
  const pc = priorityConfig[ticket.priority] || priorityConfig.medium;
  const messageCount = ticket.messages?.length || 0;

  // Traductions dynamiques
  const { translatedText: translatedSubject, isTranslating: translatingSubject } = useTranslatedContent(ticket.subject);
  const { translatedText: translatedCategory, isTranslating: translatingCategory } = useTranslatedContent(ticket.category || "");
  const { translatedText: translatedStatus, isTranslating: translatingStatus } = useTranslatedContent(sc.label);
  const { translatedText: translatedPriority, isTranslating: translatingPriority } = useTranslatedContent(pc.label);
  const { translatedText: translatedMessages, isTranslating: translatingMessages } = useTranslatedContent(messageCount > 1 ? "messages" : "message");
  const { translatedText: translatedUpdated, isTranslating: translatingUpdated } = useTranslatedContent("Updated");

  const displaySubject = language === "fr" ? translatedSubject : ticket.subject;
  const displayCategory = language === "fr" ? translatedCategory : (ticket.category || "");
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
              TK-{ticket.ticket_number}
            </span>
            <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-medium ${sc.bg} ${sc.color}`}>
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
              {translatingUpdated && language === "fr" ? "..." : displayUpdated} {new Date(ticket.updated_at).toLocaleDateString()}
            </span>
          </div>
        </div>
        <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground/40 group-hover:text-primary transition-colors mt-1" />
      </div>
    </button>
  );
}

// Composant pour afficher les messages d'un ticket (style WhatsApp Web avec Réponse/Quote)
function TicketMessage({
  message,
  isAgent,
  isSeen,
  onQuote,
}: {
  message: any;
  isAgent: boolean;
  isSeen?: boolean;
  onQuote?: (sender: string, text: string) => void;
}) {
  const { language } = useLanguage();
  const { translatedText: translatedMessage, isTranslating: translatingMessage } = useTranslatedContent(message.message);
  const { translatedText: translatedSender, isTranslating: translatingSender } = useTranslatedContent(isAgent ? "Support Agent" : "You");

  const displayMessage = language === "fr" ? translatedMessage : message.message;
  const displaySender = language === "fr" ? translatedSender : (isAgent ? "Support Agent" : "You");
  const timeStr = new Date(message.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  // Parse quoted message metadata if present
  let quoteData: { sender: string; text: string } | null = null;
  let cleanMessage = displayMessage || "";

  if (typeof cleanMessage === "string" && cleanMessage.startsWith("[QUOTE:")) {
    const endIdx = cleanMessage.indexOf("]");
    if (endIdx > 7) {
      const quoteContent = cleanMessage.slice(7, endIdx);
      const colonIdx = quoteContent.indexOf(":");
      if (colonIdx > 0) {
        quoteData = {
          sender: quoteContent.slice(0, colonIdx),
          text: quoteContent.slice(colonIdx + 1),
        };
        cleanMessage = cleanMessage.slice(endIdx + 1).trim();
      }
    }
  }

  return (
    <div className={`group flex w-full my-2.5 ${isAgent ? "justify-start" : "justify-end"}`}>
      <div
        className={`relative max-w-[85%] sm:max-w-[75%] rounded-2xl px-4 py-3 shadow-md border transition-all ${
          isAgent
            ? "bg-[#202c33] text-slate-100 border-[#2a3942]/60 rounded-tl-none ml-2"
            : "bg-[#005c4b] text-white border-[#007a63]/40 rounded-tr-none mr-2"
        }`}
      >
        {/* Header inside bubble */}
        <div className="flex items-center justify-between gap-3 mb-1.5 border-b border-white/10 pb-1">
          <span className={`text-xs font-bold tracking-wide ${isAgent ? "text-[#00a884]" : "text-emerald-200"}`}>
            {translatingSender && language === "fr" ? "..." : displaySender}
          </span>
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-slate-300/80 font-mono">
              {new Date(message.created_at).toLocaleDateString()} {timeStr}
            </span>
            {onQuote && (
              <button
                onClick={() => onQuote(displaySender, cleanMessage)}
                title="Répondre à ce message"
                className="opacity-0 group-hover:opacity-100 transition-opacity p-0.5 rounded hover:bg-white/15 text-slate-300 hover:text-white"
              >
                <CornerUpLeft className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Quoted Message Preview inside bubble */}
        {quoteData && (
          <div className="mb-2.5 rounded-lg border-l-4 border-[#00a884] bg-black/30 p-2 text-xs">
            <p className="font-bold text-[#00a884]">En réponse à {quoteData.sender}</p>
            <p className="text-slate-200/90 line-clamp-2 italic">"{quoteData.text}"</p>
          </div>
        )}

        {/* Message body */}
        <p className="text-sm leading-relaxed whitespace-pre-wrap pr-12">
          {translatingMessage && language === "fr" ? "Traduction..." : cleanMessage}
        </p>

        {/* Timestamp & Status Checkmarks (Bottom Right) */}
        <div className="absolute right-3 bottom-2 flex items-center gap-1.5 text-[10px] opacity-90">
          <span className="text-slate-300/90">{timeStr}</span>
          {!isAgent && (
            <span>
              {isSeen ? (
                <span className="inline-flex items-center gap-0.5 text-[#53bdeb] font-bold">
                  <CheckCheck className="h-3.5 w-3.5 text-[#53bdeb]" /> Vu
                </span>
              ) : (
                <span className="inline-flex items-center gap-0.5 text-slate-300/70">
                  <Check className="h-3.5 w-3.5" /> Envoyé
                </span>
              )}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

export default function TicketsPage() {
  const { t, language } = useLanguage();
  const [selectedTicket, setSelectedTicket] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [replyText, setReplyText] = useState("");
  const [replyingTo, setReplyingTo] = useState<{ sender: string; text: string } | null>(null);
  const [tickets, setTickets] = useState<any[]>([]);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [sendingReply, setSendingReply] = useState(false);
  const [isOtherTyping, setIsOtherTyping] = useState(false);
  const [otherReadAt, setOtherReadAt] = useState<string | null>(null);

  const typingTimeoutRef = useRef<any>(null);
  const channelRef = useRef<any>(null);
  const pollingRef = useRef<any>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const lastMsgCountRef = useRef<number>(0);

  // Auto scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [tickets, selectedTicket]);

  // Mark ticket as read + Polling + Broadcast when a ticket is selected
  useEffect(() => {
    if (!selectedTicket || !currentUser) return;
    const supabase = createClient();

    // ── Mark ticket as read immediately ──
    supabase.from("ticket_read_receipts").upsert(
      { ticket_id: selectedTicket, user_id: currentUser.id, last_read_at: new Date().toISOString() },
      { onConflict: "ticket_id,user_id" }
    ).then(() => console.log("[ReadReceipt] Marked as read"));

    // ── Broadcast channel for typing + instant seen ──
    const channel = supabase.channel(`room-ticket-${selectedTicket}`, {
      config: { broadcast: { self: false } },
    });

    channel
      .on("broadcast", { event: "typing" }, (payload) => {
        if (payload.payload?.senderId !== currentUser?.id) {
          setIsOtherTyping(payload.payload?.isTyping || false);
        }
      })
      .on("broadcast", { event: "seen" }, (payload) => {
        if (payload.payload?.readerId !== currentUser?.id) {
          setOtherReadAt(payload.payload?.timestamp || new Date().toISOString());
        }
      })
      .subscribe((status) => {
        if (status === "SUBSCRIBED") {
          channel.send({
            type: "broadcast",
            event: "seen",
            payload: { readerId: currentUser?.id, timestamp: new Date().toISOString() },
          });
        }
      });

    channelRef.current = channel;

    // ── Polling every 3s for messages + read receipts ──
    async function pollData() {
      // Poll messages
      const { data } = await supabase
        .from("ticket_messages")
        .select("*")
        .eq("ticket_id", selectedTicket)
        .order("created_at", { ascending: true });

      if (data && data.length !== lastMsgCountRef.current) {
        lastMsgCountRef.current = data.length;
        setTickets((prev) =>
          prev.map((t) =>
            t.id === selectedTicket ? { ...t, messages: data } : t
          )
        );
        const lastMsg = data[data.length - 1];
        if (lastMsg && lastMsg.sender_type !== "customer") {
          setIsOtherTyping(false);
        }

        // Update our read receipt when new messages arrive
        supabase.from("ticket_read_receipts").upsert(
          { ticket_id: selectedTicket, user_id: currentUser.id, last_read_at: new Date().toISOString() },
          { onConflict: "ticket_id,user_id" }
        );
      }

      // Poll read receipts from agents/other users
      const { data: receipts } = await supabase
        .from("ticket_read_receipts")
        .select("last_read_at, user_id")
        .eq("ticket_id", selectedTicket)
        .neq("user_id", currentUser.id);

      if (receipts && receipts.length > 0) {
        // Take the most recent read time from any other user
        const latestRead = receipts.reduce((latest: string, r: any) =>
          r.last_read_at > latest ? r.last_read_at : latest
        , "");
        if (latestRead) {
          setOtherReadAt(latestRead);
        }
      }
    }

    pollData();
    pollingRef.current = setInterval(pollData, 3000);

    return () => {
      clearInterval(pollingRef.current);
      supabase.removeChannel(channel);
      channelRef.current = null;
    };
  }, [selectedTicket, currentUser]);

  const handleReplyChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    setReplyText(val);

    if (channelRef.current && currentUser) {
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);

      channelRef.current.send({
        type: "broadcast",
        event: "typing",
        payload: { isTyping: true, senderId: currentUser.id },
      });

      typingTimeoutRef.current = setTimeout(() => {
        channelRef.current?.send({
          type: "broadcast",
          event: "typing",
          payload: { isTyping: false, senderId: currentUser.id },
        });
      }, 2000);
    }
  };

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

  async function loadTickets() {
    setLoading(true);
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setLoading(false);
      return;
    }
    setCurrentUser(user);

    const { data, error } = await supabase
      .from("tickets")
      .select(`
        *,
        messages:ticket_messages(*)
      `)
      .eq("created_by", user.id)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error loading tickets:", error);
    } else {
      const formatted = (data || []).map((t: any) => ({
        ...t,
        messages: (t.messages || []).sort(
          (a: any, b: any) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
        )
      }));
      setTickets(formatted);
    }
    setLoading(false);
  }

  useEffect(() => {
    loadTickets();
  }, []);

  const handleSendReply = async () => {
    if (!replyText.trim() || !selectedTicket || !currentUser) return;
    setSendingReply(true);
    const finalMessage = replyingTo
      ? `[QUOTE:${replyingTo.sender}:${replyingTo.text.replace(/[\r\n]/g, " ")}] ${replyText.trim()}`
      : replyText.trim();

    const supabase = createClient();
    const { error } = await supabase
      .from("ticket_messages")
      .insert({
        ticket_id: selectedTicket,
        sender_id: currentUser.id,
        sender_type: "customer",
        message: finalMessage,
      });

    if (error) {
      console.error("Error sending reply:", error);
    } else {
      setReplyText("");
      setReplyingTo(null);
      // Stop typing broadcast
      channelRef.current?.send({
        type: "broadcast",
        event: "typing",
        payload: { isTyping: false, senderId: currentUser.id },
      });
      // Immediately fetch updated messages
      const { data: newMsgs } = await supabase
        .from("ticket_messages")
        .select("*")
        .eq("ticket_id", selectedTicket)
        .order("created_at", { ascending: true });
      
      if (newMsgs) {
        lastMsgCountRef.current = newMsgs.length;
        setTickets(prev => prev.map(t => t.id === selectedTicket ? { ...t, messages: newMsgs } : t));
      }
    }
    setSendingReply(false);
  };

  const filteredTickets = tickets.filter(
    (t) => statusFilter === "all" || t.status === statusFilter
  );

  const activeTicket = tickets.find((t) => t.id === selectedTicket);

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
    const sc = statusConfig[activeTicket.status as TicketStatus] || statusConfig.open;
    const pc = priorityConfig[activeTicket.priority] || priorityConfig.medium;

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
                  TK-{activeTicket.ticket_number}
                </span>
                <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${sc.bg} ${sc.color}`}>
                  {getTranslatedStatus(activeTicket.status as TicketStatus)}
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
                {new Date(activeTicket.created_at).toLocaleDateString()}
              </p>
              {language === "fr" && (
                <span className="text-xs text-muted-foreground">🇫🇷 Traduction automatique</span>
              )}
            </div>
          </div>
        </div>

        {/* Messages thread */}
        <div className="space-y-4 mb-6">
          {/* Main ticket description as first message */}
          <div className="rounded-xl border border-border bg-card mr-4 sm:mr-8 p-4">
            <div className="flex items-center gap-2 mb-2">
              <div className="h-7 w-7 rounded-full bg-secondary text-muted-foreground flex items-center justify-center text-xs font-bold">
                Y
              </div>
              <span className="text-sm font-medium text-foreground">You</span>
              <span className="text-xs text-muted-foreground">
                {new Date(activeTicket.created_at).toLocaleString()}
              </span>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed pl-9">
              {activeTicket.description}
            </p>
          </div>

          {activeTicket.messages.map((msg: any, idx: number) => {
            const isAgentMsg = msg.sender_type === "agent" || msg.sender_type === "ai";
            // A customer message is "Vu" if the agent opened the ticket AFTER this message was sent
            let msgIsSeen = false;
            if (!isAgentMsg && otherReadAt) {
              const msgTime = new Date(msg.created_at).getTime();
              const readTime = new Date(otherReadAt).getTime();
              msgIsSeen = readTime > msgTime;
            }
            return (
              <TicketMessage
                key={msg.id}
                message={msg}
                isAgent={isAgentMsg}
                isSeen={msgIsSeen}
                onQuote={(sender, text) => setReplyingTo({ sender, text })}
              />
            );
          })}

          {/* Typing Indicator */}
          {isOtherTyping && (
            <div className="flex items-center gap-2 p-3 text-xs text-primary bg-primary/10 rounded-xl border border-primary/20 animate-pulse ml-4 sm:ml-8">
              <div className="flex gap-1 items-center">
                <span className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce" />
                <span className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce delay-100" />
                <span className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce delay-200" />
              </div>
              <span className="font-medium">Un agent de support est en train d'écrire...</span>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Reply box with Quote preview */}
        {activeTicket.status !== "closed" && activeTicket.status !== "resolved" && (
          <div className="rounded-xl border border-border bg-card p-4">
            {/* Quoted message banner */}
            {replyingTo && (
              <div className="flex items-center justify-between bg-[#111b21] border-l-4 border-[#00a884] p-3 rounded-t-lg text-xs mb-3 animate-in fade-in duration-150">
                <div className="min-w-0 flex-1 pr-2">
                  <p className="font-bold text-[#00a884]">En réponse à {replyingTo.sender}</p>
                  <p className="text-slate-300 truncate">{replyingTo.text}</p>
                </div>
                <button
                  onClick={() => setReplyingTo(null)}
                  className="p-1 text-slate-400 hover:text-white rounded-full hover:bg-white/10"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}

            <textarea
              value={replyText}
              onChange={handleReplyChange}
              placeholder={displayText(translatedTypeReply, "Type your reply...", translatingTypeReply)}
              rows={3}
              className="w-full rounded-lg border border-border bg-background px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition-all resize-y mb-3"
            />
            <div className="flex items-center justify-between">
              <button className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
                <Paperclip className="h-4 w-4" />
                {displayText(translatedAttachFile, "Attach file", translatingAttachFile)}
              </button>
              <button
                onClick={handleSendReply}
                disabled={sendingReply || !replyText.trim()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-all hover:bg-primary/90 disabled:opacity-50"
              >
                {sendingReply ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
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