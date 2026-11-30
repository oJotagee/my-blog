import { z } from 'zod'

export const linkedinParams = z.object({ id: z.uuid() })

export const linkedinBody = z.object({ mode: z.enum(['ai', 'template']) })

export const linkedinResponse = z.object({ text: z.string() })

export type LinkedInMode = z.infer<typeof linkedinBody>['mode']
