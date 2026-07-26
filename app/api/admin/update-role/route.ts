import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function POST(request: Request) {
  try {
    const { userId, newRole } = await request.json();

    if (!userId || !newRole) {
      return NextResponse.json(
        { error: "L'identifiant de l'utilisateur et le nouveau rôle sont requis." },
        { status: 400 }
      );
    }

    // Validate that the role is one of the allowed DB values
    const allowedRoles = ["customer", "agent", "admin"];
    if (!allowedRoles.includes(newRole)) {
      return NextResponse.json(
        { error: `Rôle invalide: ${newRole}. Rôles autorisés: ${allowedRoles.join(", ")}` },
        { status: 400 }
      );
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

    if (!supabaseKey) {
      return NextResponse.json(
        { error: "SUPABASE_SERVICE_ROLE_KEY non configurée sur le serveur." },
        { status: 500 }
      );
    }

    const supabase = createClient(supabaseUrl, supabaseKey);

    // 1. Update profiles table (service role key bypasses RLS)
    const { error: profileErr } = await supabase
      .from("profiles")
      .update({ role: newRole })
      .eq("id", userId);

    if (profileErr) {
      console.error("Profile update error:", profileErr);
      return NextResponse.json(
        { error: "Échec de la mise à jour du profil: " + profileErr.message },
        { status: 500 }
      );
    }

    // 2. Update auth.users metadata
    try {
      await supabase.auth.admin.updateUserById(userId, {
        user_metadata: { role: newRole },
      });
    } catch (authUpdateErr) {
      console.warn("Auth user metadata update warning:", authUpdateErr);
    }

    return NextResponse.json({
      success: true,
      userId,
      role: newRole,
    });
  } catch (err: any) {
    const errorString = err?.message || String(err) || "Erreur serveur inattendue";
    return NextResponse.json({ error: errorString }, { status: 500 });
  }
}
