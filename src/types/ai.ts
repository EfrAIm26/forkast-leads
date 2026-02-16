export interface AIModel {
  id: string
  name: string
  provider: string
  providerIcon: string
  openRouterId: string
}

export const AI_MODELS: AIModel[] = [
  { id: 'gemini-3-flash', name: 'Gemini 3 Flash', provider: 'Google', providerIcon: '🔵', openRouterId: 'google/gemini-3-flash-preview' },
  { id: 'sonnet-4.5', name: 'Claude Sonnet 4.5', provider: 'Anthropic', providerIcon: '🟠', openRouterId: 'anthropic/claude-sonnet-4.5' },
  { id: 'grok-4.1-fast', name: 'Grok 4.1 Fast', provider: 'xAI', providerIcon: '⚡', openRouterId: 'x-ai/grok-4.1-fast' },
]

export const DEFAULT_MODEL = AI_MODELS[0]

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant' | 'system'
  content: string
  createdAt: Date
  model?: string
}
