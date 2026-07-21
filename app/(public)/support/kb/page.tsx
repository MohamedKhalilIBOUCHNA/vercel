"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { ChevronRight, Search, BookOpen, Clock, Tag, ArrowLeft } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useLanguage } from "@/lib/useLanguage";
import { useTranslatedContent } from "@/hooks/useTranslatedContent";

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

// Composant pour un article avec traduction dynamique
function ArticleItem({ article }: { article: Article }) {
  const { language } = useLanguage();
  const { translatedText: translatedTitle, isTranslating: translatingTitle } = useTranslatedContent(article.title);
  const { translatedText: translatedCategory, isTranslating: translatingCategory } = useTranslatedContent(
    article.categories?.name || ""
  );

  const displayTitle = language === "fr" && translatedTitle ? translatedTitle : article.title;
  const displayCategory = language === "fr" && translatedCategory ? translatedCategory : article.categories?.name;

  return (
    <Link
      href={`/support/kb/${article.slug}`}
      className="group flex items-start justify-between gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
    >
      <div className="flex flex-col min-w-0">
        <span className="font-medium group-hover:text-primary transition-colors line-clamp-1">
          {translatingTitle && language === "fr" ? "Traduction..." : displayTitle}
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
          {displayCategory && (
            <span className="flex items-center gap-1 rounded-full bg-secondary px-2 py-0.5">
              {translatingCategory && language === "fr" ? "..." : displayCategory}
            </span>
          )}
        </span>
      </div>
      <ChevronRight className="h-4 w-4 shrink-0 mt-0.5 text-muted-foreground/40 group-hover:text-primary group-hover:translate-x-0.5 transition-all" />
    </Link>
  );
}

// Composant pour une catégorie avec carte interactive & vue d'ensemble
function CategoryCard({ category, onViewAll }: { category: Category; onViewAll: (category: Category) => void }) {
  const { t, language } = useLanguage();
  const { translatedText: translatedName, isTranslating: translatingName } = useTranslatedContent(category.name);
  const { translatedText: translatedDesc, isTranslating: translatingDesc } = useTranslatedContent(category.description);

  const displayName = language === "fr" && translatedName ? translatedName : category.name;
  const displayDesc = language === "fr" && translatedDesc ? translatedDesc : category.description;

  return (
    <div className="rounded-xl border border-border bg-card p-6 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-center gap-2.5 mb-3">
        <div className="p-2 rounded-lg bg-primary/10 text-primary">
          <BookOpen className="h-5 w-5" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-foreground">
            {translatingName && language === "fr" ? "Traduction..." : displayName}
          </h2>
          <p className="text-xs text-muted-foreground">
            {category.articles.length} {t("articles") || "articles"}
          </p>
        </div>
      </div>

      {category.description && (
        <p className="text-sm text-muted-foreground mb-4">
          {translatingDesc && language === "fr" ? "Traduction..." : displayDesc}
        </p>
      )}

      <ul className="space-y-3 pt-3 border-t border-border">
        {category.articles.slice(0, 5).map((article) => (
          <li key={article.id}>
            <ArticleItem article={article} />
          </li>
        ))}
      </ul>

      {category.articles.length > 5 && (
        <div className="mt-4 pt-3 border-t border-border text-center">
          <button
            onClick={() => onViewAll(category)}
            className="inline-flex items-center gap-1 text-xs text-primary hover:underline transition-colors"
          >
            {t("view_all") || "Voir tous les"} {category.articles.length} {t("articles") || "articles"}
            <ChevronRight className="h-3 w-3" />
          </button>
        </div>
      )}
    </div>
  );
}

export default function KBPage() {
  const { t, language } = useLanguage();
  const searchParams = useSearchParams();
  const categoryParam = searchParams.get("category") || "";
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [viewAllMode, setViewAllMode] = useState(false);

  const supabase = createClient();

  useEffect(() => {
    async function loadKB() {
      // 1. Récupération des catégories
      const { data: catData, error: catError } = await supabase
        .from("kb_categories")
        .select("*")
        .order("sort_order", { ascending: true });

      if (catError) {
        console.error("Error fetching KB categories:", catError);
        setLoading(false);
        return;
      }

      // 2. Récupération des articles publiés
      let query = supabase
        .from("kb_articles")
        .select("id, title, slug, created_at, tags, category_id, categories:category_id(name, slug)")
        .eq("published", true);

      if (categoryParam) {
        const category = catData?.find((c) => c.slug === categoryParam);
        if (category) {
          query = query.eq("category_id", category.id);
        }
      }

      const { data: artData, error: artError } = await query.order("created_at", { ascending: false });

      if (artError) {
        console.error("Error fetching KB articles:", artError);
        setLoading(false);
        return;
      }

      // 3. Regroupement par catégorie
      const grouped: Category[] = (catData || []).map((cat) => {
        const catArticles = (artData || [])
          .filter((art) => art.category_id === cat.id)
          .map((art) => ({
            id: art.id,
            title: art.title,
            slug: art.slug,
            created_at: art.created_at,
            tags: art.tags || [],
            categories: art.categories as any,
          }));

        return {
          id: cat.id,
          name: cat.name,
          slug: cat.slug,
          description: cat.description || "",
          articles: catArticles,
        };
      });

      setCategories(grouped);
      setLoading(false);
    }

    loadKB();
    setRefreshKey((prev) => prev + 1);
  }, [categoryParam, language]);

  const handleViewAll = (category: Category) => {
    setSelectedCategory(category);
    setViewAllMode(true);
  };

  const handleBack = () => {
    setSelectedCategory(null);
    setViewAllMode(false);
  };

  // Filtrage par terme de recherche
  const filteredCategories = categories
    .map((cat) => {
      const filteredArticles = cat.articles.filter(
        (art) =>
          art.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          art.tags.some((tag) => tag.toLowerCase().includes(searchQuery.toLowerCase()))
      );

      return {
        ...cat,
        articles: filteredArticles,
      };
    })
    .filter((cat) => cat.articles.length > 0 || cat.name.toLowerCase().includes(searchQuery.toLowerCase()));

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] gap-3">
        <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        <p className="text-muted-foreground text-center">{t("loading") || "Chargement..."}</p>
      </div>
    );
  }

  // Vue détaillée "Voir tout" pour une catégorie sélectionnée
  if (viewAllMode && selectedCategory) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        <button
          onClick={handleBack}
          className="flex items-center gap-1.5 text-sm text-primary hover:underline mb-6"
        >
          <ArrowLeft className="h-4 w-4" />
          {t("back") || "Retour"}
        </button>

        <h1 className="text-2xl font-bold text-foreground mb-2">{selectedCategory.name}</h1>
        <p className="text-sm text-muted-foreground mb-6">
          {selectedCategory.articles.length} {t("articles") || "articles"}
        </p>

        <div className="space-y-3">
          {selectedCategory.articles.map((article) => (
            <ArticleItem key={article.id} article={article} />
          ))}
        </div>
      </div>
    );
  }

  // Vue principale
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto mb-12">
        <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
          {t("kb") || "Base de connaissances"}
        </h1>
        <p className="mt-4 text-lg text-muted-foreground">
          {t("search_placeholder") || "Rechercher des articles, guides et FAQ..."}
        </p>

        {/* Barre de recherche */}
        <div className="mt-8 relative max-w-md mx-auto">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <input
            type="text"
            placeholder={t("search_placeholder") || "Rechercher des articles, guides et FAQ..."}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-11 rounded-lg border border-border bg-card pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition-all shadow-sm"
          />
        </div>
        {language === "fr" && (
          <p className="mt-2 text-xs text-muted-foreground">🇫🇷 Traduction automatique</p>
        )}
      </div>

      {/* Grille des catégories */}
      {filteredCategories.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          {t("no_articles") || "Aucun article trouvé"}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8" key={refreshKey}>
          {filteredCategories.map((category) => (
            <CategoryCard
              key={category.id}
              category={category}
              onViewAll={handleViewAll}
            />
          ))}
        </div>
      )}
    </div>
  );
}