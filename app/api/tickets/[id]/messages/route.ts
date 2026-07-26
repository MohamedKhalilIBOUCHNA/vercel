import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = await createClient()
    const { id } = await params

    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })
    }

    const { data, error } = await supabase
      .from('ticket_messages')
      .select('*')
      .eq('ticket_id', id)
      .order('created_at', { ascending: true })

    if (error) {
      console.error("Database error fetching ticket messages:", error);
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ messages: data })
  } catch (error: any) {
    console.error("GET /api/tickets/[id]/messages error:", error);
    return NextResponse.json({ error: error.message || 'Server error' }, { status: 500 })
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = await createClient()
    const { id } = await params

    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })
    }

    const body = await request.json()
    const { message, sender_type } = body

    if (!message?.trim()) {
      return NextResponse.json({ error: 'Message requis' }, { status: 400 })
    }

    // Déterminer le sender_type selon le rôle
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single()

    const resolvedSenderType = sender_type || (
      profile?.role === 'customer' ? 'customer' : 'agent'
    )

    const { data, error } = await supabase
      .from('ticket_messages')
      .insert({
        ticket_id: id,
        sender_id: user.id,
        sender_type: resolvedSenderType,
        message,
        attachments: body.attachments || '[]',
      })
      .select()
      .single()

    if (error) {
      console.error("Database error inserting message:", error);
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ message: data }, { status: 201 })
  } catch (error: any) {
    console.error("POST /api/tickets/[id]/messages error:", error);
    return NextResponse.json({ error: error.message || 'Server error' }, { status: 500 })
  }
}
