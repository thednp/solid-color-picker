import Color from "@thednp/color";
import {
  emulateTransitionEnd,
  focus,
  getBoundingClientRect,
  keyEnter,
  keyEscape,
  off,
  on,
  reflow,
} from "@thednp/shorty";

import { type Component, createEffect, createMemo, createSignal } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { ColorPickerProps } from "../types/types";
import PickerDropdown from "../parts/PickerDropdown";
import MenuDropdown from "../parts/MenuDropdown";
import { PickerContext, type ColorPickerContext } from "../parts/ColorPickerContext";
import initialControlPositions from "../util/initialControlPositions";
import offsetLength from "../util/offsetLength";
import { getLanguageStrings, languagePacks } from "../locales/getLanguageStrings";
import defaultValues from "../util/defaultValues";
import { getColorString } from "../util/getColorString";

// import default color picker style
import "./color-picker.css";

let pickerCount = 0;

const DefaultColorPicker: Component<ColorPickerProps> = (props) => {
  const generatedId = `color-picker-${pickerCount++}`;
  const id = () => props.id ?? generatedId;
  const lang = () => props.lang ?? defaultValues.lang;
  const theme = () => props.theme ?? defaultValues.theme;
  const format = () => props.format ?? defaultValues.format;
  const [inputValue, setInputValue] = createSignal<string>(
    () => props.value ?? defaultValues.value,
  );
  const [color, setColor] = createSignal<Color>(
    () => new Color(props.value ?? defaultValues.value, props.format ?? defaultValues.format),
  );
  const [open, setOpen] = createSignal<HTMLDivElement | undefined>(undefined);
  const [drag, setDrag] = createSignal<HTMLElement | undefined>(undefined);
  const [pickerShown, setPickerShown] = createSignal(false);
  const [menuShown, setMenuShown] = createSignal(false);
  const [position, setPosition] = createSignal("");
  const [controlPositions, setControlPositions] = createSignal(initialControlPositions);

  const locale = createMemo(() => {
    const language = lang();
    const languagePack = Object.hasOwn(languagePacks, language)
      ? getLanguageStrings(language)
      : getLanguageStrings(defaultValues.lang);

    return props.locale ? { ...languagePack, ...props.locale } : languagePack;
  });
  const value = createMemo(() => getColorString(color(), format()));
  const placeholder = () =>
    props.placeholder ?? locale().placeholder.replace(/%/g, format().toUpperCase());
  const isDark = () => color().isDark && color().a > 0.33;

  let mainRef!: HTMLDivElement;
  let pickerDropdown!: HTMLDivElement;
  let menuDropdown!: HTMLDivElement;
  let input!: HTMLInputElement;

  const pickerClass = () =>
    `${open() === pickerDropdown ? ` ${position()}` : ""}${pickerShown() ? " show" : ""}`;
  const menuClass = () =>
    `${open() === menuDropdown ? ` ${position()}` : ""}${menuShown() ? " show" : ""}`;

  const updateControlPositions = () => {
    const { h, s, v } = color().toHsv();
    const alpha = color().a;
    setControlPositions({
      c1x: s * offsetLength(),
      c1y: (1 - v) * offsetLength(),
      c2y: h * offsetLength(),
      c3y: (1 - alpha) * offsetLength(),
    });
  };

  const updateDropdownPosition = () => {
    const { top, bottom } = getBoundingClientRect(input);
    const { offsetHeight: elHeight } = input;
    const { clientHeight } = document.documentElement;
    const dropdown = open();
    /* istanbul ignore next -- defensive race guard */
    if (!dropdown) return;
    const { offsetHeight: dropHeight } = dropdown;
    const distanceBottom = clientHeight - bottom;
    const distanceTop = top;
    const bottomExceed = top + dropHeight + elHeight > clientHeight;
    const topExceed = top - dropHeight < 0;

    if ((!topExceed && bottomExceed) || distanceBottom < distanceTop) {
      setPosition("top");
    } else {
      setPosition("bottom");
    }
  };

  const hideTransitionEnd = (target: HTMLDivElement) => {
    if (open() !== target) return;

    setPosition("");
    setOpen(undefined);
    focus(input.previousElementSibling as HTMLButtonElement);
    setInputValue(value());
  };

  const hidePicker = () => {
    setPickerShown(false);
    reflow(pickerDropdown);
    emulateTransitionEnd(pickerDropdown, () => hideTransitionEnd(pickerDropdown));
  };

  const hideMenu = () => {
    setMenuShown(false);
    reflow(menuDropdown);
    emulateTransitionEnd(menuDropdown, () => hideTransitionEnd(menuDropdown));
  };

  const hideDropdown = () => {
    if (pickerShown()) hidePicker();
    else if (menuShown()) hideMenu();
  };

  const showMenu = () => {
    setOpen(menuDropdown);
    setPosition("bottom");
    setTimeout(() => {
      setMenuShown(true);
      reflow(menuDropdown);
      updateDropdownPosition();
      setPickerShown(false);
    }, 17);
  };

  const showPicker = () => {
    if (open() === pickerDropdown) return;
    setOpen(pickerDropdown);
    setPosition("bottom");
    updateControlPositions();
    input.focus();
    setTimeout(() => {
      setPickerShown(true);
      reflow(pickerDropdown);
      updateDropdownPosition();
      setMenuShown(false);
      input.focus();
    }, 17);
  };

  const toggleMenu = () => {
    if (open() !== menuDropdown) {
      showMenu();
    } else {
      hideMenu();
    }
  };

  const handleBlur: JSX.FocusEventHandler<HTMLDivElement, FocusEvent> = (event) => {
    const { currentTarget, relatedTarget } = event;
    if (!relatedTarget || !currentTarget.contains(relatedTarget as Node)) {
      hideDropdown();
    }
  };

  const handleDismiss: JSX.EventHandler<Document, KeyboardEvent> = (event) => {
    if (open() && event.key === keyEscape) {
      hideDropdown();
    }
  };

  const pointerUp: JSX.EventHandler<HTMLInputElement, PointerEvent> = (event) => {
    const selection = document.getSelection();

    if (
      !drag() &&
      (!selection || !selection.toString().length) &&
      !mainRef.contains(event.target as Node)
    ) {
      hideDropdown();
    }

    setDrag(undefined);
  };

  const toggleGlobalEvents = (add: boolean) => {
    const action = add ? on : off;

    action(window, "scroll", updateDropdownPosition);
    action(window, "resize", updateControlPositions);
    action(document, "keyup", handleDismiss);
    action(document, "pointerup", pointerUp);
  };

  const handleChange: JSX.EventHandler<HTMLInputElement, Event> = (event) => {
    setInputValue(event.currentTarget.value);
  };

  const updateColor = (newColor: Color) => {
    const newValue = getColorString(newColor, format());
    if (newValue !== value()) {
      props.onChange?.(newValue);
    }
    setColor(newColor);
  };

  const handleKeyUp: JSX.EventHandler<HTMLInputElement, KeyboardEvent> = (event) => {
    if (event.key === keyEnter) {
      const enteredValue = event.currentTarget.value;
      const newColor = new Color(enteredValue, format());

      if (enteredValue.length && newColor.isValid) {
        updateColor(newColor);
        updateControlPositions();
      }
    }
  };

  createEffect(
    () => pickerShown() || menuShown(),
    (isOpen) => {
      toggleGlobalEvents(isOpen);
      return () => toggleGlobalEvents(false);
    },
  );

  createEffect(
    () => ({ currentColor: color(), currentFormat: format() }),
    (state) => {
      setInputValue(getColorString(state.currentColor, state.currentFormat));
    },
  );

  createEffect(
    () => inputValue(),
    (nextValue) => {
      input.value = nextValue;
    },
  );

  const context: ColorPickerContext = {
    format,
    locale,
    value,
    color,
    setColor: updateColor,
    setInputValue,
    drag,
    setDrag,
    controlPositions,
    setControlPositions,
    updateControlPositions,
  };

  return (
    <PickerContext value={context}>
      <div
        class={[
          "color-picker",
          props.class,
          {
            "txt-dark": isDark(),
            "txt-light": !isDark(),
            light: theme() === "light",
            open: Boolean(open()),
          },
        ]}
        lang={lang()}
        ref={(element) => (mainRef = element)}
        onBlur={handleBlur}
      >
        <button
          class="picker-toggle btn-appearance"
          aria-expanded={pickerShown() ? "true" : "false"}
          aria-haspopup="dialog"
          type="button"
          onClick={showPicker}
        >
          <span class="v-hidden">
            {`${locale().pickerLabel}. ${locale().formatLabel}: ${format().toUpperCase()}`}
          </span>
        </button>
        <input
          ref={(element) => {
            input = element;
            element.value = inputValue();
          }}
          type="text"
          name={id()}
          id={id()}
          class="color-preview btn-appearance"
          autocomplete="off"
          spellcheck={false}
          tabindex={pickerShown() ? -1 : 0}
          placeholder={placeholder()}
          style={{ "background-color": value() }}
          onFocus={showPicker}
          onInput={handleChange}
          onKeyUp={handleKeyUp}
        />
        <PickerDropdown
          id={id()}
          class={pickerClass()}
          ref={(element) => (pickerDropdown = element)}
        />

        <MenuDropdown
          id={id()}
          class={menuClass()}
          ref={(element) => (menuDropdown = element)}
          colorPresets={props.colorPresets}
          colorKeywords={props.colorKeywords}
          expanded={menuShown() || pickerShown()}
          locale={locale()}
          toggleMenu={toggleMenu}
        />
      </div>
    </PickerContext>
  );
};

export default DefaultColorPicker;
