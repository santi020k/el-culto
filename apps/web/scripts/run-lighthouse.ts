import { constants } from 'node:fs'
import { access, mkdir, rm, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

import { preview } from 'astro'
import { killAll, launch } from 'chrome-launcher'
import lighthouse, { desktopConfig, generateReport } from 'lighthouse'

import { evaluateBudgets, numberOfRuns, routes } from './lighthouse-budgets.ts'

const root = new URL('../', import.meta.url)
const output = new URL('.lighthouseci/', root)

const auditRoute = async (route: string, serverPort: number, chromePort: number) => {
  const url = new URL(route, `http://127.0.0.1:${serverPort}`).href
  const name = route === '/' ? 'home' : route.split('/').filter(Boolean).join('-')
  const manifest: { route: string; run: number; jsonPath: string; htmlPath: string }[] = []

  // Sharing a browser requires each navigation to finish before starting the next.
  const reports = await Array.fromAsync({ length: numberOfRuns }, async (_, index) => {
    const run = index + 1
    console.log(`Lighthouse ${route}: run ${run}/${numberOfRuns}`)

    const result = await lighthouse(url, { port: chromePort, logLevel: 'error' }, desktopConfig)
    if (!result) throw new Error(`Lighthouse returned no result for ${route}.`)

    const jsonPath = `${name}-${run}.report.json`
    const htmlPath = `${name}-${run}.report.html`
    await Promise.all([
      writeFile(new URL(jsonPath, output), JSON.stringify(result.lhr, null, 2)),
      writeFile(new URL(htmlPath, output), generateReport(result.lhr, 'html'))
    ])

    manifest.push({ route, run, jsonPath, htmlPath })
    return result.lhr
  })

  const assertions = evaluateBudgets(reports).map(result => ({ route, ...result }))
  for (const result of assertions) {
    console.log(
      `${result.passed ? 'PASS' : 'FAIL'} ${route} ${result.id}: ${result.actual} ${result.operator} ${result.expected}`
    )
  }

  return { assertions, manifest }
}

await rm(output, { recursive: true, force: true })

await mkdir(output, { recursive: true })

// A dedicated ephemeral port prevents auditing another checkout's preview.
const server = await preview({
  root: fileURLToPath(root),
  server: { host: '127.0.0.1', port: 0 }
})

try {
  const chromePath = process.env.CHROME_PATH

  if (chromePath) await access(chromePath, constants.X_OK)

  const chrome = await launch({
    chromeFlags: ['--headless=new', '--no-sandbox'],
    ...(chromePath ? { chromePath } : {})
  })

  try {
    const results = await Array.fromAsync(routes, route => auditRoute(route, server.port, chrome.port))
    const assertions = results.flatMap(result => result.assertions)
    const manifest = results.flatMap(result => result.manifest)

    await Promise.all([
      writeFile(new URL('assertion-results.json', output), JSON.stringify(assertions, null, 2)),
      writeFile(new URL('manifest.json', output), JSON.stringify(manifest, null, 2))
    ])

    if (assertions.some(result => !result.passed)) {
      throw new Error('Lighthouse budgets failed. See .lighthouseci/assertion-results.json.')
    }

    console.log(`Lighthouse passed: ${routes.length} routes, ${numberOfRuns} runs each.`)
  } finally {
    chrome.kill()
  }
} catch (error) {
  // launch() retains spawned instances when debugging-port readiness fails.
  const cleanupErrors = killAll()

  if (cleanupErrors.length > 0) {
    throw new AggregateError([error, ...cleanupErrors], 'Lighthouse failed and Chrome cleanup reported errors.', {
      cause: error
    })
  }

  throw error
} finally {
  await server.stop()
}
