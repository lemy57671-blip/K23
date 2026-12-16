const responses = {
  configuration: 503, busy: 429, quota: 429, credentials: 503, model: 503,
  provider_request: 502, provider_server: 502, provider_unavailable: 503, network: 502,
  timeout: 504, empty: 502, blocked: 502, incomplete: 502, json: 502, schema: 502, internal: 500,
} as const

export class AnalysisFault extends Error {
  readonly code: keyof typeof responses
  readonly details: { upstreamStatus?: number; retryAfter?: number; reason?: string }

  constructor(
    code: keyof typeof responses,
    details: AnalysisFault['details'] = {},
  ) {
    super(code)
    this.code = code
    this.details = details
  }

  get status() { return responses[this.code] }
}

export function providerFault(error: unknown): AnalysisFault {
  if (error instanceof SyntaxError) return new AnalysisFault('json')
  if (error instanceof TypeError) {
    const cause = error.cause
    const code = cause && typeof cause === 'object' && 'code' in cause ? cause.code : undefined
    const transportCodes = ['EACCES', 'EPERM', 'ENOTFOUND', 'EAI_AGAIN', 'ECONNREFUSED', 'ECONNRESET', 'ETIMEDOUT', 'UND_ERR_CONNECT_TIMEOUT',
      'UND_ERR_SOCKET', 'UNABLE_TO_VERIFY_LEAF_SIGNATURE', 'SELF_SIGNED_CERT_IN_CHAIN', 'CERT_HAS_EXPIRED']
    return new AnalysisFault('network', { reason: typeof code === 'string' && transportCodes.includes(code) ? code : undefined })
  }
  if (error instanceof Error && (error.name === 'TimeoutError' || error.name === 'AbortError')) return new AnalysisFault('timeout')
  if (!error || typeof error !== 'object' || !('status' in error) || typeof error.status !== 'number') return new AnalysisFault('internal')
  const upstreamStatus = error.status
  const details = { upstreamStatus }
  let metadata: { reason?: string; retryDelay?: string }[] = []
  // The SDK embeds the upstream error body in its message. Read only recognized metadata.
  if (error instanceof Error) {
    try {
      const upstream = JSON.parse(error.message)?.error?.details
      if (Array.isArray(upstream)) metadata = upstream.filter((item) => item && typeof item === 'object')
    } catch { /* Upstream may omit a JSON error body. */ }
  }
  const authReasons = ['API_KEY_INVALID', 'API_KEY_EXPIRED', 'API_KEY_SERVICE_BLOCKED', 'API_KEY_HTTP_REFERRER_BLOCKED', 'API_KEY_IP_ADDRESS_BLOCKED', 'SERVICE_DISABLED']
  const authReason = metadata.find(({ reason }) => reason && authReasons.includes(reason))?.reason
  if (upstreamStatus === 401 || upstreamStatus === 403 || authReason) return new AnalysisFault('credentials', { ...details, reason: authReason })
  if (upstreamStatus === 404) return new AnalysisFault('model', details)
  if (upstreamStatus === 429 || upstreamStatus === 503) {
    const delay = metadata.find(({ retryDelay }) => typeof retryDelay === 'string' && /^\d+(?:\.\d+)?s$/.test(retryDelay))?.retryDelay
    return new AnalysisFault(upstreamStatus === 429 ? 'quota' : 'provider_unavailable', {
      ...details, retryAfter: delay && Number.isFinite(Number.parseFloat(delay)) ? Math.max(1, Math.ceil(Number.parseFloat(delay))) : undefined,
    })
  }
  if (upstreamStatus === 408 || upstreamStatus === 504) return new AnalysisFault('timeout', details)
  return new AnalysisFault(upstreamStatus >= 500 ? 'provider_server' : 'provider_request', details)
}
