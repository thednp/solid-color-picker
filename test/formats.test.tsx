import { type JSX, render as solidRender } from "@solidjs/web";
import { createSignal, flush } from "solid-js";
import { beforeEach, describe, expect, it, vi } from "vite-plus/test";

import { DefaultColorPicker } from "~/index";
import type { SupportedFormat, SupportedLanguage } from "~/types/types";
import write from "./fixtures/write";

const formatCases = [
  {
    format: "hex",
    output: "#f00",
    labels: ["Hexadecimal"],
  },
  {
    format: "rgb",
    output: "rgb(255 0 0)",
    labels: ["Red", "Green", "Blue", "Alpha"],
  },
  {
    format: "hsl",
    output: "hsl(0deg 100% 50%)",
    labels: ["Hue", "Saturation", "Lightness", "Alpha"],
  },
  {
    format: "hwb",
    output: "hwb(0deg 0% 0%)",
    labels: ["Hue", "Whiteness", "Blackness", "Alpha"],
  },
  {
    format: "hsv",
    output: "hsv(0 100% 100%)",
    labels: ["Hue", "Saturation", "Brightness", "Alpha"],
  },
  {
    format: "lab",
    output: "lab(54.29054 80.80493 69.89096)",
    labels: ["Lightness", "Green-Red Axis", "Blue-Yellow Axis", "Alpha"],
  },
  {
    format: "lch",
    output: "lch(54.29054 106.83718 40.85766deg)",
    labels: ["Lightness", "Chroma", "Hue", "Alpha"],
  },
  {
    format: "oklab",
    output: "oklab(0.62796 0.22486 0.12585)",
    labels: ["Lightness", "Green-Red Axis", "Blue-Yellow Axis", "Alpha"],
  },
  {
    format: "oklch",
    output: "oklch(0.62796 0.25768 29.23389deg)",
    labels: ["Lightness", "Chroma", "Hue", "Alpha"],
  },
] as const satisfies ReadonlyArray<{
  format: SupportedFormat;
  output: string;
  labels: readonly string[];
}>;

describe("supported color formats", () => {
  const container = document.createElement("div");
  document.body.append(container);

  const render = (children: () => JSX.Element) => solidRender(children, container);

  beforeEach(() => {
    container.innerHTML = "";
  });

  for (const { format, output, labels } of formatCases) {
    it(`renders and serializes the ${format.toUpperCase()} format`, async () => {
      render(() => <DefaultColorPicker format={format} value="rgb(255 0 0)" />);
      await vi.waitUntil(() => container.querySelector("input") !== null, 350);

      const input = container.querySelector<HTMLInputElement>("input")!;
      const pickerToggle = container.querySelector<HTMLButtonElement>(".picker-toggle")!;

      expect(input.value).toBe(output);

      pickerToggle.click();
      await vi.waitFor(
        () =>
          expect(container.querySelector(".color-dropdown.picker")?.className).toContain("show"),
        350,
      );

      const form = container.querySelector<HTMLDivElement>(".color-form")!;
      const inputs = [...form.querySelectorAll<HTMLInputElement>(".color-input")];

      expect(form.className).toContain(format);
      expect(inputs.map((field) => field.getAttribute("aria-label"))).toEqual(labels);
    });
  }

  it("preserves the canonical color when the format changes", async () => {
    const [format, setFormat] = createSignal<SupportedFormat>("rgb");
    const changes: string[] = [];

    render(() => (
      <DefaultColorPicker
        format={format()}
        value="rgb(37 84 189)"
        onChange={(color) => changes.push(color)}
      />
    ));
    await vi.waitUntil(() => container.querySelector("input") !== null, 350);

    const input = container.querySelector<HTMLInputElement>("input")!;
    expect(input.value).toBe("rgb(37 84 189)");

    setFormat("hsl");
    flush();
    await vi.waitFor(() => expect(input.value).toBe("hsl(221deg 67% 44%)"), 350);

    setFormat("lab");
    flush();
    await vi.waitFor(() => expect(input.value).toBe("lab(37.57558 15.19911 -61.02206)"), 350);

    setFormat("rgb");
    flush();
    await vi.waitFor(() => expect(input.value).toBe("rgb(37 84 189)"), 350);
    expect(changes).toEqual([]);
  });

  it("does not emit onChange when the emitted value is unchanged", async () => {
    const changes: string[] = [];

    render(() => (
      <DefaultColorPicker value="rgb(37 84 189)" onChange={(color) => changes.push(color)} />
    ));
    await vi.waitUntil(() => container.querySelector("input") !== null, 350);

    const input = container.querySelector<HTMLInputElement>("input")!;

    write(input, "rgb(0 128 0)Enter");
    await vi.waitFor(() => expect(input.value).toBe("rgb(0 128 0)"), 350);
    expect(changes).toEqual(["rgb(0 128 0)"]);

    write(input, "rgb(0 128 0)Enter");
    await vi.waitFor(() => expect(input.value).toBe("rgb(0 128 0)"), 350);
    expect(changes).toEqual(["rgb(0 128 0)"]);

    input.dispatchEvent(new KeyboardEvent("keyup", { key: "Enter", code: "Enter", bubbles: true }));
    await vi.waitFor(() => expect(input.value).toBe("rgb(0 128 0)"), 350);
    expect(changes).toEqual(["rgb(0 128 0)"]);
  });

  it("accepts HEX3, HEX4, HEX6, and HEX8 input", async () => {
    const cases = [
      ["#f00", "#f00"],
      ["#f00f", "#f00"],
      ["#ff0000", "#f00"],
      ["#ff000080", "#ff000080"],
    ] as const;

    for (const [entered, expected] of cases) {
      render(() => <DefaultColorPicker format="hex" />);
      await vi.waitUntil(() => container.querySelector("input") !== null, 350);

      const input = container.querySelector<HTMLInputElement>("input")!;
      write(input, `${entered}Enter`);

      await vi.waitFor(() => expect(input.value).toBe(expected), 350);
      container.innerHTML = "";
    }
  });

  it("keeps the canonical color when free-form input is invalid", async () => {
    const changes: string[] = [];

    render(() => (
      <DefaultColorPicker value="rgb(37 84 189)" onChange={(color) => changes.push(color)} />
    ));
    await vi.waitUntil(() => container.querySelector("input") !== null, 350);

    const input = container.querySelector<HTMLInputElement>("input")!;
    const pickerToggle = container.querySelector<HTMLButtonElement>(".picker-toggle")!;

    pickerToggle.click();
    await vi.waitFor(
      () => expect(container.querySelector(".color-dropdown.picker")?.className).toContain("show"),
      350,
    );

    write(input, "currentColorEnter");
    await vi.waitFor(() => expect(input.value).toBe("currentColor"), 350);
    expect(changes).toEqual([]);

    write(input, "Escape");
    await vi.waitFor(() => expect(input.value).toBe("rgb(37 84 189)"), 500);
    expect(changes).toEqual([]);
  });

  it("dismisses the picker when focus leaves without a related target", async () => {
    render(() => <DefaultColorPicker />);
    await vi.waitUntil(() => container.querySelector("input") !== null, 350);

    const input = container.querySelector<HTMLInputElement>("input")!;
    const pickerToggle = container.querySelector<HTMLButtonElement>(".picker-toggle")!;
    const picker = container.querySelector<HTMLDivElement>(".color-dropdown.picker")!;

    pickerToggle.click();
    await vi.waitFor(() => expect(picker.className).toContain("show"), 350);

    input.dispatchEvent(new Event("blur", { bubbles: true }));
    await vi.waitFor(() => expect(picker.className).not.toContain("show"), 500);
  });

  it("falls back to English for an unsupported runtime language", async () => {
    render(() => <DefaultColorPicker lang={"xx" as SupportedLanguage} />);
    await vi.waitUntil(() => container.querySelector("input") !== null, 350);

    const input = container.querySelector<HTMLInputElement>("input")!;
    expect(input.placeholder).toBe("Type colour value in RGB format");
  });
});
