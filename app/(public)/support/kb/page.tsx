"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { ChevronRight, Search, BookOpen, Clock, Tag } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Article = {
  id: string;
  title: string;
  slug: string;
  created_at: string;
  tags: string[];
  categories: {
    name: string;
    slug: string;
  } | null;
};

type Category = {
  id: string;
  name: string;
  slug: string;
  description: string;
  articles: Article[];
};

export default function KBPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  
  const supabase = createClient();

  useEffect(() => {
    async function loadKB() {
      // 1. Fetch categories
      const { data: catData, error: catError } = await supabase
        .from("kb_categories")
        .select("*")
        .order("sort_order", { ascending: true });

      if (catError) {
        console.error("Error fetching KB categories:", catError);
        setLoading(false);
        return;
      }

      // 2. Fetch published articles with their categories
      const { data: artData, error: artError } = await supabase
        .from("kb_articles")
        .select("id, title, slug, created_at, tags, category_id, categories:category_id(name, slug)")
        .eq("published", true)
        .order("created_at", { ascending: false });

      if (artError) {
        console.error("Error fetching KB articles:", artError);
        setLoading(false);
        return;
      }

      // 3. Group articles by category
      const grouped: Category[] = (catData || []).map((cat) => {
        const catArticles = (artData || [])
          .filter((art) => art.category_id === cat.id)
          .map((art) => ({
            id: art.id,
            title: art.title,
            slug: art.slug,
            created_at: art.created_at,
            tags: art.tags || [],
            categories: art.categories as any
          }));

        return {
          id: cat.id,
          name: cat.name,
          slug: cat.slug,
          description: cat.description || "",
          articles: catArticles
        };
      });

      setCategories(grouped);
      setLoading(false);
    }

    loadKB();
  }, []);

  // Filter categories and articles based on search query
  const filteredCategories = categories
    .map((cat) => {
      const filteredArticles = cat.articles.filter(
        (art) =>
          art.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          art.tags.some((tag) => tag.toLowerCase().includes(searchQuery.toLowerCase()))
      );

      return {
        ...cat,
        articles: filteredArticles
      };
    })
    .filter((cat) => cat.articles.length > 0 || cat.name.toLowerCase().includes(searchQuery.toLowerCase()));

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        <p className="text-muted-foreground text-center">Loading Knowledge Base...</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      {/* Header Section */}
      <div className="text-center max-w-2xl mx-auto mb-12">
        <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
          Knowledge Base
        </h1>
        <p className="mt-4 text-lg text-muted-foreground">
          Find tutorials, guides, and answers to support your GPU cloud infrastructure.
        </p>

        {/* Search Input */}
        <div className="mt-8 relative max-w-md mx-auto">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search for articles, SSH, CUDA, Docker..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-11 rounded-lg border border-border bg-card pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition-all shadow-sm"
          />
        </div>
      </div>

      {/* Grid of Categories */}
      {filteredCategories.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          No articles or categories found matching &quot;{searchQuery}&quot;
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {filteredCategories.map((category) => (
            <div
              key={category.id}
              className="rounded-xl border border-border bg-card p-6 shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="flex items-center gap-2.5 mb-3">
                <div className="p-2 rounded-lg bg-primary/10 text-primary">
                  <BookOpen className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-foreground">
                    {category.name}
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    {category.articles.length} article{category.articles.length !== 1 ? "s" : ""}
                  </p>
                </div>
              </div>

              {category.description && (
                <p className="text-sm text-muted-foreground mb-4">
                  {category.description}
                </p>
              )}

              {/* List of articles */}
              <ul className="space-y-3 pt-3 border-t border-border">
                {category.articles.slice(0, 5).map((article) => (
                  <li key={article.id}>
                    <Link
                      href={`/support/kb/${article.slug}`}
                      className="group flex items-start justify-between gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
                    >
                      <div className="flex flex-col min-w-0">
                        <span className="font-medium group-hover:text-primary transition-colors line-clamp-1">
                          {article.title}
                        </span>
                        <span className="flex items-center gap-3 text-[10px] text-muted-foreground mt-1">
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {new Date(article.created_at).toLocaleDateString()}
                          </span>
                          {article.tags && article.tags.length > 0 && (
                            <span className="flex items-center gap-1">
                              <Tag className="h-3 w-3" />
                              {article.tags.slice(0, 2).join(", ")}
                            </span>
                          )}
                        </span>
                      </div>
                      <ChevronRight className="h-4 w-4 shrink-0 mt-0.5 text-muted-foreground/40 group-hover:text-primary group-hover:translate-x-0.5 transition-all" />
                    </Link>
                  </li>
                ))}
              </ul>

              {category.articles.length > 5 && (
                <div className="mt-4 pt-3 border-t border-border text-center">
                  <span className="text-xs text-primary hover:underline cursor-pointer">
                    View all {category.articles.length} articles
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
