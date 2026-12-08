import { and, count, eq, exists, isNotNull, isNull, lt, lte, ne, or, sql } from 'drizzle-orm'

import { db } from '../../db'
import { recoveryCodeSchema, sessionSchema, twoFactorSchema } from '../../db/schema'

const MAIN = 'main'

// As escritas conferem o segredo: uma desativação no meio do caminho cancela a outra.
function withSecret(secret: string) {
  return exists(
    db
      .select({ id: twoFactorSchema.id })
      .from(twoFactorSchema)
      .where(and(eq(twoFactorSchema.id, MAIN), eq(twoFactorSchema.secret, secret))),
  )
}

function insertRecoveryCodes(secret: string, codeHashes: string[]) {
  return codeHashes.map((codeHash) =>
    db.insert(recoveryCodeSchema).select(
      db
        .select({ codeHash: sql<string>`${codeHash}::text`.as('code_hash') })
        .from(twoFactorSchema)
        .where(and(eq(twoFactorSchema.id, MAIN), eq(twoFactorSchema.secret, secret))),
    ),
  )
}

export const twoFactorRepository = {
  async find() {
    const [row] = await db
      .select()
      .from(twoFactorSchema)
      .where(eq(twoFactorSchema.id, MAIN))
      .limit(1)

    return row
  },

  async countRecoveryCodesLeft() {
    const [row] = await db
      .select({ total: count() })
      .from(recoveryCodeSchema)
      .where(isNull(recoveryCodeSchema.usedAt))

    return row?.total ?? 0
  },

  async savePendingSecret(pendingSecret: string) {
    const saved = await db
      .insert(twoFactorSchema)
      .values({ id: MAIN, pendingSecret })
      .onConflictDoUpdate({
        target: twoFactorSchema.id,
        set: { pendingSecret },
        setWhere: isNull(twoFactorSchema.enabledAt),
      })
      .returning({ id: twoFactorSchema.id })

    return saved.length > 0
  },

  async enable(pendingSecret: string, step: number, codeHashes: string[], keepSessionId: string) {
    const [enabled] = await db.batch([
      db
        .update(twoFactorSchema)
        .set({
          secret: pendingSecret,
          pendingSecret: null,
          enabledAt: sql`now()`,
          lastStep: step,
          failedAttempts: 0,
          lockedUntil: null,
        })
        .where(
          and(
            eq(twoFactorSchema.id, MAIN),
            eq(twoFactorSchema.pendingSecret, pendingSecret),
            isNull(twoFactorSchema.enabledAt),
          ),
        )
        .returning({ id: twoFactorSchema.id }),
      db.delete(recoveryCodeSchema).where(withSecret(pendingSecret)),
      ...insertRecoveryCodes(pendingSecret, codeHashes),
      // Quem entrou antes, com a senha só, perde o acesso.
      db
        .update(sessionSchema)
        .set({ revokedAt: sql`now()` })
        .where(
          and(
            isNull(sessionSchema.revokedAt),
            ne(sessionSchema.id, keepSessionId),
            withSecret(pendingSecret),
          ),
        ),
    ])

    return enabled.length > 0
  },

  async consumeStep(secret: string, step: number) {
    const consumed = await db
      .update(twoFactorSchema)
      .set({ lastStep: step })
      .where(
        and(
          eq(twoFactorSchema.id, MAIN),
          eq(twoFactorSchema.secret, secret),
          or(isNull(twoFactorSchema.lastStep), lt(twoFactorSchema.lastStep, step)),
        ),
      )
      .returning({ id: twoFactorSchema.id })

    return consumed.length > 0
  },

  async useRecoveryCode(codeHash: string) {
    const used = await db
      .update(recoveryCodeSchema)
      .set({ usedAt: sql`now()` })
      .where(
        and(
          eq(recoveryCodeSchema.codeHash, codeHash),
          isNull(recoveryCodeSchema.usedAt),
          exists(
            db
              .select({ id: twoFactorSchema.id })
              .from(twoFactorSchema)
              .where(and(eq(twoFactorSchema.id, MAIN), isNotNull(twoFactorSchema.enabledAt))),
          ),
        ),
      )
      .returning({ id: recoveryCodeSchema.id })

    return used.length > 0
  },

  /**
   * Conta a tentativa antes de conferir o código, num único UPDATE: pedidos simultâneos
   * não passam todos pela trava. A tentativa que atinge o limite ainda vale; as seguintes não.
   */
  async claimAttempt(maxAttempts: number, lockMinutes: number) {
    const reachesLimit = sql`${twoFactorSchema.failedAttempts} + 1 >= ${maxAttempts}`

    const claimed = await db
      .update(twoFactorSchema)
      .set({
        failedAttempts: sql`case when ${reachesLimit} then 0 else ${twoFactorSchema.failedAttempts} + 1 end`,
        lockedUntil: sql`case when ${reachesLimit} then now() + make_interval(mins => ${lockMinutes}) else null end`,
      })
      .where(
        and(
          eq(twoFactorSchema.id, MAIN),
          isNotNull(twoFactorSchema.enabledAt),
          or(isNull(twoFactorSchema.lockedUntil), lte(twoFactorSchema.lockedUntil, sql`now()`)),
        ),
      )
      .returning({ id: twoFactorSchema.id })

    return claimed.length > 0
  },

  async clearFailures() {
    await db
      .update(twoFactorSchema)
      .set({ failedAttempts: 0, lockedUntil: null })
      .where(eq(twoFactorSchema.id, MAIN))
  },

  async replaceRecoveryCodes(secret: string, codeHashes: string[]) {
    await db.batch([
      db.delete(recoveryCodeSchema).where(withSecret(secret)),
      ...insertRecoveryCodes(secret, codeHashes),
    ])
  },

  async disable(secret: string) {
    const [disabled] = await db.batch([
      db
        .update(twoFactorSchema)
        .set({
          secret: null,
          pendingSecret: null,
          enabledAt: null,
          lastStep: null,
          failedAttempts: 0,
          lockedUntil: null,
        })
        .where(and(eq(twoFactorSchema.id, MAIN), eq(twoFactorSchema.secret, secret)))
        .returning({ id: twoFactorSchema.id }),
      db.delete(recoveryCodeSchema).where(
        exists(
          db
            .select({ id: twoFactorSchema.id })
            .from(twoFactorSchema)
            .where(and(eq(twoFactorSchema.id, MAIN), isNull(twoFactorSchema.enabledAt))),
        ),
      ),
    ])

    return disabled.length > 0
  },
}
