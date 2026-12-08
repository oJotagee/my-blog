import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import { z } from 'zod'

import { twoFactorRateLimit } from '../../plugins/security'
import {
  recoveryCodesResponse,
  regenerateRecoveryCodesBody,
  twoFactorDisableBody,
  twoFactorEnableBody,
  twoFactorSetupBody,
  twoFactorSetupResponse,
  twoFactorStatusResponse,
} from './two-factor.dto'
import { twoFactorService } from './two-factor.service'

// Nada aqui muda o conteúdo público.
const config = { rateLimit: twoFactorRateLimit, keepsCache: true }

const security = [{ bearerAuth: [] }]

export const adminTwoFactorRoutes: FastifyPluginAsyncZod = async (app) => {
  app.addHook('onRequest', app.authenticate)

  app.get(
    '/two-factor',
    {
      schema: {
        tags: ['Two-factor'],
        summary: 'Get the two-factor authentication status',
        security,
        response: { 200: twoFactorStatusResponse },
      },
    },
    async () => twoFactorService.getStatus(),
  )

  app.post(
    '/two-factor/setup',
    {
      config,
      schema: {
        tags: ['Two-factor'],
        summary: 'Start the two-factor setup',
        description: 'Checks the password and returns a new secret for the authenticator app.',
        security,
        body: twoFactorSetupBody,
        response: { 200: twoFactorSetupResponse },
      },
    },
    async (request) => twoFactorService.setup(request.body.password),
  )

  app.post(
    '/two-factor/enable',
    {
      config,
      schema: {
        tags: ['Two-factor'],
        summary: 'Enable two-factor authentication with a code from the app',
        description: 'Returns the recovery codes once and ends every other session.',
        security,
        body: twoFactorEnableBody,
        response: { 200: recoveryCodesResponse },
      },
    },
    async (request) => twoFactorService.enable(request.user.sid, request.body.code),
  )

  app.post(
    '/two-factor/disable',
    {
      config,
      schema: {
        tags: ['Two-factor'],
        summary: 'Disable two-factor authentication',
        description: 'Requires the password and a code from the app or a recovery code.',
        security,
        body: twoFactorDisableBody,
        response: { 204: z.null() },
      },
    },
    async (request, reply) => {
      await twoFactorService.disable(request.body)

      return reply.status(204).send(null)
    },
  )

  app.post(
    '/two-factor/recovery-codes',
    {
      config,
      schema: {
        tags: ['Two-factor'],
        summary: 'Replace the recovery codes',
        description: 'Requires the password and a code from the app. The old codes stop working.',
        security,
        body: regenerateRecoveryCodesBody,
        response: { 200: recoveryCodesResponse },
      },
    },
    async (request) => twoFactorService.regenerateRecoveryCodes(request.body),
  )
}
