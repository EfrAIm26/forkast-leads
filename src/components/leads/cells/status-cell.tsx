import { LeadStatus, LEAD_STATUS_CONFIG } from '@/types/leads'
import { useState, useRef, useEffect } from 'react'

interface StatusCellProps {
  status: LeadStatus
  onChange: (status: LeadStatus) => void
}

export function StatusCell({ status, onChange }: StatusCellProps) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const config = LEAD_STATUS_CONFIG[status]

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={(e) => { e.stopPropagation(); setOpen(!open) }}
        className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium transition-all hover:ring-2 hover:ring-offset-1"
        style={{
          backgroundColor: config.bgColor,
          color: config.color,
          borderColor: config.color,
          border: `1px solid ${config.color}40`,
        }}
      >
        <span
          className="w-2 h-2 rounded-full"
          style={{ backgroundColor: config.color }}
        />
        {config.label}
      </button>

      {open && (
        <div className="absolute z-50 top-full mt-1 left-0 bg-white rounded-lg shadow-lg border p-1 min-w-[140px]">
          {(Object.entries(LEAD_STATUS_CONFIG) as [LeadStatus, typeof config][]).map(([key, cfg]) => (
            <button
              key={key}
              onClick={(e) => { e.stopPropagation(); onChange(key); setOpen(false) }}
              className="flex items-center gap-2 w-full px-2.5 py-1.5 text-xs rounded-md hover:bg-gray-50 transition-colors"
            >
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: cfg.color }} />
              <span className={status === key ? 'font-semibold' : ''}>{cfg.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
