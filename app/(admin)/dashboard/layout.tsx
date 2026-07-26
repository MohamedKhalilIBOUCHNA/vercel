"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Ticket,
  BookOpen,
  MessageCircleQuestion,
  BarChart3,
  Settings,
  LogOut,
  HelpCircle,
  Bell,
  Search,
  Menu,
  X,
  CheckCircle,
  AlertCircle,
  User,
  Bot,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

// ─── Sidebar Links definition ────────────────────────────────────────────────

const sidebarLinks = [
  { href: "/dashboard/tickets", label: "Tickets", icon: Ticket },
  { href: "/dashboard/kb", label: "Knowledge Base", icon: BookOpen },
  { href: "/dashboard/faq", label: "FAQ Manager", icon: MessageCircleQuestion },
  { href: "/dashboard/chatbot", label: "Chatbot Logs", icon: Bot },
  { href: "/dashboard/stats", label: "Analytics", icon: BarChart3 },
];

// ─── Types ───────────────────────────────────────────────────────────────────

interface NotificationItem {
  id: string;
  title: string;
  desc: string;
  time: string;
  read: boolean;
  type: "ticket" | "escalation";
  link?: string;
}

interface UserProfile {
  id: string;
  full_name: string | null;
  role: string;
  avatar_url?: string | null;
}

// ─── Component ───────────────────────────────────────────────────────────────

export default function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [showBellDropdown, setShowBellDropdown] = useState(false);
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  // ── Load user profile & recent alerts from Supabase ───────────────────────
  async function loadSession() {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (user) {
      // Fetch profile
      const { data: profData } = await supabase
        .from("profiles")
        .select("id, full_name, role, avatar_url")
        .eq("id", user.id)
        .single();

      if (profData) {
        const cachedAvatar = typeof window !== "undefined" ? localStorage.getItem("user_avatar_url") : null;
        setProfile({
          ...(profData as UserProfile),
          avatar_url: profData.avatar_url || cachedAvatar || null,
        });
      }

      // Fetch unresolved tickets & chatbot escalations as live notifications
      const notificationList: NotificationItem[] = [];

      // 1. Unassigned open tickets
      const { data: openTickets } = await supabase
        .from("tickets")
        .select("id, ticket_number, subject, created_at")
        .eq("status", "open")
        .is("assigned_to", null)
        .order("created_at", { ascending: false })
        .limit(5);

      if (openTickets) {
        openTickets.forEach((ticket) => {
          notificationList.push({
            id: `t-${ticket.id}`,
            title: `Ticket #${ticket.ticket_number} — Non assigné`,
            desc: ticket.subject,
            time: formatRelativeTime(ticket.created_at),
            read: false,
            type: "ticket",
            link: `/dashboard/tickets/${ticket.id}`,
          });
        });
      }

      // 2. Recently updated tickets (status changes, new messages)
      const { data: recentTickets } = await supabase
        .from("tickets")
        .select("id, ticket_number, subject, status, updated_at")
        .neq("status", "open")
        .order("updated_at", { ascending: false })
        .limit(3);

      if (recentTickets) {
        recentTickets.forEach((ticket) => {
          const statusLabels: Record<string, string> = {
            in_progress: "En cours",
            resolved: "Résolu",
            closed: "Fermé",
          };
          notificationList.push({
            id: `tu-${ticket.id}`,
            title: `Ticket #${ticket.ticket_number} — ${statusLabels[ticket.status] || ticket.status}`,
            desc: ticket.subject,
            time: formatRelativeTime(ticket.updated_at),
            read: true,
            type: "ticket",
            link: `/dashboard/tickets/${ticket.id}`,
          });
        });
      }

      // 3. Chatbot Escalated Chat sessions
      const { data: escalated } = await supabase
        .from("chat_sessions")
        .select("id, started_at, user:profiles(full_name)")
        .not("escalated_to_ticket_id", "is", null)
        .order("started_at", { ascending: false })
        .limit(2);

      if (escalated) {
        escalated.forEach((session) => {
          const userName = Array.isArray(session.user)
            ? session.user[0]?.full_name
            : (session.user as any)?.full_name;
          notificationList.push({
            id: `e-${session.id}`,
            title: "Chat IA Escaladé",
            desc: `Chat de ${userName || "Visiteur"} nécessite une intervention agent.`,
            time: formatRelativeTime(session.started_at),
            read: false,
            type: "escalation",
            link: "/dashboard/chatbot",
          });
        });
      }

      setNotifications(
        notificationList.length > 0
          ? notificationList
          : [
              {
                id: "welcome",
                title: "Aucune notification",
                desc: "Tout est à jour ! Aucun ticket ou escalade en attente.",
                time: "Maintenant",
                read: true,
                type: "ticket",
                link: "/dashboard/tickets",
              },
            ]
      );
    }
  }

  // Helper: relative time formatting
  function formatRelativeTime(dateStr: string): string {
    const now = new Date();
    const date = new Date(dateStr);
    const diffMs = now.getTime() - date.getTime();
    const diffMin = Math.floor(diffMs / 60000);
    const diffHr = Math.floor(diffMin / 60);
    const diffDay = Math.floor(diffHr / 24);

    if (diffMin < 1) return "À l'instant";
    if (diffMin < 60) return `Il y a ${diffMin} min`;
    if (diffHr < 24) return `Il y a ${diffHr}h`;
    if (diffDay < 7) return `Il y a ${diffDay}j`;
    return date.toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
  }

  useEffect(() => {
    loadSession();

    // Subscribe to real-time ticket inserts
    const supabase = createClient();
    const channel = supabase
      .channel("notifications-tickets")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "tickets" },
        () => {
          loadSession(); // Refresh notifications on new ticket
        }
      )
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "tickets" },
        () => {
          loadSession(); // Refresh notifications on ticket update
        }
      )
      .subscribe();

    window.addEventListener("profile_updated", loadSession);
    return () => {
      window.removeEventListener("profile_updated", loadSession);
      supabase.removeChannel(channel);
    };
  }, [pathname]);

  // ── Logout implementation ─────────────────────────────────────────────────
  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  // Count unread notifications
  const unreadCount = notifications.filter((n) => !n.read).length;

  function markAllNotificationsRead() {
    setNotifications(notifications.map((n) => ({ ...n, read: true })));
  }

  function handleNotificationClick(notif: NotificationItem) {
    setNotifications(
      notifications.map((n) => (n.id === notif.id ? { ...n, read: true } : n))
    );
    setShowBellDropdown(false);
    if (notif.link) {
      router.push(notif.link);
    }
  }

  // Initial user avatar letters
  const avatarInitials = profile?.full_name
    ? profile.full_name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "AD";

  return (
    <div className="flex min-h-screen bg-background">
      {/* ════════════════════════════════════════════════════════════════════
          SIDEBAR — Desktop Panel (Freshdesk style dark theme)
          ════════════════════════════════════════════════════════════════════ */}
      <aside className="hidden w-64 flex-col border-r border-border bg-[#0b0c10] text-[#a5a6b0] md:flex shrink-0">
        {/* Brand header */}
        <div className="flex h-16 items-center border-b border-border/20 px-6 bg-[#07080b]">
          <Link href="/dashboard/tickets" className="flex items-center gap-2.5">
            <img src="/logo-white.svg" alt="mydgx.ma" className="h-7 w-auto object-contain" />
            <span className="text-[10px] font-medium uppercase tracking-widest text-[#6c6d7a] border-l border-border/20 pl-2.5">
              Admin Panel
            </span>
          </Link>
        </div>

        {/* Sidebar Nav Links */}
        <div className="flex-1 overflow-y-auto py-6">
          <nav className="space-y-1.5 px-3">
            {(() => {
              const userRole = profile?.role || "admin";
              const allowed = sidebarLinks.filter((link) => {
                if (userRole === "admin" || userRole === "supervisor") return true;
                if (userRole === "support_agent" || userRole === "agent") {
                  return (
                    link.href === "/dashboard/tickets" ||
                    link.href === "/dashboard/kb" ||
                    link.href === "/dashboard/faq" ||
                    link.href === "/dashboard/chatbot"
                  );
                }
                if (userRole === "kb_editor") {
                  return link.href === "/dashboard/kb" || link.href === "/dashboard/faq";
                }
                return true;
              });

              return allowed.map((link) => {
                const isActive = pathname.startsWith(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`flex items-center gap-3 rounded-lg px-4 py-2.5 text-sm font-medium transition-all relative ${
                      isActive
                        ? "bg-[#181922] text-white"
                        : "hover:bg-[#12131a] hover:text-[#e4e5eb]"
                    }`}
                  >
                    {/* Left border active indicator */}
                    {isActive && (
                      <div className="absolute left-0 top-1.5 bottom-1.5 w-[3px] bg-primary rounded-r" />
                    )}
                    <link.icon className={`h-4.5 w-4.5 shrink-0 ${isActive ? "text-primary" : ""}`} />
                    {link.label}
                  </Link>
                );
              });
            })()}
          </nav>
        </div>

        {/* Sidebar Bottom Actions */}
        <div className="border-t border-border/20 p-4 space-y-1 bg-[#07080b]/30">
          <Link
            href="/dashboard/settings"
            className={`flex w-full items-center gap-3 rounded-lg px-4 py-2.5 text-sm font-medium transition-all relative ${
              pathname.startsWith("/dashboard/settings")
                ? "bg-[#181922] text-white"
                : "hover:bg-[#12131a] hover:text-[#e4e5eb]"
            }`}
          >
            {pathname.startsWith("/dashboard/settings") && (
              <div className="absolute left-0 top-1.5 bottom-1.5 w-[3px] bg-primary rounded-r" />
            )}
            <Settings className="h-4.5 w-4.5 shrink-0" />
            Settings
          </Link>
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-lg px-4 py-2.5 text-sm font-medium text-red-400/80 transition-all hover:bg-red-500/10 hover:text-red-400 active:scale-[0.98]"
          >
            <LogOut className="h-4.5 w-4.5 shrink-0" />
            Logout
          </button>
        </div>
      </aside>

      {/* ════════════════════════════════════════════════════════════════════
          MOBILE SIDEBAR OVERLAY
          ════════════════════════════════════════════════════════════════════ */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden animate-in fade-in duration-200">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          {/* Sidebar Drawer */}
          <aside className="relative flex w-64 flex-col bg-[#0b0c10] text-[#a5a6b0] p-5 shadow-2xl animate-in slide-in-from-left duration-300">
            <div className="flex items-center justify-between mb-8 pb-4 border-b border-border/10">
              <span className="text-sm font-bold text-white uppercase tracking-wider">
                Menu
              </span>
              <button
                onClick={() => setMobileOpen(false)}
                className="p-1 rounded hover:bg-[#181922] text-[#a5a6b0] hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 space-y-2">
              {sidebarLinks.map((link) => {
                const isActive = pathname.startsWith(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-3 rounded-lg px-4 py-2.5 text-sm font-medium transition-all ${
                      isActive ? "bg-[#181922] text-white" : "hover:bg-[#12131a] hover:text-[#e4e5eb]"
                    }`}
                  >
                    <link.icon className="h-4.5 w-4.5 shrink-0" />
                    {link.label}
                  </Link>
                );
              })}
              <hr className="border-border/10 my-4" />
              <Link
                href="/dashboard/settings"
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 rounded-lg px-4 py-2.5 text-sm font-medium transition-all ${
                  pathname.startsWith("/dashboard/settings")
                    ? "bg-[#181922] text-white"
                    : "hover:bg-[#12131a] hover:text-[#e4e5eb]"
                }`}
              >
                <Settings className="h-4.5 w-4.5 shrink-0" />
                Settings
              </Link>
              <button
                onClick={() => {
                  setMobileOpen(false);
                  handleLogout();
                }}
                className="flex w-full items-center gap-3 rounded-lg px-4 py-2.5 text-sm font-medium text-red-400 hover:bg-red-500/10 transition-all text-left"
              >
                <LogOut className="h-4.5 w-4.5 shrink-0" />
                Logout
              </button>
            </nav>
          </aside>
        </div>
      )}

      {/* ════════════════════════════════════════════════════════════════════
          MAIN CONTENT CONTAINER
          ════════════════════════════════════════════════════════════════════ */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* ── Top Header ── */}
        <header className="flex h-16 items-center justify-between border-b border-border bg-card/50 px-4 sm:px-6 lg:px-8 relative shrink-0">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setMobileOpen(true)}
              className="md:hidden text-muted-foreground hover:text-foreground transition-colors p-1 rounded hover:bg-secondary"
            >
              <Menu className="h-5 w-5" />
            </button>
            <form className="hidden sm:block relative w-64">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search portal..."
                className="w-full h-9 rounded-lg border border-border bg-background pl-9 pr-4 text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50 transition-all"
              />
            </form>
          </div>

          {/* Top-Right Header Actions */}
          <div className="flex items-center gap-4">
            {/* Notification Bell with Dropdown */}
            <div className="relative">
              <button
                onClick={() => {
                  setShowBellDropdown(!showBellDropdown);
                  setShowProfileDropdown(false);
                }}
                className="relative text-muted-foreground hover:text-foreground transition-colors p-2 rounded-full hover:bg-secondary"
              >
                <Bell className="h-5 w-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[8px] font-bold text-white border border-card shadow-sm">
                    {unreadCount}
                  </span>
                )}
              </button>

              {/* Notification Dropdown Panel */}
              {showBellDropdown && (
                <div className="absolute right-0 mt-2 w-80 rounded-xl border border-border bg-card shadow-2xl z-50 py-1 overflow-hidden animate-in fade-in slide-in-from-top-3 duration-200">
                  <div className="flex items-center justify-between px-4 py-2.5 border-b border-border bg-secondary/20">
                    <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                      Notifications
                    </span>
                    {unreadCount > 0 && (
                      <button
                        onClick={markAllNotificationsRead}
                        className="text-[10px] font-semibold text-primary hover:text-primary/80 transition-colors"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="max-h-64 overflow-y-auto divide-y divide-border/60">
                    {notifications.map((item) => (
                      <div
                        key={item.id}
                        onClick={() => handleNotificationClick(item)}
                        className={`px-4 py-3 hover:bg-secondary/40 transition-colors cursor-pointer flex gap-2.5 ${
                          !item.read ? "bg-primary/[0.03]" : ""
                        }`}
                      >
                        <div className="mt-0.5">
                          {item.type === "escalation" ? (
                            <AlertCircle className="h-4 w-4 text-amber-500" />
                          ) : (
                            <CheckCircle className="h-4 w-4 text-primary" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-1.5">
                            <p className={`text-xs ${!item.read ? "font-semibold text-foreground" : "text-muted-foreground"}`}>
                              {item.title}
                            </p>
                            <span className="text-[9px] text-muted-foreground shrink-0 uppercase font-semibold">
                              {item.time}
                            </span>
                          </div>
                          <p className="text-[11px] text-muted-foreground truncate mt-0.5">
                            {item.desc}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Avatar Dropdown */}
            <div className="relative">
              <button
                onClick={() => {
                  setShowProfileDropdown(!showProfileDropdown);
                  setShowBellDropdown(false);
                }}
                className="h-9 w-9 rounded-full bg-primary/10 text-primary border border-primary/20 flex items-center justify-center text-sm font-bold cursor-pointer hover:bg-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all shadow-sm overflow-hidden"
              >
                {profile?.avatar_url ? (
                  <img
                    src={profile.avatar_url}
                    alt="Profile"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  avatarInitials
                )}
              </button>

              {/* Profile Dropdown Panel */}
              {showProfileDropdown && (
                <div className="absolute right-0 mt-2 w-56 rounded-xl border border-border bg-card shadow-2xl z-50 py-1.5 overflow-hidden animate-in fade-in slide-in-from-top-3 duration-200">
                  <div className="px-4 py-2 border-b border-border bg-secondary/10">
                    <p className="text-sm font-bold text-foreground truncate">
                      {profile?.full_name || "Admin Account"}
                    </p>
                    <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-semibold mt-0.5">
                      Role: {profile?.role || "Administrator"}
                    </p>
                  </div>
                  <div className="py-1">
                    <Link
                      href="/dashboard/profile"
                      onClick={() => setShowProfileDropdown(false)}
                      className="flex w-full items-center gap-2 px-4 py-2 text-sm text-foreground hover:bg-secondary transition-all text-left font-medium"
                    >
                      <User className="h-4 w-4 text-primary" />
                      My Profile
                    </Link>
                    <Link
                      href="/dashboard/settings"
                      onClick={() => setShowProfileDropdown(false)}
                      className="flex w-full items-center gap-2 px-4 py-2 text-sm text-muted-foreground hover:bg-secondary hover:text-foreground transition-all text-left"
                    >
                      <Settings className="h-4 w-4" />
                      Branding & Settings
                    </Link>
                    <button
                      onClick={() => {
                        setShowProfileDropdown(false);
                        handleLogout();
                      }}
                      className="flex w-full items-center gap-2 px-4 py-2 text-sm text-red-400 hover:bg-red-500/10 hover:text-red-400 transition-all text-left"
                    >
                      <LogOut className="h-4 w-4" />
                      Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* ── Page Content ── */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
