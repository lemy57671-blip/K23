import { X } from 'lucide-react'
import { useEffect, useId, useRef, type ReactNode } from 'react'

export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const element = useRef<HTMLDialogElement>(null)
  const trigger = useRef<HTMLElement | null>(null)
  const titleId = useId()
  useEffect(() => {
    const dialog = element.current
    trigger.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    dialog?.showModal()
    return () => { dialog?.close() }
  }, [])
  function dismiss() {
    element.current?.close()
    trigger.current?.focus({ preventScroll: true })
    onClose()
  }
  return <dialog ref={element} aria-labelledby={titleId} className="modal" onCancel={(event) => { event.preventDefault(); dismiss() }} onClick={(event) => { if (event.target === event.currentTarget) dismiss() }}>
    <div className="modal-content">
      <button className="icon-button modal-close" type="button" onClick={dismiss} aria-label="Đóng"><X /></button>
      <h2 id={titleId}>{title}</h2>
      {children}
    </div>
  </dialog>
}
