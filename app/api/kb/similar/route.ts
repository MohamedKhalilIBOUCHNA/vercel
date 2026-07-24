import { createClient } from '@/lib/supabase/client';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const articleId = searchParams.get('id') || '';
    const categoryId = searchParams.get('categoryId') || '';
    const tags = searchParams.get('tags') || '';

    if (!articleId) {
        return NextResponse.json({ articles: [] });
    }

    const supabase = createClient();

    try {
        // 1. Récupérer les tags de l'article courant
        const tagsArray = tags ? tags.split(',') : [];

        // 2. Rechercher des articles similaires
        let query = supabase
            .from('kb_articles')
            .select(`
        id,
        title,
        slug,
        tags,
        view_count,
        created_at,
        categories:category_id(name, slug)
      `)
            .eq('published', true)
            .neq('id', articleId)
            .limit(6);

        // 3. Si des tags existent, rechercher par tags similaires
        if (tagsArray.length > 0) {
            query = query.contains('tags', tagsArray);
        }
        // 4. Sinon, rechercher par catégorie
        else if (categoryId) {
            query = query.eq('category_id', categoryId);
        }

        const { data, error } = await query;

        if (error) {
            console.error('Error fetching similar articles:', error);
            return NextResponse.json({ articles: [] });
        }

        // 5. Trier par pertinence (plus de tags communs en premier)
        const sortedArticles = (data || []).sort((a, b) => {
            // Compter les tags communs
            const aCommonTags = a.tags?.filter((tag: string) => tagsArray.includes(tag)).length || 0;
            const bCommonTags = b.tags?.filter((tag: string) => tagsArray.includes(tag)).length || 0;

            if (aCommonTags !== bCommonTags) {
                return bCommonTags - aCommonTags;
            }

            // Sinon par popularité
            return (b.view_count || 0) - (a.view_count || 0);
        });

        return NextResponse.json({
            articles: sortedArticles.slice(0, 4), // Limiter à 4 articles
        });

    } catch (error) {
        console.error('Similar articles error:', error);
        return NextResponse.json(
            { error: 'Failed to fetch similar articles' },
            { status: 500 }
        );
    }
}