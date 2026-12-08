import { type AxiosResponse, isAxiosError } from 'axios'
import NextAuth, { CredentialsSignin } from 'next-auth'
import Credentials from 'next-auth/providers/credentials'
import { z } from 'zod'

import { api } from './api'
import { getClientIpHeaders } from './client-ip'
import { getClientUserAgentHeader } from './client-user-agent'
import { type ApiTokens, readApiTokens } from './read-api-tokens'

const REFRESH_REUSE_MS = 30_000

const globalRefreshes = globalThis as typeof globalThis & {
  blogRefreshes?: Map<string, { at: number; tokens: Promise<ApiTokens> }>
}

globalRefreshes.blogRefreshes ??= new Map()

const refreshes = globalRefreshes.blogRefreshes

// A API troca o refresh token a cada uso e revoga a sessão se um antigo voltar:
// pedidos simultâneos precisam compartilhar a mesma troca.
function refreshTokens(refreshToken: string): Promise<ApiTokens> {
  const now = Date.now()

  for (const [key, entry] of refreshes) {
    if (now - entry.at > REFRESH_REUSE_MS) refreshes.delete(key)
  }

  const cached = refreshes.get(refreshToken)

  if (cached) return cached.tokens

  const tokens = api
    .post<{ accessToken: string }>('/auth/refresh', null, {
      headers: { Cookie: `refreshToken=${refreshToken}` },
    })
    .then(readApiTokens)

  refreshes.set(refreshToken, { at: now, tokens })

  tokens.catch(() => refreshes.delete(refreshToken))

  return tokens
}

class TooManyLoginAttempts extends CredentialsSignin {
  code = 'too_many_attempts'
}

class SignInUnavailable extends CredentialsSignin {
  code = 'unavailable'
}

/** A senha estava certa; o login continua com o código do app. */
export class TwoFactorRequired extends CredentialsSignin {
  code = 'two_factor_required'

  constructor(readonly challengeToken: string) {
    super()
  }
}

class InvalidTwoFactorCode extends CredentialsSignin {
  code = 'invalid_code'
}

class TwoFactorExpired extends CredentialsSignin {
  code = 'two_factor_expired'
}

class TwoFactorAppUnavailable extends CredentialsSignin {
  code = 'two_factor_app_unavailable'
}

const credentialsSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email()),
  password: z.string().min(1).max(72),
})

const challengeToken = z.string().min(1).max(1024)

const twoFactorSchema = z.union([
  z.object({ challengeToken, code: z.string().regex(/^\d{6}$/) }),
  z.object({
    challengeToken,
    recoveryCode: z
      .string()
      .trim()
      .regex(/^[a-z2-7]{5}-?[a-z2-7]{5}$/i),
  }),
])

type LoginResponse = { accessToken: string } | { twoFactorRequired: true; challengeToken: string }

const loginHeaders = async () => ({
  ...(await getClientUserAgentHeader()),
  ...(await getClientIpHeaders()),
})

export const { handlers, signIn, signOut, auth } = NextAuth({
  session: { strategy: 'jwt' },
  pages: { signIn: '/entrar', error: '/entrar' },
  providers: [
    Credentials({
      credentials: {
        email: { label: 'E-mail', type: 'email' },
        password: { label: 'Senha', type: 'password' },
      },
      async authorize(credentials) {
        const input = credentialsSchema.safeParse(credentials)

        if (!input.success) return null

        try {
          const response = await api.post<LoginResponse>('/auth/login', input.data, {
            headers: await loginHeaders(),
          })

          if ('twoFactorRequired' in response.data) {
            throw new TwoFactorRequired(response.data.challengeToken)
          }

          return {
            id: 'admin',
            email: input.data.email,
            ...readApiTokens(response as AxiosResponse<{ accessToken: string }>),
          }
        } catch (error) {
          if (error instanceof CredentialsSignin) throw error

          if (isAxiosError(error) && error.response?.status === 401) return null

          if (isAxiosError(error) && error.response?.status === 429) {
            throw new TooManyLoginAttempts()
          }

          throw new SignInUnavailable()
        }
      },
    }),
    Credentials({
      id: 'two-factor',
      credentials: { challengeToken: {}, code: {}, recoveryCode: {}, email: {} },
      async authorize(credentials) {
        const input = twoFactorSchema.safeParse(credentials)

        if (!input.success) throw new InvalidTwoFactorCode()

        try {
          const response = await api.post<{ accessToken: string }>(
            '/auth/login/two-factor',
            input.data,
            { headers: await loginHeaders() },
          )

          // O e-mail só aparece no painel; quem confere o acesso é a API.
          const email = z.email().safeParse(credentials.email).data ?? null

          return { id: 'admin', email, ...readApiTokens(response) }
        } catch (error) {
          if (isAxiosError(error) && error.response?.status === 401) {
            const message = error.response.data?.message

            throw message === 'Two-factor challenge expired'
              ? new TwoFactorExpired()
              : new InvalidTwoFactorCode()
          }

          if (isAxiosError(error) && error.response?.status === 429) {
            throw new TooManyLoginAttempts()
          }

          // A API não consegue ler o segredo do app (chave trocada); os códigos de recuperação valem.
          if (isAxiosError(error) && error.response?.status === 503) {
            throw new TwoFactorAppUnavailable()
          }

          throw new SignInUnavailable()
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.accessToken = user.accessToken

        token.refreshToken = user.refreshToken

        token.accessTokenExpiresAt = user.accessTokenExpiresAt

        return token
      }

      if (!token.accessTokenExpiresAt || !token.refreshToken) return null

      if (Date.now() >= token.accessTokenExpiresAt) {
        try {
          Object.assign(token, await refreshTokens(token.refreshToken))
        } catch {
          return null
        }
      }

      return token
    },
  },
  events: {
    async signOut(message) {
      if ('token' in message && message.token?.refreshToken) {
        try {
          await api.post('/auth/logout', null, {
            headers: { Cookie: `refreshToken=${message.token.refreshToken}` },
          })
        } catch {
          // Sair precisa funcionar mesmo com a API fora; a sessão expira sozinha.
        }
      }
    },
  },
})
