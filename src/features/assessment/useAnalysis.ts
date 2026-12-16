import { useEffect, useRef, useState } from 'react'
import type { Analysis, AnalysisRequest } from './analysisSchema'
import { pickBehaviorCues } from './behaviorTopics'
import type { Score } from './scoring'

type Status = 'configuration' | 'busy' | 'provider' | 'response' | 'timeout' | 'network' | 'request'
type Failure = { kind: Status; retryAt?: number }
export type AnalysisState = { status: 'idle' | 'loading' } | { status: 'fallback'; failure: Failure } | { status: 'success'; data: Analysis }

function retryTime(header: string | null, fallbackSeconds?: number) {
  if (!header && fallbackSeconds === undefined) return undefined
  const now = Date.now()
  const deadline = header && !/^\d+$/.test(header) ? Date.parse(header) : now + Number(header ?? fallbackSeconds) * 1000
  return deadline > now && Number.isFinite(deadline) ? deadline : undefined
}

async function failedResponse(response: Response): Promise<Failure> {
  const payload: unknown = await response.json().catch(() => null)
  const code = payload && typeof payload === 'object' && 'error' in payload ? payload.error : undefined
  if (code === 'configuration' || code === 'credentials' || code === 'model') return { kind: 'configuration' }
  if (code === 'network') return { kind: 'network' }
  if (response.status === 429) return { kind: 'busy', retryAt: retryTime(response.headers.get('Retry-After'), 30) }
  if (response.status === 504) return { kind: 'timeout' }
  if (code === 'schema' || code === 'json' || code === 'empty' || code === 'incomplete' || code === 'blocked') return { kind: 'response' }
  if (response.status >= 400 && response.status < 500) return { kind: 'request' }
  return { kind: 'provider', retryAt: retryTime(response.headers.get('Retry-After')) }
}

export function useAnalysis(score: Score) {
  const [state, setState] = useState<AnalysisState>({ status: 'idle' })
  const [waitingToRetry, setWaitingToRetry] = useState(false)
  const request = useRef<AbortController | null>(null)
  const retryAt = state.status === 'fallback' ? state.failure.retryAt : undefined
  useEffect(() => () => request.current?.abort(), [])
  useEffect(() => {
    if (!retryAt) return
    const timer = window.setTimeout(() => setWaitingToRetry(false), Math.max(0, retryAt - Date.now()))
    return () => window.clearTimeout(timer)
  }, [retryAt])

  async function analyze() {
    if (request.current || (state.status === 'fallback' && (state.failure.kind === 'configuration' || state.failure.kind === 'request' || (retryAt ?? 0) > Date.now()))) return
    const controller = new AbortController()
    const timeout = AbortSignal.timeout(40_000)
    request.current = controller
    setState({ status: 'loading' })
    const [independence, work, , verification, control] = score.groups
    const payload: AnalysisRequest = {
      consent: true, language: 'vi',
      groups: { independence: independence.points, work: work.points, verification: verification.points, control: control.points },
      priorities: pickBehaviorCues(score),
    }
    const active = () => request.current === controller && !controller.signal.aborted
    const showFailure = (failure: Failure) => {
      if (!active()) return
      setWaitingToRetry((failure.retryAt ?? 0) > Date.now())
      setState({ status: 'fallback', failure })
    }
    try {
      const [response, { analysisResponse }] = await Promise.all([
        fetch('/api/assessment/analyze', {
          method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload), cache: 'no-store',
          signal: AbortSignal.any([controller.signal, timeout]),
        }),
        import('./analysisSchema'),
      ])
      if (!response.ok) { showFailure(await failedResponse(response)); return }
      const result = analysisResponse.safeParse(await response.json())
      if (result.success && active()) setState({ status: 'success', data: result.data })
      else showFailure({ kind: 'response' })
    } catch (error) {
      showFailure({ kind: timeout.aborted ? 'timeout' : error instanceof SyntaxError ? 'response' : 'network' })
    } finally {
      if (request.current === controller) request.current = null
    }
  }

  function cancel() {
    request.current?.abort()
    request.current = null
    setWaitingToRetry(false)
    setState({ status: 'idle' })
  }

  return { state, analyze, cancel, waitingToRetry }
}
