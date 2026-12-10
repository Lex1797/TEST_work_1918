import type { LucideIcon } from 'lucide-react'

interface PanelHeaderProps {
  titleId: string
  eyebrow: string
  title: string
  description: string
  icon: LucideIcon
}

export function PanelHeader({ titleId, eyebrow, title, description, icon: Icon }: PanelHeaderProps) {
  return (
    <header className="panel-header">
      <div className="panel-heading-row">
        <Icon aria-hidden="true" size={19} strokeWidth={1.8} />
        <span className="panel-eyebrow">{eyebrow}</span>
      </div>
      <h2 id={titleId}>{title}</h2>
      <p>{description}</p>
    </header>
  )
}
