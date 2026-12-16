import { ArrowDown, ArrowUpRight } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

export function ActionLink({ to, children, variant = 'primary', direction = 'up', className = '' }: {
  to: string; children: ReactNode; variant?: 'primary' | 'outline' | 'light'; direction?: 'up' | 'down'; className?: string
}) {
  return <Link className={`button button--${variant} ${className}`} to={to}>
    {children}{direction === 'up' ? <ArrowUpRight size={17} aria-hidden="true" /> : <ArrowDown size={17} aria-hidden="true" />}
  </Link>
}

export function StationLabel({ children }: { children: ReactNode }) {
  return <p className="station-label"><span aria-hidden="true" />{children}</p>
}
