import Color from "@thednp/color";

/**
 * Rounds a value to the requested number of decimal places.
 *
 * @param value the value to round
 * @param precision the number of decimal places
 * @returns the rounded value
 */
export const roundValue = (value: number, precision: number): number =>
  precision ? Number(value.toFixed(precision)) : Color.roundPart(value);
