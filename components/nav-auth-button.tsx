"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { LogIn, LogOut, User } from "lucide-react";
import { useLanguage } from "@/lib/useLanguage";

export default function NavAuthButton() {
  const supabase = createClient();
  const router = useRouter();
  const { language } = useLanguage();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);

  // ─── États pour les traductions ─────────────────────────────────────────

  const [signInText, setSignInText] = useState("Sign In");
  const [signOutText, setSignOutText] = useState("Sign Out");
  const [isTranslating, setIsTranslating] = useState(false);

  // ─── Fonction de traduction ─────────────────────────────────────────────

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

  // ─── Traduire quand la langue change ────────────────────────────────────

  useEffect(() => {
    const translateAuth = async () => {
      if (language === "en") {
        setSignInText("Sign In");
        setSignOutText("Sign Out");
        setIsTranslating(false);
        return;
      }

      setIsTranslating(true);
      try {
        const [signIn, signOut] = await Promise.all([
          translateText("Sign In", language),
          translateText("Sign Out", language),
        ]);
        setSignInText(signIn);
        setSignOutText(signOut);
      } catch (error) {
        console.error("Translation error:", error);
      } finally {
        setIsTranslating(false);
      }
    };

    translateAuth();
  }, [language]);

  // ─── Charger la session au montage ──────────────────────────────────────

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      setUser(user);
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUser(session?.user ?? null);
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  const handleLogout = async () => {
    setLoggingOut(true);
    await supabase.auth.signOut();
    router.push("/support");
    router.refresh();
    setLoggingOut(false);
  };

  // ─── Helper pour afficher le texte traduit ──────────────────────────────

  const displayText = (translated: string, original: string, isTranslating: boolean): string => {
    if (language === "fr") {
      if (isTranslating) return "...";
      return translated || original;
    }
    return original;
  };

  if (loading) {
    return (
      <div className="h-9 w-24 rounded-lg bg-secondary/50 animate-pulse" />
    );
  }

  if (user) {
    const initials = (user.user_metadata?.full_name || user.email || "?")
      .split(" ")
      .map((n: string) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);

    return (
      <div className="flex items-center gap-2">
        <Link
          href="/support/tickets"
          className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/20 border border-primary/30 text-xs font-bold text-primary hover:bg-primary/30 transition-colors"
          title={user.user_metadata?.full_name || user.email}
        >
          {initials}
        </Link>

        <button
          onClick={handleLogout}
          disabled={loggingOut}
          className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-2 text-sm font-medium text-muted-foreground transition-all hover:text-foreground hover:bg-secondary disabled:opacity-50"
        >
          <LogOut className="h-4 w-4" />
          {loggingOut ? "..." : displayText(signOutText, "Sign Out", isTranslating)}
        </button>
      </div>
    );
  }

  return (
    <Link
      href="/login"
      className="inline-flex items-center gap-1.5 rounded-lg border border-primary/30 bg-primary/10 px-4 py-2 text-sm font-medium text-primary transition-all hover:bg-primary hover:text-primary-foreground hover:shadow-lg hover:shadow-primary/25"
    >
      <LogIn className="h-4 w-4" />
      {displayText(signInText, "Sign In", isTranslating)}
    </Link>
  );
}