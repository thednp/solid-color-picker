import Color from "@thednp/color";
import { createContext, useContext } from "solid-js";
import initialControlPositions from "../util/initialControlPositions";
import type { LanguagePack, SupportedFormat } from "../types/types";

type Accessor<T> = () => T;
type Setter<T> = (value: T | ((previous: T) => T)) => T;

/** The reactive state shared by the picker and its dropdown parts. */
export type ColorPickerContext = {
  format: Accessor<SupportedFormat>;
  color: Accessor<Color>;
  setColor: (color: Color) => void;
  locale: Accessor<LanguagePack>;
  drag: Accessor<HTMLElement | undefined>;
  setDrag: Setter<HTMLElement | undefined>;
  value: Accessor<string>;
  setInputValue: Setter<string>;
  controlPositions: Accessor<typeof initialControlPositions>;
  setControlPositions: Setter<typeof initialControlPositions>;
  updateControlPositions: () => void;
};

export const PickerContext = createContext<ColorPickerContext>();

export const usePickerContext = (): ColorPickerContext => useContext(PickerContext);
