import { ActionLink } from '../components/Buttons'
import { paths } from '../data/content'

export function Missing() {
  return <section className="wrap empty-state">
    <p className="huge-type" aria-hidden="true">404</p>
    <h1>Lạc khỏi sân chơi?</h1>
    <p>Trang này đã di chuyển hoặc đường dẫn chưa đúng.</p>
    <ActionLink to={paths.home}>Về trang chủ</ActionLink>
  </section>
}
