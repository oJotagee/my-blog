import { afterEach, beforeEach, describe, expect, it, mock, spyOn } from 'bun:test'
import { Secret, TOTP } from 'otpauth'

import { env } from '../../../../src/config/env'
import { twoFactorService } from '../../../../src/modules/two-factor/two-factor.service'
import { createTestApp, signIn } from '../../support/app'
import { useInMemoryRepositories } from '../../support/memory-repositories'

const credentials = { email: 'admin@example.com', password: 'admin-password' }

const STEP_MS = 30_000

describe('two-factor authentication', () => {
  let store: ReturnType<typeof useInMemoryRepositories>

  let app: Awaited<ReturnType<typeof createTestApp>>

  let headers: { authorization: string }

  let sessionId: string

  const key = env.TOTP_ENCRYPTION_KEY

  const passwordHash = env.ADMIN_PASSWORD_HASH

  beforeEach(async () => {
    store = useInMemoryRepositories()

    app = await createTestApp()

    const signedIn = signIn(app, store)

    headers = signedIn.headers

    sessionId = signedIn.session.id
  })

  afterEach(async () => {
    Object.assign(env, { TOTP_ENCRYPTION_KEY: key, ADMIN_PASSWORD_HASH: passwordHash })

    await app.close()

    mock.restore()
  })

  const admin = (method: 'GET' | 'POST', url: string, payload?: object) =>
    app.inject({ method, url: `/admin/two-factor${url}`, headers, payload })

  // Cada passo de 30 s aceita um código só, então os testes avançam no tempo.
  const code = (secret: string, steps = 0) =>
    TOTP.generate({ secret: Secret.fromBase32(secret), timestamp: Date.now() + steps * STEP_MS })

  async function enable() {
    const { secret } = (await admin('POST', '/setup', { password: credentials.password })).json()

    const response = await admin('POST', '/enable', { code: code(secret) })

    return { secret, recoveryCodes: response.json().recoveryCodes as string[] }
  }

  const login = () => app.inject({ method: 'POST', url: '/auth/login', payload: credentials })

  async function challenge() {
    return (await login()).json().challengeToken as string
  }

  const finish = (payload: object) =>
    app.inject({ method: 'POST', url: '/auth/login/two-factor', payload })

  it('requires authentication on the admin routes', async () => {
    const calls = [
      ['GET', ''],
      ['POST', '/setup'],
      ['POST', '/enable'],
      ['POST', '/disable'],
      ['POST', '/recovery-codes'],
    ] as const

    const statuses = await Promise.all(
      calls.map(
        async ([method, url]) =>
          (await app.inject({ method, url: `/admin/two-factor${url}` })).statusCode,
      ),
    )

    expect(statuses).toEqual([401, 401, 401, 401, 401])
  })

  it('starts disabled and keeps the plain login', async () => {
    expect((await admin('GET', '')).json()).toEqual({ enabled: false, recoveryCodesLeft: 0 })

    expect((await login()).json().accessToken).toBeString()
  })

  it('asks for the password before showing the secret', async () => {
    const wrong = await admin('POST', '/setup', { password: 'nope' })

    expect(wrong.statusCode).toBe(401)

    const right = (await admin('POST', '/setup', { password: credentials.password })).json()

    expect(right.secret).toMatch(/^[A-Z2-7]{32}$/)

    expect(right.otpauthUrl).toStartWith('otpauth://totp/jg%2Fblog:')

    expect(store.twoFactor?.pendingSecret).not.toContain(right.secret)
  })

  it('cannot start without the encryption key', async () => {
    env.TOTP_ENCRYPTION_KEY = undefined

    const response = await admin('POST', '/setup', { password: credentials.password })

    expect(response.statusCode).toBe(503)
  })

  it('enables with a code from the app, returns 10 recovery codes and ends the other sessions', async () => {
    const other = signIn(app, store).session

    const { secret } = (await admin('POST', '/setup', { password: credentials.password })).json()

    expect((await admin('POST', '/enable', { code: '000000' })).statusCode).toBe(400)

    const response = await admin('POST', '/enable', { code: code(secret) })

    expect(response.statusCode).toBe(200)

    expect(response.json().recoveryCodes).toHaveLength(10)

    expect(response.json().recoveryCodes[0]).toMatch(/^[a-z2-7]{5}-[a-z2-7]{5}$/)

    expect((await admin('GET', '')).json()).toEqual({ enabled: true, recoveryCodesLeft: 10 })

    expect(other.revokedAt).toBeInstanceOf(Date)

    expect(store.sessions.find((session) => session.id === sessionId)?.revokedAt).toBeNull()
  })

  it('refuses to enable without a setup and to set up twice', async () => {
    expect((await admin('POST', '/enable', { code: '123456' })).statusCode).toBe(400)

    await enable()

    expect((await admin('POST', '/setup', { password: credentials.password })).statusCode).toBe(409)
  })

  it('asks for the code after the password and logs in with it', async () => {
    const { secret } = await enable()

    const first = await login()

    expect(first.json()).toEqual({ twoFactorRequired: true, challengeToken: expect.any(String) })

    expect(first.cookies).toHaveLength(0)

    const sessions = store.sessions.length

    const response = await finish({
      challengeToken: first.json().challengeToken,
      code: code(secret, 1),
    })

    expect(response.statusCode).toBe(200)

    expect(response.json().accessToken).toBeString()

    expect(response.cookies.some((cookie) => cookie.name === 'refreshToken')).toBe(true)

    expect(store.sessions).toHaveLength(sessions + 1)
  })

  it('accepts each app code only once', async () => {
    const { secret } = await enable()

    const reused = await finish({ challengeToken: await challenge(), code: code(secret) })

    expect(reused.statusCode).toBe(401)
  })

  it('accepts each recovery code only once', async () => {
    const { recoveryCodes } = await enable()

    const [recoveryCode = ''] = recoveryCodes

    const first = await finish({
      challengeToken: await challenge(),
      recoveryCode: recoveryCode.toUpperCase(),
    })

    expect(first.statusCode).toBe(200)

    const again = await finish({ challengeToken: await challenge(), recoveryCode })

    expect(again.statusCode).toBe(401)

    expect((await admin('GET', '')).json().recoveryCodesLeft).toBe(9)
  })

  it('locks the code step after 5 wrong codes', async () => {
    const { secret } = await enable()

    const token = await challenge()

    for (let attempt = 0; attempt < 5; attempt++) {
      expect((await finish({ challengeToken: token, code: '000000' })).statusCode).toBe(401)
    }

    const locked = await finish({ challengeToken: token, code: code(secret, 1) })

    expect(locked.statusCode).toBe(429)
  })

  it('counts wrong codes sent at the same time', async () => {
    await enable()

    // Direto no serviço: as requisições do inject chegam uma de cada vez.
    const results = await Promise.allSettled(
      Array.from({ length: 8 }, () => twoFactorService.verifyLogin({ code: '000000' })),
    )

    const statuses = results.map((result) =>
      result.status === 'rejected' ? (result.reason as { statusCode: number }).statusCode : 200,
    )

    expect(statuses.filter((status) => status === 401)).toHaveLength(5)

    expect(statuses.filter((status) => status === 429)).toHaveLength(3)
  })

  it('locks wrong codes on disable too', async () => {
    const { secret } = await enable()

    for (let attempt = 0; attempt < 5; attempt++) {
      await admin('POST', '/disable', { password: credentials.password, code: '000000' })
    }

    const locked = await admin('POST', '/disable', {
      password: credentials.password,
      code: code(secret, 1),
    })

    expect(locked.statusCode).toBe(429)
  })

  it('keeps the recovery codes working when the encryption key changes', async () => {
    const { secret, recoveryCodes } = await enable()

    env.TOTP_ENCRYPTION_KEY = Buffer.alloc(32, 9)

    const appCode = await finish({ challengeToken: await challenge(), code: code(secret, 1) })

    expect(appCode.statusCode).toBe(503)

    const recovery = await finish({
      challengeToken: await challenge(),
      recoveryCode: recoveryCodes[0],
    })

    expect(recovery.statusCode).toBe(200)
  })

  it('does not keep a password-only session if 2FA is turned on during the login', async () => {
    await enable()

    spyOn(twoFactorService, 'isEnabled').mockResolvedValueOnce(false)

    const response = await login()

    expect(response.json()).toEqual({ twoFactorRequired: true, challengeToken: expect.any(String) })

    expect(store.sessions.filter((session) => !session.revokedAt)).toHaveLength(1)
  })

  it('refuses a tampered challenge and one from before a password change', async () => {
    const { secret } = await enable()

    const token = await challenge()

    const tampered = `${token.slice(0, -2)}xx`

    expect((await finish({ challengeToken: tampered, code: code(secret, 1) })).statusCode).toBe(401)

    env.ADMIN_PASSWORD_HASH = await Bun.password.hash('new-password', {
      algorithm: 'bcrypt',
      cost: 4,
    })

    expect((await finish({ challengeToken: token, code: code(secret, 1) })).statusCode).toBe(401)
  })

  it('refuses an expired challenge', async () => {
    const { secret } = await enable()

    const token = await challenge()

    const now = Date.now

    Date.now = () => now() + 6 * 60_000

    try {
      expect((await finish({ challengeToken: token, code: code(secret, 1) })).statusCode).toBe(401)
    } finally {
      Date.now = now
    }
  })

  it('replaces the recovery codes with the password and an app code', async () => {
    const { secret, recoveryCodes } = await enable()

    const response = await admin('POST', '/recovery-codes', {
      password: credentials.password,
      code: code(secret, 1),
    })

    expect(response.json().recoveryCodes).toHaveLength(10)

    const old = await finish({ challengeToken: await challenge(), recoveryCode: recoveryCodes[0] })

    expect(old.statusCode).toBe(401)
  })

  it('disables with the password and a code, and the plain login comes back', async () => {
    const { secret } = await enable()

    const wrong = await admin('POST', '/disable', { password: 'nope', code: code(secret, 1) })

    expect(wrong.statusCode).toBe(401)

    const response = await admin('POST', '/disable', {
      password: credentials.password,
      code: code(secret, 1),
    })

    expect(response.statusCode).toBe(204)

    expect((await admin('GET', '')).json()).toEqual({ enabled: false, recoveryCodesLeft: 0 })

    expect((await login()).json().accessToken).toBeString()
  })
})
