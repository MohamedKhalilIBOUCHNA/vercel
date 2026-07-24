"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
    ArrowLeft, Flag, CheckCircle, Clock, AlertCircle,
    Loader2, MessageSquare, ChevronDown, ChevronUp
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useLanguage } from "@/lib/useLanguage";
import { useTranslatedContent } from "@/hooks/useTranslatedContent";

interface Report {
    id: string;
    article_id: string;
    reason: string;
    response: string | null;
    status: string;
    created_at: string;
    articles: {
        title: string;
        slug: string;
    } | null;
}

interface ReportData {
    id: string;
    article_id: string;
    reason: string;
    response: string | null;
    status: string;
    created_at: string;
    articles: {
        title: string;
        slug: string;
    } | null;
}

// ════════════════════════════════════════════════════════════
// COMPOSANT POUR UN SIGNALEMENT AVEC TRADUCTION
// ════════════════════════════════════════════════════════════
function ReportItem({ report, isExpanded, onToggle }: {
    report: Report;
    isExpanded: boolean;
    onToggle: () => void;
}) {
    const { language } = useLanguage();
    const { translatedText: translatedReason, isTranslating: translatingReason } = useTranslatedContent(report.reason);
    const { translatedText: translatedResponse, isTranslating: translatingResponse } = useTranslatedContent(report.response || "");
    const { translatedText: translatedTitle, isTranslating: translatingTitle } = useTranslatedContent(report.articles?.title || "");

    const displayReason = language === "fr" && translatedReason ? translatedReason : report.reason;
    const displayResponse = language === "fr" && translatedResponse ? translatedResponse : report.response;
    const displayTitle = language === "fr" && translatedTitle ? translatedTitle : report.articles?.title;

    const hasResponse = report.response && report.response.trim().length > 0;

    const getStatusBadge = (status: string) => {
        const config: Record<string, { label: string; icon: React.ElementType; color: string }> = {
            pending: { label: "En attente", icon: Clock, color: "bg-amber-500/20 text-amber-500" },
            resolved: { label: "Résolu ✅", icon: CheckCircle, color: "bg-green-500/20 text-green-500" },
            rejected: { label: "Rejeté ❌", icon: AlertCircle, color: "bg-red-500/20 text-red-500" },
        };
        const { label, icon: Icon, color } = config[status] || config.pending;
        return (
            <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs ${color}`}>
                <Icon className="h-3 w-3" />
                {label}
            </span>
        );
    };

    return (
        <div className="border rounded-xl p-4 bg-card hover:border-primary/30 transition-all">
            <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                        <Link
                            href={`/support/kb/${report.articles?.slug}`}
                            className="font-medium text-foreground hover:text-primary transition-colors"
                            target="_blank"
                        >
                            {translatingTitle && language === "fr" ? "Traduction..." : displayTitle || "Article supprimé"}
                        </Link>
                        {getStatusBadge(report.status)}
                    </div>

                    <p className="text-sm text-muted-foreground mt-2 p-3 bg-secondary/20 rounded-lg">
                        📝 {translatingReason && language === "fr" ? "Traduction..." : displayReason}
                    </p>

                    {hasResponse && (
                        <button
                            onClick={onToggle}
                            className="flex items-center gap-1 mt-2 text-xs text-primary hover:underline transition-colors"
                        >
                            {isExpanded ? (
                                <>
                                    <ChevronUp className="h-3 w-3" />
                                    {language === "fr" ? "Masquer la réponse" : "Hide response"}
                                </>
                            ) : (
                                <>
                                    <ChevronDown className="h-3 w-3" />
                                    {language === "fr" ? "Voir la réponse" : "View response"}
                                </>
                            )}
                        </button>
                    )}

                    {hasResponse && isExpanded && (
                        <div className="mt-3 p-3 bg-green-500/10 border border-green-500/20 rounded-lg">
                            <p className="text-xs font-medium text-green-600 dark:text-green-400 flex items-center gap-2">
                                <MessageSquare className="h-3 w-3" />
                                {language === "fr" ? "Réponse de l'équipe :" : "Team response:"}
                            </p>
                            <p className="text-sm text-foreground mt-1">
                                {translatingResponse && language === "fr" ? "Traduction..." : displayResponse}
                            </p>
                        </div>
                    )}

                    <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {new Date(report.created_at).toLocaleString(language === "fr" ? "fr-FR" : "en-US")}
                        </span>
                        {report.status === 'resolved' && (
                            <span className="inline-flex items-center gap-1 text-green-500">
                                <CheckCircle className="h-3 w-3" />
                                {language === "fr" ? "Problème résolu" : "Resolved"}
                            </span>
                        )}
                        {report.status === 'rejected' && (
                            <span className="inline-flex items-center gap-1 text-red-500">
                                <AlertCircle className="h-3 w-3" />
                                {language === "fr" ? "Signalement rejeté" : "Rejected"}
                            </span>
                        )}
                    </div>
                </div>

                <div className="flex flex-col items-end gap-1">
                    {report.status === 'pending' && (
                        <span className="text-xs text-amber-500">
                            {language === "fr" ? "En cours..." : "Processing..."}
                        </span>
                    )}
                    {report.status === 'resolved' && (
                        <span className="text-xs text-green-500">✅ {language === "fr" ? "Résolu" : "Resolved"}</span>
                    )}
                    {report.status === 'rejected' && (
                        <span className="text-xs text-red-500">❌ {language === "fr" ? "Rejeté" : "Rejected"}</span>
                    )}
                </div>
            </div>
        </div>
    );
}

export default function MyReportsPage() {
    const { t, language } = useLanguage();
    const [reports, setReports] = useState<Report[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [expandedId, setExpandedId] = useState<string | null>(null);
    const supabase = createClient();

    const loadMyReports = async () => {
        setLoading(true);
        setError(null);
        try {
            console.log("🔍 Chargement des signalements...");
            const { data, error } = await supabase
                .from("kb_reports")
                .select("*, articles:article_id(title, slug)")
                .order("created_at", { ascending: false })
                .limit(20);

            if (error) {
                console.error("❌ Erreur:", error);
                setError(t("error_loading_reports") || "Erreur lors du chargement des signalements");
                setReports([]);
            } else if (data) {
                console.log("✅ Signalements chargés:", data.length);
                const formattedData: Report[] = (data as ReportData[]).map((item) => ({
                    id: item.id,
                    article_id: item.article_id,
                    reason: item.reason,
                    response: item.response,
                    status: item.status,
                    created_at: item.created_at,
                    articles: {
                        title: item.articles?.title || t("deleted_article") || "Article supprimé",
                        slug: item.articles?.slug || "",
                    },
                }));
                setReports(formattedData);
            }
        } catch (error) {
            console.error("❌ Erreur:", error);
            setError(t("connection_error") || "Erreur de connexion au serveur");
            setReports([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadMyReports();
    }, [t]);

    useEffect(() => {
        const interval = setInterval(() => {
            loadMyReports();
        }, 10000);
        return () => clearInterval(interval);
    }, []);

    const toggleExpand = (id: string) => {
        setExpandedId(expandedId === id ? null : id);
    };

    const handleRefresh = () => {
        loadMyReports();
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-[60vh]">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    if (error) {
        return (
            <div className="max-w-4xl mx-auto px-4 py-8">
                <div className="text-center py-12 border rounded-xl bg-red-500/10 border-red-500/20">
                    <AlertCircle className="h-12 w-12 mx-auto text-red-500 mb-4" />
                    <h3 className="text-lg font-medium text-red-500">{t("error") || "Erreur"}</h3>
                    <p className="text-sm text-muted-foreground mt-1">{error}</p>
                    <button onClick={handleRefresh} className="inline-block mt-4 px-4 py-2 rounded-lg bg-primary text-white text-sm hover:bg-primary/90">
                        🔄 {t("retry") || "Réessayer"}
                    </button>
                    <Link href="/support/kb" className="inline-block mt-2 ml-2 px-4 py-2 rounded-lg bg-secondary/50 hover:bg-secondary text-sm font-medium text-foreground transition-colors">
                        {t("back_to_kb") || "Retour à la KB"}
                    </Link>
                </div>
            </div>
        );
    }

    const titleText = language === "fr" ? "📋 Mes signalements" : "📋 My reports";
    const countText = language === "fr"
        ? `${reports.length} signalement${reports.length > 1 ? "s" : ""} envoyé${reports.length > 1 ? "s" : ""}`
        : `${reports.length} report${reports.length > 1 ? "s" : ""} sent`;

    return (
        <div className="max-w-4xl mx-auto px-4 py-8">
            <div className="flex items-center justify-between gap-4 mb-6">
                <div className="flex items-center gap-4">
                    <Link href="/support/kb" className="p-2 rounded-lg hover:bg-secondary/50">
                        <ArrowLeft className="h-5 w-5" />
                    </Link>
                    <div>
                        <h1 className="text-2xl font-bold">{titleText}</h1>
                        <p className="text-sm text-muted-foreground">{countText}</p>
                        {language === "fr" && (
                            <p className="mt-1 text-xs text-muted-foreground">🇫🇷 Traduction automatique</p>
                        )}
                    </div>
                </div>
                <button
                    onClick={handleRefresh}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-secondary/50 hover:bg-secondary text-sm font-medium text-foreground transition-colors"
                >
                    <Loader2 className="h-4 w-4" />
                    {language === "fr" ? "Rafraîchir" : "Refresh"}
                </button>
            </div>

            {reports.length === 0 ? (
                <div className="text-center py-12 border rounded-xl bg-card">
                    <Flag className="h-16 w-16 mx-auto text-muted-foreground/30 mb-4" />
                    <h3 className="text-lg font-medium">{language === "fr" ? "Aucun signalement" : "No reports"}</h3>
                    <p className="text-sm text-muted-foreground mt-1">
                        {language === "fr" ? "Vous n'avez pas encore signalé d'article." : "You haven't reported any article yet."}
                    </p>
                    <Link href="/support/kb" className="inline-block mt-4 px-4 py-2 rounded-lg bg-primary text-white text-sm hover:bg-primary/90">
                        {language === "fr" ? "Explorer la KB" : "Explore the KB"}
                    </Link>
                </div>
            ) : (
                <div className="space-y-3">
                    {reports.map((report) => (
                        <ReportItem
                            key={report.id}
                            report={report}
                            isExpanded={expandedId === report.id}
                            onToggle={() => toggleExpand(report.id)}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}