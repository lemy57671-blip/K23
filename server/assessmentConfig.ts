import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { parseEnv } from 'node:util'
import { createAnalyzer, createGeminiClient } from './analyze.ts'
import { createApp } from './app.ts'

export function geminiConfig(root: string, env = process.env) {
  const read = (path: string) => {
    try {
      const file = readFileSync(resolve(root, path), 'utf8')
      return parseEnv(file)
    } catch (error) {
      if (!(error instanceof Error && 'code' in error && error.code === 'ENOENT')) throw error
      return {}
    }
  }
  try {
    const backend = read('server/.env')
    const common = read('.env')
    const value = (name: string) => (env[name] ?? backend[name] ?? common[name])?.trim()
    const key = value('GEMINI_API_KEY')
    const model = value('GEMINI_MODEL')?.replace(/^models\//, '')
    if (!key || key === 'your_api_key') return { issue: 'key_missing' } as const
    if (!model) return { issue: 'model_missing' } as const
    if (!/^[a-zA-Z0-9][a-zA-Z0-9_.-]{0,127}$/.test(model)) return { issue: 'model_format' } as const
    return { key, model } as const
  } catch { return { issue: 'env_unreadable' } as const }
}

export function createConfiguredApp(root: string, staticRoot?: string) {
  const config = geminiConfig(root)
  if (config.issue) {
    console.warn(JSON.stringify({ event: 'assessment.configuration', reason: config.issue }))
    return createApp({ staticRoot })
  }
  const client = createGeminiClient(config.key)
  return createApp({ analyze: createAnalyzer(client, config.model), staticRoot })
}
