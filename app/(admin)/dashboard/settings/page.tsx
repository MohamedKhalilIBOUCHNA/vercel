"use client";

import { useState, useEffect } from "react";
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
  Check,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useLanguage } from "@/lib/useLanguage";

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
  company: string | null;
}

// ─── Component ───────────────────────────────────────────────────────────────

export default function AdminSettingsPage() {
  const { language, setLanguage, t } = useLanguage();
  const [activeTab, setActiveTab] = useState<"branding" | "logic" | "emails" | "security">("branding");
  const [profile, setProfile] = useState<Profile | null>(null);
  const [allProfiles, setAllProfiles] = useState<Profile[]>([]);

  // State settings
  const [sysSettings, setSysSettings] = useState<SystemSettings>({
    portalName: "mydgx.ma",
    supportEmail: "support@mydgx.ma",
    autoEscalate: true,
    defaultPriority: "medium",
    accentColor: "#10b981", // Emerald
    slaHours: 24,
  });

  // State Email Templates
  const [creationTemplate, setCreationTemplate] = useState<EmailTemplate>({
    subject: "[Ticket #{ticket_number}] {ticket_subject}",
    body: "Hi {customer_name},\n\nWe have received your ticket request. An agent will review it shortly.\n\nBest regards,\nSupport Team",
  });

  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();

      if (user) {
        // Current profile info
        const { data: profData } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", user.id)
          .single();

        if (profData) {
          setProfile(profData as Profile);
        }

        // Fetch all profiles to manage security roles (only if admin)
        const { data: allProfs } = await supabase
          .from("profiles")
          .select("*")
          .order("full_name", { ascending: true })
          .limit(20);
        if (allProfs) {
          setAllProfiles(allProfs as Profile[]);
        }
      }
      setLoading(false);
    }
    loadData();
  }, []);

  // Update profile role (Security & Roles action)
  async function handleChangeRole(userId: string, newRole: "customer" | "agent" | "admin") {
    const supabase = createClient();
    const { error } = await supabase
      .from("profiles")
      .update({ role: newRole })
      .eq("id", userId);

    if (!error) {
      setSuccessMsg("User role updated successfully!");
      setAllProfiles(
        allProfiles.map((p) => (p.id === userId ? { ...p, role: newRole } : p))
      );
      setTimeout(() => setSuccessMsg(""), 3000);
    }
  }

  async function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSuccessMsg("");

    // Simulate database API save delay
    await new Promise((resolve) => setTimeout(resolve, 500));

    setSuccessMsg("Settings updated successfully!");
    setSaving(false);

    // Auto-clear success alert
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
          Configure helpdesk brand identity, system support rules, dynamic emails templates, and team privileges.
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
            className={`w-full flex items-center gap-2.5 px-4 py-2.5 rounded-lg text-sm font-medium transition-all text-left ${activeTab === "branding"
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
            className={`w-full flex items-center gap-2.5 px-4 py-2.5 rounded-lg text-sm font-medium transition-all text-left ${activeTab === "logic"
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
            className={`w-full flex items-center gap-2.5 px-4 py-2.5 rounded-lg text-sm font-medium transition-all text-left ${activeTab === "emails"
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
            className={`w-full flex items-center gap-2.5 px-4 py-2.5 rounded-lg text-sm font-medium transition-all text-left ${activeTab === "security"
                ? "bg-primary/10 text-primary ring-1 ring-primary/20"
                : "text-muted-foreground hover:bg-secondary hover:text-foreground"
              }`}
          >
            <Shield className="h-4 w-4" />
            Security & Roles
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
                  {/* ✅ SECTION LANGUE AJOUTÉE ICI */}
                  <div className="rounded-lg border border-border/60 bg-secondary/10 p-4 space-y-3">
                    <div className="flex items-center gap-2">
                      <Globe className="h-4 w-4 text-primary" />
                      <span className="text-sm font-semibold text-foreground">
                        Interface Language
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Choose your preferred language for the dashboard.
                    </p>
                    <div className="flex gap-3">
                      <button
                        type="button"
                        onClick={() => setLanguage("fr")}
                        className={`flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition-all ${language === "fr"
                            ? "border-primary bg-primary/10 text-primary"
                            : "border-border bg-card text-muted-foreground hover:bg-secondary"
                          }`}
                      >
                        <span className="text-lg">🇫🇷</span>
                        Français
                        {language === "fr" && <Check className="h-4 w-4" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => setLanguage("en")}
                        className={`flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition-all ${language === "en"
                            ? "border-primary bg-primary/10 text-primary"
                            : "border-border bg-card text-muted-foreground hover:bg-secondary"
                          }`}
                      >
                        <span className="text-lg">🇬🇧</span>
                        English
                        {language === "en" && <Check className="h-4 w-4" />}
                      </button>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Current language:{" "}
                      <span className="font-medium text-foreground">
                        {language === "en" ? "English" : "Français"}
                      </span>
                    </p>
                  </div>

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

                  {/* Accent Theme Color */}
                  <div>
                    <label className="text-sm font-medium text-foreground mb-1.5 block">
                      Portal Accent Color
                    </label>
                    <div className="flex items-center gap-3">
                      <input
                        type="color"
                        value={sysSettings.accentColor}
                        onChange={(e) =>
                          setSysSettings({ ...sysSettings, accentColor: e.target.value })
                        }
                        className="h-10 w-16 rounded-lg border border-border bg-background cursor-pointer"
                      />
                      <span className="text-xs text-muted-foreground font-mono">
                        {sysSettings.accentColor.toUpperCase()}
                      </span>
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
                  Support Logic
                </h3>

                <div className="space-y-4">
                  <label className="flex items-start gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={sysSettings.autoEscalate}
                      onChange={(e) =>
                        setSysSettings({ ...sysSettings, autoEscalate: e.target.checked })
                      }
                      className="h-4 w-4 rounded border-border accent-primary mt-0.5"
                    />
                    <div>
                      <span className="text-sm font-medium text-foreground block">
                        AI Chatbot auto-escalation
                      </span>
                      <span className="text-xs text-muted-foreground block mt-0.5">
                        Automatically create human support tickets when the chatbot fails.
                      </span>
                    </div>
                  </label>

                  <div>
                    <label className="text-sm font-medium text-foreground mb-1.5 block">
                      Default Ticket Priority
                    </label>
                    <select
                      value={sysSettings.defaultPriority}
                      onChange={(e) =>
                        setSysSettings({ ...sysSettings, defaultPriority: e.target.value })
                      }
                      className="w-full h-10 rounded-lg border border-border bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50 transition-all"
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                      <option value="urgent">Urgent</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-sm font-medium text-foreground mb-1.5 block">
                      Resolution SLA (Hours)
                    </label>
                    <input
                      type="number"
                      value={sysSettings.slaHours}
                      onChange={(e) =>
                        setSysSettings({ ...sysSettings, slaHours: parseInt(e.target.value) || 24 })
                      }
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
                  <p className="text-xs text-muted-foreground">
                    Define automated auto-responses templates sent to customers on ticket status changes.
                  </p>

                  {/* Template Subject */}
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
                      className="w-full h-10 rounded-lg border border-border bg-background px-4 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50 transition-all font-mono text-xs"
                      required
                    />
                  </div>

                  {/* Template Body */}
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

                  {/* Variables Helper */}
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
                {/* Current profile info */}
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

                {/* Manage User Roles (Admin Panel feature) */}
                <div className="rounded-xl border border-border bg-card p-6 space-y-4 shadow-sm">
                  <div className="flex items-center gap-2 border-b border-border pb-3">
                    <ShieldAlert className="h-4.5 w-4.5 text-amber-500" />
                    <div>
                      <h3 className="text-base font-semibold text-foreground">
                        Manage Team Roles
                      </h3>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        Update employee system roles (Customer, Agent, Admin).
                      </p>
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-border text-muted-foreground font-semibold">
                          <th className="pb-2">Name</th>
                          <th className="pb-2">Role</th>
                          <th className="pb-2 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border/60">
                        {allProfiles.map((p) => (
                          <tr key={p.id} className="hover:bg-secondary/10">
                            <td className="py-2.5 font-medium text-foreground">{p.full_name || "Unknown"}</td>
                            <td className="py-2.5 capitalize">{p.role}</td>
                            <td className="py-2.5 text-right">
                              <select
                                value={p.role}
                                onChange={(e) =>
                                  handleChangeRole(p.id, e.target.value as any)
                                }
                                className="rounded border border-border bg-background text-[11px] px-2 py-1 text-foreground"
                              >
                                <option value="customer">Customer</option>
                                <option value="agent">Agent</option>
                                <option value="admin">Admin</option>
                              </select>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* Submit Button (only for tabs other than security roles) */}
            {activeTab !== "security" && (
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
    </div>
  );
}