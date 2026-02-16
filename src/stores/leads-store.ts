import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { Lead, LeadStatus, BusinessCategory, LEAD_STATUS_CONFIG } from '@/types/leads'
import { INITIAL_LEADS } from '@/lib/mock-data'

const LIVE_MODE = import.meta.env.VITE_LIVE_MODE === 'true'

export interface LeadsFilters {
  search: string
  categories: BusinessCategory[]
  districts: string[]
  statuses: LeadStatus[]
  ratingMin: number | null
  ratingMax: number | null
  followersMin: number | null
  followersMax: number | null
}

interface LeadsState {
  leads: Lead[]
  filters: LeadsFilters
  selectedLeadId: string | null
  isDetailOpen: boolean
  _computedLeads: Lead[]

  setLeads: (leads: Lead[]) => void
  addLead: (lead: Lead) => void
  addLeads: (leads: Lead[]) => void
  updateLead: (id: string, updates: Partial<Lead>) => void
  deleteLead: (id: string) => void
  setFilter: <K extends keyof LeadsFilters>(key: K, value: LeadsFilters[K]) => void
  resetFilters: () => void
  selectLead: (id: string | null) => void
  setDetailOpen: (open: boolean) => void
}

const defaultFilters: LeadsFilters = {
  search: '',
  categories: [],
  districts: [],
  statuses: [],
  ratingMin: null,
  ratingMax: null,
  followersMin: null,
  followersMax: null,
}

function filterAndSort(leads: Lead[], filters: LeadsFilters): Lead[] {
  const filtered = leads.filter((lead) => {
    if (filters.search) {
      const s = filters.search.toLowerCase()
      if (!lead.name.toLowerCase().includes(s) &&
          !lead.instagram.toLowerCase().includes(s) &&
          !lead.district.toLowerCase().includes(s)) return false
    }
    if (filters.categories.length > 0 && !filters.categories.includes(lead.category)) return false
    if (filters.districts.length > 0 && !filters.districts.includes(lead.district)) return false
    if (filters.statuses.length > 0 && !filters.statuses.includes(lead.leadStatus)) return false
    if (filters.ratingMin !== null && (lead.googleRating === null || lead.googleRating < filters.ratingMin)) return false
    if (filters.ratingMax !== null && (lead.googleRating === null || lead.googleRating > filters.ratingMax)) return false
    if (filters.followersMin !== null && (lead.igFollowers === null || lead.igFollowers < filters.followersMin)) return false
    if (filters.followersMax !== null && (lead.igFollowers === null || lead.igFollowers > filters.followersMax)) return false
    return true
  })

  return filtered.sort((a, b) => {
    const statusDiff = LEAD_STATUS_CONFIG[a.leadStatus].order - LEAD_STATUS_CONFIG[b.leadStatus].order
    if (statusDiff !== 0) return statusDiff
    return (b.igFollowers ?? 0) - (a.igFollowers ?? 0)
  })
}

const getInitialLeads = () => (LIVE_MODE ? [] : INITIAL_LEADS)
const initialComputed = filterAndSort(getInitialLeads(), defaultFilters)

export const useLeadsStore = create<LeadsState>()(
  persist(
    (set, get) => ({
      leads: getInitialLeads(),
      filters: defaultFilters,
      selectedLeadId: null,
      isDetailOpen: false,
      _computedLeads: initialComputed,

      setLeads: (leads) => {
        const computed = filterAndSort(leads, get().filters)
        set({ leads, _computedLeads: computed })
      },

      addLead: (lead) => {
        const leads = [...get().leads, lead]
        const computed = filterAndSort(leads, get().filters)
        set({ leads, _computedLeads: computed })
      },

      addLeads: (newLeads) => {
        const leads = [...get().leads, ...newLeads]
        const computed = filterAndSort(leads, get().filters)
        set({ leads, _computedLeads: computed })
      },

      updateLead: (id, updates) => {
        const leads = get().leads.map((l) =>
          l.id === id ? { ...l, ...updates, updatedAt: new Date().toISOString() } : l
        )
        const computed = filterAndSort(leads, get().filters)
        set({ leads, _computedLeads: computed })
      },

      deleteLead: (id) => {
        const leads = get().leads.filter((l) => l.id !== id)
        const computed = filterAndSort(leads, get().filters)
        set({ leads, _computedLeads: computed })
      },

      setFilter: (key, value) => {
        const filters = { ...get().filters, [key]: value }
        const computed = filterAndSort(get().leads, filters)
        set({ filters, _computedLeads: computed })
      },

      resetFilters: () => {
        const computed = filterAndSort(get().leads, defaultFilters)
        set({ filters: defaultFilters, _computedLeads: computed })
      },

      selectLead: (id) => set({ selectedLeadId: id, isDetailOpen: id !== null }),

      setDetailOpen: (open) => set({ isDetailOpen: open, selectedLeadId: open ? get().selectedLeadId : null }),
    }),
    {
      name: 'forkast-leads-v7',
      version: 7,
      partialize: (state) => ({ leads: state.leads }),
      migrate: (state: any) => {
        const leads = LIVE_MODE ? [] : (state?.leads || INITIAL_LEADS)
        const computed = filterAndSort(leads, defaultFilters)
        return { leads, filters: defaultFilters, selectedLeadId: null, isDetailOpen: false, _computedLeads: computed } as any
      },
    }
  )
)
