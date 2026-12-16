import { ArrowUpRight, Boxes, CircleDot, Database, Focus, Search, Workflow } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { useMemo, useState } from 'react'
import { ActionLink, StationLabel } from '../components/Buttons'
import { Modal } from '../components/Modal'
import { PageHero } from '../components/PageHero'
import { applications, paths, steps, tools } from '../data/content'

const icons = [Database, Workflow, Boxes, Focus, CircleDot]
const categories = ['Tất cả', ...new Set(tools.map((tool) => tool.category))]
type Tool = (typeof tools)[number]

function Flow() {
  const [step, setStep] = useState(0)
  const reduced = useReducedMotion()
  const Icon = icons[step]
  return <section id="ai-hoc" className="banded"><div className="wrap section-space">
    <div className="eyebrow-heading"><StationLabel>Từ ví dụ đến dự đoán</StationLabel><h2>AI học như thế nào?</h2></div>
    <div className="pills" role="group" aria-label="Các bước huấn luyện và sử dụng mô hình">
      {steps.map((item, index) => <button className="pill" type="button" aria-pressed={step === index} key={item.title} onClick={() => setStep(index)}>{index + 1}. {item.title}</button>)}
    </div>
    <motion.div className="flow-stage" key={step} initial={reduced ? false : { opacity: 0, x: 7 }} animate={{ opacity: 1, x: 0 }} aria-live="polite">
      <Icon aria-hidden="true" strokeWidth={1.15} /><div><h3>{steps[step].title}</h3><p>{steps[step].copy}</p></div>
    </motion.div>
  </div></section>
}

function ToolLibrary() {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('Tất cả')
  const [openTool, setOpenTool] = useState<Tool>()
  const visible = useMemo(() => tools.filter((item) =>
    (category === 'Tất cả' || item.category === category) &&
    item.name.toLocaleLowerCase('vi').includes(search.trim().toLocaleLowerCase('vi'))
  ), [category, search])

  return <section className="wrap section-space" aria-labelledby="tools-heading">
    <div className="eyebrow-heading"><StationLabel>Thư viện công cụ</StationLabel><h2 id="tools-heading">Chọn công cụ vừa việc.</h2></div>
    <label className="search-label">Tìm công cụ <span className="search-box"><Search size={20} aria-hidden="true" /><input type="search" value={search} placeholder="Ví dụ: NotebookLM" onChange={(event) => setSearch(event.target.value)} /></span></label>
    <div className="pills mt-4" role="group" aria-label="Lọc theo mục đích">{categories.map((name) => <button type="button" key={name} className="pill" aria-pressed={category === name} onClick={() => setCategory(name)}>{name}</button>)}</div>
    <p className="mt-4" role="status">{visible.length ? `${visible.length} công cụ` : 'Không tìm thấy công cụ phù hợp.'}</p>
    {!!visible.length && <ul className="tool-list">{visible.map((item) => <li key={item.name}>
      <button type="button" aria-haspopup="dialog" onClick={() => setOpenTool(item)}><strong>{item.name}</strong><span>{item.category}</span><ArrowUpRight aria-hidden="true" /></button>
    </li>)}</ul>}
    {openTool && <Modal title={openTool.name} onClose={() => setOpenTool(undefined)}>
      <p><strong>Hữu ích khi:</strong> {openTool.benefit}</p><p className="mt-3"><strong>Lưu ý:</strong> {openTool.limit}</p>
      <a className="text-link inline-block mt-5" href={openTool.url} target="_blank" rel="noreferrer">Mở trang chính thức của {openTool.name} ↗</a>
    </Modal>}
  </section>
}

export default function Explore() {
  return <>
    <PageHero label="01 / Khám phá" title={<>AI không xa lạ<br />như bạn nghĩ.</>} copy="Bắt đầu với một câu hỏi nhỏ. Bạn đã gặp AI ở đâu hôm nay?" art={<Workflow strokeWidth={.65} />} />
    <section id="ai-la-gi" className="wrap section-space page-intro"><h2>AI là gì?</h2><p>Trí tuệ nhân tạo là các hệ thống máy tính có thể thực hiện một số nhiệm vụ như nhận dạng hình ảnh, dự đoán hoặc tạo văn bản. Khả năng của chúng phụ thuộc vào dữ liệu, cách xây dựng và cách bạn sử dụng.</p></section>
    <Flow />
    <section id="ung-dung-ai" className="wrap section-space explore-apps">
      <img src={`${import.meta.env.BASE_URL}images/study.webp`} alt="Nhóm sinh viên học và trò chuyện ngoài trời" loading="lazy" width="540" height="470" />
      <div><h2>Thử trong đời sống.</h2><div className="detail-list">{applications.map(([title, copy]) => <details className="disclosure" key={title}><summary>{title}</summary><p>{copy}</p></details>)}</div></div>
    </section>
    <div className="banded"><ToolLibrary /></div>
    <section id="gioi-han-ai" className="wrap section-space">
      <div className="eyebrow-heading"><StationLabel>Hai mặt của công cụ</StationLabel><h2>Thử, rồi kiểm chứng.</h2></div>
      <div className="compare"><article><h3>AI hỗ trợ bạn.</h3><p>Gợi ý, tóm tắt và giúp bạn nhìn một vấn đề từ nhiều góc độ.</p></article><article><h3>AI có giới hạn.</h3><p>Câu trả lời trôi chảy vẫn có thể sai, chứa thiên kiến hoặc làm lộ thông tin nếu bạn chia sẻ dữ liệu riêng.</p><details className="disclosure"><summary>Giữ quyền quyết định</summary><p>Đối chiếu nguồn độc lập, tự thử trước khi hỏi và chỉ chia sẻ dữ liệu khi được phép.</p></details></article></div>
    </section>
    <section className="next-strip"><div className="wrap"><h2>Đến lượt bạn lựa chọn.</h2><ActionLink to={paths.responsible} variant="light">AI có trách nhiệm</ActionLink></div></section>
  </>
}
