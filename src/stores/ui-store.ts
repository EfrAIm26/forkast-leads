import { create } from 'zustand'

type ViewMode = 'table' | 'map'

interface UIState {
  viewMode: ViewMode
  isChatOpen: boolean
  isSearching: boolean
  enrichingLeadIds: Set<string>
  
  setViewMode: (mode: ViewMode) => void
  toggleChat: () => void
  setChatOpen: (open: boolean) => void
  setSearching: (searching: boolean) => void
  addEnrichingLead: (id: string) => void
  removeEnrichingLead: (id: string) => void
}

export const useUIStore = create<UIState>()((set) => ({
  viewMode: 'table',
  isChatOpen: false,
  isSearching: false,
  enrichingLeadIds: new Set(),

  setViewMode: (mode) => set({ viewMode: mode }),
  toggleChat: () => set((s) => ({ isChatOpen: !s.isChatOpen })),
  setChatOpen: (open) => set({ isChatOpen: open }),
  setSearching: (searching) => set({ isSearching: searching }),
  addEnrichingLead: (id) => set((s) => {
    const newSet = new Set(s.enrichingLeadIds)
    newSet.add(id)
    return { enrichingLeadIds: newSet }
  }),
  removeEnrichingLead: (id) => set((s) => {
    const newSet = new Set(s.enrichingLeadIds)
    newSet.delete(id)
    return { enrichingLeadIds: newSet }
  }),
}))
