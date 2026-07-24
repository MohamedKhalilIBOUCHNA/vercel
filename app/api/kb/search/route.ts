import { createClient } from '@/lib/supabase/client';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q') || '';
    const category = searchParams.get('category') || '';
    const tag = searchParams.get('tag') || '';

    if (!query || query.length < 2) {
        return NextResponse.json({ articles: [], suggestions: [] });
    }

    const supabase = createClient();

    try {
        // 1. Full-text search (la plus pertinente)
        const { data: fullTextResults } = await supabase
            .from('kb_articles')
            .select(`
        id,
        title,
        slug,
        content,
        tags,
        view_count,
        helpful_count,
        created_at,
        categories:category_id(name, slug)
      `)
            .eq('published', true)
            .textSearch('search_vector', query, {
                config: 'french',
                type: 'websearch',
            })
            .limit(10);

        // 2. Recherche ILIKE (fallback)
        const { data: ilikeResults } = await supabase
            .from('kb_articles')
            .select(`
        id,
        title,
        slug,
        content,
        tags,
        view_count,
        helpful_count,
        created_at,
        categories:category_id(name, slug)
      `)
            .eq('published', true)
            .or(`title.ilike.%${query}%, content.ilike.%${query}%`)
            .limit(5);

        // 3. Recherche par tags
        const { data: tagResults } = await supabase
            .from('kb_articles')
            .select(`
        id,
        title,
        slug,
        content,
        tags,
        view_count,
        helpful_count,
        created_at,
        categories:category_id(name, slug)
      `)
            .eq('published', true)
            .contains('tags', [query])
            .limit(5);

        // 4. Générer des suggestions
        const suggestions = generateSuggestions(fullTextResults || [], query);

        // 5. Fusionner les résultats (sans doublons)
        const results = [];
        const ids = new Set();

        for (const article of fullTextResults || []) {
            if (!ids.has(article.id)) {
                ids.add(article.id);
                results.push({ ...article, matchType: 'full_text' });
            }
        }

        for (const article of ilikeResults || []) {
            if (!ids.has(article.id)) {
                ids.add(article.id);
                results.push({ ...article, matchType: 'ilike' });
            }
        }

        for (const article of tagResults || []) {
            if (!ids.has(article.id)) {
                ids.add(article.id);
                results.push({ ...article, matchType: 'tag' });
            }
        }

        // 6. Trier par pertinence
        results.sort((a, b) => {
            // Priorité aux titres qui contiennent le terme exact
            const aTitleMatch = a.title.toLowerCase().includes(query.toLowerCase());
            const bTitleMatch = b.title.toLowerCase().includes(query.toLowerCase());
            if (aTitleMatch && !bTitleMatch) return -1;
            if (bTitleMatch && !aTitleMatch) return 1;
            // Puis par popularité
            return (b.view_count || 0) - (a.view_count || 0);
        });

        return NextResponse.json({
            articles: results,
            suggestions,
            total: results.length,
            query,
        });

    } catch (error) {
        console.error('Search error:', error);
        return NextResponse.json(
            { error: 'Search failed' },
            { status: 500 }
        );
    }
}

// Fonction pour générer des suggestions
function generateSuggestions(articles: any[], query: string): string[] {
    const suggestions: string[] = [];

    // Extraire les tags pertinents
    for (const article of articles) {
        for (const tag of article.tags || []) {
            if (tag.toLowerCase().includes(query.toLowerCase()) && !suggestions.includes(tag)) {
                suggestions.push(tag);
            }
        }
    }

    // Extraire les noms de catégories
    for (const article of articles) {
        if (article.categories?.name && !suggestions.includes(article.categories.name)) {
            suggestions.push(article.categories.name);
        }
    }

    return suggestions.slice(0, 5);
}