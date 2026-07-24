"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
    ArrowLeft, Flag, CheckCircle, Clock, AlertCircle,
    Loader2, Lock, Eye, EyeOff, MessageSquare, Reply, Send, X,
    Trash2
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
    updated_at: string;
    articles: {
        title: string;
        slug: string;
    } | null;
}

// ════════════════════════════════════════════════════════════
// COMPOSANT POUR UN SIGNALEMENT AVEC TRADUCTION
// ════════════════════════════════════════════════════════════
function ReportItem({ report }: { report: Report }) {
    const { language } = useLanguage();
    const { translatedText: translatedReason, isTranslating: translatingReason } = useTranslatedContent(report.reason);
    const { translatedText: translatedResponse, isTranslating: translatingResponse } = useTranslatedContent(report.response || "");
    const { translatedText: translatedTitle, isTranslating: translatingTitle } = useTranslatedContent(report.articles?.title || "");

    const displayReason = language === "fr" && translatedReason ? translatedReason : report.reason;
    const displayResponse = language === "fr" && translatedResponse ? translatedResponse : report.response;
    const displayTitle = language === "fr" && translatedTitle ? translatedTitle : report.articles?.title;

    const getStatusBadge = (status: string) => {
        const config: Record<string, { label: string; icon: React.ElementType; color: string }> = {
            pending: { label: "En attente", icon: Clock, color: "bg-amber-500/20 text-amber-500" },
            resolved: { label: "Résolu", icon: CheckCircle, color: "bg-green-500/20 text-green-500" },
            rejected: { label: "Rejeté", icon: AlertCircle, color: "bg-red-500/20 text-red-500" },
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
            <div className="flex items-start justify-between">
                <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                        <Link href={`/support/kb/${report.articles?.slug}`} className="font-medium hover:text-primary" target="_blank">
                            {translatingTitle && language === "fr" ? "Traduction..." : displayTitle || "Article supprimé"}
                        </Link>
                        {getStatusBadge(report.status)}
                    </div>
                    <p className="text-sm text-muted-foreground mt-2 p-3 bg-secondary/20 rounded-lg">
                        {translatingReason && language === "fr" ? "Traduction..." : displayReason}
                    </p>
                    {report.response && (
                        <div className="mt-2 p-3 bg-green-500/10 border border-green-500/20 rounded-lg">
                            <p className="text-xs font-medium text-green-600 flex items-center gap-2">
                                <MessageSquare className="h-3 w-3" />
                                {language === "fr" ? "Réponse :" : "Response:"}
                            </p>
                            <p className="text-sm mt-1">
                                {translatingResponse && language === "fr" ? "Traduction..." : displayResponse}
                            </p>
                        </div>
                    )}
                    <p className="text-xs text-muted-foreground/60 mt-2">
                        📅 {new Date(report.created_at).toLocaleString(language === "fr" ? "fr-FR" : "en-US")}
                    </p>
                </div>
            </div>
        </div>
    );
}

export default function ReportsPage() {
    const { t, language } = useLanguage();
    const [reports, setReports] = useState<Report[]>([]);
    const [loading, setLoading] = useState(true);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [password, setPassword] = useState("");
    const [error, setError] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [pageError, setPageError] = useState<string | null>(null);
    const [responseModalOpen, setResponseModalOpen] = useState(false);
    const [selectedReportId, setSelectedReportId] = useState<string | null>(null);
    const [responseText, setResponseText] = useState("");
    const [updatingId, setUpdatingId] = useState<string | null>(null);
    const [notification, setNotification] = useState<{ message: string; type: "success" | "error" } | null>(null);
    const supabase = createClient();

    const ADMIN_PASSWORD = "admin123";

    useEffect(() => {
        const auth = localStorage.getItem('admin_authenticated');
        if (auth === 'true') {
            setIsAuthenticated(true);
            loadReports();
        } else {
            setLoading(false);
        }
    }, []);

    const loadReports = async () => {
        setLoading(true);
        try {
            const { data, error } = await supabase
                .from("kb_reports")
                .select("*, articles:article_id(title, slug)")
                .order("created_at", { ascending: false });

            if (error) {
                console.error("❌ Erreur:", error);
                setReports([]);
            } else if (data) {
                const formattedData: Report[] = data.map((item: any) => ({
                    id: item.id,
                    article_id: item.article_id,
                    reason: item.reason,
                    response: item.response || null,
                    status: item.status,
                    created_at: item.created_at,
                    updated_at: item.updated_at,
                    articles: {
                        title: item.articles?.title || "Article supprimé",
                        slug: item.articles?.slug || "",
                    },
                }));
                setReports(formattedData);
            }
        } catch (error) {
            console.error("❌ Erreur:", error);
            setReports([]);
        } finally {
            setLoading(false);
        }
    };

    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault();
        if (password === ADMIN_PASSWORD) {
            setError(false);
            localStorage.setItem('admin_authenticated', 'true');
            setIsAuthenticated(true);
            loadReports();
        } else {
            setError(true);
            setPassword("");
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('admin_authenticated');
        setIsAuthenticated(false);
    };

    const showNotification = (message: string, type: "success" | "error" = "success") => {
        setNotification({ message, type });
        setTimeout(() => setNotification(null), 3000);
    };

    const handleSendResponse = async () => {
        if (!selectedReportId) {
            showNotification(t("report_missing_id") || "❌ Erreur: ID du signalement manquant", "error");
            return;
        }

        if (!responseText.trim()) {
            showNotification(t("write_response") || "❌ Veuillez écrire une réponse", "error");
            return;
        }

        setUpdatingId(selectedReportId);

        try {
            const { error } = await supabase
                .from("kb_reports")
                .update({
                    response: responseText.trim(),
                    status: 'resolved'
                })
                .eq("id", selectedReportId);

            if (error) {
                console.error("❌ Erreur:", error);
                showNotification(t("response_error") || "❌ Erreur: " + error.message, "error");
                setUpdatingId(null);
                return;
            }

            setReports(prevReports =>
                prevReports.map(r =>
                    r.id === selectedReportId
                        ? { ...r, response: responseText.trim(), status: 'resolved' }
                        : r
                )
            );

            setResponseModalOpen(false);
            setSelectedReportId(null);
            setResponseText("");

            await loadReports();

            showNotification(t("response_success") || "✅ Réponse envoyée avec succès", "success");
        } catch (error) {
            console.error("❌ Erreur:", error);
            showNotification(t("response_error_general") || "❌ Erreur lors de l'envoi", "error");
        } finally {
            setUpdatingId(null);
        }
    };

    const handleStatusChange = async (id: string, newStatus: string) => {
        try {
            const { error } = await supabase
                .from("kb_reports")
                .update({
                    status: newStatus
                })
                .eq("id", id);

            if (!error) {
                await loadReports();
                showNotification(t("status_updated") || "✅ Statut mis à jour", "success");
            }
        } catch (error) {
            console.error("❌ Erreur:", error);
            showNotification(t("status_error") || "❌ Erreur lors de la mise à jour", "error");
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm(t("confirm_delete") || 'Voulez-vous vraiment supprimer ce signalement ?')) return;
        try {
            const { error } = await supabase
                .from("kb_reports")
                .delete()
                .eq("id", id);

            if (!error) {
                await loadReports();
                showNotification(t("report_deleted") || "🗑️ Signalement supprimé", "success");
            }
        } catch (error) {
            console.error("❌ Erreur:", error);
            showNotification(t("delete_error") || "❌ Erreur lors de la suppression", "error");
        }
    };

    // ⭐ Fonction pour ouvrir la modale de réponse
    const openResponseModal = (report: Report) => {
        setSelectedReportId(report.id);
        setResponseText(report.response || "");
        setResponseModalOpen(true);
    };

    if (!isAuthenticated) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="w-full max-w-md p-8 bg-card rounded-2xl border border-border shadow-lg">
                    <div className="text-center mb-6">
                        <Lock className="h-12 w-12 text-primary mx-auto mb-3" />
                        <h2 className="text-xl font-bold">{t("restricted_access") || "Accès restreint"}</h2>
                        <p className="text-sm text-muted-foreground">{t("enter_admin_password") || "Entrez le mot de passe administrateur"}</p>
                    </div>
                    <form onSubmit={handleLogin} className="space-y-4">
                        <div className="relative">
                            <input
                                type={showPassword ? "text" : "password"}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder={t("password") || "Mot de passe"}
                                className={`w-full px-4 py-3 rounded-lg border ${error ? 'border-red-500' : 'border-border'} bg-secondary/20`}
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-3 top-1/2 -translate-y-1/2"
                            >
                                {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                            </button>
                        </div>
                        {error && <p className="text-sm text-red-500">{t("incorrect_password") || "❌ Mot de passe incorrect"}</p>}
                        <button type="submit" className="w-full py-3 rounded-lg bg-primary text-white">
                            {t("access") || "Accéder"}
                        </button>
                    </form>
                </div>
            </div>
        );
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center h-[60vh]">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    return (
        <>
            <div className="max-w-4xl mx-auto px-4 py-8">
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-4">
                        <Link href="/support/kb">
                            <ArrowLeft className="h-5 w-5" />
                        </Link>
                        <div>
                            <h1 className="text-2xl font-bold">{t("reports") || "📋 Signalements"}</h1>
                            <p className="text-sm text-muted-foreground">
                                {reports.length} {t("report_total") || "signalement"}{reports.length > 1 ? 's' : ''} {t("total") || "au total"}
                            </p>
                            {language === "fr" && (
                                <p className="text-xs text-muted-foreground">🇫🇷 Traduction automatique</p>
                            )}
                        </div>
                    </div>
                    <button onClick={handleLogout} className="px-4 py-2 rounded-lg bg-red-500/10 text-red-500">
                        {t("logout") || "🔒 Déconnexion"}
                    </button>
                </div>

                {reports.length === 0 ? (
                    <div className="text-center py-12 border rounded-xl">
                        <Flag className="h-16 w-16 mx-auto text-muted-foreground/30" />
                        <h3 className="text-lg font-medium">{t("no_reports") || "Aucun signalement"}</h3>
                        <p className="text-sm text-muted-foreground">{t("no_reports_desc") || "Aucun utilisateur n'a signalé d'article pour le moment."}</p>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {reports.map((report) => (
                            <div key={report.id} className="border rounded-xl p-4 bg-card hover:border-primary/30 transition-all">
                                <div className="flex items-start justify-between">
                                    <ReportItem report={report} />
                                    {report.status === 'pending' && (
                                        <div className="flex flex-col items-end gap-2 ml-4 shrink-0">
                                            <button
                                                onClick={() => openResponseModal(report)}
                                                className="px-3 py-1.5 rounded-lg bg-primary/10 hover:bg-primary/20 text-primary text-xs font-medium flex items-center gap-1.5"
                                            >
                                                <Reply className="h-3.5 w-3.5" />
                                                {t("reply") || "Répondre"}
                                            </button>
                                            <div className="flex gap-1">
                                                <button onClick={() => handleStatusChange(report.id, 'resolved')} className="px-2 py-1 rounded-lg bg-green-500/10 text-green-500 text-xs">
                                                    {t("resolve") || "✅ Résoudre"}
                                                </button>
                                                <button onClick={() => handleStatusChange(report.id, 'rejected')} className="px-2 py-1 rounded-lg bg-red-500/10 text-red-500 text-xs">
                                                    {t("reject") || "❌ Rejeter"}
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* MODALE DE RÉPONSE */}
                {responseModalOpen && (
                    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                        <div className="bg-card rounded-2xl border border-border shadow-2xl p-6 max-w-lg w-full">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-lg font-bold flex items-center gap-2">
                                    <MessageSquare className="h-5 w-5 text-primary" />
                                    {t("reply_to_report") || "Répondre au signalement"}
                                </h3>
                                <button
                                    onClick={() => {
                                        setResponseModalOpen(false);
                                        setSelectedReportId(null);
                                        setResponseText("");
                                    }}
                                >
                                    <X className="h-5 w-5" />
                                </button>
                            </div>

                            <textarea
                                value={responseText}
                                onChange={(e) => setResponseText(e.target.value)}
                                placeholder={t("write_response_placeholder") || "Votre réponse à l'utilisateur..."}
                                className="w-full h-32 p-3 rounded-lg border border-border bg-secondary/20 text-sm resize-none focus:outline-none focus:border-primary/50"
                            />

                            <div className="flex items-center gap-3 mt-4">
                                <button
                                    onClick={handleSendResponse}
                                    className="flex-1 px-4 py-2 rounded-lg bg-primary text-white hover:bg-primary/90 text-sm font-medium flex items-center justify-center gap-2"
                                >
                                    <Send className="h-4 w-4" />
                                    {t("send_response") || "Envoyer la réponse"}
                                </button>
                                <button
                                    onClick={() => {
                                        setResponseModalOpen(false);
                                        setSelectedReportId(null);
                                        setResponseText("");
                                    }}
                                    className="px-4 py-2 rounded-lg bg-secondary/50 hover:bg-secondary text-sm font-medium"
                                >
                                    {t("cancel") || "Annuler"}
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* NOTIFICATION */}
            {notification && (
                <div className={`fixed top-4 right-4 z-[100] px-4 py-3 rounded-xl border shadow-lg max-w-md ${notification.type === "success"
                    ? "bg-green-500/10 border-green-500/30 text-green-500"
                    : "bg-red-500/10 border-red-500/30 text-red-500"
                    }`}>
                    <p className="text-sm font-medium">{notification.message}</p>
                </div>
            )}
        </>
    );
}