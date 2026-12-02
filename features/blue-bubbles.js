/**
 * Blue Bubbles — iMessage-style blue, rounded bubble for the user's own
 * messages in the Hermes desktop chat. Agent replies are left as-is.
 *
 * Pure CSS injection; no UI contributions. Hot-reloads on save.
 */

const ID = 'blue-bubbles'
const STYLE_ID = 'hermes-blue-bubbles-style'

const CSS = `
/* Hermes' own sticky prompt, long-prompt clamp and clip are left untouched:
   your bubble sticks at the top and long prompts collapse as in stock Desktop. */
/* ChatGPT-style: your bubble hugs its text and sits on the right, capped at
   ~70% of the column; bot replies keep the full width. */
[data-slot="aui_user-message-root"] .composer-human-message {
  width: fit-content !important;
  max-width: min(70%, 680px) !important;
  margin-left: auto !important;
  margin-right: 0 !important;
}
/* Your messages: solid iMessage blue, white text, rounded "cup" corners
   (round on top, bottom-right tucked like a speech tail). */
[data-slot="aui_user-message-root"] .composer-human-message {
  background: #1f8fff !important;
  border-color: #1f8fff !important;
  color: #ffffff !important;
  border-radius: 18px 18px 6px 18px !important;
  padding: 10px 14px !important;
  --user-bubble-keep: 100%;
}
[data-slot="aui_user-message-root"] .composer-human-message:hover {
  border-color: #4aa3ff !important;
}
/* Keep everything inside readable on blue. */
[data-slot="aui_user-message-root"] .composer-human-message,
[data-slot="aui_user-message-root"] .composer-human-message * {
  color: #ffffff;
}
[data-slot="aui_user-message-root"] .composer-human-message a {
  color: #e6f2ff;
  text-decoration: underline;
}
[data-slot="aui_user-message-root"] .composer-human-message code,
[data-slot="aui_user-message-root"] .composer-human-message pre {
  background: rgba(255, 255, 255, 0.18) !important;
  color: #ffffff !important;
}
/* Muted message times (moved here from quiet-message-time): soft white on your
   blue bubble, muted foreground on assistant replies. Color only. */
[data-slot="aui_user-message-root"] time { color: rgba(255, 255, 255, 0.7) !important; }
[data-slot="aui_msg-actions"] time { color: var(--muted-foreground, rgba(128,128,128,.8)) !important; }
`

function inject() {
  let el = document.getElementById(STYLE_ID)
  if (!el) {
    el = document.createElement('style')
    el.id = STYLE_ID
    document.head.appendChild(el)
  }
  el.textContent = CSS
}

export default {
  id: ID,
  name: 'Blue Bubbles',
  register(ctx) {
    inject()
    return () => document.getElementById(STYLE_ID)?.remove()
  }
}
