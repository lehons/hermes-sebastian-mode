/**
 * Session Unread Alert: a loud, unmistakable state for sidebar session rows whose
 * work is finished but unread. The row gets a green fill, a left bar, a bold
 * title and a pulsing dot. Pure CSS: follows the native unread mark in both
 * Portal and classic sidebars, and clears when Desktop marks the chat read.
 */
const STYLE_ID = 'hermes-session-unread-alert-style'
const CLASSIC_DOT = '[role="status"][class~="bg-(--ui-success)"]'
const CLASSIC_ROW = `.row-hover:has(.hover-marquee):not([data-roster-key]):not(:has([data-roster-key])):has(${CLASSIC_DOT})`
const PORTAL_MARK = '[data-slot="session-status"][data-state="unread"]'
const PORTAL_ROW = `.portal-session-row:has(> ${PORTAL_MARK})`
const UNREAD_DOTS = `${CLASSIC_ROW} ${CLASSIC_DOT}, ${PORTAL_ROW} > ${PORTAL_MARK} > [data-glyph="dot"]`
const CSS = `
${CLASSIC_ROW}, ${PORTAL_ROW} {
  background: color-mix(in srgb, var(--ui-success, #22c55e) 24%, transparent) !important;
  box-shadow: inset 5px 0 0 var(--ui-success, #22c55e) !important;
  border-radius: 10px !important;
}
${CLASSIC_ROW} .hover-marquee, ${PORTAL_ROW} [data-slot="session-title"] { font-weight: 700 !important; }
${UNREAD_DOTS} {
  transform: scale(1.7); pointer-events: none;
  animation: hsua-pulse 1.6s ease-in-out infinite;
}
@keyframes hsua-pulse {
  0%, 100% { box-shadow: 0 0 0 0 color-mix(in srgb, var(--ui-success, #22c55e) 70%, transparent); }
  50% { box-shadow: 0 0 0 6px transparent; }
}
@media (prefers-reduced-motion: reduce) { ${UNREAD_DOTS} { animation: none !important; } }
`
export default {
  id: 'session-unread-alert',
  name: 'Session Unread Alert',
  register(ctx) {
    document.getElementById(STYLE_ID)?.remove()
    const style = document.createElement('style')
    style.id = STYLE_ID
    style.textContent = CSS
    document.head.appendChild(style)
    ctx.onDispose(() => style.remove())
  }
}
