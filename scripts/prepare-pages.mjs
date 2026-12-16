import { copyFile, mkdir } from 'node:fs/promises'
import { join } from 'node:path'
import { paths } from '../src/data/content.ts'
import { scenarios } from '../src/data/scenarios.ts'

const routes = [
  ...Object.values(paths).filter((path) => path !== '/'),
  ...scenarios.map(({ id }) => `${paths.responsible}/tinh-huong/${id}`),
  '/ai-hay-con-nguoi',
  '/khao-sat',
]

for (const route of routes) {
  const directory = join('dist', route.slice(1))
  await mkdir(directory, { recursive: true })
  await copyFile('dist/index.html', join(directory, 'index.html'))
}

await copyFile('dist/index.html', 'dist/404.html')
