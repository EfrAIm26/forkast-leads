import { useMemo, useState, useCallback, useRef, useEffect } from 'react'
import {
  useReactTable,
  getCoreRowModel,
  flexRender,
  createColumnHelper,
} from '@tanstack/react-table'
import { RefreshCw, Filter, RotateCcw, Search, Upload, FileSpreadsheet, Plus } from 'lucide-react'
import { Lead, LEAD_STATUS_CONFIG, BusinessCategory } from '@/types/leads'
import { useLeadsStore } from '@/stores/leads-store'
import { useUIStore } from '@/stores/ui-store'
import { Button } from '@/components/ui/button'
import { StatusCell } from './cells/status-cell'
import { RatingCell } from './cells/rating-cell'
import { EditableInstagramCell } from './cells/editable-instagram-cell'
import { EditableCell } from './cells/editable-cell'
import { SelectCell } from './cells/select-cell'
import { cn } from '@/lib/utils'
import { LeadsFiltersBar } from './leads-filters'
import { CATEGORY_CONFIG, DISTRICTS } from '@/types/leads'

const columnHelper = createColumnHelper<Lead>()

const AI_MODEL = 'google/gemini-3-flash-preview'

async function enrichLead(
  lead: Lead,
  addEnriching: (id: string) => void,
  removeEnriching: (id: string) => void,
  updateLead: (id: string, data: Partial<Lead>) => void
) {
  addEnriching(lead.id)
  try {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 20000)
    const res = await fetch('/api/ai/enrich', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({ lead, model: AI_MODEL }),
    })
    clearTimeout(timeout)
    const result = await res.json()
    if (result.success && result.data) {
      const d = result.data
      const updates: Partial<Lead> = {}
      if (d.googleRating != null) updates.googleRating = d.googleRating
      if (d.googleReviews != null) updates.googleReviews = d.googleReviews
      if (d.igFollowers != null) updates.igFollowers = d.igFollowers
      if (d.igPosts != null) updates.igPosts = d.igPosts
      if (d.phone) updates.phone = d.phone
      if (d.email) updates.email = d.email
      if (d.website) updates.website = d.website
      if (d.address) updates.address = d.address
      if (d.district) updates.district = d.district
      updateLead(lead.id, updates)
    }
  } catch {
    // silently fail
  } finally {
    removeEnriching(lead.id)
  }
}

function NameCell({ name, onSave, onOpenDetail }: { name: string; onSave: (v: string) => void; onOpenDetail: () => void }) {
  const [editing, setEditing] = useState(false)
  const [editValue, setEditValue] = useState(name)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (editing) inputRef.current?.focus()
  }, [editing])

  if (editing) {
    return (
      <input
        ref={inputRef}
        value={editValue}
        onChange={(e) => setEditValue(e.target.value)}
        onBlur={() => { setEditing(false); if (editValue.trim() && editValue.trim() !== name) onSave(editValue.trim()) }}
        onKeyDown={(e) => {
          if (e.key === 'Enter') { setEditing(false); if (editValue.trim() && editValue.trim() !== name) onSave(editValue.trim()) }
          if (e.key === 'Escape') setEditing(false)
        }}
        onClick={(e) => e.stopPropagation()}
        className="w-full bg-white border border-forkast-300 rounded px-1.5 py-0.5 text-sm font-medium outline-none ring-1 ring-forkast-400"
      />
    )
  }

  return (
    <span
      className="font-medium text-foreground hover:text-forkast-500 transition-colors truncate block cursor-pointer"
      onClick={(e) => { e.stopPropagation(); onOpenDetail() }}
      onDoubleClick={(e) => { e.stopPropagation(); setEditValue(name); setEditing(true) }}
    >
      {name}
    </span>
  )
}

const now = () => new Date().toISOString()
const uid = () => `lead-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`

export function LeadsTable() {
  const computedLeads = useLeadsStore(s => s._computedLeads)
  const totalLeads = useLeadsStore(s => s.leads.length)
  const leads = useLeadsStore(s => s.leads)
  const setLeads = useLeadsStore(s => s.setLeads)
  const filters = useLeadsStore(s => s.filters)
  const selectLead = useLeadsStore(s => s.selectLead)
  const updateLead = useLeadsStore(s => s.updateLead)
  const addLead = useLeadsStore(s => s.addLead)
  const addLeads = useLeadsStore(s => s.addLeads)
  const resetFilters = useLeadsStore(s => s.resetFilters)
  const enrichingLeadIds = useUIStore(s => s.enrichingLeadIds)
  const addEnrichingLead = useUIStore(s => s.addEnrichingLead)
  const removeEnrichingLead = useUIStore(s => s.removeEnrichingLead)
  const [prospecting, setProspecting] = useState(false)
  const [updatingAll, setUpdatingAll] = useState(false)
  const [liveQuantity, setLiveQuantity] = useState(10)
  const [loadingLive, setLoadingLive] = useState(false)
  const [importRaw, setImportRaw] = useState('')
  const [importing, setImporting] = useState(false)
  const [showImport, setShowImport] = useState(false)
  const LIVE_MODE = import.meta.env.VITE_LIVE_MODE === 'true'

  const hasActiveFilters = filters.categories.length > 0 || filters.districts.length > 0 ||
    filters.statuses.length > 0 || filters.ratingMin !== null || filters.followersMin !== null

  const handleEnrichOne = useCallback((lead: Lead) => {
    enrichLead(lead, addEnrichingLead, removeEnrichingLead, updateLead)
  }, [addEnrichingLead, removeEnrichingLead, updateLead])

  const handleUpdateAll = useCallback(async () => {
    if (computedLeads.length === 0 || updatingAll) return
    setUpdatingAll(true)
    computedLeads.forEach(l => addEnrichingLead(l.id))
    try {
      const res = await fetch('/api/ai/enrich-batch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ leads: computedLeads }),
      })
      const text = await res.text()
      let json
      try {
        json = JSON.parse(text)
      } catch {
        console.error('Update batch failed: respuesta no es JSON (¿servidor corriendo en :3001?)', text.slice(0, 100))
        return
      }
      if (json.success && json.updates?.length) {
        for (const u of json.updates) {
          updateLead(u.id, u.data)
        }
      }
    } catch (e) {
      console.error('Update batch failed:', e)
    } finally {
      computedLeads.forEach(l => removeEnrichingLead(l.id))
      setUpdatingAll(false)
    }
  }, [computedLeads, addEnrichingLead, removeEnrichingLead, updateLead, updatingAll])

  const handleFindMore = useCallback(async () => {
    if (LIVE_MODE) {
      if (loadingLive) return
      setLoadingLive(true)
      try {
        const categories = filters.categories.length > 0 ? filters.categories : ['cafeteria', 'heladeria', 'bar', 'restaurante']
        const districts = filters.districts.length > 0 ? filters.districts : ['Miraflores', 'San Isidro', 'Barranco', 'Surco', 'San Borja']
        const category = categories[0]
        const district = districts[0]
        const params = new URLSearchParams({ limit: String(liveQuantity), category, district })
        const res = await fetch(`/api/leads/live?${params}`)
        const data = await res.json()
        if (data.success && data.leads?.length) setLeads(data.leads)
      } catch {
      } finally {
        setLoadingLive(false)
      }
    } else {
      if (prospecting) return
      setProspecting(true)
      try {
        const categories = filters.categories.length > 0 ? filters.categories : ['cafeteria', 'heladeria', 'bar', 'restaurante']
        const districts = filters.districts.length > 0 ? filters.districts : ['Miraflores', 'San Isidro', 'Barranco', 'Surco']
        const category = categories[0]
        const district = districts[0]
        const catLabel = { cafeteria: 'cafetería', heladeria: 'heladería', bar: 'bar', restaurante: 'restaurante', otro: 'negocio' }[category] || 'cafetería'
        const res = await fetch('/api/places/search', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ category: catLabel, district }),
        })
      const json = await res.json()
      if (!json.success || !json.places?.length) {
        console.warn('No places from SerpAPI, trying AI prospect...')
        const pr = await fetch('/api/ai/prospect', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            district,
            category: catLabel,
            existingNames: leads.map(l => l.name),
          }),
        })
        const prJson = await pr.json()
        if (prJson.success && prJson.prospects?.length) {
          const existing = new Set(leads.map(l => l.name.toLowerCase()))
          for (const p of prJson.prospects) {
            if (!p.name || existing.has(p.name.toLowerCase())) continue
            existing.add(p.name.toLowerCase())
            addLead({
              id: uid(),
              name: p.name,
              category: category as Lead['category'],
              instagram: (p.instagram || '').replace(/^@/, '') || '',
              phone: '',
              email: '',
              googleRating: null,
              googleReviews: null,
              igFollowers: null,
              igPosts: null,
              district,
              address: '',
              latitude: null,
              longitude: null,
              numLocations: 1,
              leadStatus: 'no_contact',
              website: '',
              googlePlaceId: '',
              notes: '',
              createdAt: now(),
              updatedAt: now(),
            })
          }
        }
        return
      }
      const existing = new Set(leads.map(l => l.name.toLowerCase()))
      for (const p of json.places) {
        if (!p.name || existing.has(p.name.toLowerCase())) continue
        existing.add(p.name.toLowerCase())
        addLead({
          id: uid(),
          name: p.name,
          category: category as Lead['category'],
          instagram: '',
          phone: '',
          email: '',
          googleRating: p.googleRating ?? null,
          googleReviews: p.googleReviews ?? null,
          igFollowers: null,
          igPosts: null,
          district: district,
          address: p.address || '',
          latitude: p.lat ?? null,
          longitude: p.lng ?? null,
          numLocations: 1,
          leadStatus: 'no_contact',
          website: '',
          googlePlaceId: p.placeId || '',
          notes: '',
          createdAt: now(),
          updatedAt: now(),
        })
      }
      } catch (e) {
        console.error('Prospect failed:', e)
      } finally {
        setProspecting(false)
      }
    }
  }, [LIVE_MODE, loadingLive, liveQuantity, prospecting, filters, leads, addLead, setLeads])

  const handleImport = useCallback(async () => {
    if (!importRaw.trim() || importing) return
    setImporting(true)
    try {
      const res = await fetch('/api/leads/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ raw: importRaw.trim() }),
      })
      const json = await res.json()
      if (json.success && json.leads?.length) {
        addLeads(json.leads)
        setImportRaw('')
        setShowImport(false)
      }
    } catch (e) {
      console.error('Import failed:', e)
    } finally {
      setImporting(false)
    }
  }, [importRaw, importing, addLeads])

  const creditsEstimate = Math.ceil(liveQuantity / 20)

  const columns = useMemo(() => [
    columnHelper.accessor('name', {
      header: 'Nombre',
      size: 180,
      cell: (info) => (
        <NameCell
          name={info.getValue()}
          onSave={(v) => updateLead(info.row.original.id, { name: v })}
          onOpenDetail={() => selectLead(info.row.original.id)}
        />
      ),
    }),
    columnHelper.accessor('category', {
      header: 'Cat.',
      size: 95,
      cell: (info) => (
        <SelectCell
          value={info.getValue()}
          options={Object.entries(CATEGORY_CONFIG).map(([k, v]) => ({ value: k, label: v.label, emoji: v.emoji }))}
          onSave={(v) => updateLead(info.row.original.id, { category: v as BusinessCategory })}
          className="text-muted-foreground"
        />
      ),
    }),
    columnHelper.accessor('instagram', {
      header: 'IG',
      size: 140,
      cell: (info) => <EditableInstagramCell value={info.getValue()} onSave={(v) => updateLead(info.row.original.id, { instagram: v })} />,
    }),
    columnHelper.accessor('phone', {
      header: 'Tel.',
      size: 115,
      cell: (info) => <EditableCell value={info.getValue()} onSave={(v) => updateLead(info.row.original.id, { phone: v })} className="text-muted-foreground font-mono" />,
    }),
    columnHelper.accessor('email', {
      header: 'Correo',
      size: 170,
      cell: (info) => <EditableCell value={info.getValue()} onSave={(v) => updateLead(info.row.original.id, { email: v })} className="text-muted-foreground" />,
    }),
    columnHelper.accessor('googleRating', {
      header: 'Rating',
      size: 95,
      cell: (info) => <RatingCell rating={info.getValue()} onSave={(v) => updateLead(info.row.original.id, { googleRating: v })} />,
    }),
    columnHelper.accessor('googleReviews', {
      header: 'Reviews',
      size: 75,
      cell: (info) => <EditableCell value={info.getValue()} type="number" onSave={(v) => updateLead(info.row.original.id, { googleReviews: v ? parseInt(v) : null })} className="text-muted-foreground tabular-nums" displayFormatter={(v) => v != null ? Number(v).toLocaleString() : ''} />,
    }),
    columnHelper.accessor('igFollowers', {
      header: 'Seguidores',
      size: 90,
      cell: (info) => <EditableCell value={info.getValue()} type="number" onSave={(v) => updateLead(info.row.original.id, { igFollowers: v ? parseInt(v) : null })} className="font-medium tabular-nums" displayFormatter={(v) => { if (v == null || v === '') return ''; const n = Number(v); return n >= 1000 ? `${(n / 1000).toFixed(1)}K` : n.toString() }} />,
    }),
    columnHelper.accessor('igPosts', {
      header: 'Posts',
      size: 65,
      cell: (info) => <EditableCell value={info.getValue()} type="number" onSave={(v) => updateLead(info.row.original.id, { igPosts: v ? parseInt(v) : null })} className="text-muted-foreground tabular-nums" />,
    }),
    columnHelper.accessor('district', {
      header: 'Distrito',
      size: 115,
      cell: (info) => {
        const districts = [...DISTRICTS]
        const val = info.getValue()
        if (val && !districts.includes(val)) districts.unshift(val)
        return (
          <SelectCell
            value={val}
            options={districts.map(d => ({ value: d, label: d }))}
            onSave={(v) => updateLead(info.row.original.id, { district: v })}
            className="text-muted-foreground"
          />
        )
      },
    }),
    columnHelper.accessor('numLocations', {
      header: 'Locales',
      size: 65,
      cell: (info) => <EditableCell value={info.getValue()} type="number" onSave={(v) => updateLead(info.row.original.id, { numLocations: v ? parseInt(v) : 1 })} className="text-muted-foreground tabular-nums text-center" />,
    }),
    columnHelper.accessor('leadStatus', {
      header: 'Estado',
      size: 130,
      cell: (info) => <StatusCell status={info.getValue()} onChange={(s) => updateLead(info.row.original.id, { leadStatus: s })} />,
    }),
    columnHelper.accessor('website', {
      header: 'Web',
      size: 120,
      cell: (info) => <EditableCell value={info.getValue()} onSave={(v) => updateLead(info.row.original.id, { website: v })} className="text-muted-foreground text-xs truncate" />,
    }),
    columnHelper.accessor('address', {
      header: 'Dirección',
      size: 150,
      cell: (info) => <EditableCell value={info.getValue()} onSave={(v) => updateLead(info.row.original.id, { address: v })} className="text-muted-foreground text-xs truncate" />,
    }),
    columnHelper.accessor('notes', {
      header: 'Notas',
      size: 120,
      cell: (info) => <EditableCell value={info.getValue()} onSave={(v) => updateLead(info.row.original.id, { notes: v })} className="text-muted-foreground text-xs" />,
    }),
    columnHelper.display({
      id: 'actions',
      header: '',
      size: 36,
      cell: (info) => {
        const isEnriching = enrichingLeadIds.has(info.row.original.id)
        return (
          <button
            onClick={(e) => { e.stopPropagation(); handleEnrichOne(info.row.original) }}
            disabled={isEnriching}
            className="p-1 rounded hover:bg-forkast-100 transition-colors opacity-0 group-hover:opacity-100 disabled:opacity-50"
            title="Actualizar con AI"
          >
            <RefreshCw className={cn("h-3.5 w-3.5 text-forkast-500", isEnriching && "animate-spin")} />
          </button>
        )
      },
    }),
  ], [updateLead, enrichingLeadIds, handleEnrichOne, selectLead])

  const table = useReactTable({
    data: computedLeads,
    columns,
    getCoreRowModel: getCoreRowModel(),
    columnResizeMode: 'onChange',
  })

  return (
    <div className="flex flex-col h-full">
      <div className="px-4 py-2 border-b bg-white flex items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-2 flex-wrap">
          <LeadsFiltersBar />
          {hasActiveFilters && (
            <Button variant="ghost" size="sm" onClick={resetFilters} className="text-xs text-muted-foreground">
              <RotateCcw className="h-3 w-3" /> Limpiar
            </Button>
          )}
        </div>
        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          {LIVE_MODE && (
            <>
              <span className="text-xs text-muted-foreground">Cantidad:</span>
              {[10, 20, 50, 100].map((n) => (
                <button
                  key={n}
                  onClick={() => setLiveQuantity(n)}
                  className={cn(
                    "px-2 py-0.5 text-xs rounded border transition-colors",
                    liveQuantity === n ? "bg-forkast-500 text-white border-forkast-500" : "border-gray-300 hover:bg-gray-50"
                  )}
                >
                  {n}
                </button>
              ))}
              <span className="text-xs text-muted-foreground">≈ {creditsEstimate} créd.</span>
            </>
          )}
          <span className="text-xs text-muted-foreground">{computedLeads.length} de {totalLeads} leads</span>
          <Button size="sm" onClick={handleFindMore} disabled={prospecting || loadingLive} className="bg-forkast-500 hover:bg-forkast-600">
            <Search className={cn("h-3.5 w-3.5", (prospecting || loadingLive) && "animate-pulse")} />
            {(prospecting || loadingLive) ? 'Buscando...' : 'Encontrar más leads'}
          </Button>
          <Button variant="outline" size="sm" onClick={handleUpdateAll} disabled={updatingAll || computedLeads.length === 0}>
            <RefreshCw className={cn("h-3.5 w-3.5", updatingAll && "animate-spin")} />
            {updatingAll ? 'Actualizando...' : 'Actualizar todo'}
          </Button>
        </div>
      </div>

      <div className="flex-1 overflow-auto">
        <table className="w-full border-collapse" style={{ minWidth: table.getTotalSize() }}>
          <thead className="sticky top-0 z-10 bg-gray-50/95 backdrop-blur-sm">
            {table.getHeaderGroups().map(headerGroup => (
              <tr key={headerGroup.id}>
                <th className="w-1 p-0" />
                {headerGroup.headers.map(header => (
                  <th key={header.id} className="relative text-left text-xs font-medium text-muted-foreground uppercase tracking-wider px-3 py-2.5 border-b border-r border-gray-200 select-none" style={{ width: header.getSize() }}>
                    {!header.isPlaceholder && flexRender(header.column.columnDef.header, header.getContext())}
                    <div onMouseDown={header.getResizeHandler()} onTouchStart={header.getResizeHandler()} className="absolute right-0 top-0 h-full w-1 cursor-col-resize select-none touch-none hover:bg-forkast-500/50" />
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.map(row => {
              const config = LEAD_STATUS_CONFIG[row.original.leadStatus]
              const isEnriching = enrichingLeadIds.has(row.original.id)
              return (
                <tr key={row.id} className={cn("group hover:bg-gray-50/80 transition-colors border-b border-gray-100", isEnriching && "opacity-60")} style={{ backgroundColor: config.bgColor + '40' }}>
                  <td className="w-1 p-0" style={{ backgroundColor: config.borderColor }} />
                  {row.getVisibleCells().map(cell => (
                    <td key={cell.id} className="px-3 py-1.5 border-r border-gray-100 text-sm" style={{ width: cell.column.getSize() }}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              )
            })}
          </tbody>
        </table>
        <div className="sticky bottom-0 left-0 right-0 border-t border-gray-200 bg-gray-50/95 px-3 py-2 flex justify-center">
          <button
            onClick={() => {
              addLead({
                id: uid(),
                name: 'Nuevo',
                category: 'cafeteria',
                instagram: '',
                phone: '',
                email: '',
                googleRating: null,
                googleReviews: null,
                igFollowers: null,
                igPosts: null,
                district: 'Miraflores',
                address: '',
                latitude: null,
                longitude: null,
                numLocations: 1,
                leadStatus: 'no_contact',
                website: '',
                googlePlaceId: '',
                notes: '',
                createdAt: now(),
                updatedAt: now(),
              })
            }}
            className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-forkast-600 hover:bg-forkast-50 px-3 py-1.5 rounded transition-colors"
          >
            <Plus className="h-4 w-4" />
            Agregar fila
          </button>
        </div>
        {computedLeads.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
            <Filter className="h-10 w-10 mb-3 opacity-40" />
            <p className="text-sm font-medium">No se encontraron leads</p>
            <p className="text-xs">Intenta ajustar los filtros</p>
          </div>
        )}
      </div>

      <div className="shrink-0 border-t bg-gray-50/80 px-4 py-2">
        <button
          onClick={() => setShowImport(!showImport)}
          className="flex items-center gap-2 text-xs text-muted-foreground hover:text-forkast-600 transition-colors"
        >
          <FileSpreadsheet className="h-3.5 w-3.5" />
          {showImport ? 'Ocultar' : 'Importar clientes'} (CSV, Excel o tabla pegada)
        </button>
        {showImport && (
          <div className="mt-2 flex flex-col gap-2">
            <textarea
              value={importRaw}
              onChange={(e) => setImportRaw(e.target.value)}
              placeholder="Pega aquí una tabla (Excel, Notion, CSV). Columnas: name, category, instagram, district..."
              className="min-h-[80px] w-full rounded border border-gray-200 px-3 py-2 text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-forkast-400"
              rows={4}
            />
            <div className="flex items-center gap-2">
              <Button size="sm" onClick={handleImport} disabled={!importRaw.trim() || importing}>
                <Upload className="h-3.5 w-3.5" />
                {importing ? 'Importando...' : 'Importar'}
              </Button>
              <span className="text-xs text-muted-foreground">
                Separador: coma o tab. Primera línea = encabezados.
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
