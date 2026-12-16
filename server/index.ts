import { resolve } from 'node:path'
import { createServer } from 'node:http'
import { createConfiguredApp } from './assessmentConfig.ts'

const development = process.argv.includes('--dev')
const host = process.env.ASSESSMENT_HOST ?? '127.0.0.1'
const port = Number(process.env.PORT ?? 8787)
const root = resolve(import.meta.dirname, '..')
const app = createConfiguredApp(root, development ? undefined : resolve(root, 'dist'))
const server = createServer({ requestTimeout: 15_000, headersTimeout: 10_000 }, app).listen({ port, host }, () => {
  console.log(`AI SMART · http://${host}:${port}`)
})
for (const signal of ['SIGINT', 'SIGTERM'] as const) process.once(signal, () => server.close())
