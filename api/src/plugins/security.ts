import { isIP } from 'node:net'
import fastifyCors from '@fastify/cors'
import fastifyHelmet from '@fastify/helmet'
import fastifyRateLimit from '@fastify/rate-limit'
import type { FastifyInstance, FastifyRequest } from 'fastify'

import { env } from '../config/env'
import { hashSecret, secretMatchesHash } from '../shared/token'

export function registerSecurity(app: FastifyInstance) {
  app.register(fastifyHelmet)

  app.register(fastifyCors, {
    origin: env.CORS_ORIGIN,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  })

  app.register(fastifyRateLimit, {
    max: 100,
    timeWindow: '1 minute',
    hook: 'preHandler',
  })
}

export const viewRateLimit = { max: 30, timeWindow: '1 minute' }

// O login chega pelo servidor do front: sem isto, todos os visitantes dividiriam o IP dele.
function loginClientIp(request: FastifyRequest) {
  const secret = request.headers['x-internal-secret']

  const clientIp = request.headers['x-client-ip']

  const trusted =
    env.INTERNAL_API_SECRET &&
    typeof secret === 'string' &&
    secretMatchesHash(secret, hashSecret(env.INTERNAL_API_SECRET))

  // Segredos diferentes no front e na API passariam despercebidos.
  if (secret && !trusted) request.log.warn('Internal secret does not match INTERNAL_API_SECRET')

  return trusted && typeof clientIp === 'string' && isIP(clientIp) ? clientIp : request.ip
}

export const twoFactorRateLimit = { max: 10, timeWindow: '1 minute' }

export const linkedinRateLimit = { max: 10, timeWindow: '1 minute' }

export const authRateLimit = {
  login: { max: 5, timeWindow: '1 minute', keyGenerator: loginClientIp },
  refresh: { max: 30, timeWindow: '1 minute' },
  twoFactor: { max: 10, timeWindow: '1 minute', keyGenerator: loginClientIp },
}
