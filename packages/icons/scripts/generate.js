import { existsSync } from "node:fs";
import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { transform } from "@svgr/core";

const SVG_DIR = new URL("../svg/", import.meta.url);
const OUTPUT_DIR = new URL("../src/icons/", import.meta.url);

// mono: 모든 색을 currentColor로 변환, color: 원래 색 유지
const ICON_TYPES = ["mono", "color"];

const convertToComponentName = (fileName) =>
  fileName
    .replace(".svg", "")
    .split("-")
    .map((word) => `${word[0].toUpperCase()}${word.slice(1)}`)
    .join("");

const getSvgFiles = async (iconType) => {
  const directory = new URL(`${iconType}/`, SVG_DIR);
  if (!existsSync(directory)) return [];

  const fileNames = await readdir(directory);
  return fileNames
    .filter((fileName) => fileName.endsWith(".svg"))
    .map((fileName) => ({ iconType, fileName, directory }));
};

const generateIcon = async ({ iconType, fileName, directory }) => {
  if (!/^[a-z0-9]+(-[a-z0-9]+)*-icon\.svg$/.test(fileName)) {
    throw new Error(
      `${fileName}: 파일명은 check-icon.svg 형식으로 지어주세요.`,
    );
  }

  const svg = await readFile(new URL(fileName, directory), "utf8");
  const viewBox = svg.match(/viewBox="([^"]+)"/)?.[1];
  if (!viewBox) throw new Error(`${fileName}: viewBox가 없습니다.`);

  const componentName = convertToComponentName(fileName);
  const code = await transform(
    svg,
    {
      plugins: ["@svgr/plugin-svgo", "@svgr/plugin-jsx"],
      typescript: true,
      jsxRuntime: "automatic",
      svgProps: { "aria-hidden": "true" },
      svgoConfig: {
        plugins: [
          {
            name: "preset-default",
            params: {
              overrides: {
                convertColors: { currentColor: iconType === "mono" },
                removeViewBox: false,
              },
            },
          },
          "prefixIds",
        ],
      },
    },
    { componentName, filePath: fileName },
  );

  if (!code.includes(`viewBox="${viewBox}"`)) {
    throw new Error(`${fileName}: 변환 후 viewBox가 달라졌습니다.`);
  }

  return { componentName, code };
};

const svgFiles = (await Promise.all(ICON_TYPES.map(getSvgFiles))).flat();

const icons = await Promise.all(svgFiles.map(generateIcon));

// 모두 변환에 성공한 뒤에만 기존 파일을 교체
await rm(OUTPUT_DIR, { recursive: true, force: true });
await mkdir(OUTPUT_DIR, { recursive: true });

await Promise.all(
  icons.map(({ componentName, code }) =>
    writeFile(new URL(`${componentName}.tsx`, OUTPUT_DIR), code),
  ),
);

const indexCode = icons
  .map(
    ({ componentName }) =>
      `export { default as ${componentName} } from "./${componentName}";\n`,
  )
  .sort()
  .join("");

await writeFile(new URL("index.ts", OUTPUT_DIR), indexCode);
console.log(`아이콘 ${icons.length}개 생성 완료`);
