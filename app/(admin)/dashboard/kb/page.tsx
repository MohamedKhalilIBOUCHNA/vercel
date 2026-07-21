"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Search,
  Plus,
  Eye,
  Trash2,
  BookOpen,
  Folder,
  ChevronDown,
  ChevronRight,
  Loader2,
  FileText,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

// ─── Types ───────────────────────────────────────────────────────────────────

interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  sort_order: number;
}

interface Article {
  id: string;
  title: string;
  slug: string;
  content: string;
  tags: string[];
  published: boolean;
  view_count: number;
  helpful_count: number;
  not_helpful_count: number;
  category_id: string | null;
  author_id: string | null;
  created_at: string;
  updated_at: string;
  category?: { name: string } | null;
  author?: { full_name: string | null } | null;
}

// ─── Component ───────────────────────────────────────────────────────────────

export default function AdminKBPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [userRole, setUserRole] = useState<string>("customer");
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(
    new Set()
  );

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    setLoading(true);
    const supabase = createClient();

    // Fetch user profile and role
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single();
      if (profile) setUserRole(profile.role);
    }

    // Fetch categories
    const { data: catData } = await supabase
      .from("kb_categories")
      .select("*")
      .order("sort_order", { ascending: true });
    if (catData) {
      setCategories(catData);
      // Expand all categories by default
      setExpandedCategories(new Set(catData.map((c: Category) => c.id)));
    }

    // Fetch articles with category and author joins
    const { data: artData } = await supabase
      .from("kb_articles")
      .select(
        `
        *,
        category:kb_categories(name),
        author:profiles(full_name)
      `
      )
      .order("updated_at", { ascending: false });
    if (artData) setArticles(artData as Article[]);

    setLoading(false);
  }

  async function handleDelete(articleId: string) {
    if (!confirm("Are you sure you want to delete this article?")) return;
    const supabase = createClient();
    await supabase.from("kb_articles").delete().eq("id", articleId);
    fetchData();
  }

  // Filter articles by category and search
  const filteredArticles = articles.filter((a) => {
    const matchesCategory =
      !selectedCategory || a.category_id === selectedCategory;
    const query = searchQuery.toLowerCase();
    const matchesSearch = !query || a.title.toLowerCase().includes(query);
    return matchesCategory && matchesSearch;
  });

  // Count articles per category
  function countArticles(categoryId: string): number {
    return articles.filter((a) => a.category_id === categoryId).length;
  }

  // Toggle category expand/collapse
  function toggleCategory(catId: string) {
    const next = new Set(expandedCategories);
    if (next.has(catId)) next.delete(catId);
    else next.add(catId);
    setExpandedCategories(next);
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-4rem)]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <span className="ml-3 text-muted-foreground">
          Loading knowledge base...
        </span>
      </div>
    );
  }

  return (
    <div className="flex h-[calc(100vh-4rem)] overflow-hidden -m-4 sm:-m-6 lg:-m-8">
      {/* ════════ Left sidebar: Categories tree (Freshdesk Manage style) ════════ */}
      <div className="w-[280px] border-r border-border bg-card shrink-0 flex-col overflow-hidden hidden md:flex">
        <div className="px-4 py-3 border-b border-border">
          <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Categories and Folders
          </h3>
        </div>
        <div className="flex-1 overflow-y-auto py-1">
          {/* All articles */}
          <button
            onClick={() => setSelectedCategory(null)}
            className={`w-full flex items-center gap-2.5 px-4 py-2.5 text-sm transition-colors ${
              !selectedCategory
                ? "bg-primary/10 text-primary font-medium"
                : "text-foreground hover:bg-secondary/50"
            }`}
          >
            <BookOpen className="h-4 w-4 shrink-0" />
            <span>All Articles</span>
            <span className="ml-auto text-xs tabular-nums text-muted-foreground">
              {articles.length}
            </span>
          </button>

          {/* Category tree */}
          {categories.map((cat) => {
            const isExpanded = expandedCategories.has(cat.id);
            const count = countArticles(cat.id);
            const isSelected = selectedCategory === cat.id;

            return (
              <div key={cat.id}>
                <button
                  onClick={() => {
                    setSelectedCategory(cat.id);
                    toggleCategory(cat.id);
                  }}
                  className={`w-full flex items-center gap-2 px-4 py-2.5 text-sm transition-colors border-l-[3px] ${
                    isSelected
                      ? "border-l-primary bg-primary/5 text-primary font-medium"
                      : "border-l-transparent text-foreground hover:bg-secondary/50"
                  }`}
                >
                  {isExpanded ? (
                    <ChevronDown className="h-3.5 w-3.5 shrink-0" />
                  ) : (
                    <ChevronRight className="h-3.5 w-3.5 shrink-0" />
                  )}
                  <Folder className="h-4 w-4 shrink-0" />
                  <span className="truncate">{cat.name}</span>
                  <ChevronDown className="h-3 w-3 ml-auto text-muted-foreground/50 shrink-0" />
                </button>
                {isExpanded && (
                  <div className="pl-12 py-1.5 text-xs text-muted-foreground border-l-[3px] border-l-transparent">
                    <span>
                      {count} Folder{count !== 1 ? "s" : ""} | {count} Article
                      {count !== 1 ? "s" : ""}
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* ════════ Right: Articles list with stats ════════ */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top bar: search + new article button */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-border bg-card shrink-0 gap-3">
          <div className="relative w-full max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search articles..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-9 rounded-lg border border-border bg-background pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50 transition-all"
            />
          </div>
          {["admin", "supervisor", "kb_editor"].includes(userRole) && (
            <Link
              href="/dashboard/kb/new"
              className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors shadow-sm shrink-0"
            >
              <Plus className="h-4 w-4" />
              New article
            </Link>
          )}
        </div>

        {/* Table header (Freshdesk style) */}
        <div className="flex items-center px-5 py-2.5 border-b border-border bg-secondary/30 text-[11px] font-bold uppercase tracking-wider text-muted-foreground shrink-0">
          <div className="flex-1 min-w-0">
            Folders | Article ({filteredArticles.length} of{" "}
            {filteredArticles.length})
          </div>
          <div className="w-20 text-center hidden sm:block">Views</div>
          <div className="w-20 text-center hidden sm:block">Helpful</div>
          <div className="w-24 text-center hidden lg:block">Not Helpful</div>
          <div className="w-16" />
        </div>

        {/* Articles list */}
        <div className="flex-1 overflow-y-auto">
          {filteredArticles.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
              <FileText className="h-14 w-14 mb-3 opacity-15" />
              <p className="text-lg font-medium">No articles found</p>
              <p className="text-sm mt-1">
                {articles.length === 0
                  ? "Create your first article to get started."
                  : "Try adjusting your search or category filter."}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {filteredArticles.map((article) => (
                <div
                  key={article.id}
                  className="flex items-center px-5 py-3.5 hover:bg-secondary/20 transition-colors group"
                >
                  {/* Article info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <FileText className="h-4 w-4 text-muted-foreground shrink-0" />
                      <Link
                        href={`/dashboard/kb/${article.id}`}
                        className="font-medium text-foreground group-hover:text-primary transition-colors truncate"
                      >
                        {article.title}
                      </Link>
                      {article.published ? (
                        <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 shrink-0">
                          Published
                        </span>
                      ) : (
                        <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-500 border border-amber-500/20 shrink-0">
                          Draft
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-muted-foreground mt-0.5 ml-6">
                      {article.author?.full_name
                        ? `Published by ${article.author.full_name}`
                        : "No author"}
                      {article.updated_at &&
                        `, ${new Date(article.updated_at).toLocaleDateString()}`}
                    </p>
                  </div>

                  {/* Stats columns */}
                  <div className="w-20 text-center text-sm text-muted-foreground tabular-nums hidden sm:block">
                    {article.view_count}
                  </div>
                  <div className="w-20 text-center text-sm text-muted-foreground tabular-nums hidden sm:block">
                    {article.helpful_count}
                  </div>
                  <div className="w-24 text-center text-sm text-muted-foreground tabular-nums hidden lg:block">
                    {article.not_helpful_count}
                  </div>

                  {/* Action buttons */}
                  <div className="w-16 flex items-center justify-end gap-1">
                    <Link
                      href={`/dashboard/kb/${article.id}`}
                      className="p-1.5 rounded text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"
                      title="View / Edit"
                    >
                      <Eye className="h-4 w-4" />
                    </Link>
                    {["admin", "supervisor", "kb_editor"].includes(userRole) && (
                      <button
                        onClick={() => handleDelete(article.id)}
                        className="p-1.5 rounded text-muted-foreground hover:text-red-400 hover:bg-red-500/10 transition-colors"
                        title="Delete"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
