import { type JSX, render as solidRender } from "@solidjs/web";
import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";

import { DefaultColorPicker } from "~/index";
import write from "./fixtures/write";

describe("picker interaction edge cases", () => {
  const container = document.createElement("div");
  document.body.append(container);
  let dispose: (() => void) | undefined;

  const render = (children: () => JSX.Element) => {
    dispose = solidRender(children, container);
  };

  beforeEach(() => {
    container.innerHTML = "";
  });

  afterEach(() => {
    dispose?.();
    dispose = undefined;
  });

  it("ignores a blur event while no dropdown is open", async () => {
    render(() => <DefaultColorPicker />);
    await vi.waitUntil(() => container.querySelector("input") !== null, 350);

    const picker = container.querySelector<HTMLDivElement>(".color-dropdown.picker")!;
    container.querySelector<HTMLDivElement>(".color-picker")!.dispatchEvent(
      new FocusEvent("blur", {
        bubbles: true,
        relatedTarget: document.body,
      }),
    );

    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(picker.className).not.toContain("show");
  });

  it("keeps the dropdown open when focus moves inside the picker", async () => {
    render(() => <DefaultColorPicker />);
    await vi.waitUntil(() => container.querySelector("input") !== null, 350);

    const input = container.querySelector<HTMLInputElement>("input")!;
    const toggle = container.querySelector<HTMLButtonElement>(".picker-toggle")!;
    const picker = container.querySelector<HTMLDivElement>(".color-dropdown.picker")!;

    toggle.click();
    await vi.waitFor(() => expect(picker.className).toContain("show"), 350);

    input.dispatchEvent(new FocusEvent("blur", { bubbles: true, relatedTarget: toggle }));
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(picker.className).toContain("show");
  });

  it("dismisses the keyword menu when focus leaves the picker", async () => {
    render(() => <DefaultColorPicker colorKeywords={["red", "green"]} />);
    await vi.waitUntil(() => container.querySelector("input") !== null, 350);

    const toggle = container.querySelector<HTMLButtonElement>(".menu-toggle")!;
    const menu = container.querySelector<HTMLDivElement>(".color-dropdown.menu")!;

    toggle.click();
    await vi.waitFor(() => expect(menu.className).toContain("show"), 350);

    container.querySelector<HTMLDivElement>(".color-picker")!.dispatchEvent(
      new FocusEvent("blur", {
        bubbles: true,
        relatedTarget: document.body,
      }),
    );
    await vi.waitFor(() => expect(menu.className).not.toContain("show"), 500);
  });

  it("does not emit a change when the selected value is unchanged", async () => {
    const changes: string[] = [];

    render(() => (
      <DefaultColorPicker
        colorPresets={{ hue: 0, hueSteps: 1, lightSteps: 5 }}
        onChange={(color) => changes.push(color)}
      />
    ));
    await vi.waitUntil(() => container.querySelector("input") !== null, 350);

    const toggle = container.querySelector<HTMLButtonElement>(".menu-toggle")!;
    const menu = container.querySelector<HTMLDivElement>(".color-dropdown.menu")!;

    toggle.click();
    await vi.waitFor(() => expect(menu.className).toContain("show"), 350);

    const active = menu.querySelector<HTMLLIElement>(".color-option.active");
    expect(active).not.toBeNull();
    active!.click();
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(changes).toEqual([]);
  });

  it("selects a keyword with the numpad Enter key", async () => {
    render(() => <DefaultColorPicker colorKeywords={["red"]} />);
    await vi.waitUntil(() => container.querySelector("input") !== null, 350);

    const input = container.querySelector<HTMLInputElement>("input")!;
    const toggle = container.querySelector<HTMLButtonElement>(".menu-toggle")!;
    const menu = container.querySelector<HTMLDivElement>(".color-dropdown.menu")!;

    toggle.click();
    await vi.waitFor(() => expect(menu.className).toContain("show"), 350);

    const keyword = menu.querySelector<HTMLLIElement>(".color-defaults li")!;
    keyword.focus();
    keyword.dispatchEvent(
      new KeyboardEvent("keydown", {
        bubbles: true,
        key: "Enter",
        code: "NumpadEnter",
      }),
    );

    await vi.waitFor(() => expect(input.value).toBe("rgb(255 0 0)"), 350);
  });

  it("ignores secondary pointer buttons and pointer movement without a drag", async () => {
    render(() => <DefaultColorPicker />);
    await vi.waitUntil(() => container.querySelector("input") !== null, 350);

    const input = container.querySelector<HTMLInputElement>("input")!;
    const toggle = container.querySelector<HTMLButtonElement>(".picker-toggle")!;
    const picker = container.querySelector<HTMLDivElement>(".color-dropdown.picker")!;
    const visual = picker.querySelector<HTMLElement>(".visual-control1")!;

    toggle.click();
    await vi.waitFor(() => expect(picker.className).toContain("show"), 350);

    const initialValue = input.value;
    visual.dispatchEvent(
      new PointerEvent("pointerdown", {
        bubbles: true,
        button: 1,
        clientX: 10,
        clientY: 10,
      }),
    );
    document.dispatchEvent(
      new PointerEvent("pointermove", {
        bubbles: true,
        clientX: 20,
        clientY: 20,
      }),
    );

    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(input.value).toBe(initialValue);
  });

  it("updates controls from pointer movement and clamps their positions", async () => {
    render(() => <DefaultColorPicker />);
    await vi.waitUntil(() => container.querySelector("input") !== null, 350);

    const input = container.querySelector<HTMLInputElement>("input")!;
    const toggle = container.querySelector<HTMLButtonElement>(".picker-toggle")!;
    const picker = container.querySelector<HTMLDivElement>(".color-dropdown.picker")!;
    const visuals = [...picker.querySelectorAll<HTMLElement>(".visual-control")];

    toggle.click();
    await vi.waitFor(() => expect(picker.className).toContain("show"), 350);

    visuals[0]!.dispatchEvent(
      new PointerEvent("pointerdown", {
        bubbles: true,
        button: 0,
        clientX: 10,
        clientY: 10,
      }),
    );
    await new Promise((resolve) => setTimeout(resolve, 50));
    const firstValue = input.value;
    document.dispatchEvent(
      new PointerEvent("pointermove", {
        bubbles: true,
        clientX: 2000,
        clientY: 2000,
      }),
    );
    await vi.waitFor(() => expect(input.value).not.toBe(firstValue), 350);

    visuals[1]!.dispatchEvent(
      new PointerEvent("pointerdown", {
        bubbles: true,
        button: 0,
        clientX: 10,
        clientY: 10,
      }),
    );
    await new Promise((resolve) => setTimeout(resolve, 50));
    const hueKnob = picker.querySelector<HTMLElement>(".color-slider")!;
    const initialHue = hueKnob.getAttribute("aria-valuenow");
    document.dispatchEvent(
      new PointerEvent("pointermove", {
        bubbles: true,
        clientX: 10,
        clientY: 2000,
      }),
    );
    await vi.waitFor(() => expect(hueKnob.getAttribute("aria-valuenow")).not.toBe(initialHue), 350);
  });

  it("ignores arrow keys on an unfocused control and handles upward movement", async () => {
    render(() => <DefaultColorPicker />);
    await vi.waitUntil(() => container.querySelector("input") !== null, 350);

    const input = container.querySelector<HTMLInputElement>("input")!;
    const toggle = container.querySelector<HTMLButtonElement>(".picker-toggle")!;
    const picker = container.querySelector<HTMLDivElement>(".color-dropdown.picker")!;
    const knob = picker.querySelector<HTMLElement>(".knob")!;

    toggle.click();
    await vi.waitFor(() => expect(picker.className).toContain("show"), 350);

    const initialValue = input.value;
    knob.dispatchEvent(
      new KeyboardEvent("keydown", {
        bubbles: true,
        key: "ArrowDown",
        code: "ArrowDown",
      }),
    );
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(input.value).toBe(initialValue);

    knob.focus();
    knob.dispatchEvent(
      new KeyboardEvent("keydown", {
        bubbles: true,
        key: "ArrowUp",
        code: "ArrowUp",
      }),
    );
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(input.value).toBe(initialValue);

    const alphaKnob = picker.querySelectorAll<HTMLElement>(".knob")[2]!;
    alphaKnob.focus();
    alphaKnob.dispatchEvent(
      new KeyboardEvent("keydown", {
        bubbles: true,
        key: "ArrowUp",
        code: "ArrowUp",
      }),
    );
    await new Promise((resolve) => setTimeout(resolve, 50));
  });

  it("ignores empty, non-finite, and invalid edited values", async () => {
    render(() => <DefaultColorPicker format="rgb" />);
    await vi.waitUntil(() => container.querySelector("input") !== null, 350);

    const input = container.querySelector<HTMLInputElement>("input")!;
    const toggle = container.querySelector<HTMLButtonElement>(".picker-toggle")!;
    const picker = container.querySelector<HTMLDivElement>(".color-dropdown.picker")!;

    toggle.click();
    await vi.waitFor(() => expect(picker.className).toContain("show"), 350);

    const field = picker.querySelector<HTMLInputElement>(".color-input")!;
    const initialValue = input.value;

    field.value = "";
    field.dispatchEvent(new Event("change", { bubbles: true }));

    const nonFiniteEvent = new Event("change", { bubbles: true });
    Object.defineProperty(nonFiniteEvent, "currentTarget", {
      value: { value: "Infinity" },
    });
    field.dispatchEvent(nonFiniteEvent);

    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(input.value).toBe(initialValue);
  });

  it("ignores invalid hexadecimal edits", async () => {
    render(() => <DefaultColorPicker format="hex" />);
    await vi.waitUntil(() => container.querySelector("input") !== null, 350);

    const input = container.querySelector<HTMLInputElement>("input")!;
    const toggle = container.querySelector<HTMLButtonElement>(".picker-toggle")!;
    const picker = container.querySelector<HTMLDivElement>(".color-dropdown.picker")!;
    const field = picker.querySelector<HTMLInputElement>(".color-input")!;

    toggle.click();
    await vi.waitFor(() => expect(picker.className).toContain("show"), 350);

    const initialValue = input.value;
    field.value = "not-a-color";
    field.dispatchEvent(new Event("change", { bubbles: true }));

    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(input.value).toBe(initialValue);
  });

  it("reports the pink appearance", async () => {
    render(() => <DefaultColorPicker />);
    await vi.waitUntil(() => container.querySelector("input") !== null, 350);

    const input = container.querySelector<HTMLInputElement>("input")!;
    const picker = container.querySelector<HTMLDivElement>(".color-dropdown.picker")!;
    const hueKnob = picker.querySelector<HTMLElement>(".color-slider")!;

    write(input, "hsl 320 100 50 Enter");
    await vi.waitFor(() => expect(hueKnob.getAttribute("aria-description")).toContain("pink"), 350);

    write(input, "hsl 350 100 50 Enter");
    await vi.waitFor(() => expect(hueKnob.getAttribute("aria-description")).toContain("red"), 350);
  });

  it("handles global positioning events while closed", async () => {
    render(() => <DefaultColorPicker />);
    await vi.waitUntil(() => container.querySelector("input") !== null, 350);

    const input = container.querySelector<HTMLInputElement>("input")!;
    const initialValue = input.value;

    window.dispatchEvent(new Event("resize"));
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(input.value).toBe(initialValue);
  });
});
