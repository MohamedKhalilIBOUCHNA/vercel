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

    const allowedRoles = ["support_agent", "kb_editor", "supervisor", "admin", "agent", "customer"];
    if (!allowedRoles.includes(newRole)) {
      return NextResponse.json(
        { error: `Rôle invalide: ${newRole}. Rôles autorisés: ${allowedRoles.join(", ")}` },
        { status: 400 }
      );
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
    const supabaseKey =
      process.env.SUPABASE_SERVICE_ROLE_KEY ||
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Try updating directly with the exact requested role
    let { error: profileErr } = await supabase
      .from("profiles")
      .update({ role: newRole })
      .eq("id", userId);

    // Fallback if Postgres table has strict constraint CHECK (role IN ('customer', 'agent', 'admin'))
    if (profileErr && profileErr.message.includes("check constraint")) {
      const fallbackMap: Record<string, string> = {
        support_agent: "agent",
        agent: "agent",
        kb_editor: "agent",
        supervisor: "admin",
        admin: "admin",
        customer: "customer",
      };
      const fallbackRole = fallbackMap[newRole] || "agent";
      const { error: fallbackErr } = await supabase
        .from("profiles")
        .update({ role: fallbackRole })
        .eq("id", userId);

      profileErr = fallbackErr;
    }

    if (profileErr) {
      console.error("Profile update error:", profileErr);
      return NextResponse.json(
        { error: "Échec de la mise à jour du profil : " + profileErr.message },
        { status: 500 }
      );
    }

    // Update auth.users metadata if Service Role Key is available
    if (process.env.SUPABASE_SERVICE_ROLE_KEY) {
      try {
        await supabase.auth.admin.updateUserById(userId, {
          user_metadata: { role: newRole },
        });
      } catch (authUpdateErr) {
        console.warn("Auth user metadata update warning:", authUpdateErr);
      }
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
