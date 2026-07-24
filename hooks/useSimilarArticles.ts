import { useState, useEffect } from 'react';

interface SimilarArticle {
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
}

export function useSimilarArticles(articleId: string, categoryId: string, tags: string[]) {
    const [articles, setArticles] = useState<SimilarArticle[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        async function fetchSimilarArticles() {
            if (!articleId) {
                setLoading(false);
                return;
            }

            setLoading(true);
            setError(null);

            try {
                const params = new URLSearchParams({
                    id: articleId,
                    categoryId: categoryId || '',
                    tags: tags.join(','),
                });

                const response = await fetch(`/api/kb/similar?${params}`);

                if (!response.ok) {
                    throw new Error('Failed to fetch similar articles');
                }

                const data = await response.json();
                setArticles(data.articles || []);
            } catch (err) {
                setError(err instanceof Error ? err.message : 'An error occurred');
                setArticles([]);
            } finally {
                setLoading(false);
            }
        }

        fetchSimilarArticles();
    }, [articleId, categoryId, tags]);

    return { articles, loading, error };
}