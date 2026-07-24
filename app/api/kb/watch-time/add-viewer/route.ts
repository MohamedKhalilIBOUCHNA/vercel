import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { articleId, sessionId } = body;

        console.log(`👤 [${sessionId}] add-viewer appelé pour:`, articleId);

        if (!articleId) {
            return NextResponse.json(
                { error: "Missing articleId" },
                { status: 400 }
            );
        }

        const supabase = await createClient();

        // 1. Récupère l'article
        const { data: article, error: fetchError } = await supabase
            .from("kb_articles")
            .select("viewer_count")
            .eq("id", articleId)
            .single();

        if (fetchError) {
            console.error("❌ Erreur fetch:", fetchError);
            return NextResponse.json(
                { error: "Article not found" },
                { status: 404 }
            );
        }

        if (!article) {
            console.error("❌ Article null");
            return NextResponse.json(
                { error: "Article not found" },
                { status: 404 }
            );
        }

        const currentCount = article.viewer_count || 0;
        const newCount = currentCount + 1;

        console.log(`📊 [${sessionId}] Viewer: ${currentCount} → ${newCount}`);

        // 2. Met à jour l'article
        const { data: updated, error: updateError } = await supabase
            .from("kb_articles")
            .update({ viewer_count: newCount })
            .eq("id", articleId)
            .select("viewer_count")
            .single();

        if (updateError) {
            console.error("❌ Erreur update:", updateError);
            return NextResponse.json(
                { error: updateError.message },
                { status: 500 }
            );
        }

        console.log(`✅ [${sessionId}] Viewer mis à jour: ${updated.viewer_count}`);

        return NextResponse.json({
            success: true,
            viewer_count: updated.viewer_count,
        });
    } catch (error) {
        console.error("❌ Erreur API add-viewer:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}