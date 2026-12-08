import Fastify from 'fastify'

import { env } from './config/env'
import { adminAnalyticsRoutes, analyticsRoutes } from './modules/analytics/analytics.routes'
import { authRoutes } from './modules/auth/auth.routes'
import { healthRoutes } from './modules/health/health.routes'
import { adminLinkedInRoutes } from './modules/linkedin/linkedin.routes'
import { adminMediaRoutes } from './modules/media/media.routes'
import { adminPostsRoutes, postsRoutes } from './modules/posts/posts.routes'
import { adminSiteRoutes, siteRoutes } from './modules/site/site.routes'
import { adminTagsRoutes, tagsRoutes } from './modules/tags/tags.routes'
import { adminTwoFactorRoutes } from './modules/two-factor/two-factor.routes'
import { authPlugin } from './plugins/auth'
import { registerCache } from './plugins/cache'
import { registerErrorHandler } from './plugins/error-handler'
import { RequestLogController } from './plugins/logger'
import { registerSecurity } from './plugins/security'
import { registerSwagger } from './plugins/swagger'
import { registerZod } from './plugins/zod'

export function buildApp() {
  const isDev = env.NODE_ENV === 'development'

  const app = Fastify({
    logger: isDev
      ? {
          transport: {
            target: 'pino-pretty',
            options: {
              translateTime: 'HH:MM:ss',
              singleLine: true,
              ignore: 'pid,hostname,reqId,statusCode,responseTime',
            },
          },
        }
      : env.NODE_ENV === 'production',
    logController: new RequestLogController(),
    trustProxy:
      env.NODE_ENV === 'production' ? (_address: string, hop: number) => hop === 0 : false,
  })

  registerZod(app)

  registerErrorHandler(app)

  registerSecurity(app)

  registerSwagger(app)

  registerCache(app)

  app.register(authPlugin)

  app.register(healthRoutes, { prefix: '/health' })
  app.register(authRoutes, { prefix: '/auth' })
  app.register(tagsRoutes, { prefix: '/tags' })
  app.register(adminTagsRoutes, { prefix: '/admin' })
  app.register(postsRoutes, { prefix: '/posts' })
  app.register(adminPostsRoutes, { prefix: '/admin' })
  app.register(analyticsRoutes, { prefix: '/analytics' })
  app.register(adminAnalyticsRoutes, { prefix: '/admin' })
  app.register(adminMediaRoutes, { prefix: '/admin' })
  app.register(adminLinkedInRoutes, { prefix: '/admin' })
  app.register(adminTwoFactorRoutes, { prefix: '/admin' })
  app.register(siteRoutes, { prefix: '/site' })
  app.register(adminSiteRoutes, { prefix: '/admin' })

  return app
}
