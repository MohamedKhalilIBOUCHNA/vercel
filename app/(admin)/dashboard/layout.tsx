import Link from "next/link";
import {
  Ticket,
  BookOpen,
  MessageCircleQuestion,
  BarChart3,
  Settings,
  LogOut,
  HelpCircle,
  Bell,
  Search,
  Menu,
} from "lucide-react";

const sidebarLinks = [
  { href: "/dashboard/tickets", label: "Tickets", icon: Ticket },
  { href: "/dashboard/kb", label: "Knowledge Base", icon: BookOpen },
  { href: "/dashboard/faq", label: "FAQ Manager", icon: MessageCircleQuestion },
  { href: "/dashboard/stats", label: "Analytics", icon: BarChart3 },
];

export default function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen bg-background">
      {/* Sidebar */}
      <aside className="hidden w-64 flex-col border-r border-border bg-card md:flex">
        <div className="flex h-16 items-center border-b border-border px-6">
          <Link href="/dashboard" className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 border border-primary/20">
              <HelpCircle className="h-4 w-4 text-primary" />
            </div>
            <div>
              <span className="text-sm font-bold tracking-tight text-foreground">
                mydgx.ma
              </span>
              <span className="block text-[10px] font-medium uppercase tracking-widest text-muted-foreground">
                Admin Panel
              </span>
            </div>
          </Link>
        </div>

        <div className="flex-1 overflow-y-auto py-6">
          <nav className="space-y-1 px-3">
            {sidebarLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-all hover:bg-secondary hover:text-foreground active:scale-[0.98]"
              >
                <link.icon className="h-4 w-4 shrink-0" />
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="border-t border-border p-4">
          <button className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-all hover:bg-secondary hover:text-foreground active:scale-[0.98]">
            <Settings className="h-4 w-4 shrink-0" />
            Settings
          </button>
          <button className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-red-400 transition-all hover:bg-red-500/10 active:scale-[0.98]">
            <LogOut className="h-4 w-4 shrink-0" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Top Header */}
        <header className="flex h-16 items-center justify-between border-b border-border bg-card/50 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <button className="md:hidden text-muted-foreground hover:text-foreground transition-colors">
              <Menu className="h-5 w-5" />
            </button>
            <form className="hidden sm:block relative w-64">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search..."
                className="w-full h-9 rounded-md border border-border bg-background pl-9 pr-4 text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-1 focus:ring-primary/50 focus:border-primary/50"
              />
            </form>
          </div>

          <div className="flex items-center gap-4">
            <button className="relative text-muted-foreground hover:text-foreground transition-colors">
              <Bell className="h-5 w-5" />
              <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-red-500 text-[8px] font-bold text-white border border-card">
                3
              </span>
            </button>
            <div className="h-8 w-8 rounded-full bg-secondary border border-border overflow-hidden">
              {/* Avatar placeholder */}
              <div className="h-full w-full flex items-center justify-center bg-primary/10 text-primary text-xs font-bold">
                AD
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
