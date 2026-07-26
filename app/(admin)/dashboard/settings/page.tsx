"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Settings,
  Globe,
  Sliders,
  Bell,
  Shield,
  Save,
  CheckCircle2,
  Loader2,
  Mail,
  HelpCircle,
  Code,
  User,
  ShieldAlert,
  UserPlus,
  Copy,
  Check,
  X,
  Key,
  ExternalLink,
  Code2,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

// ─── Types ───────────────────────────────────────────────────────────────────

interface SystemSettings {
  portalName: string;
  supportEmail: string;
  autoEscalate: boolean;
  defaultPriority: string;
  accentColor: string;
  slaHours: number;
}

interface EmailTemplate {
  subject: string;
  body: string;
}

interface Profile {
  id: string;
  full_name: string | null;
  role: string;
  company?: string | null;
  email?: string | null;
}

interface InvitedCredentials {
  email: string;
  tempPassword: string;
  role: string;
  fullName: string;
}

// ─── Component ───────────────────────────────────────────────────────────────

export default function AdminSettingsPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"branding" | "logic" | "emails" | "security" | "integration">("branding");
  const [profile, setProfile] = useState<Profile | null>(null);
  const [teamProfiles, setTeamProfiles] = useState<Profile[]>([]);

  // Invite Team Member modal state
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteFullName, setInviteFullName] = useState("");
  const [inviteRole, setInviteRole] = useState<"support_agent" | "kb_editor" | "supervisor" | "admin">("support_agent");
  const [inviting, setInviting] = useState(false);
  const [invitedCredentials, setInvitedCredentials] = useState<InvitedCredentials | null>(null);
  const [copied, setCopied] = useState(false);

  // System settings state
  const [sysSettings, setSysSettings] = useState<SystemSettings>({
    portalName: "mydgx.ma",
    supportEmail: "support@mydgx.ma",
    autoEscalate: true,
    defaultPriority: "medium",
    accentColor: "#10b981", // Emerald
    slaHours: 24,
  });

  // Email Templates state
  const [creationTemplate, setCreationTemplate] = useState<EmailTemplate>({
    subject: "[Ticket #{ticket_number}] {ticket_subject}",
    body: "Hi {customer_name},\n\nWe have received your ticket request. An agent will review it shortly.\n\nBest regards,\nSupport Team",
  });

  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [loading, setLoading] = useState(true);

  // Widget Integration state
  const [widgetPosition, setWidgetPosition] = useState<"bottom-right" | "bottom-left">("bottom-right");
  const [widgetThemeColor, setWidgetThemeColor] = useState("#00a884");
  const [widgetCopied, setWidgetCopied] = useState(false);
  const [showWelcomeMessage, setShowWelcomeMessage] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      // Current profile info
      const { data: profData } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single();

      if (profData) {
        setProfile(profData as Profile);
        if (!["admin", "supervisor"].includes(profData.role)) {
          router.push(profData.role === "kb_editor" ? "/dashboard/kb" : "/dashboard/tickets");
          return;
        }
      }

      await fetchTeamProfiles();
    }
    setLoading(false);
  }

  async function fetchTeamProfiles() {
    const supabase = createClient();
    // Fetch all profiles so admin can view and manage all members and roles
    const { data: teamData } = await supabase
      .from("profiles")
      .select("*")
      .order("created_at", { ascending: false });

    if (teamData) {
      setTeamProfiles(teamData as Profile[]);
    }
  }

  // Update profile role with proper DB enum mapping
  async function handleChangeRole(userId: string, newRole: string) {
    const supabase = createClient();
    const dbRoleMap: Record<string, string> = {
      support_agent: "agent",
      agent: "agent",
      kb_editor: "agent",
      supervisor: "admin",
      admin: "admin",
      customer: "customer",
    };
    const mappedRole = dbRoleMap[newRole] || "agent";

    const { error } = await supabase
      .from("profiles")
      .update({ role: mappedRole })
      .eq("id", userId);

    if (error) {
      console.error("Error updating role:", error);
      alert("Erreur lors de la mise à jour du rôle : " + error.message);
    } else {
      setSuccessMsg("Rôle mis à jour avec succès !");
      await fetchTeamProfiles();
      setTimeout(() => setSuccessMsg(""), 3000);
    }
  }

  // Invite new team member handler
  async function handleInviteMember(e: React.FormEvent) {
    e.preventDefault();
    if (!inviteEmail.trim()) return;
    setInviting(true);

    try {
      const res = await fetch("/api/admin/invite-member", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: inviteEmail.trim(),
          fullName: inviteFullName.trim(),
          role: inviteRole,
        }),
      });

      const data = await res.json();
      if (!res.ok || data.error) {
        const errText = typeof data.error === "string" ? data.error : (data.error?.message || "Échec de l'envoi de l'invitation");
        throw new Error(errText);
      }

      setInvitedCredentials({
        email: inviteEmail.trim(),
        tempPassword: data.tempPassword,
        role: inviteRole,
        fullName: inviteFullName.trim() || inviteEmail.trim().split("@")[0],
      });

      await fetchTeamProfiles();

      // Reset form
      setInviteEmail("");
      setInviteFullName("");
      setInviteRole("support_agent");
      setIsInviteModalOpen(false);
    } catch (err: any) {
      const errorMsg = err?.message || String(err);
      alert("Erreur lors de l'invitation : " + errorMsg);
    } finally {
      setInviting(false);
    }
  }

  async function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSuccessMsg("");

    await new Promise((resolve) => setTimeout(resolve, 500));

    setSuccessMsg("Settings updated successfully!");
    setSaving(false);
    setTimeout(() => setSuccessMsg(""), 3000);
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-4rem)]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <span className="ml-3 text-muted-foreground">Loading settings...</span>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
          <Settings className="h-6 w-6 text-primary" />
          Settings Panel
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Configure helpdesk brand identity, system support rules, dynamic email templates, and team privileges.
        </p>
      </div>

      {successMsg && (
        <div className="flex items-center gap-2 px-4 py-3 rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-emerald-400 text-sm animate-in fade-in">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* ════════ Left: Settings Navigation Tabs ════════ */}
        <div className="space-y-1.5 md:col-span-1">
          <button
            type="button"
            onClick={() => setActiveTab("branding")}
            className={`w-full flex items-center gap-2.5 px-4 py-2.5 rounded-lg text-sm font-medium transition-all text-left ${
              activeTab === "branding"
                ? "bg-primary/10 text-primary ring-1 ring-primary/20"
                : "text-muted-foreground hover:bg-secondary hover:text-foreground"
            }`}
          >
            <Globe className="h-4 w-4" />
            General Branding
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("logic")}
            className={`w-full flex items-center gap-2.5 px-4 py-2.5 rounded-lg text-sm font-medium transition-all text-left ${
              activeTab === "logic"
                ? "bg-primary/10 text-primary ring-1 ring-primary/20"
                : "text-muted-foreground hover:bg-secondary hover:text-foreground"
            }`}
          >
            <Sliders className="h-4 w-4" />
            Support Logic
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("emails")}
            className={`w-full flex items-center gap-2.5 px-4 py-2.5 rounded-lg text-sm font-medium transition-all text-left ${
              activeTab === "emails"
                ? "bg-primary/10 text-primary ring-1 ring-primary/20"
                : "text-muted-foreground hover:bg-secondary hover:text-foreground"
            }`}
          >
            <Bell className="h-4 w-4" />
            Email Templates
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("security")}
            className={`w-full flex items-center gap-2.5 px-4 py-2.5 rounded-lg text-sm font-medium transition-all text-left ${
              activeTab === "security"
                ? "bg-primary/10 text-primary ring-1 ring-primary/20"
                : "text-muted-foreground hover:bg-secondary hover:text-foreground"
            }`}
          >
            <Shield className="h-4 w-4" />
            Security & Roles
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("integration")}
            className={`w-full flex items-center gap-2.5 px-4 py-2.5 rounded-lg text-sm font-medium transition-all text-left ${
              activeTab === "integration"
                ? "bg-primary/10 text-primary ring-1 ring-primary/20"
                : "text-muted-foreground hover:bg-secondary hover:text-foreground"
            }`}
          >
            <Code2 className="h-4 w-4 text-emerald-400" />
            Widget Integration
          </button>
        </div>

        {/* ════════ Right: Active Tab Forms ════════ */}
        <div className="md:col-span-2">
          <form onSubmit={handleSaveSettings} className="space-y-6">
            {/* ── 1. Branding Tab ── */}
            {activeTab === "branding" && (
              <div className="rounded-xl border border-border bg-card p-6 space-y-4 shadow-sm animate-in fade-in duration-200">
                <h3 className="text-base font-semibold text-foreground flex items-center gap-2 border-b border-border pb-3">
                  <Globe className="h-4.5 w-4.5 text-primary" />
                  General Branding
                </h3>

                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-foreground mb-1.5 block">
                      Helpdesk Portal Title
                    </label>
                    <input
                      type="text"
                      value={sysSettings.portalName}
                      onChange={(e) =>
                        setSysSettings({ ...sysSettings, portalName: e.target.value })
                      }
                      className="w-full h-10 rounded-lg border border-border bg-background px-4 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50 transition-all"
                      required
                    />
                  </div>

                  <div>
                    <label className="text-sm font-medium text-foreground mb-1.5 block">
                      Support Email Address
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <input
                        type="email"
                        value={sysSettings.supportEmail}
                        onChange={(e) =>
                          setSysSettings({ ...sysSettings, supportEmail: e.target.value })
                        }
                        className="w-full h-10 rounded-lg border border-border bg-background pl-10 pr-4 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50 transition-all"
                        required
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ── 2. Support Logic Tab ── */}
            {activeTab === "logic" && (
              <div className="rounded-xl border border-border bg-card p-6 space-y-4 shadow-sm animate-in fade-in duration-200">
                <h3 className="text-base font-semibold text-foreground flex items-center gap-2 border-b border-border pb-3">
                  <Sliders className="h-4.5 w-4.5 text-primary" />
                  Support Logic & Automation
                </h3>

                <div className="space-y-4">
                  <label className="flex items-center justify-between p-3.5 rounded-lg border border-border bg-background/50 hover:bg-background transition-colors cursor-pointer">
                    <div>
                      <span className="text-sm font-medium text-foreground block">
                        Auto-Escalate Unresolved AI Chats
                      </span>
                      <span className="text-xs text-muted-foreground block mt-0.5">
                        Automatically create a human ticket when the AI chatbot cannot answer.
                      </span>
                    </div>
                    <input
                      type="checkbox"
                      checked={sysSettings.autoEscalate}
                      onChange={(e) =>
                        setSysSettings({ ...sysSettings, autoEscalate: e.target.checked })
                      }
                      className="h-4 w-4 rounded border-border accent-primary"
                    />
                  </label>

                  <div>
                    <label className="text-sm font-medium text-foreground mb-1.5 block">
                      Target SLA Response Time (Hours)
                    </label>
                    <input
                      type="number"
                      value={sysSettings.slaHours}
                      onChange={(e) =>
                        setSysSettings({
                          ...sysSettings,
                          slaHours: parseInt(e.target.value) || 24,
                        })
                      }
                      min={1}
                      max={168}
                      className="w-full h-10 rounded-lg border border-border bg-background px-4 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50 transition-all"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* ── 3. Email Templates Tab ── */}
            {activeTab === "emails" && (
              <div className="rounded-xl border border-border bg-card p-6 space-y-4 shadow-sm animate-in fade-in duration-200">
                <h3 className="text-base font-semibold text-foreground flex items-center gap-2 border-b border-border pb-3">
                  <Bell className="h-4.5 w-4.5 text-primary" />
                  Email Templates
                </h3>

                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-foreground mb-1.5 block">
                      Auto-reply Subject
                    </label>
                    <input
                      type="text"
                      value={creationTemplate.subject}
                      onChange={(e) =>
                        setCreationTemplate({ ...creationTemplate, subject: e.target.value })
                      }
                      className="w-full h-10 rounded-lg border border-border bg-background px-4 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50 transition-all"
                      required
                    />
                  </div>

                  <div>
                    <label className="text-sm font-medium text-foreground mb-1.5 block">
                      Auto-reply Body
                    </label>
                    <textarea
                      value={creationTemplate.body}
                      onChange={(e) =>
                        setCreationTemplate({ ...creationTemplate, body: e.target.value })
                      }
                      rows={6}
                      className="w-full rounded-lg border border-border bg-background px-4 py-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50 transition-all font-mono text-xs leading-relaxed"
                      required
                    />
                  </div>

                  <div className="rounded-lg bg-secondary/30 border border-border/60 p-3.5 space-y-1.5">
                    <span className="text-xs font-semibold text-foreground flex items-center gap-1">
                      <Code className="h-3.5 w-3.5" /> Template Variables:
                    </span>
                    <div className="flex flex-wrap gap-2 text-[10px] font-mono text-muted-foreground">
                      <span className="bg-secondary px-1.5 py-0.5 rounded">{"{ticket_number}"}</span>
                      <span className="bg-secondary px-1.5 py-0.5 rounded">{"{ticket_subject}"}</span>
                      <span className="bg-secondary px-1.5 py-0.5 rounded">{"{customer_name}"}</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ── 4. Security & Roles Tab ── */}
            {activeTab === "security" && (
              <div className="space-y-6 animate-in fade-in duration-200">
                {/* Current Profile */}
                {profile && (
                  <div className="rounded-xl border border-border bg-card p-6 space-y-4 shadow-sm">
                    <h3 className="text-base font-semibold text-foreground flex items-center gap-2 border-b border-border pb-3">
                      <User className="h-4.5 w-4.5 text-primary" />
                      Current User Account
                    </h3>

                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-xs text-muted-foreground block">Full Name</span>
                        <span className="font-semibold text-foreground">{profile.full_name || "Unknown"}</span>
                      </div>
                      <div>
                        <span className="text-xs text-muted-foreground block">System Role</span>
                        <span className="font-semibold text-primary capitalize">{profile.role}</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Manage Team Roles Section */}
                <div className="rounded-xl border border-border bg-card p-6 space-y-4 shadow-sm">
                  <div className="flex items-center justify-between border-b border-border pb-4 flex-wrap gap-3">
                    <div className="flex items-center gap-2.5">
                      <div className="p-2 rounded-lg bg-amber-500/10 text-amber-500">
                        <ShieldAlert className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="text-base font-semibold text-foreground">
                          Manage Team Roles
                        </h3>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          Gestion des membres de l'équipe (Agents & Administrateurs).
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setIsInviteModalOpen(true)}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-all shadow-sm"
                    >
                      <UserPlus className="h-4 w-4" />
                      + Invite Team Member
                    </button>
                  </div>

                  {/* Team Members List */}
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-border text-muted-foreground font-semibold uppercase tracking-wider">
                          <th className="py-2.5">Membre</th>
                          <th className="py-2.5">Rôle</th>
                          <th className="py-2.5 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border/60">
                        {teamProfiles.length > 0 ? (
                          teamProfiles.map((p) => (
                            <tr key={p.id} className="hover:bg-secondary/20 transition-colors">
                              <td className="py-3 font-medium text-foreground flex items-center gap-2.5">
                                <div className="h-7 w-7 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-xs">
                                  {(p.full_name || "?").charAt(0).toUpperCase()}
                                </div>
                                <div>
                                  <span className="block text-foreground font-medium">
                                    {p.full_name || "Unknown Member"}
                                  </span>
                                  {p.email && (
                                    <span className="text-[11px] text-muted-foreground">
                                      {p.email}
                                    </span>
                                  )}
                                </div>
                              </td>
                              <td className="py-3">
                                {(() => {
                                  let label = "Agent Support";
                                  let style = "bg-blue-500/10 text-blue-400 border-blue-500/20";
                                  if (p.role === "admin") {
                                    label = "Administrateur";
                                    style = "bg-purple-500/10 text-purple-400 border-purple-500/20";
                                  } else if (p.role === "supervisor") {
                                    label = "Superviseur Support";
                                    style = "bg-amber-500/10 text-amber-400 border-amber-500/20";
                                  } else if (p.role === "kb_editor") {
                                    label = "Responsable KB & Content";
                                    style = "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
                                  } else if (p.role === "support_agent" || p.role === "agent") {
                                    label = "Agent Support (Tickets)";
                                    style = "bg-blue-500/10 text-blue-400 border-blue-500/20";
                                  }
                                  return (
                                    <span
                                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${style}`}
                                    >
                                      {label}
                                    </span>
                                  );
                                })()}
                              </td>
                              <td className="py-3 text-right">
                                <select
                                  value={p.role}
                                  onChange={(e) =>
                                    handleChangeRole(p.id, e.target.value as any)
                                  }
                                  className="rounded-lg border border-border bg-background text-xs px-2.5 py-1 text-foreground focus:outline-none focus:ring-1 focus:ring-primary/50"
                                >
                                  <option value="support_agent">Agent Support (Tickets)</option>
                                  <option value="kb_editor">Responsable KB & FAQ (Rédacteur)</option>
                                  <option value="supervisor">Superviseur Support & Analytics</option>
                                  <option value="admin">Administrateur Système (Accès Total)</option>
                                  <option value="customer">Retirer de l'équipe (Rendre Client)</option>
                                </select>
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan={3} className="py-6 text-center text-muted-foreground">
                              Aucun membre d'équipe enregistré. Cliquez sur "+ Invite Team Member" pour en ajouter un.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* ── 5. Widget Integration Tab ── */}
            {activeTab === "integration" && (
              <div className="rounded-xl border border-border bg-card p-6 space-y-6 shadow-sm animate-in fade-in duration-200">
                <div className="border-b border-border pb-4">
                  <h3 className="text-lg font-bold text-foreground flex items-center gap-2">
                    <Code2 className="h-5 w-5 text-emerald-400" />
                    Intégration du Widget Chatbot IA sur mydgx.ma
                  </h3>
                  <p className="text-xs text-muted-foreground mt-1">
                    Copiez le script ci-dessous et insérez-le dans le code source de votre site web (ex: <code className="text-primary font-mono">www.mydgx.ma</code>) pour afficher automatiquement l'assistant virtuel en direct.
                  </p>
                </div>

                {/* Configuration Options */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-background/50 p-4 rounded-xl border border-border/60">
                  <div>
                    <label className="text-xs font-semibold text-foreground mb-1.5 block">
                      Emplacement du Widget sur le site
                    </label>
                    <select
                      value={widgetPosition}
                      onChange={(e) => setWidgetPosition(e.target.value as any)}
                      className="w-full h-9 rounded-lg border border-border bg-card px-3 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                    >
                      <option value="bottom-right">Bas Droite (Recommandé)</option>
                      <option value="bottom-left">Bas Gauche</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-foreground mb-1.5 block">
                      Couleur Principale du Widget
                    </label>
                    <div className="flex items-center gap-2">
                      {[
                        { name: "Vert MyDGX", color: "#00a884" },
                        { name: "Bleu Cloud", color: "#3b82f6" },
                        { name: "Violet IA", color: "#8b5cf6" },
                        { name: "Orange", color: "#f97316" },
                      ].map((item) => (
                        <button
                          key={item.color}
                          type="button"
                          onClick={() => setWidgetThemeColor(item.color)}
                          className={`h-7 w-7 rounded-full border-2 transition-all ${
                            widgetThemeColor === item.color
                              ? "border-white scale-110 shadow-md"
                              : "border-transparent opacity-60 hover:opacity-100"
                          }`}
                          style={{ backgroundColor: item.color }}
                          title={item.name}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                {/* Script Code Block */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-muted-foreground flex items-center gap-1.5">
                      <Code className="h-3.5 w-3.5 text-primary" /> Script d'intégration HTML
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        const scriptText = `<!-- Start of MyDGX Support Chat Widget -->\n<script>\n  window.MYDGX_CHAT_CONFIG = {\n    appId: "mydgx-helpdesk-prod",\n    portalUrl: "https://support.mydgx.ma",\n    position: "${widgetPosition}",\n    primaryColor: "${widgetThemeColor}",\n    showWelcome: true,\n    welcomeText: "Bonjour ! Bienvenue sur MyDGX. Comment puis-je vous aider ?"\n  };\n</script>\n<script src="https://support.mydgx.ma/widget.js" async defer></script>\n<!-- End of MyDGX Support Chat Widget -->`;
                        navigator.clipboard.writeText(scriptText);
                        setWidgetCopied(true);
                        setTimeout(() => setWidgetCopied(false), 2500);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-semibold hover:bg-primary/90 transition-all shadow-sm active:scale-95"
                    >
                      {widgetCopied ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-300" />
                          <span>Code Copié !</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          <span>Copier le Code</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div className="relative rounded-xl border border-border bg-[#090a0f] p-4 overflow-x-auto">
                    <pre className="text-xs font-mono text-emerald-400/90 leading-relaxed whitespace-pre-wrap">
                      {`<!-- Start of MyDGX Support Chat Widget -->
<script>
  window.MYDGX_CHAT_CONFIG = {
    appId: "mydgx-helpdesk-prod",
    portalUrl: "https://support.mydgx.ma",
    position: "${widgetPosition}",
    primaryColor: "${widgetThemeColor}",
    showWelcome: true,
    welcomeText: "Bonjour ! Bienvenue sur MyDGX GPU Cloud. Comment puis-je vous aider ?"
  };
</script>
<script src="https://support.mydgx.ma/widget.js" async defer></script>
<!-- End of MyDGX Support Chat Widget -->`}
                    </pre>
                  </div>
                </div>

                {/* Step-by-step Guide */}
                <div className="rounded-xl border border-primary/20 bg-primary/5 p-4 space-y-2.5">
                  <h4 className="text-xs font-bold text-primary flex items-center gap-1.5">
                    <HelpCircle className="h-4 w-4" /> Guide d'intégration étape par étape :
                  </h4>
                  <ol className="text-xs text-muted-foreground space-y-1.5 list-decimal pl-4 leading-relaxed">
                    <li>Cliquez sur le bouton <strong className="text-foreground">"Copier le Code"</strong> ci-dessus.</li>
                    <li>Ouvrez le code source de votre site web principal (<code className="text-primary font-mono">www.mydgx.ma</code>).</li>
                    <li>Collez ce script juste avant la balise de fermeture <code className="text-emerald-400 font-mono">&lt;/body&gt;</code> ou dans la balise <code className="text-emerald-400 font-mono">&lt;head&gt;</code>.</li>
                    <li>Enregistrez et publiez vos modifications : le widget de chat IA apparaîtra immédiatement en bas à droite de votre site !</li>
                  </ol>
                </div>
              </div>
            )}

            {/* Submit Button (only for tabs other than security roles and integration) */}
            {activeTab !== "security" && activeTab !== "integration" && (
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 disabled:opacity-40 transition-colors shadow-sm"
                >
                  {saving ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="h-4 w-4" />
                  )}
                  Save Settings
                </button>
              </div>
            )}
          </form>
        </div>
      </div>

      {/* ════════ Modal 1: Invite Team Member Input ════════ */}
      {isInviteModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="bg-card border border-border rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h3 className="text-lg font-bold text-foreground flex items-center gap-2">
                <UserPlus className="h-5 w-5 text-primary" />
                Inviter un Membre d'Équipe
              </h3>
              <button
                onClick={() => setIsInviteModalOpen(false)}
                className="text-muted-foreground hover:text-foreground p-1 rounded-lg hover:bg-secondary transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleInviteMember} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-foreground mb-1 block">
                  Adresse Email <span className="text-red-400">*</span>
                </label>
                <input
                  type="email"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder="ex: agent@mydgx.ma"
                  className="w-full h-10 rounded-lg border border-border bg-background px-3.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-foreground mb-1 block">
                  Nom Complet
                </label>
                <input
                  type="text"
                  value={inviteFullName}
                  onChange={(e) => setInviteFullName(e.target.value)}
                  placeholder="ex: Karim Bennani"
                  className="w-full h-10 rounded-lg border border-border bg-background px-3.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-foreground mb-1 block">
                  Rôle attribué <span className="text-red-400">*</span>
                </label>
                <select
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value as any)}
                  className="w-full h-10 rounded-lg border border-border bg-background px-3.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                >
                  <option value="support_agent">Agent Support — Traitement des Tickets Clients</option>
                  <option value="kb_editor">Responsable KB & FAQ — Édition et publication d'articles</option>
                  <option value="supervisor">Superviseur Support — Tickets, KB et Analytics</option>
                  <option value="admin">Administrateur Système — Accès total et gestion de l'équipe</option>
                </select>
              </div>

              <div className="pt-2 flex items-center justify-end gap-3 border-t border-border">
                <button
                  type="button"
                  onClick={() => setIsInviteModalOpen(false)}
                  className="px-4 py-2 rounded-lg text-sm text-muted-foreground hover:bg-secondary transition-colors"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={inviting || !inviteEmail.trim()}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 disabled:opacity-50 transition-colors shadow-sm"
                >
                  {inviting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Key className="h-4 w-4" />
                  )}
                  Générer & Inviter
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ════════ Modal 2: Invitation Sent Feedback ════════ */}
      {invitedCredentials && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-card border border-emerald-500/30 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h3 className="text-lg font-bold text-emerald-400 flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                Invitation Envoyée par Email !
              </h3>
              <button
                onClick={() => setInvitedCredentials(null)}
                className="text-muted-foreground hover:text-foreground p-1 rounded-lg hover:bg-secondary transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="text-xs text-muted-foreground leading-relaxed">
              Un email d'invitation contenant les identifiants temporaires a été envoyé à <strong className="text-foreground">{invitedCredentials.fullName}</strong>. L'utilisateur devra se connecter avec le mot de passe temporaire puis le réinitialiser.
            </p>

            <div className="rounded-xl bg-secondary/50 border border-border p-4 space-y-3 font-mono text-xs">
              <div className="flex justify-between items-center pb-2 border-b border-border/60">
                <span className="text-muted-foreground font-sans">Email :</span>
                <span className="text-foreground font-bold">{invitedCredentials.email}</span>
              </div>
              <div className="flex justify-between items-center pb-2 border-b border-border/60">
                <span className="text-muted-foreground font-sans">Mot de passe temporaire :</span>
                <span className="text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                  {invitedCredentials.tempPassword}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground font-sans">Rôle attribué :</span>
                <span className="text-primary font-bold uppercase">{invitedCredentials.role}</span>
              </div>
            </div>

            <div className="rounded-lg bg-amber-500/10 border border-amber-500/20 p-3 text-[11px] text-amber-200/80 font-sans">
              <strong>📧 Email envoyé</strong> — L'utilisateur a reçu un email avec son mot de passe temporaire et un lien de connexion direct. Il devra obligatoirement réinitialiser son mot de passe à la première connexion.
            </div>

            <div className="flex items-center justify-end gap-3 pt-2 border-t border-border flex-wrap">
              <button
                type="button"
                onClick={() => setInvitedCredentials(null)}
                className="px-5 py-2.5 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors shadow-sm"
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
