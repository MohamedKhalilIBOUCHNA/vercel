"use client";

import Link from "next/link";
import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import {
  ChevronRight, Search, BookOpen, Clock, Tag, ArrowLeft, Loader2,
  Heart, Bookmark, Flag
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useLanguage } from "@/lib/useLanguage";
import { useTranslatedContent } from "@/hooks/useTranslatedContent";
import { SearchBar } from "@/components/kb/SearchBar";

type Article = {
  id: string;
  title: string;
  slug: string;
  created_at: string;
  tags: string[];
  category_id: string;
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

// ─── Composant pour un article avec traduction dynamique ───────────────────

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
      className="group flex items-start justify-between gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors p-2 rounded-lg hover:bg-secondary/50"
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
            <span className="inline-flex items-center rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-medium text-primary">
              {translatingCategory && language === "fr" ? "..." : displayCategory}
            </span>
          )}
        </span>
      </div>
      <ChevronRight className="h-4 w-4 shrink-0 mt-1 text-muted-foreground/40 group-hover:text-primary transition-colors" />
    </Link>
  );
}

// ─── Composant pour une catégorie ──────────────────────────────────────────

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

// ─── Composant Principal ─────────────────────────────────────────────────────

function KBPageContent() {
  const { t, language } = useLanguage();
  const searchParams = useSearchParams();
  const categoryParam = searchParams.get("category") || "";
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [viewAllMode, setViewAllMode] = useState(false);
  const [favoriteCount, setFavoriteCount] = useState(0);

  const supabase = createClient();

  // ⭐ CHARGER LE NOMBRE DE FAVORIS
  useEffect(() => {
    const loadFavorites = () => {
      const stored = localStorage.getItem("favorites");
      if (stored) {
        try {
          const parsed = JSON.parse(stored);
          setFavoriteCount(parsed.length);
        } catch (e) {
          setFavoriteCount(0);
        }
      } else {
        setFavoriteCount(0);
      }
    };

    loadFavorites();

    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === "favorites") {
        loadFavorites();
      }
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  // ─── Traductions dynamiques des catégories ───────────────────────────────

  useEffect(() => {
    async function loadKB() {
      const { data: catData, error: catError } = await supabase
        .from("kb_categories")
        .select("*")
        .order("sort_order", { ascending: true });

      if (catError) {
        console.error("Error fetching KB categories:", catError);
        setLoading(false);
        return;
      }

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

      const grouped: Category[] = (catData || []).map((cat) => {
        const catArticles = (artData || [])
          .filter((art) => art.category_id === cat.id)
          .map((art) => ({
            id: art.id,
            title: art.title,
            slug: art.slug,
            created_at: art.created_at,
            tags: art.tags || [],
            category_id: art.category_id,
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

  // ─── Traductions des articles ─────────────────────────────────────────────

  const [translatedArticleTitles, setTranslatedArticleTitles] = useState<Record<string, string>>({});
  const [translatedCategories, setTranslatedCategories] = useState<Record<string, string>>({});
  const [isTranslatingArticles, setIsTranslatingArticles] = useState(false);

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

  useEffect(() => {
    const translateAllArticles = async () => {
      if (language === "en" || categories.length === 0) {
        setTranslatedArticleTitles({});
        setTranslatedCategories({});
        setIsTranslatingArticles(false);
        return;
      }

      setIsTranslatingArticles(true);
      try {
        const titles: Record<string, string> = {};
        const cats: Record<string, string> = {};

        for (const category of categories) {
          for (const article of category.articles) {
            if (!titles[article.id]) {
              titles[article.id] = await translateText(article.title, language);
            }
            if (article.categories?.name && !cats[article.categories.name]) {
              cats[article.categories.name] = await translateText(article.categories.name, language);
            }
          }
        }

        setTranslatedArticleTitles(titles);
        setTranslatedCategories(cats);
      } catch (error) {
        console.error("Error translating articles:", error);
      } finally {
        setIsTranslatingArticles(false);
      }
    };

    translateAllArticles();
  }, [language, categories]);

  const getTranslatedArticleTitle = (article: Article): string => {
    if (language === "fr" && translatedArticleTitles[article.id]) {
      return translatedArticleTitles[article.id];
    }
    return article.title;
  };

  const getTranslatedCategoryName = (category: Category | null): string => {
    if (!category) return "";
    if (language === "fr" && translatedCategories[category.name]) {
      return translatedCategories[category.name];
    }
    return category.name;
  };

  const handleViewAll = (category: Category) => {
    setSelectedCategory(category);
    setViewAllMode(true);
  };

  const handleBack = () => {
    setSelectedCategory(null);
    setViewAllMode(false);
  };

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
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="text-muted-foreground text-center">{t("loading") || "Chargement..."}</p>
      </div>
    );
  }

  if (viewAllMode && selectedCategory) {
    const displayCategoryName = getTranslatedCategoryName(selectedCategory);

    return (
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        <button
          onClick={handleBack}
          className="flex items-center gap-1.5 text-sm text-primary hover:underline mb-6"
        >
          <ArrowLeft className="h-4 w-4" />
          {t("back") || "Retour"}
        </button>

        <h1 className="text-2xl font-bold text-foreground mb-2">{displayCategoryName}</h1>
        <p className="text-sm text-muted-foreground mb-6">
          {selectedCategory.articles.length} {t("articles") || "articles"}
        </p>

        <div className="space-y-3">
          {selectedCategory.articles.map((article) => ({
            ...article,
            title: getTranslatedArticleTitle(article),
          })).map((article) => (
            <ArticleItem key={article.id} article={article} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto mb-12">
        {/* ⭐ BOUTONS FAVORIS ET SIGNALEMENTS */}
        <div className="flex justify-center items-center gap-3 flex-wrap mb-4">
          <Link
            href="/support/kb/my-reports"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-500/10 hover:bg-blue-500/20 text-blue-500 text-sm font-medium transition-colors"
          >
            <Flag className="h-4 w-4" />
            Mes signalements
          </Link>

          <Link
            href="/support/kb/favorites"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-500 text-sm font-medium transition-colors"
          >
            <Heart className="h-4 w-4 fill-amber-500" />
            Mes favoris
            {favoriteCount > 0 && (
              <span className="ml-1 text-xs bg-amber-500/20 px-2 py-0.5 rounded-full">
                {favoriteCount}
              </span>
            )}
          </Link>
        </div>

        <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
          {t("kb") || "Base de connaissances"}
        </h1>
        <p className="mt-4 text-lg text-muted-foreground">
          {t("search_placeholder") || "Rechercher des articles, guides et FAQ..."}
        </p>

        <div className="mt-8">
          <SearchBar />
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
          {filteredCategories.map((category) => {
            const updatedCategory = {
              ...category,
              articles: category.articles.map((article) => ({
                ...article,
                title: getTranslatedArticleTitle(article),
                categories: article.categories ? {
                  ...article.categories,
                  name: language === "fr" && translatedCategories[article.categories.name]
                    ? translatedCategories[article.categories.name]
                    : article.categories.name
                } : null,
              })),
            };
            return (
              <CategoryCard
                key={category.id}
                category={updatedCategory}
                onViewAll={handleViewAll}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function KBPage() {
  return (
    <Suspense fallback={
      <div className="flex flex-col items-center justify-center h-[60vh] gap-3">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="text-muted-foreground text-center">Chargement...</p>
      </div>
    }>
      <KBPageContent />
    </Suspense>
  );
}