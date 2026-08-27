/**
 * Click-through smoke test of the built site, loaded over file:// exactly as
 * it will be at the viva. Walks every selector permutation of every scenario
 * and asserts that the result panel holds its height and shows a figure.
 *
 *   npm run build && node scripts/smoke.mjs
 *   node scripts/smoke.mjs --shots   # also write screenshots to .smoke/
 */
import { existsSync, mkdirSync } from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import puppeteer from 'puppeteer-core'
import { orderedScenarios } from '../src/data/scenarios.js'

const ROOT = path.resolve(import.meta.dirname, '..')
const INDEX = pathToFileURL(path.join(ROOT, 'dist', 'index.html')).href
const SHOTS = process.argv.includes('--shots')
const SHOT_DIR = path.join(ROOT, '.smoke')

const CHROME = [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
].find((p) => existsSync(p))

if (!CHROME) throw new Error('No Chrome or Edge found')
if (!existsSync(path.join(ROOT, 'dist', 'index.html'))) {
  throw new Error('dist/index.html missing — run npm run build first')
}
if (SHOTS) mkdirSync(SHOT_DIR, { recursive: true })

// Every ordered combination of one option per selector.
function permutations(selectors) {
  return selectors.reduce(
    (acc, sel) => acc.flatMap((prefix) => sel.options.map((o) => [...prefix, o])),
    [[]]
  )
}

const problems = []
const note = (msg) => {
  problems.push(msg)
  console.log(`  FAIL  ${msg}`)
}

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: 'new',
  args: ['--allow-file-access-from-files', '--disable-gpu'],
})
const page = await browser.newPage()
await page.setViewport({ width: 1440, height: 1200 })

const consoleErrors = []
page.on('pageerror', (e) => consoleErrors.push(String(e)))
page.on('console', (m) => {
  if (m.type() === 'error') consoleErrors.push(m.text())
})

const panelHeight = () =>
  page.$eval('[data-testid="result-panel"]', (el) =>
    Math.round(el.getBoundingClientRect().height)
  )

// Clicks the option labelled `label` inside the selection panel.
async function choose(label) {
  const clicked = await page.evaluate((text) => {
    const root = document.querySelector('[data-testid="selector-chain"]')
    if (!root) return 'no-chain'
    const hit = [...root.querySelectorAll('button')].find(
      (b) => b.textContent.trim() === text && !b.disabled
    )
    if (hit) {
      hit.click()
      return 'ok'
    }
    // Not visible: the step is a closed dropdown. Open it, then retry.
    const trigger = [...root.querySelectorAll('button[aria-haspopup="listbox"]')].find(
      (b) => !b.disabled && b.getAttribute('aria-expanded') === 'false'
    )
    if (!trigger) return 'not-found'
    trigger.click()
    return 'opened'
  }, label)

  if (clicked === 'opened') {
    await new Promise((r) => setTimeout(r, 30))
    return choose(label)
  }
  return clicked === 'ok'
}

let checked = 0
let heights = new Set()

for (const sc of orderedScenarios) {
  console.log(`\n${sc.code}  ${sc.title}`)
  const combos = permutations(sc.selectors)
  for (const [ci, combo] of combos.entries()) {
    await page.goto(`${INDEX}#/scenarios/${sc.id}`, { waitUntil: 'load' })
    await page.waitForSelector('[data-testid="result-panel"]')

    heights.add(await panelHeight())

    for (const opt of combo) {
      if (!(await choose(opt.label))) {
        note(`${sc.id}: could not select "${opt.label}"`)
      }
    }

    const key = combo.map((o) => o.v).join('|')
    const state = await page.$eval('[data-testid="result-panel"]', (el) => ({
      hasImg: !!el.querySelector('img'),
      empty: el.textContent.includes('Complete the selections above'),
      missing: el.textContent.includes('Figure not yet available'),
      chips: el.querySelectorAll('[data-testid="metric-chip"]').length,
    }))

    heights.add(await panelHeight())

    if (state.empty) note(`${sc.id} [${key}] still shows the empty state`)
    if (state.missing) note(`${sc.id} [${key}] has no entry in results`)
    if (!state.hasImg && !state.missing) note(`${sc.id} [${key}] rendered no figure`)
    if (!state.chips) note(`${sc.id} [${key}] rendered no metric chips`)

    checked += 1
    console.log(
      `  ok    ${key.padEnd(18)} img=${state.hasImg ? 'y' : 'n'} chips=${state.chips}`
    )

    if (SHOTS && ci === 0) {
      await page.screenshot({
        path: path.join(SHOT_DIR, `${sc.id}.png`),
        fullPage: true,
      })
    }
  }
}

if (SHOTS) {
  for (const [name, route] of [['home', ''], ['index', '#/scenarios']]) {
    await page.goto(`${INDEX}${route}`, { waitUntil: 'load' })
    await new Promise((r) => setTimeout(r, 250))
    await page.screenshot({ path: path.join(SHOT_DIR, `${name}.png`), fullPage: true })
  }
}

// ---------------------------------------------------------------- lightbox
{
  const sc = orderedScenarios[0]
  await page.goto(`${INDEX}#/scenarios/${sc.id}`, { waitUntil: 'load' })
  await page.waitForSelector('[data-testid="result-panel"]')
  for (const sel of sc.selectors) await choose(sel.options[0].label)

  await page.click('[data-testid="result-panel"] button:not([disabled])')
  await new Promise((r) => setTimeout(r, 120))
  if (!(await page.$('[role="dialog"]'))) note('lightbox did not open')
  if (SHOTS) await page.screenshot({ path: path.join(SHOT_DIR, 'lightbox.png') })

  await page.keyboard.press('Escape')
  await new Promise((r) => setTimeout(r, 120))
  if (await page.$('[role="dialog"]')) note('Escape did not close the lightbox')
}

// ------------------------------------------------------- keyboard scenario nav
{
  await page.goto(`${INDEX}#/scenarios/${orderedScenarios[0].id}`, { waitUntil: 'load' })
  await page.waitForSelector('[data-testid="result-panel"]')

  await page.keyboard.press('ArrowRight')
  await new Promise((r) => setTimeout(r, 150))
  if (!page.url().endsWith(orderedScenarios[1].id)) {
    note(`ArrowRight did not advance the scenario (at ${page.url().split('#')[1]})`)
  }

  await page.keyboard.press('ArrowLeft')
  await new Promise((r) => setTimeout(r, 150))
  if (!page.url().endsWith(orderedScenarios[0].id)) {
    note('ArrowLeft did not go back a scenario')
  }
}

// --------------------------------------------------- no horizontal overflow
for (const width of [1440, 1280]) {
  await page.setViewport({ width, height: 1000 })
  for (const route of ['', '#/scenarios', `#/scenarios/${orderedScenarios[5].id}`]) {
    await page.goto(`${INDEX}${route}`, { waitUntil: 'load' })
    await new Promise((r) => setTimeout(r, 150))
    const over = await page.evaluate(() => ({
      doc: document.documentElement.scrollWidth,
      win: window.innerWidth,
    }))
    if (over.doc > over.win + 1) {
      note(`${width}px: horizontal overflow on "${route || '/'}" (${over.doc} > ${over.win})`)
    }
  }
}
console.log('\nlightbox, keyboard nav and 1440/1280 overflow checks done')

await browser.close()

console.log(`\n${checked} combinations checked across ${orderedScenarios.length} scenarios`)
console.log(`result panel heights observed: ${[...heights].join(', ')}px`)

if (heights.size > 1) {
  problems.push(`result panel height is not fixed: ${[...heights].join(', ')}`)
}
if (consoleErrors.length) {
  problems.push(`${consoleErrors.length} console errors`)
  console.log('\nconsole errors:')
  consoleErrors.slice(0, 10).forEach((e) => console.log(`  ${e}`))
}

if (problems.length) {
  console.log(`\n${problems.length} problem(s)`)
  process.exit(1)
}
console.log('\nall good')
