import { ObjectEntries, ObjectKeys, ObjectValues } from "@thednp/shorty";
import Color from "@thednp/color";
import { For, createEffect, createSignal } from "solid-js";
import Fill from "./assets/fill.svg?raw";
import Logo from "./assets/solid-2.svg?raw";
import Plus from "./assets/plus.svg?raw";
import "./style.css";
// The demo imports the component from the sources, the published stylesheets
// live in the distribution, so the shared ones are imported from their source
// package here. Consumers import "@thednp/solid-color-picker/style.css".
import "@thednp/color-picker/color-picker.css";

import Pre from "./Pre";
import { DefaultColorPicker } from "../src";
import { getLanguageStrings } from "../src/locales/getLanguageStrings";
import type { SupportedFormat, SupportedLanguage } from "../src/types/types";
import { supportedFormats } from "../src/util/colorFormats";
import { getColorString } from "../src/util/getColorString";
import getLocale from "./util/locales";
import InlineSvg from "./util/InlineSvg";

const App = () => {
  const [format, setFormat] = createSignal<SupportedFormat>("rgb");
  const [lang, setLang] = createSignal<SupportedLanguage>("en");
  const [instanceColor, setInstanceColor] = createSignal("rgb(37 84 189)");
  const [canonicalColor, setCanonicalColor] = createSignal("rgb(37 84 189)");
  const [theme, setTheme] = createSignal<"dark" | "light">("dark");
  const locale = () => getLanguageStrings(lang());
  const [hue, setHue] = createSignal(0);
  const [lightSteps, setLightSteps] = createSignal(10);
  const [hueSteps, setHueSteps] = createSignal(12);
  const [saturation, setSaturation] = createSignal(100);
  const presets = () => ({
    hue: hue(),
    hueSteps: hueSteps(),
    lightSteps: lightSteps(),
    saturation: saturation(),
  });
  const [keywords, setKeywords] = createSignal<Record<string, string>[]>([
    { default: "rgb(37 84 189)" },
    { complementary: "rgb(189 142 37)" },
  ]);
  const [colorLabel, setColorLabel] = createSignal("");
  const [colorValue, setColorValue] = createSignal("");
  const [palette, setPalette] = createSignal(true);
  const appLocale = () => getLocale(lang());
  const resetKeywordForm = () => {
    setColorValue("");
    setColorLabel("");
  };

  createEffect(
    () => lang(),
    (newLang) => {
      if (newLang === "ar") {
        document.documentElement.setAttribute("dir", "rtl");
      } else {
        document.documentElement.removeAttribute("dir");
      }
    },
  );

  createEffect(
    () => ({ newFormat: format(), currentValue: canonicalColor() }),
    ({ newFormat, currentValue }) => {
      const currentColor = new Color(currentValue, newFormat);
      setInstanceColor(getColorString(currentColor, newFormat));
    },
  );

  const updateThemeColors = (newColor: Color) => {
    const isDark = newColor.isDark && newColor.a > 0.33;
    document.documentElement.style.setProperty(
      "--text-color",
      isDark ? "rgb(255 255 255 / 75%)" : "rgb(0 0 0 / 70%)",
    );
    document.documentElement.style.setProperty(
      "--heading-color",
      isDark ? "rgb(255 255 255 / 95%)" : "rgb(0 0 0 / 85%)",
    );
    document.documentElement.style.setProperty(
      "--bg-color",
      isDark ? "rgb(255 255 255 / 15%)" : "rgb(0 0 0 / 10%)",
    );
  };

  const paint = (color: string, colorFormat: SupportedFormat) => {
    const newColor = new Color(color, colorFormat);
    const newColor90 = new Color(color, colorFormat).spin(90);
    const newColor180 = new Color(color, colorFormat).spin(180);
    const newColor270 = new Color(color, colorFormat).spin(270);
    const rgbValue = newColor.toRgbCSS4String();

    document.documentElement.style.setProperty("--color", rgbValue);
    document.documentElement.style.setProperty("--color90", newColor90.toRgbCSS4String());
    document.documentElement.style.setProperty("--color180", newColor180.toRgbCSS4String());
    document.documentElement.style.setProperty("--color270", newColor270.toRgbCSS4String());

    const favicon = document.getElementById("favicon");
    const faviconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="${rgbValue}"><path d="M0 32a32 32 0 1 0 64 0a32 32 0 1 0 -64 0M21.83 47.18v-30.3q0 -4.65 2.66-6.79T33 7.96c2.78 -0.15 5.55 0.42 8.04 1.67c0.23 0.13 0.45 0.28 0.66 0.43q2.85 2.1 2.85 6.9v9.97l-6.37 0.82v-9.22q0 -2.55 -0.98 -3.94t-4.05 -1.39q-2.93 0 -3.86 1.46t-0.94 3.79v27.23q0 1.95 1.05 3.23t3.75 1.27q2.77 0 3.9 -1.27t1.13 -3.23v-8.7l6.38 -0.75v10.95q0 3.98 -2.92 6.15t-8.4 2.17c-2.79 0.17 -5.57 -0.45 -8.03 -1.79C25.01 53.6 24.82 53.47 24.64 53.33q-2.81 -2.17 -2.81 -6.15z"></path></svg>`;
    favicon?.setAttribute("href", `data:image/svg+xml,${encodeURIComponent(faviconSvg)}`);
    updateThemeColors(newColor);
  };

  const onChange = (color: string) => {
    const newColor = new Color(color, format());

    setCanonicalColor(newColor.toRgbCSS4String());
    setInstanceColor(getColorString(newColor, format()));
  };

  // The fill background reads its gradient stops from the custom properties,
  // they must exist before the first change event, so paint once on mount and
  // on every color change. Both reactive values are read in the compute so
  // they are tracked, the callback stays a plain DOM write.
  createEffect(
    () => ({ color: canonicalColor(), currentFormat: format() }),
    ({ color, currentFormat }) => paint(color, currentFormat),
  );

  return (
    <>
      <div class="fill-wrapper">
        <InlineSvg source={Fill} class="fill" preserveAspectRatio="xMidYMid slice" />
      </div>
      <header class="container">
        <div class="row">
          <div class="col col-lg-6 mx-auto mb-5" style={{ "padding-top": "15vh" }}>
            <h1 class="v-hidden">Solid Color Picker</h1>
            <InlineSvg source={Logo} class="logo mx-auto" />
          </div>
        </div>
      </header>
      <main class="container">
        <div class="row">
          <div class="col col-lg-6 mx-auto">
            <label class="v-hidden" for="my-color-picker">
              Default Color Picker
            </label>
            <DefaultColorPicker
              id="my-color-picker"
              format={format()}
              theme={theme()}
              lang={lang()}
              value="rgb(37 84 189)"
              onChange={onChange}
              colorKeywords={keywords().length ? keywords() : undefined}
              colorPresets={palette() ? presets() : undefined}
            />
            <Pre
              id="color-picker-sample-code"
              class="position-relative mb-3"
              color={instanceColor()}
              format={format()}
              lang={lang()}
              theme={theme()}
              presets={palette() ? presets() : undefined}
              keywords={keywords().length ? keywords() : undefined}
            />
          </div>
        </div>

        <div class="collapse" id="color-picker-settings">
          <div class="row">
            <div class="col col-lg-6 d-flex mb-3 mx-auto">
              <span>{locale().formatLabel}</span>
              <div class="btn-toolbar gap-1 ms-auto format-toolbar">
                <For each={supportedFormats}>
                  {(formatValue) => (
                    <button
                      class={["btn", { active: format() === formatValue }]}
                      type="button"
                      onClick={() => setFormat(formatValue)}
                    >
                      {formatValue.toUpperCase()}
                    </button>
                  )}
                </For>
              </div>
            </div>
          </div>
          <div class="row">
            <div class="col col-lg-6 d-flex mb-3 mx-auto">
              <span>{appLocale().theme}</span>
              <div class="btn-toolbar ms-auto">
                <button
                  class={["btn", { active: theme() === "dark" }]}
                  type="button"
                  onClick={() => setTheme("dark")}
                >
                  Dark
                </button>
                <button
                  class={["btn", { active: theme() === "light" }]}
                  type="button"
                  onClick={() => setTheme("light")}
                >
                  Light
                </button>
              </div>
            </div>
          </div>
          <div class="row">
            <div class="col col-lg-6 mx-auto">
              <div class="d-flex mb-3 gap-1">
                <div class="col d-flex gap-1">
                  <input
                    id="enable_palette"
                    class="m-0"
                    type="checkbox"
                    autocomplete="off"
                    checked={palette()}
                    onChange={() => setPalette(!palette())}
                  />
                  <label class="m-0" for="enable_palette">
                    {appLocale().palette}
                  </label>
                </div>
                <div class="col ms-auto">
                  <div class="d-flex gap-1">
                    <div class="col">
                      <label for="hue_select" class="v-hidden">
                        {locale().hueLabel}
                      </label>
                      <input
                        id="hue_select"
                        type="number"
                        class="input"
                        autocomplete="off"
                        min={0}
                        max={359}
                        step={1}
                        spellcheck={false}
                        placeholder={locale().hueLabel}
                        value={hue()}
                        onChange={(event) => setHue(Number(event.target.value))}
                      />
                    </div>
                    <div class="col">
                      <label for="hueSteps_select" class="v-hidden">
                        {appLocale().hueSteps}
                      </label>
                      <input
                        id="hueSteps_select"
                        type="number"
                        class="input"
                        autocomplete="off"
                        min={1}
                        max={24}
                        step={1}
                        spellcheck={false}
                        value={hueSteps()}
                        placeholder={appLocale().hueSteps}
                        onChange={(event) => setHueSteps(Number(event.target.value))}
                      />
                    </div>
                    <div class="col">
                      <label for="lightSteps_select" class="v-hidden">
                        {appLocale().ligthSteps}
                      </label>
                      <input
                        id="lightSteps_select"
                        type="number"
                        class="input"
                        autocomplete="off"
                        min={1}
                        max={24}
                        step={1}
                        spellcheck={false}
                        value={lightSteps()}
                        placeholder={appLocale().ligthSteps}
                        onChange={(event) => setLightSteps(Number(event.target.value))}
                      />
                    </div>
                    <div class="col">
                      <label for="saturation_select" class="v-hidden">
                        {locale().saturationLabel}
                      </label>
                      <input
                        id="saturation_select"
                        type="number"
                        class="input"
                        autocomplete="off"
                        min={1}
                        max={100}
                        step={1}
                        spellcheck={false}
                        value={saturation()}
                        placeholder={locale().saturationLabel}
                        onChange={(event) => setSaturation(Number(event.target.value))}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div class="row">
            <div class="col col-lg-6 mx-auto">
              <div class="d-flex mb-3">
                <div class="col me-auto">{locale().presetsLabel}</div>
                <div class="col d-flex align-items-center gap-1">
                  <label for="add_key_label">
                    <span class="v-hidden">{appLocale().label}</span>
                  </label>
                  <input
                    id="add_key_label"
                    type="text"
                    class="input"
                    autocomplete="off"
                    spellcheck={false}
                    placeholder={appLocale().label}
                    value={colorLabel()}
                    onInput={(event) => setColorLabel(event.target.value)}
                  />
                  <label for="add_key_value">
                    <span class="v-hidden">{appLocale().value}</span>
                  </label>
                  <input
                    id="add_key_value"
                    type="text"
                    class="input"
                    autocomplete="off"
                    spellcheck={false}
                    placeholder={appLocale().value}
                    value={colorValue()}
                    onInput={(event) => setColorValue(event.target.value)}
                  />
                  <button
                    class="btn-option m-0 p-0"
                    type="button"
                    onClick={() => {
                      const newColor = new Color(colorValue() || colorLabel());
                      if (!colorValue() && !colorLabel()) {
                        return alert(appLocale().noColor);
                      }
                      if (!newColor.isValid) {
                        const temp = colorValue() || colorLabel();
                        resetKeywordForm();
                        return alert(appLocale().invalidColor.replace(/\%/g, temp));
                      }
                      if (keywords().some((keyword) => ObjectValues(keyword)[0] === colorLabel())) {
                        const temp = colorLabel();
                        resetKeywordForm();
                        return alert(appLocale().invalidLabel.replace(/\%/g, temp));
                      }
                      setKeywords([
                        ...keywords(),
                        !colorValue()
                          ? { [colorLabel()]: colorLabel() }
                          : { [colorLabel()]: colorValue() },
                      ]);
                      resetKeywordForm();
                    }}
                  >
                    <span class="v-hidden">Add</span>
                    <InlineSvg source={Plus} />
                  </button>
                </div>
              </div>
              {keywords().length ? (
                <div class="d-flex justify-content-end mb-3">
                  <div class="btn-toolbar gap-1">
                    <For each={keywords()}>
                      {(keyword) => {
                        const [label] = ObjectEntries(keyword)[0] as [string, string];
                        return (
                          <button
                            class="btn"
                            type="button"
                            onClick={() =>
                              setKeywords(
                                keywords().filter((item) => ObjectKeys(item)[0] !== label),
                              )
                            }
                          >
                            {label}
                          </button>
                        );
                      }}
                    </For>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
          <div class="row">
            <div class="col col-lg-6 d-flex justify-content-between mx-auto mb-3">
              <span>{appLocale().language}</span>
              <div class="btn-toolbar scrollable">
                <button
                  class={["btn", { active: lang() === "en" }]}
                  type="button"
                  onClick={() => setLang("en")}
                >
                  EN
                </button>
                <button
                  class={["btn", { active: lang() === "ru" }]}
                  type="button"
                  onClick={() => setLang("ru")}
                >
                  RU
                </button>
                <button
                  class={["btn", { active: lang() === "ar" }]}
                  type="button"
                  onClick={() => setLang("ar")}
                >
                  AR
                </button>
                <button
                  class={["btn", { active: lang() === "fr" }]}
                  type="button"
                  onClick={() => setLang("fr")}
                >
                  FR
                </button>
                <button
                  class={["btn", { active: lang() === "de" }]}
                  type="button"
                  onClick={() => setLang("de")}
                >
                  DE
                </button>
                <button
                  class={["btn", { active: lang() === "es" }]}
                  type="button"
                  onClick={() => setLang("es")}
                >
                  ES
                </button>
                <button
                  class={["btn", { active: lang() === "ro" }]}
                  type="button"
                  onClick={() => setLang("ro")}
                >
                  RO
                </button>
                <button
                  class={["btn", { active: lang() === "pl" }]}
                  type="button"
                  onClick={() => setLang("pl")}
                >
                  PL
                </button>
                <button
                  class={["btn", { active: lang() === "pt" }]}
                  type="button"
                  onClick={() => setLang("pt")}
                >
                  PT
                </button>
                <button
                  class={["btn", { active: lang() === "ja" }]}
                  type="button"
                  onClick={() => setLang("ja")}
                >
                  JP
                </button>
                <button
                  class={["btn", { active: lang() === "zh" }]}
                  type="button"
                  onClick={() => setLang("zh")}
                >
                  ZH
                </button>
                <button
                  class={["btn", { active: lang() === "ko" }]}
                  type="button"
                  onClick={() => setLang("ko")}
                >
                  KO
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
      <footer class="d-block position-relative z-0">
        <div class="row">
          <div class="col col-lg-6 mx-auto">
            <div class="d-flex justify-content-between">
              <p class="copy">
                <a target="_blank" href="https://github.com/thednp">
                  thednp
                </a>{" "}
                © {new Date().getFullYear()}
              </p>
              <p class="links">
                <a
                  target="_blank"
                  href="https://github.com/thednp/solid-color-picker"
                  title="Solid Color Picker on Github"
                >
                  Github
                </a>
                {" / "}
                <a
                  target="_blank"
                  href="https://www.npmjs.com/package/@thednp/solid-color-picker"
                  title="Solid Color Picker on NPM"
                >
                  NPM
                </a>
              </p>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
};

export default App;
