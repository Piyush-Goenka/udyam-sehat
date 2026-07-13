import { chromium } from 'playwright'

const BASE = 'http://localhost:5173'
const OUT = 'shots'

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 })

const errors = []
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()) })
page.on('pageerror', (e) => errors.push('PAGEERROR: ' + e.message))

await page.goto(BASE, { waitUntil: 'networkidle' })
await page.waitForTimeout(1600)

const shot = async (name) => {
  await page.screenshot({ path: `${OUT}/${name}.png`, fullPage: true })
  console.log('shot:', name)
}
const nav = async (label) => {
  await page.click(`nav button:has-text("${label}")`)
  await page.waitForTimeout(1400)
}

await shot('01-health')                         // default persona = Sharma Handlooms (A+ NTC)
await nav('Consent'); await shot('02-connect')
await nav('Credit Decision'); await shot('03-decision')
await nav('What-if'); await shot('04-simulator')
await nav('AI Credit Analyst'); await shot('05-analyst')
await nav('Benchmarking'); await shot('06-benchmark')

// Risk-catch persona on the Health Card
await nav('Health Card')
await page.selectOption('header select', 'metrobuild-traders')
await page.waitForTimeout(1300)
await shot('07-health-risk')

console.log('\nCONSOLE ERRORS:', errors.length ? '\n - ' + errors.join('\n - ') : 'NONE')
await browser.close()
