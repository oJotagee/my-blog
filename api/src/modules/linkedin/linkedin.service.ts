import { env } from '../../config/env'
import { AppError, BadGatewayError, ConflictError } from '../../shared/errors'
import { postsService } from '../posts/posts.service'
import { generateBody } from './linkedin.ai'
import type { LinkedInMode } from './linkedin.dto'
import { composePost, type PostText, templateBody } from './linkedin.text'

async function aiBody(post: PostText) {
  try {
    return await generateBody(post)
  } catch (error) {
    if (error instanceof AppError) throw error

    // Só o nome do erro: a mensagem pode trazer trechos da resposta.
    const reason = error instanceof Error ? error.name : 'unknown'

    throw new BadGatewayError(`AI provider failed (${reason})`)
  }
}

export const linkedinService = {
  async generate(id: string, mode: LinkedInMode) {
    const post = await postsService.getAdmin(id)

    if (post.status !== 'published') throw new ConflictError('Post is not published')

    const body = mode === 'ai' ? await aiBody(post) : templateBody(post)

    const site = env.SITE_URL ?? env.CORS_ORIGIN[0]?.replace(/\/+$/, '')

    const tags = post.tags.map((tag) => tag.name)

    return { text: composePost(body, `${site}/artigos/${post.slug}`, tags) }
  },
}
