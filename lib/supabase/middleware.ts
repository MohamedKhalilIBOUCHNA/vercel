import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request: {
      headers: request.headers,
    },
  })

  // Guard: if Supabase env vars are not configured or are placeholder, skip middleware
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL || 
    !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 
    process.env.NEXT_PUBLIC_SUPABASE_URL.includes('your-')
  ) {
    return supabaseResponse
  }

  let supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (supabaseUrl && !supabaseUrl.startsWith('http')) {
    supabaseUrl = `https://${supabaseUrl}`;
  }

  const supabase = createServerClient(
    supabaseUrl!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        get(name: string) {
          return request.cookies.get(name)?.value
        },
        set(name: string, value: string, options: CookieOptions) {
          request.cookies.set({
            name,
            value,
            ...options,
          })
          supabaseResponse = NextResponse.next({
            request: {
              headers: request.headers,
            },
          })
          supabaseResponse.cookies.set({
            name,
            value,
            ...options,
          })
        },
        remove(name: string, options: CookieOptions) {
          request.cookies.set({
            name,
            value: '',
            ...options,
          })
          supabaseResponse = NextResponse.next({
            request: {
              headers: request.headers,
            },
          })
          supabaseResponse.cookies.set({
            name,
            value: '',
            ...options,
          })
        },
      },
    }
  )

  // Refresh auth token
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const path = request.nextUrl.pathname

  // 1. Allow login and auth callbacks without redirection
  if (path === '/login' || path.startsWith('/auth') || path.startsWith('/api/auth')) {
    // If user is already logged in and tries to access /login, redirect to /support
    if (user && path === '/login') {
      const url = request.nextUrl.clone()
      url.pathname = '/support'
      return NextResponse.redirect(url)
    }
    return supabaseResponse
  }

  // 2. Customer Tickets route protection (requires authentication)
  if (path.startsWith('/support/tickets')) {
    if (!user) {
      const url = request.nextUrl.clone()
      url.pathname = '/login'
      url.searchParams.set('redirectedFrom', path)
      return NextResponse.redirect(url)
    }
  }

  // 3. Admin Dashboard route protection (Agents & Admins only)
  if (path.startsWith('/dashboard')) {
    if (!user) {
      const url = request.nextUrl.clone()
      url.pathname = '/login'
      url.searchParams.set('redirectedFrom', path)
      return NextResponse.redirect(url)
    }

    // Query profile role
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single()

    const role = profile?.role || 'customer'
    const allowedDashboardRoles = ['admin', 'supervisor', 'kb_editor', 'support_agent', 'agent']
    if (!allowedDashboardRoles.includes(role)) {
      // Customer trying to access admin dashboard -> redirect to support page
      const url = request.nextUrl.clone()
      url.pathname = '/support'
      return NextResponse.redirect(url)
    }
  }

  return supabaseResponse;
}
