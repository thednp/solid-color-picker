import Color from "@thednp/color";
import {
  getBoundingClientRect,
  keyArrowDown,
  keyArrowLeft,
  keyArrowRight,
  keyArrowUp,
  off,
  on,
} from "@thednp/shorty";
import { type Component, createEffect, For } from "solid-js";
import { dynamic, type JSX } from "@solidjs/web";
import type { ControlProps, PickerProps } from "../types/types";
import type { NumericFormat } from "../types/formats";
import type { ColorFormatComponent } from "../types/colorFormat";
import { usePickerContext } from "./ColorPickerContext";
import offsetLength from "../util/offsetLength";
import { colorFormats, createColorFromValues } from "../util/colorFormats";
import { getColorString } from "../util/getColorString";

const { roundPart } = Color;

const ColorControls: Component<ControlProps> = (props) => {
  const { drag, setDrag, color, setColor, locale, format, controlPositions, setControlPositions } =
    usePickerContext();
  let controlsParentRef!: HTMLDivElement;
  const hueGradient = `linear-gradient(
    rgb(255 0 0) 0%, rgb(255 255 0) 16.67%,
    rgb(0 255 0) 33.33%,
    rgb(0 255 255) 50%,
    rgb(0 0 255) 66.67%,
    rgb(255 0 255) 83.33%,
    rgb(255 0 0) 100%
  )`;
  const hue = () => controlPositions().c2y / offsetLength();
  const lightness = () => roundPart(color().toHsv().v * 100);
  const saturation = () => roundPart(color().toHsv().s * 100);
  const alpha = () => 1 - controlPositions().c3y / offsetLength();
  const fill = () =>
    new Color(
      {
        h: hue() * 360,
        s: 100,
        l: 50,
        a: alpha(),
      },
      "hsl",
    );
  const fillGradient = () => {
    const alphaPercent = roundPart(alpha() * 100);

    return `linear-gradient(rgb(0 0 0 / 0%) 0%, rgb(0 0 0 / ${alphaPercent}%) 100%),
      linear-gradient(to right, rgb(255 255 255 / ${alphaPercent}%) 0%, ${fill().toRgbCSS4String()} 100%),
      linear-gradient(rgb(255 255 255) 0%, rgb(255 255 255) 100%)`;
  };

  const appearance = () => {
    const hsl = color().toHsl();
    const hsv = color().toHsv();
    const hueDegrees = roundPart(hsl.h * 360);
    const saturationSource = hsl.s;
    const saturationPercent = roundPart(saturationSource * 100);
    const lightnessPercent = roundPart(hsl.l * 100);
    const hsvLightness = hsv.v * 100;

    let colorName = locale().black;

    /* istanbul ignore else */
    if (lightnessPercent === 100 && saturationPercent === 0) {
      colorName = locale().white;
    } else if (lightnessPercent === 0) {
      colorName = locale().black;
    } else if (saturationPercent === 0) {
      colorName = locale().grey;
    } else if (hueDegrees < 15 || hueDegrees >= 345) {
      colorName = locale().red;
    } else if (hueDegrees >= 15 && hueDegrees < 45) {
      colorName = hsvLightness > 80 && saturationPercent > 80 ? locale().orange : locale().brown;
    } else if (hueDegrees >= 45 && hueDegrees < 75) {
      const isGold =
        hueDegrees > 46 && hueDegrees < 54 && hsvLightness < 80 && saturationPercent > 90;
      const isOlive = hueDegrees >= 54 && hueDegrees < 75 && hsvLightness < 80;
      colorName = isGold ? locale().gold : locale().yellow;
      colorName = isOlive ? locale().olive : colorName;
    } else if (hueDegrees >= 75 && hueDegrees < 155) {
      colorName = hsvLightness < 68 ? locale().green : locale().lime;
    } else if (hueDegrees >= 155 && hueDegrees < 175) {
      colorName = locale().teal;
    } else if (hueDegrees >= 175 && hueDegrees < 195) {
      colorName = locale().cyan;
    } else if (hueDegrees >= 195 && hueDegrees < 255) {
      colorName = locale().blue;
    } else if (hueDegrees >= 255 && hueDegrees < 270) {
      colorName = locale().violet;
    } else if (hueDegrees >= 270 && hueDegrees < 295) {
      colorName = locale().magenta;
    } else if (hueDegrees >= 295 && hueDegrees < 345) {
      colorName = locale().pink;
    }
    return colorName;
  };

  const pointerDown: JSX.EventHandler<HTMLDivElement, PointerEvent> = (event) => {
    if (event.button !== 0) return;

    const { currentTarget, target, pageX, pageY } = event;
    const elements = [...controlsParentRef.children] as [HTMLElement, HTMLElement, HTMLElement];
    const [visual] = [...currentTarget.children] as [HTMLElement, HTMLElement];

    const { left, top } = getBoundingClientRect(visual);
    const { documentElement } = document;
    const offsetX = pageX - documentElement.scrollLeft - left;
    const offsetY = pageY - documentElement.scrollTop - top;

    setDrag(visual);

    /* istanbul ignore else */
    if (elements[0].contains(target as Node)) {
      changeControl1(offsetX, offsetY);
    } else if (elements[1].contains(target as Node)) {
      changeControl2(offsetY);
    } else if (elements[2].contains(target as Node)) {
      changeAlpha(offsetY);
    }
    event.preventDefault();
  };

  const pointerMove: JSX.EventHandler<HTMLDivElement, PointerEvent> = (event) => {
    const { pageX, pageY } = event;
    const draggedElement = drag();
    /* istanbul ignore next -- defensive race guard */
    if (!draggedElement) return;

    const elements = [...controlsParentRef.children] as [HTMLElement, HTMLElement, HTMLElement];
    const controlRect = getBoundingClientRect(draggedElement);
    const { documentElement } = document;
    const offsetX = pageX - documentElement.scrollLeft - controlRect.left;
    const offsetY = pageY - documentElement.scrollTop - controlRect.top;

    /* istanbul ignore else */
    if (elements[0].contains(draggedElement)) {
      changeControl1(offsetX, offsetY);
    } else if (elements[1].contains(draggedElement)) {
      changeControl2(offsetY);
    } else if (elements[2].contains(draggedElement)) {
      changeAlpha(offsetY);
    }
  };

  const handleScroll: JSX.EventHandler<HTMLDivElement, Event> = (event) => {
    event.stopPropagation();
    event.preventDefault();
  };

  const handleKnobs: JSX.EventHandler<HTMLDivElement, KeyboardEvent> = (event) => {
    const { target, code } = event;

    if (![keyArrowUp, keyArrowDown, keyArrowLeft, keyArrowRight].includes(code)) return;
    event.preventDefault();

    const elements = [...controlsParentRef.children] as [HTMLElement, HTMLElement, HTMLElement];
    const { activeElement } = document;
    const yRatio = offsetLength() / 360;
    const previousControlPositions = controlPositions();

    if (activeElement === target) {
      /* istanbul ignore else */
      if (elements[0].contains(target as Node)) {
        const xRatio = offsetLength() / 100;

        if ([keyArrowLeft, keyArrowRight].includes(code)) {
          const c1x = previousControlPositions.c1x + (code === keyArrowRight ? xRatio : -xRatio);
          changeControl1(c1x, previousControlPositions.c1y);
        }

        if ([keyArrowUp, keyArrowDown].includes(code)) {
          const c1y = previousControlPositions.c1y + (code === keyArrowDown ? yRatio : -yRatio);
          changeControl1(previousControlPositions.c1x, c1y);
        }
      } else if (elements[1].contains(target as Node)) {
        const c2y =
          previousControlPositions.c2y +
          ([keyArrowDown, keyArrowRight].includes(code) ? yRatio : -yRatio);
        changeControl2(c2y);
      } else if (elements[2].contains(target as Node)) {
        const c3y =
          previousControlPositions.c3y +
          ([keyArrowDown, keyArrowRight].includes(code) ? yRatio : -yRatio);
        changeAlpha(c3y);
      }
      handleScroll(event);
    }
  };

  const changeControl1 = (x: number, y: number) => {
    let offsetX = 0;
    let offsetY = 0;

    if (x > offsetLength()) offsetX = offsetLength();
    else if (x >= 0) offsetX = x;

    if (y > offsetLength()) offsetY = offsetLength();
    else if (y >= 0) offsetY = y;

    const previousControlPositions = controlPositions();
    const hueValue = previousControlPositions.c2y / offsetLength();
    const saturationValue = offsetX / offsetLength();
    const lightnessValue = 1 - offsetY / offsetLength();
    const alphaValue = 1 - previousControlPositions.c3y / offsetLength();

    setColor(
      new Color(
        {
          h: hueValue * 360,
          s: saturationValue * 100,
          v: lightnessValue * 100,
          a: alphaValue,
        },
        "hsv",
      ),
    );
    setControlPositions((previous) => ({
      ...previous,
      c1x: offsetX,
      c1y: offsetY,
    }));
  };

  const changeControl2 = (y: number) => {
    let offsetY = 0;

    if (y > offsetLength()) offsetY = offsetLength();
    else if (y >= 0) offsetY = y;

    const previousControlPositions = controlPositions();
    const hueValue = offsetY / offsetLength();
    const saturationValue = previousControlPositions.c1x / offsetLength();
    const lightnessValue = 1 - previousControlPositions.c1y / offsetLength();
    const alphaValue = 1 - previousControlPositions.c3y / offsetLength();

    setColor(
      new Color(
        {
          h: hueValue * 360,
          s: saturationValue * 100,
          v: lightnessValue * 100,
          a: alphaValue,
        },
        "hsv",
      ),
    );
    setControlPositions((previous) => ({
      ...previous,
      c2y: offsetY,
    }));
  };

  const changeAlpha = (y: number) => {
    let offsetY = 0;

    if (y > offsetLength()) offsetY = offsetLength();
    else if (y >= 0) offsetY = y;

    const alphaValue = 1 - offsetY / offsetLength();
    setColor(color().clone().setAlpha(alphaValue));
    setControlPositions((previous) => ({
      ...previous,
      c3y: offsetY,
    }));
  };

  createEffect(
    () => drag(),
    (isDragging) => {
      if (isDragging) on(document, "pointermove", pointerMove);
      else off(document, "pointermove", pointerMove);
      return () => off(document, "pointermove", pointerMove);
    },
  );

  return (
    <div
      class={`color-controls ${format()}`}
      ref={(element) => {
        controlsParentRef = element;
      }}
    >
      <div class="color-control" role="presentation" tabindex={-1} onPointerDown={pointerDown}>
        <div class="visual-control visual-control1" style={{ background: fillGradient() }} />
        <div
          class="color-pointer knob"
          role="slider"
          tabindex={0}
          aria-live="polite"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`${locale().lightnessLabel} & ${locale().saturationLabel}`}
          aria-valuetext={`${lightness()}% & ${saturation()}%`}
          aria-valuenow={lightness()}
          onKeyDown={handleKnobs}
          style={{
            transform: `translate3d(${controlPositions().c1x - 4}px, ${
              controlPositions().c1y - 4
            }px, 0px)`,
          }}
        />
      </div>
      <div class="color-control" role="presentation" tabindex={-1} onPointerDown={pointerDown}>
        <div class="visual-control visual-control2" style={{ background: hueGradient }} />
        <div
          class="color-slider knob"
          aria-live="polite"
          role="slider"
          tabindex={0}
          aria-label={locale().hueLabel}
          aria-valuemin={0}
          aria-valuemax={360}
          aria-description={`${locale().valueLabel}: ${props.stringValue}. ${locale().appearanceLabel}: ${appearance()}.`}
          aria-valuetext={`${roundPart(hue() * 360)}°`}
          aria-valuenow={roundPart(hue() * 360)}
          onKeyDown={handleKnobs}
          style={{
            transform: `translate3d(0px, ${controlPositions().c2y - 4}px, 0px)`,
          }}
        />
      </div>
      <div class="color-control" role="presentation" tabindex={-1} onPointerDown={pointerDown}>
        <div
          class="visual-control visual-control3"
          style={{
            background: `linear-gradient(${fill().setAlpha(1).toRgbCSS4String()} 0%, ${fill()
              .clone()
              .setAlpha(0)
              .toRgbCSS4String()} 100%)`,
          }}
        />
        <div
          class="color-slider knob"
          aria-live="polite"
          role="slider"
          tabindex={0}
          aria-label={locale().alphaLabel}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuetext={`${roundPart(alpha() * 100)}%`}
          aria-valuenow={roundPart(alpha() * 100)}
          onKeyDown={handleKnobs}
          style={{
            transform: `translate3d(0px, ${controlPositions().c3y - 4}px, 0px)`,
          }}
        />
      </div>
    </div>
  );
};

type NumericFieldProps = {
  id: string;
  component: ColorFormatComponent;
  value: number;
  label: string | undefined;
  onChange: JSX.EventHandler<HTMLInputElement, Event>;
};

const NumericField: Component<NumericFieldProps> = (props) => {
  let input!: HTMLInputElement;

  createEffect(
    () => props.value,
    (value) => {
      input.value = String(value);
    },
  );

  return (
    <input
      id={props.id}
      ref={(element) => {
        input = element;
        element.value = String(props.value);
      }}
      type="number"
      class={`color-input ${props.component.key}`}
      autocomplete="off"
      spellcheck={false}
      min={props.component.min}
      max={props.component.max}
      step={props.component.step}
      aria-label={props.label}
      onChange={props.onChange}
    />
  );
};

const NumericForm: Component<PickerProps> = (props) => {
  const { format, locale, color, setColor, updateControlPositions } = usePickerContext();
  const config = () => colorFormats[format() as NumericFormat];
  const values = () => config().values(color());
  const setRef = (element: HTMLDivElement) => {
    props.ref(element);
  };

  const changeComponent = (
    component: ColorFormatComponent,
    event: Event & { currentTarget: HTMLInputElement },
  ) => {
    const currentFormat = format() as NumericFormat;
    const rawValue = event.currentTarget.value;
    if (!rawValue.trim()) return;

    const parsedValue = Number(rawValue);
    if (!Number.isFinite(parsedValue)) return;

    const nextValue = Math.min(component.max, Math.max(component.min, parsedValue));
    const nextValues = {
      ...values(),
      [component.source]: nextValue,
    };
    const newColor = createColorFromValues(currentFormat, nextValues);
    setColor(newColor);
    updateControlPositions();
  };

  return (
    <div
      class={`color-dropdown picker${props.class}`}
      role="group"
      id={`${props.id}-picker`}
      ref={setRef}
    >
      <ColorControls stringValue={getColorString(color(), format())} />
      <div class={`color-form ${format()}`}>
        <For each={config().components} keyed={false}>
          {(component) => (
            <>
              <label for={`color_${format()}_${component().key}_${props.id}`}>
                <span aria-hidden="true">{`${component().prefix}:`}</span>
                <span class="v-hidden">{locale()[component().label]}</span>
              </label>
              <NumericField
                id={`color_${format()}_${component().key}_${props.id}`}
                component={component()}
                value={values()[component().source]!}
                label={locale()[component().label]}
                onChange={(event) => changeComponent(component(), event)}
              />
            </>
          )}
        </For>
      </div>
    </div>
  );
};

const HexForm: Component<PickerProps> = (props) => {
  const { locale, color, setColor, updateControlPositions } = usePickerContext();
  const hex = () => color().toHexString(true);
  let hexInput!: HTMLInputElement;
  const setRef = (element: HTMLDivElement) => {
    props.ref(element);
  };

  createEffect(
    () => hex(),
    (value) => {
      hexInput.value = value;
    },
  );

  const changeHex: JSX.EventHandler<HTMLInputElement, Event> = (event) => {
    const newValue = event.currentTarget.value;
    const newColor = new Color(newValue, "hex");
    if (newValue.length && newColor.isValid) {
      setColor(newColor);
      updateControlPositions();
    }
  };

  return (
    <div
      class={`color-dropdown picker${props.class}`}
      role="group"
      id={`${props.id}-picker`}
      ref={setRef}
    >
      <ColorControls stringValue={`${locale().hexLabel}: ${hex()}`} />
      <div class="color-form hex">
        <label for={`color_hex_${props.id}`}>
          <span aria-hidden="true">#:</span>
          <span class="v-hidden">{locale().hexLabel}</span>
        </label>
        <input
          id={`color_hex_${props.id}`}
          ref={(element) => {
            hexInput = element;
            element.value = hex();
          }}
          type="text"
          class="color-input hex"
          autocomplete="off"
          spellcheck={false}
          aria-label={locale().hexLabel}
          onChange={changeHex}
        />
      </div>
    </div>
  );
};

const PickerDropdown: Component<PickerProps> = (props) => {
  const { format } = usePickerContext();
  const FormatForm = dynamic(() => (format() === "hex" ? HexForm : NumericForm));
  const setRef = (element: HTMLDivElement) => {
    props.ref(element);
  };

  return <FormatForm id={props.id} class={props.class} ref={setRef} />;
};

export default PickerDropdown;
