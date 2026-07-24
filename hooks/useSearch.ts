import { useState, useEffect, useCallback, useRef } from 'react';

interface SearchResult {
    id: string;
    title: string;
    slug: string;
    content: string;
    tags: string[];
    view_count: number;
    helpful_count: number;
    created_at: string;
    categories: {
        name: string;
        slug: string;
    } | null;
    matchType?: 'full_text' | 'ilike' | 'tag';
}

interface UseSearchReturn {
    query: string;
    setQuery: (query: string) => void;
    results: SearchResult[];
    suggestions: string[];
    loading: boolean;
    error: string | null;
    total: number;
}

export function useSearch(): UseSearchReturn {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState<SearchResult[]>([]);
    const [suggestions, setSuggestions] = useState<string[]>([]);
    const [total, setTotal] = useState(0);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const timeoutRef = useRef<NodeJS.Timeout | null>(null);
    const abortControllerRef = useRef<AbortController | null>(null);

    const performSearch = useCallback(async (searchQuery: string) => {
        if (!searchQuery || searchQuery.length < 2) {
            setResults([]);
            setSuggestions([]);
            setTotal(0);
            setLoading(false);
            return;
        }

        // Annuler la requête précédente
        if (abortControllerRef.current) {
            abortControllerRef.current.abort();
        }
        abortControllerRef.current = new AbortController();

        setLoading(true);
        setError(null);

        try {
            const response = await fetch(
                `/api/kb/search?q=${encodeURIComponent(searchQuery)}`,
                { signal: abortControllerRef.current.signal }
            );

            if (!response.ok) {
                throw new Error('Search failed');
            }

            const data = await response.json();
            setResults(data.articles || []);
            setSuggestions(data.suggestions || []);
            setTotal(data.total || 0);
        } catch (err) {
            if (err instanceof Error && err.name !== 'AbortError') {
                setError(err.message);
            }
        } finally {
            setLoading(false);
        }
    }, []);

    // Debounce la recherche
    useEffect(() => {
        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
        }

        timeoutRef.current = setTimeout(() => {
            performSearch(query);
        }, 300);

        return () => {
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
            }
            if (abortControllerRef.current) {
                abortControllerRef.current.abort();
            }
        };
    }, [query, performSearch]);

    return {
        query,
        setQuery,
        results,
        suggestions,
        loading,
        error,
        total,
    };
}