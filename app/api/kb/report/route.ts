import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { articleId, reason } = body;

        console.log("📝 API report appelée:", { articleId, reason });

        if (!articleId) {
            return NextResponse.json(
                { error: "ID de l'article manquant" },
                { status: 400 }
            );
        }

        if (!reason || reason.trim().length < 3) {
            return NextResponse.json(
                { error: "Veuillez décrire le problème (minimum 3 caractères)" },
                { status: 400 }
            );
        }

        const supabase = await createClient();

        const { data, error } = await supabase
            .from("kb_reports")
            .insert({
                article_id: articleId,
                reason: reason.trim(),
                status: "pending",
            })
            .select();

        if (error) {
            console.error("❌ Erreur Supabase:", error);
            return NextResponse.json(
                { error: "Erreur lors de l'enregistrement: " + error.message },
                { status: 500 }
            );
        }

        console.log("✅ Signalement enregistré:", data);

        return NextResponse.json({
            success: true,
            message: "Signalement envoyé avec succès",
            report: data?.[0] || null,
        });
    } catch (error) {
        console.error("❌ Erreur API report:", error);
        return NextResponse.json(
            { error: "Erreur interne du serveur" },
            { status: 500 }
        );
    }
}