import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
    try {
        const { articleId, timeSpent } = await req.json();

        if (!articleId || !timeSpent) {
            return NextResponse.json(
                { error: "Missing articleId or timeSpent" },
                { status: 400 }
            );
        }

        const supabase = await createClient();

        // Récupère les valeurs actuelles
        const { data: article, error: fetchError } = await supabase
            .from("kb_articles")
            .select("total_reading_time, read_count")
            .eq("id", articleId)
            .single();

        if (fetchError || !article) {
            return NextResponse.json(
                { error: "Article not found" },
                { status: 404 }
            );
        }

        // Calcule les nouvelles valeurs
        const newTotal = (article.total_reading_time || 0) + timeSpent;
        const newCount = (article.read_count || 0) + 1;

        // Met à jour l'article
        const { data, error: updateError } = await supabase
            .from("kb_articles")
            .update({
                total_reading_time: newTotal,
                read_count: newCount,
            })
            .eq("id", articleId)
            .select("total_reading_time, read_count")
            .single();

        if (updateError) {
            return NextResponse.json(
                { error: updateError.message },
                { status: 500 }
            );
        }

        // Calcule la moyenne en minutes
        const averageMinutes = Math.round(data.total_reading_time / data.read_count / 60);

        return NextResponse.json({
            success: true,
            total_reading_time: data.total_reading_time,
            read_count: data.read_count,
            average_time: averageMinutes,
        });
    } catch (error) {
        console.error("Error saving reading time:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}