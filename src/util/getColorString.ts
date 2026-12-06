import type Color from "@thednp/color";
import { colorFormats } from "./colorFormats";
import type { SupportedFormat } from "../types/formats";

/**
 * Serializes a color in the requested format.
 *
 * @param color the color to serialize
 * @param format the output format
 * @returns the serialized color value
 */
export const getColorString = (color: Color, format: SupportedFormat): string =>
  colorFormats[format].serialize(color);
