import { describe, expect, it } from 'bun:test'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const envFile = join(import.meta.dir, '../../../src/config/env.ts')

// Em outra pasta e outro processo: assim o Bun não carrega o .env do projeto.
function start(variables: Record<string, string>) {
  return Bun.spawnSync([process.execPath, envFile], {
    cwd: tmpdir(),
    env: {
      NODE_ENV: 'production',
      DATABASE_URL: process.env.DATABASE_URL as string,
      JWT_SECRET: process.env.JWT_SECRET as string,
      ADMIN_EMAIL: process.env.ADMIN_EMAIL as string,
      ADMIN_PASSWORD_HASH: process.env.ADMIN_PASSWORD_HASH as string,
      ...variables,
    },
  })
}

describe('environment', () => {
  it('refuses to start in production without INTERNAL_API_SECRET', () => {
    const result = start({})

    expect(result.exitCode).toBe(1)

    expect(result.stderr.toString()).toContain('INTERNAL_API_SECRET')
  })

  it('starts in production with it', () => {
    expect(start({ INTERNAL_API_SECRET: 'x'.repeat(32) }).exitCode).toBe(0)
  })

  it('does not require it in development', () => {
    expect(start({ NODE_ENV: 'development' }).exitCode).toBe(0)
  })
})
