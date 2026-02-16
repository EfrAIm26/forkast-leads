export type LeadStatus = 'closed' | 'in_funnel' | 'contacted' | 'no_contact'

export type BusinessCategory = 'cafeteria' | 'heladeria' | 'bar' | 'restaurante' | 'otro'

export interface Lead {
  id: string
  name: string
  category: BusinessCategory
  instagram: string
  phone: string
  email: string
  googleRating: number | null
  googleReviews: number | null
  igFollowers: number | null
  igPosts: number | null
  district: string
  address: string
  latitude: number | null
  longitude: number | null
  numLocations: number
  leadStatus: LeadStatus
  website: string
  googlePlaceId: string
  notes: string
  createdAt: string
  updatedAt: string
  isEnriching?: boolean
}

export const LEAD_STATUS_CONFIG: Record<LeadStatus, {
  label: string
  color: string
  bgColor: string
  borderColor: string
  order: number
}> = {
  closed: {
    label: 'Cerrado',
    color: '#84cc16',
    bgColor: '#f7fee7',
    borderColor: '#84cc16',
    order: 0,
  },
  in_funnel: {
    label: 'En Funnel',
    color: '#4ade80',
    bgColor: '#f0fdf4',
    borderColor: '#4ade80',
    order: 1,
  },
  contacted: {
    label: 'Contactado',
    color: '#facc15',
    bgColor: '#fefce8',
    borderColor: '#facc15',
    order: 2,
  },
  no_contact: {
    label: 'Sin Contacto',
    color: '#f87171',
    bgColor: '#fef2f2',
    borderColor: '#f87171',
    order: 3,
  },
}

export const CATEGORY_CONFIG: Record<BusinessCategory, { label: string; emoji: string }> = {
  cafeteria: { label: 'Cafetería', emoji: '☕' },
  heladeria: { label: 'Heladería', emoji: '🍦' },
  bar: { label: 'Bar', emoji: '🍸' },
  restaurante: { label: 'Restaurante', emoji: '🍽️' },
  otro: { label: 'Otro', emoji: '🏪' },
}

export const DISTRICTS = [
  'Miraflores', 'San Isidro', 'Barranco', 'San Borja', 'Surco',
  'La Molina', 'Pueblo Libre', 'Jesús María', 'Magdalena del Mar',
  'San Miguel', 'Lince', 'Surquillo', 'Los Olivos', 'Ventanilla',
  'Chorrillos', 'Puente Piedra', 'La Victoria', 'Callao',
]
