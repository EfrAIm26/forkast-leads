import { useLeadsStore } from '@/stores/leads-store'
import { useUIStore } from '@/stores/ui-store'
import { LEAD_STATUS_CONFIG, CATEGORY_CONFIG, Lead } from '@/types/leads'
import { X, ExternalLink, Instagram, Phone, Mail, MapPin, Star, Globe, Sparkles, Building2, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { StatusCell } from './cells/status-cell'

async function doEnrich(lead: Lead, addEnriching: (id: string) => void, removeEnriching: (id: string) => void, updateLead: (id: string, data: Partial<Lead>) => void) {
  addEnriching(lead.id)
  try {
    const res = await fetch('/api/ai/enrich', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ lead, model: 'google/gemini-3-flash-preview' }),
    })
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
  } catch (err) {
    console.error('Enrich failed:', err)
  } finally {
    removeEnriching(lead.id)
  }
}

export function LeadDetailPanel() {
  const { leads, selectedLeadId, isDetailOpen, setDetailOpen, updateLead } = useLeadsStore()
  const { enrichingLeadIds, addEnrichingLead, removeEnrichingLead } = useUIStore()

  if (!isDetailOpen || !selectedLeadId) return null

  const lead = leads.find(l => l.id === selectedLeadId)
  if (!lead) return null

  const isEnriching = enrichingLeadIds.has(lead.id)

  return (
    <aside className="w-[340px] border-l bg-white flex flex-col shrink-0">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b shrink-0">
        <h3 className="font-semibold text-sm">Detalle del Lead</h3>
        <Button variant="ghost" size="icon-sm" onClick={() => setDetailOpen(false)}>
          <X className="h-4 w-4" />
        </Button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto p-4 space-y-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="text-lg">{CATEGORY_CONFIG[lead.category].emoji}</span>
            <h2 className="text-base font-bold leading-tight">{lead.name}</h2>
          </div>
          <StatusCell
            status={lead.leadStatus}
            onChange={(s) => updateLead(lead.id, { leadStatus: s })}
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div className="bg-gray-50 rounded-lg p-2.5 text-center">
            <div className="flex items-center justify-center gap-1 text-amber-500 mb-0.5">
              <Star className="h-3.5 w-3.5 fill-current" />
              <span className="font-bold">{lead.googleRating ?? '—'}</span>
            </div>
            <p className="text-[9px] text-muted-foreground uppercase tracking-wider">Rating</p>
          </div>
          <div className="bg-gray-50 rounded-lg p-2.5 text-center">
            <p className="font-bold text-forkast-500">
              {lead.igFollowers ? `${(lead.igFollowers / 1000).toFixed(1)}K` : '—'}
            </p>
            <p className="text-[9px] text-muted-foreground uppercase tracking-wider">Seguidores</p>
          </div>
          <div className="bg-gray-50 rounded-lg p-2.5 text-center">
            <p className="font-bold">{lead.googleReviews?.toLocaleString() ?? '—'}</p>
            <p className="text-[9px] text-muted-foreground uppercase tracking-wider">Reviews</p>
          </div>
          <div className="bg-gray-50 rounded-lg p-2.5 text-center">
            <p className="font-bold">{lead.igPosts?.toLocaleString() ?? '—'}</p>
            <p className="text-[9px] text-muted-foreground uppercase tracking-wider">Posts</p>
          </div>
        </div>

        <div className="space-y-1.5">
          <h4 className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Contacto</h4>
          {lead.instagram && (
            <a href={`https://instagram.com/${lead.instagram}`} target="_blank" rel="noopener noreferrer"
              className="flex items-center gap-2 text-sm hover:text-forkast-500 transition-colors py-0.5">
              <Instagram className="h-3.5 w-3.5 text-pink-500 shrink-0" />
              <span className="truncate">@{lead.instagram}</span>
              <ExternalLink className="h-3 w-3 ml-auto opacity-40 shrink-0" />
            </a>
          )}
          {lead.phone && (
            <a href={`tel:${lead.phone}`} className="flex items-center gap-2 text-sm hover:text-forkast-500 py-0.5">
              <Phone className="h-3.5 w-3.5 text-green-500 shrink-0" />
              {lead.phone}
            </a>
          )}
          {lead.email && (
            <a href={`mailto:${lead.email}`} className="flex items-center gap-2 text-sm hover:text-forkast-500 py-0.5">
              <Mail className="h-3.5 w-3.5 text-blue-500 shrink-0" />
              <span className="truncate">{lead.email}</span>
            </a>
          )}
          {lead.website && (
            <a href={`https://${lead.website}`} target="_blank" rel="noopener noreferrer"
              className="flex items-center gap-2 text-sm hover:text-forkast-500 py-0.5">
              <Globe className="h-3.5 w-3.5 text-gray-500 shrink-0" />
              <span className="truncate">{lead.website}</span>
              <ExternalLink className="h-3 w-3 ml-auto opacity-40 shrink-0" />
            </a>
          )}
        </div>

        <div className="space-y-1.5">
          <h4 className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Ubicación</h4>
          <div className="flex items-center gap-2 text-sm">
            <MapPin className="h-3.5 w-3.5 text-red-500 shrink-0" />
            {lead.address || lead.district}
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Building2 className="h-3.5 w-3.5 text-gray-500 shrink-0" />
            {lead.numLocations} {lead.numLocations === 1 ? 'local' : 'locales'}
          </div>
        </div>

        {lead.notes && (
          <div className="space-y-1.5">
            <h4 className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Notas</h4>
            <p className="text-sm text-muted-foreground bg-gray-50 rounded-lg p-2.5">{lead.notes}</p>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="border-t p-3 flex gap-2 shrink-0">
        <Button
          variant="outline"
          size="sm"
          className="flex-1"
          disabled={isEnriching}
          onClick={() => doEnrich(lead, addEnrichingLead, removeEnrichingLead, updateLead)}
        >
          {isEnriching ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Sparkles className="h-3.5 w-3.5" />
          )}
          {isEnriching ? 'Actualizando...' : 'Actualizar con AI'}
        </Button>
      </div>
    </aside>
  )
}
