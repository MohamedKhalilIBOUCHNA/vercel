"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState, useEffect, useRef } from "react";
import {
  ChevronRight, Eye, Calendar, Tag, ArrowLeft, ThumbsUp, ThumbsDown,
  BookOpen, Clock, Loader2, Timer, Play, Users, BarChart3,
  X, Star, Activity, Zap, Award, Crown, Flame, Share2,
  Bookmark, Flag, AlertCircle, ChevronDown, ChevronUp,
  Heart
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { motion, AnimatePresence } from "framer-motion";
import { createClient } from "@/lib/supabase/client";
import { useLanguage } from "@/lib/useLanguage";
import { useTranslatedContent } from "@/hooks/useTranslatedContent";
import StatsModal from "./components/StatsModal";

type Article = {
  id: string;
  title: string;
  slug: string;
  content: string;
  tags: string[];
  view_count: number;
  helpful_count: number;
  not_helpful_count: number;
  created_at: string;
  category_id: string;
  total_watch_time: number;
  viewer_count: number;
  categories: {
    name: string;
    slug: string;
  } | null;
};

type SimilarArticle = {
  id: string;
  title: string;
  slug: string;
  tags: string[];
  view_count: number;
  created_at: string;
  categories: {
    name: string;
    slug: string;
  } | null;
};

// ════════════════════════════════════════════════════════════
// FONCTIONS POUR FORMATER LE TEMPS
// ════════════════════════════════════════════════════════════
const formatTime = (totalSeconds: number): string => {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (hours > 0) {
    return `${hours}h ${minutes}min ${seconds}s`;
  }
  if (minutes > 0) {
    return `${minutes}min ${seconds}s`;
  }
  return `${seconds}s`;
};

const formatTimeShort = (totalSeconds: number): string => {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (hours > 0) {
    return `${hours}h ${String(minutes).padStart(2, "0")}min`;
  }
  if (minutes > 0) {
    return `${minutes}:${String(seconds).padStart(2, "0")}`;
  }
  return `0:${String(seconds).padStart(2, "0")}`;
};

// ════════════════════════════════════════════════════════════
// COMPOSANT TEMPS TOTAL COLLABORATIF
// ════════════════════════════════════════════════════════════
const CollaborativeTimerBadge = ({ totalSeconds, viewerCount }: { totalSeconds: number; viewerCount: number }) => {
  return (
    <span className="inline-flex items-center gap-2 bg-primary/10 px-3 py-1 rounded-full border border-primary/20">
      <Users className="h-3.5 w-3.5 text-primary" />
      <span className="text-xs font-medium text-primary">
        {formatTime(totalSeconds)}
      </span>
      <span className="text-[10px] text-muted-foreground/60">
        ({viewerCount} {viewerCount > 1 ? "lecteurs" : "lecteur"})
      </span>
    </span>
  );
};

// ════════════════════════════════════════════════════════════
// COMPOSANT POUR UN ARTICLE SIMILAIRE AVEC TRADUCTION
// ════════════════════════════════════════════════════════════
function SimilarArticleItem({ article }: { article: SimilarArticle }) {
  const { language } = useLanguage();

  const { translatedText: translatedTitle, isTranslating: translatingTitle } = useTranslatedContent(article.title);
  const { translatedText: translatedCategory, isTranslating: translatingCategory } = useTranslatedContent(article.categories?.name || "");

  const displayTitle = (language === "fr" && translatedTitle) ? translatedTitle : article.title;
  const displayCategory = (language === "fr" && translatedCategory) ? translatedCategory : article.categories?.name;

  return (
    <Link
      href={`/support/kb/${article.slug}`}
      className="group flex items-center justify-between p-3 rounded-lg hover:bg-secondary/50 transition-all border border-transparent hover:border-border"
    >
      <div className="flex-1 min-w-0">
        <h4 className="text-sm font-medium text-foreground group-hover:text-primary transition-colors truncate">
          {translatingTitle && language === "fr" ? "Traduction..." : displayTitle}
        </h4>
        <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
          {displayCategory && (
            <span className="inline-flex items-center rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-medium text-primary">
              {translatingCategory && language === "fr" ? "..." : displayCategory}
            </span>
          )}
          {article.tags && article.tags.length > 0 && (
            <span className="flex items-center gap-1">
              <span className="text-[10px] opacity-60">
                {article.tags.slice(0, 2).join(", ")}
              </span>
            </span>
          )}
          <span className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {new Date(article.created_at).toLocaleDateString(language === "fr" ? "fr-FR" : "en-US")}
          </span>
        </div>
      </div>
      <ChevronRight className="h-4 w-4 text-muted-foreground/40 group-hover:text-primary transition-colors ml-2 shrink-0" />
    </Link>
  );
}

// ════════════════════════════════════════════════════════════
// PAGE PRINCIPALE
// ════════════════════════════════════════════════════════════
export default function ArticlePage() {
  const params = useParams();
  const slug = params.slug as string;
  const supabase = createClient();
  const { t, language } = useLanguage();

  const [article, setArticle] = useState<Article | null>(null);
  const [similarArticles, setSimilarArticles] = useState<SimilarArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingSimilar, setLoadingSimilar] = useState(false);
  const [voted, setVoted] = useState<"helpful" | "not-helpful" | null>(null);
  const [userSeconds, setUserSeconds] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const [viewerAdded, setViewerAdded] = useState(false);
  const [isStatsModalOpen, setIsStatsModalOpen] = useState(false);
  const [favoriteCount, setFavoriteCount] = useState(0);
  const sessionId = useRef(Math.random().toString(36).substring(7)).current;

  const { translatedText: translatedTitle, isTranslating: translatingTitle } = useTranslatedContent(article?.title || "");
  const { translatedText: translatedContent, isTranslating: translatingContent } = useTranslatedContent(article?.content || "");
  const { translatedText: translatedCategory, isTranslating: translatingCategory } = useTranslatedContent(article?.categories?.name || "");
  const { translatedText: translatedTags, isTranslating: translatingTags } = useTranslatedContent(article?.tags?.join(", ") || "");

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

  // ════════════════════════════════════════════════════════════
  // TIMER COLLABORATIF
  // ════════════════════════════════════════════════════════════
  useEffect(() => {
    if (!article || !isActive) return;

    const interval = setInterval(() => {
      setUserSeconds((prev) => prev + 1);
      incrementTotalTime(1);
    }, 1000);

    return () => clearInterval(interval);
  }, [article, isActive]);

  const incrementTotalTime = async (increment: number) => {
    if (!article) return;

    try {
      const response = await fetch("/api/kb/watch-time/increment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          articleId: article.id,
          increment: increment,
          sessionId: sessionId,
        }),
      });

      const result = await response.json();

      if (result.success) {
        setArticle((prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            total_watch_time: result.total_watch_time,
            viewer_count: result.viewer_count,
          };
        });
      }
    } catch (error) {
      console.error("❌ Error updating total time:", error);
    }
  };

  // ════════════════════════════════════════════════════════════
  // AJOUT D'UN LECTEUR
  // ════════════════════════════════════════════════════════════
  useEffect(() => {
    if (article && !isActive && !viewerAdded) {
      addViewer();
      setIsActive(true);
    }
  }, [article]);

  const addViewer = async () => {
    if (!article || viewerAdded) return;

    try {
      const response = await fetch("/api/kb/watch-time/add-viewer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          articleId: article.id,
          sessionId: sessionId,
        }),
      });

      const result = await response.json();

      if (result.success) {
        setViewerAdded(true);
        setArticle((prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            viewer_count: result.viewer_count,
          };
        });
        console.log(`✅ [${sessionId}] Nouveau lecteur: ${result.viewer_count}`);
      }
    } catch (error) {
      console.error("❌ Error adding viewer:", error);
    }
  };

  // ════════════════════════════════════════════════════════════
  // SAUVEGARDE À LA SORTIE
  // ════════════════════════════════════════════════════════════
  useEffect(() => {
    const handleBeforeUnload = () => {
      if (userSeconds > 3 && isActive) {
        const data = JSON.stringify({
          articleId: article?.id,
          sessionId: sessionId,
        });
        navigator.sendBeacon("/api/kb/watch-time/finalize", new Blob([data], { type: "application/json" }));
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [userSeconds, article, isActive]);

  // ════════════════════════════════════════════════════════════
  // CHARGEMENT DES ARTICLES SIMILAIRES
  // ════════════════════════════════════════════════════════════
  const loadSimilarArticles = async (article: Article) => {
    setLoadingSimilar(true);
    try {
      let query = supabase
        .from("kb_articles")
        .select(`
          id,
          title,
          slug,
          tags,
          view_count,
          created_at,
          categories:category_id (
            name,
            slug
          )
        `)
        .eq("published", true)
        .neq("id", article.id)
        .limit(6);

      if (article.tags && article.tags.length > 0) {
        query = query.overlaps("tags", article.tags);
      } else if (article.category_id) {
        query = query.eq("category_id", article.category_id);
      }

      const { data, error } = await query;

      if (error) {
        console.error("❌ Error fetching similar articles:", error);
        setSimilarArticles([]);
        setLoadingSimilar(false);
        return;
      }

      const formattedData: SimilarArticle[] = (data || []).map((item: any) => ({
        id: item.id,
        title: item.title,
        slug: item.slug,
        tags: item.tags || [],
        view_count: item.view_count || 0,
        created_at: item.created_at,
        categories: item.categories || null,
      }));

      setSimilarArticles(formattedData.slice(0, 4));
    } catch (error) {
      console.error("❌ Error loading similar articles:", error);
      setSimilarArticles([]);
    } finally {
      setLoadingSimilar(false);
    }
  };

  // ════════════════════════════════════════════════════════════
  // CHARGEMENT DE L'ARTICLE AVEC INCRÉMENTATION DES VUES
  // ════════════════════════════════════════════════════════════
  useEffect(() => {
    async function loadArticle() {
      if (!slug) {
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("kb_articles")
        .select("*, categories:category_id(name, slug)")
        .eq("slug", slug)
        .eq("published", true)
        .single();

      if (error || !data) {
        console.error("❌ Error loading article:", error);
        setLoading(false);
        return;
      }

      // ⭐ INCÉMENTER LE COMPTEUR DE VUES
      const newViewCount = (data.view_count || 0) + 1;

      await supabase
        .from("kb_articles")
        .update({ view_count: newViewCount })
        .eq("id", data.id);

      // ⭐ METTRE À JOUR L'ARTICLE AVEC LE NOUVEAU COMPTEUR
      setArticle({
        ...data,
        view_count: newViewCount,
      });

      setLoading(false);

      if (data) {
        await loadSimilarArticles(data);
      }
    }

    loadArticle();
  }, [slug]);

  // ════════════════════════════════════════════════════════════
  // VOTE
  // ════════════════════════════════════════════════════════════
  const handleVote = async (voteType: "helpful" | "not-helpful") => {
    if (!article || voted) return;

    try {
      const response = await fetch("/api/kb/vote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ articleId: article.id, voteType }),
      });

      const result = await response.json();

      if (result.success) {
        setArticle({
          ...article,
          helpful_count: result.helpful_count,
          not_helpful_count: result.not_helpful_count,
        });
        setVoted(voteType);
      }
    } catch (error) {
      console.error("Error voting:", error);
    }
  };

  // Affichage des données traduites
  const displayTitle = language === "fr" && translatedTitle ? translatedTitle : article?.title || "";
  const displayContent = language === "fr" && translatedContent ? translatedContent : article?.content || "";
  const displayCategory = language === "fr" && translatedCategory ? translatedCategory : article?.categories?.name || "";
  const displayTags = language === "fr" && translatedTags ? translatedTags.split(", ") : article?.tags || [];

  // ════════════════════════════════════════════════════════════
  // RENDU
  // ════════════════════════════════════════════════════════════

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] gap-3">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="text-muted-foreground">{t("loading")}</p>
      </div>
    );
  }

  if (!article) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-8">
        <h1 className="text-2xl font-bold text-foreground">{t("article_not_found")}</h1>
        <p className="mt-2 text-muted-foreground">{t("article_doesnt_exist")}</p>
        <Link href="/support/kb" className="mt-4 inline-flex items-center gap-2 text-sm text-primary hover:underline">
          <ArrowLeft className="h-4 w-4" />
          {t("back_kb")}
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-sm text-muted-foreground mb-6 flex-wrap">
        <Link href="/support" className="hover:text-foreground transition-colors">
          {t("home")}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href="/support/kb" className="hover:text-foreground transition-colors">
          {t("kb")}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="text-foreground font-medium line-clamp-1">
          {translatingTitle && language === "fr" ? "Traduction..." : displayTitle}
        </span>
      </nav>

      {/* BOUTONS FAVORIS ET SIGNALEMENTS */}
      <div className="flex items-center justify-end gap-3 mb-4">
        <Link
          href="/support/kb/my-reports"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-500/10 hover:bg-blue-500/20 text-blue-500 text-xs font-medium transition-colors"
        >
          <Flag className="h-3.5 w-3.5" />
          {language === "fr" ? "Mes signalements" : "My reports"}
        </Link>
        <Link
          href="/support/kb/favorites"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-500 text-xs font-medium transition-colors"
        >
          <Heart className="h-3.5 w-3.5 fill-amber-500" />
          {language === "fr" ? "Favoris" : "Favorites"}
          {favoriteCount > 0 && (
            <span className="ml-1 text-xs bg-amber-500/20 px-1.5 py-0.5 rounded-full">
              {favoriteCount}
            </span>
          )}
        </Link>
      </div>

      {/* Article Header */}
      <header className="mb-8">
        <div className="flex items-start justify-between">
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-foreground">
            {translatingTitle && language === "fr" ? "Traduction en cours..." : displayTitle}
          </h1>
        </div>

        {/* Métadonnées */}
        <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
          {article.categories && (
            <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground">
              {translatingCategory && language === "fr" ? "..." : displayCategory}
            </span>
          )}

          <span className="flex items-center gap-1.5 bg-secondary/30 px-3 py-1 rounded-full">
            <Calendar className="h-3.5 w-3.5" />
            {new Date(article.created_at).toLocaleDateString()}
          </span>

          <CollaborativeTimerBadge
            totalSeconds={article.total_watch_time || 0}
            viewerCount={article.viewer_count || 0}
          />

          <button
            onClick={() => setIsStatsModalOpen(true)}
            className="inline-flex items-center gap-1.5 bg-secondary/30 px-3 py-1 rounded-full hover:bg-secondary/50 transition-all duration-300 group cursor-pointer"
          >
            <Timer className="h-3.5 w-3.5 text-primary group-hover:scale-110 transition-transform" />
            <span className="font-mono text-sm font-medium tabular-nums">
              {formatTimeShort(userSeconds)}
            </span>
            <BarChart3 className="h-3 w-3 text-muted-foreground/40 group-hover:text-primary transition-colors" />
          </button>

          <span className="flex items-center gap-1.5 bg-secondary/30 px-3 py-1 rounded-full">
            <Eye className="h-3.5 w-3.5" />
            {article.view_count || 0}
          </span>

          {language === "fr" && (
            <span className="text-[10px] text-muted-foreground/60 bg-secondary/20 px-2 py-0.5 rounded-full">
              🇫🇷 Traduction auto
            </span>
          )}
        </div>

        {/* Tags */}
        {displayTags.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {displayTags.map((tag: string) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1 rounded-full bg-secondary/50 px-2.5 py-0.5 text-xs text-muted-foreground hover:bg-secondary/80 transition-colors"
              >
                <Tag className="h-3 w-3" />
                {translatingTags && language === "fr" ? "..." : tag}
              </span>
            ))}
          </div>
        )}
      </header>

      {/* Article Content */}
      <div className="prose prose-sm sm:prose-base lg:prose-lg dark:prose-invert max-w-none">
        {translatingContent && language === "fr" ? (
          <div className="text-muted-foreground animate-pulse">Traduction en cours...</div>
        ) : (
          <ReactMarkdown remarkPlugins={[remarkGfm]}>
            {displayContent}
          </ReactMarkdown>
        )}
      </div>

      {/* SECTION ARTICLES SIMILAIRES */}
      <div className="mt-10 p-6 rounded-xl border border-border bg-card">
        <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
          <BookOpen className="h-5 w-5 text-primary" />
          {language === "fr" ? "Articles recommandés" : "Recommended articles"}
        </h3>

        {loadingSimilar ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-16 bg-secondary/30 rounded-lg animate-pulse" />
            ))}
          </div>
        ) : similarArticles.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-4">
            {language === "fr" ? "Aucun article similaire trouvé" : "No similar articles found"}
          </p>
        ) : (
          <div className="grid gap-3">
            {similarArticles.map((similarArticle) => (
              <SimilarArticleItem key={similarArticle.id} article={similarArticle} />
            ))}
          </div>
        )}
      </div>

      {/* SECTION HELPFUL / NOT HELPFUL */}
      <div className="mt-8 rounded-xl border border-border bg-card p-6">
        <p className="text-center text-sm font-medium text-foreground">
          {language === "fr" ? "Cet article vous a-t-il été utile ?" : "Was this article helpful?"}
        </p>
        <div className="mt-4 flex items-center justify-center gap-3">
          <button
            onClick={() => handleVote("helpful")}
            disabled={!!voted}
            className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all ${voted === "helpful"
              ? "bg-green-500/20 text-green-500"
              : "bg-secondary text-muted-foreground hover:text-foreground hover:bg-secondary/80"
              }`}
          >
            <ThumbsUp className="h-4 w-4" />
            {language === "fr" ? "Oui" : "Yes"} ({article.helpful_count || 0})
          </button>
          <button
            onClick={() => handleVote("not-helpful")}
            disabled={!!voted}
            className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all ${voted === "not-helpful"
              ? "bg-red-500/20 text-red-500"
              : "bg-secondary text-muted-foreground hover:text-foreground hover:bg-secondary/80"
              }`}
          >
            <ThumbsDown className="h-4 w-4" />
            {language === "fr" ? "Non" : "No"} ({article.not_helpful_count || 0})
          </button>
        </div>
        {voted && (
          <p className="mt-3 text-center text-xs text-muted-foreground">
            {language === "fr" ? "Merci pour votre retour !" : "Thank you for your feedback!"}
          </p>
        )}
      </div>

      {/* BACK TO KB */}
      <div className="mt-8">
        <Link
          href="/support/kb"
          className="inline-flex items-center gap-2 text-sm text-primary hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          {language === "fr" ? "Retour à la KB" : "Back to KB"}
        </Link>
      </div>

      {/* MODALE DES STATISTIQUES */}
      <StatsModal
        isOpen={isStatsModalOpen}
        onClose={() => setIsStatsModalOpen(false)}
        stats={{
          totalWatchTime: article.total_watch_time || 0,
          viewerCount: article.viewer_count || 0,
          viewCount: article.view_count || 0,
          helpfulCount: article.helpful_count || 0,
          notHelpfulCount: article.not_helpful_count || 0,
          createdAt: article.created_at,
          updatedAt: article.created_at,
          categoryName: article.categories?.name || "Non catégorisé",
          tags: article.tags || [],
          version: "1.0",
          difficulty: "beginner",
          userSeconds: userSeconds,
          articleId: article.id,
          articleTitle: article.title,
          articleSlug: article.slug,
        }}
      />
    </div>
  );
}