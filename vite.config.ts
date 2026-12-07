import { resolve } from "node:path";
import { defineConfig } from "vite-plus";
import type { Rolldown } from "vite-plus/pack";
import { playwright } from "vite-plus/test/browser-playwright";
import solid from "@solidjs/vite-plugin";
import solidPack from "unplugin-solid/rolldown";

const entry = resolve(__dirname, "src/index.tsx");
const colorPickerURL = resolve("node_modules/@thednp/color-picker");
const colorPickerCSS = resolve(colorPickerURL, "dist/css/color-picker.css");
const colorPickerCSSRTL = resolve(colorPickerURL, "dist/css/color-picker.rtl.css");

const defineProd = {
  "process.env.NODE_ENV": '"production"',
  "process.env.PROD": '"true"',
  "process.env.DEV": '"false"',
  "process.env.SSR": '"false"',
  "import.meta.env.NODE_ENV": '"production"',
  "import.meta.env.PROD": '"true"',
  "import.meta.env.DEV": '"false"',
  "import.meta.env.SSR": '"false"',
};

const defineDev = {
  "process.env.NODE_ENV": '"development"',
  "process.env.PROD": '"false"',
  "process.env.DEV": '"true"',
  "process.env.SSR": '"false"',
  "import.meta.env.NODE_ENV": '"development"',
  "import.meta.env.PROD": '"false"',
  "import.meta.env.DEV": '"true"',
  "import.meta.env.SSR": '"false"',
};

/** Keeps JSX untransformed for consumer-side Solid compilation. */
const jsxPreserve = {
  name: "jsx-preserve",
  options(options: { transform?: Record<string, unknown> }) {
    options.transform = { ...options.transform, jsx: "preserve" };
    return options;
  },
};

/** Prevents coverage-only annotations from leaking into published bundles. */
const stripCoverageComments: Rolldown.Plugin = {
  name: "strip-coverage-comments",
  renderChunk(code) {
    const stripped = code.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, (comment) => {
      if (!/(?:istanbul|c8)\s+ignore|__coverage__|\bcov_[a-z0-9_]+\b/i.test(comment)) {
        return comment;
      }
      return comment.replace(/[^\r\n]/g, " ");
    });

    return {
      code: stripped,
      map: null,
    };
  },
};

const outputOptions = {
  codeSplitting: false,
  comments: { legal: true, annotation: true, jsdoc: true },
};

export default defineConfig({
  staged: {
    "*": "vp check --fix",
  },
  fmt: {
    ignorePatterns: ["dist/**", "coverage/**", "docs/**"],
  },
  lint: {
    jsPlugins: [{ name: "vite-plus", specifier: "vite-plus/oxlint-plugin" }],
    rules: { "vite-plus/prefer-vite-plus-imports": "error" },
    ignorePatterns: ["dist/**", "coverage/**", "docs/**", "example/**"],
    options: { typeAware: true, typeCheck: true },
  },
  plugins: [solid()],
  resolve: {
    conditions: ["development", "browser"],
    alias: {
      "~": resolve(__dirname, "src"),
      "@": resolve(__dirname),
    },
  },
  test: {
    clearMocks: false,
    css: true,
    globals: true,
    setupFiles: [resolve(__dirname, "test/setup.ts")],
    coverage: {
      provider: "istanbul",
      reporter: ["html", "text", "lcov"],
      enabled: true,
      include: ["src/**/*.{ts,tsx}"],
      thresholds: {
        statements: 100,
        branches: 100,
        functions: 100,
        lines: 100,
      },
    },
    browser: {
      locators: { exact: false },
      provider: playwright(),
      enabled: true,
      headless: true,
      instances: [{ browser: "chromium" }],
    },
  },
  pack: [
    {
      entry: { index: entry },
      format: "esm",
      platform: "browser",
      target: "esnext",
      define: defineProd,
      dts: true,
      sourcemap: true,
      outputOptions,
      // The stylesheets are copied verbatim from the ColorPicker package, they
      // never enter the bundler.
      copy: [
        { from: colorPickerCSS, to: "dist/css" },
        { from: colorPickerCSSRTL, to: "dist/css" },
      ],
      plugins: [solidPack(), stripCoverageComments],
    },
    {
      entry: { dev: entry },
      format: "esm",
      platform: "browser",
      target: "esnext",
      define: defineDev,
      dts: false,
      clean: false,
      sourcemap: true,
      outputOptions,
      plugins: [solidPack(), stripCoverageComments],
    },
    {
      entry: { index: entry },
      format: "esm",
      platform: "browser",
      target: "esnext",
      define: defineProd,
      dts: false,
      clean: false,
      sourcemap: true,
      outputOptions,
      plugins: [jsxPreserve, stripCoverageComments],
      outExtensions: () => ({ js: ".jsx" }),
    },
    {
      entry: { dev: entry },
      format: "esm",
      platform: "browser",
      target: "esnext",
      define: defineDev,
      dts: false,
      clean: false,
      sourcemap: true,
      outputOptions,
      plugins: [jsxPreserve, stripCoverageComments],
      outExtensions: () => ({ js: ".jsx" }),
    },
  ],
});
