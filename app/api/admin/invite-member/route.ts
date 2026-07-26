import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { Resend } from "resend";

export async function POST(request: Request) {
  try {
    const { email, fullName, role } = await request.json();

    if (!email || !role) {
      return NextResponse.json(
        { error: "L'adresse email et le rôle sont obligatoires." },
        { status: 400 }
      );
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
    // Use service role key to bypass email confirmation requirement
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
    const supabase = createClient(supabaseUrl, supabaseKey);
    const resend = new Resend(process.env.RESEND_API_KEY);

    const formattedName = fullName || email.split("@")[0];

    // Map UI role to valid database role constraint ('customer' | 'agent' | 'admin')
    const dbRoleMap: Record<string, string> = {
      support_agent: "agent",
      kb_editor: "agent",
      supervisor: "admin",
      admin: "admin",
      agent: "agent",
      customer: "customer",
    };
    const dbRole = dbRoleMap[role] || "agent";

    // 1. Generate a temporary password
    const randomCode = Math.random().toString(36).substring(2, 6).toUpperCase();
    const tempPassword = `MYDGX-2026-${randomCode}`;

    // 2. Create user in Supabase Auth (auto-confirmed)
    let authData, authErr;
    if (process.env.SUPABASE_SERVICE_ROLE_KEY) {
      const res = await supabase.auth.admin.createUser({
        email,
        password: tempPassword,
        email_confirm: true,
        user_metadata: {
          full_name: formattedName,
          role: dbRole,
        },
      });
      authData = res.data;
      authErr = res.error;
    } else {
      const res = await supabase.auth.signUp({
        email,
        password: tempPassword,
        options: {
          data: {
            full_name: formattedName,
            role: dbRole,
          },
        },
      });
      authData = res.data;
      authErr = res.error;
    }

    let userId = authData?.user?.id;

    // If user already exists in auth, retrieve their ID
    if (!userId && process.env.SUPABASE_SERVICE_ROLE_KEY) {
      const { data: listData } = await supabase.auth.admin.listUsers();
      const existingUser = listData?.users?.find(
        (u) => u.email?.toLowerCase() === email.toLowerCase()
      );
      if (existingUser) {
        userId = existingUser.id;
        await supabase.auth.admin.updateUserById(userId, {
          user_metadata: { full_name: formattedName, role: dbRole },
        });
      }
    }

    // 3. Upsert into profiles table with valid dbRole
    if (userId) {
      const { error: profErr } = await supabase.from("profiles").upsert({
        id: userId,
        full_name: formattedName,
        role: dbRole,
        updated_at: new Date().toISOString(),
      });
      if (profErr) {
        console.error("Profile upsert error:", profErr);
      }
    }

    // 4. Build the login URL with pre-filled credentials
    const origin = request.headers.get("origin") || "http://localhost:3000";
    const loginUrl = `${origin}/login?email=${encodeURIComponent(email)}&temp=${encodeURIComponent(tempPassword)}`;

    // 5. Determine role label in French
    const roleLabels: Record<string, string> = {
      support_agent: "Agent Support",
      kb_editor: "Éditeur Knowledge Base",
      supervisor: "Superviseur",
      admin: "Administrateur",
    };
    const roleLabel = roleLabels[role] || role;

    // 6. Send invitation email via Resend
    const { error: emailError } = await resend.emails.send({
      from: "Support MyDGX <support@mydgx.ma>",
      to: [email],
      subject: "🎉 Invitation à rejoindre l'équipe Support MyDGX",
      html: `
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin:0;padding:0;background-color:#0a0a0f;font-family:'Segoe UI',Tahoma,Geneva,Verdana,sans-serif;">
  <div style="max-width:560px;margin:40px auto;background:#111118;border-radius:16px;border:1px solid #1e1e2e;overflow:hidden;">
    
    <!-- Header -->
    <div style="background:linear-gradient(135deg,#7c3aed 0%,#6d28d9 50%,#5b21b6 100%);padding:32px 32px 28px;text-align:center;">
      <div style="width:56px;height:56px;background:rgba(255,255,255,0.15);border-radius:14px;display:inline-flex;align-items:center;justify-content:center;margin-bottom:16px;">
        <span style="font-size:28px;">🛡️</span>
      </div>
      <h1 style="color:#ffffff;font-size:22px;font-weight:700;margin:0 0 6px;">Bienvenue dans l'équipe !</h1>
      <p style="color:rgba(255,255,255,0.8);font-size:14px;margin:0;">Plateforme Support mydgx.ma</p>
    </div>

    <!-- Content -->
    <div style="padding:28px 32px;">
      <p style="color:#a1a1aa;font-size:14px;line-height:1.6;margin:0 0 20px;">
        Bonjour <strong style="color:#e4e4e7;">${formattedName}</strong>,<br><br>
        Vous avez été invité(e) à rejoindre l'équipe de support <strong style="color:#e4e4e7;">mydgx.ma</strong> en tant que <strong style="color:#8b5cf6;">${roleLabel}</strong>.
      </p>

      <!-- Credentials Card -->
      <div style="background:#1a1a25;border:1px solid #2a2a3a;border-radius:12px;padding:20px;margin-bottom:20px;">
        <p style="color:#71717a;font-size:11px;text-transform:uppercase;letter-spacing:1px;margin:0 0 14px;font-weight:600;">Vos identifiants d'accès</p>
        
        <div style="margin-bottom:12px;padding-bottom:12px;border-bottom:1px solid #2a2a3a;">
          <span style="color:#71717a;font-size:12px;">Email</span>
          <div style="color:#e4e4e7;font-size:14px;font-weight:600;margin-top:4px;">${email}</div>
        </div>
        
        <div>
          <span style="color:#71717a;font-size:12px;">Mot de passe temporaire</span>
          <div style="margin-top:6px;">
            <span style="display:inline-block;background:rgba(16,185,129,0.1);border:1px solid rgba(16,185,129,0.3);color:#10b981;font-size:16px;font-weight:700;font-family:monospace;padding:8px 16px;border-radius:8px;letter-spacing:2px;">
              ${tempPassword}
            </span>
          </div>
        </div>
      </div>

      <!-- CTA Button -->
      <div style="text-align:center;margin:24px 0;">
        <a href="${loginUrl}" style="display:inline-block;background:linear-gradient(135deg,#7c3aed,#6d28d9);color:#ffffff;text-decoration:none;font-size:15px;font-weight:600;padding:14px 36px;border-radius:10px;box-shadow:0 4px 14px rgba(124,58,237,0.4);">
          Se connecter maintenant →
        </a>
      </div>

      <!-- Instructions -->
      <div style="background:#1a1a25;border:1px solid #2a2a3a;border-radius:10px;padding:16px;margin-top:20px;">
        <p style="color:#a1a1aa;font-size:12px;line-height:1.7;margin:0;">
          <strong style="color:#f59e0b;">⚠️ Important :</strong> Après votre première connexion via le bouton ci-dessus, il vous sera demandé de <strong style="color:#e4e4e7;">choisir votre propre mot de passe sécurisé</strong>.
        </p>
      </div>
    </div>

    <!-- Footer -->
    <div style="padding:20px 32px;border-top:1px solid #1e1e2e;text-align:center;">
      <p style="color:#52525b;font-size:11px;margin:0;">
        Cet email a été envoyé automatiquement par la plateforme mydgx.ma.<br>
        Si vous n'avez pas demandé cette invitation, vous pouvez ignorer ce message.
      </p>
    </div>
  </div>
</body>
</html>
      `.trim(),
    });

    if (emailError) {
      console.error("Resend email error:", emailError);
      return NextResponse.json(
        { error: "Compte créé mais l'envoi de l'email a échoué: " + (emailError as any).message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      email,
      tempPassword,
      role,
      fullName: formattedName,
    });

  } catch (err: any) {
    const errorString = err?.message || String(err) || "Erreur serveur inattendue";
    return NextResponse.json({ error: errorString }, { status: 500 });
  }
}
