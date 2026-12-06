import { type ColorPickerProps, DefaultColorPicker } from "~/index";
import { omit } from "solid-js";

export default function DefaultPicker(props: ColorPickerProps) {
  const other = omit(props, "id");
  const id = props.id || "test-color-picker";

  return (
    <>
      <label for={id}>Default Color Picker</label>
      <DefaultColorPicker id={id} {...other} />
    </>
  );
}
