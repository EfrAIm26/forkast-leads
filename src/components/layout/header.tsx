import { Table2, Map, Search, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useUIStore } from '@/stores/ui-store'
import { useLeadsStore } from '@/stores/leads-store'
import { useState } from 'react'

export function Header() {
  const { viewMode, setViewMode } = useUIStore()
  const setFilter = useLeadsStore(s => s.setFilter)
  const search = useLeadsStore(s => s.filters.search)
  const [searchOpen, setSearchOpen] = useState(false)

  return (
    <header className="h-14 border-b bg-white flex items-center justify-between px-4 gap-4 shrink-0">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-forkast-500 flex items-center justify-center shadow-sm">
          <svg viewBox="0 0 32 32" className="w-6 h-6" fill="none">
            <path d="M8 6h16v3H11v4h10v3H11v8H8V6z" fill="white"/>
          </svg>
        </div>
        <h1 className="text-lg font-semibold text-foreground tracking-tight">
          Forkast <span className="text-forkast-500">Leads</span>
        </h1>
      </div>

      <div className="flex-1 max-w-md mx-4">
        {searchOpen ? (
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar por nombre, Instagram, distrito..."
              value={search}
              onChange={(e) => setFilter('search', e.target.value)}
              className="pl-9 pr-8"
              autoFocus
            />
            {search && (
              <button onClick={() => { setFilter('search', ''); setSearchOpen(false) }} className="absolute right-2 top-1/2 -translate-y-1/2">
                <X className="h-4 w-4 text-muted-foreground hover:text-foreground" />
              </button>
            )}
          </div>
        ) : (
          <button onClick={() => setSearchOpen(true)} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors px-3 py-1.5 rounded-md hover:bg-muted w-full">
            <Search className="h-4 w-4" />
            <span>Buscar leads...</span>
          </button>
        )}
      </div>

      <div className="flex items-center gap-1">
        <div className="flex items-center bg-muted rounded-lg p-0.5">
          <Button variant={viewMode === 'table' ? 'default' : 'ghost'} size="sm" onClick={() => setViewMode('table')} className={viewMode === 'table' ? 'bg-forkast-500 hover:bg-forkast-600 text-white' : ''}>
            <Table2 className="h-4 w-4" /> <span className="hidden sm:inline">Tabla</span>
          </Button>
          <Button variant={viewMode === 'map' ? 'default' : 'ghost'} size="sm" onClick={() => setViewMode('map')} className={viewMode === 'map' ? 'bg-forkast-500 hover:bg-forkast-600 text-white' : ''}>
            <Map className="h-4 w-4" /> <span className="hidden sm:inline">Mapa</span>
          </Button>
        </div>
      </div>
    </header>
  )
}
