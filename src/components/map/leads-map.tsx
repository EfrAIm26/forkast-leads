import { useEffect, useState } from 'react'
import { useLeadsStore } from '@/stores/leads-store'
import { LEAD_STATUS_CONFIG } from '@/types/leads'

// Dynamic import check for SSR safety
let MapContainer: any, TileLayer: any, Marker: any, Popup: any, useMap: any
let L: any

export function LeadsMap() {
  const [loaded, setLoaded] = useState(false)
  const computedLeads = useLeadsStore(s => s._computedLeads)
  const selectLead = useLeadsStore(s => s.selectLead)

  useEffect(() => {
    Promise.all([
      import('react-leaflet'),
      import('leaflet'),
      import('leaflet/dist/leaflet.css'),
    ]).then(([rl, leaflet]) => {
      MapContainer = rl.MapContainer
      TileLayer = rl.TileLayer
      Marker = rl.Marker
      Popup = rl.Popup
      useMap = rl.useMap
      L = leaflet.default || leaflet
      setLoaded(true)
    })
  }, [])

  const leads = computedLeads.filter(l => l.latitude && l.longitude)

  if (!loaded) {
    return (
      <div className="h-full flex items-center justify-center bg-gray-50">
        <p className="text-muted-foreground text-sm">Cargando mapa...</p>
      </div>
    )
  }

  const createIcon = (color: string) => {
    return L.divIcon({
      className: 'custom-marker',
      html: `<div style="
        width: 24px; height: 24px; border-radius: 50%;
        background: ${color}; border: 3px solid white;
        box-shadow: 0 2px 6px rgba(0,0,0,0.3);
        display: flex; align-items: center; justify-content: center;
      "></div>`,
      iconSize: [24, 24],
      iconAnchor: [12, 12],
      popupAnchor: [0, -16],
    })
  }

  return (
    <div className="h-full p-4">
      <MapContainer
        center={[-12.0760, -77.0340]}
        zoom={13}
        className="rounded-xl shadow-sm border"
        style={{ height: '100%', width: '100%' }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {leads.map(lead => {
          const config = LEAD_STATUS_CONFIG[lead.leadStatus]
          return (
            <Marker
              key={lead.id}
              position={[lead.latitude!, lead.longitude!]}
              icon={createIcon(config.color)}
              eventHandlers={{
                click: () => selectLead(lead.id),
              }}
            >
              <Popup>
                <div className="min-w-[180px] p-1">
                  <p className="font-semibold text-sm">{lead.name}</p>
                  <p className="text-xs text-gray-500">{lead.district}</p>
                  <div className="flex items-center gap-3 mt-2 text-xs">
                    {lead.googleRating && (
                      <span className="flex items-center gap-0.5">
                        <span className="text-amber-500">★</span> {lead.googleRating}
                      </span>
                    )}
                    {lead.igFollowers && (
                      <span>{(lead.igFollowers / 1000).toFixed(1)}K seguidores</span>
                    )}
                  </div>
                  <div
                    className="mt-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium"
                    style={{ backgroundColor: config.bgColor, color: config.color }}
                  >
                    <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: config.color }} />
                    {config.label}
                  </div>
                </div>
              </Popup>
            </Marker>
          )
        })}
      </MapContainer>
    </div>
  )
}
