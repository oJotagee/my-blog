'use client'

import { PlusIcon } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  BLOCK_LABELS,
  type BlockType,
  type DraftSection,
  move,
  newBlock,
  newSection,
} from '@/lib/editor'
import { twoDigits } from '@/lib/format'
import { EditorCard } from '../../../_components/editor-card'
import { BlockEditor } from './block-editor'
import { ItemControls } from './item-controls'

const BLOCK_TYPES = Object.keys(BLOCK_LABELS) as BlockType[]

type Props = {
  sections: DraftSection[]
  onChange: (change: (sections: DraftSection[]) => DraftSection[]) => void
}

export function ContentCard({ sections, onChange }: Props) {
  const update = (key: string, change: (section: DraftSection) => DraftSection) =>
    onChange((current) =>
      current.map((section) => (section.key === key ? change(section) : section)),
    )

  return (
    <EditorCard
      title="Conteúdo"
      action={
        <Button
          type="button"
          variant="ghost"
          size="xs"
          disabled={sections.length >= 30}
          onClick={() => onChange((current) => [...current, newSection()])}
        >
          <PlusIcon />
          Adicionar seção
        </Button>
      }
    >
      {sections.length === 0 && (
        <p className="text-xs text-faint">Adicione uma seção para começar a escrever.</p>
      )}
      {sections.map((section, index) => (
        <div key={section.key} className="rounded-md border border-border bg-background">
          <div className="flex items-center gap-3 border-b border-border px-3 py-2">
            <span className="font-mono text-[0.625rem] text-faint">{twoDigits(index + 1)}</span>
            <div className="grid flex-1 gap-2 sm:grid-cols-[2fr_1fr]">
              <Input
                value={section.title}
                maxLength={160}
                onChange={(event) =>
                  update(section.key, (current) => ({ ...current, title: event.target.value }))
                }
                placeholder="Título da seção"
                aria-label="Título da seção"
              />
              <Input
                value={section.label}
                maxLength={60}
                onChange={(event) =>
                  update(section.key, (current) => ({ ...current, label: event.target.value }))
                }
                placeholder="Rótulo (opcional)"
                aria-label="Rótulo da seção"
              />
            </div>
            <ItemControls
              name="seção"
              index={index}
              total={sections.length}
              onMove={(step) => onChange((current) => move(current, index, step))}
              onRemove={() => {
                const filled = section.blocks.length > 0

                if (filled && !window.confirm('Remover a seção e os blocos dela?')) return

                onChange((current) => current.filter((other) => other.key !== section.key))
              }}
            />
          </div>

          <div className="space-y-3 p-3">
            {section.blocks.map((block, position) => (
              <BlockEditor
                key={block.key}
                block={block}
                index={position}
                total={section.blocks.length}
                onChange={(change) =>
                  update(section.key, (current) => ({
                    ...current,
                    blocks: current.blocks.map((other) =>
                      other.key === block.key ? change(other) : other,
                    ),
                  }))
                }
                onMove={(step) =>
                  update(section.key, (current) => ({
                    ...current,
                    blocks: move(current.blocks, position, step),
                  }))
                }
                onRemove={() =>
                  update(section.key, (current) => ({
                    ...current,
                    blocks: current.blocks.filter((other) => other.key !== block.key),
                  }))
                }
              />
            ))}
            <div className="flex flex-wrap gap-2">
              {BLOCK_TYPES.map((type) => (
                <Button
                  key={type}
                  type="button"
                  variant="outline"
                  size="xs"
                  disabled={section.blocks.length >= 100}
                  onClick={() =>
                    update(section.key, (current) => ({
                      ...current,
                      blocks: [...current.blocks, newBlock(type)],
                    }))
                  }
                >
                  <PlusIcon />
                  {BLOCK_LABELS[type]}
                </Button>
              ))}
            </div>
          </div>
        </div>
      ))}
    </EditorCard>
  )
}
