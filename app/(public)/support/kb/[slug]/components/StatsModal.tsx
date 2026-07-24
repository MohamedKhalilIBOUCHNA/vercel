"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
    X, Users, Timer, Eye, Star,
    Clock, Calendar, Tag, BookOpen,
    Activity, BarChart3, Zap, Award, Crown, Flame,
    Play, Share2, Bookmark, Flag, AlertCircle,
    ChevronDown, ChevronUp, ThumbsUp, ThumbsDown,
    Link as LinkIcon, CheckCircle, Heart, MessageCircle,
    Send, Download, Printer, ExternalLink, Copy
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useLanguage } from "@/lib/useLanguage";

type StatsModalProps = {
    isOpen: boolean;
    onClose: () => void;
    stats: {
        totalWatchTime: number;
        viewerCount: number;
        viewCount: number;
        helpfulCount: number;
        notHelpfulCount: number;
        createdAt: string;
        updatedAt: string;
        categoryName: string;
        tags: string[];
        version: string;
        difficulty: string;
        userSeconds: number;
        articleId: string;
        articleTitle: string;
        articleSlug: string;
    };
};

// ════════════════════════════════════════════════════════════
// FORMATAGE DU TEMPS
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
// COMPOSANT BADGE DE DIFFICULTÉ
// ════════════════════════════════════════════════════════════
const DifficultyBadge = ({ difficulty }: { difficulty: string }) => {
    const { t } = useLanguage();
    const config: Record<string, { label: string; color: string }> = {
        beginner: { label: t("beginner") || "Débutant", color: "bg-green-500/20 text-green-500 border-green-500/30" },
        intermediate: { label: t("intermediate") || "Intermédiaire", color: "bg-amber-500/20 text-amber-500 border-amber-500/30" },
        advanced: { label: t("advanced") || "Avancé", color: "bg-rose-500/20 text-rose-500 border-rose-500/30" },
    };

    const { label, color } = config[difficulty] || config.beginner;

    return (
        <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium border ${color}`}>
            <AlertCircle className="h-3 w-3" />
            {label}
        </span>
    );
};

// ════════════════════════════════════════════════════════════
// COMPOSANT STATS CARD
// ════════════════════════════════════════════════════════════
const StatsCard = ({
    icon: Icon,
    value,
    label,
    color,
    delay
}: {
    icon: any;
    value: string | number;
    label: string;
    color: string;
    delay: number
}) => {
    const [count, setCount] = useState(0);

    useEffect(() => {
        if (typeof value === "number") {
            const duration = 1000;
            const steps = 30;
            const stepValue = value / steps;
            let current = 0;
            const timer = setTimeout(() => {
                const interval = setInterval(() => {
                    current += stepValue;
                    if (current >= value) {
                        setCount(value);
                        clearInterval(interval);
                    } else {
                        setCount(Math.floor(current));
                    }
                }, duration / steps);
                return () => clearInterval(interval);
            }, delay);
            return () => clearTimeout(timer);
        }
    }, [value, delay]);

    return (
        <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: delay / 1000, duration: 0.4, type: "spring" }}
            className={`bg-gradient-to-br ${color} rounded-xl p-4 text-center backdrop-blur-sm border border-white/10`}
        >
            <Icon className="h-5 w-5 text-white/70 mx-auto mb-1" />
            <div className="text-xl font-bold text-white">
                {typeof value === "number" ? count : value}
            </div>
            <div className="text-[10px] text-white/60 uppercase tracking-wider">{label}</div>
        </motion.div>
    );
};

// ════════════════════════════════════════════════════════════
// COMPOSANT PROGRESS BAR
// ════════════════════════════════════════════════════════════
const AnimatedProgressBar = ({
    progress,
    color
}: {
    progress: number;
    color: string
}) => {
    const [width, setWidth] = useState(0);

    useEffect(() => {
        setTimeout(() => setWidth(Math.min(progress, 100)), 300);
    }, [progress]);

    return (
        <div className="w-full h-2 bg-secondary/30 rounded-full overflow-hidden">
            <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${width}%` }}
                transition={{ duration: 1.5, ease: "easeOut" }}
                className={`h-full rounded-full ${color}`}
            />
        </div>
    );
};

// ════════════════════════════════════════════════════════════
// COMPOSANT SHARE MENU
// ════════════════════════════════════════════════════════════
const ShareMenu = ({ title, url }: { title: string; url: string }) => {
    const { t } = useLanguage();
    const [isOpen, setIsOpen] = useState(false);
    const [copied, setCopied] = useState(false);

    const shareLinks = [
        { name: "Twitter", icon: "🐦", url: `https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}` },
        { name: "Facebook", icon: "📘", url: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}` },
        { name: "LinkedIn", icon: "💼", url: `https://www.linkedin.com/sharing/share-offscreen/?url=${encodeURIComponent(url)}` },
        { name: "WhatsApp", icon: "💬", url: `https://wa.me/?text=${encodeURIComponent(title + " " + url)}` },
        { name: "Email", icon: "✉️", url: `mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(url)}` },
    ];

    const copyLink = async () => {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="relative">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-secondary/50 hover:bg-secondary text-xs font-medium text-foreground transition-colors"
            >
                <Share2 className="h-3.5 w-3.5" />
                {t("share") || "Partager"}
            </button>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: -10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -10, scale: 0.95 }}
                        className="absolute left-0 mt-2 w-64 bg-card rounded-xl border border-border shadow-lg p-3 z-50"
                    >
                        <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider mb-2">
                            {t("share_on") || "Partager sur"}
                        </p>
                        <div className="grid grid-cols-3 gap-1">
                            {shareLinks.map((link) => (
                                <a
                                    key={link.name}
                                    href={link.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    onClick={() => setIsOpen(false)}
                                    className="flex flex-col items-center gap-1 px-2 py-2 rounded-lg hover:bg-secondary/50 transition-colors"
                                >
                                    <span className="text-lg">{link.icon}</span>
                                    <span className="text-[10px] text-muted-foreground">{link.name}</span>
                                </a>
                            ))}
                        </div>
                        <button
                            onClick={copyLink}
                            className="flex items-center justify-center gap-2 w-full mt-2 px-3 py-1.5 rounded-lg hover:bg-secondary/50 transition-colors text-xs text-muted-foreground border-t border-border/50 pt-2"
                        >
                            {copied ? <CheckCircle className="h-3.5 w-3.5 text-green-500" /> : <Copy className="h-3.5 w-3.5" />}
                            {copied ? t("copied") || "Copié !" : t("copy_link") || "Copier le lien"}
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

// ════════════════════════════════════════════════════════════
// COMPOSANT FEEDBACK
// ════════════════════════════════════════════════════════════
const FeedbackSection = ({
    helpfulCount,
    notHelpfulCount,
    onVote
}: {
    helpfulCount: number;
    notHelpfulCount: number;
    onVote: (type: "helpful" | "not-helpful") => void;
}) => {
    const { t } = useLanguage();
    const [voted, setVoted] = useState<"helpful" | "not-helpful" | null>(null);
    const [showThanks, setShowThanks] = useState(false);

    const handleVote = (type: "helpful" | "not-helpful") => {
        if (voted) return;
        setVoted(type);
        onVote(type);
        setShowThanks(true);
        setTimeout(() => setShowThanks(false), 3000);
    };

    return (
        <div className="bg-secondary/20 rounded-xl p-4 mt-4">
            <p className="text-xs font-medium text-muted-foreground text-center mb-3">
                {t("helpful_question") || "Cet article vous a-t-il été utile ?"}
            </p>
            <div className="flex items-center justify-center gap-4">
                <button
                    onClick={() => handleVote("helpful")}
                    disabled={!!voted}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${voted === "helpful"
                        ? "bg-green-500/20 text-green-500"
                        : "bg-secondary/50 hover:bg-secondary text-muted-foreground hover:text-foreground"
                        }`}
                >
                    <ThumbsUp className="h-4 w-4" />
                    {t("useful") || "Utile"} ({helpfulCount})
                </button>
                <button
                    onClick={() => handleVote("not-helpful")}
                    disabled={!!voted}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${voted === "not-helpful"
                        ? "bg-red-500/20 text-red-500"
                        : "bg-secondary/50 hover:bg-secondary text-muted-foreground hover:text-foreground"
                        }`}
                >
                    <ThumbsDown className="h-4 w-4" />
                    {t("not_useful") || "Pas utile"} ({notHelpfulCount})
                </button>
            </div>
            {showThanks && (
                <motion.p
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center text-xs text-green-500 mt-2"
                >
                    {t("thanks_feedback") || "Merci pour votre retour ! 🙏"}
                </motion.p>
            )}
        </div>
    );
};

// ════════════════════════════════════════════════════════════
// COMPOSANT PRINCIPAL
// ════════════════════════════════════════════════════════════
export default function StatsModal({ isOpen, onClose, stats }: StatsModalProps) {
    const { t } = useLanguage();
    const router = useRouter();
    const [isVisible, setIsVisible] = useState(false);
    const [isExpanded, setIsExpanded] = useState(false);
    const [isFavorite, setIsFavorite] = useState(false);
    const [isReported, setIsReported] = useState(false);
    const [showFavoriteToast, setShowFavoriteToast] = useState(false);
    const [showReportedToast, setShowReportedToast] = useState(false);
    const [showReportModal, setShowReportModal] = useState(false);
    const [reportReason, setReportReason] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    const totalVotes = stats.helpfulCount + stats.notHelpfulCount;
    const rating = totalVotes > 0 ? (stats.helpfulCount / totalVotes * 5) : 0;
    const avgTime = Math.max(stats.totalWatchTime / stats.viewerCount, 60);
    const progress = Math.min((stats.userSeconds / avgTime) * 100, 100);

    // ⭐ VÉRIFIER SI L'ARTICLE EST DÉJÀ EN FAVORI
    useEffect(() => {
        const favorites = JSON.parse(localStorage.getItem("favorites") || "[]");
        setIsFavorite(favorites.some((fav: any) => fav.id === stats.articleId));
    }, [stats.articleId]);

    // ⭐ FONCTION POUR AJOUTER/RETIRER DES FAVORIS
    const toggleFavorite = () => {
        const favorites = JSON.parse(localStorage.getItem("favorites") || "[]");
        const index = favorites.findIndex((fav: any) => fav.id === stats.articleId);

        if (index !== -1) {
            favorites.splice(index, 1);
            setIsFavorite(false);
            setShowFavoriteToast(true);
            setTimeout(() => setShowFavoriteToast(false), 2000);
        } else {
            favorites.push({
                id: stats.articleId,
                title: stats.articleTitle,
                slug: stats.articleSlug,
                addedAt: new Date().toISOString()
            });
            setIsFavorite(true);
            setShowFavoriteToast(true);
            setTimeout(() => setShowFavoriteToast(false), 3000);
        }

        localStorage.setItem("favorites", JSON.stringify(favorites));
    };

    // ⭐ FONCTION POUR SIGNALER (AVEC API)
    const handleReport = async () => {
        if (!reportReason.trim()) {
            alert(t("describe_problem") || "Veuillez décrire le problème");
            return;
        }

        if (reportReason.trim().length < 3) {
            alert(t("describe_problem_min") || "Veuillez décrire le problème plus précisément (minimum 3 caractères)");
            return;
        }

        setIsSubmitting(true);

        try {
            const response = await fetch("/api/kb/report", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    articleId: stats.articleId,
                    reason: reportReason.trim(),
                }),
            });

            const result = await response.json();

            if (result.success) {
                setIsReported(true);
                setShowReportedToast(true);
                setShowReportModal(false);
                setReportReason("");
                setTimeout(() => setShowReportedToast(false), 3000);
            } else {
                alert("❌ " + (result.error || t("error_sending") || "Erreur lors de l'envoi"));
            }
        } catch (error) {
            console.error("Erreur:", error);
            alert("❌ " + t("connection_error") || "Erreur de connexion au serveur");
        } finally {
            setIsSubmitting(false);
        }
    };

    // ⭐ FONCTION POUR CONTINUER LA LECTURE
    const handleContinueReading = () => {
        onClose();
        const contentElement = document.querySelector(".prose");
        if (contentElement) {
            contentElement.scrollIntoView({ behavior: "smooth", block: "start" });
        }
    };

    // ⭐ FONCTION POUR IMPRIMER UNIQUEMENT L'ARTICLE
    const handlePrint = () => {
        const printWindow = window.open("", "_blank", "width=800,height=600");
        if (!printWindow) {
            alert(t("allow_popups") || "Veuillez autoriser les popups pour imprimer");
            return;
        }

        const articleContent = document.querySelector(".prose");
        const articleTitle = stats.articleTitle;
        const articleDate = new Date(stats.createdAt).toLocaleDateString();

        if (!articleContent) {
            alert(t("content_not_found") || "Contenu de l'article non trouvé");
            return;
        }

        printWindow.document.write(`
            <!DOCTYPE html>
            <html>
            <head>
                <title>${articleTitle}</title>
                <style>
                    body {
                        font-family: 'Georgia', 'Times New Roman', serif;
                        max-width: 800px;
                        margin: 40px auto;
                        padding: 20px;
                        color: #1a1a1a;
                        line-height: 1.8;
                        font-size: 14px;
                    }
                    .article-header {
                        border-bottom: 2px solid #e5e7eb;
                        padding-bottom: 20px;
                        margin-bottom: 30px;
                    }
                    .article-title {
                        font-size: 28px;
                        font-weight: bold;
                        margin-bottom: 10px;
                        color: #111827;
                    }
                    .article-meta {
                        font-size: 12px;
                        color: #6b7280;
                        display: flex;
                        gap: 20px;
                        flex-wrap: wrap;
                    }
                    .article-content {
                        font-size: 14px;
                        line-height: 1.8;
                    }
                    .article-content h1 { font-size: 24px; margin-top: 25px; margin-bottom: 15px; }
                    .article-content h2 { font-size: 20px; margin-top: 20px; margin-bottom: 12px; }
                    .article-content h3 { font-size: 18px; margin-top: 18px; margin-bottom: 10px; }
                    .article-content p { margin-bottom: 12px; }
                    .article-content ul, .article-content ol { margin: 10px 0 10px 25px; }
                    .article-content li { margin-bottom: 5px; }
                    .article-content code {
                        background: #f3f4f6;
                        padding: 2px 6px;
                        border-radius: 4px;
                        font-family: 'Courier New', monospace;
                        font-size: 13px;
                    }
                    .article-content pre {
                        background: #f3f4f6;
                        padding: 15px;
                        border-radius: 8px;
                        overflow-x: auto;
                        font-size: 13px;
                    }
                    .article-content blockquote {
                        border-left: 4px solid #e5e7eb;
                        padding-left: 20px;
                        margin: 15px 0;
                        color: #4b5563;
                    }
                    .article-content img {
                        max-width: 100%;
                        height: auto;
                        border-radius: 8px;
                    }
                    .article-content table {
                        width: 100%;
                        border-collapse: collapse;
                        margin: 15px 0;
                    }
                    .article-content th, .article-content td {
                        border: 1px solid #e5e7eb;
                        padding: 8px 12px;
                        text-align: left;
                    }
                    .article-content th { background: #f3f4f6; }
                    .article-footer {
                        margin-top: 40px;
                        padding-top: 20px;
                        border-top: 2px solid #e5e7eb;
                        font-size: 11px;
                        color: #9ca3af;
                        text-align: center;
                    }
                    .article-tags {
                        display: flex;
                        gap: 8px;
                        flex-wrap: wrap;
                        margin-top: 20px;
                    }
                    .article-tags span {
                        background: #f3f4f6;
                        padding: 4px 12px;
                        border-radius: 20px;
                        font-size: 11px;
                        color: #4b5563;
                    }
                    .print-button {
                        display: block;
                        width: 100%;
                        padding: 12px;
                        background: #2563eb;
                        color: white;
                        border: none;
                        border-radius: 8px;
                        font-size: 16px;
                        font-weight: 600;
                        cursor: pointer;
                        margin: 20px 0;
                    }
                    .print-button:hover { background: #1d4ed8; }
                    @media print {
                        .no-print { display: none !important; }
                        body { margin: 20px; font-size: 12px; }
                        .article-title { font-size: 22px; }
                    }
                </style>
            </head>
            <body>
                <button class="print-button no-print" onclick="window.print()">${t("print") || "🖨️ Imprimer"}</button>
                <button class="no-print" onclick="window.close()" style="display:block; margin-bottom:20px; padding:8px 16px; background:#e5e7eb; border:none; border-radius:6px; cursor:pointer;">${t("close") || "❌ Fermer"}</button>

                <div class="article-header">
                    <h1 class="article-title">${articleTitle}</h1>
                    <div class="article-meta">
                        <span>📅 ${articleDate}</span>
                        <span>📖 ${formatTime(stats.totalWatchTime)} ${t("reading_time") || "de lecture"}</span>
                        <span>👁️ ${stats.viewCount} ${t("views") || "vues"}</span>
                        <span>⭐ ${rating.toFixed(1)}/5</span>
                        <span>🏷️ ${stats.categoryName}</span>
                    </div>
                    ${stats.tags.length > 0 ? `<div class="article-tags">${stats.tags.map(tag => `<span>#${tag}</span>`).join("")}</div>` : ""}
                </div>

                <div class="article-content">
                    ${articleContent.innerHTML}
                </div>

                <div class="article-footer">
                    <p>${t("printed_from") || "Imprimé depuis"} ${window.location.href}</p>
                    <p>${new Date().toLocaleString()}</p>
                </div>

                <button class="print-button no-print" onclick="window.print()">${t("print") || "🖨️ Imprimer"}</button>
                <button class="no-print" onclick="window.close()" style="display:block; margin-top:10px; padding:8px 16px; background:#e5e7eb; border:none; border-radius:6px; cursor:pointer;">${t("close") || "❌ Fermer"}</button>
            </body>
            </html>
        `);

        printWindow.document.close();
    };

    // ⭐ FONCTION POUR COPIER LE LIEN
    const handleCopyLink = async () => {
        try {
            await navigator.clipboard.writeText(window.location.href);
            alert(t("link_copied") || "Lien copié !");
        } catch (err) {
            console.error("Erreur:", err);
        }
    };

    // ⭐ GESTION DU VOTE
    const handleVote = async (type: "helpful" | "not-helpful") => {
        try {
            const response = await fetch("/api/kb/vote", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ articleId: stats.articleId, voteType: type }),
            });
            const result = await response.json();
            if (result.success) {
                console.log("Vote enregistré:", type);
            }
        } catch (error) {
            console.error("Error voting:", error);
        }
    };

    useEffect(() => {
        if (isOpen) {
            setIsVisible(true);
            document.body.style.overflow = "hidden";
        } else {
            document.body.style.overflow = "auto";
            setTimeout(() => setIsVisible(false), 300);
        }
    }, [isOpen]);

    if (!isVisible && !isOpen) return null;

    return (
        <AnimatePresence>
            {(isOpen || isVisible) && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="absolute inset-0 bg-black/60 backdrop-blur-md"
                    />

                    <motion.div
                        initial={{ scale: 0.8, y: 50, opacity: 0 }}
                        animate={{ scale: 1, y: 0, opacity: 1 }}
                        exit={{ scale: 0.8, y: 50, opacity: 0 }}
                        transition={{ type: "spring", damping: 25, stiffness: 300 }}
                        className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-gradient-to-br from-card via-card to-primary/5 rounded-2xl border border-border shadow-2xl p-6"
                    >
                        <button
                            onClick={onClose}
                            className="absolute top-4 right-4 p-2 rounded-full bg-secondary/50 hover:bg-secondary text-muted-foreground hover:text-foreground transition-all duration-300"
                        >
                            <X className="h-5 w-5" />
                        </button>

                        <div className="mb-6">
                            <motion.h2
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                className="text-2xl font-bold text-foreground flex items-center gap-2"
                            >
                                <BarChart3 className="h-6 w-6 text-primary" />
                                {t("reading_stats") || "Lecture & Statistiques"}
                            </motion.h2>
                            <motion.p
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.1 }}
                                className="text-sm text-muted-foreground"
                            >
                                {t("stats_overview") || "Vue d'ensemble des performances de cet article"}
                            </motion.p>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
                            <StatsCard icon={Users} value={stats.viewerCount} label={t("readers") || "Lecteurs"} color="from-blue-500/80 to-blue-600/80" delay={0} />
                            <StatsCard icon={Timer} value={formatTime(stats.totalWatchTime)} label={t("total_time") || "Temps total"} color="from-emerald-500/80 to-emerald-600/80" delay={100} />
                            <StatsCard icon={Eye} value={stats.viewCount} label={t("views") || "Vues"} color="from-purple-500/80 to-purple-600/80" delay={200} />
                            <StatsCard icon={Star} value={rating.toFixed(1)} label={t("average_rating") || "Note moyenne"} color="from-amber-500/80 to-amber-600/80" delay={300} />
                        </div>

                        <div className="bg-secondary/20 rounded-xl p-4 mb-6">
                            <div className="flex items-center justify-between mb-3">
                                <div className="flex items-center gap-2">
                                    <Activity className="h-4 w-4 text-primary" />
                                    <span className="text-sm font-medium text-foreground">{t("reading_progress") || "Progression de lecture"}</span>
                                </div>
                                <span className="text-xs text-muted-foreground">
                                    {formatTimeShort(stats.userSeconds)} / {formatTime(avgTime)}
                                </span>
                            </div>
                            <AnimatedProgressBar progress={progress} color="bg-gradient-to-r from-primary to-emerald-400" />
                            <div className="flex justify-between mt-2 text-xs text-muted-foreground">
                                <span>{t("time_remaining") || "Temps restant"} : {formatTime(Math.max(avgTime - stats.userSeconds, 0))}</span>
                                <span>{t("goal") || "Objectif"} : {formatTime(avgTime)}</span>
                            </div>
                        </div>

                        <div className="flex items-center gap-2 mb-4">
                            <span className="text-xs text-muted-foreground">{t("difficulty") || "Difficulté :"}</span>
                            <DifficultyBadge difficulty={stats.difficulty} />
                            <span className="text-xs text-muted-foreground ml-auto">
                                {t("article_for") || "Article adapté aux"} {stats.difficulty === "beginner" ? t("beginners") || "débutants" : stats.difficulty === "intermediate" ? t("intermediate_users") || "intermédiaires" : t("experts") || "experts"}
                            </span>
                        </div>

                        <button
                            onClick={() => setIsExpanded(!isExpanded)}
                            className="flex items-center justify-between w-full text-sm text-muted-foreground hover:text-foreground transition-colors py-2 border-t border-border/50"
                        >
                            <span>{t("more_details") || "Plus de détails"}</span>
                            {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                        </button>

                        {isExpanded && (
                            <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: "auto" }}
                                exit={{ opacity: 0, height: 0 }}
                                className="grid grid-cols-2 gap-2 mt-3 text-xs"
                            >
                                <div><span className="text-muted-foreground">{t("published_on") || "Publié le"}</span><p className="font-medium text-foreground">{new Date(stats.createdAt).toLocaleDateString()}</p></div>
                                <div><span className="text-muted-foreground">{t("updated_on") || "Mise à jour"}</span><p className="font-medium text-foreground">{new Date(stats.updatedAt).toLocaleDateString()}</p></div>
                                <div><span className="text-muted-foreground">{t("category") || "Catégorie"}</span><p className="font-medium text-foreground">{stats.categoryName}</p></div>
                                <div><span className="text-muted-foreground">{t("version") || "Version"}</span><p className="font-medium text-foreground">{stats.version}</p></div>
                                <div className="col-span-2"><span className="text-muted-foreground">{t("tags") || "Tags"}</span><p className="font-medium text-foreground">{stats.tags.slice(0, 5).join(", ")}</p></div>
                            </motion.div>
                        )}

                        <FeedbackSection helpfulCount={stats.helpfulCount} notHelpfulCount={stats.notHelpfulCount} onVote={handleVote} />

                        <div className="flex flex-wrap gap-2 mt-4">
                            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary/10 text-primary text-xs font-medium border border-primary/20">
                                <Zap className="h-3 w-3" />
                                {stats.difficulty === "beginner" ? t("beginner") || "Débutant" : stats.difficulty === "intermediate" ? t("intermediate") || "Intermédiaire" : t("advanced") || "Avancé"}
                            </span>
                            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-500/10 text-amber-500 text-xs font-medium border border-amber-500/20">
                                <Flame className="h-3 w-3" />
                                {stats.viewerCount > 10 ? t("popular") || "Populaire" : t("new") || "Nouveau"}
                            </span>
                            {rating > 4 && (
                                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500/10 text-emerald-500 text-xs font-medium border border-emerald-500/20">
                                    <Crown className="h-3 w-3" />
                                    {t("top_rated") || "Top note"}
                                </span>
                            )}
                            {stats.viewCount > 1000 && (
                                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-purple-500/10 text-purple-500 text-xs font-medium border border-purple-500/20">
                                    <Award className="h-3 w-3" />
                                    {t("trending") || "Tendance"}
                                </span>
                            )}
                        </div>

                        {stats.tags.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 pt-3 border-t border-border/50">
                                {stats.tags.map((tag: string) => (
                                    <span key={tag} className="px-2 py-0.5 rounded-full bg-secondary/50 text-[10px] text-muted-foreground">#{tag}</span>
                                ))}
                            </div>
                        )}

                        <div className="flex flex-wrap items-center gap-2 mt-4 pt-3 border-t border-border/50">
                            <button
                                onClick={handleContinueReading}
                                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary text-white hover:bg-primary/90 text-xs font-medium transition-colors"
                            >
                                <Play className="h-3.5 w-3.5" />
                                {t("continue_reading") || "Continuer la lecture"}
                            </button>

                            <ShareMenu title={stats.articleTitle} url={typeof window !== "undefined" ? window.location.href : ""} />

                            <div className="relative">
                                <button
                                    onClick={toggleFavorite}
                                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-300 ${isFavorite ? "bg-amber-500/20 text-amber-500 hover:bg-amber-500/30" : "bg-secondary/50 hover:bg-secondary text-foreground hover:scale-105"
                                        }`}
                                >
                                    <Bookmark className={`h-3.5 w-3.5 transition-all duration-300 ${isFavorite ? "fill-amber-500 scale-110" : ""}`} />
                                    {isFavorite ? t("favorite") || "Favori ✓" : t("add_favorite") || "Ajouter aux favoris"}
                                </button>
                                {showFavoriteToast && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 10, scale: 0.8 }}
                                        animate={{ opacity: 1, y: 0, scale: 1 }}
                                        exit={{ opacity: 0, y: 10, scale: 0.8 }}
                                        className={`absolute left-0 mt-2 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap z-50 ${isFavorite ? "bg-amber-500/20 text-amber-500 border border-amber-500/30" : "bg-muted text-muted-foreground border border-border"
                                            }`}
                                    >
                                        {isFavorite ? t("added_favorite") || "✅ Ajouté aux favoris !" : t("removed_favorite") || "❌ Retiré des favoris"}
                                    </motion.div>
                                )}
                            </div>

                            <div className="relative">
                                <button
                                    onClick={() => setShowReportModal(true)}
                                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${isReported ? "bg-red-500/20 text-red-500" : "bg-secondary/50 hover:bg-secondary text-foreground"
                                        }`}
                                >
                                    <Flag className={`h-3.5 w-3.5 ${isReported ? "fill-red-500" : ""}`} />
                                    {isReported ? t("reported") || "Signalé ✓" : t("report") || "Signaler"}
                                </button>
                                {showReportedToast && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 10, scale: 0.8 }}
                                        animate={{ opacity: 1, y: 0, scale: 1 }}
                                        exit={{ opacity: 0, y: 10, scale: 0.8 }}
                                        className="absolute left-0 mt-2 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap z-50 bg-red-500/20 text-red-500 border border-red-500/30"
                                    >
                                        {isReported ? t("report_sent") || "✅ Signalement envoyé" : t("report_cancelled") || "❌ Signalement annulé"}
                                    </motion.div>
                                )}
                            </div>

                            <button
                                onClick={handleCopyLink}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-secondary/50 hover:bg-secondary text-xs font-medium text-foreground transition-colors"
                            >
                                <LinkIcon className="h-3.5 w-3.5" />
                                {t("copy_link") || "Copier le lien"}
                            </button>

                            <button
                                onClick={handlePrint}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-secondary/50 hover:bg-secondary text-xs font-medium text-foreground transition-colors"
                            >
                                <Printer className="h-3.5 w-3.5" />
                                {t("print") || "Imprimer"}
                            </button>
                        </div>

                        {/* MODALE DE SIGNALEMENT */}
                        <AnimatePresence>
                            {showReportModal && (
                                <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                                    <motion.div
                                        initial={{ scale: 0.8, opacity: 0 }}
                                        animate={{ scale: 1, opacity: 1 }}
                                        exit={{ scale: 0.8, opacity: 0 }}
                                        className="bg-card rounded-2xl border border-border shadow-2xl p-6 max-w-md w-full"
                                    >
                                        <h3 className="text-lg font-bold text-foreground mb-2">{t("report_problem") || "Signaler un problème"}</h3>
                                        <p className="text-sm text-muted-foreground mb-4">
                                            {t("describe_problem") || "Décrivez le problème que vous avez rencontré avec cet article."}
                                        </p>
                                        <textarea
                                            value={reportReason}
                                            onChange={(e) => setReportReason(e.target.value)}
                                            placeholder={t("describe_problem_placeholder") || "Décrivez le problème..."}
                                            className="w-full h-24 p-3 rounded-lg border border-border bg-secondary/20 text-foreground text-sm resize-none focus:outline-none focus:border-primary/50"
                                        />
                                        <div className="flex items-center gap-3 mt-4">
                                            <button
                                                onClick={handleReport}
                                                disabled={isSubmitting}
                                                className={`flex-1 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${isSubmitting
                                                    ? "bg-gray-500 text-white cursor-not-allowed"
                                                    : "bg-red-500 text-white hover:bg-red-600"
                                                    }`}
                                            >
                                                {isSubmitting ? t("sending") || "Envoi..." : t("send") || "Envoyer"}
                                            </button>
                                            <button
                                                onClick={() => setShowReportModal(false)}
                                                className="flex-1 px-4 py-2 rounded-lg bg-secondary/50 hover:bg-secondary text-sm font-medium text-foreground transition-colors"
                                            >
                                                {t("cancel") || "Annuler"}
                                            </button>
                                        </div>
                                    </motion.div>
                                </div>
                            )}
                        </AnimatePresence>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
}