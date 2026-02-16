import { useState, useRef, useEffect } from 'react'

interface EditableCellProps {
  value: string | number | null
  onSave: (value: string) => void
  type?: 'text' | 'number'
  placeholder?: string
  className?: string
  displayFormatter?: (value: string | number | null) => string
}

export function EditableCell({ value, onSave, type = 'text', placeholder = '—', className = '', displayFormatter }: EditableCellProps) {
  const [editing, setEditing] = useState(false)
  const [editValue, setEditValue] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (editing && inputRef.current) {
      inputRef.current.focus()
      inputRef.current.select()
    }
  }, [editing])

  const startEdit = (e: React.MouseEvent) => {
    e.stopPropagation()
    setEditValue(value?.toString() ?? '')
    setEditing(true)
  }

  const save = () => {
    setEditing(false)
    const trimmed = editValue.trim()
    if (trimmed !== (value?.toString() ?? '')) {
      onSave(trimmed)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') save()
    if (e.key === 'Escape') { setEditing(false) }
  }

  if (editing) {
    return (
      <input
        ref={inputRef}
        type={type}
        value={editValue}
        onChange={(e) => setEditValue(e.target.value)}
        onBlur={save}
        onKeyDown={handleKeyDown}
        onClick={(e) => e.stopPropagation()}
        className={`w-full bg-white border border-forkast-300 rounded px-1.5 py-0.5 text-sm outline-none ring-1 ring-forkast-400 ${className}`}
      />
    )
  }

  const displayValue = displayFormatter
    ? displayFormatter(value)
    : (value?.toString() || '')

  return (
    <span
      onDoubleClick={startEdit}
      className={`block truncate cursor-text text-sm hover:bg-forkast-50/50 rounded px-0.5 -mx-0.5 transition-colors ${
        !displayValue ? 'text-muted-foreground' : ''
      } ${className}`}
      title="Doble click para editar"
    >
      {displayValue || placeholder}
    </span>
  )
}
