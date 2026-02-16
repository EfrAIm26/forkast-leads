// @ts-nocheck
import express from 'express'
import cors from 'cors'
import { ApifyClient } from 'apify-client'

const app = express()
const PORT = 3001
const OPENROUTER_KEY = process.env.OPENROUTER_API_KEY || process.env.VITE_OPENROUTER_API_KEY
const GOOGLE_KEY = process.env.GOOGLE_MAPS_API_KEY
const SERPAPI_KEY = process.env.SERPAPI_KEY
const APIFY_TOKEN = process.env.APIFY_API_TOKEN
const DEFAULT_MODEL = 'google/gemini-3-flash-preview'
const INSTAGRAM_ACTOR_ID = 'dSCLg0C3YEZ83HzYX'

// Lima centro y distritos (para mejor bias en SerpAPI)
const LIMA_LAT = -12.0464
const LIMA_LNG = -77.0428
const DISTRICT_COORDS: Record<string, [number, number]> = {
  Miraflores: [-12.1221, -77.0300],
  'San Isidro': [-12.0972, -77.0365],
  Barranco: [-12.1430, -77.0228],
  Surco: [-12.1378, -76.9920],
  'La Molina': [-12.0773, -76.9792],
  'San Borja': [-12.0916, -77.0013],
  'Jesús María': [-12.0808, -77.0494],
  Magdalena: [-12.0985, -77.0702],
  'Pueblo Libre': [-12.0710, -77.0623],
}

app.use(cors())
app.use(express.json())

app.get('/', (_req, res) => {
  res.json({
    name: 'Forkast Leads API',
    status: 'running',
    model: DEFAULT_MODEL,
    openRouterKey: OPENROUTER_KEY ? 'configured' : 'MISSING',
    googlePlaces: GOOGLE_KEY ? 'configured' : 'MISSING',
    serpApiFallback: SERPAPI_KEY ? 'configured' : 'MISSING (añade SERPAPI_KEY para rating/reviews cuando Google falle)',
    endpoints: ['/api/health', '/api/leads/live (GET)', '/api/leads/import (POST)', '/api/ai/chat (POST)', '/api/ai/enrich (POST)', '/api/ai/enrich-batch (POST)', '/api/debug/serpapi (GET)'],
  })
})

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', model: DEFAULT_MODEL, googlePlaces: !!GOOGLE_KEY, timestamp: new Date().toISOString() })
})

/** SerpAPI Google Maps - fallback cuando Places API (New) no está habilitada. Retorna rating/reviews correctos. */
async function fetchFromSerpAPI(lead) {
  if (!SERPAPI_KEY) return null
  try {
    const q = encodeURIComponent(`${lead.name} ${lead.district || 'Miraflores'} Lima Perú`)
    const url = `https://serpapi.com/search.json?engine=google_maps&type=search&q=${q}&ll=@${LIMA_LAT},${LIMA_LNG},14z&hl=es&gl=pe&api_key=${SERPAPI_KEY}`
    const res = await fetch(url)
    const data = await res.json()
    const results = data.local_results || []
    if (results.length === 0) return null
    const leadWords = lead.name.toLowerCase().split(/\s+/).filter(Boolean)
    const best = results.find(r => {
      const title = (r.title || '').toLowerCase()
      return leadWords.some(w => title.includes(w))
    }) || results[0]
    const district = (best.address || '').match(/\b(Miraflores|Barranco|San Isidro|Surco|La Molina|San Borja|Jesús María|Magdalena|Pueblo Libre)\b/i)?.[1] || lead.district
    const phone = best.phone ? String(best.phone).replace(/\D/g, '') : null
    return {
      googleRating: best.rating ?? null,
      googleReviews: best.reviews ?? null,
      phone,
      address: best.address || null,
      website: best.website ? best.website.replace(/^https?:\/\//, '').replace(/\/$/, '') : null,
      district: district || null,
    }
  } catch (e) {
    console.error('[SERPAPI]', e.message)
    return null
  }
}

/** Places API (NEW) - Text Search. Si devuelve 403, usar SerpAPI como fallback. */
async function fetchFromGooglePlacesNew(lead) {
  if (!GOOGLE_KEY) return null
  try {
    const query = `${lead.name} ${lead.district || 'Miraflores'} Lima Perú`
    const body = {
      textQuery: query,
      locationBias: {
        circle: {
          center: { latitude: LIMA_LAT, longitude: LIMA_LNG },
          radius: 15000,
        },
      },
      pageSize: 5,
    }
    const res = await fetch('https://places.googleapis.com/v1/places:searchText', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Goog-Api-Key': GOOGLE_KEY,
        'X-Goog-FieldMask': 'places.id,places.displayName,places.rating,places.userRatingCount,places.formattedAddress,places.nationalPhoneNumber,places.internationalPhoneNumber,places.websiteUri',
      },
      body: JSON.stringify(body),
    })
    const data = await res.json()
    if (!res.ok) {
      if (res.status === 403 && SERPAPI_KEY) {
        console.log(`[GOOGLE] 403 - usando SerpAPI para ${lead.name}`)
        return fetchFromSerpAPI(lead)
      }
      console.error('[GOOGLE PLACES NEW]', res.status, JSON.stringify(data))
      return null
    }
    const places = data.places || []
    if (places.length === 0) return null
    const p = places[0]
    const nameMatch = (p.displayName?.text || '').toLowerCase().includes(lead.name.toLowerCase().split(' ')[0])
    if (!nameMatch && places.length > 1) {
      const better = places.find(px => (px.displayName?.text || '').toLowerCase().includes(lead.name.toLowerCase().split(' ')[0]))
      if (better) Object.assign(p, better)
    }
    const phone = p.internationalPhoneNumber || p.nationalPhoneNumber
    const district = (p.formattedAddress || '').match(/\b(Miraflores|Barranco|San Isidro|Surco|La Molina|San Borja|Jesús María|Magdalena|Pueblo Libre)\b/i)?.[1] || lead.district
    return {
      googleRating: p.rating ?? null,
      googleReviews: p.userRatingCount ?? null,
      phone: phone ? phone.replace(/\D/g, '') : null,
      address: p.formattedAddress || null,
      website: p.websiteUri ? p.websiteUri.replace(/^https?:\/\//, '').replace(/\/$/, '') : null,
      district: district || null,
    }
  } catch (e) {
    console.error('[GOOGLE PLACES NEW]', e.message)
    if (SERPAPI_KEY) return fetchFromSerpAPI(lead)
    return null
  }
}

/** Debug: probar SerpAPI en vivo (rating/reviews reales de Google) */
app.get('/api/debug/serpapi', async (req, res) => {
  const name = req.query.name || 'Antídoto Café'
  if (!SERPAPI_KEY) return res.json({ error: 'SERPAPI_KEY no configurada. Obtén una gratis en https://serpapi.com' })
  try {
    const q = encodeURIComponent(`${name} Miraflores Lima Perú`)
    const url = `https://serpapi.com/search.json?engine=google_maps&type=search&q=${q}&ll=@${LIMA_LAT},${LIMA_LNG},14z&hl=es&gl=pe&api_key=${SERPAPI_KEY}`
    const r = await fetch(url)
    const data = await r.json()
    const first = data.local_results?.[0]
    return res.json({
      status: r.status,
      ok: r.ok,
      firstResult: first ? { title: first.title, rating: first.rating, reviews: first.reviews, address: first.address } : null,
      totalResults: data.local_results?.length ?? 0,
    })
  } catch (e) {
    return res.json({ error: e.message })
  }
})

const CAT_LABELS: Record<string, string> = { cafeteria: 'cafetería', heladeria: 'heladería', bar: 'bar', restaurante: 'restaurante', otro: 'negocio' }
const LIVE_DISTRICTS = /Miraflores|Barranco|San Isidro|Surco|La Molina|San Borja|Jesús María|Magdalena|Pueblo Libre|San Miguel|Lince|Surquillo|Los Olivos|Chorrillos|La Victoria|Callao/i

/** Leads en vivo desde SerpAPI. Acepta category, district y limit. ~20 por request, 1 crédito. */
app.get('/api/leads/live', async (req, res) => {
  const limit = Math.min(Math.max(1, parseInt(req.query.limit as string) || 10), 100)
  const category = (req.query.category as string) || 'cafeteria'
  const district = (req.query.district as string) || 'Miraflores'
  const catLabel = CAT_LABELS[category] || 'cafetería'
  if (!SERPAPI_KEY) return res.json({ success: false, error: 'SERPAPI_KEY no configurada' })
  try {
    const allResults = []
    let start = 0
    const pageSize = 20
    const baseQuery = `${catLabel} ${district} Lima Perú`
    const [lat, lng] = DISTRICT_COORDS[district] || [LIMA_LAT, LIMA_LNG]
    while (allResults.length < limit) {
      const q = encodeURIComponent(baseQuery)
      const url = `https://serpapi.com/search.json?engine=google_maps&type=search&q=${q}&ll=@${lat},${lng},14z&hl=es&gl=pe&start=${start}&api_key=${SERPAPI_KEY}`
      const r = await fetch(url)
      const data = await r.json()
      const page = data.local_results || []
      if (page.length === 0) break
      allResults.push(...page)
      if (page.length < pageSize) break
      start += pageSize
      if (allResults.length >= limit) break
      if (start >= 100) break
    }
    const results = allResults.slice(0, limit)
    const now = new Date().toISOString()
    const leads = results.map((p, i) => ({
      id: `live-${i}-${Date.now()}`,
      name: p.title || 'Sin nombre',
      category: category as any,
      instagram: '',
      phone: p.phone ? String(p.phone).replace(/\D/g, '') : '',
      email: '',
      googleRating: p.rating ?? null,
      googleReviews: p.reviews ?? null,
      igFollowers: null,
      igPosts: null,
      district: (p.address || '').match(LIVE_DISTRICTS)?.[0] || district,
      address: p.address || '',
      latitude: p.gps_coordinates?.latitude ?? null,
      longitude: p.gps_coordinates?.longitude ?? null,
      numLocations: 1,
      leadStatus: 'no_contact' as const,
      website: p.website ? p.website.replace(/^https?:\/\//, '').replace(/\/$/, '') : '',
      googlePlaceId: p.place_id || '',
      notes: '',
      createdAt: now,
      updatedAt: now,
    }))
    res.setHeader('Content-Type', 'application/json; charset=utf-8')
    return res.json({ success: true, leads })
  } catch (e) {
    console.error('[LEADS LIVE]', e.message)
    return res.json({ success: false, error: e.message })
  }
})

/** Debug: probar Google Places en vivo */
app.get('/api/debug/places', async (req, res) => {
  const name = req.query.name || 'Antídoto Café'
  if (!GOOGLE_KEY) return res.json({ error: 'GOOGLE_MAPS_API_KEY no configurada' })
  try {
    const body = {
      textQuery: `${name} Miraflores Lima Perú`,
      locationBias: { circle: { center: { latitude: LIMA_LAT, longitude: LIMA_LNG }, radius: 15000 } },
      pageSize: 5,
    }
    const r = await fetch('https://places.googleapis.com/v1/places:searchText', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Goog-Api-Key': GOOGLE_KEY,
        'X-Goog-FieldMask': 'places.id,places.displayName,places.rating,places.userRatingCount,places.formattedAddress,places.nationalPhoneNumber,places.internationalPhoneNumber,places.websiteUri',
      },
      body: JSON.stringify(body),
    })
    const data = await r.json()
    return res.json({ status: r.status, ok: r.ok, data })
  } catch (e) {
    return res.json({ error: e.message })
  }
})

// Prospect: Places API (New) Text Search
app.post('/api/places/search', async (req, res) => {
  try {
    const { category, district } = req.body
    if (!GOOGLE_KEY) return res.json({ success: false, error: 'GOOGLE_MAPS_API_KEY no configurada' })
    const q = `${category || 'cafetería'} ${district || 'Miraflores'} Lima Perú`
    const body = {
      textQuery: q,
      locationBias: { circle: { center: { latitude: LIMA_LAT, longitude: LIMA_LNG }, radius: 20000 } },
      pageSize: 20,
    }
    const r = await fetch('https://places.googleapis.com/v1/places:searchText', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Goog-Api-Key': GOOGLE_KEY,
        'X-Goog-FieldMask': 'places.id,places.displayName,places.rating,places.userRatingCount,places.formattedAddress,places.location',
      },
      body: JSON.stringify(body),
    })
    const data = await r.json()
    if (!r.ok) return res.json({ success: false, error: data.error?.message || r.status })
    const places = (data.places || []).map(p => ({
      name: p.displayName?.text || 'Sin nombre',
      googleRating: p.rating ?? null,
      googleReviews: p.userRatingCount ?? null,
      address: p.formattedAddress || null,
      placeId: p.id || '',
      lat: p.location?.latitude ?? null,
      lng: p.location?.longitude ?? null,
    }))
    return res.json({ success: true, places })
  } catch (e) {
    console.error('[PLACES SEARCH]', e.message)
    return res.json({ success: false, error: e.message })
  }
})

// AI Chat
app.post('/api/ai/chat', async (req, res) => {
  try {
    const { messages, context, model } = req.body
    const useModel = model || DEFAULT_MODEL
    if (!OPENROUTER_KEY) {
      res.setHeader('Content-Type', 'text/plain')
      return res.end('Error: OPENROUTER_API_KEY no configurada')
    }
    let contextBlock = ''
    const editInstruction = `
Si el usuario pide EDITAR un lead (cambiar rating, estado, instagram, nombre, distrito, etc.), al FINAL de tu respuesta incluye EXACTAMENTE este bloque:
[EDIT_LEAD]{"leadId":"id-del-lead","updates":{"campo":"valor"}}[/EDIT_LEAD]
También puedes usar leadName en lugar de leadId si no tienes el id.
Campos editables: name, category, instagram, phone, email, googleRating, googleReviews, igFollowers, igPosts, district, address, website, notes, leadStatus, numLocations.
Solo un bloque por respuesta. Si no es una edición, no incluyas el bloque.`
    if (context && typeof context.total === 'number') {
      let ctx = `\n\nCONTEXTO CRM Forkast Leads: ${context.total} leads en total, ${context.filtered} con filtros actuales.`
      if (context.leads?.length) {
        const summary = context.leads.slice(0, 80).map((l: any) =>
          `${l.name} (id:${l.id}): ${l.googleRating ?? '-'}★, ${l.googleReviews != null ? l.googleReviews + ' reviews' : '-'}, ${l.district}, ${l.category}, instagram:@${l.instagram || '-'}`
        ).join('\n')
        ctx += `\nLeads:\n${summary}`
      }
      if (context.byCategory) ctx += `\nPor categoría: ${JSON.stringify(context.byCategory)}`
      if (context.byDistrict) ctx += `\nPor distrito: ${JSON.stringify(context.byDistrict)}`
      contextBlock = ctx + '\nResponde con información del CRM. Puedes EDITAR leads si el usuario lo pide.' + editInstruction
    }
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${OPENROUTER_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'http://localhost:5173',
        'X-Title': 'Forkast Leads',
      },
      body: JSON.stringify({
        model: useModel,
        messages: [
          { role: 'system', content: `Asistente Forkast Leads. Lima, Perú. Responde en español.${contextBlock}` },
          ...messages,
        ],
        stream: true,
      }),
    })
    if (!response.ok) {
      res.setHeader('Content-Type', 'text/plain')
      return res.end(`Error: ${response.status}`)
    }
    res.setHeader('Content-Type', 'text/plain; charset=utf-8')
    res.setHeader('Cache-Control', 'no-cache')
    res.setHeader('Transfer-Encoding', 'chunked')
    const reader = response.body?.getReader()
    const decoder = new TextDecoder()
    if (reader) {
      try {
        while (true) {
          const { done, value } = await reader.read()
          if (done) break
          const chunk = decoder.decode(value, { stream: true })
          for (const line of chunk.split('\n')) {
            if (line.startsWith('data: ')) {
              const d = line.slice(6)
              if (d === '[DONE]') continue
              try {
                const p = JSON.parse(d)
                const c = p.choices?.[0]?.delta?.content
                if (c) res.write(c)
              } catch {}
            }
          }
        }
      } catch (e) { console.error('[STREAM]', e.message) }
    }
    res.end()
  } catch (e) {
    console.error('[CHAT]', e.message)
    if (!res.headersSent) res.setHeader('Content-Type', 'text/plain').end(`Error: ${e.message}`)
  }
})

// Enrich: Google Places (New) primero, luego AI solo para Instagram
app.post('/api/ai/enrich', async (req, res) => {
  try {
    const { lead, model } = req.body
    const useModel = model || DEFAULT_MODEL
    const data = {}

    let googleData = await fetchFromGooglePlacesNew(lead)
    if (!googleData && SERPAPI_KEY) {
      console.log(`[ENRICH] Intentando SerpAPI para ${lead.name}`)
      googleData = await fetchFromSerpAPI(lead)
    }
    if (googleData) {
      Object.assign(data, googleData)
      console.log(`[ENRICH] OK ${lead.name}: rating=${googleData.googleRating} reviews=${googleData.googleReviews}`)
    } else {
      console.log(`[ENRICH] Sin datos Google/SerpAPI para ${lead.name}`)
    }

    if (OPENROUTER_KEY) {
      const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${OPENROUTER_KEY}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': 'http://localhost:5173',
          'X-Title': 'Forkast Leads',
        },
        body: JSON.stringify({
          model: useModel,
          messages: [
            { role: 'system', content: 'Responde SOLO JSON. Si no sabes: null.' },
            { role: 'user', content: `"${lead.name}" Lima (@${lead.instagram}). JSON: {"igFollowers":number|null,"igPosts":number|null}` },
          ],
          temperature: 0.1,
        }),
      })
      if (response.ok) {
        const result = await response.json()
        const content = result.choices?.[0]?.message?.content || ''
        const m = content.match(/\{[\s\S]*\}/)
        if (m) {
          const parsed = JSON.parse(m[0])
          if (parsed.igFollowers != null) data.igFollowers = parsed.igFollowers
          if (parsed.igPosts != null) data.igPosts = parsed.igPosts
        }
      }
    }

    if (Object.keys(data).length > 0) return res.json({ success: true, data })
    return res.json({ success: false, error: 'Sin datos' })
  } catch (e) {
    console.error('[ENRICH]', e.message)
    return res.json({ success: false, error: e.message })
  }
})

/** Instagram batch via Apify: 1 llamada para todos los usernames. Retorna Map<username, {igFollowers, igPosts}> */
async function fetchInstagramBatch(usernames: string[]) {
  if (!APIFY_TOKEN || usernames.length === 0) return {}
  const clean = usernames.map(u => (u || '').replace(/^@/, '').trim()).filter(Boolean)
  if (clean.length === 0) return {}
  try {
    const client = new ApifyClient({ token: APIFY_TOKEN })
    const run = await client.actor(INSTAGRAM_ACTOR_ID).call({
      usernames: clean,
      includeAboutSection: false,
    })
    const { items } = await client.dataset(run.defaultDatasetId).listItems()
    const map = {}
    for (const item of items || []) {
      const un = (item.username || '').toLowerCase()
      if (!un) continue
      map[un] = {
        igFollowers: item.followersCount ?? null,
        igPosts: item.postsCount ?? null,
      }
    }
    return map
  } catch (e) {
    console.error('[APIFY IG]', e.message)
    return {}
  }
}

/** Actualizar todo en batch: 1 Apify para IG + Google/SerpAPI en paralelo (concurrency 3) */
app.post('/api/ai/enrich-batch', async (req, res) => {
  try {
    const { leads } = req.body
    if (!Array.isArray(leads) || leads.length === 0) {
      return res.json({ success: false, error: 'leads requerido (array)' })
    }

    const usernames = leads.map(l => (l.instagram || '').replace(/^@/, '').trim()).filter(Boolean)
    const uniqueUsernames = [...new Set(usernames)]

    let igMap = {}
    if (APIFY_TOKEN && uniqueUsernames.length > 0) {
      igMap = await fetchInstagramBatch(uniqueUsernames)
    }

    const CONCURRENCY = 3
    const googleResults = {}
    const runOne = async (lead) => {
      let g = await fetchFromGooglePlacesNew(lead)
      if (!g && SERPAPI_KEY) g = await fetchFromSerpAPI(lead)
      return { id: lead.id, data: g }
    }
    for (let i = 0; i < leads.length; i += CONCURRENCY) {
      const batch = leads.slice(i, i + CONCURRENCY)
      const results = await Promise.all(batch.map(runOne))
      for (const r of results) {
        if (r.data) googleResults[r.id] = r.data
      }
    }

    const updates = []
    for (const lead of leads) {
      const merged = { ...(googleResults[lead.id] || {}), ...(igMap[(lead.instagram || '').replace(/^@/, '').toLowerCase()] || {}) }
      if (Object.keys(merged).length > 0) {
        updates.push({ id: lead.id, data: merged })
      }
    }
    return res.json({ success: true, updates })
  } catch (e) {
    console.error('[ENRICH-BATCH]', e.message)
    return res.json({ success: false, error: e.message })
  }
})

/** Import masivo: CSV o datos tipo tabla (pegar desde Excel/Notion). Campos: name, category, instagram, district, ... */
app.post('/api/leads/import', async (req, res) => {
  try {
    const { raw, format } = req.body
    if (!raw || typeof raw !== 'string') {
      return res.json({ success: false, error: 'raw (texto) requerido' })
    }
    const lines = raw.trim().split(/\r?\n/).map(l => l.trim()).filter(Boolean)
    if (lines.length < 2) return res.json({ success: false, error: 'Mínimo 2 líneas (encabezado + datos)' })

    const sep = (raw.includes('\t') && !raw.includes(',')) ? '\t' : ','
    const headers = lines[0].split(sep).map(h => h.trim().toLowerCase().replace(/\s+/g, '_'))
    let nameIdx = headers.findIndex(h => /name|nombre/i.test(h))
    if (nameIdx < 0) nameIdx = 0
    const catIdx = headers.findIndex(h => /categoria|category|cat/i.test(h))
    const igIdx = headers.findIndex(h => /instagram|ig|user/i.test(h))
    const distIdx = headers.findIndex(h => /district|distrito|dist/i.test(h))
    const phoneIdx = headers.findIndex(h => /phone|tel|telefono/i.test(h))
    const emailIdx = headers.findIndex(h => /email|correo/i.test(h))
    const websiteIdx = headers.findIndex(h => /website|web|sitio/i.test(h))
    const addressIdx = headers.findIndex(h => /address|direccion|dir/i.test(h))

    const DISTRICTS = ['Miraflores', 'San Isidro', 'Barranco', 'San Borja', 'Surco', 'La Molina', 'Pueblo Libre', 'Jesús María', 'Magdalena del Mar', 'San Miguel', 'Lince', 'Surquillo', 'Los Olivos', 'Chorrillos', 'La Victoria', 'Callao']
    const CATEGORIES = ['cafeteria', 'heladeria', 'bar', 'restaurante', 'otro']
    const now = new Date().toISOString()

    const leads = []
    for (let i = 1; i < lines.length; i++) {
      const cells = lines[i].split(sep)
      const get = (idx) => (idx >= 0 && cells[idx] !== undefined) ? cells[idx].trim() : ''
      const name = get(nameIdx) || get(0)
      if (!name) continue
      const cat = (get(catIdx) || 'cafeteria').toLowerCase()
      const catVal = CATEGORIES.includes(cat) ? cat : 'cafeteria'
      const districtVal = get(distIdx)
      const district = districtVal && DISTRICTS.includes(districtVal) ? districtVal : (districtVal || 'Miraflores')
      leads.push({
        id: `lead-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 9)}`,
        name,
        category: catVal,
        instagram: (get(igIdx) || '').replace(/^@/, ''),
        phone: get(phoneIdx) || '',
        email: get(emailIdx) || '',
        googleRating: null,
        googleReviews: null,
        igFollowers: null,
        igPosts: null,
        district: district || 'Miraflores',
        address: get(addressIdx) || '',
        latitude: null,
        longitude: null,
        numLocations: 1,
        leadStatus: 'no_contact',
        website: get(websiteIdx) || '',
        googlePlaceId: '',
        notes: '',
        createdAt: now,
        updatedAt: now,
      })
    }
    return res.json({ success: true, leads })
  } catch (e) {
    console.error('[IMPORT]', e.message)
    return res.json({ success: false, error: e.message })
  }
})

// Prospect AI
app.post('/api/ai/prospect', async (req, res) => {
  try {
    const { district, category, existingNames, model } = req.body
    const useModel = model || DEFAULT_MODEL
    if (!OPENROUTER_KEY) return res.json({ success: false, error: 'No API key' })
    const existing = new Set((existingNames || []).map(String))
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${OPENROUTER_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'http://localhost:5173',
        'X-Title': 'Forkast Leads',
      },
      body: JSON.stringify({
        model: useModel,
        messages: [
          { role: 'system', content: 'JSON: {"names":[{"name":"X","instagram":""}]}' },
          { role: 'user', content: `10 ${category || 'cafeterías'} en ${district || 'Miraflores'}. NO: ${[...existing].slice(0, 20).join(', ')}` },
        ],
        temperature: 0.3,
      }),
    })
    if (!response.ok) return res.json({ success: false, error: `Model ${response.status}` })
    const result = await response.json()
    const content = result.choices?.[0]?.message?.content || ''
    const m = content.match(/\{[\s\S]*\}/)
    if (m) {
      const parsed = JSON.parse(m[0])
      const names = parsed.names || []
      return res.json({ success: true, prospects: names.filter(n => n.name && !existing.has(n.name)) })
    }
    return res.json({ success: false, error: 'No JSON' })
  } catch (e) {
    console.error('[PROSPECT]', e.message)
    return res.json({ success: false, error: e.message })
  }
})

app.listen(PORT, () => {
  console.log(`[BACKEND] http://localhost:${PORT}`)
  console.log(`[BACKEND] OpenRouter: ${OPENROUTER_KEY ? 'OK' : 'MISSING'}`)
  console.log(`[BACKEND] Apify IG: ${APIFY_TOKEN ? 'OK' : 'MISSING (APIFY_API_TOKEN)'}`)
  console.log(`[BACKEND] Google Places: ${GOOGLE_KEY ? 'Configurado. Si falla, activa Places API (New) en: https://console.cloud.google.com/apis/library/places.googleapis.com' : 'MISSING'}`)
})

process.on('uncaughtException', (err) => console.error('Uncaught:', err))
process.on('unhandledRejection', (err) => console.error('Unhandled:', err))
