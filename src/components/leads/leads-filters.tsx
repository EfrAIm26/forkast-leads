import { useState, useRef, useEffect } from 'react'
import { Filter, ChevronDown, Check, Star, Users, MessageSquare } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useLeadsStore } from '@/stores/leads-store'
import { BusinessCategory, CATEGORY_CONFIG, LEAD_STATUS_CONFIG, LeadStatus, DISTRICTS } from '@/types/leads'

interface MultiSelectFilterProps {
  label: string
  icon?: React.ReactNode
  options: { value: string; label: string; emoji?: string; color?: string }[]
  selected: string[]
  onChange: (values: string[]) => void
}

function MultiSelectFilter({ label, icon, options, selected, onChange }: MultiSelectFilterProps) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const toggle = (value: string) => {
    if (selected.includes(value)) onChange(selected.filter(v => v !== value))
    else onChange([...selected, value])
  }

  return (
    <div className="relative" ref={ref}>
      <Button
        variant={selected.length > 0 ? 'secondary' : 'ghost'}
        size="sm"
        onClick={() => setOpen(!open)}
        className="text-xs gap-1 h-7"
      >
        {icon || <Filter className="h-3 w-3" />}
        {label}
        {selected.length > 0 && (
          <span className="bg-forkast-500 text-white rounded-full min-w-[16px] h-4 flex items-center justify-center text-[10px] px-1">
            {selected.length}
          </span>
        )}
        <ChevronDown className="h-3 w-3" />
      </Button>
      {open && (
        <div className="absolute z-50 top-full mt-1 left-0 bg-white rounded-lg shadow-lg border p-1.5 min-w-[180px] max-h-[300px] overflow-auto">
          {options.map((opt) => (
            <button
              key={opt.value}
              onClick={() => toggle(opt.value)}
              className="flex items-center gap-2 w-full px-2.5 py-1.5 text-xs rounded-md hover:bg-gray-50 transition-colors"
            >
              <div className={`w-3.5 h-3.5 rounded border flex items-center justify-center transition-colors ${
                selected.includes(opt.value) ? 'bg-forkast-500 border-forkast-500' : 'border-gray-300'
              }`}>
                {selected.includes(opt.value) && <Check className="h-2.5 w-2.5 text-white" />}
              </div>
              {opt.color && <span className="w-2 h-2 rounded-full" style={{ backgroundColor: opt.color }} />}
              {opt.emoji && <span>{opt.emoji}</span>}
              <span>{opt.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

interface RangeFilterProps {
  label: string
  icon?: React.ReactNode
  min: number | null
  max: number | null
  onChangeMin: (v: number | null) => void
  onChangeMax: (v: number | null) => void
  step?: number
  presets?: { label: string; min: number | null; max: number | null }[]
}

function RangeFilter({ label, icon, min, max, onChangeMin, onChangeMax, presets }: RangeFilterProps) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const isActive = min !== null || max !== null

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  return (
    <div className="relative" ref={ref}>
      <Button
        variant={isActive ? 'secondary' : 'ghost'}
        size="sm"
        onClick={() => setOpen(!open)}
        className="text-xs gap-1 h-7"
      >
        {icon || <Filter className="h-3 w-3" />}
        {label}
        {isActive && (
          <span className="bg-forkast-500 text-white rounded-full min-w-[16px] h-4 flex items-center justify-center text-[10px] px-1">
            !
          </span>
        )}
        <ChevronDown className="h-3 w-3" />
      </Button>
      {open && (
        <div className="absolute z-50 top-full mt-1 left-0 bg-white rounded-lg shadow-lg border p-3 w-[220px]">
          <div className="flex gap-2 mb-2">
            <div className="flex-1">
              <label className="text-[10px] uppercase text-muted-foreground font-medium">Min</label>
              <input
                type="number"
                value={min ?? ''}
                onChange={(e) => onChangeMin(e.target.value ? Number(e.target.value) : null)}
                className="w-full border rounded px-2 py-1 text-xs mt-0.5"
                placeholder="—"
              />
            </div>
            <div className="flex-1">
              <label className="text-[10px] uppercase text-muted-foreground font-medium">Max</label>
              <input
                type="number"
                value={max ?? ''}
                onChange={(e) => onChangeMax(e.target.value ? Number(e.target.value) : null)}
                className="w-full border rounded px-2 py-1 text-xs mt-0.5"
                placeholder="—"
              />
            </div>
          </div>
          {presets && (
            <div className="border-t pt-2 space-y-1">
              <p className="text-[10px] uppercase text-muted-foreground font-medium mb-1">Rápido</p>
              {presets.map((p, i) => (
                <button
                  key={i}
                  onClick={() => { onChangeMin(p.min); onChangeMax(p.max) }}
                  className="block w-full text-left text-xs px-2 py-1 rounded hover:bg-gray-50 transition-colors"
                >
                  {p.label}
                </button>
              ))}
            </div>
          )}
          {isActive && (
            <button
              onClick={() => { onChangeMin(null); onChangeMax(null) }}
              className="w-full text-xs text-red-500 mt-2 text-center hover:text-red-700"
            >
              Limpiar
            </button>
          )}
        </div>
      )}
    </div>
  )
}

export function LeadsFiltersBar() {
  const { filters, setFilter } = useLeadsStore()

  const categoryOptions = Object.entries(CATEGORY_CONFIG).map(([key, cfg]) => ({
    value: key, label: cfg.label, emoji: cfg.emoji,
  }))

  const statusOptions = Object.entries(LEAD_STATUS_CONFIG).map(([key, cfg]) => ({
    value: key, label: cfg.label, color: cfg.color,
  }))

  const districtOptions = DISTRICTS.map(d => ({ value: d, label: d }))

  return (
    <div className="flex items-center gap-1 flex-wrap">
      <MultiSelectFilter
        label="Categoría"
        options={categoryOptions}
        selected={filters.categories}
        onChange={(v) => setFilter('categories', v as BusinessCategory[])}
      />
      <MultiSelectFilter
        label="Estado"
        options={statusOptions}
        selected={filters.statuses}
        onChange={(v) => setFilter('statuses', v as LeadStatus[])}
      />
      <MultiSelectFilter
        label="Distrito"
        options={districtOptions}
        selected={filters.districts}
        onChange={(v) => setFilter('districts', v)}
      />
      <RangeFilter
        label="Rating"
        icon={<Star className="h-3 w-3" />}
        min={filters.ratingMin}
        max={filters.ratingMax}
        onChangeMin={(v) => setFilter('ratingMin', v)}
        onChangeMax={(v) => setFilter('ratingMax', v)}
        presets={[
          { label: '4.5+ estrellas', min: 4.5, max: null },
          { label: '4.0+ estrellas', min: 4.0, max: null },
          { label: '3.5+ estrellas', min: 3.5, max: null },
        ]}
      />
      <RangeFilter
        label="Seguidores"
        icon={<Users className="h-3 w-3" />}
        min={filters.followersMin}
        max={filters.followersMax}
        onChangeMin={(v) => setFilter('followersMin', v)}
        onChangeMax={(v) => setFilter('followersMax', v)}
        presets={[
          { label: '10K+ seguidores', min: 10000, max: null },
          { label: '5K+ seguidores', min: 5000, max: null },
          { label: '1K+ seguidores', min: 1000, max: null },
          { label: 'Menos de 5K', min: null, max: 5000 },
        ]}
      />
    </div>
  )
}
