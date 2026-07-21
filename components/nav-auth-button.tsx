"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { LogIn, LogOut, User } from "lucide-react";

export default function NavAuthButton() {
  const supabase = createClient();
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);

  // Charger la session au montage
  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      setUser(user);
      setLoading(false);
    });

    // Écouter les changements de session (login/logout)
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

  if (loading) {
    // Skeleton placeholder pendant le chargement
    return (
      <div className="h-9 w-24 rounded-lg bg-secondary/50 animate-pulse" />
    );
  }

  if (user) {
    // Utilisateur connecté → afficher avatar + Sign Out
    const initials = (user.user_metadata?.full_name || user.email || "?")
      .split(" ")
      .map((n: string) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);

    return (
      <div className="flex items-center gap-2">
        {/* Avatar avec initiales */}
        <Link
          href="/support/tickets"
          className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/20 border border-primary/30 text-xs font-bold text-primary hover:bg-primary/30 transition-colors"
          title={user.user_metadata?.full_name || user.email}
        >
          {initials}
        </Link>

        {/* Bouton Sign Out */}
        <button
          onClick={handleLogout}
          disabled={loggingOut}
          className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-2 text-sm font-medium text-muted-foreground transition-all hover:text-foreground hover:bg-secondary disabled:opacity-50"
        >
          <LogOut className="h-4 w-4" />
          {loggingOut ? "..." : "Sign Out"}
        </button>
      </div>
    );
  }

  // Utilisateur non connecté → bouton Sign In
  return (
    <Link
      href="/login"
      className="inline-flex items-center gap-1.5 rounded-lg border border-primary/30 bg-primary/10 px-4 py-2 text-sm font-medium text-primary transition-all hover:bg-primary hover:text-primary-foreground hover:shadow-lg hover:shadow-primary/25"
    >
      <LogIn className="h-4 w-4" />
      Sign In
    </Link>
  );
}
