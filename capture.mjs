import { createRequire } from 'node:module'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const projectDir = process.env.PROJECT_DIR
const url = process.env.CAPTURE_URL
const outputDir = process.env.CAPTURE_DIR
const runtime = join(process.env.HOME, '.local/share/omgithub-playwright')
const require = createRequire(join(runtime, 'package.json'))
const { chromium } = require('playwright')
const configPath = join(runtime, process.platform === 'darwin' ? 'metal.json' : 'linux.json')
const config = JSON.parse(readFileSync(configPath, 'utf8'))
if (process.platform === 'linux') process.env.DISPLAY ||= `:${readFileSync(join(runtime, 'display'), 'utf8').trim()}`

const isTransientNavigation = error => error?.name === 'TimeoutError' || /net::ERR_|navigation|browser.*closed|target.*closed|disconnected/i.test(error?.message || '')
let browser
let exitCode = 0
try {
  try {
    browser = await chromium.launch({ ...config.browser.launchOptions, timeout: 30000 })
  } catch (error) {
    console.error(`Browser launch failed: ${error.message}`)
    exitCode = 75
    throw error
  }

  for (const [name, width, height] of [['desktop', 1440, 900], ['mobile', 390, 844]]) {
    let page
    try {
      page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 })
      page.setDefaultTimeout(30000)
      const defects = []
      page.on('pageerror', error => defects.push(error.message))
      page.on('response', response => {
        if (response.status() >= 400 && new URL(response.url()).origin === new URL(url).origin) {
          defects.push(`HTTP ${response.status()} from ${response.url()}`)
        }
      })
      const response = await page.goto(url, { waitUntil: 'load', timeout: 45000 })
      if (!response?.ok()) {
        const status = response?.status()
        if (!response || [408, 429, 500, 502, 503, 504].includes(status)) {
          exitCode = 75
          throw new Error(`Temporary navigation failure: HTTP ${status ?? 'unavailable'} at ${url}`)
        }
        throw new Error(`Preview returned HTTP ${status} at ${url}`)
      }
      await page.locator('#hud').waitFor({ state: 'visible' })
      await page.locator('#game canvas').waitFor({ state: 'visible' })
      await page.waitForFunction(() => {
        const loading = document.querySelector('#loading')
        return !loading || getComputedStyle(loading).display === 'none'
      })
      await page.waitForTimeout(1200)

      const canvasSize = await page.locator('#game canvas').evaluate(canvas => ({
        width: canvas.width,
        height: canvas.height,
      }))
      if (!canvasSize.width || !canvasSize.height) defects.push('3D canvas has no drawing buffer')

      if (defects.length) throw new Error(`${name} view rendering defects: ${defects.join('; ')}`)

      const screenshotPath = join(outputDir, `final-${name}.png`)
      await page.screenshot({ path: screenshotPath, timeout: 30000 })

      const png = await readFileSync(screenshotPath)
      if (png.length < 10000) defects.push(`Screenshot appears incomplete: ${png.length} bytes`)
      if (defects.length) throw new Error(`${name} view rendering defects: ${defects.join('; ')}`)
      console.log(`Captured ${name} (${width}x${height}) from ${url}`)
    } catch (error) {
      if (exitCode !== 75) exitCode = isTransientNavigation(error) ? 75 : 1
      console.error(error)
      break
    } finally {
      await page?.close().catch(error => console.error(`Page close failed: ${error.message}`))
    }
  }
} finally {
  await browser?.close().catch(error => {
    console.error(`Browser close failed: ${error.message}`)
    if (exitCode === 0) exitCode = 75
  })
}
process.exitCode = exitCode
