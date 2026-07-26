import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
    try {
        const { articleId, voteType } = await request.json()

        if (!articleId || !voteType) {
            return NextResponse.json(
                { error: 'Missing articleId or voteType' },
                { status: 400 }
            )
        }

        const supabase = await createClient()

        // Récupérer l'article
        const { data: article, error: fetchError } = await supabase
            .from('kb_articles')
            .select('helpful_count, not_helpful_count')
            .eq('id', articleId)
            .single()

        if (fetchError || !article) {
            return NextResponse.json(
                { error: 'Article not found' },
                { status: 404 }
            )
        }

        // Mettre à jour le compteur
        const updates: any = {}
        if (voteType === 'helpful') {
            updates.helpful_count = (article.helpful_count || 0) + 1
        } else if (voteType === 'not-helpful') {
            updates.not_helpful_count = (article.not_helpful_count || 0) + 1
        } else {
            return NextResponse.json(
                { error: 'Invalid vote type' },
                { status: 400 }
            )
        }

        const { error: updateError } = await supabase
            .from('kb_articles')
            .update(updates)
            .eq('id', articleId)

        if (updateError) {
            return NextResponse.json(
                { error: updateError.message },
                { status: 500 }
            )
        }

        return NextResponse.json({
            success: true,
            helpful_count: updates.helpful_count || article.helpful_count,
            not_helpful_count: updates.not_helpful_count || article.not_helpful_count
        })
    } catch (error) {
        console.error('Vote API error:', error)
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        )
    }
}

// Route GET pour tester
export async function GET() {
    return NextResponse.json({ message: 'Vote API is working' })
}