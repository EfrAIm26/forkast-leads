import { useEffect } from 'react'
import { AppLayout } from '@/components/layout/app-layout'
import { LeadsTable } from '@/components/leads/leads-table'
import { LeadsMap } from '@/components/map/leads-map'
import { useUIStore } from '@/stores/ui-store'
import { useLeadsStore } from '@/stores/leads-store'

const LIVE_MODE = import.meta.env.VITE_LIVE_MODE === 'true'

function App() {
  const { viewMode } = useUIStore()
  const { leads, setLeads } = useLeadsStore()

  useEffect(() => {
    if (LIVE_MODE && leads.length === 0) {
      fetch('/api/leads/live?limit=10')
        .then(r => r.json())
        .then(data => {
          if (data.success && data.leads?.length) setLeads(data.leads)
        })
        .catch(() => {})
    }
  }, [LIVE_MODE, leads.length, setLeads])

  return (
    <AppLayout>
      {viewMode === 'table' ? <LeadsTable /> : <LeadsMap />}
    </AppLayout>
  )
}

export default App
