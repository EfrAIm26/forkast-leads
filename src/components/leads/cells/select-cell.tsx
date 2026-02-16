import { useState, useRef, useEffect } from 'react'

interface SelectCellProps {
  value: string
  options: { value: string; label: string; emoji?: string }[]
  onSave: (value: string) => void
  className?: string
}

export function SelectCell({ value, options, onSave, className = '' }: SelectCellProps) {
  const [editing, setEditing] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const h = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node))
        setEditing(false)
    }
    if (editing) document.addEventListener('mousedown', h)
    return () => document.removeEventListener('mousedown', h)
  }, [editing])

  const current = options.find(o => o.value === value) || options[0]
  const save = (v: string) => {
    setEditing(false)
    if (v !== value) onSave(v)
  }

  return (
    <div ref={containerRef} className="relative">
      <span
        onDoubleClick={(e) => { e.stopPropagation(); setEditing(true) }}
        className={`block truncate cursor-pointer text-sm hover:bg-forkast-50/50 rounded px-0.5 -mx-0.5 transition-colors ${className}`}
        title="Doble click para cambiar"
      >
        {current.emoji && <span className="mr-0.5">{current.emoji}</span>}
        {current.label}
      </span>
      {editing && (
        <div className="absolute left-0 top-full mt-0.5 z-50 bg-white border border-forkast-300 rounded-lg shadow-lg py-1 min-w-[140px] max-h-[200px] overflow-y-auto">
          {options.map(opt => (
            <button
              key={opt.value}
              onClick={() => save(opt.value)}
              className={`w-full text-left px-3 py-1.5 text-sm hover:bg-forkast-50 flex items-center gap-2 ${opt.value === value ? 'bg-forkast-50 font-medium' : ''}`}
            >
              {opt.emoji && <span>{opt.emoji}</span>}
              <span>{opt.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
