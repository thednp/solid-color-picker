# Solid ColorPicker ![solid-js version](https://img.shields.io/badge/solid--js-2.0.4-brightgreen) ![@solidjs/web version](https://img.shields.io/badge/@solidjs/web-2.0.4-brightgreen) ![typescript version](https://img.shields.io/badge/typescript-7.0.2-brightgreen)

[<img width="100%" src="banner.svg" alt="solid-color-picker">](https://thednp.github.io/solid-color-picker)

[![Coverage Status](https://coveralls.io/repos/github/thednp/solid-color-picker/badge.svg)](https://coveralls.io/github/thednp/solid-color-picker)
[![ci](https://github.com/thednp/solid-color-picker/actions/workflows/ci.yml/badge.svg)](https://github.com/thednp/solid-color-picker/actions/workflows/ci.yml)
[![Npm Version](https://img.shields.io/npm/v/@thednp/solid-color-picker)](https://www.npmjs.com/package/@thednp/solid-color-picker)

A feature-rich, WAI-ARIA-compliant color picker for Solid 2, written in
TypeScript and based on
[ColorPicker](https://github.com/thednp/color-picker).

## Demo

[Live Demo](https://thednp.github.io/solid-color-picker)

## Highlights

- Solid 2 component with Solid and `@solidjs/web` peer dependencies.
- HEX, RGB, HSL, HWB, HSV, LAB, LCH, OKLAB, and OKLCH display formats.
- CSS Color 4 output for every supported format except HSV.
- HEX3, HEX4, HEX6, and HEX8 input support.
- Built-in accessibility labels in Arabic, Chinese, English, French, German,
  Japanese, Korean, Polish, Portuguese, Romanian, Russian, and Spanish.
- Keyboard, pointer, and touch controls with automatic dropdown positioning.
- Right-to-left language support.
- Vite-Plus build and Vitest browser test tooling.

## Installation

### npm

```bash
npm install @thednp/solid-color-picker
```

### pnpm

```bash
pnpm add @thednp/solid-color-picker
```

### Bun

```bash
bun add @thednp/solid-color-picker
```

### Vite-Plus (`vp`)

```bash
vp install @thednp/solid-color-picker
```

## Usage

```tsx
import { DefaultColorPicker } from "@thednp/solid-color-picker";
import "@thednp/solid-color-picker/style.css";

function App() {
  return <DefaultColorPicker value="rgb(37 84 189)" onChange={(color) => console.log(color)} />;
}
```

`onChange` receives a CSS Color 4 value in the selected format. The `hex`
format emits a hexadecimal value, RGB emits `rgb(...)`, HSL emits `hsl(...)`,
HWB emits `hwb(...)`, LAB emits `lab(...)`, LCH emits `lch(...)`, OKLAB emits
`oklab(...)`, and OKLCH emits `oklch(...)`. HSV uses `hsv(...)` because it has
no CSS Color 4 syntax.

### Stylesheets

The component ships two stylesheets, they are published as they are written and
never bundled into the JavaScript.

| Export                                     | Description                                               |
| ------------------------------------------ | --------------------------------------------------------- |
| `@thednp/solid-color-picker/style.css`     | The default, left-to-right stylesheet.                    |
| `@thednp/solid-color-picker/style.rtl.css` | The right-to-left stylesheet, it imports the default one. |

Import the stylesheet once in your application entry point:

```tsx
import { DefaultColorPicker } from "@thednp/solid-color-picker";
import "@thednp/solid-color-picker/style.css";
```

For a right-to-left application import the RTL stylesheet instead, it imports
the default stylesheet on its own:

```tsx
import "@thednp/solid-color-picker/style.rtl.css";
```

## Props

| Prop            | Type                      | Description                            |
| --------------- | ------------------------- | -------------------------------------- |
| `id`            | `string`                  | Input and dropdown element identifier. |
| `value`         | `string`                  | Initial CSS color value.               |
| `theme`         | `"light" \| "dark"`       | Picker theme.                          |
| `lang`          | `SupportedLanguage`       | Built-in locale selection.             |
| `format`        | `SupportedFormat`         | Initial display and output format.     |
| `class`         | `string`                  | Additional picker class names.         |
| `placeholder`   | `string`                  | Custom input placeholder.              |
| `onChange`      | `(color: string) => void` | Valid color change callback.           |
| `colorPresets`  | `ColorPresets`            | Generated palette configuration.       |
| `colorKeywords` | `ColorKeywords`           | Named color shortcuts.                 |
| `locale`        | `LanguagePack`            | Custom or overridden locale labels.    |

Changing `format` preserves the current color and updates the text field and
numeric form. The callback is not emitted for a format-only change.

## Development

The repository uses the pnpm workspace catalogs, install the dependencies with
Vite-Plus or pnpm, `npm install` is not supported.

```bash
vp install
vpx playwright install chromium
vp check
vp test
vp pack
vp run check:dist
vp run build:docs
```

The test suite runs in a real Chromium browser. The `install-browser` script
downloads it and `pnpm test` runs it before the suite, a missing browser makes
the suite report every coverage threshold as unmet because no test runs.

The published bundles keep Solid and runtime dependencies external. All
non-map distribution files are checked for coverage-only annotations before a
release.

## License

**Solid Color Picker** is released under the
[MIT License](https://github.com/thednp/solid-color-picker/blob/master/LICENSE).
