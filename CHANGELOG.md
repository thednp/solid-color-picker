# Changelog

All the notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.0] - 2026-12-06

### Added

- The **HSV**, **LAB**, **LCH**, **OKLAB** and **OKLCH** color formats, the
  `format` option accepts them, every format has its own numeric form.
- The **two published stylesheets**, `./style.css` and `./style.rtl.css`, they
  are copied verbatim from `@thednp/color-picker` into `dist/css` and are never
  bundled into the JavaScript.
- A single declarative color format registry, `src/util/colorFormats.ts`, it
  drives the parsing, the serialization, the numeric form and the ARIA labels
  of the nine formats.
- The **CSS Color 4** serialization for every format, `rgb(255 0 0)`,
  `hsl(0deg 100% 50%)`, `hwb(0deg 0% 0%)`, `lab(54.29054 80.80493 69.89096)`,
  `lch(37.57558 62.88644 283.98639deg)`, `oklab(0.4786 -0.02051 -0.17221)`,
  `oklch(0.4786 0.17343 263.20921deg)`. The `hsv` format is the only
  exception, it is not a CSS color function, it uses `hsv(h s% v% / a%)`.
- The `brightnessLabel`, `chromaLabel`, `aLabel` and `bLabel` labels in the
  twelve locale packs.
- The `CHANGELOG.md` file and the `AGENTS.md` repository guidance with the
  publish check.
- The `scripts/check-dist.mjs` build guard, it validates the published files,
  the export targets and the absence of the coverage markers in the
  distribution.
- The GitHub release workflow, the release is published to npm with
  provenance and the OIDC permissions.

### Changed

- The component is a **Solid 2** component now, the `solid-js` peer dependency
  is `^2.0.4` and `@solidjs/web` is a peer dependency too.
- The build tooling is **Vite-Plus** now, `vite-plus` replaces `tsup` and
  `tsup-preset-solid`, and `@solidjs/vite-plugin` with `unplugin-solid`
  replace `vite-plugin-solid`.
- The tests run on **Vitest 5** with the Playwright browser provider, the
  test files import the `vite-plus/test` entry point.
- The color dependency is **@thednp/color v2** now, the picker keeps a single
  canonical `Color` instance and the selected format controls the display, the
  numeric form and the serialization only.
- The `onChange` callback is called for the emitted value changes only, the
  format switches and the initial render stay silent.
- The color values are parsed with the Color v2 matchers, the HEX3, HEX4,
  HEX6 and HEX8 inputs are accepted.
- The version is `0.1.0` now, the previous published release was `0.0.14`.
- The demo is a private Solid 2 workspace, it lists the nine formats and the
  decorative background is fixed to the viewport while the page scrolls.
- The CI, the CodeQL and the badge workflows run on Node 24 with the pinned
  `voidzero-dev/setup-vp@v1.22.0` action, the Playwright Chromium is
  installed for the browser tests.
- The documentation build outputs to `docs/app`, the `serve` script previews
  the built documentation.
- The README documents the installation with npm, pnpm, Bun and Vite-Plus, in
  this order.

### Fixed

- The invalid input is ignored, the last valid color is kept, the invalid
  text is not coerced to black anymore.
- The closing of the dropdowns restores the last valid color.
- The blur event without a related target dismisses the dropdown, the focus
  can leave the picker without leaving it open.
- The invalid color keywords are ignored, only the valid ones are applied.
- The published files have no coverage markers, the coverage-only comments
  are replaced with whitespace so the source map offsets stay valid.

### Removed

- The **Deno** tooling, the `deno fmt` and `deno lint` scripts and the Deno
  setup action of the CI workflow are gone.
- The **local stylesheet**, `src/components/color-picker.css` is gone, the
  shared `@thednp/color-picker` stylesheets are the single source of truth and
  they carry the `theme="light"` rules.
- The `tsup` and `tsup-preset-solid` dependencies and the `tsup.config.ts`
  file, the Vite-Plus pack configuration replaces them.
- The `vitest.config.ts` and `vitest.config-ui.ts` files, the Vite-Plus
  configuration replaces them.
- The `jsdom`, `@testing-library/jest-dom`, `concurrently` and `gh-pages`
  dependencies, the browser tests run in Chromium with Playwright and the
  documentation is deployed with the GitHub Pages action.
- The `vite-solid-svg` plugin, the demo renders the local SVG sources with a
  trusted inline component.
- The `.npmignore` file, the `files` field of the `package.json` is used.

[Unreleased]: https://github.com/thednp/solid-color-picker/compare/0.1.0...HEAD
[0.1.0]: https://github.com/thednp/solid-color-picker/compare/0.0.14...0.1.0
