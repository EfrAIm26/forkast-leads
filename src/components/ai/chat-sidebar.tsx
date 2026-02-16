import { useState, useRef, useEffect } from 'react'
import { Send, Bot, User, Loader2, X, MessageCircle, ChevronDown } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { useUIStore } from '@/stores/ui-store'
import { useLeadsStore } from '@/stores/leads-store'
import { AI_MODELS, ChatMessage } from '@/types/ai'
import { cn } from '@/lib/utils'

function isCountQuestion(text: string): boolean {
  const lower = text.toLowerCase()
  return (
    lower.includes('cuantos') || lower.includes('cuántos') || lower.includes('total') ||
    lower.includes('cuántas') || lower.includes('cuantas') || (lower.includes('leads') && (lower.includes('hay') || lower.includes('tienes') || lower.includes('tenemos')))
  )
}

function findLeadByName(leads: { name: string; googleRating: number | null; googleReviews: number | null; district: string; category: string }[], query: string): typeof leads[0] | null {
  const q = query.toLowerCase().replace(/\s+/g, ' ').trim()
  const tokens = q.split(/\s+/).filter(Boolean)
  if (tokens.length === 0) return null
  const first = tokens[0]
  const match = leads.find(l => {
    const ln = l.name.toLowerCase()
    return ln.includes(first) || tokens.every(t => ln.includes(t))
  })
  return match ?? null
}

function buildLocalReply(
  ctx: { total: number; filtered: number; byCategory: Record<string, number>; byDistrict: Record<string, number>; mirafloresCafeterias?: number; leads: { name: string; googleRating: number | null; googleReviews: number | null; district: string; category: string }[] },
  input: string
): string | null {
  const lower = input.toLowerCase()

  if (lower.includes('review') || lower.includes('reseña') || lower.includes('opinion') || lower.includes('rating') || lower.includes('estrel')) {
    const lead = findLeadByName(ctx.leads, input) ?? ctx.leads.find(l => lower.includes(l.name.toLowerCase().split(' ')[0]))
    if (lead) {
      if (lower.includes('review') || lower.includes('reseña') || lower.includes('opinion')) {
        const rev = lead.googleReviews != null ? lead.googleReviews.toLocaleString() : 'no disponible'
        return `${lead.name} tiene **${rev}** reviews en Google.`
      }
      if (lower.includes('rating') || lower.includes('estrel')) {
        const r = lead.googleRating != null ? String(lead.googleRating) : 'no disponible'
        return `${lead.name} tiene **${r}** estrellas de rating en Google.`
      }
    }
  }

  if (!isCountQuestion(input)) return null

  const inMiraflores = ctx.byDistrict['Miraflores'] ?? 0
  const cafeterias = ctx.byCategory['cafeteria'] ?? 0
  if ((lower.includes('miraflores') && lower.includes('cafeter')) || (lower.includes('miraflores') && lower.includes('cafeteria')))
    return `En Miraflores, cafeterías: tienes **${ctx.mirafloresCafeterias ?? Math.min(inMiraflores, cafeterias)}** leads. Total: **${ctx.total}**.`
  if (lower.includes('miraflores')) return `En Miraflores tienes **${inMiraflores}** leads. Total: **${ctx.total}**.`
  if (lower.includes('cafetería') || lower.includes('cafeteria')) return `Cafeterías: **${cafeterias}** leads. Total: **${ctx.total}**.`
  return `Tienes **${ctx.total}** leads en total. Con filtros actuales: **${ctx.filtered}**.`
}

export function ChatSidebar() {
  const setChatOpen = useUIStore(s => s.setChatOpen)
  const totalLeads = useLeadsStore(s => s.leads.length)
  const leads = useLeadsStore(s => s.leads)
  const updateLead = useLeadsStore(s => s.updateLead)
  const computedLeads = useLeadsStore(s => s._computedLeads)

  const byCategory = leads.reduce<Record<string, number>>((acc, l) => {
    acc[l.category] = (acc[l.category] || 0) + 1
    return acc
  }, {})
  const byDistrict = leads.reduce<Record<string, number>>((acc, l) => {
    acc[l.district] = (acc[l.district] || 0) + 1
    return acc
  }, {})
  const byStatus = leads.reduce<Record<string, number>>((acc, l) => {
    acc[l.leadStatus] = (acc[l.leadStatus] || 0) + 1
    return acc
  }, {})

  const mirafloresCafeterias = leads.filter(l => l.district === 'Miraflores' && l.category === 'cafeteria').length
  const leadContext = {
    total: totalLeads,
    filtered: computedLeads.length,
    byCategory,
    byDistrict,
    byStatus,
    mirafloresCafeterias,
    names: leads.slice(0, 50).map(l => l.name),
    leads: leads.map(l => ({ id: l.id, name: l.name, googleRating: l.googleRating, googleReviews: l.googleReviews, district: l.district, category: l.category, instagram: l.instagram })),
  }

  const [selectedModel, setSelectedModel] = useState(AI_MODELS[0])
  const [modelOpen, setModelOpen] = useState(false)
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      role: 'assistant',
      content: '¡Hola! Soy tu asistente de Forkast Leads. Pregunta por tus leads (total, por distrito, etc.). ¿En qué te ayudo?',
      createdAt: new Date(),
    },
  ])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const abortRef = useRef<AbortController | null>(null)
  const modelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  useEffect(() => {
    const h = (e: MouseEvent) => {
      if (modelRef.current && !modelRef.current.contains(e.target as Node)) setModelOpen(false)
    }
    document.addEventListener('mousedown', h)
    return () => document.removeEventListener('mousedown', h)
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || isLoading) return

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: input.trim(),
      createdAt: new Date(),
    }

    const allMessages = [...messages, userMessage]
    setMessages(allMessages)
    const question = input.trim()
    setInput('')
    setIsLoading(true)

    const assistantId = (Date.now() + 1).toString()

    const localReply = buildLocalReply(leadContext, question)
    if (localReply !== null) {
      setMessages(prev => [...prev, { id: assistantId, role: 'assistant', content: localReply, createdAt: new Date() }])
      setIsLoading(false)
      return
    }

    try {
      abortRef.current = new AbortController()
      const timeoutId = setTimeout(() => abortRef.current?.abort(), 25000)

      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: abortRef.current.signal,
        body: JSON.stringify({
          messages: allMessages.map(m => ({ role: m.role, content: m.content })),
          model: selectedModel.openRouterId,
          context: leadContext,
        }),
      })

      clearTimeout(timeoutId)

      if (!response.ok) throw new Error(`Error ${response.status}`)

      setMessages(prev => [...prev, { id: assistantId, role: 'assistant', content: '', createdAt: new Date() }])

      const reader = response.body?.getReader()
      if (reader) {
        const decoder = new TextDecoder()
        let content = ''
        while (true) {
          const { done, value } = await reader.read()
          if (done) break
          content += decoder.decode(value, { stream: true })
          setMessages(prev => prev.map(m => m.id === assistantId ? { ...m, content } : m))
        }
        const editMatch = content.match(/\[EDIT_LEAD\]([\s\S]*?)\[\/EDIT_LEAD\]/)
        if (editMatch) {
          try {
            const edit = JSON.parse(editMatch[1].trim())
            const lead = edit.leadId ? leads.find(l => l.id === edit.leadId) : leads.find(l => l.name.toLowerCase().includes((edit.leadName || '').toLowerCase()))
            if (lead && edit.updates && typeof edit.updates === 'object') {
              updateLead(lead.id, edit.updates)
            }
          } catch {}
          content = content.replace(/\[EDIT_LEAD\][\s\S]*?\[\/EDIT_LEAD\]/, '').trim()
        }
        if (!content) {
          setMessages(prev => prev.map(m => m.id === assistantId ? { ...m, content: '(Sin respuesta)' } : m))
        } else {
          setMessages(prev => prev.map(m => m.id === assistantId ? { ...m, content } : m))
        }
      }
    } catch {
      const fallback = `Tienes ${leadContext.total} leads. ¿Qué más necesitas?`
      setMessages(prev => {
        const cleaned = prev.filter(m => m.id !== assistantId)
        return [...cleaned, { id: assistantId, role: 'assistant' as const, content: fallback, createdAt: new Date() }]
      })
    } finally {
      setIsLoading(false)
      abortRef.current = null
    }
  }

  return (
    <div className="flex flex-col h-full bg-white rounded-t-xl overflow-hidden shadow-xl">
      <div className="bg-slate-800 text-white px-4 py-3 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-forkast-500 flex items-center justify-center shrink-0">
            <Bot className="h-5 w-5" />
          </div>
          <div>
            <p className="font-semibold text-sm">Asistente Forkast</p>
            <div className="relative" ref={modelRef}>
              <button
                onClick={() => setModelOpen(!modelOpen)}
                className="text-[11px] text-slate-300 hover:text-white flex items-center gap-1"
              >
                {selectedModel.providerIcon} {selectedModel.name}
                <ChevronDown className="h-3 w-3" />
              </button>
              {modelOpen && (
                <div className="absolute top-full left-0 mt-1 bg-slate-700 rounded-lg shadow-lg py-1 min-w-[160px] z-50">
                  {AI_MODELS.map((m) => (
                    <button
                      key={m.id}
                      onClick={() => { setSelectedModel(m); setModelOpen(false) }}
                      className={cn("w-full text-left px-3 py-1.5 text-xs hover:bg-slate-600", selectedModel.id === m.id && "bg-slate-600")}
                    >
                      {m.providerIcon} {m.name}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
        <Button variant="ghost" size="icon" className="h-8 w-8 text-white hover:bg-white/20 shrink-0" onClick={() => setChatOpen(false)} title="Cerrar">
          <X className="h-5 w-5" />
        </Button>
      </div>

      <ScrollArea className="flex-1 px-4 py-3 min-h-[200px] max-h-[340px]">
        <div className="space-y-3">
          {messages.map((msg) => (
            <div key={msg.id} className={cn("flex gap-2.5", msg.role === 'user' && "flex-row-reverse")}>
              <div className={cn("w-8 h-8 rounded-full flex items-center justify-center shrink-0", msg.role === 'assistant' ? "bg-slate-100 text-slate-700" : "bg-forkast-500 text-white")}>
                {msg.role === 'assistant' ? <Bot className="h-4 w-4" /> : <User className="h-4 w-4" />}
              </div>
              <div className={cn("rounded-2xl px-3 py-2 text-sm max-w-[85%] leading-relaxed whitespace-pre-wrap", msg.role === 'assistant' ? "bg-slate-100 text-slate-800" : "bg-forkast-500 text-white")}>
                {msg.content}
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex gap-2.5">
              <div className="w-8 h-8 rounded-full flex items-center justify-center bg-slate-100"><Bot className="h-4 w-4 text-slate-600" /></div>
              <div className="bg-slate-100 rounded-2xl px-3 py-2"><Loader2 className="h-4 w-4 animate-spin text-slate-500" /></div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </ScrollArea>

      <div className="border-t p-3 shrink-0 bg-white">
        <form onSubmit={handleSubmit} className="flex gap-2">
          <Input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Escribe tu mensaje..." className="flex-1 text-sm border-slate-200" disabled={isLoading} />
          <Button type="submit" size="icon" disabled={!input.trim() || isLoading} className="bg-forkast-500 hover:bg-forkast-600 shrink-0">
            <Send className="h-4 w-4" />
          </Button>
        </form>
      </div>
    </div>
  )
}

export function ChatFloatingButton() {
  const { isChatOpen, setChatOpen } = useUIStore()
  if (isChatOpen) return null
  return (
    <button
      onClick={() => setChatOpen(true)}
      className="fixed bottom-6 right-6 w-14 h-14 rounded-full bg-forkast-500 hover:bg-forkast-600 text-white shadow-lg hover:shadow-xl transition-all flex items-center justify-center z-40"
      title="Abrir chat AI"
    >
      <MessageCircle className="h-7 w-7" />
    </button>
  )
}
