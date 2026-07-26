"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  Clock,
  User,
  Send,
  Star,
  MoreHorizontal,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Mail,
  AlertCircle,
  CheckCircle2,
  MessageSquare,
  StickyNote,
  UserPlus,
  Calendar,
  XCircle,
  Forward,
  Plus,
  X,
  Trash2,
  Check,
  CheckCheck,
  CornerUpLeft,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

// ─── Types ───────────────────────────────────────────────────────────────────

type TicketStatus =
  | "open"
  | "in_progress"
  | "waiting_on_customer"
  | "resolved"
  | "closed";

const statusConfig: Record<
  TicketStatus,
  { label: string; color: string; bg: string; icon: any }
> = {
  open: {
    label: "Open",
    color: "text-blue-500",
    bg: "bg-blue-500/10",
    icon: AlertCircle,
  },
  in_progress: {
    label: "In Progress",
    color: "text-amber-500",
    bg: "bg-amber-500/10",
    icon: Clock,
  },
  waiting_on_customer: {
    label: "Waiting on Customer",
    color: "text-orange-500",
    bg: "bg-orange-500/10",
    icon: Clock,
  },
  resolved: {
    label: "Resolved",
    color: "text-emerald-500",
    bg: "bg-emerald-500/10",
    icon: CheckCircle2,
  },
  closed: {
    label: "Closed",
    color: "text-muted-foreground",
    bg: "bg-secondary",
    icon: CheckCircle2,
  },
};

const priorityConfig: Record<
  string,
  { label: string; dot: string; color: string }
> = {
  low: { label: "Low", dot: "bg-green-500", color: "text-green-500" },
  medium: { label: "Medium", dot: "bg-amber-500", color: "text-amber-500" },
  high: { label: "High", dot: "bg-orange-500", color: "text-orange-500" },
  urgent: { label: "Urgent", dot: "bg-red-500", color: "text-red-500" },
};

const categories = [
  "GPU & Infrastructure",
  "Billing & Account",
  "Training & Certifications",
  "Account Access",
  "Performance Issue",
  "Bug Report",
  "Feature Request",
  "Other",
];

interface TicketDetail {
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

interface TicketMessage {
  id: string;
  ticket_id: string;
  sender_id: string | null;
  sender_type: "customer" | "agent" | "ai";
  message: string;
  attachments: any[];
  created_at: string;
  sender?: { full_name: string | null; role: string | null } | null;
}

interface SidebarTicket {
  id: string;
  ticket_number: number;
  subject: string;
  status: TicketStatus;
  created_at: string;
  creator?: { full_name: string | null } | null;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h`;
  const days = Math.floor(hours / 24);
  return `${days}d`;
}

function formatFullDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("en-US", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

// ─── Component ───────────────────────────────────────────────────────────────

export default function TicketDetailPage() {
  const params = useParams();
  const router = useRouter();
  const ticketId = params.id as string;

  const [ticket, setTicket] = useState<TicketDetail | null>(null);
  const [messages, setMessages] = useState<TicketMessage[]>([]);
  const [recentTickets, setRecentTickets] = useState<SidebarTicket[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Interaction states
  const [replyText, setReplyText] = useState("");
  const [replyingTo, setReplyingTo] = useState<{ sender: string; text: string } | null>(null);
  const [replyMode, setReplyMode] = useState<"reply" | "note">("reply");
  const [sending, setSending] = useState(false);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [agentProfile, setAgentProfile] = useState<{ full_name: string | null } | null>(null);
  
  // Right sidebar state
  const [editStatus, setEditStatus] = useState<string>("");
  const [editPriority, setEditPriority] = useState<string>("");
  const [editCategory, setEditCategory] = useState<string>("");
  const [editAssignedTo, setEditAssignedTo] = useState<string>("");
  const [supportAgents, setSupportAgents] = useState<{ id: string; full_name: string | null }[]>([]);
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");
  
  // UI states
  const [isStarred, setIsStarred] = useState(false);
  const [activeTab, setActiveTab] = useState<"threads" | "activities">("threads");
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [updating, setUpdating] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Realtime & Presence states
  const [isCustomerTyping, setIsCustomerTyping] = useState(false);
  const [customerReadAt, setCustomerReadAt] = useState<string | null>(null);

  const pollingRef = useRef<any>(null);
  const lastMsgCountRef = useRef<number>(0);
  const typingTimeoutRef = useRef<any>(null);
  const channelRef = useRef<any>(null);

  // ── Fetch all data ────────────────────────────────────────────────────────
  useEffect(() => {
    fetchAll();
    // Load local storage tags for simulation
    const savedTags = localStorage.getItem(`tags-${ticketId}`);
    if (savedTags) {
      setTags(JSON.parse(savedTags));
    } else {
      setTags(["GPU", "Support"]); // Default tags
    }
  }, [ticketId]);

  // Polling + Broadcast channel for admin
  useEffect(() => {
    if (!ticketId || !currentUserId) return;
    const supabase = createClient();

    // ── Mark ticket as read by admin immediately ──
    supabase.from("ticket_read_receipts").upsert(
      { ticket_id: ticketId, user_id: currentUserId, last_read_at: new Date().toISOString() },
      { onConflict: "ticket_id,user_id" }
    ).then(() => console.log("[Admin ReadReceipt] Marked as read"));

    // ── Broadcast channel for typing + seen ──
    const channel = supabase.channel(`room-ticket-${ticketId}`, {
      config: { broadcast: { self: false } },
    });

    channel
      .on("broadcast", { event: "typing" }, (payload) => {
        if (payload.payload?.senderId !== currentUserId) {
          setIsCustomerTyping(payload.payload?.isTyping || false);
        }
      })
      .on("broadcast", { event: "seen" }, (payload) => {
        if (payload.payload?.readerId !== currentUserId) {
          setCustomerReadAt(payload.payload?.timestamp || new Date().toISOString());
        }
      })
      .subscribe((status) => {
        if (status === "SUBSCRIBED") {
          channel.send({
            type: "broadcast",
            event: "seen",
            payload: { readerId: currentUserId, timestamp: new Date().toISOString() },
          });
        }
      });

    channelRef.current = channel;

    // ── Polling every 3s for new messages & read receipts ──
    async function pollData() {
      const { data } = await supabase
        .from("ticket_messages")
        .select(
          `*, sender:profiles!ticket_messages_sender_id_fkey(full_name, role)`
        )
        .eq("ticket_id", ticketId)
        .order("created_at", { ascending: true });

      if (data && data.length !== lastMsgCountRef.current) {
        lastMsgCountRef.current = data.length;
        const formattedMsgs = data.map((m: any) => ({
          ...m,
          sender: Array.isArray(m.sender) ? m.sender[0] : m.sender,
        }));
        setMessages(formattedMsgs as TicketMessage[]);
        // New message from customer → stop typing indicator
        const lastMsg = data[data.length - 1];
        if (lastMsg && lastMsg.sender_type === "customer") {
          setIsCustomerTyping(false);
        }

        // Update admin's read receipt when new messages arrive
        supabase.from("ticket_read_receipts").upsert(
          { ticket_id: ticketId, user_id: currentUserId, last_read_at: new Date().toISOString() },
          { onConflict: "ticket_id,user_id" }
        );
      }

      // Poll read receipts from customer
      const { data: receipts } = await supabase
        .from("ticket_read_receipts")
        .select("last_read_at, user_id")
        .eq("ticket_id", ticketId)
        .neq("user_id", currentUserId);

      if (receipts && receipts.length > 0) {
        const latestRead = receipts.reduce((latest: string, r: any) =>
          r.last_read_at > latest ? r.last_read_at : latest
        , "");
        if (latestRead) {
          setCustomerReadAt(latestRead);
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
  }, [ticketId, currentUserId]);

  const handleAdminTypingChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    setReplyText(val);

    if (channelRef.current && currentUserId) {
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);

      channelRef.current.send({
        type: "broadcast",
        event: "typing",
        payload: { isTyping: true, senderId: currentUserId },
      });

      typingTimeoutRef.current = setTimeout(() => {
        channelRef.current?.send({
          type: "broadcast",
          event: "typing",
          payload: { isTyping: false, senderId: currentUserId },
        });
      }, 2000);
    }
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function fetchAll() {
    setLoading(true);
    const supabase = createClient();

    // Get current logged-in user
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) {
      setCurrentUserId(user.id);
      
      // Fetch current agent's profile details
      const { data: pData } = await supabase
        .from("profiles")
        .select("full_name")
        .eq("id", user.id)
        .single();
      if (pData) {
        setAgentProfile(pData);
      }
    }

    // Fetch ticket with creator + assignee profiles
    const { data: ticketData } = await supabase
      .from("tickets")
      .select(
        `
        *,
        creator:profiles!tickets_created_by_fkey(full_name, company),
        assignee:profiles!tickets_assigned_to_fkey(full_name)
      `
      )
      .eq("id", ticketId)
      .single();

    if (ticketData) {
      setTicket(ticketData as TicketDetail);
      setEditStatus(ticketData.status);
      setEditPriority(ticketData.priority);
      setEditCategory(ticketData.category || "GPU & Infrastructure");
      setEditAssignedTo(ticketData.assigned_to || "");
    }

    // Fetch all admins/agents for assignment dropdown
    const { data: agentsData } = await supabase
      .from("profiles")
      .select("id, full_name")
      .in("role", ["admin", "agent"])
      .order("full_name", { ascending: true });
    if (agentsData) {
      setSupportAgents(agentsData);
    }

    // Fetch messages with sender profile
    const { data: messagesData } = await supabase
      .from("ticket_messages")
      .select(
        `
        *,
        sender:profiles!ticket_messages_sender_id_fkey(full_name, role)
      `
      )
      .eq("ticket_id", ticketId)
      .order("created_at", { ascending: true });

    if (messagesData) {
      const formattedMsgs = messagesData.map((m: any) => ({
        ...m,
        sender: Array.isArray(m.sender) ? m.sender[0] : m.sender,
      }));
      lastMsgCountRef.current = formattedMsgs.length;
      setMessages(formattedMsgs as TicketMessage[]);
    }

    // Fetch recent tickets for left sidebar
    const { data: recentData } = await supabase
      .from("tickets")
      .select(
        `
        id, ticket_number, subject, status, created_at,
        creator:profiles!tickets_created_by_fkey(full_name)
      `
      )
      .order("created_at", { ascending: false })
      .limit(10);

    if (recentData) {
      const formattedTickets = recentData.map((t: any) => ({
        ...t,
        creator: Array.isArray(t.creator) ? t.creator[0] : t.creator,
      }));
      setRecentTickets(formattedTickets as SidebarTicket[]);
    }

    setLoading(false);
  }

  // ── 3.5 : Send reply ──────────────────────────────────────────────────────
  async function handleSendReply() {
    if (!replyText.trim() || !ticket) return;
    setSending(true);
    const finalMessage = replyingTo
      ? `[QUOTE:${replyingTo.sender}:${replyingTo.text.replace(/[\r\n]/g, " ")}] ${replyText.trim()}`
      : replyText.trim();

    const supabase = createClient();
    const { error } = await supabase.from("ticket_messages").insert({
      ticket_id: ticketId,
      sender_id: currentUserId,
      sender_type: "agent",
      message: finalMessage,
    });

    if (!error) {
      setReplyText("");
      setReplyingTo(null);
      // Stop typing broadcast
      channelRef.current?.send({
        type: "broadcast",
        event: "typing",
        payload: { isTyping: false, senderId: currentUserId },
      });
      // Refresh messages list
      const { data } = await supabase
        .from("ticket_messages")
        .select(
          `*, sender:profiles!ticket_messages_sender_id_fkey(full_name, role)`
        )
        .eq("ticket_id", ticketId)
        .order("created_at", { ascending: true });
      if (data) {
        lastMsgCountRef.current = data.length;
        setMessages(data as TicketMessage[]);
      }
    }
    setSending(false);
    // Reload ticket details
    fetchAll();
  }

  // ── 3.6 : Assign to me ───────────────────────────────────────────────────
  async function handleAssignToMe() {
    if (!currentUserId || !ticket) return;
    const supabase = createClient();
    await supabase
      .from("tickets")
      .update({ assigned_to: currentUserId })
      .eq("id", ticket.id);
    fetchAll();
  }

  // ── 3.7 : Update properties (status, priority, type, assigned_to) ─────────
  async function handleUpdateProperties() {
    if (!ticket) return;
    setUpdating(true);
    const supabase = createClient();
    await supabase
      .from("tickets")
      .update({
        status: editStatus,
        priority: editPriority,
        category: editCategory,
        assigned_to: editAssignedTo || null,
      })
      .eq("id", ticket.id);
    
    // Save tags simulation
    localStorage.setItem(`tags-${ticketId}`, JSON.stringify(tags));

    await fetchAll();
    setUpdating(false);
  }

  // ── 3.7 : Quick status change from top bar ───────────────────────────────
  async function handleQuickStatus(newStatus: TicketStatus) {
    if (!ticket) return;
    const supabase = createClient();
    await supabase
      .from("tickets")
      .update({ status: newStatus })
      .eq("id", ticket.id);
    fetchAll();
  }

  // ── Delete ticket (More options action) ──────────────────────────────────
  async function handleDeleteTicket() {
    if (!ticket || !confirm("Are you sure you want to delete this ticket?")) return;
    const supabase = createClient();
    await supabase.from("tickets").delete().eq("id", ticket.id);
    router.push("/dashboard/tickets");
  }

  // ── Scroll & Focus Reply Box ──────────────────────────────────────────────
  function triggerReplyBox(mode: "reply" | "note") {
    setReplyMode(mode);
    const replyArea = document.getElementById("reply-area");
    if (replyArea) {
      replyArea.focus();
      replyArea.scrollIntoView({ behavior: "smooth" });
    }
  }

  // ── Tags logic ────────────────────────────────────────────────────────────
  function handleAddTag(e: React.KeyboardEvent) {
    if (e.key === "Enter" && tagInput.trim()) {
      const newTag = tagInput.trim();
      if (!tags.includes(newTag)) {
        const updatedTags = [...tags, newTag];
        setTags(updatedTags);
        localStorage.setItem(`tags-${ticketId}`, JSON.stringify(updatedTags));
      }
      setTagInput("");
    }
  }

  function handleRemoveTag(tagToRemove: string) {
    const updatedTags = tags.filter((t) => t !== tagToRemove);
    setTags(updatedTags);
    localStorage.setItem(`tags-${ticketId}`, JSON.stringify(updatedTags));
  }

  // ── Pagination logic ──────────────────────────────────────────────────────
  const currentIndex = recentTickets.findIndex((t) => t.id === ticketId);
  const prevTicket = currentIndex > 0 ? recentTickets[currentIndex - 1] : null;
  const nextTicket = currentIndex < recentTickets.length - 1 ? recentTickets[currentIndex + 1] : null;

  // ── Loading / Error states ────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-4rem)]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <span className="ml-3 text-muted-foreground">Loading ticket...</span>
      </div>
    );
  }

  if (!ticket) {
    return (
      <div className="flex flex-col items-center justify-center h-[calc(100vh-4rem)] gap-3">
        <AlertCircle className="h-12 w-12 text-muted-foreground/30" />
        <p className="text-lg font-medium text-muted-foreground">
          Ticket not found
        </p>
        <Link
          href="/dashboard/tickets"
          className="text-sm text-primary hover:text-primary/80 font-medium"
        >
          ← Back to tickets
        </Link>
      </div>
    );
  }

  const sc = statusConfig[ticket.status] || statusConfig.open;

  return (
    <div className="flex h-[calc(100vh-4rem)] overflow-hidden -m-4 sm:-m-6 lg:-m-8">
      {/* ════════════════════════════════════════════════════════════════════
          LEFT SIDEBAR — Recent tickets list (like Freshdesk)
          ════════════════════════════════════════════════════════════════════ */}
      <div className="w-[280px] border-r border-border bg-card shrink-0 flex-col overflow-hidden hidden lg:flex">
        {/* Sidebar header */}
        <div className="px-4 py-3 border-b border-border flex items-center gap-2">
          <Link
            href="/dashboard/tickets"
            className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <ChevronLeft className="h-4 w-4" />
          </Link>
          <span className="text-xs text-muted-foreground font-medium">
            Date created
          </span>
          <ChevronDown className="h-3 w-3 text-muted-foreground" />
        </div>

        {/* Recent tickets */}
        <div className="flex-1 overflow-y-auto">
          {recentTickets.map((rt) => {
            const isActive = rt.id === ticketId;
            return (
              <Link
                key={rt.id}
                href={`/dashboard/tickets/${rt.id}`}
                className={`block px-4 py-3 border-b border-border/50 hover:bg-secondary/30 transition-colors relative ${
                  isActive ? "bg-secondary/20" : ""
                }`}
              >
                {/* Active indicator bar */}
                {isActive && (
                  <div className="absolute left-0 top-0 bottom-0 w-[3px] bg-primary rounded-r" />
                )}
                <div className="flex items-start gap-3">
                  {/* Avatar */}
                  <div className="h-9 w-9 rounded-full bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/10 flex items-center justify-center text-xs font-bold text-primary shrink-0">
                    {(rt.creator?.full_name || "?").charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-medium text-foreground truncate">
                        {rt.creator?.full_name || "Unknown"}
                      </span>
                      <span className="text-[10px] text-muted-foreground shrink-0 flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {timeAgo(rt.created_at)}
                      </span>
                    </div>
                    <p className="text-xs font-medium text-foreground/70 truncate mt-0.5">
                      {rt.subject}
                    </p>
                    <p className="text-[11px] text-muted-foreground truncate mt-0.5 flex items-center gap-1">
                      <Mail className="h-3 w-3 shrink-0" />
                      Click to view...
                    </p>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* ════════════════════════════════════════════════════════════════════
          CENTER — Conversation thread
          ════════════════════════════════════════════════════════════════════ */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* ── Top action bar (Freshdesk style) ── */}
        <div className="flex items-center justify-between px-4 py-2 border-b border-border bg-card shrink-0">
          <div className="flex items-center gap-0.5">
            {/* Back button on mobile */}
            <Link
              href="/dashboard/tickets"
              className="lg:hidden p-1.5 rounded hover:bg-secondary text-muted-foreground transition-colors mr-1"
            >
              <ChevronLeft className="h-4 w-4" />
            </Link>
            {/* Star toggle */}
            <button
              onClick={() => setIsStarred(!isStarred)}
              className={`p-1.5 rounded hover:bg-secondary transition-colors ${
                isStarred ? "text-amber-400" : "text-muted-foreground"
              }`}
            >
              <Star className="h-4 w-4 fill-current" />
            </button>
            <button
              onClick={() => triggerReplyBox("reply")}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-sm text-muted-foreground hover:bg-secondary transition-colors"
            >
              <Mail className="h-3.5 w-3.5" />
              Reply
            </button>
            <button
              onClick={() => triggerReplyBox("note")}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-sm text-muted-foreground hover:bg-secondary transition-colors"
            >
              <StickyNote className="h-3.5 w-3.5" />
              Note
            </button>
            <button
              onClick={() => alert("Forwarding options will be available when mailing servers are configured.")}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-sm text-muted-foreground hover:bg-secondary transition-colors hidden sm:flex"
            >
              <Forward className="h-3.5 w-3.5" />
              Forward
            </button>
            {/* Quick Close button */}
            <button
              onClick={() => handleQuickStatus("closed")}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-sm text-muted-foreground hover:bg-red-500/10 hover:text-red-400 transition-colors"
            >
              <XCircle className="h-3.5 w-3.5" />
              Close
            </button>
            
            {/* More Menu Dropdown */}
            <div className="relative">
              <button
                onClick={() => setShowMoreMenu(!showMoreMenu)}
                className="p-1.5 rounded hover:bg-secondary text-muted-foreground transition-colors"
              >
                <MoreHorizontal className="h-4 w-4" />
              </button>
              {showMoreMenu && (
                <div className="absolute left-0 mt-1.5 w-40 bg-card border border-border rounded-lg shadow-xl py-1 z-30 animate-in fade-in slide-in-from-top-2 duration-150">
                  <button
                    onClick={() => {
                      setShowMoreMenu(false);
                      handleDeleteTicket();
                    }}
                    className="flex w-full items-center gap-2 px-3.5 py-2 text-xs text-red-400 hover:bg-red-500/10 text-left"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete Ticket
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Threads / Activities tabs */}
            <div className="hidden sm:flex items-center rounded-md border border-border overflow-hidden text-xs">
              <span
                onClick={() => setActiveTab("threads")}
                className={`px-3 py-1.5 cursor-pointer font-medium ${
                  activeTab === "threads"
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-secondary transition-colors"
                }`}
              >
                Threads
              </span>
              <span
                onClick={() => setActiveTab("activities")}
                className={`px-3 py-1.5 cursor-pointer font-medium ${
                  activeTab === "activities"
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-secondary transition-colors"
                }`}
              >
                Activities
              </span>
            </div>
            
            {/* Prev/Next dynamic navigation */}
            <div className="flex items-center border border-border rounded-md">
              <button
                onClick={() => prevTicket && router.push(`/dashboard/tickets/${prevTicket.id}`)}
                disabled={!prevTicket}
                className="p-1.5 hover:bg-secondary text-muted-foreground disabled:opacity-30 disabled:cursor-not-allowed transition-colors border-r border-border"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                onClick={() => nextTicket && router.push(`/dashboard/tickets/${nextTicket.id}`)}
                disabled={!nextTicket}
                className="p-1.5 hover:bg-secondary text-muted-foreground disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* ── Scrollable conversation area ── */}
        <div className="flex-1 overflow-y-auto">
          {activeTab === "threads" ? (
            <div className="max-w-3xl mx-auto px-6 py-6">
              {/* Ticket subject */}
              <div className="flex items-start gap-3 mb-5">
                <div
                  className={`h-8 w-8 rounded-md ${sc.bg} flex items-center justify-center shrink-0 mt-0.5`}
                >
                  <Mail className={`h-4 w-4 ${sc.color}`} />
                </div>
                <h1 className="text-xl font-bold text-foreground leading-tight">
                  {ticket.subject}
                </h1>
              </div>

              {/* Original description — light background like Freshdesk */}
              <div className="rounded-lg bg-amber-500/5 border border-amber-500/10 px-5 py-4 mb-8">
                <p className="text-sm text-foreground/90 leading-relaxed whitespace-pre-wrap">
                  {ticket.description}
                </p>
              </div>

              {/* Messages thread */}
              <div className="space-y-8">
                {messages.map((msg) => {
                  const isAgent = msg.sender_type === "agent";
                  const isAI = msg.sender_type === "ai";
                  const senderName =
                    msg.sender?.full_name ||
                    (isAgent
                      ? "Customer Service"
                      : isAI
                      ? "AI Assistant"
                      : ticket.creator?.full_name || "Customer");
                  const senderLabel = isAgent
                    ? "replied"
                    : isAI
                    ? "suggested"
                    : "replied";

                  // An agent message is "Vu" if the customer read at a timestamp after this message OR sent a message after it
                  let msgIsSeen = false;
                  if (isAgent) {
                    const msgTime = new Date(msg.created_at).getTime();
                    const hasReplyAfter = messages.some(
                      (m) => m.sender_type === "customer" && new Date(m.created_at).getTime() > msgTime
                    );
                    const hasReadAfter = customerReadAt ? new Date(customerReadAt).getTime() > msgTime : false;
                    msgIsSeen = hasReplyAfter || hasReadAfter;
                  }

                  // Parse quoted message metadata if present
                  let quoteData: { sender: string; text: string } | null = null;
                  let cleanMsgText = msg.message || "";

                  if (typeof cleanMsgText === "string" && cleanMsgText.startsWith("[QUOTE:")) {
                    const endIdx = cleanMsgText.indexOf("]");
                    if (endIdx > 7) {
                      const quoteContent = cleanMsgText.slice(7, endIdx);
                      const colonIdx = quoteContent.indexOf(":");
                      if (colonIdx > 0) {
                        quoteData = {
                          sender: quoteContent.slice(0, colonIdx),
                          text: quoteContent.slice(colonIdx + 1),
                        };
                        cleanMsgText = cleanMsgText.slice(endIdx + 1).trim();
                      }
                    }
                  }

                  return (
                    <div key={msg.id} className={`group flex w-full my-3 ${isAgent ? "justify-end" : "justify-start"}`}>
                      <div
                        className={`relative max-w-[85%] sm:max-w-[78%] rounded-2xl px-4 py-3 shadow-md border transition-all ${
                          isAgent
                            ? "bg-[#005c4b] text-white border-[#007a63]/40 rounded-tr-none mr-2"
                            : "bg-[#202c33] text-slate-100 border-[#2a3942]/60 rounded-tl-none ml-2"
                        }`}
                      >
                        {/* Header inside bubble */}
                        <div className="flex items-center justify-between gap-3 mb-1.5 border-b border-white/10 pb-1">
                          <span className={`text-xs font-bold tracking-wide ${isAgent ? "text-emerald-200" : "text-[#00a884]"}`}>
                            {senderName} ({isAgent ? "Agent Support" : "Client"})
                          </span>
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] text-slate-300/80 font-mono">
                              {formatFullDate(msg.created_at)}
                            </span>
                            <button
                              onClick={() => setReplyingTo({ sender: senderName, text: cleanMsgText })}
                              title="Répondre à ce message"
                              className="opacity-0 group-hover:opacity-100 transition-opacity p-0.5 rounded hover:bg-white/15 text-slate-300 hover:text-white"
                            >
                              <CornerUpLeft className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>

                        {/* Quoted Message Preview inside bubble */}
                        {quoteData && (
                          <div className="mb-2.5 rounded-lg border-l-4 border-[#00a884] bg-black/30 p-2 text-xs">
                            <p className="font-bold text-[#00a884]">En réponse à {quoteData.sender}</p>
                            <p className="text-slate-200/90 line-clamp-2 italic">"{quoteData.text}"</p>
                          </div>
                        )}

                        {/* Message content */}
                        <p className="text-sm leading-relaxed whitespace-pre-wrap pr-12 pb-2">
                          {cleanMsgText}
                        </p>

                        {/* Timestamp & Status Ticks */}
                        <div className="absolute right-3 bottom-1.5 flex items-center gap-1.5 text-[10px] opacity-90">
                          <span className="text-slate-300/80">{timeAgo(msg.created_at)}</span>
                          {isAgent && (
                            <span>
                              {msgIsSeen ? (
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
                })}

                {/* Customer Typing Indicator */}
                {isCustomerTyping && (
                  <div className="flex items-center gap-2 p-3 text-xs text-teal-400 bg-teal-500/10 rounded-xl border border-teal-500/20 animate-pulse ml-12">
                    <div className="flex gap-1 items-center">
                      <span className="w-1.5 h-1.5 rounded-full bg-teal-400 animate-bounce" />
                      <span className="w-1.5 h-1.5 rounded-full bg-teal-400 animate-bounce delay-100" />
                      <span className="w-1.5 h-1.5 rounded-full bg-teal-400 animate-bounce delay-200" />
                    </div>
                    <span className="font-medium">Le client est en train d'écrire...</span>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Empty state if no messages yet */}
              {messages.length === 0 && (
                <div className="text-center py-10 text-muted-foreground">
                  <MessageSquare className="h-10 w-10 mx-auto mb-3 opacity-20" />
                  <p className="text-sm">
                    No replies yet. Start the conversation below.
                  </p>
                </div>
              )}
            </div>
          ) : (
            /* Activities Log View */
            <div className="max-w-3xl mx-auto px-6 py-10 space-y-6">
              <h2 className="text-base font-bold text-foreground">Activity Log</h2>
              <div className="space-y-4 relative border-l border-border pl-5 ml-2.5">
                <div className="relative">
                  <div className="absolute -left-[26px] top-1 h-3.5 w-3.5 rounded-full border bg-background border-emerald-500" />
                  <p className="text-sm font-medium text-foreground">Ticket Status changed to {ticket.status}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">Updated recently by System Agent</p>
                </div>
                <div className="relative">
                  <div className="absolute -left-[26px] top-1 h-3.5 w-3.5 rounded-full border bg-background border-primary" />
                  <p className="text-sm font-medium text-foreground">Ticket Created successfully</p>
                  <p className="text-xs text-muted-foreground mt-0.5">Created on {formatFullDate(ticket.created_at)}</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* ── Reply area at bottom (Freshdesk style) ── */}
        <div className="border-t border-border bg-card px-6 py-4 shrink-0">
          <div className="max-w-3xl mx-auto flex items-start gap-3">
            {/* Agent avatar */}
            <div className="h-9 w-9 rounded-full bg-teal-500/15 text-teal-500 border border-teal-500/20 flex items-center justify-center text-xs font-bold shrink-0 mt-1">
              {agentProfile?.full_name ? agentProfile.full_name.charAt(0).toUpperCase() : "A"}
            </div>
            <div className="flex-1">
              {/* Reply / Note tabs */}
              <div className="flex items-center gap-0 mb-3 border-b border-border">
                <button
                  onClick={() => setReplyMode("reply")}
                  className={`flex items-center gap-1.5 px-3 py-2 text-sm font-medium border-b-2 transition-colors ${
                    replyMode === "reply"
                      ? "border-primary text-primary"
                      : "border-transparent text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Mail className="h-3.5 w-3.5" />
                  Reply
                </button>
                <button
                  onClick={() => setReplyMode("note")}
                  className={`flex items-center gap-1.5 px-3 py-2 text-sm font-medium border-b-2 transition-colors ${
                    replyMode === "note"
                      ? "border-primary text-primary"
                      : "border-transparent text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <StickyNote className="h-3.5 w-3.5" />
                  Note
                </button>
              </div>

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

              {/* Text area + send button */}
              <div className="relative">
                <textarea
                  id="reply-area"
                  value={replyText}
                  onChange={handleAdminTypingChange}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && (e.ctrlKey || e.metaKey))
                      handleSendReply();
                  }}
                  placeholder={
                    replyMode === "reply"
                      ? "Type your response to customer..."
                      : "Type a private note (only visible to support agents)..."
                  }
                  rows={3}
                  className="w-full rounded-lg border border-border bg-background px-4 py-3 pr-14 text-sm text-foreground placeholder:text-muted-foreground/50 resize-none focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50 transition-all"
                />
                <button
                  onClick={handleSendReply}
                  disabled={!replyText.trim() || sending}
                  className="absolute bottom-3 right-3 h-9 w-9 rounded-full bg-primary text-primary-foreground flex items-center justify-center hover:bg-primary/90 disabled:opacity-30 disabled:cursor-not-allowed transition-all shadow-sm"
                >
                  {sending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                </button>
              </div>
              <p className="text-[10px] text-muted-foreground/40 mt-1.5">
                Press Ctrl+Enter to send
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ════════════════════════════════════════════════════════════════════
          RIGHT SIDEBAR — Ticket Properties (Freshdesk style)
          ════════════════════════════════════════════════════════════════════ */}
      <div className="w-[300px] border-l border-border bg-card shrink-0 flex flex-col overflow-hidden hidden xl:flex">
        {/* Status header */}
        <div className="px-5 py-4 border-b border-border">
          <span className={`text-lg font-bold ${sc.color}`}>{sc.label}</span>
          <div className="flex items-center gap-1.5 mt-2 text-xs text-muted-foreground">
            <Calendar className="h-3.5 w-3.5 text-emerald-500" />
            <span>Created {formatFullDate(ticket.created_at)}</span>
          </div>
        </div>

        {/* Scrollable properties */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Properties
          </h3>

          {/* Simulated Tags */}
          <div>
            <label className="text-xs text-muted-foreground mb-1.5 block">
              Tags
            </label>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {tags.map((tag, i) => (
                <span
                  key={i}
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-xs bg-secondary text-foreground border border-border"
                >
                  {tag}
                  <button
                    onClick={() => handleRemoveTag(tag)}
                    className="hover:text-red-400 transition-colors ml-0.5 text-[9px]"
                  >
                    ✕
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-1.5">
              <input
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={handleAddTag}
                placeholder="Type tag & press Enter"
                className="w-full h-8 rounded-lg border border-border bg-background px-3 text-xs text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>
          </div>

          {/* Type / Category */}
          <div>
            <label className="text-xs text-muted-foreground mb-1.5 block">
              Type
            </label>
            <div className="relative">
              <select
                value={editCategory}
                onChange={(e) => setEditCategory(e.target.value)}
                className="w-full h-9 rounded-lg border border-border bg-background px-3 text-sm text-foreground appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground pointer-events-none" />
            </div>
          </div>

          {/* Status dropdown */}
          <div>
            <label className="text-xs text-muted-foreground mb-1.5 block">
              Status <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <select
                value={editStatus}
                onChange={(e) => setEditStatus(e.target.value)}
                className="w-full h-9 rounded-lg border border-border bg-background px-3 text-sm text-foreground appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50"
              >
                {Object.entries(statusConfig).map(([key, cfg]) => (
                  <option key={key} value={key}>
                    {cfg.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground pointer-events-none" />
            </div>
          </div>

          {/* Priority dropdown with color dot */}
          <div>
            <label className="text-xs text-muted-foreground mb-1.5 block">
              Priority
            </label>
            <div className="relative flex items-center gap-2">
              <span
                className={`h-2.5 w-2.5 rounded-sm shrink-0 ${
                  priorityConfig[editPriority]?.dot || "bg-gray-400"
                }`}
              />
              <select
                value={editPriority}
                onChange={(e) => setEditPriority(e.target.value)}
                className="flex-1 h-9 rounded-lg border border-border bg-background px-3 text-sm text-foreground appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50"
              >
                {Object.entries(priorityConfig).map(([key, cfg]) => (
                  <option key={key} value={key}>
                    {cfg.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground pointer-events-none" />
            </div>
          </div>
          {/* Assigned to */}
          <div>
            <label className="text-xs text-muted-foreground mb-1.5 block">
              Assigned to
            </label>
            <div className="relative">
              <select
                value={editAssignedTo}
                onChange={(e) => setEditAssignedTo(e.target.value)}
                className="w-full h-9 rounded-lg border border-border bg-background px-3 text-sm text-foreground appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50"
              >
                <option value="">Unassigned</option>
                {supportAgents.map((agent) => (
                  <option key={agent.id} value={agent.id}>
                    {agent.full_name || "Unknown Agent"}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground pointer-events-none" />
            </div>
            
            {currentUserId && editAssignedTo !== currentUserId && (
              <button
                type="button"
                onClick={() => setEditAssignedTo(currentUserId)}
                className="mt-1.5 text-[11px] text-primary hover:underline font-medium block text-left"
              >
                Assign to me
              </button>
            )}
          </div>          {/* Creator info */}
          <div>
            <label className="text-xs text-muted-foreground mb-1.5 block">
              Created by
            </label>
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-secondary/30">
              <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center text-[10px] font-bold text-primary">
                {(ticket.creator?.full_name || "?").charAt(0).toUpperCase()}
              </div>
              <div className="flex items-center gap-1">
                <span className="text-sm text-foreground truncate max-w-[130px]" title={ticket.creator?.full_name || "Unknown"}>
                  {ticket.creator?.full_name || "Unknown"}
                </span>
                {ticket.creator?.company && (
                  <span className="text-xs text-muted-foreground truncate max-w-[80px]" title={ticket.creator.company}>
                    ({ticket.creator.company})
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Quick status actions */}
          <div>
            <label className="text-xs text-muted-foreground mb-1.5 block">
              Quick actions
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => handleQuickStatus("resolved")}
                disabled={ticket.status === "resolved"}
                className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-emerald-500/20 text-xs font-medium text-emerald-500 hover:bg-emerald-500/10 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                Resolve
              </button>
              <button
                onClick={() => handleQuickStatus("closed")}
                disabled={ticket.status === "closed"}
                className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-border text-xs font-medium text-muted-foreground hover:bg-secondary disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              >
                <XCircle className="h-3.5 w-3.5" />
                Close
              </button>
            </div>
          </div>
        </div>

        {/* Update button (sticky bottom like Freshdesk) */}
        <div className="px-5 py-4 border-t border-border shrink-0">
          <button
            onClick={handleUpdateProperties}
            disabled={
              updating ||
              (editStatus === ticket.status &&
                editPriority === ticket.priority &&
                editCategory === (ticket.category || "GPU & Infrastructure") &&
                editAssignedTo === (ticket.assigned_to || ""))
            }
            className="w-full py-2.5 rounded-lg bg-teal-600 text-white text-sm font-medium hover:bg-teal-700 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          >
            {updating ? (
              <span className="flex items-center justify-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                Updating...
              </span>
            ) : (
              "Update"
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
