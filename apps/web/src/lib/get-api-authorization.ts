import { cookies, headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { NextRequest, NextResponse } from 'next/server'
import { getToken } from 'next-auth/jwt'

import { handlers } from './auth'

/** Token da API para páginas e actions do painel. Chame fora de `try`: sem sessão ele redireciona. */
export async function getApiAuthorization(): Promise<{ Authorization: string }> {
  const request = new NextRequest(
    new URL('/api/auth/session', process.env.AUTH_URL ?? 'http://localhost:3000'),
    { headers: await headers() },
  )

  const secureCookie =
    request.cookies.has('__Secure-authjs.session-token') ||
    request.cookies.has('__Secure-authjs.session-token.0')

  const options = { req: request, secret: process.env.AUTH_SECRET, secureCookie }

  let token = await getToken(options)

  if (token?.accessTokenExpiresAt && Date.now() >= token.accessTokenExpiresAt) {
    const response = await handlers.GET(request)

    const refreshed = new NextResponse(null, { headers: response.headers }).cookies.getAll()

    try {
      const jar = await cookies()

      for (const cookie of refreshed) jar.set(cookie)
    } catch {
      // Durante a renderização o Next não grava cookies; o proxy já gravou os dele.
    }

    for (const cookie of refreshed) request.cookies.set(cookie.name, cookie.value)

    token = await getToken(options)
  }

  if (
    !token?.accessToken ||
    !token.accessTokenExpiresAt ||
    Date.now() >= token.accessTokenExpiresAt
  ) {
    redirect('/entrar')
  }

  return { Authorization: `Bearer ${token.accessToken}` }
}
