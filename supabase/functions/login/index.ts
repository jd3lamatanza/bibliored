const allowedOrigins = new Set([
  'https://jd3lamatanza.github.io',
  'http://localhost:5173',
  'http://127.0.0.1:5173',
])

function headers(origin: string) {
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Cache-Control': 'no-store',
    'Content-Type': 'application/json',
    'Vary': 'Origin',
  }
}

Deno.serve(async (request) => {
  const origin = request.headers.get('origin') ?? ''
  if (!allowedOrigins.has(origin)) return new Response(null, { status: 403 })
  const responseHeaders = headers(origin)
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: responseHeaders })
  if (request.method !== 'POST') return Response.json({ error: 'Método no permitido.' }, { status: 405, headers: responseHeaders })

  const length = Number(request.headers.get('content-length') ?? '0')
  if (!Number.isFinite(length) || length > 1024) return Response.json({ error: 'Solicitud inválida.' }, { status: 400, headers: responseHeaders })
  let body: unknown
  try {
    const text = await request.text()
    if (text.length > 1024) throw new Error('Request too large')
    body = JSON.parse(text)
  } catch {
    return Response.json({ error: 'Solicitud inválida.' }, { status: 400, headers: responseHeaders })
  }
  if (!body || typeof body !== 'object' || !('username' in body) || !('password' in body) ||
      typeof body.username !== 'string' || typeof body.password !== 'string') {
    return Response.json({ error: 'Solicitud inválida.' }, { status: 400, headers: responseHeaders })
  }
  const username = body.username.trim().toLowerCase()
  if (!/^[a-z0-9][a-z0-9._-]{2,31}$/.test(username) || body.password.length < 1 || body.password.length > 128) {
    return Response.json({ error: 'Usuario o contraseña incorrectos.' }, { status: 401, headers: responseHeaders })
  }

  const url = Deno.env.get('SUPABASE_URL')
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY')
  if (!url || !serviceKey || !anonKey) {
    console.error('Falta configuración de autenticación.')
    return Response.json({ error: 'El servicio no está disponible.' }, { status: 503, headers: responseHeaders })
  }

  try {
    const lookup = await fetch(`${url}/rest/v1/rpc/bibliored_login_lookup`, {
      method: 'POST',
      headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ p_username: username }),
    })
    if (!lookup.ok) throw new Error('Lookup unavailable')
    const result = await lookup.json()
    if (!result.allowed) {
      return Response.json({ error: 'Demasiados intentos. Inténtalo más tarde.' }, { status: 429, headers: responseHeaders })
    }

    const auth = await fetch(`${url}/auth/v1/token?grant_type=password`, {
      method: 'POST',
      headers: { apikey: anonKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: result.email ?? 'unknown-user@invalid.invalid', password: body.password }),
    })
    if (auth.status === 429) return Response.json({ error: 'Demasiados intentos. Inténtalo más tarde.' }, { status: 429, headers: responseHeaders })
    if (auth.status === 400 || auth.status === 401) {
      return Response.json({ error: 'Usuario o contraseña incorrectos.' }, { status: 401, headers: responseHeaders })
    }
    if (!auth.ok) throw new Error('Auth unavailable')
    const session = await auth.json()
    return Response.json({ access_token: session.access_token, refresh_token: session.refresh_token }, { headers: responseHeaders })
  } catch {
    console.error('No se pudo completar la autenticación.')
    return Response.json({ error: 'El servicio no está disponible.' }, { status: 503, headers: responseHeaders })
  }
})
