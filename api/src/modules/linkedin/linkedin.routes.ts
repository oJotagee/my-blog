import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'

import { linkedinRateLimit } from '../../plugins/security'
import { linkedinBody, linkedinParams, linkedinResponse } from './linkedin.dto'
import { linkedinService } from './linkedin.service'

export const adminLinkedInRoutes: FastifyPluginAsyncZod = async (app) => {
  app.addHook('onRequest', app.authenticate)

  app.post(
    '/posts/:id/linkedin',
    {
      config: { rateLimit: linkedinRateLimit, keepsCache: true },
      schema: {
        tags: ['Posts'],
        summary: 'Write a LinkedIn post about a published article',
        security: [{ bearerAuth: [] }],
        params: linkedinParams,
        body: linkedinBody,
        response: { 200: linkedinResponse },
      },
    },
    async (request) => linkedinService.generate(request.params.id, request.body.mode),
  )
}
