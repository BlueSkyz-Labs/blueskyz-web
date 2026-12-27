/**
 * App-driving engine behind each repo's scripts/verify-app.mjs: probe, monkey and drive a REAL running app in Chromium.
 * The same bytes in every BlueSkyz repo; the project part (how to open the app, who is signed in) stays in verify-app.mjs.
 *
 * runCli(app) with app = {
 *   web, out,                      origin of the running app, folder for screenshots and findings
 *   up, down, isUp,                async; isUp is true only when the app THIS tool opened answers, never someone else's server
 *   roles: { name: { start, context? } },   first role is the default; context(browser) returns extra browser-context options
 *   crash,                         pattern of what a crashed or missing screen writes, on screen or in the console
 *   leave,                         labels a random walk never presses (sign out, remove this phone)
 *   bigText(page)                  how this app reaches 200% text; default: root font size
 *
 * up() starts the app with cleanEnv(home), never process.env. The browser reaches nothing but the local app: no other host name resolves. What the local server itself calls is not covered.
 * }
 */
/* global document, location, addEventListener -- used only inside the browser */
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const BLOCKING = new Set(['pageerror', 'crash', 'http5xx', 'blank', 'hscroll', 'dead-end', 'moved', 'nav', 'drive'])
const ODD_TEXT = ['', '   ', '-1', '0', '9'.repeat(12), '1,5', 'a'.repeat(2000), '😀 <b>x</b>', `Nguyễn Văn Á'"; --`]
const MODES = [
  { name: '320-chu200', width: 320, height: 720, big: true, dark: false },
  { name: '390-toi', width: 390, height: 844, big: false, dark: true },
  { name: '1280', width: 1280, height: 900, big: false, dark: false },
]

export class UsageError extends Error {}

export function parseArgs(argv) {
  const out = { cmd: argv[0], _: [] }
  for (let i = 1; i < argv.length; i++) {
    if (!argv[i].startsWith('--')) { out._.push(argv[i]); continue }
    const [key, ...rest] = argv[i].slice(2).split('=')
    if (rest.length) out[key] = rest.join('=')
    else out[key] = argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[++i] : true
  }
  return out
}

/** Seeded random numbers (mulberry32): the same seed replays the same walk. */
export function rng(seed) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** What the started app may see of this machine. The walk presses every button, so neither a key in the environment nor a key file in the real home folder may reach it. */
const PASS = /^(PATH|LANG|LC_\w+|TZ|TERM|DISPLAY|XAUTHORITY|TMPDIR|TEMP|TMP|SystemRoot|ComSpec|PATHEXT|JAVA_HOME|PLAYWRIGHT_BROWSERS_PATH|NODE_EXTRA_CA_CERTS)$/i
/** Environment for the app: PASS plus a home folder emptied on every call. */
export function cleanEnv(home) {
  rmSync(home, { recursive: true, force: true })
  mkdirSync(home, { recursive: true })
  return { ...Object.fromEntries(Object.entries(process.env).filter(([name]) => PASS.test(name))), HOME: home, USERPROFILE: home, APPDATA: home, LOCALAPPDATA: home }
}

const alive = (pid) => { try { process.kill(pid, 0); return true } catch { return false } }
const groupLives = (pid) => { try { process.kill(-pid, 0); return true } catch { return false } }

/** True when the process is alive and still is the one we started (process numbers are reused). */
export function isOurs(pid, marker) {
  return spawnSync('ps', ['-ww', '-p', String(pid), '-o', 'command='], { encoding: 'utf8' }).stdout.includes(marker)
}

/** Stop a detached process and its children, also when only the children are left: ask, wait up to 5 seconds, then force. */
export async function stop(pid, marker) {
  const table = spawnSync('ps', ['-ww', '-eo', 'pgid=,command='], { encoding: 'utf8' }).stdout.split('\n')
  const group = table.filter((line) => line.trim().startsWith(`${pid} `)).join('\n')
  if (alive(pid) && !isOurs(pid, marker)) return // the number belongs to someone else now
  if (!group.includes(marker) && !group.includes(process.cwd())) return // gone; children left behind still name this folder
  const send = (signal) => { try { process.kill(-pid, signal) } catch { /* already gone */ } }
  send('SIGTERM')
  for (let i = 0; i < 50 && groupLives(pid); i++) await new Promise((done) => setTimeout(done, 100))
  if (groupLives(pid)) send('SIGKILL')
}

export function summarize(findings) {
  const blocking = findings.filter((f) => BLOCKING.has(f.kind))
  return { blocking, warnings: findings.filter((f) => !BLOCKING.has(f.kind)), exitCode: blocking.length ? 1 : 0 }
}

/** React's own words for a caught render error; app.crash adds what the project's boundary writes. */
const CAUGHT = /The above error occurred in|error boundary/i

function watch(app, page, add) {
  watchPage(app, page, add)
  page.context().on('page', (popup) => watchPage(app, popup, add))
}

function watchPage(app, page, add) {
  page.on('dialog', (d) => d.accept().catch(() => {}))
  // A page transition the browser cut short is its own notice: the next page still opens.
  page.on('pageerror', (e) => { if (!/^Transition was (aborted|skipped)/.test(e.message)) add('pageerror', e.message) })
  page.on('console', (m) => {
    if (m.type() !== 'error' || /favicon|ResizeObserver|Failed to load resource/.test(m.text())) return
    add(CAUGHT.test(m.text()) || app.crash?.test(m.text()) ? 'crash' : 'console', m.text())
  })
  // Never answered at all (reset, server gone): a warning. ERR_ABORTED is the page itself leaving; other origins are blocked on purpose.
  page.on('requestfailed', (r) => {
    const { origin, pathname } = new URL(r.url())
    if (origin === app.web && !/ERR_ABORTED|favicon/.test(`${r.failure()?.errorText} ${pathname}`)) add('no-answer', `${pathname}: ${r.failure()?.errorText}`)
  })
  page.on('response', (r) => {
    const { pathname } = new URL(r.url())
    if (r.status() >= 500) add('http5xx', `${r.status()} ${pathname}`)
    else if (r.status() >= 400 && pathname.startsWith('/api/')) add('http4xx', `${r.status()} ${pathname}`)
  })
}

/** Requests under way, per browser context. Playwright's own "networkidle" is over after the first load, so it misses the answer to a tap. */
const underWay = new WeakMap()
const frameOf = (r) => { try { return r.frame() } catch { return null } } // a popup's first request has no frame yet
function count(context) {
  const live = new Set()
  underWay.set(context, live)
  const leaving = new Map() // frame -> its request for a new document
  context.on('request', (r) => {
    if (r.isNavigationRequest()) leaving.set(frameOf(r), r)
    if (['document', 'script', 'stylesheet', 'font', 'fetch', 'xhr'].includes(r.resourceType())) live.add(r)
  })
  context.on('page', (page) => page.on('framenavigated', (frame) => {
    if (!leaving.delete(frame)) return // same document: pushState
    for (const r of live) if (!r.isNavigationRequest() && frameOf(r) === frame) live.delete(r) // asked by the page just left: nobody will answer
  }))
  const stays = (r) => { if (leaving.get(frameOf(r)) === r) leaving.delete(frameOf(r)) } // a download or an empty answer: the page is still there
  context.on('response', (answer) => { if ([204, 205].includes(answer.status())) stays(answer.request()) })
  context.on('requestfailed', stays)
  for (const end of ['requestfinished', 'requestfailed']) context.on(end, (r) => live.delete(r))
}

/** Wait until nothing has been under way for 300 ms, at most 10 seconds; returns what never answered, or an empty string. */
async function settle(page) {
  const live = underWay.get(page.context())
  const until = Date.now() + 10_000
  for (let quiet = Date.now(); Date.now() < until; await new Promise((done) => setTimeout(done, 50))) {
    if (live.size) quiet = Date.now()
    else if (Date.now() - quiet >= 300) return ''
  }
  return [...live].map((r) => new URL(r.url()).pathname).join(', ') || 'yêu cầu nối nhau không dứt'
}
async function settled(page, add, after) {
  const late = await settle(page)
  if (late) add('slow', `sau khi ${after}, 10 giây chưa trả lời: ${late}`)
}
const CONTROLS = 'a[href],button,input,select,textarea,[role=button],[role=link],[role=tab],[role=switch],[role=checkbox],[role=radio]'
  .split(',').map((one) => `${one}:not(:disabled):not([aria-disabled=true])`).join(',')

class Hung extends Error {}
/** Reading a page whose script never yields would wait for ever: Playwright's own timeouts do not cover it. */
function within(work, ms = 15_000) {
  let timer
  const late = new Promise((_, fail) => { timer = setTimeout(() => fail(new Hung(`trang treo cứng, ${ms / 1000} giây không đáp; các bước sau chưa được kiểm`)), ms) })
  return Promise.race([work, late]).finally(() => clearTimeout(timer))
}
const measure = (page) => within(page.evaluate((controls) => ({
  text: document.body.innerText.trim().length,
  words: document.body.innerText,
  wide: document.documentElement.scrollWidth - document.documentElement.clientWidth,
  actions: [...document.querySelectorAll(controls)].filter((e) => e.getClientRects().length).length,
  alert: [...document.querySelectorAll('[role=alert]')].filter((e) => e.getClientRects().length).map((e) => e.textContent.trim()).join(' | '),
}), CONTROLS))
/** A page that is navigating destroys its context mid-read: wait and read once more. An empty page gets 5 seconds to draw itself. */
async function look(page) {
  const read = () => measure(page).catch(async (error) => { if (error instanceof Hung) throw error; await settle(page); return measure(page) })
  let seen = await read()
  for (let i = 0; i < 20 && (seen.text < 20 || !seen.actions); i++) { await new Promise((done) => setTimeout(done, 250)); seen = await read() }
  return seen
}

/** The three things no screen may be, on every look. True when the screen is healthy. */
function judge(app, seen, add, after) {
  const crash = app.crash?.exec(seen.words)
  if (crash) add('crash', `${crash[0]} (sau khi ${after})`)
  if (seen.text < 20) add('blank', `màn trắng sau khi ${after}`)
  else if (!seen.actions) add('dead-end', `không có nút hay đường đi tiếp sau khi ${after}`)
  return !crash && seen.text >= 20 && Boolean(seen.actions)
}

const rootFont = (page) => page.addInitScript(() => addEventListener('DOMContentLoaded', () => { document.documentElement.style.fontSize = '200%' }))

/** A guard or a wrong role that sends the visitor elsewhere must not count as a checked screen. */
function checkLanding(app, page, route, add) {
  const bare = (path) => path.replace(/(.)\/+$/, '$1') // /phong/ and /phong are one screen
  const landed = new URL(page.url()).pathname
  if (bare(landed) !== bare(new URL(route, app.web).pathname)) add('moved', `mở ra ${landed}: màn này chưa được kiểm, hãy dùng đúng địa chỉ cuối hoặc đúng --role`)
}

async function probe(app, open, args, record) {
  if (typeof args.routes !== 'string') throw new UsageError('Thiếu --routes, ví dụ --routes /thu-tien,/phong')
  await Promise.all(MODES.map(async (mode) => {
    const at = { mode: mode.name, route: '' }
    const add = record(at)
    const { context, page } = await open({ viewport: { width: mode.width, height: mode.height }, colorScheme: mode.dark ? 'dark' : 'light' })
    if (mode.big) await (app.bigText ?? rootFont)(page)
    watch(app, page, add)
    for (const route of args.routes.split(',')) {
      at.route = route
      try {
        for (const [name, act] of [['mở', () => page.goto(app.web + route)], ['tải lại', () => page.reload()], ['lùi rồi tới', async () => { await page.goBack(); await page.goForward() }]]) {
          await act()
          await settled(page, add, name)
          const seen = await look(page)
          checkLanding(app, page, route, add) // after the look: a guard may need a moment to send the visitor away
          judge(app, seen, add, name)
          if (name !== 'mở') continue
          if (seen.wide > 1) add('hscroll', `tràn ngang ${seen.wide}px`)
          if (seen.alert) add('error-text', seen.alert)
          await page.screenshot({ path: join(app.shots, `${args.role}-${mode.name}${route.replace(/[/?#:]/g, '_')}.png`) })
        }
      } catch (error) {
        add(error instanceof Hung ? 'crash' : 'nav', error.message)
        if (error instanceof Hung) break
      }
    }
    await context.close()
  }))
}

function monkey(app, open, args, record) {
  for (const n of [args.steps ?? '80', ...String(args.seed ?? '1').split(',')]) if (!/^[1-9]\d*$/.test(n)) throw new UsageError('--steps và --seed phải là số nguyên dương')
  return Promise.all(String(args.seed ?? '1,2,3').split(',').map((seed) => walk(app, open, args, Number(seed), record)))
}

async function walk(app, open, args, seed, record) {
  const random = rng(seed)
  const start = args.start ?? app.roles[args.role].start
  const { context, page } = await open({ viewport: { width: 390, height: 844 } })
  context.setDefaultTimeout(1500)
  const steps = []
  const at = { mode: `seed ${seed}`, route: start, steps }
  const add = record(at)
  watch(app, page, add)
  const home = async () => { await page.goto(app.web + start, { timeout: 15_000 }); await settle(page) }
  try { await wander() } catch (error) { add(error instanceof Hung ? 'crash' : 'nav', error.message) } // one broken walk must not take the other seeds down
  await context.close()

  async function wander() {
    await home()
    const first = await look(page)
    checkLanding(app, page, start, add)
    judge(app, first, add, 'mở')
    for (let i = 0; i < Number(args.steps ?? 80); i++) {
      const { pathname, origin } = new URL(page.url())
      if (origin !== app.web) { await home(); continue }
      at.route = pathname
      const all = page.locator(CONTROLS.split(',').map((one) => `${one}:visible`).join(', '))
      const count = await within(all.count()).catch((error) => { if (error instanceof Hung) throw error; return 0 })
      const roll = random()
      const target = all.nth(Math.floor(random() * Math.max(count, 1)))
      const say = (what) => { steps.push(`${what} @ ${pathname}`); if (steps.length > 12) steps.shift() }
      try {
        if (!count) await settle(page) // still loading, or stuck: judged after the step
        else if (roll < 0.03) { say('Escape'); await page.keyboard.press('Escape') }
        else if (roll < 0.06) { say('tải lại'); await page.reload({ timeout: 15_000 }) }
        else if (roll < 0.09) { say('lùi'); await page.goBack({ timeout: 15_000 }) }
        else {
          const el = await within(target.evaluate((e) => ({ tag: e.tagName, type: e.type, away: e.hasAttribute('href') && new URL(e.getAttribute('href'), document.baseURI).origin !== location.origin, names: [e.getAttribute('aria-label'), e.innerText, e.title, /^(button|submit|reset|image)$/.test(e.type) && (e.value || e.alt), e.querySelector('img[alt]')?.alt, e.querySelector('svg title')?.textContent, e.name].filter(Boolean).map((one) => one.trim()) })))
          if (el.away || el.names.some((one) => app.leave?.test(one))) continue // every name counts, whole: a cut or icon-only label must not hide "sign out"
          el.label = (el.names[0] ?? '').slice(0, 40)
          if (el.tag === 'SELECT') { say(`chọn "${el.label}"`); await target.selectOption({ index: Math.floor(random() * await target.locator('option').count()) }) }
          else if (el.tag === 'TEXTAREA' || (el.tag === 'INPUT' && !/checkbox|radio|button|submit|file/.test(el.type))) {
            const text = ODD_TEXT[Math.floor(random() * ODD_TEXT.length)]
            say(`gõ "${text.slice(0, 20)}" vào "${el.label}"`)
            await target.fill(text)
          } else { const twice = random() < 0.2; say(`${twice ? 'bấm đúp' : 'bấm'} "${el.label}"`); await (twice ? target.dblclick() : target.click()) }
        }
      } catch (error) { if (error instanceof Hung) throw error /* else: the element moved or is covered, normal while walking at random */ }
      await page.waitForTimeout(150)
      if (new URL(page.url()).origin !== app.web) { await home(); continue } // walked back out of the app
      at.route = new URL(page.url()).pathname // judge the screen the press led to, not the one it left
      if (await sound('một lượt bấm')) continue
      await page.screenshot({ path: join(app.shots, `monkey-${seed}-${i}.png`), timeout: 10_000 }).catch(() => {}) // the finding matters more than its picture
      await home()
    }
    await settled(page, add, 'lượt bấm cuối') // the answer to the last press may be the one that breaks the screen
    if (new URL(page.url()).origin === app.web) await sound('lượt bấm cuối')
  }

  /** A first look that fails is taken again once everything has answered; only the second one counts. */
  async function sound(after) {
    const quiet = () => {}
    let gone
    const once = () => look(page).catch((error) => { if (error instanceof Hung) throw error; gone = error; return null }) // the page went away while being read
    const seen = await once()
    if (seen && judge(app, seen, quiet, after)) return true
    await settle(page)
    const last = await once()
    if (last) return judge(app, last, add, after)
    add('nav', `không đọc được màn sau khi ${after}: ${gone.message}`)
    return false
  }
}

async function drive(app, open, args, record) {
  if (!args._[0]) throw new UsageError('Thiếu tệp kịch bản: drive <file.mjs>')
  const { default: run } = await import(pathToFileURL(resolve(args._[0])).href)
  const { context, page } = await open({ viewport: { width: Number(args.width ?? 390), height: 844 } })
  const at = { mode: `drive ${args.width ?? 390}`, route: '' }
  const add = record(at)
  watch(app, page, add)
  const shot = (name) => page.screenshot({ path: join(app.shots, `drive-${name}.png`) })
  const step = (text) => { at.route = text; console.log(`· ${text}`) }
  try { await within(run({ page, context, shot, step, web: app.web }), 600_000); await settled(page, add, 'việc cuối') } catch (error) { add('drive', error.message); await shot('loi').catch(() => {}) }
  await context.close()
}

/** A pattern with g or y remembers where it stopped and would miss the next crash. */
const plain = (pattern) => pattern && new RegExp(pattern.source, pattern.flags.replace(/[gy]/g, ''))

/** Run one command. Exit code 0 nothing blocking, 1 blocking findings, 2 usage or environment. */
export async function runCli(app, argv = process.argv.slice(2)) {
  try {
    if (!/^(127\.0\.0\.1|localhost)$/.test(new URL(app.web).hostname)) throw new UsageError(`Chỉ chạy trên máy này: ${app.web} có thể là dữ liệu thật, mà công cụ bấm cả nút thu tiền và nút xóa.`)
    process.exitCode = await command({ ...app, web: new URL(app.web).origin, crash: plain(app.crash), leave: plain(app.leave) }, parseArgs(argv))
  } catch (error) {
    console.error(error.message)
    process.exitCode = 2 // blocking findings return their own 1
  }
}

/** Playwright from the repo, or the copy that ships with the cloud image. */
async function loadPlaywright() {
  const require = createRequire(join(process.cwd(), 'package.json'))
  for (const name of ['playwright', '@playwright/test']) try { return require(name) } catch { /* try the next one */ }
  throw new UsageError('Không có Playwright trên máy này.')
}

async function command(app, args) {
  args.role ??= Object.keys(app.roles)[0]
  if (args.cmd === 'up') { await app.up(); return 0 }
  if (args.cmd === 'down') { await app.down(); return 0 }
  const run = { probe, monkey, drive }[args.cmd]
  if (!run) throw new UsageError('Dùng: up | down | probe | monkey | drive (xem đầu tệp)')
  if (!app.roles[args.role]) throw new UsageError(`--role phải là một trong: ${Object.keys(app.roles).join(', ')}`)
  if (!(await app.isUp())) throw new UsageError('App chưa mở: node scripts/verify-app.mjs up')
  if (args.as !== undefined && (args.as === true || !/^[\w-]+$/.test(args.as))) throw new UsageError('--as cần một tên chỉ gồm chữ, số, gạch nối, ví dụ --as thu-tien')
  app.shots = join(app.out, args.as ? `${args.cmd}-${args.as}` : args.cmd) // a run clears its folder: testers working at the same time each give --as
  rmSync(app.shots, { recursive: true, force: true })
  mkdirSync(app.shots, { recursive: true })
  const findings = new Map()
  const record = (at) => (kind, detail) => {
    const key = `${kind} ${at.mode} ${at.route} ${String(detail).slice(0, 200)}`
    if (findings.has(key)) findings.get(key).times++
    else findings.set(key, { kind, mode: at.mode, route: at.route, detail: String(detail).slice(0, 200), times: 1, ...(at.steps && { steps: [...at.steps] }) })
  }
  const { chromium } = await loadPlaywright()
  const executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE ?? (existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined)
  // No name but the local app's resolves, in every context this browser opens; the server's own calls are not covered.
  const browser = await chromium.launch({ executablePath, args: [`--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE ${new URL(app.web).hostname}`] })
  try {
    const who = (await app.roles[args.role].context?.(browser)) ?? {}
    const open = async (options) => {
      const context = await browser.newContext({ locale: 'vi-VN', ...who, ...options })
      context.setDefaultTimeout(15_000)
      count(context)
      await context.route((url) => /^(http|ws)/.test(url.protocol) && url.origin !== app.web, (route) => route.abort())
      return { context, page: await context.newPage() }
    }
    await run(app, open, args, record)
  } finally {
    writeFileSync(join(app.shots, 'findings.json'), JSON.stringify([...findings.values()], null, 1)) // kept even when the run itself breaks
    await browser.close()
  }
  const list = [...findings.values()]
  const { blocking, warnings, exitCode } = summarize(list)
  for (const f of blocking.slice(0, 30)) console.log(`LỖI ${f.kind} [${f.mode}] ${f.route}: ${f.detail}${f.steps ? `\n    vừa làm: ${f.steps.slice(-4).join(' > ')}` : ''}`)
  const kinds = Object.entries(Object.groupBy(warnings, (f) => f.kind)).map(([kind, items]) => `${kind} ${items.length}`)
  console.log(`${blocking.length} lỗi chặn; cảnh báo: ${kinds.join(', ') || 'không'}. Ảnh và chi tiết: ${app.shots}`)
  return exitCode
}

