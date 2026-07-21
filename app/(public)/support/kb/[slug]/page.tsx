"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState, useEffect } from "react";
import { ChevronRight, Eye, Calendar, Tag, ArrowLeft, ThumbsUp, ThumbsDown, Globe, Loader2 } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { createClient } from "@/lib/supabase/client";
import { useLanguage } from "@/lib/useLanguage";
import { useTranslatedContent } from "@/hooks/useTranslatedContent";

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
  categories: {
    name: string;
    slug: string;
  } | null;
};

export default function ArticlePage() {
  const params = useParams();
  const slug = params.slug as string;
  const supabase = createClient();
  const { t, language } = useLanguage();

  const [article, setArticle] = useState<Article | null>(null);
  const [loading, setLoading] = useState(true);
  const [voted, setVoted] = useState<"helpful" | "not-helpful" | null>(null);

  // Traductions
  const { translatedText: translatedTitle, isTranslating: translatingTitle } = useTranslatedContent(article?.title || "");
  const { translatedText: translatedContent, isTranslating: translatingContent } = useTranslatedContent(article?.content || "");
  const { translatedText: translatedCategory, isTranslating: translatingCategory } = useTranslatedContent(article?.categories?.name || "");
  const { translatedText: translatedTags, isTranslating: translatingTags } = useTranslatedContent(article?.tags?.join(", ") || "");

  useEffect(() => {
    async function loadArticle() {
      const { data, error } = await supabase
        .from("kb_articles")
        .select("*, categories:category_id(name, slug)")
        .eq("slug", slug)
        .single();

      if (error) {
        console.error("Error loading article:", error);
        setLoading(false);
        return;
      }

      setArticle(data);

      // Incrémenter le compteur de vues
      await supabase
        .from("kb_articles")
        .update({ view_count: (data.view_count || 0) + 1 })
        .eq("id", data.id);

      setLoading(false);
    }
    loadArticle();
  }, [slug]);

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

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-8">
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

      {/* Article Header */}
      <header className="mb-8">
        <div className="flex items-start justify-between">
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-foreground">
            {translatingTitle && language === "fr" ? "Traduction en cours..." : displayTitle}
          </h1>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
          {article.categories && (
            <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground">
              {translatingCategory && language === "fr" ? "..." : displayCategory}
            </span>
          )}
          <span className="flex items-center gap-1">
            <Calendar className="h-4 w-4" />
            {new Date(article.created_at).toLocaleDateString()}
          </span>
          <span className="flex items-center gap-1">
            <Eye className="h-4 w-4" />
            {article.view_count || 0} views
          </span>
          {language === "fr" && (
            <span className="text-xs text-muted-foreground">🇫🇷 Traduction automatique</span>
          )}
        </div>
        {displayTags.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {displayTags.map((tag: string) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1 rounded-full bg-secondary/50 px-2.5 py-0.5 text-xs text-muted-foreground"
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

      {/* Helpful / Not Helpful */}
      <div className="mt-10 rounded-xl border border-border bg-card p-6">
        <p className="text-center text-sm font-medium text-foreground">
          {t("helpful")}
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
            {t("yes")} ({article.helpful_count || 0})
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
            {t("no")} ({article.not_helpful_count || 0})
          </button>
        </div>
        {voted && (
          <p className="mt-3 text-center text-xs text-muted-foreground">
            {t("thanks")}
          </p>
        )}
      </div>

      {/* Back to KB */}
      <div className="mt-8">
        <Link
          href="/support/kb"
          className="inline-flex items-center gap-2 text-sm text-primary hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          {t("back_kb")}
        </Link>
      </div>
    </div>
  );
}