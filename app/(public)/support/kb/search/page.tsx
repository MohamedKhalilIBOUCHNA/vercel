"use client";

import { Suspense, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Search, ChevronRight, Eye, Tag, Loader2, ArrowLeft } from "lucide-react";
import { useSearch } from "@/hooks/useSearch";
import { useLanguage } from "@/lib/useLanguage";

function SearchResults() {
    const { t } = useLanguage();
    const searchParams = useSearchParams();
    const query = searchParams.get("q") || "";
    const { setQuery, results, loading, total } = useSearch();

    useEffect(() => {
        if (query) {
            setQuery(query);
        }
    }, [query, setQuery]);

    return (
        <div className="max-w-4xl mx-auto px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
            {/* Navigation */}
            <nav className="flex items-center gap-1.5 text-sm text-muted-foreground mb-6">
                <Link href="/support" className="hover:text-foreground transition-colors">
                    {t("home")}
                </Link>
                <ChevronRight className="h-3.5 w-3.5" />
                <Link href="/support/kb" className="hover:text-foreground transition-colors">
                    {t("kb")}
                </Link>
                <ChevronRight className="h-3.5 w-3.5" />
                <span className="text-foreground font-medium">{t("search")}</span>
            </nav>

            {/* Header */}
            <div className="mb-8">
                <h1 className="text-2xl font-bold text-foreground">
                    {t("search_results")}
                </h1>
                <p className="text-sm text-muted-foreground mt-1">
                    {query ? `${t("results_for")} "${query}"` : t("all_articles")}
                    {!loading && total > 0 && ` · ${total} ${t("results")}`}
                </p>
            </div>

            {/* Résultats */}
            {loading ? (
                <div className="flex items-center justify-center py-12">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    <span className="ml-3 text-muted-foreground">{t("searching")}</span>
                </div>
            ) : results.length === 0 ? (
                <div className="rounded-xl border border-border bg-card p-12 text-center">
                    <Search className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-foreground mb-2">
                        {t("no_results")}
                    </h3>
                    <p className="text-sm text-muted-foreground max-w-md mx-auto">
                        {t("no_results_message")}
                    </p>
                    <Link
                        href="/support/kb"
                        className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:text-primary/80 mt-4"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        {t("back_to_kb")}
                    </Link>
                </div>
            ) : (
                <div className="space-y-4">
                    {results.map((article) => (
                        <Link
                            key={article.id}
                            href={`/support/kb/${article.slug}`}
                            className="block rounded-xl border border-border bg-card p-5 transition-all hover:border-primary/20 hover:shadow-lg hover:shadow-primary/5 hover:-translate-y-px"
                        >
                            <div className="flex items-start justify-between gap-4">
                                <div className="min-w-0 flex-1">
                                    <h3 className="text-base font-semibold text-foreground group-hover:text-primary transition-colors">
                                        {article.title}
                                    </h3>
                                    <p className="mt-1.5 text-sm text-muted-foreground line-clamp-2">
                                        {article.content?.slice(0, 150)}...
                                    </p>
                                    <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                                        {article.categories?.name && (
                                            <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2 py-0.5 font-medium">
                                                {article.categories.name}
                                            </span>
                                        )}
                                        <span className="flex items-center gap-1">
                                            <Eye className="h-3 w-3" />
                                            {article.view_count || 0} {t("views")}
                                        </span>
                                        {article.tags && article.tags.length > 0 && (
                                            <span className="flex items-center gap-1">
                                                <Tag className="h-3 w-3" />
                                                {article.tags.slice(0, 2).join(", ")}
                                            </span>
                                        )}
                                    </div>
                                </div>
                                <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground/40 group-hover:text-primary transition-colors mt-1" />
                            </div>
                        </Link>
                    ))}
                </div>
            )}
        </div>
    );
}

export default function SearchPage() {
    return (
        <Suspense fallback={
            <div className="flex items-center justify-center h-[60vh]">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                <span className="ml-3 text-muted-foreground">Chargement...</span>
            </div>
        }>
            <SearchResults />
        </Suspense>
    );
}