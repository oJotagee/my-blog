'use client'

import { PlusIcon } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { type DraftReference, move, newReference } from '@/lib/editor'

import { EditorCard } from '../../../_components/editor-card'
import { ItemControls } from './item-controls'

const FIELDS = [
  { name: 'title', placeholder: 'Título', max: 200 },
  { name: 'url', placeholder: 'https://...', max: 2048 },
  { name: 'author', placeholder: 'Autor (opcional)', max: 120 },
  { name: 'note', placeholder: 'Nota (opcional)', max: 120 },
] as const

type Props = {
  references: DraftReference[]
  onChange: (change: (references: DraftReference[]) => DraftReference[]) => void
}

export function ReferencesCard({ references, onChange }: Props) {
  return (
    <EditorCard
      title="Referências"
      action={
        <Button
          type="button"
          variant="ghost"
          size="xs"
          disabled={references.length >= 30}
          onClick={() => onChange((current) => [...current, newReference()])}
        >
          <PlusIcon />
          Adicionar
        </Button>
      }
    >
      {references.length === 0 && <p className="text-xs text-faint">Nenhuma referência.</p>}
      {references.map((reference, index) => (
        <div key={reference.key} className="flex items-start gap-2">
          <div className="grid flex-1 gap-2 sm:grid-cols-2">
            {FIELDS.map(({ name, placeholder, max }) => (
              <Input
                key={name}
                value={reference[name]}
                maxLength={max}
                placeholder={placeholder}
                aria-label={`${placeholder}, referência ${index + 1}`}
                onChange={(event) =>
                  onChange((current) =>
                    current.map((other) =>
                      other.key === reference.key
                        ? { ...other, [name]: event.target.value }
                        : other,
                    ),
                  )
                }
              />
            ))}
          </div>
          <ItemControls
            name="referência"
            index={index}
            total={references.length}
            onMove={(step) => onChange((current) => move(current, index, step))}
            onRemove={() =>
              onChange((current) => current.filter((other) => other.key !== reference.key))
            }
          />
        </div>
      ))}
    </EditorCard>
  )
}
