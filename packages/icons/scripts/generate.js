import { existsSync } from "node:fs";
import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { transform } from "@svgr/core";

const SVG_DIR = new URL("../svg/", import.meta.url);
const OUTPUT_DIR = new URL("../src/icons/", import.meta.url);

// mono: 모든 색을 currentColor로 변환, color: 원래 색 유지
const ICON_TYPES = ["mono", "color"];

const FILE_NAME_PATTERN = /^[a-z][a-z0-9]*(-[a-z0-9]+)*-icon\.svg$/;

const COLOR_ATTRIBUTES = [
  "fill",
  "stroke",
  "stop-color",
  "flood-color",
  "lighting-color",
];
const COLORLESS_VALUES = ["none", "transparent", "inherit"];

// SVG에서 색을 지정하지 않았을 때의 기본값
const DEFAULT_COLORS = { fill: "#000", stroke: "none", color: "#000" };

const getInheritedColors = (attributes, parentColors) =>
  Object.fromEntries(
    Object.entries(parentColors).map(([name, parentColor]) => {
      const color = attributes[name] ?? "inherit";
      return [name, color === "inherit" ? parentColor : color];
    }),
  );

// 단색 아이콘의 색을 currentColor로 통일. mask 안의 색은 투명도를 정하는 값이라 유지
const createCurrentColorPlugin = () => {
  // 바꾸기 전의 색. mask가 원래 상속받던 값을 알기 위해 보관
  const originalColors = [DEFAULT_COLORS];
  let maskDepth = 0;

  return {
    name: "applyCurrentColor",
    fn: () => ({
      element: {
        enter: (node, parentNode) => {
          const { attributes } = node;
          const colors = getInheritedColors(attributes, originalColors.at(-1));
          originalColors.push(colors);

          if (node.name === "mask") {
            // 바깥 색이 바뀌어도 mask 모양이 그대로이도록 원래 색을 고정
            if (maskDepth === 0) Object.assign(attributes, colors);
            maskDepth += 1;
          }
          if (maskDepth > 0) return;

          if (parentNode.type === "root") attributes.fill ??= "currentColor";

          // color가 남아 있으면 currentColor가 부모의 글자 색을 따르지 않음
          delete attributes.color;

          COLOR_ATTRIBUTES.forEach((name) => {
            const color = attributes[name];
            if (color && !COLORLESS_VALUES.includes(color)) {
              attributes[name] = "currentColor";
            }
          });
        },
        exit: (node) => {
          originalColors.pop();
          if (node.name === "mask") maskDepth -= 1;
        },
      },
    }),
  };
};

// 변환 전후의 viewBox를 비교하는 플러그인을 맨 앞과 맨 뒤에 하나씩 둠
const createViewBoxPlugins = (path) => {
  let originalViewBox;

  const createPlugin = (name, checkViewBox) => ({
    name,
    fn: () => ({
      element: {
        enter: (node, parentNode) => {
          if (parentNode.type === "root") checkViewBox(node.attributes.viewBox);
        },
      },
    }),
  });

  return [
    createPlugin("saveViewBox", (viewBox) => {
      if (!viewBox) throw new Error(`${path}: viewBox가 없습니다.`);
      originalViewBox = viewBox;
    }),
    createPlugin("compareViewBox", (viewBox) => {
      if (viewBox !== originalViewBox) {
        throw new Error(`${path}: 변환 후 viewBox가 달라졌습니다.`);
      }
    }),
  ];
};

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
  const svg = await readFile(new URL(path, SVG_DIR), "utf8");
  const [saveViewBox, compareViewBox] = createViewBoxPlugins(path);

  const code = await transform(
    svg,
    {
      plugins: ["@svgr/plugin-svgo", "@svgr/plugin-jsx"],
      typescript: true,
      jsxRuntime: "automatic",
      svgProps: { "aria-hidden": "true" },
      svgoConfig: {
        plugins: [
          saveViewBox,
          { name: "inlineStyles", params: { onlyMatchedOnce: false } },
          "convertStyleToAttrs",
          ...(iconType === "mono" ? [createCurrentColorPlugin()] : []),
          {
            name: "preset-default",
            params: {
              overrides: {
                removeViewBox: false,
                // viewBox의 소수점을 반올림하므로 사용하지 않음
                cleanupNumericValues: false,
              },
            },
          },
          "prefixIds",
          compareViewBox,
        ],
      },
    },
    { componentName, filePath: path },
  );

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
