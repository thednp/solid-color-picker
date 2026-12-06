import type Color from "@thednp/color";
import type { ColorValueKey, SupportedFormat } from "./formats";

/** A locale label used by a color form component. */
export type ColorLabelKey =
  | "alphaLabel"
  | "hexLabel"
  | "hueLabel"
  | "whitenessLabel"
  | "blacknessLabel"
  | "saturationLabel"
  | "lightnessLabel"
  | "redLabel"
  | "greenLabel"
  | "blueLabel"
  | "brightnessLabel"
  | "chromaLabel"
  | "aLabel"
  | "bLabel";

/** Metadata for one editable color component. */
export interface ColorFormatComponent {
  /** A stable component identifier used for element IDs and CSS classes. */
  key: string;
  /** The key used by the format-specific color source object. */
  source: ColorValueKey;
  /** The locale label displayed for the component. */
  label: ColorLabelKey;
  /** A short visible prefix, such as `R` or `L`. */
  prefix: string;
  /** The minimum accepted value. */
  min: number;
  /** The maximum accepted value. */
  max: number;
  /** The input step. */
  step: number | string;
  /** The divisor applied when converting a displayed value to source units. */
  parse: number;
  /** The number of decimal places displayed. */
  precision: number;
  /** An optional visible unit. */
  unit?: string;
}

/** The complete configuration of one color format. */
export interface ColorFormatConfig {
  /** The format identifier passed to Color. */
  sourceFormat: SupportedFormat;
  /** Reads the display values of a color in this format. */
  values: (color: Color) => Record<string, number>;
  /** The editable components of this format. */
  components: readonly ColorFormatComponent[];
  /** Serializes a color using this format. */
  serialize: (color: Color) => string;
  /** Creates a color from edited component values. */
  create?: (values: Record<string, number>) => Color;
}
