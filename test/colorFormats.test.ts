import { describe, expect, it } from "vite-plus/test";
import Color from "@thednp/color";
import { colorFormats, createColorFromValues, supportedFormats } from "~/util/colorFormats";
import { getColorString } from "~/util/getColorString";

const numericFormats = supportedFormats.filter((format) => format !== "hex");

const expectedComponents = {
  hex: [],
  rgb: ["r", "g", "b", "a"],
  hsl: ["h", "s", "l", "a"],
  hwb: ["h", "w", "b", "a"],
  hsv: ["h", "s", "v", "a"],
  lab: ["l", "a", "b", "alpha"],
  lch: ["l", "c", "h", "alpha"],
  oklab: ["l", "a", "b", "alpha"],
  oklch: ["l", "c", "h", "alpha"],
} as const;

describe("color format registry", () => {
  it("exposes exactly the nine supported UI formats", () => {
    expect(supportedFormats).toEqual([
      "hex",
      "rgb",
      "hsl",
      "hwb",
      "hsv",
      "lab",
      "lch",
      "oklab",
      "oklch",
    ]);
  });

  it("defines the expected component sources", () => {
    for (const format of supportedFormats) {
      expect(colorFormats[format].components.map((component) => component.source)).toEqual(
        expectedComponents[format],
      );
    }
  });

  it("serializes a representative color with CSS Color 4 output", () => {
    const color = new Color("rgb(37 84 189)");

    expect(getColorString(color, "hex")).toBe("#2554bd");
    expect(getColorString(color, "rgb")).toBe("rgb(37 84 189)");
    expect(getColorString(color, "hsl")).toBe("hsl(221deg 67% 44%)");
    expect(getColorString(color, "hwb")).toBe("hwb(221deg 15% 26%)");
    expect(getColorString(color, "hsv")).toBe("hsv(221 80% 74%)");
    expect(getColorString(color, "lab")).toBe("lab(37.57558 15.19911 -61.02206)");
    expect(getColorString(color, "lch")).toBe("lch(37.57558 62.88644 283.98639deg)");
    expect(getColorString(color, "oklab")).toBe("oklab(0.4786 -0.02051 -0.17221)");
    expect(getColorString(color, "oklch")).toBe("oklch(0.4786 0.17343 263.20921deg)");
  });

  it("round-trips every numeric format without changing the color", () => {
    const color = new Color("rgb(37 84 189)");

    for (const format of numericFormats) {
      const config = colorFormats[format];
      const recreated = config.create!(config.values(color));
      const originalRgb = color.toRgb();
      const recreatedRgb = recreated.toRgb();

      expect(Math.abs(recreatedRgb.r - originalRgb.r)).toBeLessThan(2);
      expect(Math.abs(recreatedRgb.g - originalRgb.g)).toBeLessThan(2);
      expect(Math.abs(recreatedRgb.b - originalRgb.b)).toBeLessThan(2);
      expect(recreatedRgb.a).toBeCloseTo(originalRgb.a, 2);
    }
  });

  it("constrains edited values to their component ranges", () => {
    const color = createColorFromValues("rgb", {
      r: 300,
      g: -20,
      b: 20,
      a: 50,
    });
    const { r, g, b, a } = color.toRgb();

    expect(r).toBe(255);
    expect(g).toBe(0);
    expect(b).toBe(20);
    expect(a).toBe(0.5);
  });

  it("accepts all hexadecimal input lengths", () => {
    for (const value of ["#f00", "#f00f", "#ff0000", "#ff000080"]) {
      const color = new Color(value, "hex");

      expect(color.isValid).toBe(true);
      expect(getColorString(color, "hex")).toMatch(/^#[0-9a-f]{3,8}$/);
    }
  });

  it("keeps HSV alpha in the serialized output", () => {
    const color = new Color("hsv(0 100% 100% / 50%)");

    expect(getColorString(color, "hsv")).toBe("hsv(0 100% 100% / 50%)");
  });

  it("uses zero for missing edited components", () => {
    const color = createColorFromValues("rgb", { r: 10 });

    expect(color.toRgb()).toMatchObject({ r: 10, g: 0, b: 0, a: 0 });
  });

  it("exposes no editable components for HEX", () => {
    expect(colorFormats.hex.values(new Color("#f00"))).toEqual({});
  });
});
