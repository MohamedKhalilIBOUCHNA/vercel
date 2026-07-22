"use client";

import Link from "next/link";
import { BookOpen, MessageCircleQuestion, Ticket, HelpCircle, Globe } from "lucide-react";
import { useLanguage } from "@/lib/useLanguage";
import NavAuthButton from "@/components/nav-auth-button";
import AIChatWidget from "@/components/ai-chat-widget";

const navLinks = [
  { href: "/support", label: "home", icon: HelpCircle },
  { href: "/support/kb", label: "kb", icon: BookOpen },
  { href: "/support/faq", label: "faq", icon: MessageCircleQuestion },
  { href: "/support/tickets", label: "tickets", icon: Ticket },
];

export default function PublicSupportLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { language, toggleLanguage, t } = useLanguage();

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-border bg-card/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Logo */}
          <Link href="/support" className="flex items-center gap-2.5 group shrink-0">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 border border-primary/20 group-hover:bg-primary/20 transition-colors p-1 overflow-hidden">
              <img src="/icon.png" alt="mydgx.ma logo" className="h-full w-full object-contain" />
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-bold tracking-tight text-foreground">mydgx.ma</span>
              <span className="text-[10px] font-medium uppercase tracking-widest text-muted-foreground">
                {t("support")}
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
                {t(link.label)}
              </Link>
            ))}
          </nav>

          {/* Right side */}
          <div className="flex items-center gap-2">
            <button
              onClick={toggleLanguage}
              className="flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-sm font-medium text-muted-foreground transition-all hover:bg-secondary hover:border-primary/20"
            >
              <Globe className="h-4 w-4" />
              <span className="uppercase text-xs font-bold">
                {language === "en" ? "EN" : "FR"}
              </span>
            </button>

            <Link
              href="/support/tickets/new"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-all hover:bg-primary/90 hover:shadow-lg hover:shadow-primary/25"
            >
              <Ticket className="h-4 w-4" />
              {t("submit")}
            </Link>

            <NavAuthButton />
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
              {t(link.label)}
            </Link>
          ))}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        {children}
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-card/50 mt-auto">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
            <p className="text-sm text-muted-foreground" suppressHydrationWarning>
              {t("footer")}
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
    </div>
  );
}