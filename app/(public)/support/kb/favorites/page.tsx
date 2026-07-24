"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import {
    ArrowLeft, Bookmark, Clock, Eye, Calendar,
    Trash2, BookOpen, Star, ChevronRight,
    Heart, Share2, Users, Timer
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useLanguage } from "@/lib/useLanguage";

type FavoriteArticle = {
    id: string;
    title: string;
    slug: string;
    addedAt: string;
};

export default function FavoritesPage() {
    const { t, language } = useLanguage();
    const [favorites, setFavorites] = useState<FavoriteArticle[]>([]);
    const [loading, setLoading] = useState(true);

    // ⭐ CHARGER LES FAVORIS
    useEffect(() => {
        const loadFavorites = () => {
            const stored = localStorage.getItem('favorites');
            if (stored) {
                try {
                    const parsed = JSON.parse(stored);
                    setFavorites(parsed);
                } catch (e) {
                    setFavorites([]);
                }
            }
            setLoading(false);
        };

        loadFavorites();

        const handleStorageChange = (e: StorageEvent) => {
            if (e.key === 'favorites') {
                loadFavorites();
            }
        };

        window.addEventListener('storage', handleStorageChange);
        return () => window.removeEventListener('storage', handleStorageChange);
    }, []);

    // ⭐ SUPPRIMER UN FAVORI
    const removeFavorite = (id: string) => {
        const updated = favorites.filter(fav => fav.id !== id);
        setFavorites(updated);
        localStorage.setItem('favorites', JSON.stringify(updated));
    };

    // ⭐ SUPPRIMER TOUS LES FAVORIS
    const clearAllFavorites = () => {
        if (confirm(language === "fr" ? 'Voulez-vous supprimer tous vos favoris ?' : 'Do you want to delete all your favorites?')) {
            setFavorites([]);
            localStorage.setItem('favorites', JSON.stringify([]));
        }
    };

    // ⭐ FORMATER LA DATE
    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString(language === "fr" ? "fr-FR" : "en-US", {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center h-[60vh] gap-3">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
                <p className="text-muted-foreground">
                    {language === "fr" ? "Chargement des favoris..." : "Loading favorites..."}
                </p>
            </div>
        );
    }

    // ⭐ TEXTE DU TITRE ET DU COMPTEUR
    const titleText = language === "fr" ? "Mes favoris" : "My favorites";
    const countText = language === "fr"
        ? `${favorites.length} ${favorites.length > 1 ? 'articles favoris' : 'article favori'}`
        : `${favorites.length} ${favorites.length > 1 ? 'favorite articles' : 'favorite article'}`;

    return (
        <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
            {/* En-tête */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-bold text-foreground flex items-center gap-3">
                        <Heart className="h-8 w-8 text-rose-500 fill-rose-500" />
                        {titleText}
                    </h1>
                    <p className="text-sm text-muted-foreground mt-1">{countText}</p>
                    {language === "fr" && (
                        <p className="mt-1 text-xs text-muted-foreground">🇫🇷 Traduction automatique</p>
                    )}
                </div>

                <div className="flex items-center gap-3">
                    <Link
                        href="/support/kb"
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-secondary/50 hover:bg-secondary text-sm font-medium text-foreground transition-colors"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        {language === "fr" ? "Retour à la KB" : "Back to KB"}
                    </Link>

                    {favorites.length > 0 && (
                        <button
                            onClick={clearAllFavorites}
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-500 text-sm font-medium transition-colors"
                        >
                            <Trash2 className="h-4 w-4" />
                            {language === "fr" ? "Tout supprimer" : "Delete all"}
                        </button>
                    )}
                </div>
            </div>

            {/* Liste des favoris */}
            {favorites.length === 0 ? (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center py-16 border rounded-xl bg-card"
                >
                    <div className="bg-secondary/30 rounded-full w-24 h-24 flex items-center justify-center mx-auto mb-4">
                        <Bookmark className="h-12 w-12 text-muted-foreground/40" />
                    </div>
                    <h3 className="text-lg font-semibold text-foreground">
                        {language === "fr" ? "Aucun favori" : "No favorites"}
                    </h3>
                    <p className="text-sm text-muted-foreground mt-1">
                        {language === "fr"
                            ? "Vous n'avez pas encore ajouté d'articles à vos favoris."
                            : "You haven't added any articles to your favorites yet."}
                    </p>
                    <Link
                        href="/support/kb"
                        className="inline-flex items-center gap-2 mt-4 px-4 py-2 rounded-lg bg-primary text-white text-sm font-medium hover:bg-primary/90 transition-colors"
                    >
                        <BookOpen className="h-4 w-4" />
                        {language === "fr" ? "Explorer la base de connaissances" : "Explore the knowledge base"}
                    </Link>
                </motion.div>
            ) : (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="space-y-3"
                >
                    {favorites.map((fav, index) => (
                        <motion.div
                            key={fav.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.05 }}
                            className="group flex items-center justify-between p-4 rounded-xl border border-border bg-card hover:border-primary/30 hover:shadow-lg transition-all duration-300"
                        >
                            <Link
                                href={`/support/kb/${fav.slug}`}
                                className="flex-1 min-w-0"
                            >
                                <div className="flex items-start gap-3">
                                    <div className="bg-amber-500/10 rounded-lg p-2 mt-0.5">
                                        <Bookmark className="h-5 w-5 text-amber-500 fill-amber-500" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <h4 className="text-sm font-medium text-foreground group-hover:text-primary transition-colors truncate">
                                            {fav.title}
                                        </h4>
                                        <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                                            <span className="flex items-center gap-1">
                                                <Calendar className="h-3 w-3" />
                                                {language === "fr" ? "Ajouté le" : "Added on"} {formatDate(fav.addedAt)}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </Link>

                            <div className="flex items-center gap-2 ml-4">
                                <Link
                                    href={`/support/kb/${fav.slug}`}
                                    className="p-2 rounded-lg bg-secondary/30 hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors"
                                >
                                    <ChevronRight className="h-4 w-4" />
                                </Link>
                                <button
                                    onClick={() => removeFavorite(fav.id)}
                                    className="p-2 rounded-lg bg-secondary/30 hover:bg-red-500/10 text-muted-foreground hover:text-red-500 transition-colors"
                                >
                                    <Trash2 className="h-4 w-4" />
                                </button>
                            </div>
                        </motion.div>
                    ))}

                    {/* Statistiques */}
                    <div className="mt-6 p-4 rounded-xl border border-border bg-card">
                        <div className="grid grid-cols-3 gap-4 text-center">
                            <div>
                                <p className="text-2xl font-bold text-foreground">{favorites.length}</p>
                                <p className="text-xs text-muted-foreground">
                                    {language === "fr" ? "Articles" : "Articles"}
                                </p>
                            </div>
                            <div>
                                <p className="text-2xl font-bold text-foreground">⭐</p>
                                <p className="text-xs text-muted-foreground">
                                    {language === "fr" ? "Favoris" : "Favorites"}
                                </p>
                            </div>
                            <div>
                                <p className="text-2xl font-bold text-foreground">📚</p>
                                <p className="text-xs text-muted-foreground">
                                    {language === "fr" ? "À lire" : "To read"}
                                </p>
                            </div>
                        </div>
                    </div>
                </motion.div>
            )}
        </div>
    );
}