import Color, { type ColorFormats, type ColorInputTypes } from "@thednp/color";
import type { ColorFormatComponent, ColorFormatConfig } from "../types/colorFormat";
import { supportedFormats, type SupportedFormat } from "../types/formats";
import { roundValue } from "./roundValue";

export { supportedFormats };
export type { SupportedFormat };

/** The alpha channel component shared by all numeric formats. */
const alphaComponent = (source: "a" | "alpha"): ColorFormatComponent => ({
  key: "alpha",
  source,
  label: "alphaLabel",
  prefix: "A",
  min: 0,
  max: 100,
  step: "1",
  parse: 100,
  precision: 0,
});

const numericComponent = (
  component: Omit<ColorFormatComponent, "parse">,
): ColorFormatComponent => ({ ...component, parse: 1 });

const createFromValues = (
  config: Omit<ColorFormatConfig, "create">,
): ((values: Record<string, number>) => Color) => {
  return (values) => {
    const source: Record<string, number | string> = {
      format: config.sourceFormat,
    };

    for (const component of config.components) {
      const rawValue = values[component.source];
      const value = Number.isFinite(rawValue) ? rawValue! : 0;
      const clamped = Math.min(component.max, Math.max(component.min, value));
      source[component.source] = clamped / component.parse;
    }

    return new Color(source as ColorInputTypes, config.sourceFormat as ColorFormats);
  };
};

const rgbComponents = [
  numericComponent({
    key: "red",
    source: "r",
    label: "redLabel",
    prefix: "R",
    min: 0,
    max: 255,
    step: "1",
    precision: 0,
  }),
  numericComponent({
    key: "green",
    source: "g",
    label: "greenLabel",
    prefix: "G",
    min: 0,
    max: 255,
    step: "1",
    precision: 0,
  }),
  numericComponent({
    key: "blue",
    source: "b",
    label: "blueLabel",
    prefix: "B",
    min: 0,
    max: 255,
    step: "1",
    precision: 0,
  }),
  alphaComponent("a"),
];

const hueComponent = (precision = 0, step: number | string = "1"): ColorFormatComponent =>
  numericComponent({
    key: "hue",
    source: "h",
    label: "hueLabel",
    prefix: "H",
    min: 0,
    max: 360,
    step,
    precision,
    unit: "°",
  });

const percentageComponent = (
  key: string,
  source: "s" | "l" | "v" | "w" | "b",
  label:
    | "saturationLabel"
    | "lightnessLabel"
    | "brightnessLabel"
    | "whitenessLabel"
    | "blacknessLabel",
  prefix: string,
): ColorFormatComponent =>
  numericComponent({
    key,
    source,
    label,
    prefix,
    min: 0,
    max: 100,
    step: "1",
    precision: 0,
    unit: "%",
  });

const labComponents = [
  numericComponent({
    key: "lightness",
    source: "l",
    label: "lightnessLabel",
    prefix: "L",
    min: 0,
    max: 100,
    step: "0.1",
    precision: 2,
  }),
  numericComponent({
    key: "a",
    source: "a",
    label: "aLabel",
    prefix: "A",
    min: -125,
    max: 125,
    step: "0.1",
    precision: 2,
  }),
  numericComponent({
    key: "b",
    source: "b",
    label: "bLabel",
    prefix: "B",
    min: -125,
    max: 125,
    step: "0.1",
    precision: 2,
  }),
  alphaComponent("alpha"),
];

const lchComponents = [
  numericComponent({
    key: "lightness",
    source: "l",
    label: "lightnessLabel",
    prefix: "L",
    min: 0,
    max: 100,
    step: "0.1",
    precision: 2,
  }),
  numericComponent({
    key: "chroma",
    source: "c",
    label: "chromaLabel",
    prefix: "C",
    min: 0,
    max: 150,
    step: "0.1",
    precision: 2,
  }),
  hueComponent(2, "0.1"),
  alphaComponent("alpha"),
];

const oklabComponents = [
  numericComponent({
    key: "lightness",
    source: "l",
    label: "lightnessLabel",
    prefix: "L",
    min: 0,
    max: 1,
    step: "0.01",
    precision: 4,
  }),
  numericComponent({
    key: "a",
    source: "a",
    label: "aLabel",
    prefix: "A",
    min: -0.4,
    max: 0.4,
    step: "0.01",
    precision: 4,
  }),
  numericComponent({
    key: "b",
    source: "b",
    label: "bLabel",
    prefix: "B",
    min: -0.4,
    max: 0.4,
    step: "0.01",
    precision: 4,
  }),
  alphaComponent("alpha"),
];

const oklchComponents = [
  numericComponent({
    key: "lightness",
    source: "l",
    label: "lightnessLabel",
    prefix: "L",
    min: 0,
    max: 1,
    step: "0.01",
    precision: 4,
  }),
  numericComponent({
    key: "chroma",
    source: "c",
    label: "chromaLabel",
    prefix: "C",
    min: 0,
    max: 0.4,
    step: "0.01",
    precision: 4,
  }),
  hueComponent(2, "0.01"),
  alphaComponent("alpha"),
];

const hslComponents = [
  hueComponent(),
  percentageComponent("saturation", "s", "saturationLabel", "S"),
  percentageComponent("lightness", "l", "lightnessLabel", "L"),
  alphaComponent("a"),
];

const hwbComponents = [
  hueComponent(),
  percentageComponent("whiteness", "w", "whitenessLabel", "W"),
  percentageComponent("blackness", "b", "blacknessLabel", "B"),
  alphaComponent("a"),
];

const hsvComponents = [
  hueComponent(),
  percentageComponent("saturation", "s", "saturationLabel", "S"),
  percentageComponent("brightness", "v", "brightnessLabel", "V"),
  alphaComponent("a"),
];

const serializeHsv = (color: Color): string => {
  const { h, s, v, a } = color.toHsv();
  const H = Color.roundPart(h * 360);
  const S = Color.roundPart(s * 100);
  const V = Color.roundPart(v * 100);
  const A = a === 1 ? "" : ` / ${Color.roundPart(a * 100)}%`;

  return `hsv(${H} ${S}% ${V}%${A})`;
};

const baseConfigs = {
  hex: {
    sourceFormat: "hex",
    values: () => ({}),
    components: [],
    serialize: (color: Color) => color.toHexString(true),
  },
  rgb: {
    sourceFormat: "rgb",
    values: (color: Color) => {
      const { r, g, b, a } = color.toRgb();
      return {
        r: roundValue(r, 0),
        g: roundValue(g, 0),
        b: roundValue(b, 0),
        a: roundValue(a * 100, 0),
      };
    },
    components: rgbComponents,
    serialize: (color: Color) => color.toRgbCSS4String(),
  },
  hsl: {
    sourceFormat: "hsl",
    values: (color: Color) => {
      const { h, s, l, a } = color.toHsl();
      return {
        h: roundValue(h * 360, 0),
        s: roundValue(s * 100, 0),
        l: roundValue(l * 100, 0),
        a: roundValue(a * 100, 0),
      };
    },
    components: hslComponents,
    serialize: (color: Color) => color.toHslCSS4String(),
  },
  hwb: {
    sourceFormat: "hwb",
    values: (color: Color) => {
      const { h, w, b, a } = color.toHwb();
      return {
        h: roundValue(h * 360, 0),
        w: roundValue(w * 100, 0),
        b: roundValue(b * 100, 0),
        a: roundValue(a * 100, 0),
      };
    },
    components: hwbComponents,
    serialize: (color: Color) => color.toHwbString(),
  },
  hsv: {
    sourceFormat: "hsv",
    values: (color: Color) => {
      const { h, s, v, a } = color.toHsv();
      return {
        h: roundValue(h * 360, 0),
        s: roundValue(s * 100, 0),
        v: roundValue(v * 100, 0),
        a: roundValue(a * 100, 0),
      };
    },
    components: hsvComponents,
    serialize: serializeHsv,
  },
  lab: {
    sourceFormat: "lab",
    values: (color: Color) => {
      const { l, a, b, alpha } = color.toLab();
      return {
        l: roundValue(l, 2),
        a: roundValue(a, 2),
        b: roundValue(b, 2),
        alpha: roundValue(alpha * 100, 0),
      };
    },
    components: labComponents,
    serialize: (color: Color) => color.toLabString(),
  },
  lch: {
    sourceFormat: "lch",
    values: (color: Color) => {
      const { l, c, h, alpha } = color.toLch();
      return {
        l: roundValue(l, 2),
        c: roundValue(c, 2),
        h: roundValue(h, 2),
        alpha: roundValue(alpha * 100, 0),
      };
    },
    components: lchComponents,
    serialize: (color: Color) => color.toLchString(),
  },
  oklab: {
    sourceFormat: "oklab",
    values: (color: Color) => {
      const { l, a, b, alpha } = color.toOklab();
      return {
        l: roundValue(l, 4),
        a: roundValue(a, 4),
        b: roundValue(b, 4),
        alpha: roundValue(alpha * 100, 0),
      };
    },
    components: oklabComponents,
    serialize: (color: Color) => color.toOklabString(),
  },
  oklch: {
    sourceFormat: "oklch",
    values: (color: Color) => {
      const { l, c, h, alpha } = color.toOklch();
      return {
        l: roundValue(l, 4),
        c: roundValue(c, 4),
        h: roundValue(h, 2),
        alpha: roundValue(alpha * 100, 0),
      };
    },
    components: oklchComponents,
    serialize: (color: Color) => color.toOklchString(),
  },
} satisfies Record<SupportedFormat, Omit<ColorFormatConfig, "create">>;

/** The configuration of every color format exposed by the picker. */
export const colorFormats: Record<SupportedFormat, ColorFormatConfig> = {
  hex: baseConfigs.hex,
  rgb: { ...baseConfigs.rgb, create: createFromValues(baseConfigs.rgb) },
  hsl: { ...baseConfigs.hsl, create: createFromValues(baseConfigs.hsl) },
  hwb: { ...baseConfigs.hwb, create: createFromValues(baseConfigs.hwb) },
  hsv: { ...baseConfigs.hsv, create: createFromValues(baseConfigs.hsv) },
  lab: { ...baseConfigs.lab, create: createFromValues(baseConfigs.lab) },
  lch: { ...baseConfigs.lch, create: createFromValues(baseConfigs.lch) },
  oklab: { ...baseConfigs.oklab, create: createFromValues(baseConfigs.oklab) },
  oklch: { ...baseConfigs.oklch, create: createFromValues(baseConfigs.oklch) },
};

/**
 * Creates a color from edited component values.
 *
 * @param format the numeric format to create
 * @param values the edited component values
 * @returns the constrained color
 */
export const createColorFromValues = (
  format: Exclude<SupportedFormat, "hex">,
  values: Record<string, number>,
): Color => colorFormats[format].create!(values);
