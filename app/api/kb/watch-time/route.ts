import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { articleId, timeSpent } = body;

        console.log("📝 API watch-time appelée:", { articleId, timeSpent });

        if (!articleId || !timeSpent) {
            return NextResponse.json(
                { error: "Missing articleId or timeSpent" },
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
            console.error("❌ Article non trouvé:", fetchError);
            return NextResponse.json(
                { error: "Article not found" },
                { status: 404 }
            );
        }

        // Calcule les nouvelles valeurs
        const currentTotal = article.total_watch_time || 0;
        const currentCount = article.viewer_count || 0;
        const newTotal = currentTotal + timeSpent;
        const newCount = currentCount + 1;

        console.log(`📊 Mise à jour: ${currentTotal} → ${newTotal}, ${currentCount} → ${newCount}`);

        // Met à jour l'article
        const { data: updated, error: updateError } = await supabase
            .from("kb_articles")
            .update({
                total_watch_time: newTotal,
                viewer_count: newCount,
            })
            .eq("id", articleId)
            .select("total_watch_time, viewer_count")
            .single();

        if (updateError) {
            console.error("❌ Erreur update:", updateError);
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