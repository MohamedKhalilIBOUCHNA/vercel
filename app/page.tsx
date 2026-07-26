"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Mail, Lock, ArrowLeft, Loader2, Eye, EyeOff } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useLanguage } from "@/lib/useLanguage";

export default function LoginPage() {
  const router = useRouter();
  const { language } = useLanguage();
  const supabase = createClient();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [isRedirecting, setIsRedirecting] = useState(false);

  // ─── États pour les traductions ──────────────────────────────────────────

  const [translations, setTranslations] = useState({
    backToSupport: "Back to Support Center",
    supportPortal: "Support Portal",
    welcomeBack: "Welcome back",
    signInMessage: "Sign in to manage your support tickets.",
    email: "Email",
    password: "Password",
    signIn: "Sign In",
    signingIn: "Signing in...",
    dontHaveAccount: "Don't have an account?",
    signUp: "Sign up",
    invalidCredentials: "Invalid email or password",
    pleaseFillAllFields: "Please fill in all fields",
    allRightsReserved: "All rights reserved.",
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
          email: "Email",
          password: "Password",
          signIn: "Sign In",
          signingIn: "Signing in...",
          dontHaveAccount: "Don't have an account?",
          signUp: "Sign up",
          invalidCredentials: "Invalid email or password",
          pleaseFillAllFields: "Please fill in all fields",
          allRightsReserved: "All rights reserved.",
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
          email,
          password,
          signIn,
          signingIn,
          dontHaveAccount,
          signUp,
          invalidCredentials,
          pleaseFillAllFields,
          allRightsReserved,
        ] = await Promise.all([
          translateText("Back to Support Center", language),
          translateText("Support Portal", language),
          translateText("Welcome back", language),
          translateText("Sign in to manage your support tickets.", language),
          translateText("Email", language),
          translateText("Password", language),
          translateText("Sign In", language),
          translateText("Signing in...", language),
          translateText("Don't have an account?", language),
          translateText("Sign up", language),
          translateText("Invalid email or password", language),
          translateText("Please fill in all fields", language),
          translateText("All rights reserved.", language),
        ]);

        setTranslations({
          backToSupport,
          supportPortal,
          welcomeBack,
          signInMessage,
          email,
          password,
          signIn,
          signingIn,
          dontHaveAccount,
          signUp,
          invalidCredentials,
          pleaseFillAllFields,
          allRightsReserved,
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

  // Vérifier si l'utilisateur est déjà connecté
  useEffect(() => {
    const checkUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const redirectTo = new URLSearchParams(window.location.search).get("redirectedFrom") || "/support";
        router.push(redirectTo);
      }
    };
    checkUser();
  }, [supabase, router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!email || !password) {
      setError(displayText(translations.pleaseFillAllFields, "Please fill in all fields", isTranslating));
      return;
    }

    setLoading(true);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password: password,
      });

      if (error) {
        setError(displayText(translations.invalidCredentials, "Invalid email or password", isTranslating));
        setLoading(false);
        return;
      }

      if (data.user) {
        setIsRedirecting(true);
        const redirectTo = new URLSearchParams(window.location.search).get("redirectedFrom") || "/support";
        router.push(redirectTo);
        router.refresh();
      }
    } catch (err) {
      setError(displayText(translations.invalidCredentials, "Invalid email or password", isTranslating));
      setLoading(false);
    }
  };

  if (isRedirecting) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] gap-3">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <span className="text-sm text-muted-foreground">Redirection...</span>
      </div>
    );
  }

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
    <div className="min-h-screen flex items-center justify-center bg-background px-4 py-12">
      <div className="w-full max-w-md">
        {/* Back Link */}
        <Link
          href="/support"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6"
        >
          <ArrowLeft className="h-4 w-4" />
          {translations.backToSupport}
        </Link>

        {/* Logo */}
        <div className="mb-8">
          <div className="flex items-center gap-2.5 mb-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 border border-primary/20">
              <span className="text-lg font-bold text-primary">m</span>
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-bold tracking-tight text-foreground">mydgx.ma</span>
              <span className="text-[10px] font-medium uppercase tracking-widest text-muted-foreground">
                {translations.supportPortal}
              </span>
            </div>
          </div>
        </div>

        {/* Welcome */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-foreground">
            {translations.welcomeBack}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {translations.signInMessage}
          </p>
          {language === "fr" && (
            <p className="mt-1 text-xs text-muted-foreground">🇫🇷 Traduction automatique</p>
          )}
        </div>

        {/* Error */}
        {error && (
          <div className="mb-4 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400">
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleLogin} className="space-y-4">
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
                placeholder="essalhijihade@gmail.com"
                className="w-full h-11 rounded-lg border border-border bg-card pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition-all"
                disabled={loading}
                autoComplete="email"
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
                placeholder="••••••••"
                className="w-full h-11 rounded-lg border border-border bg-card pl-10 pr-10 text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition-all"
                disabled={loading}
                autoComplete="current-password"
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
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full h-11 rounded-lg bg-primary text-sm font-medium text-primary-foreground transition-all hover:bg-primary/90 hover:shadow-lg hover:shadow-primary/25 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                {translations.signingIn}
              </span>
            ) : (
              translations.signIn
            )}
          </button>
        </form>

        {/* Sign up link */}
        <p className="mt-6 text-center text-sm text-muted-foreground">
          {translations.dontHaveAccount}{" "}
          <Link
            href="/register"
            className="font-medium text-primary hover:underline transition-colors"
          >
            {translations.signUp}
          </Link>
        </p>

        {/* Footer */}
        <div className="mt-8 pt-6 border-t border-border text-center">
          <p className="text-xs text-muted-foreground">
            {new Date().getFullYear()} mydgx.ma. {translations.allRightsReserved}
          </p>
        </div>
      </div>
    </div>
  );
}