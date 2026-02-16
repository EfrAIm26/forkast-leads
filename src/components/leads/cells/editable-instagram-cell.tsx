import { useState, useRef, useEffect } from 'react'
import { Instagram } from 'lucide-react'

interface EditableInstagramCellProps {
  value: string
  onSave: (value: string) => void
}

export function EditableInstagramCell({ value, onSave }: EditableInstagramCellProps) {
  const [editing, setEditing] = useState(false)
  const [editValue, setEditValue] = useState(value || '')
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    setEditValue(value || '')
  }, [value])

  useEffect(() => {
    if (editing) inputRef.current?.focus()
  }, [editing])

  const save = () => {
    setEditing(false)
    const cleaned = (editValue || '').replace(/^@/, '').trim()
    if (cleaned !== (value || '').replace(/^@/, '').trim()) onSave(cleaned)
  }

  if (editing) {
    return (
      <input
        ref={inputRef}
        value={editValue}
        onChange={(e) => setEditValue(e.target.value)}
        onBlur={save}
        onKeyDown={(e) => {
          if (e.key === 'Enter') save()
          if (e.key === 'Escape') { setEditing(false); setEditValue(value || '') }
        }}
        onClick={(e) => e.stopPropagation()}
        placeholder="username"
        className="w-full bg-white border border-forkast-300 rounded px-1.5 py-0.5 text-sm outline-none ring-1 ring-forkast-400"
      />
    )
  }

  if (!value) {
    return (
      <span
        onClick={(e) => { e.stopPropagation(); setEditing(true) }}
        className="text-sm text-muted-foreground cursor-pointer hover:text-forkast-500 hover:underline"
      >
        + Agregar
      </span>
    )
  }

  return (
    <span
      onClick={(e) => e.stopPropagation()}
      onDoubleClick={(e) => { e.stopPropagation(); setEditing(true) }}
      className="inline-flex items-center gap-1.5 text-sm text-forkast-500 hover:text-forkast-700 cursor-pointer group"
    >
      <a
        href={`https://instagram.com/${value}`}
        target="_blank"
        rel="noopener noreferrer"
        onClick={(e) => e.stopPropagation()}
        className="inline-flex items-center gap-1"
      >
        <Instagram className="h-3.5 w-3.5 opacity-60" />
        @{value}
      </a>
    </span>
  )
}
