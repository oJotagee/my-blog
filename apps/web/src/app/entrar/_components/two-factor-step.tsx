'use client'

import { ArrowRightIcon, LoaderCircleIcon } from 'lucide-react'
import { useActionState, useState } from 'react'

import { Button } from '@/components/ui/button'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'

import { loginTwoFactor } from '../actions'

type Props = { challengeToken: string; email: string; onBack: () => void }

export function TwoFactorStep({ challengeToken, email, onBack }: Props) {
  const [state, action, pending] = useActionState(loginTwoFactor, {})

  const [method, setMethod] = useState<'code' | 'recovery'>('code')

  const isCode = method === 'code'

  const invalid = Boolean(state.error)

  const SubmitIcon = pending ? LoaderCircleIcon : ArrowRightIcon

  return (
    <form action={action} className="border-t border-line-strong pt-8">
      <input type="hidden" name="challengeToken" value={challengeToken} />
      <input type="hidden" name="email" value={email} />
      <input type="hidden" name="method" value={method} />
      <FieldGroup>
        <Field data-invalid={invalid}>
          <FieldLabel htmlFor="two-factor">
            {isCode ? 'Código do app autenticador' : 'Código de recuperação'}
          </FieldLabel>
          <FieldDescription>
            {isCode
              ? 'Abra o app autenticador e digite os 6 dígitos do jg/blog.'
              : 'Use um dos códigos que você guardou ao ativar. Cada um vale uma vez.'}
          </FieldDescription>
          <Input
            // A chave troca o campo ao mudar de método, limpando o valor.
            key={method}
            id="two-factor"
            name="value"
            autoFocus
            required
            aria-invalid={invalid}
            {...(isCode
              ? {
                  inputMode: 'numeric',
                  autoComplete: 'one-time-code',
                  pattern: '\\d{6}',
                  maxLength: 6,
                  placeholder: '000000',
                  className: 'font-mono tracking-[0.4em]',
                }
              : {
                  autoComplete: 'off',
                  autoCapitalize: 'none',
                  spellCheck: false,
                  maxLength: 11,
                  placeholder: 'abcde-fghij',
                  className: 'font-mono',
                })}
          />
          {state.error && <FieldError>{state.error}</FieldError>}
        </Field>

        {state.expired ? (
          <Button type="button" size="lg" onClick={onBack} className="mt-3">
            Entrar de novo
          </Button>
        ) : (
          <Button type="submit" size="lg" disabled={pending} className="mt-3 justify-between px-4">
            {pending ? 'Conferindo...' : 'Confirmar e entrar'}
            <SubmitIcon className={pending ? 'animate-spin' : undefined} data-icon="inline-end" />
          </Button>
        )}

        <div className="flex flex-wrap justify-between gap-2 text-xs">
          <button
            type="button"
            onClick={() => setMethod(isCode ? 'recovery' : 'code')}
            className="text-muted-foreground underline underline-offset-4 hover:text-foreground"
          >
            {isCode ? 'Usar um código de recuperação' : 'Usar o app autenticador'}
          </button>
          <button
            type="button"
            onClick={onBack}
            className="text-muted-foreground underline underline-offset-4 hover:text-foreground"
          >
            Voltar
          </button>
        </div>
      </FieldGroup>
    </form>
  )
}
