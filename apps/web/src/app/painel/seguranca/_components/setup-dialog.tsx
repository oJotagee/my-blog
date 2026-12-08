'use client'

import { useMutation, useQuery } from '@tanstack/react-query'
import { CopyIcon, LoaderCircleIcon } from 'lucide-react'
import { useRouter } from 'next/navigation'
import QRCode from 'qrcode'
import { useState } from 'react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Field, FieldLabel } from '@/components/ui/field'
import { formatSecret } from '@/lib/two-factor'

import { enableTwoFactor, startTwoFactor, type TwoFactorSetup } from '../_actions/two-factor'
import { CodeField, PasswordField } from './fields'
import { RecoveryCodesList } from './recovery-codes-list'

const FAILURE = 'Não foi possível falar com o servidor. Tente de novo.'

type Step =
  | { name: 'password' }
  | { name: 'scan'; setup: TwoFactorSetup }
  | { name: 'codes'; codes: string[] }

const DESCRIPTIONS: Record<Step['name'], string> = {
  password: 'Além da senha, o login vai pedir um código do app autenticador do seu celular.',
  scan: 'Cadastre o jg/blog no app autenticador e digite o código que ele mostrar.',
  codes:
    'Guarde estes códigos em um lugar seguro. Cada um funciona uma vez, se você perder o celular.',
}

function ScanStep({ setup, onDone }: { setup: TwoFactorSetup; onDone: (codes: string[]) => void }) {
  const [code, setCode] = useState('')

  const [error, setError] = useState<string>()

  const qr = useQuery({
    queryKey: ['two-factor-qr', setup.otpauthUrl],
    queryFn: () => QRCode.toDataURL(setup.otpauthUrl, { margin: 2, width: 512 }),
    staleTime: Number.POSITIVE_INFINITY,
  })

  const enable = useMutation({
    mutationFn: () => enableTwoFactor(code),
    onSuccess: ({ data, error: message }) => (data ? onDone(data) : setError(message)),
    onError: () => setError(FAILURE),
  })

  async function copySecret() {
    try {
      await navigator.clipboard.writeText(setup.secret)

      toast.success('Chave copiada.')
    } catch {
      toast.error('Não foi possível copiar. Digite a chave no app.')
    }
  }

  return (
    <form
      className="grid gap-5"
      onSubmit={(event) => {
        event.preventDefault()

        enable.mutate()
      }}
    >
      <p className="text-sm text-muted-foreground">
        Escaneie com o Google Authenticator, Authy ou 1Password. Se não der, digite a chave.
      </p>
      <div className="grid size-48 place-items-center justify-self-center rounded-lg bg-white p-2">
        {qr.data ? (
          // biome-ignore lint/performance/noImgElement: imagem gerada no navegador, sem otimização.
          <img src={qr.data} alt="QR code para cadastrar o jg/blog no app autenticador" />
        ) : (
          <LoaderCircleIcon className="size-6 animate-spin text-neutral-500" />
        )}
      </div>
      <div className="flex items-center justify-between gap-2 rounded-md border border-border px-3 py-2">
        <code className="min-w-0 font-mono text-sm tracking-wide break-all">
          {formatSecret(setup.secret)}
        </code>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label="Copiar chave"
          onClick={copySecret}
        >
          <CopyIcon />
        </Button>
      </div>
      <CodeField id="setup-code" value={code} onChange={setCode} error={error} autoFocus />
      <Button type="submit" variant="solid" disabled={code.length !== 6 || enable.isPending}>
        {enable.isPending ? 'Ativando...' : 'Ativar'}
      </Button>
    </form>
  )
}

export function SetupDialog() {
  const router = useRouter()

  const [open, setOpen] = useState(false)

  const [step, setStep] = useState<Step>({ name: 'password' })

  const [password, setPassword] = useState('')

  const [error, setError] = useState<string>()

  const [saved, setSaved] = useState(false)

  const start = useMutation({
    mutationFn: () => startTwoFactor(password),
    onSuccess: ({ data, error: message }) => {
      if (!data) return setError(message)

      setPassword('')

      setStep({ name: 'scan', setup: data })
    },
    onError: () => setError(FAILURE),
  })

  // Os códigos só aparecem uma vez: o diálogo não fecha antes de você guardá-los.
  const locked = step.name === 'codes' && !saved

  function change(next: boolean) {
    if (!next && locked) return

    setOpen(next)

    if (!next) {
      // O status só muda na tela depois que o diálogo fecha.
      if (step.name === 'codes') router.refresh()

      setStep({ name: 'password' })

      setPassword('')

      setError(undefined)

      setSaved(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={change}>
      <DialogTrigger render={<Button variant="solid" className="self-start" />}>
        Ativar login em duas etapas
      </DialogTrigger>
      <DialogContent showCloseButton={!locked}>
        <DialogTitle>
          {step.name === 'codes' ? 'Seus códigos de recuperação' : 'Ativar login em duas etapas'}
        </DialogTitle>
        <DialogDescription>{DESCRIPTIONS[step.name]}</DialogDescription>

        {step.name === 'password' && (
          <form
            className="grid gap-5"
            onSubmit={(event) => {
              event.preventDefault()

              start.mutate()
            }}
          >
            <PasswordField
              id="setup-password"
              value={password}
              onChange={setPassword}
              error={error}
              autoFocus
            />
            <Button type="submit" variant="solid" disabled={!password || start.isPending}>
              {start.isPending ? 'Conferindo...' : 'Continuar'}
            </Button>
          </form>
        )}

        {step.name === 'scan' && (
          <ScanStep
            setup={step.setup}
            onDone={(codes) => {
              setStep({ name: 'codes', codes })

              toast.success('Login em duas etapas ativado.')
            }}
          />
        )}

        {step.name === 'codes' && (
          <div className="grid gap-5">
            <RecoveryCodesList codes={step.codes} />
            <Field orientation="horizontal">
              <Checkbox
                id="codes-saved"
                checked={saved}
                onCheckedChange={(checked) => setSaved(checked === true)}
              />
              <FieldLabel htmlFor="codes-saved">Guardei os códigos em um lugar seguro</FieldLabel>
            </Field>
            <Button variant="solid" disabled={!saved} onClick={() => change(false)}>
              Concluir
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
