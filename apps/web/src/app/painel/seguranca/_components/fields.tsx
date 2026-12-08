import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'

type Props = {
  id: string
  value: string
  onChange: (value: string) => void
  error?: string
  autoFocus?: boolean
}

export function PasswordField({ id, value, onChange, error, autoFocus }: Props) {
  return (
    <Field data-invalid={Boolean(error)}>
      <FieldLabel htmlFor={id}>Sua senha</FieldLabel>
      <Input
        id={id}
        type="password"
        autoComplete="current-password"
        maxLength={72}
        value={value}
        autoFocus={autoFocus}
        aria-invalid={Boolean(error)}
        onChange={(event) => onChange(event.target.value)}
      />
      {error && <FieldError>{error}</FieldError>}
    </Field>
  )
}

type CodeProps = Props & { recovery?: boolean }

export function CodeField({ id, value, onChange, error, autoFocus, recovery }: CodeProps) {
  return (
    <Field data-invalid={Boolean(error)}>
      <FieldLabel htmlFor={id}>
        {recovery ? 'Código de recuperação' : 'Código de 6 dígitos do app'}
      </FieldLabel>
      <Input
        id={id}
        value={value}
        autoFocus={autoFocus}
        aria-invalid={Boolean(error)}
        onChange={(event) =>
          onChange(recovery ? event.target.value : event.target.value.replace(/\D/g, ''))
        }
        {...(recovery
          ? { autoComplete: 'off', spellCheck: false, maxLength: 11, placeholder: 'abcde-fghij' }
          : {
              inputMode: 'numeric',
              autoComplete: 'one-time-code',
              maxLength: 6,
              placeholder: '000000',
            })}
        className="font-mono tracking-widest"
      />
      {error && <FieldError>{error}</FieldError>}
    </Field>
  )
}
