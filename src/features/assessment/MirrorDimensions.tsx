import { useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { formatPercent, type Score } from './scoring'

export function MirrorDimensions({ score }: { score: Score }) {
  const [active, setActive] = useState(0)
  const current = score.groups[active]

  return <section className="wrap mirror-dimensions" aria-labelledby="dimension-title" data-mirror-insights>
    <div className="mirror-arcs">
      <svg viewBox="0 0 280 280" aria-hidden="true">
        {score.groups.map((group, index) => {
          const turn = `rotate(${index * 72 - 90} 140 140)`
          const range = group.percent * .173
          const selected = active === index
          return <g key={group.id} className="mirror-arc" data-current={selected} transform={turn}>
            <circle cx="140" cy="140" r="115" pathLength="100" strokeDasharray="17.3 82.7" className="mirror-arc-track" />
            {range > 0 && <circle cx="140" cy="140" r="115" pathLength="100" strokeDasharray={`${range} ${100 - range}`} className="mirror-arc-fill" />}
            <circle cx="140" cy="140" r="115" pathLength="100" strokeDasharray="17.3 82.7" className="mirror-arc-hit"
              onPointerEnter={() => setActive(index)} onClick={() => setActive(index)} />
          </g>
        })}
      </svg>
      <span className="mirror-arc-numeral" aria-hidden="true">{formatPercent(current.percent)}</span>
    </div>
    <div className="mirror-dimension-copy">
      <h2 id="dimension-title" className="mirror-mask"><span data-story-line>Năm góc nhìn.</span></h2>
      <ul className="dimension-list">
        {score.groups.map((group, index) => <li key={group.id}>
          <button type="button" aria-pressed={active === index} aria-controls="mirror-dimension-note"
            onClick={() => setActive(index)}>
            <span className="mirror-dimension-marker" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
            <span>{group.title}</span>
            <strong>{formatPercent(group.percent)}</strong>
            <ArrowUpRight size={16} aria-hidden="true" />
          </button>
        </li>)}
      </ul>
      <p id="mirror-dimension-note" className="mirror-dimension-note" aria-live="polite">{current.description}</p>
      <p className="mirror-data-note">Chỉ số cao hơn cho thấy lựa chọn trong nhóm có xu hướng dựa vào AI rõ hơn.</p>
    </div>
  </section>
}
