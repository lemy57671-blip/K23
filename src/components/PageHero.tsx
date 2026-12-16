import type { ReactNode } from 'react'
import { StationLabel } from './Buttons'

export function PageHero({ label, title, copy, art, color = 'pale', children }: {
  label: string; title: ReactNode; copy: string; art: ReactNode; color?: 'pale' | 'lime'; children?: ReactNode
}) {
  return <section className={`page-hero page-hero--${color}`}>
    <div className="wrap page-hero-inner"><div><StationLabel>{label}</StationLabel><h1>{title}</h1><p>{copy}</p>{children}</div><div className="page-art" aria-hidden="true">{art}</div></div>
  </section>
}
