import { chromium } from 'playwright'

const BASE = 'http://localhost:5173'
const OUT = 'shots'
const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1520, height: 856 }, deviceScaleFactor: 2 })
await page.goto(BASE, { waitUntil: 'networkidle' })
await page.waitForTimeout(1500)

const shot = async (n) => { await page.screenshot({ path: `${OUT}/${n}.png` }); console.log('grid:', n) }
const nav = async (l) => { await page.click(`nav button:has-text("${l}")`); await page.waitForTimeout(1300) }

await shot('g-health')
await nav('Consent'); await shot('g-connect')
await nav('Credit Decision'); await shot('g-decision')
await nav('What-if'); await shot('g-simulator')
await nav('AI Credit Analyst'); await shot('g-analyst')
await nav('Benchmarking'); await shot('g-benchmark')
await browser.close()
