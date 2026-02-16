import express from 'express'
import cors from 'cors'

const app = express()
const PORT = 3001

const OPENROUTER_KEY = process.env.OPENROUTER_API_KEY || process.env.VITE_OPENROUTER_API_KEY
const DEFAULT_MODEL = 'google/gemini-3-flash-preview'

app.use(cors())
app.use(express.json())

app.get('/', (_req, res) => {
  res.json({ name: 'Forkast Leads API', status: 'running', model: DEFAULT_MODEL, endpoints: ['/api/health', '/api/ai/chat (POST)', '/api/ai/enrich (POST)'] })
})

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', model: DEFAULT_MODEL })
})

app.post('/api/ai/chat', async (req, res) => {
  try {
    const { messages } = req.body
    const model = DEFAULT_MODEL

    if (!OPENROUTER_KEY) {
      res.setHeader('Content-Type', 'text/plain')
      return res.send('Error: No se encontró la API key de OpenRouter. Configura OPENROUTER_API_KEY en .env')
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
        model,
        messages: [
          { role: 'system', content: 'Eres el asistente AI de Forkast Leads, una herramienta de CRM para negocios gastronómicos en Lima, Perú. Responde siempre en español de manera concisa.' },
          ...messages,
        ],
        stream: true,
      }),
    })

    if (!response.ok) {
      const err = await response.text()
      console.error('[CHAT ERROR]', response.status, err)
      res.setHeader('Content-Type', 'text/plain')
      return res.send(`Error del modelo (${response.status}): ${err.substring(0, 200)}`)
    }

    res.setHeader('Content-Type', 'text/plain')
    res.setHeader('Cache-Control', 'no-cache')
    res.setHeader('Transfer-Encoding', 'chunked')

    const reader = response.body.getReader()
    const decoder = new TextDecoder()

    const processStream = async () => {
      try {
        while (true) {
          const { done, value } = await reader.read()
          if (done) break
          const text = decoder.decode(value, { stream: true })
          const lines = text.split('\n').filter(l => l.startsWith('data: '))
          for (const line of lines) {
            const data = line.slice(6)
            if (data === '[DONE]') break
            try {
              const parsed = JSON.parse(data)
              const content = parsed.choices?.[0]?.delta?.content
              if (content) res.write(content)
            } catch {}
          }
        }
      } catch (e) {
        console.error('[STREAM ERROR]', e.message)
      }
      res.end()
    }

    processStream()
  } catch (e) {
    console.error('[CHAT EXCEPTION]', e.message)
    if (!res.headersSent) {
      res.setHeader('Content-Type', 'text/plain')
      res.send(`Error del servidor: ${e.message}`)
    }
  }
})

app.post('/api/ai/enrich', async (req, res) => {
  try {
    const { lead } = req.body
    const model = DEFAULT_MODEL

    if (!OPENROUTER_KEY) {
      return res.json({ success: false, error: 'No API key' })
    }

    const prompt = `Busca información REAL y ACTUAL del negocio "${lead.name}" en Lima, Perú.
Nombre en Google Maps/Instagram: ${lead.name}
Instagram: @${lead.instagram}
Categoría: ${lead.category}
Distrito actual: ${lead.district || 'no especificado'}

Busca y devuelve SOLO datos verificables. Si no encuentras un dato, pon null.
Responde SOLAMENTE con un JSON válido (sin markdown, sin texto extra):
{
  "googleRating": number|null,
  "googleReviews": number|null,
  "igFollowers": number|null,
  "igPosts": number|null,
  "phone": "string"|null,
  "email": "string"|null,
  "website": "string"|null,
  "address": "string"|null,
  "district": "string"|null
}`

    console.log(`[ENRICH] Processing: ${lead.name} with ${model}`)

    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${OPENROUTER_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'http://localhost:5173',
        'X-Title': 'Forkast Leads',
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: 'system', content: 'Eres un investigador de negocios. Solo devuelves JSON puro sin markdown.' },
          { role: 'user', content: prompt },
        ],
        temperature: 0.1,
      }),
    })

    if (!response.ok) {
      const err = await response.text()
      console.error(`[ENRICH ERROR] ${response.status}:`, err.substring(0, 200))
      return res.json({ success: false, error: `Model error ${response.status}` })
    }

    const result = await response.json()
    const content = result.choices?.[0]?.message?.content || ''
    console.log(`[ENRICH] Raw response for ${lead.name}:`, content.substring(0, 300))

    const jsonMatch = content.match(/\{[\s\S]*\}/)
    if (jsonMatch) {
      const data = JSON.parse(jsonMatch[0])
      console.log(`[ENRICH] Parsed data for ${lead.name}:`, JSON.stringify(data))
      return res.json({ success: true, data })
    }

    return res.json({ success: false, error: 'No JSON in response' })
  } catch (e) {
    console.error('[ENRICH EXCEPTION]', e.message)
    return res.json({ success: false, error: e.message })
  }
})

app.listen(PORT, () => {
  console.log(`[BACKEND] Forkast Leads API on http://localhost:${PORT}`)
  console.log(`[BACKEND] Model: ${DEFAULT_MODEL}`)
  console.log(`[BACKEND] API Key: ${OPENROUTER_KEY ? 'configured (' + OPENROUTER_KEY.substring(0, 15) + '...)' : 'MISSING!'}`)
})
