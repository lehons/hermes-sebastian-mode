/**
 * Session Unread Alert: a loud, unmistakable state for sidebar session rows whose
 * work is finished but unread. Native Desktop shows only a small green dot; this
 * gives the whole row a green fill, a thick left bar, bold title and a pulsing dot. Pure CSS (no polling): keyed off the native unread dot
 * ([role=status] with bg-(--ui-success)), so it clears the moment you open the session.
 * Bot rows ([data-roster-key]) are excluded.
 */
const STYLE_ID = 'hermes-session-unread-alert-style'
const ROW = '.row-hover:has(.hover-marquee):not([data-roster-key]):not(:has([data-roster-key])):has([role="status"][class*="bg-(--ui-success)"])'
const CSS = `
${ROW} {
  background: color-mix(in srgb, var(--ui-success, #22c55e) 24%, transparent) !important;
  box-shadow: inset 5px 0 0 var(--ui-success, #22c55e) !important;
  border-radius: 10px !important;
}
${ROW} .hover-marquee { font-weight: 700 !important; }
${ROW} [role="status"][class*="bg-(--ui-success)"] {
  transform: scale(1.7); pointer-events: none;
  animation: hsua-pulse 1.6s ease-in-out infinite;
}
@keyframes hsua-pulse {
  0%, 100% { box-shadow: 0 0 0 0 color-mix(in srgb, var(--ui-success, #22c55e) 70%, transparent); }
  50% { box-shadow: 0 0 0 6px transparent; }
}
@media (prefers-reduced-motion: reduce) { ${ROW} [role="status"] { animation: none !important; } }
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
