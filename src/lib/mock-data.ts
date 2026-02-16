import { Lead } from '@/types/leads'

// Para testing: solo Miraflores + Cafeterías (menos leads, más fácil de verificar)
const TEST_MODE = import.meta.env.VITE_TEST_MODE === 'true'

let counter = 0
const uid = () => `lead-${++counter}-${Date.now()}`
const now = new Date().toISOString()

export const MOCK_LEADS: Lead[] = [
  // ========== CLOSED CLIENTS (9) ==========
  {
    id: uid(), name: 'Helados de Lima', category: 'heladeria', instagram: 'helado_delima',
    phone: '987654321', email: 'info@heladosdelima.pe', googleRating: 4.5, googleReviews: 320,
    igFollowers: 15200, igPosts: 485, district: 'Barranco', address: 'Av. Grau 298, Barranco',
    latitude: -12.1430, longitude: -77.0228, numLocations: 1, leadStatus: 'closed',
    website: 'heladosdelima.pe', googlePlaceId: '', notes: 'Cliente activo desde 2025', createdAt: now, updatedAt: now,
  },
  {
    id: uid(), name: 'Café Cotidiano', category: 'cafeteria', instagram: 'cafecotidiano',
    phone: '912345678', email: 'hola@cafecotidiano.pe', googleRating: 4.6, googleReviews: 215,
    igFollowers: 12800, igPosts: 340, district: 'Miraflores', address: 'Calle Berlín 599, Miraflores',
    latitude: -12.1197, longitude: -77.0311, numLocations: 2, leadStatus: 'closed',
    website: 'cafecotidiano.pe', googlePlaceId: '', notes: 'Dos locales, muy activos en IG', createdAt: now, updatedAt: now,
  },
  {
    id: uid(), name: 'Pan Sal Aire', category: 'cafeteria', instagram: 'pansalaire',
    phone: '998877665', email: 'contacto@pansalaire.com', googleRating: 4.6, googleReviews: 2121,
    igFollowers: 9500, igPosts: 220, district: 'Barranco', address: 'Av. Almte. Miguel Grau 320, Lima Barranco',
    latitude: -12.1440, longitude: -77.0220, numLocations: 1, leadStatus: 'closed',
    website: 'pansalaire.com', googlePlaceId: '', notes: 'Panadería artesanal premium', createdAt: now, updatedAt: now,
  },
  {
    id: uid(), name: 'HeyCafé', category: 'cafeteria', instagram: 'heycafe.pe',
    phone: '955443322', email: 'hey@heycafe.pe', googleRating: 4.3, googleReviews: 145,
    igFollowers: 8200, igPosts: 195, district: 'Miraflores', address: 'Av. Larco 345, Miraflores',
    latitude: -12.1225, longitude: -77.0300, numLocations: 1, leadStatus: 'closed',
    website: 'heycafe.pe', googlePlaceId: '', notes: 'Café specialty', createdAt: now, updatedAt: now,
  },
  {
    id: uid(), name: 'Antídoto Café', category: 'cafeteria', instagram: 'antidotocafe',
    phone: '979039641', email: 'info@antidotocafe.pe', googleRating: 4.9, googleReviews: 68,
    igFollowers: 11300, igPosts: 310, district: 'Miraflores', address: 'Ca. Enrique Palacios 427, Miraflores 15074',
    latitude: -12.1188, longitude: -77.0349, numLocations: 1, leadStatus: 'closed',
    website: 'antidotocafe.pe', googlePlaceId: '', notes: 'Café de especialidad, muy buen rating', createdAt: now, updatedAt: now,
  },
  {
    id: uid(), name: 'Julieta & Romeo Cafe', category: 'cafeteria', instagram: 'julietayromeocafe',
    phone: '933221100', email: 'hola@julietayromeo.pe', googleRating: 4.5, googleReviews: 175,
    igFollowers: 7600, igPosts: 260, district: 'Barranco', address: 'Av. Pedro de Osma 116, Barranco',
    latitude: -12.1485, longitude: -77.0225, numLocations: 1, leadStatus: 'closed',
    website: '', googlePlaceId: '', notes: 'Café artístico en Barranco', createdAt: now, updatedAt: now,
  },
  {
    id: uid(), name: 'Drinkery', category: 'bar', instagram: 'drinkery.pe',
    phone: '944556677', email: 'reservas@drinkery.pe', googleRating: 4.4, googleReviews: 320,
    igFollowers: 18500, igPosts: 410, district: 'Miraflores', address: 'Av. Comandante Espinar 620, Miraflores',
    latitude: -12.1234, longitude: -77.0298, numLocations: 1, leadStatus: 'closed',
    website: 'drinkery.pe', googlePlaceId: '', notes: 'Bar premium, buena comunidad en IG', createdAt: now, updatedAt: now,
  },
  {
    id: uid(), name: 'Carta Blanca', category: 'restaurante', instagram: 'cartablanca.pe',
    phone: '966778899', email: 'info@cartablanca.pe', googleRating: 4.6, googleReviews: 410,
    igFollowers: 22000, igPosts: 520, district: 'San Isidro', address: 'Av. Conquistadores 598, San Isidro',
    latitude: -12.1050, longitude: -77.0370, numLocations: 1, leadStatus: 'closed',
    website: 'cartablanca.pe', googlePlaceId: '', notes: 'Restaurante fusión, alta gama', createdAt: now, updatedAt: now,
  },
  {
    id: uid(), name: 'Kulfi Helados', category: 'heladeria', instagram: 'kulfi_helados',
    phone: '911223344', email: '', googleRating: 4.2, googleReviews: 85,
    igFollowers: 3200, igPosts: 120, district: 'Surco', address: 'Av. Primavera 1218, Surco',
    latitude: -12.1055, longitude: -76.9780, numLocations: 1, leadStatus: 'closed',
    website: '', googlePlaceId: '', notes: 'Helados artesanales indios', createdAt: now, updatedAt: now,
  },

  // ========== IN FUNNEL (contacted, advancing) ==========
  {
    id: uid(), name: 'Puka Yana Café', category: 'cafeteria', instagram: 'pukayanacafe',
    phone: '987971187', email: 'pukayanacafe@gmail.com', googleRating: 4.5, googleReviews: 133,
    igFollowers: 5400, igPosts: 280, district: 'Miraflores', address: 'C. Piura 498, Miraflores',
    latitude: -12.1210, longitude: -77.0340, numLocations: 2, leadStatus: 'in_funnel',
    website: '', googlePlaceId: '', notes: 'Interesado, pendiente demo', createdAt: now, updatedAt: now,
  },
  {
    id: uid(), name: 'D\'Sala Caffé', category: 'cafeteria', instagram: 'dsalacaffe',
    phone: '', email: 'delivery@dsalacaffe.com', googleRating: 4.3, googleReviews: 98,
    igFollowers: 8900, igPosts: 350, district: 'San Isidro', address: 'San Isidro',
    latitude: -12.0980, longitude: -77.0340, numLocations: 7, leadStatus: 'in_funnel',
    website: 'dsalacaffe.com', googlePlaceId: '', notes: '7 locales, gran oportunidad', createdAt: now, updatedAt: now,
  },
  {
    id: uid(), name: 'Blu Il Gelato', category: 'heladeria', instagram: 'blu.ilgelato',
    phone: '', email: '', googleRating: 4.7, googleReviews: 520,
    igFollowers: 24500, igPosts: 680, district: 'Barranco', address: 'Av. Grau, Barranco',
    latitude: -12.1440, longitude: -77.0230, numLocations: 4, leadStatus: 'in_funnel',
    website: '', googlePlaceId: '', notes: 'Gelato premium, 4 locales, muy popular', createdAt: now, updatedAt: now,
  },

  // ========== CONTACTED (had some conversation) ==========
  {
    id: uid(), name: 'Parque Sol Terraza Café', category: 'cafeteria', instagram: 'parquesolterrazacafe',
    phone: '', email: '', googleRating: 4.4, googleReviews: 167,
    igFollowers: 7800, igPosts: 310, district: 'Miraflores', address: 'Miraflores',
    latitude: -12.1190, longitude: -77.0320, numLocations: 1, leadStatus: 'contacted',
    website: '', googlePlaceId: '', notes: 'Respondió en IG, buen uso', createdAt: now, updatedAt: now,
  },
  {
    id: uid(), name: 'Helarte', category: 'heladeria', instagram: 'helarte.pe',
    phone: '', email: '', googleRating: 4.5, googleReviews: 230,
    igFollowers: 11200, igPosts: 390, district: 'Miraflores', address: 'Miraflores',
    latitude: -12.1215, longitude: -77.0288, numLocations: 2, leadStatus: 'contacted',
    website: '', googlePlaceId: '', notes: 'Conversación en IG, interesados', createdAt: now, updatedAt: now,
  },
  {
    id: uid(), name: 'Sra. Zapata Flores & Café', category: 'cafeteria', instagram: 'sra.zapata',
    phone: '', email: '', googleRating: 4.3, googleReviews: 89,
    igFollowers: 4200, igPosts: 185, district: 'San Isidro', address: 'San Isidro / Surco',
    latitude: -12.1040, longitude: -77.0350, numLocations: 2, leadStatus: 'contacted',
    website: '', googlePlaceId: '', notes: 'Enviamos foto por IG', createdAt: now, updatedAt: now,
  },
  {
    id: uid(), name: 'Pasonki Café', category: 'cafeteria', instagram: 'pasonkicafe',
    phone: '', email: '', googleRating: 4.1, googleReviews: 56,
    igFollowers: 2800, igPosts: 145, district: 'Jesús María', address: 'Jesús María',
    latitude: -12.0870, longitude: -77.0440, numLocations: 1, leadStatus: 'contacted',
    website: '', googlePlaceId: '', notes: 'Enviado info', createdAt: now, updatedAt: now,
  },
  {
    id: uid(), name: 'Raw Café', category: 'cafeteria', instagram: 'rawcafe.pe',
    phone: '', email: '', googleRating: 4.4, googleReviews: 112,
    igFollowers: 6100, igPosts: 250, district: 'Miraflores', address: 'Miraflores',
    latitude: -12.1230, longitude: -77.0310, numLocations: 1, leadStatus: 'contacted',
    website: '', googlePlaceId: '', notes: 'DM enviado, respondieron saludo', createdAt: now, updatedAt: now,
  },

  // ========== NO CONTACT (prospects, no conversation yet) ==========
  {
    id: uid(), name: 'Monótono Coffee', category: 'cafeteria', instagram: 'monotonocoffee',
    phone: '', email: '', googleRating: 4.3, googleReviews: 78,
    igFollowers: 3500, igPosts: 190, district: 'Barranco', address: 'Barranco',
    latitude: -12.1460, longitude: -77.0210, numLocations: 1, leadStatus: 'no_contact',
    website: '', googlePlaceId: '', notes: '', createdAt: now, updatedAt: now,
  },
  {
    id: uid(), name: 'Café Luna Nueva', category: 'cafeteria', instagram: 'cafelunanueva',
    phone: '', email: '', googleRating: 4.2, googleReviews: 65,
    igFollowers: 2900, igPosts: 160, district: 'Barranco', address: 'Barranco',
    latitude: -12.1475, longitude: -77.0200, numLocations: 1, leadStatus: 'no_contact',
    website: '', googlePlaceId: '', notes: '', createdAt: now, updatedAt: now,
  },
  {
    id: uid(), name: 'Salvador Café', category: 'cafeteria', instagram: 'cafeteriasalvadorcafe',
    phone: '', email: '', googleRating: 4.0, googleReviews: 45,
    igFollowers: 1800, igPosts: 95, district: 'Surco', address: 'Villa El Salvador',
    latitude: -12.2120, longitude: -76.9420, numLocations: 1, leadStatus: 'no_contact',
    website: '', googlePlaceId: '', notes: '', createdAt: now, updatedAt: now,
  },
  {
    id: uid(), name: 'Beik Café', category: 'cafeteria', instagram: 'beik.cafe',
    phone: '', email: '', googleRating: 4.5, googleReviews: 190,
    igFollowers: 6700, igPosts: 280, district: 'Barranco', address: 'Barranco',
    latitude: -12.1445, longitude: -77.0215, numLocations: 1, leadStatus: 'no_contact',
    website: '', googlePlaceId: '', notes: '', createdAt: now, updatedAt: now,
  },
  {
    id: uid(), name: 'Kairos Café', category: 'cafeteria', instagram: 'kairoscafeperu',
    phone: '', email: '', googleRating: 4.3, googleReviews: 72,
    igFollowers: 3100, igPosts: 155, district: 'San Juan de Miraflores', address: 'San Juan de Miraflores',
    latitude: -12.1590, longitude: -76.9720, numLocations: 1, leadStatus: 'no_contact',
    website: '', googlePlaceId: '', notes: '', createdAt: now, updatedAt: now,
  },
  {
    id: uid(), name: 'Anacapri', category: 'heladeria', instagram: 'anacaprigelateria',
    phone: '', email: '', googleRating: 4.4, googleReviews: 210,
    igFollowers: 8400, igPosts: 320, district: 'Miraflores', address: 'Miraflores / Punta Hermosa',
    latitude: -12.1200, longitude: -77.0330, numLocations: 3, leadStatus: 'no_contact',
    website: '', googlePlaceId: '', notes: '', createdAt: now, updatedAt: now,
  },
  {
    id: uid(), name: 'Dalcello Gelato', category: 'heladeria', instagram: 'dalcello.gelato',
    phone: '', email: '', googleRating: 4.6, googleReviews: 185,
    igFollowers: 5600, igPosts: 240, district: 'Miraflores', address: 'Miraflores / Surco',
    latitude: -12.1175, longitude: -77.0285, numLocations: 2, leadStatus: 'no_contact',
    website: '', googlePlaceId: '', notes: '', createdAt: now, updatedAt: now,
  },
  {
    id: uid(), name: 'Freddo', category: 'heladeria', instagram: 'freddo_pe',
    phone: '', email: '', googleRating: 4.1, googleReviews: 340,
    igFollowers: 19800, igPosts: 510, district: 'Miraflores', address: 'Larcomar / La Molina',
    latitude: -12.1310, longitude: -77.0340, numLocations: 2, leadStatus: 'no_contact',
    website: '', googlePlaceId: '', notes: '', createdAt: now, updatedAt: now,
  },
  {
    id: uid(), name: 'Cremhaus Heladería Artesanal', category: 'heladeria', instagram: 'cremhaus.heladeria',
    phone: '', email: '', googleRating: 4.5, googleReviews: 125,
    igFollowers: 4300, igPosts: 195, district: 'Miraflores', address: 'Miraflores / La Molina',
    latitude: -12.1195, longitude: -77.0295, numLocations: 2, leadStatus: 'no_contact',
    website: '', googlePlaceId: '', notes: '', createdAt: now, updatedAt: now,
  },
  {
    id: uid(), name: 'Gelato Show', category: 'heladeria', instagram: 'gelatoshowhelados',
    phone: '', email: '', googleRating: 4.3, googleReviews: 95,
    igFollowers: 3800, igPosts: 170, district: 'San Miguel', address: 'Plaza San Miguel',
    latitude: -12.0770, longitude: -77.0840, numLocations: 1, leadStatus: 'no_contact',
    website: '', googlePlaceId: '', notes: '', createdAt: now, updatedAt: now,
  },
  {
    id: uid(), name: 'Armache Cafetería Artesanal', category: 'cafeteria', instagram: 'armache_cafeteria',
    phone: '', email: '', googleRating: 4.2, googleReviews: 88,
    igFollowers: 2400, igPosts: 130, district: 'Los Olivos', address: 'Los Olivos',
    latitude: -11.9520, longitude: -77.0710, numLocations: 1, leadStatus: 'no_contact',
    website: '', googlePlaceId: '', notes: '', createdAt: now, updatedAt: now,
  },
  {
    id: uid(), name: 'Artídoro Rodríguez Café', category: 'cafeteria', instagram: 'artidorocoffee',
    phone: '', email: '', googleRating: 4.6, googleReviews: 310,
    igFollowers: 14500, igPosts: 420, district: 'Miraflores', address: 'Miraflores',
    latitude: -12.1185, longitude: -77.0335, numLocations: 2, leadStatus: 'no_contact',
    website: '', googlePlaceId: '', notes: '', createdAt: now, updatedAt: now,
  },
]

// Solo Miraflores + Cafeterías para testing en vivo (menos leads, más fácil verificar)
export const TEST_LEADS: Lead[] = MOCK_LEADS.filter(
  l => l.district === 'Miraflores' && l.category === 'cafeteria'
)

export const INITIAL_LEADS: Lead[] = TEST_MODE ? TEST_LEADS : MOCK_LEADS
