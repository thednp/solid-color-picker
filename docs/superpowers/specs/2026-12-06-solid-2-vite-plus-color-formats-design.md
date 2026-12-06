# Solid 2 / Vite-Plus modernization design

**Date:** 2026-12-06
**Status:** Approved
**Approach:** Big-bang rewrite

## Objective

Modernize `@thednp/solid-color-picker` as one coherent rewrite that:

- adopts Vite-Plus `1.9.0` and Vitest `5.1.2`;
- migrates the library and demo to Solid 2;
- upgrades to ColorPicker `3.0.0`, Color `2.0.1`, and Shorty `2.1.0`;
- supports HEX, RGB, HSL, HWB, HSV, LAB, LCH, OKLAB, and OKLCH;
- emits CSS Color 4 values;
- keeps the demo background covered while scrolling;
- publishes distribution files without Istanbul or other coverage comments;
- adds modern CI and a release-triggered, provenance-enabled npm publish workflow.

The rewrite must preserve the user-owned uncommitted changes in `package.json` and `banner.svg`.

## Migration boundary

The existing `DefaultColorPicker` component remains the public API boundary. Consumer-facing props keep their current names and meanings. Internal prop shapes may adopt Solid 2 value semantics.

The following are replaced as one unit:

- Solid 1 reactivity, context, JSX, ref, and prop patterns;
- the current four-format picker form;
- tsup, standalone Vitest, standalone Vite, and Deno tooling;
- the example application's build setup and format controls;
- package exports, build scripts, and distribution policy;
- CI, CodeQL, and badge workflows;
- the missing npm publish workflow.

The rewrite does not introduce unrelated themes, picker modes, API redesigns, or features.

## Architecture

### Root library package

The root package uses a single `vite.config.ts` containing Vite-Plus formatting, linting, test, staging, and pack configuration. It replaces:

- `tsup.config.ts`;
- `vitest.config.ts`;
- the obsolete `vitest.config-ui.ts` script/reference.

Solid is migrated to:

- `solid-js` `2.0.4`;
- `@solidjs/web` `2.0.4`;
- `@solidjs/vite-plugin` `3.0.1`.

Solid 2 migrations include:

- `solid-js/web` imports moving to `@solidjs/web`;
- JSX types moving to `@solidjs/web`;
- `Context.Provider` becoming the context provider component itself;
- `Suspense` becoming `Loading` where an async boundary is useful;
- `on(...)` becoming the compute phase of a two-argument `createEffect`;
- value props instead of accessor props;
- callback refs and local imperative state;
- `dynamic(...)` instead of the manual component switch;
- `omit(...)` instead of `splitProps(...)`;
- `flush()` at synchronous test and imperative boundaries where Solid 2 requires it.

### Internal component boundaries

1. `DefaultColorPicker` owns public state, input parsing, format changes, and `onChange` emission.
2. `PickerDropdown` owns visual controls and delegates the format form to a dynamic component.
3. `MenuDropdown` owns presets and color keywords.
4. A typed color-format registry owns all nine formats and their metadata.
5. Locale packs supply labels, including the new component labels.

## Color format model

### Canonical state

The picker maintains one canonical Color v2 instance. The selected format controls display, numeric form population, and serialization only. Changing formats preserves the underlying color.

### Supported UI formats

| Format | Components | Serializer |
|---|---|---|
| HEX | one text field | hexadecimal, shorthand when lossless |
| RGB | R, G, B, alpha | `toRgbCSS4String()` |
| HSL | hue, saturation, lightness, alpha | `toHslCSS4String()` |
| HWB | hue, whiteness, blackness, alpha | `toHwbString()` |
| HSV | hue, saturation, brightness, alpha | `hsv(h s% v% / a%)` |
| LAB | lightness, A, B, alpha | `toLabString()` |
| LCH | lightness, chroma, hue, alpha | `toLchString()` |
| OKLAB | lightness, A, B, alpha | `toOklabString()` |
| OKLCH | lightness, chroma, hue, alpha | `toOklchString()` |

HEX3, HEX4, HEX6, and HEX8 remain accepted hexadecimal inputs but are not separate UI modes.

HSV has no CSS Color 4 syntax, so it uses the same `hsv(...)` representation as the sibling ColorPicker implementation.

### Registry contract

Each format entry provides:

- a source format identifier;
- a Color v2 conversion accessor;
- component metadata;
- native component ranges, steps, units, and precision;
- a function that constructs a Color from edited values;
- a serializer used by the text input and `onChange`.

### Component ranges

- RGB: `0–255`;
- HSL, HWB, HSV percentage channels: `0–100%`;
- hue: `0–360°`;
- LAB lightness: `0–100`; A/B: `-125–125`;
- LCH lightness: `0–100`; chroma: `0–150`;
- OKLAB lightness: `0–1`; A/B: `-0.4–0.4`;
- OKLCH lightness: `0–1`; chroma: `0–0.4`;
- alpha: `0–100%`, normalized internally to `0–1`.

Precision follows the sibling ColorPicker metadata.

### Editing and validation

- Numeric edits become a format-specific object and are parsed by Color v2.
- Out-of-range values are constrained to the declared range.
- Empty or non-numeric fields do not replace the current color.
- Invalid free-form text remains editable until the picker closes; closing restores the last valid value.
- Switching formats updates the text field and component form from the same canonical color.
- `onChange` runs only after a valid color change, not merely after a format switch.

## Demo

`example/` becomes a private workspace package with its own manifest and TypeScript configuration. It uses `@solidjs/vite-plugin`, Vite-Plus, `@solidjs/web`, Solid 2's `Loading`, and two-phase effects.

The demo retains format, theme, language, palette, custom-keyword, generated-code, copy, and settings features.

The format toolbar exposes all nine formats and remains usable on narrow screens through wrapping or scrolling. The selected format updates the picker, generated code, and output while preserving the current color.

Demo colors and CSS variables use CSS Color 4 output. Deprecated `toRgbString()` calls are replaced by `toRgbCSS4String()`.

### SVG handling

The Solid-1-only `vite-solid-svg` dependency is removed. A small local `InlineSvg` utility imports trusted project-local SVG files as raw text and mounts their markup inline. This preserves the user-owned `banner.svg`, keeps CSS-variable colors working inside SVG assets, and avoids a Solid-1-only dependency.

### Scroll-safe background

The decorative background becomes a fixed viewport layer:

```css
.fill-wrapper {
  position: fixed;
  inset: 0;
  width: 100%;
  height: 100vh;
  overflow: hidden;
  pointer-events: none;
  z-index: 0;
}

.fill {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

header,
main,
footer {
  position: relative;
  z-index: 1;
}
```

The background SVG uses `preserveAspectRatio="xMidYMid slice"` to cover the viewport without letterboxing.

## Distribution and package contract

### Outputs

The Vite-Plus pack configuration produces:

- `dist/index.js`: production compiled Solid ESM;
- `dist/dev.js`: development compiled Solid ESM;
- `dist/index.jsx`: production preserved-JSX ESM;
- `dist/dev.jsx`: development preserved-JSX ESM;
- `dist/index.d.ts`: declarations;
- `dist/index.css`: production CSS;
- `dist/dev.css`: development CSS.

Source maps accompany supported outputs.

The export map keeps `solid`, `development`, `import`, and `types` conditions. The `solid` condition receives an explicit `types` entry so Solid-aware consumers retain declaration resolution.

### Dependencies

Runtime dependencies:

- `@thednp/color` `^2.0.1`;
- `@thednp/color-picker` `^3.0.0`;
- `@thednp/shorty` `^2.1.0`.

Peer dependencies:

- `solid-js` `^2.0.4`;
- `@solidjs/web` `^2.0.4`.

Matching Solid packages are development dependencies. Solid and runtime dependencies remain external to the published bundles.

The existing user-owned manifest changes remain:

- `README.md` and `LICENSE` remain in `files`;
- runtime dependencies remain before development dependencies;
- `packageManager`, `engines`, `browser`, and `typesVersions` remain removed.

Because CSS is shipped, `sideEffects` becomes `["**/*.css"]`.

### Coverage-free distribution policy

Two safeguards enforce the policy:

1. Build-time comment filtering removes annotation comments from JavaScript, CSS, and declarations while retaining legal and JSDoc comments where appropriate.
2. A post-build script scans every emitted JavaScript, CSS, and declaration file and fails on Istanbul, c8, `__coverage__`, or generated `cov_*` markers. Source maps are the only exempt files.

### Scripts and lifecycle

Legacy Deno, tsup, direct Vite, and direct Vitest commands are replaced with Vite-Plus commands. Dedicated scripts cover formatting, linting, type checks, tests, packing, and the distribution scan.

`prepublishOnly` is deterministic:

1. check;
2. pack;
3. scan distribution.

It does not upgrade dependencies, rewrite the manifest, update badges, or rewrite source formatting.

A pnpm workspace file adds Vite-Plus `1.9.0`, Vitest `5.1.2`, matching `@vitest/*` packages, the Vite-Plus core alias and peer overrides, and pnpm build-script approval. The lockfile is regenerated with the selected pnpm/Vite-Plus toolchain.

## Agent release checklist

The repository will contain an `AGENTS.md` with a mandatory **Publish Check** section. Before publishing, an agent must verify all of the following:

- every non-map JavaScript, CSS, and declaration file under `dist` is free of `istanbul ignore`, `c8 ignore`, and other coverage markers;
- `wiki/` when present, `README.md`, `AGENTS.md`, `llms.txt`, and other relevant Markdown documentation match the implemented API and behavior;
- `package.json` contains the intended version bump and current dependency versions;
- all checks and tests pass and coverage meets the configured 100% thresholds;
- GitHub Actions workflows are current and functional;
- CI and publish workflows install Playwright browsers only when `playwright` is declared in the package manifest; because Playwright is a declared development dependency, both workflows install Chromium;
- no Deno tooling or commands remain, including `deno fmt`, `deno lint`, Deno setup actions, or Deno-specific configuration;
- user-facing Markdown installation guides list package managers in this exact order: npm, pnpm, Bun, and Vite-Plus (`vp`);
- the package can be packed and inspected, and the generated tarball contains the expected exports and assets.

The checklist also requires agents to avoid dependency upgrades during publishing, verify the release tag against the manifest version, and confirm npm provenance permissions are present.

## Testing and verification

### Automated tests

The Vitest 5 browser suite uses Playwright Chromium and covers:

- Solid 2 rendering and public component behavior;
- every supported format's component fields, ranges, and serialization;
- HEX3/4/6/8 input acceptance;
- CSS Color 4 output;
- valid and invalid input behavior;
- format switching without color drift;
- presets and color keywords;
- keyboard and pointer interactions;
- locale labels, including new LAB/LCH/OKLAB/OKLCH labels.

Coverage thresholds are configured at 100% for statements, branches, functions, and lines. Any uncovered behavior must be tested or removed through a justified, reviewed simplification; publish checks are not allowed to lower the thresholds.

### Distribution tests

After packing, the distribution scan verifies that every non-map JavaScript, CSS, and declaration file is free of coverage markers. The expected export targets and stylesheet are also checked.

### Browser verification

The built demo is opened in a real browser at the top, middle, and bottom of the page. Verification confirms:

- the fixed background still covers the viewport;
- foreground content remains visible;
- all nine format controls are reachable;
- the picker opens and edits colors in each format;
- the browser console contains no errors.

## CI and release

### CI

The CI workflow uses:

- `actions/checkout@v4`;
- an exact `voidzero-dev/setup-vp` release tag;
- Node 24;
- dependency caching;
- frozen lockfile installation;
- Playwright Chromium installation;
- `vp check`;
- the package build;
- the browser test suite;
- coverage upload;
- the docs build and GitHub Pages deployment.

CodeQL uses current checkout and CodeQL action majors with the correct package manager and frozen lockfile. The badge workflow uses a real package script rather than an undefined script.

### Publish

A release-triggered workflow publishes the package only after a published GitHub release. It:

- uses frozen lockfile installation;
- checks, packs, tests, and scans the distribution;
- verifies the release tag matches the package version;
- uses `id-token: write` for npm provenance;
- publishes with `vp pm publish --provenance --access public --no-git-checks`.

Dependency upgrades and badge updates never run inside the publish lifecycle.

## Acceptance criteria

The rewrite is complete when:

1. Vite-Plus check, test, and pack commands succeed.
2. The Solid 2 library and example build without type errors or runtime diagnostics.
3. All nine formats work in the picker and demo.
4. Emitted values use the approved CSS Color 4 policy.
5. HEX3/4/6/8 inputs are accepted.
6. The demo background remains covered at multiple scroll positions.
7. Every non-map distribution file passes the coverage-marker scan.
8. The package export map resolves JavaScript, declarations, and CSS.
9. CI and the release-triggered provenance publish workflow are valid.
10. User-owned `package.json` and `banner.svg` changes remain present.
11. Coverage is 100% for statements, branches, functions, and lines.
12. `AGENTS.md` contains the mandatory publish checklist and all documentation, including installation instructions in npm, pnpm, Bun, and Vite-Plus order, is current.
13. No Deno tooling remains anywhere in the active project configuration or workflows.
