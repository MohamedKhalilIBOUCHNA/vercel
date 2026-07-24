"use client";

import Link from "next/link";
import { useState, useEffect, useCallback, useRef } from "react";
import {
  Search,
  BookOpen,
  MessageCircleQuestion,
  Ticket,
  TrendingUp,
  ArrowRight,
  Cpu,
  CreditCard,
  GraduationCap,
  Rocket,
  ChevronRight,
  Sparkles,
  Loader2,
  X,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useLanguage } from "@/lib/useLanguage";

// ✅ Définir un type pour les clés de traduction
type TranslationKey = keyof typeof import("@/lib/useLanguage").translations.en;

const categories: {
  name: TranslationKey;
  slug: string;
  description: TranslationKey;
  icon: any;
  gradient: string;
  iconColor: string;
  borderColor: string;
}[] = [
    {
      name: "cat_getting_started",
      slug: "getting-started",
      description: "desc_getting_started",
      icon: Rocket,
      gradient: "from-emerald-500/20 to-emerald-500/5",
      iconColor: "text-emerald-400",
      borderColor: "border-emerald-500/20 hover:border-emerald-500/40",
    },
    {
      name: "cat_gpu",
      slug: "gpu-infrastructure",
      description: "desc_gpu",
      icon: Cpu,
      gradient: "from-blue-500/20 to-blue-500/5",
      iconColor: "text-blue-400",
      borderColor: "border-blue-500/20 hover:border-blue-500/40",
    },
    {
      name: "cat_billing",
      slug: "billing-account",
      description: "desc_billing",
      icon: CreditCard,
      gradient: "from-amber-500/20 to-amber-500/5",
      iconColor: "text-amber-400",
      borderColor: "border-amber-500/20 hover:border-amber-500/40",
    },
    {
      name: "cat_training",
      slug: "training-certifications",
      description: "desc_training",
      icon: GraduationCap,
      gradient: "from-purple-500/20 to-purple-500/5",
      iconColor: "text-purple-400",
      borderColor: "border-purple-500/20 hover:border-purple-500/40",
    },
  ];

// ─── Hook de recherche ──────────────────────────────────────────────────────

function useSearch() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<any[]>([]);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const performSearch = useCallback(async (searchQuery: string) => {
    if (!searchQuery || searchQuery.length < 2) {
      setResults([]);
      setSuggestions([]);
      setLoading(false);
      return;
    }

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    abortControllerRef.current = new AbortController();

    setLoading(true);

    try {
      const response = await fetch(
        `/api/kb/search?q=${encodeURIComponent(searchQuery)}`,
        { signal: abortControllerRef.current.signal }
      );

      if (!response.ok) throw new Error('Search failed');

      const data = await response.json();
      setResults(data.articles || []);
      setSuggestions(data.suggestions || []);
    } catch (err) {
      if (err instanceof Error && err.name !== 'AbortError') {
        console.error('Search error:', err);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => {
      performSearch(query);
    }, 300);
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      if (abortControllerRef.current) abortControllerRef.current.abort();
    };
  }, [query, performSearch]);

  return { query, setQuery, results, suggestions, loading, isOpen, setIsOpen };
}

// ─── Composant de recherche intelligente ───────────────────────────────────

function SmartSearchBar() {
  const { query, setQuery, results, suggestions, loading, isOpen, setIsOpen } = useSearch();
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const highlightText = (text: string, query: string) => {
    if (!query || !text) return text;
    const parts = text.split(new RegExp(`(${query})`, 'gi'));
    return parts.map((part, i) =>
      part.toLowerCase() === query.toLowerCase() ? (
        <mark key={i} className="bg-yellow-200/60 dark:bg-yellow-400/30 text-foreground px-0.5 rounded">
          {part}
        </mark>
      ) : (
        part
      )
    );
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div ref={containerRef} className="relative w-full max-w-2xl mx-auto">
      <div className="relative group">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground transition-colors group-focus-within:text-primary" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          placeholder="Rechercher des articles, guides et FAQ..."
          className="w-full h-12 rounded-xl border border-border bg-card pl-12 pr-10 text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition-all"
        />
        {query && (
          <button
            onClick={() => {
              setQuery('');
              setIsOpen(false);
              inputRef.current?.focus();
            }}
            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full hover:bg-secondary transition-colors"
          >
            <X className="h-4 w-4 text-muted-foreground" />
          </button>
        )}
      </div>

      {isOpen && query.length >= 2 && (
        <div className="absolute top-full mt-2 w-full bg-card border border-border rounded-xl shadow-2xl overflow-hidden z-50 max-h-[450px] overflow-y-auto">
          {loading ? (
            <div className="p-6 text-center">
              <Loader2 className="h-6 w-6 animate-spin mx-auto text-primary" />
              <p className="text-sm text-muted-foreground mt-2">Recherche en cours...</p>
            </div>
          ) : results.length === 0 ? (
            <div className="p-6 text-center">
              <Search className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
              <p className="text-sm text-muted-foreground">
                Aucun résultat pour "<span className="font-medium text-foreground">{query}</span>"
              </p>
              <p className="text-xs text-muted-foreground mt-1">Essayez avec d'autres mots-clés</p>
            </div>
          ) : (
            <div>
              {suggestions.length > 0 && (
                <div className="p-3 border-b border-border">
                  <p className="text-xs text-muted-foreground mb-2">Suggestions :</p>
                  <div className="flex flex-wrap gap-1.5">
                    {suggestions.map((suggestion) => (
                      <button
                        key={suggestion}
                        onClick={() => {
                          setQuery(suggestion);
                          inputRef.current?.focus();
                        }}
                        className="px-2.5 py-1 rounded-full bg-secondary/50 text-xs text-muted-foreground hover:bg-secondary transition-colors"
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="divide-y divide-border">
                {results.slice(0, 8).map((article) => (
                  <Link
                    key={article.id}
                    href={`/support/kb/${article.slug}`}
                    onClick={() => setIsOpen(false)}
                    className="block p-4 hover:bg-secondary/30 transition-colors group"
                  >
                    <h4 className="text-sm font-medium text-foreground group-hover:text-primary transition-colors">
                      {highlightText(article.title, query)}
                    </h4>
                    {article.content && (
                      <p className="text-xs text-muted-foreground mt-1 line-clamp-1">
                        {highlightText(article.content.slice(0, 120), query)}...
                      </p>
                    )}
                    <div className="flex items-center gap-2 mt-2 flex-wrap">
                      {article.tags?.slice(0, 2).map((tag: string) => (
                        <span key={tag} className="inline-flex rounded-full bg-secondary/50 px-2 py-0.5 text-[10px] text-muted-foreground">
                          #{tag}
                        </span>
                      ))}
                      {article.categories?.name && (
                        <span className="text-[10px] text-muted-foreground">• {article.categories.name}</span>
                      )}
                    </div>
                  </Link>
                ))}
              </div>

              {results.length > 8 && (
                <div className="p-3 border-t border-border text-center">
                  <Link
                    href={`/support/kb/search?q=${encodeURIComponent(query)}`}
                    onClick={() => setIsOpen(false)}
                    className="text-sm font-medium text-primary hover:underline"
                  >
                    Voir les {results.length} résultats
                  </Link>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ─── Page principale ────────────────────────────────────────────────────────

export default function SupportHomePage() {
  const { t } = useLanguage();
  const [popularArticles, setPopularArticles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadPopularArticles() {
      try {
        const supabase = createClient();
        const { data, error } = await supabase
          .from("kb_articles")
          .select(`
            title,
            slug,
            view_count,
            categories:category_id (
              name
            )
          `)
          .eq("published", true)
          .order("view_count", { ascending: false })
          .limit(5);

        if (error) {
          console.error("Error loading popular articles:", error);
          setPopularArticles([]);
        } else {
          setPopularArticles(data || []);
        }
      } catch (error) {
        console.error("Error:", error);
        setPopularArticles([]);
      } finally {
        setLoading(false);
      }
    }

    loadPopularArticles();
  }, []);

  return (
    <div className="relative">
      {/* Hero Section avec recherche intelligente */}
      <section className="relative overflow-hidden border-b border-border">
        <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-transparent" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-primary/10 rounded-full blur-[120px] opacity-30" />

        <div className="relative mx-auto max-w-7xl px-4 pt-16 pb-12 sm:px-6 sm:pt-24 sm:pb-16 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 mb-6">
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            <span className="text-xs font-medium text-primary">{t("ai_powered")}</span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-foreground leading-tight">
            {t("how")}
          </h1>
          <p className="mt-4 text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto">
            {t("search_placeholder")}
          </p>

          {/* 🔍 BARRE DE RECHERCHE INTELLIGENTE */}
          <div className="mt-8 max-w-2xl mx-auto">
            <SmartSearchBar />
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/support/tickets/new"
              className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-all hover:bg-primary/90 hover:shadow-lg hover:shadow-primary/25 active:scale-[0.98]"
            >
              <Ticket className="h-4 w-4" />
              {t("submit")}
            </Link>
            <Link
              href="/support/tickets"
              className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-5 py-2.5 text-sm font-medium text-foreground transition-all hover:bg-secondary hover:border-primary/20 active:scale-[0.98]"
            >
              <Search className="h-4 w-4" />
              {t("tickets")}
            </Link>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-foreground">{t("browse")}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{t("search_placeholder")}</p>
          </div>
          <Link
            href="/support/kb"
            className="hidden sm:inline-flex items-center gap-1 text-sm font-medium text-primary hover:text-primary/80 transition-colors"
          >
            {t("view_all")}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {categories.map((cat) => (
            <Link
              key={cat.slug}
              href={`/support/kb?category=${cat.slug}`}
              className={`group relative rounded-xl border ${cat.borderColor} bg-card p-6 transition-all hover:shadow-lg hover:shadow-primary/5 hover:-translate-y-0.5`}
            >
              <div className={`absolute inset-0 rounded-xl bg-gradient-to-br ${cat.gradient} opacity-0 group-hover:opacity-100 transition-opacity`} />
              <div className="relative">
                <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-lg bg-secondary">
                  <cat.icon className={`h-6 w-6 ${cat.iconColor}`} />
                </div>
                <h3 className="text-base font-semibold text-foreground group-hover:text-foreground">
                  {t(cat.name)}
                </h3>
                <p className="mt-1 text-sm text-muted-foreground line-clamp-2">{t(cat.description)}</p>
                <div className="mt-3 flex items-center gap-1 text-xs font-medium text-primary opacity-0 group-hover:opacity-100 transition-opacity">
                  {t("view_all")}
                  <ChevronRight className="h-3.5 w-3.5" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Popular Articles */}
      <section className="border-t border-border bg-card/30">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <div className="flex items-center gap-2 mb-8">
            <TrendingUp className="h-5 w-5 text-primary" />
            <h2 className="text-xl sm:text-2xl font-bold text-foreground">{t("popular")}</h2>
          </div>

          <div className="grid gap-2">
            {loading ? (
              <p className="text-muted-foreground text-center py-8">{t("loading_tickets")}</p>
            ) : popularArticles.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">No popular articles found.</p>
            ) : (
              popularArticles.map((article, index) => (
                <Link
                  key={article.slug}
                  href={`/support/kb/${article.slug}`}
                  className="group flex items-center justify-between gap-4 rounded-lg border border-transparent p-4 transition-all hover:bg-secondary/50 hover:border-border"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-sm font-bold text-primary">
                      {index + 1}
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-sm font-medium text-foreground group-hover:text-primary transition-colors truncate">
                        {article.title}
                      </h3>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {article.categories?.name || "Uncategorized"} · {article.view_count || 0} views
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground group-hover:text-primary transition-colors" />
                </Link>
              ))
            )}
          </div>
        </div>
      </section>
    </div>
  );
}