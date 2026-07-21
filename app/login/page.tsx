"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { HelpCircle, Mail, Lock, ArrowLeft, User, Loader2, Eye, EyeOff } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/lib/useLanguage";

export default function LoginPage() {
  const supabase = createClient();
  const router = useRouter();
  const { language } = useLanguage();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // ─── États pour les traductions ──────────────────────────────────────────

  const [translations, setTranslations] = useState({
    backToSupport: "Back to Support Center",
    supportPortal: "Support Portal",
    welcomeBack: "Welcome back",
    signInMessage: "Sign in to manage your support tickets.",
    createAccount: "Create your account",
    signUpMessage: "Sign up to submit and track support tickets.",
    fullName: "Full Name",
    email: "Email",
    password: "Password",
    passwordMin: "Minimum 6 characters.",
    signIn: "Sign In",
    createAccountBtn: "Create Account",
    dontHaveAccount: "Don't have an account?",
    alreadyHaveAccount: "Already have an account?",
    signUp: "Sign up",
    signInLink: "Sign in",
    invalidCredentials: "Invalid email or password.",
    emailNotConfirmed: "Please confirm your email before signing in.",
    userAlreadyRegistered: "An account already exists with this email. Please sign in.",
    passwordTooShort: "Password must be at least 6 characters.",
    fullNameRequired: "Full name is required.",
    accountCreated: "Account created! Check your email to confirm, then sign in.",
    pleaseWait: "Please wait...",
    loading: "Loading...",
    allRightsReserved: "All rights reserved.",
    fullNamePlaceholder: "Your full name",
    emailPlaceholder: "you@company.com",
    passwordPlaceholder: "••••••••",
  });
  const [isTranslating, setIsTranslating] = useState(true);

  // ─── Fonction de traduction ──────────────────────────────────────────────

  const translateText = async (text: string, targetLang: string): Promise<string> => {
    if (targetLang === "en" || !text) return text;
    try {
      const response = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, targetLang }),
      });
      const data = await response.json();
      return data.translatedText || text;
    } catch (error) {
      console.error("Translation error:", error);
      return text;
    }
  };

  // ─── Traduire tout le contenu ────────────────────────────────────────────

  useEffect(() => {
    const translateAll = async () => {
      if (language === "en") {
        setTranslations({
          backToSupport: "Back to Support Center",
          supportPortal: "Support Portal",
          welcomeBack: "Welcome back",
          signInMessage: "Sign in to manage your support tickets.",
          createAccount: "Create your account",
          signUpMessage: "Sign up to submit and track support tickets.",
          fullName: "Full Name",
          email: "Email",
          password: "Password",
          passwordMin: "Minimum 6 characters.",
          signIn: "Sign In",
          createAccountBtn: "Create Account",
          dontHaveAccount: "Don't have an account?",
          alreadyHaveAccount: "Already have an account?",
          signUp: "Sign up",
          signInLink: "Sign in",
          invalidCredentials: "Invalid email or password.",
          emailNotConfirmed: "Please confirm your email before signing in.",
          userAlreadyRegistered: "An account already exists with this email. Please sign in.",
          passwordTooShort: "Password must be at least 6 characters.",
          fullNameRequired: "Full name is required.",
          accountCreated: "Account created! Check your email to confirm, then sign in.",
          pleaseWait: "Please wait...",
          loading: "Loading...",
          allRightsReserved: "All rights reserved.",
          fullNamePlaceholder: "Your full name",
          emailPlaceholder: "you@company.com",
          passwordPlaceholder: "••••••••",
        });
        setIsTranslating(false);
        return;
      }

      setIsTranslating(true);
      try {
        const [
          backToSupport,
          supportPortal,
          welcomeBack,
          signInMessage,
          createAccount,
          signUpMessage,
          fullName,
          email,
          password,
          passwordMin,
          signIn,
          createAccountBtn,
          dontHaveAccount,
          alreadyHaveAccount,
          signUp,
          signInLink,
          invalidCredentials,
          emailNotConfirmed,
          userAlreadyRegistered,
          passwordTooShort,
          fullNameRequired,
          accountCreated,
          pleaseWait,
          loading,
          allRightsReserved,
          fullNamePlaceholder,
          emailPlaceholder,
          passwordPlaceholder,
        ] = await Promise.all([
          translateText("Back to Support Center", language),
          translateText("Support Portal", language),
          translateText("Welcome back", language),
          translateText("Sign in to manage your support tickets.", language),
          translateText("Create your account", language),
          translateText("Sign up to submit and track support tickets.", language),
          translateText("Full Name", language),
          translateText("Email", language),
          translateText("Password", language),
          translateText("Minimum 6 characters.", language),
          translateText("Sign In", language),
          translateText("Create Account", language),
          translateText("Don't have an account?", language),
          translateText("Already have an account?", language),
          translateText("Sign up", language),
          translateText("Sign in", language),
          translateText("Invalid email or password.", language),
          translateText("Please confirm your email before signing in.", language),
          translateText("An account already exists with this email. Please sign in.", language),
          translateText("Password must be at least 6 characters.", language),
          translateText("Full name is required.", language),
          translateText("Account created! Check your email to confirm, then sign in.", language),
          translateText("Please wait...", language),
          translateText("Loading...", language),
          translateText("All rights reserved.", language),
          translateText("Your full name", language),
          translateText("you@company.com", language),
          translateText("••••••••", language),
        ]);

        setTranslations({
          backToSupport,
          supportPortal,
          welcomeBack,
          signInMessage,
          createAccount,
          signUpMessage,
          fullName,
          email,
          password,
          passwordMin,
          signIn,
          createAccountBtn,
          dontHaveAccount,
          alreadyHaveAccount,
          signUp,
          signInLink,
          invalidCredentials,
          emailNotConfirmed,
          userAlreadyRegistered,
          passwordTooShort,
          fullNameRequired,
          accountCreated,
          pleaseWait,
          loading,
          allRightsReserved,
          fullNamePlaceholder,
          emailPlaceholder,
          passwordPlaceholder,
        });
      } catch (error) {
        console.error("Translation error:", error);
      } finally {
        setIsTranslating(false);
      }
    };

    translateAll();
  }, [language]);

  // ─── Helper ──────────────────────────────────────────────────────────────

  const displayText = (translated: string, original: string, isTranslating: boolean): string => {
    if (language === "fr") {
      if (isTranslating) return "...";
      return translated || original;
    }
    return original;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");
    setLoading(true);

    try {
      if (mode === "login") {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;

        const params = new URLSearchParams(window.location.search);
        const redirectTo = params.get("redirectedFrom") || "/support";
        router.push(redirectTo);
        router.refresh();
      } else {
        if (!fullName.trim()) {
          throw new Error(translations.fullNameRequired);
        }

        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: fullName,
            },
          },
        });
        if (error) throw error;

        setSuccessMsg(translations.accountCreated);
        setMode("login");
        setEmail("");
        setPassword("");
        setFullName("");
      }
    } catch (err: any) {
      const msg = err.message || "Une erreur est survenue.";
      if (msg.includes("Invalid login credentials")) {
        setError(translations.invalidCredentials);
      } else if (msg.includes("Email not confirmed")) {
        setError(translations.emailNotConfirmed);
      } else if (msg.includes("User already registered")) {
        setError(translations.userAlreadyRegistered);
      } else if (msg.includes("Password should be at least")) {
        setError(translations.passwordTooShort);
      } else {
        setError(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleModeToggle = (newMode: "login" | "signup") => {
    setMode(newMode);
    setError("");
    setSuccessMsg("");
  };

  if (isTranslating) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] gap-3">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <span className="text-sm text-muted-foreground">
          {language === "fr" ? "Traduction en cours..." : "Translating..."}
        </span>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="fixed inset-0 bg-background" />
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-primary/8 rounded-full blur-[120px]" />

      <div className="relative w-full max-w-md">
        <Link
          href="/support"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors mb-8"
        >
          <ArrowLeft className="h-4 w-4" />
          {translations.backToSupport}
        </Link>

        <div className="rounded-2xl border border-border bg-card p-8 shadow-2xl shadow-black/20">
          <div className="flex items-center gap-2.5 mb-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 border border-primary/20">
              <HelpCircle className="h-5 w-5 text-primary" />
            </div>
            <div>
              <span className="text-base font-bold text-foreground">mydgx.ma</span>
              <p className="text-xs text-muted-foreground">{translations.supportPortal}</p>
            </div>
          </div>

          <h1 className="text-xl font-bold text-foreground mb-1">
            {mode === "login" ? translations.welcomeBack : translations.createAccount}
          </h1>
          <p className="text-sm text-muted-foreground mb-6">
            {mode === "login" ? translations.signInMessage : translations.signUpMessage}
          </p>

          {language === "fr" && (
            <p className="text-xs text-muted-foreground mb-4">🇫🇷 Traduction automatique</p>
          )}

          {successMsg && (
            <div className="mb-4 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-400">
              {successMsg}
            </div>
          )}

          {error && (
            <div className="mb-4 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "signup" && (
              <div>
                <label htmlFor="full-name" className="block text-sm font-medium text-foreground mb-1.5">
                  {translations.fullName}
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <input
                    id="full-name"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder={translations.fullNamePlaceholder}
                    className="w-full h-11 rounded-lg border border-border bg-background pl-10 pr-4 text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50"
                    required
                  />
                </div>
              </div>
            )}

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-foreground mb-1.5">
                {translations.email}
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={translations.emailPlaceholder}
                  className="w-full h-11 rounded-lg border border-border bg-background pl-10 pr-4 text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50"
                  required
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-foreground mb-1.5">
                {translations.password}
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={translations.passwordPlaceholder}
                  className="w-full h-11 rounded-lg border border-border bg-background pl-10 pr-10 text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50"
                  required
                  minLength={6}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
              {mode === "signup" && (
                <p className="mt-1 text-xs text-muted-foreground">{translations.passwordMin}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-11 rounded-lg bg-primary text-sm font-medium text-primary-foreground transition-all hover:bg-primary/90 hover:shadow-lg hover:shadow-primary/25 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading
                ? translations.pleaseWait
                : mode === "login"
                  ? translations.signIn
                  : translations.createAccountBtn}
            </button>
          </form>

          <div className="mt-6 text-center text-sm text-muted-foreground">
            {mode === "login" ? (
              <>
                {translations.dontHaveAccount}{" "}
                <button
                  onClick={() => handleModeToggle("signup")}
                  className="text-primary hover:text-primary/80 font-medium"
                >
                  {translations.signUp}
                </button>
              </>
            ) : (
              <>
                {translations.alreadyHaveAccount}{" "}
                <button
                  onClick={() => handleModeToggle("login")}
                  className="text-primary hover:text-primary/80 font-medium"
                >
                  {translations.signInLink}
                </button>
              </>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="mt-6 text-center">
          <p className="text-xs text-muted-foreground">
            {new Date().getFullYear()} mydgx.ma. {translations.allRightsReserved}
          </p>
        </div>
      </div>
    </div>
  );
}