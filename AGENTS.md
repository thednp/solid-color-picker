# Repository guidance

## Project overview

`@thednp/solid-color-picker` is a Solid 2 color-picker component. The library
uses Vite-Plus, Vitest 5, `@thednp/color` 2, `@thednp/color-picker` 3, and
`@thednp/shorty` 2.1.

The public API is `DefaultColorPicker`. The picker supports HEX, RGB, HSL,
HWB, HSV, LAB, LCH, OKLAB, and OKLCH display formats and emits CSS Color 4
values, except HSV, which uses the established `hsv(...)` representation.

## Project map

- `src/components/DefaultColorPicker.tsx`: public state and component.
- `src/parts/`: picker controls, format forms, menu, and context.
- `src/util/colorFormats.ts`: typed registry for all nine formats.
- `src/locales/`: localized picker labels.
- `example/`: private Solid 2 demo workspace.
- `test/`: Chromium browser and registry tests.
- `scripts/check-dist.mjs`: distribution file and coverage-marker check.
- `vite.config.ts`: Vite-Plus check, test, and pack configuration.
- `dist/`: generated output; never edit it manually.

The component ships no bundled stylesheet. The two published stylesheets are
copied verbatim from `@thednp/color-picker` into `dist/css` by the first pack
config of `vite.config.ts` and are exported as `./style.css` and
`./style.rtl.css`. Consumers import them explicitly, the test suite loads the
default one from `test/setup.ts`.

## Development commands

Run commands from the repository root:

```sh
vp install
vpx playwright install chromium
vp check
vp test
vp pack
vp run check:dist
vp run build:docs
```

Use `vp run <script>` for a package script and `vp <command>` for a Vite-Plus
built-in command. Run TypeScript scripts with `vpx`.

The test suite runs in a real Chromium browser. Install the browser with
`vpx playwright install chromium`; the `install-browser` script does the same
and `pnpm test` runs it before the suite. A missing browser makes the suite
report every coverage threshold as unmet, because no test runs.

The workspace uses the pnpm catalogs, install the dependencies with `vp install`
or pnpm. `npm install` fails with `Unsupported URL Type "catalog:"`.

## Code conventions

- Follow strict TypeScript and avoid `any` in library code.
- Keep the public `DefaultColorPicker` prop names and meanings stable.
- Keep one canonical Color v2 instance; formats control display and output.
- Use Solid 2 value props, callback refs, provider components, `dynamic(...)`,
  `omit(...)`, `Loading`, and two-phase effects.
- Keep runtime and peer dependencies external in published bundles.
- Preserve the user-owned `banner.svg` and existing `package.json` intent.
- Do not edit generated `dist/`, `coverage/`, or `docs/` output by hand.
- Add tests for behavior changes and keep coverage at 100%.

## Publish Check

Before publishing, an agent must complete every item below:

- [ ] Run `vp check` successfully; formatting, lint, and TypeScript checks pass.
- [ ] Run `vp test` successfully; statements, branches, functions, and lines all
      meet the configured 100% coverage thresholds.
- [ ] Run `vp pack` and `vp run check:dist` successfully.
- [ ] Confirm every non-map JavaScript, CSS, and declaration file under `dist`
      is free of `istanbul ignore`, `c8 ignore`, `__coverage__`, and generated
      `cov_*` coverage markers.
- [ ] Confirm `dist/index.js`, `dist/dev.js`, `dist/index.jsx`,
      `dist/dev.jsx`, `dist/index.d.ts`, `dist/css/color-picker.css`, and
      `dist/css/color-picker.rtl.css` exist and that every package export
      target resolves.
- [ ] Review `wiki/` when present, `README.md`, `AGENTS.md`, `llms.txt`, and
      other relevant Markdown documentation; keep the API, formats, scripts,
      Solid 2 requirements, and CSS Color 4 behavior current.
- [ ] Verify user-facing installation instructions list package managers in
      this exact order: npm, pnpm, Bun, and Vite-Plus (`vp`).
- [ ] Confirm `package.json` contains the intended version bump and the current
      dependency versions.
- [ ] Confirm the GitHub release tag, without a leading `v`, matches the
      `package.json` version.
- [ ] Review CI, CodeQL, badge, and publish workflows for valid actions,
      scripts, permissions, and Node.js versions.
- [ ] Install Playwright browsers in CI and publish only when `playwright` is
      declared in `package.json`; because it is a declared development
      dependency, install Chromium in both workflows.
- [ ] Confirm no Deno tooling or commands remain, including `deno fmt`,
      `deno lint`, Deno setup actions, or Deno-specific configuration.
- [ ] Pack and inspect the npm tarball; confirm it contains the expected
      exports, declarations, stylesheets, README, and license.
- [ ] Confirm npm provenance is enabled and the publish job has
      `id-token: write` permission.

Do not upgrade dependencies, rewrite badges, or reformat source as part of a
publish run. Publishing is a verification and release operation only.
