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

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
    const supabaseKey =
      process.env.SUPABASE_SERVICE_ROLE_KEY ||
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Map UI role to valid database role constraint ('customer' | 'agent' | 'admin')
    const dbRoleMap: Record<string, string> = {
      support_agent: "agent",
      agent: "agent",
      kb_editor: "agent",
      supervisor: "admin",
      admin: "admin",
      customer: "customer",
    };
    const dbRole = dbRoleMap[newRole] || "agent";

    // 1. Update profiles table
    const { error: profileErr } = await supabase
      .from("profiles")
      .update({
        role: dbRole,
        updated_at: new Date().toISOString(),
      })
      .eq("id", userId);

    if (profileErr) {
      console.error("Profile update error:", profileErr);
      return NextResponse.json(
        { error: "Échec de la mise à jour du profil: " + profileErr.message },
        { status: 500 }
      );
    }

    // 2. Update auth.users metadata if Service Role Key is available
    if (process.env.SUPABASE_SERVICE_ROLE_KEY) {
      try {
        await supabase.auth.admin.updateUserById(userId, {
          user_metadata: { role: dbRole },
        });
      } catch (authUpdateErr) {
        console.warn("Auth user metadata update warning:", authUpdateErr);
      }
    }

    return NextResponse.json({
      success: true,
      userId,
      role: dbRole,
    });
  } catch (err: any) {
    const errorString = err?.message || String(err) || "Erreur serveur inattendue";
    return NextResponse.json({ error: errorString }, { status: 500 });
  }
}
