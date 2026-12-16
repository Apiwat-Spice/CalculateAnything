# CalculateAnything

CalculateAnything is a zero-build static web application built with HTML, CSS, and JavaScript. It combines a scientific and electrical engineering calculator, a Desmos graphing studio, and nine fitness and health calculators in one mobile-first interface.

Live demo: https://apiwat-spice.github.io/CalculateAnything/

## Features

### Unified navigation, themes, and languages

- Top navigation bar and left slide-out drawer (`#nav-drawer`) switch across three tool pages.
- Touch swipe from the left screen edge opens the slide drawer on mobile devices.
- Three built-in themes (**Dark**, **Light**, and **Latte**) persist in `localStorage`.
- Full Thai (`TH`) and English (`EN`) localization updates labels, menus, and Desmos UI without reloading the page.

### Scientific and electrical calculator

- `COMP` mode evaluates expressions with a custom recursive-descent parser in `math-engine.js` (no `eval`), supporting implicit multiplication, trigonometry and hyperbolic functions (`DEG`, `RAD`, `GRAD`), logarithms (`log`, `ln`, `logₐb`), roots, factorials, `nPr`, `nCr`, `Pol`, `Rec`, `° ' "`, exact fraction toggling (`S⇔D`), and engineering notation (`ENG`) with SI prefixes (`f` through `P`).
- `CMPLX` mode handles complex arithmetic, phasors (`a+bi` and `r∠θ`), `Abs`, `arg`, `Conjg`, `ReP`, and `ImP`.
- `BASE-N` mode evaluates 32-bit signed integers in `DEC`, `HEX`, `BIN`, and `OCT` with `and`, `or`, `xor`, `not`, and `neg`.
- Electrical utilities include parallel resistance and impedance (`∥`), inductive reactance (`XL`), capacitive reactance (`XC`), resonant frequency (`f0`), decibel conversion (`dB`, `dBp`), physics constants (`CONST`), and unit conversions (`CONV`).
- Variable memory (`A` through `F`, `X`, `Y`, `M`, `Ans`), cursor editing with the 4-way `REPLAY` pad, calculation history, and physical keyboard shortcuts.

### Graphing studio (Desmos API)

- Uses the official Desmos v1.11 JavaScript API mounted directly in `#desmos-mount` with no account login or website navigation chrome.
- Switches across four modes (**2D Graph**, **3D Graph**, **Geometry**, and **Scientific**) while preserving expressions per mode.
- Synchronizes dark mode (`invertedColors`) and language (`th` and `en`) with the app preferences.
- Note: `desmos-studio.js` uses the public Desmos trial API key for development and demo use. Replace `DESMOS_SCRIPT_URL` in `desmos-studio.js` with your own key for commercial production deployments.

### Fitness and health calculators

All nine calculators run offline using standard clinical formulas and UTC date arithmetic in `health-engine.js`:

- **BMI**: WHO categories, healthy weight range, BMI Prime, and Ponderal Index.
- **Calorie (TDEE)**: Mifflin-St Jeor, Revised Harris-Benedict, and Katch-McArdle equations with maintenance, weight loss, and weight gain targets.
- **BMR**: Basal metabolic rate with a six-level activity multiplier table.
- **Body Fat**: U.S. Navy circumference method, Deurenberg BMI estimate, ACE categories, fat mass, and lean body mass.
- **Ideal Weight**: Robinson (1983), Miller (1983), Devine (1974), Hamwi (1964), and healthy BMI range.
- **Pace**: Solves for pace, total time, or distance in `km` or `mi` with 5K, 10K, Half Marathon, and Marathon splits.
- **Pregnancy**: Gestational age in weeks and days, trimester, progress percentage, and estimated due date from LMP, due date, conception date, or ultrasound.
- **Conception**: Estimated conception date with most probable and possible fertile windows.
- **Due Date**: Estimated due date from LMP, conception date, IVF transfer day (Day 3 or Day 5), or ultrasound.

## Run locally

Open `index.html` directly in a browser, or serve the repository root with any static server.

```sh
npx serve .
```

You can also run a quick static server with Node.js or Python:

```sh
python -m http.server 4173
```

Open `http://127.0.0.1:4173/` in your browser.

## Project structure

| File | Role |
| --- | --- |
| `index.html` | App shell, unified navbar, slide drawer, calculator keypad, Desmos mount, and health workspace |
| `styles.css` | Dark, Light, and Latte theme tokens, hardware keypad layout, and mobile responsive rules |
| `preferences.js` | Theme switcher, `TH`/`EN` localization dictionary, and `localStorage` persistence (`window.AppPrefs`) |
| `math-engine.js` | Recursive-descent parser for `COMP`, `CMPLX`, `BASE-N`, fractions, and `ENG` formatting (`window.CalcEngine`) |
| `app.js` | Scientific calculator UI controller, LCD menus, cursor editing, history, and keyboard bindings |
| `desmos-studio.js` | Lazy Desmos v1.11 JS API loader and 4-mode studio controller (`window.DesmosStudio`) |
| `health-engine.js` | Pure calculation and UTC date functions for all nine health tools (`window.HealthEngine`) |
| `health-studio.js` | Interactive form and result renderer for the nine health calculators (`window.HealthStudio`) |
| `navigation.js` | Three-page switcher, slide drawer state, and mobile edge-swipe gestures (`window.AppNav`) |
| `test.mjs` | Zero-dependency Node.js automated verification script |
| `TEST.md` | Automated and manual browser verification guide |

## Testing

Run the automated test suite with Node.js 18 or newer:

```sh
node test.mjs
```

Expected output: `Summary: 13/13 passed`. See [TEST.md](TEST.md) for manual desktop, mobile, and Desmos verification steps.
