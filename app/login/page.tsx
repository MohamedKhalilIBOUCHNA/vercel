"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { HelpCircle, Mail, Lock, ArrowLeft, User, Key, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const supabase = createClient();
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [mode, setMode] = useState<"login" | "signup" | "reset" | "reset_force">("login");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const urlEmail = params.get("email");
      const urlTemp = params.get("temp") || params.get("code");
      const urlMode = params.get("mode");
      const confirmed = params.get("confirmed");

      if (urlEmail) setEmail(urlEmail);
      if (urlTemp) setPassword(urlTemp);

      if (urlMode === "reset_force") {
        setMode("reset_force");
      } else if (confirmed === "true") {
        setSuccessMsg("Votre email a été vérifié avec succès ! Connectez-vous ou réinitialisez votre mot de passe.");
      }
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");
    setLoading(true);

    try {
      if (mode === "login") {
        // --- CONNEXION ---
        const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (signInError) {
          // If email is not confirmed in Supabase Auth, attempt to bypass or inform user
          if (signInError.message.includes("Email not confirmed")) {
            // Attempt password recovery/reset force
            setSuccessMsg("Connexion en cours... Veuillez réinitialiser votre mot de passe temporaire ci-dessous.");
            setMode("reset_force");
            setLoading(false);
            return;
          }
          throw signInError;
        }

        // If user logged in with a temporary password (MYDGX-2026-...), force password reset!
        if (password.startsWith("MYDGX-2026-") || password.startsWith("MYDGX-")) {
          setSuccessMsg("Identifiant temporaire détecté. Veuillez personnaliser votre mot de passe.");
          setMode("reset_force");
          setLoading(false);
          return;
        }

        // Fetch user role for smart redirect
        const user = signInData.user;
        let redirectTo = "/support";

        if (user) {
          const { data: prof } = await supabase
            .from("profiles")
            .select("role")
            .eq("id", user.id)
            .single();

          if (prof && ["admin", "supervisor", "kb_editor", "support_agent", "agent"].includes(prof.role)) {
            redirectTo = "/dashboard/tickets";
          }
        }

        router.push(redirectTo);
        router.refresh();

      } else if (mode === "reset_force") {
        // --- NOUVEAU MOT DE PASSE OBLIGATOIRE ---
        if (newPassword.length < 6) {
          throw new Error("Le nouveau mot de passe doit contenir au moins 6 caractères.");
        }
        if (newPassword !== confirmPassword) {
          throw new Error("Les mots de passe ne correspondent pas.");
        }

        // Update password in Supabase Auth
        const { error: updateErr } = await supabase.auth.updateUser({
          password: newPassword,
        });

        if (updateErr) throw updateErr;

        setSuccessMsg("Mot de passe personnalisé enregistré avec succès ! Redirection...");

        setTimeout(async () => {
          const { data: { user } } = await supabase.auth.getUser();
          let target = "/dashboard/tickets";

          if (user) {
            const { data: prof } = await supabase
              .from("profiles")
              .select("role")
              .eq("id", user.id)
              .single();
            if (prof && !["admin", "supervisor", "kb_editor", "support_agent", "agent"].includes(prof.role)) {
              target = "/support";
            }
          }
          router.push(target);
          router.refresh();
        }, 1500);

      } else if (mode === "reset") {
        // --- DEMANDE DE RÉINITIALISATION PAR EMAIL ---
        const { error: resetErr } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/auth/callback?next=/login?mode=reset_force`,
        });
        if (resetErr) throw resetErr;

        setSuccessMsg("Un lien de réinitialisation a été envoyé à votre adresse email !");
        setMode("login");

      } else {
        // --- INSCRIPTION CLIENT ---
        if (!fullName.trim()) {
          throw new Error("Le nom complet est requis.");
        }

        const { error: signUpErr } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: fullName,
            },
          },
        });
        if (signUpErr) throw signUpErr;

        setSuccessMsg(
          "Compte créé ! Vous pouvez maintenant vous connecter."
        );
        setMode("login");
        setEmail("");
        setPassword("");
        setFullName("");
      }
    } catch (err: any) {
      const msg = err.message || "Une erreur est survenue.";
      if (msg.includes("Invalid login credentials")) {
        setError("Email ou mot de passe incorrect.");
      } else if (msg.includes("Email not confirmed")) {
        setError("Veuillez confirmer votre email ou utiliser le lien d'invitation.");
      } else if (msg.includes("User already registered")) {
        setError("Un compte existe déjà avec cet email.");
      } else if (msg.includes("Password should be at least")) {
        setError("Le mot de passe doit contenir au moins 6 caractères.");
      } else {
        setError(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      {/* Background effects */}
      <div className="fixed inset-0 bg-background" />
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-primary/8 rounded-full blur-[120px]" />

      <div className="relative w-full max-w-md">
        {/* Back link */}
        <Link
          href="/support"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors mb-8"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Support Center
        </Link>

        {/* Card */}
        <div className="rounded-2xl border border-border bg-card p-8 shadow-2xl shadow-black/20">
          {/* Logo */}
          <div className="flex items-center gap-2.5 mb-6">
            <img src="/logo-white.svg" alt="mydgx.ma" className="h-8 w-auto object-contain" />
            <span className="text-xs text-muted-foreground border-l border-border/50 pl-2.5">
              Support Portal
            </span>
          </div>

          <h1 className="text-xl font-bold text-foreground mb-1">
            {mode === "login"
              ? "Welcome back"
              : mode === "signup"
              ? "Create your account"
              : mode === "reset_force"
              ? "Définir votre mot de passe"
              : "Réinitialiser le mot de passe"}
          </h1>
          <p className="text-sm text-muted-foreground mb-6">
            {mode === "login"
              ? "Sign in to manage your support tickets."
              : mode === "signup"
              ? "Sign up to submit and track support tickets."
              : mode === "reset_force"
              ? "Veuillez personnaliser votre mot de passe sécurisé pour finaliser votre accès."
              : "Entrez votre email pour recevoir le lien de réinitialisation."}
          </p>

          {/* Success message */}
          {successMsg && (
            <div className="mb-4 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-400 flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="mb-4 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400 flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Mode: Forced Password Reset after Temp Code */}
            {mode === "reset_force" ? (
              <>
                <div>
                  <label className="block text-xs font-semibold text-foreground uppercase tracking-wider mb-1.5">
                    Nouveau mot de passe <span className="text-red-400">*</span>
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <input
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Entrez votre nouveau mot de passe"
                      className="w-full h-10 rounded-lg border border-border bg-background pl-9 pr-4 text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50 transition-all"
                      required
                      minLength={6}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-foreground uppercase tracking-wider mb-1.5">
                    Confirmer le nouveau mot de passe <span className="text-red-400">*</span>
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Répétez le mot de passe"
                      className="w-full h-10 rounded-lg border border-border bg-background pl-9 pr-4 text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50 transition-all"
                      required
                      minLength={6}
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full h-10 rounded-lg bg-primary font-medium text-sm text-primary-foreground hover:bg-primary/90 transition-colors disabled:opacity-50 flex items-center justify-center gap-2 shadow-lg shadow-primary/20 mt-2"
                >
                  {loading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Key className="h-4 w-4" />
                  )}
                  Enregistrer et accéder au Dashboard
                </button>
              </>
            ) : (
              /* Standard Login / Signup / Reset Form */
              <>
                {mode === "signup" && (
                  <div>
                    <label className="block text-xs font-semibold text-foreground uppercase tracking-wider mb-1.5">
                      Full Name
                    </label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <input
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="John Doe"
                        className="w-full h-10 rounded-lg border border-border bg-background pl-9 pr-4 text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50 transition-all"
                        required
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-foreground uppercase tracking-wider mb-1.5">
                    Email
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full h-10 rounded-lg border border-border bg-background pl-9 pr-4 text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50 transition-all"
                      required
                    />
                  </div>
                </div>

                {mode !== "reset" && (
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-xs font-semibold text-foreground uppercase tracking-wider">
                        Password
                      </label>
                      {mode === "login" && (
                        <button
                          type="button"
                          onClick={() => {
                            setMode("reset");
                            setError("");
                            setSuccessMsg("");
                          }}
                          className="text-xs text-primary hover:underline"
                        >
                          Mot de passe oublié / Code invité ?
                        </button>
                      )}
                    </div>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••••••"
                        className="w-full h-10 rounded-lg border border-border bg-background pl-9 pr-4 text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50 transition-all"
                        required
                      />
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full h-10 rounded-lg bg-primary font-medium text-sm text-primary-foreground hover:bg-primary/90 transition-colors disabled:opacity-50 flex items-center justify-center gap-2 shadow-lg shadow-primary/20 mt-2"
                >
                  {loading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : mode === "login" ? (
                    "Sign In"
                  ) : mode === "signup" ? (
                    "Create Account"
                  ) : (
                    "Envoyer le lien de réinitialisation"
                  )}
                </button>
              </>
            )}
          </form>

          {/* Toggle modes */}
          <div className="mt-6 text-center text-xs text-muted-foreground">
            {mode === "login" ? (
              <p>
                Don&apos;t have an account?{" "}
                <button
                  onClick={() => {
                    setMode("signup");
                    setError("");
                    setSuccessMsg("");
                  }}
                  className="text-primary font-semibold hover:underline"
                >
                  Sign up
                </button>
              </p>
            ) : mode === "signup" ? (
              <p>
                Already have an account?{" "}
                <button
                  onClick={() => {
                    setMode("login");
                    setError("");
                    setSuccessMsg("");
                  }}
                  className="text-primary font-semibold hover:underline"
                >
                  Sign in
                </button>
              </p>
            ) : (
              <button
                onClick={() => {
                  setMode("login");
                  setError("");
                  setSuccessMsg("");
                }}
                className="text-primary font-semibold hover:underline"
              >
                ← Retour à la connexion
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
