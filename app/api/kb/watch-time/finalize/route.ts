import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { articleId, sessionId } = body;

        if (!articleId) {
            return NextResponse.json(
                { error: "Missing articleId" },
                { status: 400 }
            );
        }

        console.log(`📤 [${sessionId}] Finalisation de la session`);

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

        return NextResponse.json({
            success: true,
            total_watch_time: article.total_watch_time,
            viewer_count: article.viewer_count,
        });
    } catch (error) {
        console.error("❌ Erreur API:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}