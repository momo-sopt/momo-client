import { existsSync } from "node:fs";
import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { transform } from "@svgr/core";

const SVG_DIR = new URL("../svg/", import.meta.url);
const OUTPUT_DIR = new URL("../src/icons/", import.meta.url);

// mono: 모든 색을 currentColor로 변환, color: 원래 색 유지
const ICON_TYPES = ["mono", "color"];

const FILE_NAME_PATTERN = /^[a-z][a-z0-9]*(-[a-z0-9]+)*-icon\.svg$/;
const VIEW_BOX_PATTERN = /<svg\b[^>]*?\sviewBox\s*=\s*(["'])(.*?)\1/s;

const COLOR_ATTRIBUTES = ["fill", "stroke", "stop-color"];

// 단색 아이콘의 색을 currentColor로 통일. mask 안의 색은 투명도를 정하는 값이라 유지
const applyCurrentColor = {
  name: "applyCurrentColor",
  fn: () => {
    let maskDepth = 0;

    return {
      element: {
        enter: (node, parentNode) => {
          if (node.name === "mask") maskDepth += 1;
          if (maskDepth > 0) return;

          // fill이 없는 도형은 검은색으로 그려지므로 최상위 svg에 기본값을 지정
          if (parentNode.type === "root") {
            node.attributes.fill ??= "currentColor";
          }

          COLOR_ATTRIBUTES.forEach((name) => {
            const color = node.attributes[name];
            if (color && color !== "none") {
              node.attributes[name] = "currentColor";
            }
          });
        },
        exit: (node) => {
          if (node.name === "mask") maskDepth -= 1;
        },
      },
    };
  },
};

const convertToComponentName = (fileName) =>
  fileName
    .replace(".svg", "")
    .split("-")
    .map((word) => `${word[0].toUpperCase()}${word.slice(1)}`)
    .join("");

const getViewBox = (code) => {
  const viewBox = code.match(VIEW_BOX_PATTERN)?.[2];

  return viewBox
    ?.trim()
    .split(/[\s,]+/)
    .map((value) => Number(value).toFixed(2))
    .join(" ");
};

const getSvgFiles = async (iconType) => {
  const directory = new URL(`${iconType}/`, SVG_DIR);
  if (!existsSync(directory)) return [];

  const fileNames = await readdir(directory);
  return fileNames
    .filter((fileName) => fileName.endsWith(".svg"))
    .map((fileName) => {
      if (!FILE_NAME_PATTERN.test(fileName)) {
        throw new Error(
          `${fileName}: 파일명은 영문 소문자로 시작하는 check-icon.svg 형식으로 지어주세요.`,
        );
      }

      return {
        iconType,
        path: `${iconType}/${fileName}`,
        componentName: convertToComponentName(fileName),
      };
    });
};

const checkDuplicateNames = (svgFiles) => {
  const paths = new Map();

  svgFiles.forEach(({ path, componentName }) => {
    // Windows와 macOS는 파일명의 대소문자를 구분하지 않으므로 소문자로 비교
    const key = componentName.toLowerCase();
    if (paths.has(key)) {
      throw new Error(
        `${paths.get(key)}, ${path}: 컴포넌트 이름이 겹칩니다. 파일명을 바꿔주세요.`,
      );
    }
    paths.set(key, path);
  });
};

const generateIcon = async ({ iconType, path, componentName }) => {
  const isMono = iconType === "mono";
  const svg = await readFile(new URL(path, SVG_DIR), "utf8");
  const viewBox = getViewBox(svg);
  if (!viewBox) throw new Error(`${path}: viewBox가 없습니다.`);

  const code = await transform(
    svg,
    {
      plugins: ["@svgr/plugin-svgo", "@svgr/plugin-jsx"],
      typescript: true,
      jsxRuntime: "automatic",
      svgProps: { "aria-hidden": "true" },
      svgoConfig: {
        plugins: [
          { name: "inlineStyles", params: { onlyMatchedOnce: false } },
          "convertStyleToAttrs",
          ...(isMono ? [applyCurrentColor] : []),
          {
            name: "preset-default",
            params: {
              overrides: {
                removeViewBox: false,
              },
            },
          },
          "prefixIds",
        ],
      },
    },
    { componentName, filePath: path },
  );

  if (getViewBox(code) !== viewBox) {
    throw new Error(`${path}: 변환 후 viewBox가 달라졌습니다.`);
  }

  return { componentName, code };
};

const svgFiles = (await Promise.all(ICON_TYPES.map(getSvgFiles))).flat();
checkDuplicateNames(svgFiles);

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
