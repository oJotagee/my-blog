import { cn } from 'cn'

import { EditorCard } from '../../_components/editor-card'
import type { TwoFactorStatus } from '../_data-access/get-two-factor'
import { ConfirmDialog } from './confirm-dialog'
import { SetupDialog } from './setup-dialog'

function codesLeft(left: number) {
  if (left === 0) return 'Você não tem mais códigos de recuperação. Gere novos.'

  return left === 1 ? 'Resta 1 código de recuperação.' : `Restam ${left} códigos de recuperação.`
}

export function TwoFactorPanel({ status }: { status: TwoFactorStatus }) {
  return (
    <EditorCard
      title="Login em duas etapas"
      action={
        <span
          className={cn(
            'rounded-full border px-2 py-0.5 font-mono text-[0.625rem]',
            status.enabled ? 'border-foreground text-foreground' : 'border-line-strong text-faint',
          )}
        >
          {status.enabled ? 'Ativo' : 'Desativado'}
        </span>
      }
    >
      <p className="max-w-xl text-sm leading-relaxed text-muted-foreground">
        {status.enabled
          ? 'Além da senha, o login pede um código do seu app autenticador. Quem descobrir a senha não entra sem o celular.'
          : 'Proteja o painel pedindo, além da senha, um código do app autenticador do seu celular. Assim, uma senha vazada não basta para entrar.'}
      </p>
      {status.enabled ? (
        <>
          <p className={cn('text-sm', status.recoveryCodesLeft === 0 && 'text-destructive')}>
            {codesLeft(status.recoveryCodesLeft)}
          </p>
          <div className="flex flex-wrap gap-3">
            <ConfirmDialog mode="codes" />
            <ConfirmDialog mode="disable" />
          </div>
        </>
      ) : (
        <SetupDialog />
      )}
    </EditorCard>
  )
}
