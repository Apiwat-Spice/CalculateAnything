# CalculateAnything test guide

Run the automated suite and manual checks in this guide before pushing changes to `main`.

## Automated tests

Run the Node test suite from the repository root. Node.js 18 or newer is required.

```sh
node test.mjs
```

You should see `Summary: 10/10 passed` with exit code `0`.

The script in `test.mjs` checks five areas:

- `math-engine.js` evaluation across `COMP`, `CMPLX`, `BASE-N`, electrical functions (`∥`, `XL`, `XC`, `f0`, `dB`), exact fractions, and `ENG` SI prefixes.
- `preferences.js` state transitions for the three themes (`dark`, `light`, `latte`), Thai and English switching (`th`, `en`), `localStorage` persistence, and complete translation key coverage across `index.html` and `app.js`.
- `desmos-studio.js` lazy loading of the Desmos v1.11 JS API into `#desmos-mount`, switching across all four calculation modes (`graph2d`, `graph3d`, `geometry`, `scientific`), live theme and language synchronization, and mode reset.
- `navigation.js` synchronization across `#nav-drawer` and `#app-navbar`, `Escape` closing, and touch swipe handlers.
- Source contracts confirming zero `<iframe>` embeds to the Desmos login website and zero third-party calculator trademarks.

Run syntax checks on every JavaScript file after direct edits.

```sh
node --check preferences.js
node --check desmos-studio.js
node --check navigation.js
node --check math-engine.js
node --check app.js
```

## Desmos API endpoint check

Verify that the Desmos v1.11 JS API resolves with HTTP 200 before debugging network issues.

```sh
curl -sL -o /dev/null -w "%{http_code} %{url_effective}\n" "https://www.desmos.com/api/v1.11/calculator.js?apiKey=dcb31709b452b1cf9dc26972add0fda6"
```

You should see `200` with a resolved `calculator.js` URL.

## Manual browser checks

Start a local static server from the repository root and open `http://127.0.0.1:4173/`.

### Unified navbar, themes, and language

1. Load the app on desktop (`1280x800`). Confirm `#app-navbar` displays `#nav-slide-tab`, **CalculateAnything**, the page tabs, three theme swatches, and `#btn-lang` with zero console errors.
2. Click each theme swatch (**Light**, **Dark**, **Latte**). Confirm `html[data-theme]` updates, calculator keys and secondary labels stay legible on all three themes, and reloading the page preserves the selected theme.
3. Click `#btn-lang`. Confirm `html[data-lang]` toggles between `th` and `en`, the navbar, slide drawer, history drawer, and guide drawer update immediately, and opening `MODE` on the calculator shows localized menu items.
4. Click `#nav-slide-tab`. Confirm `#nav-drawer` slides open from the left with page buttons, labeled theme buttons, and language buttons, and closes on `Escape` or backdrop click.

### Desmos graphing studio

1. Switch to **เขียนกราฟ** (**Graphing**). Confirm `#graph-loading` hides and Desmos renders directly inside `#desmos-mount` with zero login, sign-up, or Desmos website header bars.
2. Switch across all four calculation tabs in `.graph-modebar` (**2D กราฟ**, **3D กราฟ**, **เรขาคณิต**, **วิทยาศาสตร์**). Confirm each calculator mounts without showing `#graph-error` or console errors.
3. Plot `y = sin(x)` in **2D กราฟ**, switch to **3D กราฟ**, and return to **2D กราฟ**. Confirm the expression state returns intact.
4. Click `#btn-reset-graph`. Confirm the active calculation workspace clears.
5. Switch themes while viewing **2D กราฟ**. Confirm **Dark** activates `dcg-inverted-colors`, **Light** uses bright surfaces, and **Latte** applies the warm studio tint.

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

1. Switch DevTools to `390x844` on the calculator page under **Latte** theme. Confirm `#app-navbar` (`height: 44px`) and `.calculator` (`height: 800px`) fit inside `390x844` with zero horizontal or vertical overflow.
2. Swipe right from within `28px` of the left screen edge to open `#nav-drawer`, and swipe left across `#nav-drawer` to close it.
3. Switch to **เขียนกราฟ** on `390x844`. Confirm `#app-navbar`, `.graph-modebar`, and `#desmos-mount` fill `390x844` cleanly with zero overflow and zero login bars.
