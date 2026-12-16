import { ArrowUp, ArrowUpRight, Menu, X } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, NavLink, useLocation, useNavigationType } from 'react-router-dom'
import { paths, stations } from '../data/content'
import { ActionLink } from './Buttons'

const links = [
  ['Trang chủ', paths.home], ['Đánh giá bản thân', paths.assessment], ['Khám phá AI', paths.explore],
  ['AI có trách nhiệm', paths.responsible], ['AI DRIVE', paths.game],
] as const

function Wordmark() {
  return <Link to="/" className="wordmark" aria-label="AI SMART — Trang chủ"><img src={`${import.meta.env.BASE_URL}mark.svg`} width="35" height="35" alt="" /><span>AI<span className="wordmark-gap">SMART</span><span className="brand-dot">.</span></span></Link>
}

export function Layout({ children }: { children: ReactNode }) {
  const { pathname, hash } = useLocation()
  const mirror = pathname === paths.assessment || pathname.startsWith(paths.assessment + '/')
  const routeKey = mirror ? paths.assessment : pathname
  const navigation = useNavigationType()
  const reduced = useReducedMotion()
  const [openedAt, setOpenedAt] = useState<string | null>(null)
  const menu = openedAt === pathname
  const menuButton = useRef<HTMLButtonElement>(null)
  const main = useRef<HTMLElement>(null)
  const initial = useRef(pathname)
  const previousKey = useRef(routeKey)
  const hasNavigated = useRef(false)
  useEffect(() => {
    const name = links.find(([, path]) => path !== '/' && (pathname === path || pathname.startsWith(path + '/')))?.[0]
    document.title = name ? `${name} — AI SMART` : pathname === '/' ? 'AI SMART — Sân chơi tư duy' : 'Không tìm thấy trang — AI SMART'
    let observer: MutationObserver | undefined
    let anchorFrame = 0
    const insideMirror = mirror && previousKey.current === routeKey && initial.current !== pathname
    previousKey.current = routeKey
    if (hash) {
      const findAnchor = () => {
        const target = document.getElementById(hash.slice(1))
        if (!target) return false
        anchorFrame = requestAnimationFrame(() => target.scrollIntoView())
        observer?.disconnect()
        return true
      }
      if (!findAnchor() && main.current) {
        observer = new MutationObserver(findAnchor)
        observer.observe(main.current, { childList: true, subtree: true })
      }
    } else if (navigation !== 'POP' && !insideMirror) {
      window.scrollTo({ top: 0, behavior: 'instant' })
    }
    if (!insideMirror && (initial.current !== pathname || hasNavigated.current)) {
      hasNavigated.current = true
      main.current?.focus({ preventScroll: true })
    }
    return () => { observer?.disconnect(); cancelAnimationFrame(anchorFrame) }
  }, [pathname, hash, navigation, mirror, routeKey])
  useEffect(() => {
    if (!menu) return
    function escape(event: KeyboardEvent) {
      if (event.key === 'Escape') { setOpenedAt(null); menuButton.current?.focus() }
    }
    document.addEventListener('keydown', escape)
    return () => document.removeEventListener('keydown', escape)
  }, [menu])

  return <>
    <a className="skip-link" href="#main">Bỏ qua điều hướng</a>
    <header className="site-header">
      <div className="wrap header-inner">
        <Wordmark />
        <nav className="desktop-nav" aria-label="Điều hướng chính">{links.map(([name, path]) =>
          <NavLink key={path} to={path} end={path === '/'}>{name}</NavLink>
        )}</nav>
        <ActionLink to={paths.assessment} variant="outline" className="header-cta">Bắt đầu đánh giá</ActionLink>
        <button className="icon-button menu-toggle" ref={menuButton} type="button" aria-controls="mobile-nav" aria-expanded={menu} aria-label={menu ? 'Đóng menu' : 'Mở menu'} onClick={() => setOpenedAt(menu ? null : pathname)}>{menu ? <X /> : <Menu />}</button>
      </div>
      <nav className="mobile-nav" id="mobile-nav" aria-label="Điều hướng di động" hidden={!menu}>
        {links.map(([name, path], index) => <NavLink onClick={() => setOpenedAt(null)} key={path} to={path} end={path === '/'}><small>0{index + 1}</small>{name}<ArrowUpRight aria-hidden="true" /></NavLink>)}
      </nav>
    </header>
    <main ref={main} id="main" tabIndex={-1}>
      <motion.div key={routeKey} initial={reduced || mirror || pathname === '/' ? false : { opacity: 0, y: 9 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduced ? 0 : .26 }}>
        {children}
      </motion.div>
    </main>
    <footer className="site-footer">
      <div className="wrap footer-grid">
        <div><Wordmark /><p>Sân chơi tư duy về AI dành cho người trẻ.</p><small>Dự án môn Kỹ năng giao tiếp và làm việc nhóm.</small></div>
        <nav aria-label="Điều hướng cuối trang">{stations.map((item) => <Link to={item.path} key={item.path}>{item.title}</Link>)}</nav>
        <button className="icon-button footer-top" type="button" aria-label="Về đầu trang" onClick={() => window.scrollTo({ top: 0, behavior: reduced ? 'instant' : 'smooth' })}><ArrowUp /></button>
      </div>
    </footer>
  </>
}
