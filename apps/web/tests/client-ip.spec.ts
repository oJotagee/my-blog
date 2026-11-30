import { describe, expect, it } from 'bun:test'

import { clientIpHeaders } from '../src/lib/client-ip-headers'

describe('clientIpHeaders', () => {
  it('forwards the address added by the closest proxy', () => {
    expect(clientIpHeaders('1.1.1.1, 203.0.113.7', 'secret')).toEqual({
      'x-client-ip': '203.0.113.7',
      'x-internal-secret': 'secret',
    })
  })

  it('sends nothing without the secret or without an address', () => {
    expect(clientIpHeaders('203.0.113.7', undefined)).toEqual({})

    expect(clientIpHeaders(null, 'secret')).toEqual({})
  })
})
