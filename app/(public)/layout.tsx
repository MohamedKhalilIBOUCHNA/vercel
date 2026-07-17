import Link from "next/link";
import { Search, BookOpen, MessageCircleQuestion, Ticket, BarChart3, HelpCircle } from "lucide-react";
import AIChatWidget from "@/components/ai-chat-widget";
import { createClient } from "@/lib/supabase/server";

const navLinks = [
  { href: "/support", label: "Home", icon: HelpCircle },
  { href: "/support/kb", label: "Knowledge Base", icon: BookOpen },
  { href: "/support/faq", label: "FAQ", icon: MessageCircleQuestion },
  { href: "/support/tickets", label: "My Tickets", icon: Ticket },
];

export default async function PublicSupportLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  let user = null;
  const isSupabaseConfigured = process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (isSupabaseConfigured) {
    try {
      const supabase = await createClient();
      const { data: { user: supabaseUser } } = await supabase.auth.getUser();
      user = supabaseUser;
    } catch (err) {
      console.error("Failed to check user session:", err);
    }
  }

  return (
    <>
      {/* Navigation Header */}
      <header className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Logo */}
          <Link href="/support" className="flex items-center gap-2.5 group">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 border border-primary/20 group-hover:bg-primary/20 transition-colors">
              <HelpCircle className="h-5 w-5 text-primary" />
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-bold tracking-tight text-foreground">
                mydgx.ma
              </span>
              <span className="text-[10px] font-medium uppercase tracking-widest text-muted-foreground">
                Support Center
              </span>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground hover:bg-secondary"
              >
                <link.icon className="h-4 w-4" />
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Right side */}
          <div className="flex items-center gap-2">
            {user ? (
              <form action="/api/auth/signout" method="POST" className="inline-flex">
                <button
                  type="submit"
                  className="rounded-lg border border-border bg-card px-4 py-2 text-sm font-medium text-foreground transition-all hover:bg-secondary hover:text-foreground active:scale-[0.98]"
                >
                  Sign Out
                </button>
              </form>
            ) : (
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-4 py-2 text-sm font-medium text-foreground transition-all hover:bg-secondary hover:text-foreground active:scale-[0.98]"
              >
                Sign In
              </Link>
            )}
            <Link
              href="/support/tickets/new"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-all hover:bg-primary/90 hover:shadow-lg hover:shadow-primary/25"
            >
              <Ticket className="h-4 w-4" />
              Submit Ticket
            </Link>
          </div>
        </div>

        {/* Mobile Nav */}
        <div className="flex md:hidden items-center gap-1 overflow-x-auto px-4 pb-2 scrollbar-hide">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="flex shrink-0 items-center gap-1 rounded-full px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground hover:bg-secondary"
            >
              <link.icon className="h-3.5 w-3.5" />
              {link.label}
            </Link>
          ))}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Footer */}
      <footer className="border-t border-border bg-card/50">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
            <p className="text-sm text-muted-foreground" suppressHydrationWarning>
              © {new Date().getFullYear()} Rkicy Technology — mydgx.ma
            </p>
            <div className="flex items-center gap-4">
              <Link
                href="https://mydgx.ma"
                className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                target="_blank"
              >
                mydgx.ma
              </Link>
              <Link
                href="mailto:mydgx@microintegrale.com"
                className="text-sm text-primary hover:text-primary/80 transition-colors"
              >
                mydgx@microintegrale.com
              </Link>
            </div>
          </div>
        </div>
      </footer>
      <AIChatWidget />
    </>
  );
}
