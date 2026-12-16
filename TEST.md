# CalculateAnything test guide

Run the automated suite and manual checks in this guide before pushing changes to `main`.

## Automated tests

Run the Node test suite from the repository root. Node.js 18 or newer is required.

```sh
node test.mjs
```

You should see `Summary: 10/10 passed` with exit code `0`.

The script in `test.mjs` verifies four areas:

- `math-engine.js` evaluation across `COMP`, `CMPLX`, `BASE-N`, electrical functions (`∥`, `XL`, `XC`, `f0`, `dB`), exact fractions, and `ENG` SI prefixes.
- `navigation.js` state transitions on `window.AppNav`, lazy loading of `#desmos-frame`, iframe preservation across page switches, `Escape` closing, touch swipe gestures, and `reloadGraph()`.
- `index.html` and `app.js` integration contracts for `#nav-slide-tab`, `#nav-drawer`, `#desmos-frame`, and the `keydown` page guard.
- Source cleanliness with zero third-party calculator trademark strings.

Run syntax checks on every JavaScript file when editing scripts directly.

```sh
node --check math-engine.js
node --check navigation.js
node --check app.js
```

## Desmos embed availability check

Verify that Desmos returns HTTP 200 without frame-blocking headers before troubleshooting a blank iframe.

```sh
curl -s -D - -o /dev/null "https://www.desmos.com/calculator" | grep -iE "HTTP/|x-frame|content-security"
```

You should see `HTTP/1.1 200 OK` (or `HTTP/2 200`) with no `X-Frame-Options` header and no `frame-ancestors` directive.

## Manual browser checks

Start a local static server from the repository root and open `http://127.0.0.1:4173/`.

### Top-left slide tab and drawer

1. Load the page on desktop (`1280x800`). Confirm `#page-calculator` is visible, `#page-graph` is hidden, and `#nav-slide-tab` sits at the top-left edge with `aria-expanded="false"`.
2. Inspect `#desmos-frame` in DevTools before opening the graph page. Confirm it has no `src` attribute yet.
3. Click `#nav-slide-tab`. Confirm `#nav-drawer` slides in from the left, `#nav-slide-tab` updates to `aria-expanded="true"`, and both navigation buttons appear.
4. Press `Escape` or click the backdrop. Confirm `#nav-drawer` slides closed and no element blocks clicks on `#nav-slide-tab`.

### Graphing calculator page (Desmos)

1. Open `#nav-slide-tab` and click **เขียนกราฟ (Desmos)**. Confirm `#nav-drawer` closes, `#page-calculator` hides, and `#page-graph` fills the viewport.
2. Wait for `#graph-loading` to hide. Confirm `https://www.desmos.com/calculator` renders inside `#desmos-frame` with zero console errors.
3. Type an equation such as `y = sin(x)` inside Desmos. Confirm the curve plots and typing digits or operators does not trigger calculator keypad input.
4. Click `#btn-reload-graph`. Confirm `#graph-loading` appears while reloading and hides once Desmos finishes loading.
5. Click the external link button in `.graph-toolbar`. Confirm `https://www.desmos.com/calculator` opens in a new tab.
6. Switch back to **เครื่องคิดเลขวิทยาศาสตร์** and then return to **เขียนกราฟ (Desmos)**. Confirm `#desmos-frame` keeps its loaded state without reloading from scratch.

### Scientific and electrical calculator checks

| Case | Mode | Input | Expected result |
| --- | --- | --- | --- |
| Operator precedence | `COMP` | `2+3×4=` | `14` |
| Parallel resistors | `COMP` | `100` `SHIFT` `hyp` `100` `=` | `50` |
| Trigonometric sum | `COMP` (`DEG`) | `sin(30)+cos(60)=` | `1` |
| Exact fraction toggle | `COMP` | `3÷4=` then `S⇔D` | `3/4` then `0.75` |
| Engineering prefix | `COMP` | `4700=` then `ENG` | `4.7×10^3` with `ENG (k)` |
| Complex polar conversion | `CMPLX` | `3+4i=` then `S⇔D` | `5∠53.13010235` |
| Bitwise hex logic | `BASE-N` (`HEX`) | `FF` `SHIFT` `4` (`and`) `0F` `=` | `F` |

### Mobile viewport checks (`390x844`)

1. Switch DevTools to `390x844` on the calculator page. Confirm `#nav-slide-tab` (`x: 0..34`) does not overlap `.brand-logo` (`x >= 44`) and the page has zero horizontal or vertical overflow.
2. Swipe right starting within `28px` of the left screen edge. Confirm `#nav-drawer` slides open.
3. Swipe left across `#nav-drawer`. Confirm `#nav-drawer` closes.
4. Switch to **เขียนกราฟ (Desmos)**. Confirm `#nav-slide-tab` does not overlap `.graph-title-text`, `.graph-shell` fills `390x844` edge-to-edge, and the Desmos canvas stays interactive on touch.
