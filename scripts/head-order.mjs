// The head script that applies the saved display preferences (assets/js/display-prefs.js) is
// moved by the build to the end of <head>, after the stylesheets Vite injects there.
//
// Written where the partial puts it (src/partials/meta-common.html), it came before those
// stylesheets, and Chrome only requested the CSS once the script had arrived: one more round
// trip before the first paint on a slow connection. At the end of <head> it still runs before
// the first paint (a classic script there waits for the stylesheets above it, and the page
// cannot be drawn before them either).
//
// Used by vite.config.js (build only: in `npm run dev` the order makes no difference).

const DISPLAY_PREFS_TAG = /[ \t]*<script\b[^>]*\bsrc="[^"]*assets\/js\/display-prefs\.js"[^>]*><\/script>[ \t]*\r?\n?/

export function displayPrefsAfterStylesheets(html) {
  const match = html.match(DISPLAY_PREFS_TAG)
  const headEnd = html.indexOf('</head>')
  if (!match || headEnd === -1 || match.index > headEnd) return html
  const tag = match[0].trim()
  const without = html.slice(0, match.index) + html.slice(match.index + match[0].length)
  return without.replace('</head>', `  ${tag}\n</head>`)
}

export function displayPrefsAfterStylesheetsPlugin() {
  return {
    name: 'display-prefs-after-stylesheets',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler: displayPrefsAfterStylesheets,
    },
  }
}
