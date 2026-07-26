import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function GET() {
  try {
    const supabase = await createClient()

    // Vérifier que l'utilisateur est connecté
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })
    }

    // Récupérer le profil pour vérifier le rôle
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single()

    let query = supabase
      .from('tickets')
      .select('*, ticket_messages(id)')
      .order('created_at', { ascending: false })

    // Si c'est un customer, ne montrer que ses tickets
    if (profile?.role === 'customer') {
      query = query.eq('created_by', user.id)
    }

    const { data, error } = await query

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ tickets: data })
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Server error' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient()

    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })
    }

    const body = await request.json()
    const { subject, description, category, priority } = body

    // Validation
    if (!subject?.trim() || !description?.trim()) {
      return NextResponse.json(
        { error: 'Le sujet et la description sont requis' },
        { status: 400 }
      )
    }

    // 1. Créer le ticket
    const { data: ticket, error: ticketError } = await supabase
      .from('tickets')
      .insert({
        subject,
        description,
        category: category || null,
        priority: priority || 'medium',
        created_by: user.id,
      })
      .select()
      .single()

    if (ticketError) {
      console.error("Database error inserting ticket:", ticketError);
      return NextResponse.json({ error: ticketError.message }, { status: 500 })
    }

    // 2. Créer le premier message (la description du ticket)
    const { error: msgError } = await supabase
      .from('ticket_messages')
      .insert({
        ticket_id: ticket.id,
        sender_id: user.id,
        sender_type: 'customer',
        message: description,
      })

    if (msgError) {
      console.error("Database error inserting ticket message:", msgError);
      return NextResponse.json({ error: msgError.message }, { status: 500 })
    }

    return NextResponse.json({ ticket }, { status: 201 })
  } catch (error: any) {
    console.error("POST /api/tickets catch error:", error);
    return NextResponse.json({ error: error.message || 'Server error' }, { status: 500 })
  }
}
