import { headers } from 'next/headers'

import { clientIpHeaders } from './client-ip-headers'

/** Só no servidor: leva o segredo compartilhado com a API. */
export async function getClientIpHeaders() {
  if (process.env.NODE_ENV === 'production' && !process.env.INTERNAL_API_SECRET) {
    console.warn('INTERNAL_API_SECRET ausente: o limite de login vale para todos os visitantes.')
  }

  return clientIpHeaders((await headers()).get('x-forwarded-for'), process.env.INTERNAL_API_SECRET)
}
