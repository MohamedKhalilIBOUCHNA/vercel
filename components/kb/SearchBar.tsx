"use client";

import { useState, useRef, useEffect } from 'react';
import { Search, X, Loader2, Sparkles } from 'lucide-react';
import { useSearch } from '@/hooks/useSearch';
import Link from 'next/link';

export function SearchBar() {
    const [isOpen, setIsOpen] = useState(false);
    const { query, setQuery, results, suggestions, loading, total } = useSearch();
    const inputRef = useRef<HTMLInputElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    // Surligner les mots trouvés
    const highlightText = (text: string, query: string) => {
        if (!query || !text) return text;
        const parts = text.split(new RegExp(`(${query})`, 'gi'));
        return parts.map((part, i) =>
            part.toLowerCase() === query.toLowerCase() ? (
                <mark key={i} className="bg-yellow-200/60 dark:bg-yellow-400/30 text-foreground px-0.5 rounded">
                    {part}
                </mark>
            ) : (
                part
            )
        );
    };

    // Fermer au clic en dehors
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Fermer avec la touche Escape
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                setIsOpen(false);
                inputRef.current?.blur();
            }
        };
        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, []);

    return (
        <div ref={containerRef} className="relative w-full max-w-2xl mx-auto">
            <div className="relative group">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground transition-colors group-focus-within:text-primary" />
                <input
                    ref={inputRef}
                    type="text"
                    value={query}
                    onChange={(e) => {
                        setQuery(e.target.value);
                        setIsOpen(true);
                    }}
                    onFocus={() => setIsOpen(true)}
                    placeholder="Rechercher des articles, guides et FAQ..."
                    className="w-full h-12 rounded-xl border border-border bg-card pl-12 pr-10 text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition-all"
                />
                {query && (
                    <button
                        onClick={() => {
                            setQuery('');
                            setIsOpen(false);
                            inputRef.current?.focus();
                        }}
                        className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full hover:bg-secondary transition-colors"
                    >
                        <X className="h-4 w-4 text-muted-foreground" />
                    </button>
                )}
            </div>

            {/* Résultats */}
            {isOpen && (query.length >= 2) && (
                <div className="absolute top-full mt-2 w-full bg-card border border-border rounded-xl shadow-2xl overflow-hidden z-50 max-h-[450px] overflow-y-auto">
                    {loading ? (
                        <div className="p-6 text-center">
                            <Loader2 className="h-6 w-6 animate-spin mx-auto text-primary" />
                            <p className="text-sm text-muted-foreground mt-2">Recherche en cours...</p>
                        </div>
                    ) : results.length === 0 ? (
                        <div className="p-6 text-center">
                            <Search className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
                            <p className="text-sm text-muted-foreground">
                                Aucun résultat pour "<span className="font-medium text-foreground">{query}</span>"
                            </p>
                            <p className="text-xs text-muted-foreground mt-1">
                                Essayez avec d'autres mots-clés
                            </p>
                        </div>
                    ) : (
                        <div>
                            {/* Suggestions */}
                            {suggestions.length > 0 && (
                                <div className="p-3 border-b border-border">
                                    <p className="text-xs text-muted-foreground mb-2 flex items-center gap-1">
                                        <Sparkles className="h-3 w-3" />
                                        Suggestions :
                                    </p>
                                    <div className="flex flex-wrap gap-1.5">
                                        {suggestions.map((suggestion) => (
                                            <button
                                                key={suggestion}
                                                onClick={() => {
                                                    setQuery(suggestion);
                                                    inputRef.current?.focus();
                                                }}
                                                className="px-2.5 py-1 rounded-full bg-secondary/50 text-xs text-muted-foreground hover:bg-secondary transition-colors"
                                            >
                                                {suggestion}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Résultats */}
                            <div className="divide-y divide-border">
                                {results.slice(0, 8).map((article) => (
                                    <Link
                                        key={article.id}
                                        href={`/support/kb/${article.slug}`}
                                        onClick={() => setIsOpen(false)}
                                        className="block p-4 hover:bg-secondary/30 transition-colors group"
                                    >
                                        <h4 className="text-sm font-medium text-foreground group-hover:text-primary transition-colors">
                                            {highlightText(article.title, query)}
                                        </h4>
                                        {article.content && (
                                            <p className="text-xs text-muted-foreground mt-1 line-clamp-1">
                                                {highlightText(article.content.slice(0, 120), query)}...
                                            </p>
                                        )}
                                        <div className="flex items-center gap-2 mt-2 flex-wrap">
                                            {article.tags?.slice(0, 2).map((tag: string) => (
                                                <span
                                                    key={tag}
                                                    className="inline-flex items-center rounded-full bg-secondary/50 px-2 py-0.5 text-[10px] text-muted-foreground"
                                                >
                                                    #{tag}
                                                </span>
                                            ))}
                                            {article.categories?.name && (
                                                <span className="text-[10px] text-muted-foreground">
                                                    • {article.categories.name}
                                                </span>
                                            )}
                                            {article.view_count > 0 && (
                                                <span className="text-[10px] text-muted-foreground">
                                                    • {article.view_count} vues
                                                </span>
                                            )}
                                        </div>
                                    </Link>
                                ))}
                            </div>

                            {/* Voir tous les résultats */}
                            {total > 8 && (
                                <div className="p-3 border-t border-border text-center">
                                    <Link
                                        href={`/support/kb/search?q=${encodeURIComponent(query)}`}
                                        onClick={() => setIsOpen(false)}
                                        className="text-sm font-medium text-primary hover:underline"
                                    >
                                        Voir les {total} résultats
                                    </Link>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}