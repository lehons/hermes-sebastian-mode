// Run with Playwright installed (or set PLAYWRIGHT_PATH as in smoke.cjs).
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { chromium } = require(process.env.PLAYWRIGHT_PATH || require.resolve('playwright'))
const source = fs.readFileSync(process.argv[2] || path.join(__dirname, '../features/session-unread-alert.js'), 'utf8')

;(async () => {
  const browser = await chromium.launch(process.env.CHROMIUM_EXECUTABLE ? { executablePath: process.env.CHROMIUM_EXECUTABLE } : {})
  try {
    const page = await browser.newPage()
    await page.setContent(`
      <style>body { --ui-success: #22c55e; font-weight: 400 }</style>
      <div id="portal" class="portal-session-row">
        <span aria-hidden="true" class="portal-row-mark" data-slot="session-status" data-state="unread">
          <span class="portal-indicator-dot portal-indicator-dot--unread" data-glyph="dot"></span>
        </span>
        <button class="portal-session-open"><span data-slot="session-title">Portal chat</span></button>
      </div>
      <div id="classic" class="row-hover">
        <span class="size-1.5 rounded-full bg-(--ui-success)" role="status"></span>
        <button><span class="hover-marquee">Classic chat</span></button>
      </div>
      <div id="bot" class="row-hover" data-roster-key="bot">
        <span class="bg-(--ui-success)" role="status"></span><span class="hover-marquee">Bot</span>
      </div>
      <div id="header" class="portal-session-row">
        <span data-slot="collapsed-live-status" data-state="unread"><span data-glyph="dot"></span></span>
      </div>
    `)
    await page.evaluate(async src => {
      const url = URL.createObjectURL(new Blob([src], { type: 'text/javascript' }))
      try {
        const { default: plugin } = await import(url)
        plugin.register({ onDispose: fn => { window.disposeUnreadAlert = fn } })
      } finally {
        URL.revokeObjectURL(url)
      }
    }, source)
    const css = (selector, property) => page.locator(selector).evaluate((el, prop) => getComputedStyle(el)[prop], property)
    const highlighted = async selector => (await css(selector, 'boxShadow')) !== 'none'
    assert.equal(await highlighted('#portal'), true, 'finished unread portal chat has a row highlight')
    assert.equal(await css('#portal [data-slot="session-title"]', 'fontWeight'), '700')
    assert.equal(await css('#portal [data-glyph="dot"]', 'animationName'), 'hsua-pulse')
    assert.equal(await highlighted('#classic'), true, 'classic unread remains highlighted')
    assert.equal(await css('#classic [role="status"]', 'animationName'), 'hsua-pulse')
    assert.equal(await highlighted('#bot'), false, 'bot row remains unchanged')
    assert.equal(await highlighted('#header'), false, 'collapsed group status is not a chat')
    await page.emulateMedia({ reducedMotion: 'reduce' })
    assert.equal(await css('#portal [data-glyph="dot"]', 'animationName'), 'none')
    assert.equal(await css('#classic [role="status"]', 'animationName'), 'none')
    const mark = page.locator('#portal [data-slot="session-status"]')
    for (const state of ['working', 'needs-input', 'background', 'idle']) {
      await mark.evaluate((el, value) => { el.dataset.state = value }, state)
      assert.equal(await highlighted('#portal'), false, `${state} is not finished unread`)
    }
    await mark.evaluate(el => { el.dataset.state = 'unread' })
    await page.evaluate(() => window.disposeUnreadAlert())
    assert.equal(await highlighted('#portal'), false, 'turning off the mod removes the highlight')
    console.log('PASS: portal and classic unread highlights, excluded rows/states, reduced motion and disposal')
  } finally {
    await browser.close()
  }
})().catch(error => { console.error(error); process.exitCode = 1 })
