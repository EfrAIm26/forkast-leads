import { Instagram } from 'lucide-react'

interface InstagramCellProps {
  handle: string
}

export function InstagramCell({ handle }: InstagramCellProps) {
  if (!handle) return <span className="text-sm text-muted-foreground">—</span>

  return (
    <a
      href={`https://instagram.com/${handle}`}
      target="_blank"
      rel="noopener noreferrer"
      onClick={(e) => e.stopPropagation()}
      className="inline-flex items-center gap-1.5 text-sm text-forkast-500 hover:text-forkast-700 transition-colors group"
    >
      <Instagram className="h-3.5 w-3.5 opacity-60 group-hover:opacity-100" />
      <span className="truncate">@{handle}</span>
    </a>
  )
}
