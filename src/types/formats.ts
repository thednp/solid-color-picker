/** The color formats exposed by the picker UI. */
export const supportedFormats = [
  "hex",
  "rgb",
  "hsl",
  "hwb",
  "hsv",
  "lab",
  "lch",
  "oklab",
  "oklch",
] as const;

/** A color format exposed by the picker UI. */
export type SupportedFormat = (typeof supportedFormats)[number];

/** A numeric color format with editable components. */
export type NumericFormat = Exclude<SupportedFormat, "hex">;

/** A numeric color component key. */
export type ColorValueKey = "r" | "g" | "b" | "h" | "s" | "l" | "v" | "w" | "c" | "a" | "alpha";
