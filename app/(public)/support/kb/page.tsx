import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import {
  Search,
  BookOpen,
  Eye,
  ChevronRight,
  ArrowLeft,
  Folder,
} from "lucide-react";

type Category = {
  id: string;
  name: string;
  slug: string;
  description: string;
  sort_order: number;
};

type Article = {
  id: string;
  title: string;
  slug: string;
  category_id: string;
  content: string;
  view_count: number;
  helpful_count: number;
  published: boolean;
  categories: Category | null;
};

export default async function KBPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; category?: string }>;
}) {
  const params = await searchParams;
  const searchQuery = params.search || "";
  const categoryFilter = params.category || "";

  const supabase = await createClient();

  // Récupérer les catégories
  const { data: categories } = await supabase
    .from("kb_categories")
    .select("*")
    .order("sort_order", { ascending: true });

  // Récupérer les articles publiés avec leur catégorie (Jointure s7i7a m3a RLS)
  let query = supabase
    .from("kb_articles")
    .select(`
      *,
      categories:kb_categories (
        id,
        name,
        slug
      )
    `)
    .eq("published", true);

  // Filtrer par catégorie
  if (categoryFilter) {
    const category = categories?.find((c) => c.slug === categoryFilter);
    if (category) {
      query = query.eq("category_id", category.id);
    }
  }

  // Filtrer par recherche (titre)
  if (searchQuery) {
    query = query.ilike("title", `%${searchQuery}%`);
  }

  const { data: articles, error } = await query.order("created_at", { ascending: false });

  if (error) {
    console.error("Error loading articles:", error);
  }

  // Calculer le nombre d'articles par catégorie
  const categoriesWithCount = categories?.map((cat) => ({
    ...cat,
    article_count: articles?.filter((a: any) => a.category_id === cat.id).length || 0,
  }));

  const activeCategory = categoriesWithCount?.find((c) => c.slug === categoryFilter);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-sm text-muted-foreground mb-6">
        <Link href="/support" className="hover:text-foreground transition-colors">
          Support
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="text-foreground font-medium">
          {activeCategory ? activeCategory.name : "Knowledge Base"}
        </span>
      </nav>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">
            {activeCategory ? activeCategory.name : "Knowledge Base"}
          </h1>
          <p className="mt-1 text-muted-foreground">
            {activeCategory
              ? `${articles?.length || 0} articles in this category`
              : `${articles?.length || 0} articles across ${categories?.length || 0} categories`}
          </p>
        </div>

        {/* Barre de recherche */}
        <form action="/support/kb" method="GET" className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            name="search"
            defaultValue={searchQuery}
            placeholder="Search articles..."
            className="w-full h-10 rounded-lg border border-border bg-card pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50"
          />
          {categoryFilter && (
            <input type="hidden" name="category" value={categoryFilter} />
          )}
        </form>
      </div>

      {/* Résultats de recherche */}
      {searchQuery && (
        <div className="mb-4 flex items-center gap-2">
          <p className="text-sm text-muted-foreground">
            {articles?.length || 0} result{articles?.length !== 1 ? "s" : ""} for{" "}
            <span className="font-medium text-foreground">&quot;{searchQuery}&quot;</span>
          </p>
          <Link
            href="/support/kb"
            className="text-xs text-primary hover:underline"
          >
            Clear search
          </Link>
        </div>
      )}

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar: Categories */}
        <aside className="lg:w-64 shrink-0">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">
            Categories
          </h3>
          <nav className="flex flex-row lg:flex-col gap-1 overflow-x-auto lg:overflow-visible pb-2 lg:pb-0">
            <Link
              href="/support/kb"
              className={`shrink-0 flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${!categoryFilter
                ? "bg-primary/10 text-primary border border-primary/20"
                : "text-muted-foreground hover:text-foreground hover:bg-secondary"
                }`}
            >
              <BookOpen className="h-4 w-4" />
              All Articles
            </Link>
            {categoriesWithCount?.map((cat) => (
              <Link
                key={cat.slug}
                href={`/support/kb?category=${cat.slug}`}
                className={`shrink-0 flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${categoryFilter === cat.slug
                  ? "bg-primary/10 text-primary border border-primary/20"
                  : "text-muted-foreground hover:text-foreground hover:bg-secondary"
                  }`}
              >
                <span className="flex items-center gap-2">
                  <Folder className="h-4 w-4" />
                  {cat.name}
                </span>
                <span className="text-xs opacity-60">{cat.article_count}</span>
              </Link>
            ))}
          </nav>
        </aside>

        {/* Articles List */}
        <div className="flex-1 min-w-0">
          {!articles || articles.length === 0 ? (
            <div className="rounded-xl border border-border bg-card p-12 text-center">
              <BookOpen className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-foreground mb-2">
                {searchQuery ? "No articles found" : "No articles available"}
              </h3>
              <p className="text-sm text-muted-foreground mb-4">
                {searchQuery
                  ? `No results for "${searchQuery}". Try a different search term.`
                  : "Check back later for new guides and documentation."}
              </p>
              {searchQuery && (
                <Link
                  href="/support/kb"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:text-primary/80"
                >
                  <ArrowLeft className="h-4 w-4" />
                  View all articles
                </Link>
              )}
            </div>
          ) : (
            <div className="grid gap-3">
              {articles.map((article: any) => (
                <Link
                  key={article.slug}
                  href={`/support/kb/${article.slug}`}
                  className="group rounded-xl border border-border bg-card p-5 transition-all hover:border-primary/20 hover:shadow-lg hover:shadow-primary/5 hover:-translate-y-px"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <h3 className="text-base font-semibold text-foreground group-hover:text-primary transition-colors">
                        {article.title}
                      </h3>
                      <p className="mt-1.5 text-sm text-muted-foreground line-clamp-2">
                        {article.content?.slice(0, 150)}...
                      </p>
                      <div className="mt-3 flex items-center gap-3 text-xs text-muted-foreground">
                        <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2 py-0.5 font-medium">
                          {article.categories?.name}
                        </span>
                        <span className="flex items-center gap-1">
                          <Eye className="h-3 w-3" />
                          {article.view_count || 0} views
                        </span>
                      </div>
                    </div>
                    <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground/40 group-hover:text-primary transition-colors mt-1" />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}