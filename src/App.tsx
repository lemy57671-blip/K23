import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { paths } from './data/content'
import { Layout } from './components/Layout'
import Home from './pages/Home'
import { Missing } from './pages/Missing'

const Explore = lazy(() => import('./pages/Explore'))
const Drive = lazy(() => import('./features/ai-drive/DriveExperience'))
const Responsible = lazy(() => import('./features/responsible/Responsible'))
const Assessment = lazy(() => import('./features/assessment/Assessment'))

export default function App() {
  return <Layout><Suspense fallback={<p className="wrap route-loading" role="status">Đang tải nội dung…</p>}>
    <Routes>
      <Route path={paths.home} element={<Home />} />
      <Route path={paths.explore} element={<Explore />} />
      <Route path={paths.game} element={<Drive />} />
      <Route path="/ai-hay-con-nguoi/*" element={<Navigate to={paths.game} replace />} />
      <Route path={paths.responsible + '/*'} element={<Responsible />} />
      <Route path={paths.assessment + '/*'} element={<Assessment />} />
      <Route path="/khao-sat/*" element={<Navigate to={paths.assessment} replace />} />
      <Route path="*" element={<Missing />} />
    </Routes>
  </Suspense></Layout>
}

