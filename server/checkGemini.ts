import { resolve } from 'node:path'
import { createGeminiClient } from './analyze.ts'
import { geminiConfig } from './assessmentConfig.ts'
import { providerFault } from './analysisFault.ts'

const config = geminiConfig(resolve(import.meta.dirname, '..'))
if (config.issue) {
  console.error(JSON.stringify({ stage: 'configuration', issue: config.issue }))
  process.exitCode = 1
} else {
  try {
    const sdk = createGeminiClient(config.key)
    const model = await sdk.models.get({ model: config.model, config: { abortSignal: AbortSignal.timeout(12_000) } })
    const generation = model.supportedActions?.includes('generateContent') ?? false
    console.log(JSON.stringify({ stage: 'models.get', model: model.name, generateContent: generation }))
    if (!generation) process.exitCode = 1
  } catch (error) {
    const fault = providerFault(error)
    console.error(JSON.stringify({ stage: 'models.get', code: fault.code, ...fault.details }))
    process.exitCode = 1
  }
}
