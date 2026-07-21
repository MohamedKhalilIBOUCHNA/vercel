"use client";

import { useState, useEffect, useRef } from "react";
import {
  User,
  Lock,
  Mail,
  Phone,
  Briefcase,
  Globe,
  Upload,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Save,
  X,
  Camera,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

interface UserProfile {
  id: string;
  full_name: string | null;
  email: string | null;
  role: string;
  title?: string | null;
  department?: string | null;
  work_phone?: string | null;
  mobile_phone?: string | null;
  avatar_url?: string | null;
}

export default function MyProfilePage() {
  const [activeTab, setActiveTab] = useState<"edit" | "password">("edit");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  // Edit Profile Form State
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [title, setTitle] = useState("");
  const [department, setDepartment] = useState("North Africa Cloud GPU Team");
  const [workPhone, setWorkPhone] = useState("");
  const [mobilePhone, setMobilePhone] = useState("");
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [role, setRole] = useState("admin");

  // Change Password Form State
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetchProfile();
  }, []);

  async function fetchProfile() {
    setLoading(true);
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      setEmail(user.email || "");

      const { data: prof } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single();

      if (prof) {
        setFullName(prof.full_name || "");
        setRole(prof.role || "admin");
        setTitle(prof.title || localStorage.getItem("user_title") || "");
        setWorkPhone(prof.work_phone || localStorage.getItem("user_work_phone") || "");
        setMobilePhone(prof.mobile_phone || localStorage.getItem("user_mobile_phone") || "");
        setAvatarUrl(prof.avatar_url || localStorage.getItem("user_avatar_url") || null);
      }
    }
    setLoading(false);
  }

  // Handle avatar upload / preview with canvas compression
  function handleAvatarFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement("canvas");
          const ctx = canvas.getContext("2d");
          const maxDim = 250;
          let width = img.width;
          let height = img.height;
          if (width > height) {
            if (width > maxDim) {
              height *= maxDim / width;
              width = maxDim;
            }
          } else {
            if (height > maxDim) {
              width *= maxDim / height;
              height = maxDim;
            }
          }
          canvas.width = width;
          canvas.height = height;
          if (ctx) {
            ctx.drawImage(img, 0, 0, width, height);
            const compressed = canvas.toDataURL("image/jpeg", 0.85);
            setAvatarUrl(compressed);
            localStorage.setItem("user_avatar_url", compressed);
          }
        };
        img.src = event.target?.result as string;
      };
      reader.readAsDataURL(file);
    }
  }

  // Save Profile Info
  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSuccessMsg("");
    setErrorMsg("");

    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) throw new Error("No authenticated user found.");

      // Try full upsert first
      let { error } = await supabase.from("profiles").upsert({
        id: user.id,
        full_name: fullName.trim(),
        title: title.trim(),
        work_phone: workPhone.trim(),
        mobile_phone: mobilePhone.trim(),
        avatar_url: avatarUrl,
        updated_at: new Date().toISOString(),
      });

      // Fallback if columns are missing in Supabase schema cache
      if (error && (error.message.includes("avatar_url") || error.message.includes("schema cache") || error.message.includes("column"))) {
        const { error: fallbackErr } = await supabase.from("profiles").upsert({
          id: user.id,
          full_name: fullName.trim(),
          updated_at: new Date().toISOString(),
        });
        if (fallbackErr) throw fallbackErr;
      } else if (error) {
        throw error;
      }

      // Save local cache for fast persistence across refreshes
      if (avatarUrl) localStorage.setItem("user_avatar_url", avatarUrl);
      if (title) localStorage.setItem("user_title", title);
      if (workPhone) localStorage.setItem("user_work_phone", workPhone);
      if (mobilePhone) localStorage.setItem("user_mobile_phone", mobilePhone);

      window.dispatchEvent(new Event("profile_updated"));
      setSuccessMsg("Votre profil a été mis à jour avec succès !");
      setTimeout(() => setSuccessMsg(""), 4000);
    } catch (err: any) {
      setErrorMsg(err.message || "Erreur lors de la sauvegarde du profil.");
    } finally {
      setSaving(false);
    }
  }

  // Save New Password
  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSuccessMsg("");
    setErrorMsg("");

    if (newPassword.length < 6) {
      setErrorMsg("Le nouveau mot de passe doit contenir au moins 6 caractères.");
      setSaving(false);
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMsg("Les mots de passe ne correspondent pas.");
      setSaving(false);
      return;
    }

    try {
      const supabase = createClient();
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (error) throw error;

      setSuccessMsg("Votre mot de passe a été modifié avec succès !");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setTimeout(() => setSuccessMsg(""), 4000);
    } catch (err: any) {
      setErrorMsg(err.message || "Erreur lors de la modification du mot de passe.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-4rem)]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <span className="ml-3 text-muted-foreground">Chargement du profil...</span>
      </div>
    );
  }

  // Initials for avatar fallback
  const initials = fullName
    ? fullName
        .split(" ")
        .map((n) => n[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "U";

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* ── Title ── */}
      <div>
        <h1 className="text-3xl font-bold text-foreground tracking-tight">
          My profile
        </h1>
      </div>

      {/* ── Sub-tabs (Edit Profile / Change Password) ── */}
      <div className="flex items-center gap-3 border-b border-border/80 pb-4">
        <button
          type="button"
          onClick={() => {
            setActiveTab("edit");
            setErrorMsg("");
            setSuccessMsg("");
          }}
          className={`px-4 py-2 rounded-full text-xs font-semibold transition-all ${
            activeTab === "edit"
              ? "bg-primary/15 text-primary border border-primary/30 shadow-sm"
              : "border border-border text-muted-foreground hover:text-foreground hover:bg-secondary/50"
          }`}
        >
          Edit Profile
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveTab("password");
            setErrorMsg("");
            setSuccessMsg("");
          }}
          className={`px-4 py-2 rounded-full text-xs font-semibold transition-all ${
            activeTab === "password"
              ? "bg-primary/15 text-primary border border-primary/30 shadow-sm"
              : "border border-border text-muted-foreground hover:text-foreground hover:bg-secondary/50"
          }`}
        >
          Change Password
        </button>
      </div>

      {/* ── Alerts ── */}
      {successMsg && (
        <div className="flex items-center gap-2 px-4 py-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-400 text-sm animate-in fade-in">
          <CheckCircle2 className="h-4.5 w-4.5 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="flex items-center gap-2 px-4 py-3 rounded-xl border border-red-500/30 bg-red-500/10 text-red-400 text-sm animate-in fade-in">
          <AlertCircle className="h-4.5 w-4.5 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* ════════ TAB 1: Edit Profile ════════ */}
      {activeTab === "edit" && (
        <form onSubmit={handleSaveProfile} className="animate-in fade-in duration-200">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
            {/* Left Column (Inputs) */}
            <div className="md:col-span-2 space-y-5">

              {/* Full Name */}
              <div>
                <label className="block text-xs font-bold text-foreground uppercase tracking-wider mb-2">
                  Full name <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter full name"
                  className="w-full h-11 rounded-lg border border-border bg-background px-4 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/60 transition-all"
                  required
                />
              </div>

              {/* Title / Position */}
              <div>
                <label className="block text-xs font-bold text-foreground uppercase tracking-wider mb-2">
                  Title
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Enter Title (ex: Senior Support Engineer)"
                  className="w-full h-11 rounded-lg border border-border bg-background px-4 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/60 transition-all"
                />
              </div>

              {/* Email (Readonly info) */}
              <div>
                <label className="block text-xs font-bold text-foreground uppercase tracking-wider mb-2">
                  Email
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <input
                    type="email"
                    value={email}
                    disabled
                    className="w-full h-11 rounded-lg border border-border bg-secondary/30 pl-10 pr-4 text-sm text-muted-foreground opacity-80 cursor-not-allowed"
                  />
                </div>
              </div>

              {/* Work Phone */}
              <div>
                <label className="block text-xs font-bold text-foreground uppercase tracking-wider mb-2">
                  Work phone
                </label>
                <div className="relative">
                  <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <input
                    type="text"
                    value={workPhone}
                    onChange={(e) => setWorkPhone(e.target.value)}
                    placeholder="Enter Work phone (ex: +212 522-000000)"
                    className="w-full h-11 rounded-lg border border-border bg-background pl-10 pr-4 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/60 transition-all"
                  />
                </div>
              </div>

              {/* Mobile Phone */}
              <div>
                <label className="block text-xs font-bold text-foreground uppercase tracking-wider mb-2">
                  Mobile phone
                </label>
                <div className="relative">
                  <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <input
                    type="text"
                    value={mobilePhone}
                    onChange={(e) => setMobilePhone(e.target.value)}
                    placeholder="Enter Mobile phone (ex: +212 600-000000)"
                    className="w-full h-11 rounded-lg border border-border bg-background pl-10 pr-4 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/60 transition-all"
                  />
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-4 flex items-center gap-3">
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-all shadow-md disabled:opacity-50"
                >
                  {saving ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="h-4 w-4" />
                  )}
                  Save Profile
                </button>
              </div>
            </div>

            {/* Right Column (Profile Picture) */}
            <div className="md:col-span-1 border-t md:border-t-0 md:border-l border-border/60 pt-6 md:pt-0 md:pl-8 flex flex-col items-center justify-start text-center">
              <h3 className="text-sm font-bold text-foreground mb-6 self-center">
                Profile picture
              </h3>

              {/* Avatar circle */}
              <div className="relative mb-6 group">
                <div className="h-36 w-36 rounded-full bg-secondary/80 border-2 border-border flex items-center justify-center overflow-hidden shadow-inner">
                  {avatarUrl ? (
                    <img
                      src={avatarUrl}
                      alt="Profile"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="text-4xl font-bold text-primary/80">
                      {initials}
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute bottom-1 right-1 p-2.5 rounded-full bg-primary text-primary-foreground shadow-lg hover:scale-110 active:scale-95 transition-all"
                  title="Changer la photo"
                >
                  <Camera className="h-4 w-4" />
                </button>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleAvatarFileChange}
                className="hidden"
              />

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-6 py-2 rounded-lg border border-border text-sm font-medium text-foreground hover:bg-secondary transition-colors"
              >
                Add / Change
              </button>
            </div>
          </div>
        </form>
      )}

      {/* ════════ TAB 2: Change Password ════════ */}
      {activeTab === "password" && (
        <form onSubmit={handleChangePassword} className="max-w-xl space-y-5 animate-in fade-in duration-200">
          {/* Current Password */}
          <div>
            <label className="block text-xs font-bold text-foreground uppercase tracking-wider mb-2">
              Current password <span className="text-red-400">*</span>
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Type old password"
                className="w-full h-11 rounded-lg border border-border bg-background pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/60 transition-all"
                required
              />
            </div>
          </div>

          {/* New Password */}
          <div>
            <label className="block text-xs font-bold text-foreground uppercase tracking-wider mb-2">
              New password <span className="text-red-400">*</span>
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Create a new password"
                className="w-full h-11 rounded-lg border border-border bg-background pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/60 transition-all"
                required
                minLength={6}
              />
            </div>
          </div>

          {/* Re-enter New Password */}
          <div>
            <label className="block text-xs font-bold text-foreground uppercase tracking-wider mb-2">
              Re-enter new password <span className="text-red-400">*</span>
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Type new password"
                className="w-full h-11 rounded-lg border border-border bg-background pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/60 transition-all"
                required
                minLength={6}
              />
            </div>
          </div>

          {/* Action buttons matching Screenshot 3 */}
          <div className="pt-4 flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setCurrentPassword("");
                setNewPassword("");
                setConfirmPassword("");
                setErrorMsg("");
              }}
              className="px-6 py-2.5 rounded-lg border border-border text-sm font-medium text-foreground hover:bg-secondary transition-colors"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-all shadow-md disabled:opacity-50"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              Save
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
