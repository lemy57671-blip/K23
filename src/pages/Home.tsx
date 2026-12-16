import { ArrowDown, ArrowUpRight, Asterisk, Boxes, Fingerprint, Gauge, Scale } from 'lucide-react'
import { useReducedMotion } from 'motion/react'
import { lazy, Suspense, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ActionLink, StationLabel } from '../components/Buttons'
import { Gallery } from '../components/Gallery'
import { ThinkingObject } from '../components/three/ThinkingObject'
import { paths, stations } from '../data/content'
import { QUESTIONS_PER_RUN } from '../features/ai-drive/config'
import { assessmentQuestionCount } from '../features/assessment/questions'

const HomeEffects = lazy(() => import('../components/motion/HomeEffects'))
const art = [Scale, Boxes, Fingerprint, Gauge]
const manifesto = ['Hiểu công nghệ.', 'Kiểm chứng thông tin.', 'Giữ tư duy độc lập.', 'Sử dụng AI có trách nhiệm.']

export default function Home() {
  const scope = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  const [started] = useState(() => performance.now())
  const magnetic = useRef<HTMLSpanElement>(null)

  return <div ref={scope}>
    {!reduced && <Suspense fallback={null}><HomeEffects scope={scope} magnetic={magnetic} started={started} /></Suspense>}
    <section className="hero wrap hero--assessment">
      <div className="hero-content">
        <div className="hero-support"><StationLabel>Sân chơi tư duy</StationLabel></div>
        <h1 className="hero-title"><span className="hero-mask"><span className="hero-line">Bạn làm chủ AI</span></span><span className="hero-mask"><span className="hero-line accent">hay AI làm chủ bạn?</span></span></h1>
        <p className="hero-support hero-copy">Khám phá thói quen sử dụng AI của bạn và tìm ra cách sử dụng công nghệ hiệu quả hơn.</p>
        <p className="hero-support hero-assessment-meta">{assessmentQuestionCount} tình huống · Khoảng 2–3 phút</p>
        <div className="hero-support hero-actions">
          <span ref={magnetic} className="magnetic-shell"><ActionLink to={paths.assessment}>Bắt đầu đánh giá</ActionLink></span>
          <a href="#bon-tram" className="button button--outline">Khám phá AI Smart <ArrowDown size={17} aria-hidden="true" /></a>
        </div>
      </div>
      <ThinkingObject />
      <div className="hero-bottom">
        <a href="#ai-quanh-ban"><span><ArrowDown size={17} /></span> Cuộn để khám phá</a>
        <span className="hero-bottom-note">AI là công cụ hỗ trợ tư duy, không phải công cụ thay thế tư duy.</span>
      </div>
    </section>
    <section id="ai-quanh-ban" className="uses-band">
      <div className="wrap section-space">
        <div className="section-head scroll-reveal"><div><StationLabel>AI trong đời sống</StationLabel><h2>AI gần hơn<br />bạn nghĩ.</h2></div><p>Từ bài tập nhóm đến những ý tưởng bất chợt, AI có mặt ở nhiều nơi bạn ít để ý.</p></div>
        <Gallery />
      </div>
    </section>
    <section id="bon-tram" className="wrap section-space stations">
      <div className="section-head scroll-reveal"><div><StationLabel>Bốn trạm trải nghiệm</StationLabel><h2>Bạn muốn khám phá<br />điều gì?</h2></div></div>
      <div className="station-grid">
        {stations.map((station, index) => {
          const Icon = art[index]
          return <Link to={station.path} key={station.path} className={`station-card station-card--${station.style} scroll-reveal`}>
            <span className="station-index">{station.number} / {station.verb}</span>
            <Icon className="station-art" strokeWidth={.7} aria-hidden="true" />
            <div className="station-info"><h3>{station.title}</h3><p>{station.detail}</p></div>
            <span className="station-arrow"><ArrowUpRight aria-hidden="true" /></span>
          </Link>
        })}
      </div>
    </section>
    <section id="gioi-thieu-ai-drive" className="drive-home">
      <div className="wrap drive-home-grid">
        <div className="drive-home-copy scroll-reveal">
          <h2>AI DRIVE<span>.</span></h2>
          <p><strong>AI là động cơ.<br />Bạn là người cầm lái.</strong></p>
          <p>{QUESTIONS_PER_RUN} ngã rẽ để kiểm tra kiến thức sử dụng AI.</p>
          <ActionLink to={paths.game}>Cầm lái ngay</ActionLink>
        </div>
        <div className="drive-home-bay">
          <img src={`${import.meta.env.BASE_URL}images/ai-drive.webp`} width="1050" height="800" loading="lazy" alt="Xe đồ chơi xanh cobalt trên một đoạn đường lơ lửng" />
        </div>
      </div>
    </section>
    <section className="wrap section-space manifesto"><StationLabel>Tuyên ngôn AI SMART</StationLabel>
      {manifesto.map((line, index) => <p key={line} className="scroll-reveal"><small>0{index + 1}</small>{line}</p>)}
    </section>
    <section className="final-band"><div className="wrap section-space final-inner">
      <Asterisk className="final-art" strokeWidth={.6} aria-hidden="true" />
      <h2>Tương lai nằm trong<br />cách bạn sử dụng AI.</h2><ActionLink to={paths.explore} variant="light">Bắt đầu hành trình</ActionLink>
    </div></section>
  </div>
}
