import { randomUUID } from 'node:crypto'
import express from 'express'
import { analysisRequest, analysisResponse, type AnalysisRequest, type Analysis } from '../src/features/assessment/analysisSchema.ts'
import { AnalysisFault, providerFault } from './analysisFault.ts'

type Analyzer = (payload: AnalysisRequest, signal: AbortSignal) => Promise<Analysis>
const windowMs = 60_000

function failure(res: express.Response, fault: AnalysisFault) {
  const requestId = res.get('X-Request-Id')
  const { upstreamStatus, reason, retryAfter } = fault.details
  const delay = retryAfter ?? (fault.code === 'quota' ? 30 : undefined)
  if (delay !== undefined) res.set('Retry-After', String(delay))
  console.warn(JSON.stringify({ event: 'assessment.failure', requestId, code: fault.code, status: fault.status, upstreamStatus, reason }))
  res.status(fault.status).json({ error: fault.code, requestId })
}

function invalid(res: express.Response, status: number, error: string) {
  const requestId = res.get('X-Request-Id')
  console.warn(JSON.stringify({ event: 'assessment.request_rejected', requestId, code: error, status }))
  res.status(status).json({ error, requestId })
}

export function createApp({ analyze, staticRoot, timeoutMs = 35_000 }: { analyze?: Analyzer; staticRoot?: string; timeoutMs?: number } = {}) {
  const app = express()
  app.disable('x-powered-by')
  const clients = new Map<string, number>()
  const busy = new Set<string>()
  let total = 0
  let reset = Date.now() + windowMs

  app.use('/api', (_req, res, next) => {
    res.set({ 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'X-Request-Id': randomUUID() })
    next()
  })
  app.post('/api/assessment/analyze', (req, res, next) => {
    const site = req.get('sec-fetch-site')
    if (site && site !== 'same-origin' && site !== 'none') {
      invalid(res, 403, 'origin')
      return
    }
    if (!req.is('application/json')) {
      invalid(res, 415, 'content_type')
      return
    }
    next()
  }, express.json({ limit: '900b', inflate: false }), async (req, res) => {
    const input = analysisRequest.safeParse(req.body)
    if (!input.success) {
      invalid(res, 400, 'invalid_request')
      return
    }
    if (!analyze) {
      failure(res, new AnalysisFault('configuration'))
      return
    }

    const now = Date.now()
    if (now >= reset) {
      reset = now + windowMs
      clients.clear()
      total = 0
    }
    const ip = req.ip ?? 'unknown'
    const count = clients.get(ip) ?? 0
    if (busy.has(ip) || count >= 6 || total >= 60) {
      failure(res, new AnalysisFault('busy', { retryAfter: busy.has(ip) ? 2 : Math.max(1, Math.ceil((reset - now) / 1000)) }))
      return
    }

    clients.set(ip, count + 1)
    total++
    busy.add(ip)
    const client = new AbortController()
    const signal = AbortSignal.any([client.signal, AbortSignal.timeout(timeoutMs)])
    const disconnect = () => client.abort()
    const onAbort = () => {
      if (!client.signal.aborted && !res.destroyed && !res.headersSent) {
        failure(res, new AnalysisFault('timeout'))
      }
    }
    res.once('close', disconnect)
    signal.addEventListener('abort', onAbort, { once: true })
    try {
      const output = await analyze(input.data, signal)
      if (signal.aborted || res.destroyed) return
      const response = analysisResponse.safeParse(output)
      if (response.success) {
        console.info(JSON.stringify({ event: 'assessment.success', requestId: res.get('X-Request-Id'), status: 200, elapsedMs: Date.now() - now }))
        res.json(response.data)
      } else failure(res, new AnalysisFault('schema'))
    } catch (error) {
      if (!signal.aborted && !res.destroyed) {
        failure(res, error instanceof AnalysisFault ? error : providerFault(error))
      }
    } finally {
      signal.removeEventListener('abort', onAbort)
      res.off('close', disconnect)
      busy.delete(ip)
    }
  })

  app.use('/api', (_req, res) => { invalid(res, 404, 'not_found') })
  if (staticRoot) {
    app.use(express.static(staticRoot))
    app.get('/{*path}', (_req, res) => { res.sendFile('index.html', { root: staticRoot }) })
  }
  const handleError: express.ErrorRequestHandler = (error, _req, res, next) => {
    if (res.headersSent) { next(error); return }
    if (error.status === 400 || error.status === 413 || error.status === 415) invalid(res, error.status, 'invalid_request')
    else failure(res, new AnalysisFault('internal'))
  }
  app.use(handleError)
  return app
}
