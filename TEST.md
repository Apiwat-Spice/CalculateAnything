# CalculateAnything test guide

Run the automated suite and manual checks in this guide before pushing changes to `main`.

## Automated tests

Run the Node test suite from the repository root. Node.js 18 or newer is required.

```sh
node test.mjs
```

You should see `Summary: 13/13 passed` with exit code `0`.

The script in `test.mjs` checks six areas:

- `math-engine.js` evaluation across `COMP`, `CMPLX`, `BASE-N`, electrical functions (`∥`, `XL`, `XC`, `f0`, `dB`), exact fractions, and `ENG` SI prefixes.
- `health-engine.js` clinical calculations across all nine Fitness and Health calculators (`BMI`, `BMR`, `Calorie/TDEE`, `Body Fat`, `Ideal Weight`, `Pace`, `Pregnancy`, `Conception`, `Due Date`) using UTC date arithmetic.
- `preferences.js` state transitions for the three themes (`dark`, `light`, `latte`), Thai and English switching (`th`, `en`), `localStorage` persistence, and complete translation key coverage across `index.html`, `app.js`, and `health-studio.js`.
- `desmos-studio.js` lazy loading of the Desmos v1.11 JS API into `#desmos-mount`, switching across all four calculation modes (`graph2d`, `graph3d`, `geometry`, `scientific`), live theme and language synchronization, and mode reset.
- `navigation.js` synchronization across all three tool pages (`calculator`, `graph`, `health`) in `#nav-drawer` and `#app-navbar`.
- Source contracts confirming zero `<iframe>` embeds and zero third-party calculator brand strings.

Run syntax checks on every JavaScript file after direct edits.

```sh
node --check preferences.js
node --check desmos-studio.js
node --check health-engine.js
node --check health-studio.js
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

1. Load the app on desktop (`1280x800`). Confirm `#app-navbar` displays `#nav-slide-tab`, **CalculateAnything**, three page tabs (**เครื่องคิดเลข**, **เขียนกราฟ**, **แคลอรี่**), three theme swatches, and `#btn-lang` with zero console errors.
2. Click each theme swatch (**Light**, **Dark**, **Latte**). Confirm `html[data-theme]` updates across all three tool pages and reloading preserves the selected theme.
3. Click `#btn-lang`. Confirm `html[data-lang]` toggles between `th` and `en`, translating the navbar, slide drawer, calculator LCD menus, Desmos controls, and all nine health calculators without resetting numeric inputs.
4. Click `#nav-slide-tab`. Confirm `#nav-drawer` slides open from the left with all three tool pages, labeled theme buttons, and language buttons, and closes on `Escape` or backdrop click.

### Desmos graphing studio

1. Switch to **เขียนกราฟ** (**Graphing**). Confirm `#graph-loading` hides and Desmos renders directly inside `#desmos-mount` with zero login, sign-up, or Desmos website header bars.
2. Switch across all four calculation tabs in `.graph-modebar` (**2D กราฟ**, **3D กราฟ**, **เรขาคณิต**, **วิทยาศาสตร์**). Confirm each calculator mounts without showing `#graph-error` or console errors.
3. Plot `y = sin(x)` in **2D กราฟ**, switch to **3D กราฟ**, and return to **2D กราฟ**. Confirm the expression state returns intact.
4. Click `#btn-reset-graph`. Confirm the active calculation workspace clears.

### Fitness and health calculators

1. Switch to **แคลอรี่** (**Health**). Confirm all nine sub-tool pills appear in `.health-tool-bar`: **BMI**, **แคลอรี่ (TDEE)**, **BMR**, **ไขมันร่างกาย**, **น้ำหนักเหมาะสม**, **เพซวิ่ง**, **อายุครรภ์**, **วันปฏิสนธิ**, and **กำหนดคลอด**.
2. Verify representative calculations against the reference table below.

| Tool | Sample input | Expected output |
| --- | --- | --- |
| BMI | `70` kg, `175` cm | `22.9 kg/m²` (Normal), healthy range `56.7 - 76.6 kg` |
| Calorie (TDEE) | Male, age `28`, `70` kg, `175` cm, Moderate (`×1.465`), Mifflin-St Jeor | Maintenance `2,430 kcal/day`, BMR `1,659 kcal/day` |
| BMR | Male, age `28`, `70` kg, `175` cm, Mifflin-St Jeor | `1,659 kcal/day` with 6 activity multipliers |
| Body Fat | Male, age `28`, `70` kg, `175` cm, neck `38` cm, waist `82` cm | `14.5%` (Fitness), fat mass `10.2 kg`, lean mass `59.8 kg` |
| Ideal Weight | Male, `175` cm | Robinson `68.9 kg`, Miller `68.7 kg`, Devine `70.5 kg`, Hamwi `72.0 kg` |
| Pace | Distance `10` km, Time `50:00` | `5:00 /km`, `8:03 /mi`, `12.00 km/h` |
| Pregnancy | LMP `2026-01-01`, 28-day cycle | Due `2026-10-08`, Conception `2026-01-15` |
| Conception | Due date `2026-10-08` | Conception `2026-01-15`, most probable `2026-01-13` to `2026-01-17` |
| Due Date | IVF Day 5 transfer `2026-01-20` | Due `2026-10-08`, Conception `2026-01-15` |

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

1. Switch DevTools to `390x844` under **Latte** theme across all three pages (**Calculator**, **Graphing**, **Health**). Confirm zero horizontal overflow on `html` and `body`.
2. Swipe right from within `28px` of the left screen edge to open `#nav-drawer`, and swipe left across `#nav-drawer` to close it.
3. On **Health**, scroll `.health-tool-bar` horizontally across all nine pills and confirm dropdowns, inputs, and result cards remain legible inside `390x844`.
