import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { articleId, increment, sessionId } = body;

        console.log(`📝 [${sessionId}] Increment: +${increment}s`);

        if (!articleId || !increment) {
            return NextResponse.json(
                { error: "Missing articleId or increment" },
                { status: 400 }
            );
        }

        const supabase = await createClient();

        // Récupère l'article
        const { data: article, error: fetchError } = await supabase
            .from("kb_articles")
            .select("total_watch_time, viewer_count")
            .eq("id", articleId)
            .single();

        if (fetchError || !article) {
            return NextResponse.json(
                { error: "Article not found" },
                { status: 404 }
            );
        }

        // Incrémente le temps total
        const newTotal = (article.total_watch_time || 0) + increment;

        // Met à jour
        const { data: updated, error: updateError } = await supabase
            .from("kb_articles")
            .update({
                total_watch_time: newTotal,
            })
            .eq("id", articleId)
            .select("total_watch_time, viewer_count")
            .single();

        if (updateError) {
            return NextResponse.json(
                { error: updateError.message },
                { status: 500 }
            );
        }

        return NextResponse.json({
            success: true,
            total_watch_time: updated.total_watch_time,
            viewer_count: updated.viewer_count,
        });
    } catch (error) {
        console.error("❌ Erreur API:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}