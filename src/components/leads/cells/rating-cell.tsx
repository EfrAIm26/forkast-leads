import { useState, useRef, useEffect } from 'react'
import { Star } from 'lucide-react'

interface RatingCellProps {
  rating: number | null
  onSave?: (value: number | null) => void
}

export function RatingCell({ rating, onSave }: RatingCellProps) {
  const [editing, setEditing] = useState(false)
  const [editValue, setEditValue] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (editing) {
      setEditValue(rating?.toString() ?? '')
      inputRef.current?.focus()
    }
  }, [editing, rating])

  const save = () => {
    setEditing(false)
    if (!onSave) return
    const v = editValue.trim()
    if (v === '') onSave(null)
    else {
      const n = parseFloat(v)
      if (!isNaN(n) && n >= 0 && n <= 5) onSave(n)
    }
  }

  if (editing && onSave) {
    return (
      <input
        ref={inputRef}
        type="number"
        min="0"
        max="5"
        step="0.1"
        value={editValue}
        onChange={(e) => setEditValue(e.target.value)}
        onBlur={save}
        onKeyDown={(e) => { if (e.key === 'Enter') save(); if (e.key === 'Escape') setEditing(false) }}
        onClick={(e) => e.stopPropagation()}
        className="w-14 bg-white border border-forkast-300 rounded px-1 py-0.5 text-xs tabular-nums outline-none ring-1 ring-forkast-400"
      />
    )
  }

  if (rating === null) {
    return (
      <span
        onDoubleClick={(e) => { e.stopPropagation(); if (onSave) setEditing(true) }}
        className={`text-sm text-muted-foreground ${onSave ? 'cursor-pointer hover:bg-forkast-50/50 rounded px-0.5 -mx-0.5' : ''}`}
        title={onSave ? 'Doble click para editar' : undefined}
      >
        —
      </span>
    )
  }

  const fullStars = Math.floor(rating)
  const hasHalf = rating - fullStars >= 0.3

  return (
    <div
      onDoubleClick={(e) => { e.stopPropagation(); if (onSave) setEditing(true) }}
      className={`flex items-center gap-1 ${onSave ? 'cursor-pointer hover:bg-forkast-50/50 rounded px-0.5 -mx-0.5' : ''}`}
      title={onSave ? 'Doble click para editar' : undefined}
    >
      <div className="flex items-center">
        {[1, 2, 3, 4, 5].map((i) => (
          <Star
            key={i}
            className={`h-3 w-3 ${
              i <= fullStars
                ? 'fill-amber-400 text-amber-400'
                : i === fullStars + 1 && hasHalf
                ? 'fill-amber-400/50 text-amber-400'
                : 'text-gray-200'
            }`}
          />
        ))}
      </div>
      <span className="text-xs font-medium text-muted-foreground tabular-nums">{rating}</span>
    </div>
  )
}
