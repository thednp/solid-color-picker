import { access, readFile, readdir } from "node:fs/promises";
import { constants } from "node:fs";
import { extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
const dist = join(root, "dist");
const expectedFiles = [
  "css/color-picker.css",
  "css/color-picker.rtl.css",
  "dev.js",
  "dev.js.map",
  "dev.jsx",
  "dev.jsx.map",
  "index.d.ts",
  "index.js",
  "index.js.map",
  "index.jsx",
  "index.jsx.map",
];
const scannedExtensions = new Set([".js", ".jsx", ".css"]);
const coverageMarker = /(?:istanbul|c8)\s+ignore|__coverage__|\bcov_[a-z0-9_]+\b/i;

const exists = async (path) => {
  try {
    await access(path, constants.F_OK);
    return true;
  } catch {
    return false;
  }
};

const missingFiles = [];
for (const file of expectedFiles) {
  if (!(await exists(join(dist, file)))) missingFiles.push(file);
}

if (missingFiles.length) {
  throw new Error(`Missing distribution files: ${missingFiles.join(", ")}`);
}

const collectFiles = async (directory) => {
  const files = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) files.push(...(await collectFiles(path)));
    else if (entry.isFile()) files.push(path);
  }
  return files;
};

const markedFiles = [];
for (const path of await collectFiles(dist)) {
  const name = path.slice(dist.length + 1);
  if (name.endsWith(".map")) continue;
  if (!name.endsWith(".d.ts") && !scannedExtensions.has(extname(name))) continue;

  const contents = await readFile(path, "utf8");
  if (coverageMarker.test(contents)) markedFiles.push(name);
}

if (markedFiles.length) {
  throw new Error(`Coverage markers found in: ${markedFiles.join(", ")}`);
}

const packageJson = JSON.parse(await readFile(join(root, "package.json"), "utf8"));
const exportTargets = new Set();
const collectExportTargets = (value) => {
  if (typeof value === "string") {
    if (value.startsWith("./dist/")) exportTargets.add(value.slice(2));
    return;
  }
  if (value && typeof value === "object") {
    Object.values(value).forEach(collectExportTargets);
  }
};
collectExportTargets(packageJson.exports);

const missingTargets = [];
for (const target of exportTargets) {
  if (!(await exists(join(root, target)))) missingTargets.push(target);
}

if (missingTargets.length) {
  throw new Error(`Missing export targets: ${missingTargets.join(", ")}`);
}

console.log(
  `Distribution check passed: ${expectedFiles.length} expected files, no coverage markers.`,
);
