import type { Component } from "solid-js";

type InlineSvgProps = {
  source: string;
  class?: string;
  preserveAspectRatio?: string;
};

/**
 * Mounts a trusted, project-local SVG source inline.
 *
 * The source is imported with Vite's `?raw` suffix and receives only the
 * attributes declared by the local component.
 */
export const InlineSvg: Component<InlineSvgProps> = (props) => {
  const svgSource = () => {
    let source = props.source;

    if (props.class) {
      source = source.replace(
        /^<svg\b([^>]*)>/,
        (_match, attributes: string) => `<svg${attributes} class="${props.class}">`,
      );
    }

    if (props.preserveAspectRatio) {
      source = source.replace(
        /^<svg\b([^>]*)>/,
        (_match, attributes: string) =>
          `<svg${attributes} preserveAspectRatio="${props.preserveAspectRatio}">`,
      );
    }

    return source;
  };

  return <span class="inline-svg" innerHTML={svgSource()} />;
};

export default InlineSvg;
