import {
  focus,
  getElementStyle,
  hasClass,
  keyArrowDown,
  keyArrowLeft,
  keyArrowRight,
  keyArrowUp,
  keyEnter,
  keySpace,
  ObjectEntries,
} from "@thednp/shorty";
import Color from "@thednp/color";
import ColorPicker from "@thednp/color-picker";
import { type Component, createMemo, For, Show } from "solid-js";
import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import type {
  ColorKeywords,
  ColorPresets,
  KeyProps,
  MenuProps,
  PresetsProps,
} from "../types/types";
import { usePickerContext } from "./ColorPickerContext";
import { getColorString } from "../util/getColorString";

const { ColorPalette } = ColorPicker;

const PresetsMenu: Component<PresetsProps> = (props) => {
  const { locale, value, setColor, format } = usePickerContext();
  const colors = createMemo(
    () =>
      new ColorPalette(
        props.colorPresets.hue,
        props.colorPresets.hueSteps,
        props.colorPresets.lightSteps,
        props.colorPresets.saturation,
      ).colors,
  );
  const colorsCount = () => colors().length;
  const fit = () => props.colorPresets.lightSteps;
  const isMultiLine = () => colorsCount() > fit();
  const rowCountHover = () => {
    if (isMultiLine() && colorsCount() > fit() * 4) return 5;
    if (isMultiLine() && colorsCount() > fit() * 3) return 4;
    if (isMultiLine() && colorsCount() > fit() * 2) return 3;
    return 2;
  };
  const rowCount = () => rowCountHover() - (colorsCount() <= fit() * 3 ? 1 : 2);
  const finalClass = () =>
    `color-options` +
    (isMultiLine() && colorsCount() > rowCount() * fit() ? " scrollable" : "") +
    (isMultiLine() ? " multiline" : "");

  const style = () => {
    const gap = isMultiLine() ? "1px" : "0.25rem";
    const optionSize = fit() > 5 && isMultiLine() ? 1.5 : isMultiLine() ? 1.75 : 2;
    const menuHeight = `${rowCount() * optionSize}rem`;
    const menuHeightHover = `calc(${rowCountHover()} * ${optionSize}rem + ${
      rowCountHover() - 1
    } * ${gap})`;

    return {
      "--grid-item-size": `${optionSize}rem`,
      "--grid-fit": fit(),
      "--grid-gap": gap,
      "--grid-height": menuHeight,
      "--grid-hover-height": menuHeightHover,
    };
  };

  return (
    <ul
      class={finalClass()}
      role="listbox"
      aria-label={locale().presetsLabel}
      style={style()}
      onKeyDown={props.keyHandler}
    >
      <For each={colors()}>
        {(color) => {
          const newColor = () => new Color(color, format());
          const newValue = () => getColorString(newColor(), format());
          const isActive = () => newValue() === value();
          return (
            <li
              tabindex={0}
              role="option"
              aria-selected={isActive() ? "true" : "false"}
              class={`color-option${isActive() ? " active" : ""}`}
              data-value={newValue()}
              onClick={() => setColor(newColor())}
              style={{ "background-color": newColor().toRgbCSS4String() }}
            >
              {newValue()}
            </li>
          );
        }}
      </For>
    </ul>
  );
};

const KeywordsMenu: Component<KeyProps> = (props) => {
  const { locale, value, setColor, format } = usePickerContext();

  return (
    <ul
      class="color-defaults"
      role="listbox"
      aria-label={locale().defaultsLabel}
      onKeyDown={props.keyHandler}
    >
      <For each={props.colorKeywords}>
        {(keyword) => {
          const [label, colorValue] =
            typeof keyword === "string"
              ? [keyword, keyword]
              : (ObjectEntries(keyword)[0] as [string, string]);
          const newColor = () => new Color(colorValue, format());
          const isActive = () =>
            newColor().isValid && getColorString(newColor(), format()) === value();
          return (
            <li
              class={`color-option${isActive() ? " active" : ""}`}
              onClick={() => {
                if (newColor().isValid) setColor(newColor());
              }}
              tabindex={0}
              role="option"
              data-value={colorValue}
              aria-selected={isActive() ? "true" : "false"}
            >
              {label}
            </li>
          );
        }}
      </For>
    </ul>
  );
};

const MenuDropdown: Component<MenuProps> = (props) => {
  const local = omit(props, "id", "class", "ref", "toggleMenu", "expanded", "locale");
  const id = () => `${props.id}-menu`;
  const menuClass = () => `color-dropdown menu${props.class}`;
  const setRef = (element: HTMLDivElement) => {
    props.ref(element);
  };
  const keyHandler: JSX.EventHandlerUnion<HTMLElement, KeyboardEvent> = (event) => {
    const { target, currentTarget, code } = event as typeof event & {
      target: EventTarget &
        HTMLElement & {
          previousElementSibling: HTMLElement | null;
          nextElementSibling?: HTMLElement | null;
          parentElement: HTMLElement;
        };
    };
    const { previousElementSibling, nextElementSibling, parentElement } = target;
    const isColorOptionsMenu = hasClass(currentTarget, "color-options");
    const allSiblings = [...parentElement.children] as (EventTarget & HTMLElement)[];
    const columnsCount = Number(getElementStyle(parentElement, "--grid-fit")) || 0;
    const currentIndex = allSiblings.indexOf(target as HTMLElement);
    const previousElement =
      currentIndex > -1 && columnsCount ? allSiblings[currentIndex - columnsCount] : undefined;
    const nextElement =
      currentIndex > -1 && columnsCount ? allSiblings[currentIndex + columnsCount] : undefined;

    if ([keyArrowDown, keyArrowUp, keySpace].includes(code)) {
      event.preventDefault();
    }

    if (isColorOptionsMenu) {
      if (previousElement && code === keyArrowUp) {
        focus(previousElement);
      } else if (nextElement && code === keyArrowDown) {
        focus(nextElement);
      } else if (previousElementSibling && code === keyArrowLeft) {
        focus(previousElementSibling);
      } else if (nextElementSibling && code === keyArrowRight) {
        focus(nextElementSibling);
      }
    } else if (previousElementSibling && [keyArrowLeft, keyArrowUp].includes(code)) {
      focus(previousElementSibling);
    } else if (nextElementSibling && [keyArrowRight, keyArrowDown].includes(code)) {
      focus(nextElementSibling);
    }

    if ([keyEnter, keySpace, "NumpadEnter"].includes(code)) {
      target.click();
    }
  };

  return (
    <Show when={local.colorKeywords || local.colorPresets}>
      <button
        class="menu-toggle btn-appearance"
        type="button"
        tabindex={props.expanded ? 0 : -1}
        aria-expanded={props.expanded ? "true" : "false"}
        aria-haspopup="menu"
        onClick={props.toggleMenu}
      >
        <span class="v-hidden">{props.locale.toggleLabel}</span>
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" aria-hidden="true">
          <path d="M98,158l157,156L411,158l27,27L255,368L71,185L98,158z" fill="#fff" />
        </svg>
      </button>
      <div id={id()} ref={setRef} class={menuClass()}>
        <Show when={local.colorPresets}>
          <PresetsMenu colorPresets={local.colorPresets as ColorPresets} keyHandler={keyHandler} />
        </Show>
        <Show when={local.colorKeywords}>
          <KeywordsMenu
            colorKeywords={local.colorKeywords as ColorKeywords}
            keyHandler={keyHandler}
          />
        </Show>
      </div>
    </Show>
  );
};

export default MenuDropdown;
