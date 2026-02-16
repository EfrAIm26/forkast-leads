import { ReactNode } from 'react'
import { Header } from './header'
import { ChatSidebar, ChatFloatingButton } from '@/components/ai/chat-sidebar'
import { useUIStore } from '@/stores/ui-store'
import { LeadDetailPanel } from '@/components/leads/lead-detail-panel'

interface AppLayoutProps {
  children: ReactNode
}

export function AppLayout({ children }: AppLayoutProps) {
  const { isChatOpen } = useUIStore()

  return (
    <div className="h-screen flex flex-col overflow-hidden">
      <Header />
      <div className="flex-1 flex overflow-hidden">
        <main className="flex-1 overflow-hidden">
          {children}
        </main>
        <LeadDetailPanel />
      </div>

      {/* Botón flotante para abrir chat (solo cuando está cerrado) */}
      <ChatFloatingButton />

      {/* Chat flotante estilo Eva (abre como overlay bottom-right) */}
      {isChatOpen && (
        <div className="fixed bottom-6 right-6 w-[380px] h-[480px] z-50 flex flex-col">
          <ChatSidebar />
        </div>
      )}
    </div>
  )
}
