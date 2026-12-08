'use client'

import { useMutation } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'

import { disableTwoFactor, replaceRecoveryCodes } from '../_actions/two-factor'
import { CodeField, PasswordField } from './fields'
import { RecoveryCodesList } from './recovery-codes-list'

const FAILURE = 'Não foi possível falar com o servidor. Tente de novo.'

const MODES = {
  disable: {
    trigger: 'Desativar',
    title: 'Desativar login em duas etapas',
    description: 'Depois disso, a senha sozinha volta a dar acesso ao painel.',
    submit: 'Desativar',
    pending: 'Desativando...',
  },
  codes: {
    trigger: 'Gerar novos códigos',
    title: 'Gerar novos códigos de recuperação',
    description: 'Os códigos atuais param de funcionar assim que os novos forem gerados.',
    submit: 'Gerar códigos',
    pending: 'Gerando...',
  },
}

/** Pede senha e código antes de desativar o 2FA ou trocar os códigos de recuperação. */
export function ConfirmDialog({ mode }: { mode: keyof typeof MODES }) {
  const text = MODES[mode]

  const router = useRouter()

  const [open, setOpen] = useState(false)

  const [password, setPassword] = useState('')

  const [code, setCode] = useState('')

  const [recovery, setRecovery] = useState(false)

  const [error, setError] = useState<string>()

  const [codes, setCodes] = useState<string[]>()

  const submit = useMutation({
    mutationFn: async () => {
      if (mode === 'codes') return replaceRecoveryCodes(password, code)

      const result = await disableTwoFactor(password, recovery ? { recoveryCode: code } : { code })

      return { error: result.error, data: undefined }
    },
    onSuccess: ({ data, error: message }) => {
      if (message) return setError(message)

      if (data) return setCodes(data)

      toast.success('Login em duas etapas desativado.')

      change(false)
    },
    onError: () => setError(FAILURE),
  })

  function change(next: boolean) {
    setOpen(next)

    if (!next) {
      router.refresh()

      setPassword('')

      setCode('')

      setRecovery(false)

      setError(undefined)

      setCodes(undefined)
    }
  }

  const ready = password && (recovery ? code.trim().length >= 10 : code.length === 6)

  return (
    <Dialog open={open} onOpenChange={change}>
      <DialogTrigger render={<Button variant="outline" />}>{text.trigger}</DialogTrigger>
      <DialogContent>
        <DialogTitle>{codes ? 'Seus novos códigos de recuperação' : text.title}</DialogTitle>
        <DialogDescription>
          {codes ? 'Guarde estes códigos. Os anteriores já não funcionam.' : text.description}
        </DialogDescription>
        {codes ? (
          <div className="grid gap-5">
            <RecoveryCodesList codes={codes} />
            <Button variant="solid" onClick={() => change(false)}>
              Concluir
            </Button>
          </div>
        ) : (
          <form
            className="grid gap-5"
            onSubmit={(event) => {
              event.preventDefault()

              submit.mutate()
            }}
          >
            <PasswordField
              id={`${mode}-password`}
              value={password}
              onChange={setPassword}
              autoFocus
            />
            <CodeField
              key={String(recovery)}
              id={`${mode}-code`}
              value={code}
              onChange={setCode}
              recovery={recovery}
              error={error}
            />
            {mode === 'disable' && (
              <button
                type="button"
                className="justify-self-start text-xs text-muted-foreground underline underline-offset-4 hover:text-foreground"
                onClick={() => {
                  setRecovery((value) => !value)

                  setCode('')
                }}
              >
                {recovery
                  ? 'Usar o app autenticador'
                  : 'Sem o celular? Use um código de recuperação'}
              </button>
            )}
            <Button
              type="submit"
              variant={mode === 'disable' ? 'destructive' : 'solid'}
              disabled={!ready || submit.isPending}
            >
              {submit.isPending ? text.pending : text.submit}
            </Button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  )
}
