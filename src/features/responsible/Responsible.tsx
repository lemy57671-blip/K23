import { ArrowUpRight, AudioLines, BookMarked, CheckCircle2, Copyright, Fingerprint, SearchCheck, ShieldCheck, UsersRound, Waypoints } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { useState } from 'react'
import { Link, Route, Routes, useParams } from 'react-router-dom'
import { ActionLink, StationLabel } from '../../components/Buttons'
import { PageHero } from '../../components/PageHero'
import { paths } from '../../data/content'
import { commitments, scenarios, verificationSteps } from '../../data/scenarios'
import { readStored, saveStored } from '../../services/storage'
import { Missing } from '../../pages/Missing'

const icons = [BookMarked, UsersRound, SearchCheck, ShieldCheck, Copyright, Waypoints, AudioLines]
const choices = ['Chính xác', 'Không chính xác', 'Chưa đủ bằng chứng'] as const
const pledgeKey = 'ai-smart.pledges.v1'
const scenarioUrl = (id: string) => `${paths.responsible}/tinh-huong/${id}`

function Verification() {
  const [choice, setChoice] = useState<(typeof choices)[number]>()
  return <section id="bai-kiem-chung" className="banded"><div className="wrap section-space page-intro">
    <div className="eyebrow-heading"><StationLabel>Bài tập kiểm chứng</StationLabel><h2>Kiểm tra điều bạn đọc.</h2>
      <ol className="verify-list mt-4">{verificationSteps.map((step) => <li key={step}>{step}</li>)}</ol></div>
    <div className="statement"><h3 className="text-xl">“Mặt Trăng tự phát ra ánh sáng mà ta nhìn thấy từ Trái Đất.”</h3>
      <p className="mt-2">Đối chiếu nhận định với phần giải thích về ánh sáng của Mặt Trăng.</p>
      <div className="choice-row">{choices.map((item) => <button type="button" key={item} className={`button button--outline ${choice === item ? 'selected' : ''}`} aria-pressed={choice === item} onClick={() => setChoice(item)}>{item}</button>)}</div>
      {choice && <div role="status" className="answer-panel"><strong>{choice === 'Không chính xác' ? 'Bạn đã kiểm chứng đúng.' : 'Nguồn cho thấy nhận định này không chính xác.'}</strong>
        <p>Bề mặt Mặt Trăng phản xạ ánh sáng Mặt Trời. Phần sáng ta thấy thay đổi theo vị trí của Mặt Trăng, Trái Đất và Mặt Trời.</p>
        <a className="text-link" href="https://science.nasa.gov/moon/moon-phases/" target="_blank" rel="noreferrer">NASA · Các pha của Mặt Trăng</a></div>}
    </div>
  </div></section>
}

function Pledge() {
  const [checked, setChecked] = useState<string[]>(() => {
    const raw = readStored(pledgeKey)
    return Array.isArray(raw) ? commitments.filter((item) => raw.includes(item)) : []
  })
  const [stored, setStored] = useState(true)
  const reduced = useReducedMotion()
  return <section className="wrap section-space page-intro">
    <div className="eyebrow-heading"><StationLabel>Cam kết cá nhân</StationLabel><h2>Tôi chọn sử dụng AI có trách nhiệm.</h2></div>
    <div><fieldset><legend className="font-bold">Chọn những điều bạn muốn thực hiện</legend>
      <div className="pledge-grid">{commitments.map((item) => <label className="option" key={item}><input type="checkbox" checked={checked.includes(item)} onChange={(event) => {
        const value = event.target.checked ? [...checked, item] : checked.filter((entry) => entry !== item)
        setChecked(value)
        setStored(saveStored(pledgeKey, value))
      }} />{item}</label>)}</div></fieldset>
      <p role="status" className="flex items-center gap-2">{checked.length === commitments.length && <motion.span initial={reduced ? false : { scale: .6 }} animate={{ scale: 1 }}><CheckCircle2 size={20} className="accent" /></motion.span>}{checked.length === commitments.length ? 'Bạn đã hoàn thành cam kết.' : `${checked.length}/${commitments.length} cam kết.`} {stored ? 'Lưu trên thiết bị này.' : 'Trình duyệt không cho lưu tiến độ.'}</p>
    </div>
  </section>
}

function ResponsibleHome() {
  return <>
    <PageHero label="03 / Lựa chọn" title={<>Mỗi lựa chọn<br />đều có ý nghĩa.</>} copy="Thử đặt mình vào một tình huống quen thuộc và cân nhắc điều có thể xảy ra sau quyết định của bạn." art={<Fingerprint strokeWidth={.65} />} />
    <section className="wrap section-space">
      <div className="eyebrow-heading"><StationLabel>Bảy tình huống</StationLabel><h2>Bạn sẽ làm gì?</h2></div>
      <div className="scenario-list">{scenarios.map((item, index) => {
        const Icon = icons[index]
        return <Link to={scenarioUrl(item.id)} key={item.id}><span className="scenario-symbol"><Icon aria-hidden="true" /></span><div><small>{item.theme}</small><h3>{item.title}</h3></div><p>{item.brief}</p><ArrowUpRight aria-hidden="true" /></Link>
      })}</div>
    </section>
    <Verification /><Pledge />
    <section className="next-strip"><div className="wrap"><h2>Đến lượt bạn cầm lái.</h2><ActionLink to={paths.game} variant="light">Chơi AI DRIVE</ActionLink></div></section>
  </>
}

function Story({ id }: { id: string }) {
  const scenario = scenarios.find((item) => item.id === id)
  const [selected, setSelected] = useState<number>()
  const reduced = useReducedMotion()
  if (!scenario) return <Missing />
  const decision = selected === undefined ? undefined : scenario.choices[selected]
  const nextIndex = scenarios.indexOf(scenario) + 1
  const next = scenarios[nextIndex]
  return <section className="wrap play-space">
    <StationLabel>{scenario.theme}</StationLabel>
    <div className="statement"><h1>{scenario.title}</h1><p className="mt-3 text-lg">{scenario.context}</p></div>
    <fieldset><legend className="mb-3 text-xl font-extrabold">Bạn sẽ làm gì?</legend>
      <div className="survey-options">{scenario.choices.map((item, index) => <label key={item.label} className="option"><input type="radio" name="decision" checked={selected === index} onChange={() => setSelected(index)} />{item.label}</label>)}</div>
    </fieldset>
    {decision && <motion.div className="answer-panel" key={selected} initial={reduced ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} role="status">
      <h2>Điều có thể xảy ra</h2><div className="feedback-list">
        <p><strong>Hệ quả:</strong> {decision.consequence}</p><p><strong>Rủi ro:</strong> {decision.risk}</p><p><strong>Cách xử lý:</strong> {decision.response}</p><p><strong>Bài học:</strong> {scenario.takeaway}</p>
      </div>
    </motion.div>}
    <div className="action-row"><ActionLink to={paths.responsible} variant="outline">Tất cả tình huống</ActionLink>{decision && next && <ActionLink to={scenarioUrl(next.id)}>Tình huống tiếp theo</ActionLink>}</div>
  </section>
}

function StoryRoute() {
  const { id = '' } = useParams()
  return <Story key={id} id={id} />
}

export default function Responsible() {
  return <Routes><Route index element={<ResponsibleHome />} /><Route path="tinh-huong/:id" element={<StoryRoute />} /><Route path="*" element={<Missing />} /></Routes>
}
