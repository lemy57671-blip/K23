import { ArrowLeft, ArrowRight } from 'lucide-react'
import { useRef } from 'react'
import { useReducedMotion } from 'motion/react'
import { uses } from '../data/content'

export function Gallery() {
  const list = useRef<HTMLUListElement>(null)
  const reduce = useReducedMotion()
  function slide(direction: number) {
    const track = list.current
    if (!track) return
    const item = track.firstElementChild?.getBoundingClientRect().width ?? 360
    track.scrollBy({ left: direction * (item + 18), behavior: reduce ? 'instant' : 'smooth' })
  }

  return <>
    <div className="gallery-controls">
      <button type="button" className="icon-button" aria-label="Ảnh trước" onClick={() => slide(-1)}><ArrowLeft /></button>
      <button type="button" className="icon-button" aria-label="Ảnh tiếp theo" onClick={() => slide(1)}><ArrowRight /></button>
    </div>
    <ul className="gallery-track" ref={list} aria-label="Ứng dụng AI hằng ngày" tabIndex={0}>
      {uses.map((item) => <li key={item.title}><figure>
        <div className="gallery-image"><img src={`${import.meta.env.BASE_URL}${item.image.slice(1)}`} alt={item.alt} loading="lazy" width="540" height="370" /></div>
        <figcaption><h3>{item.title}</h3><p>{item.caption}</p></figcaption>
      </figure></li>)}
    </ul>
  </>
}
