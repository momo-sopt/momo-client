import momoReact from "@momo/eslint-config/react";
import { defineConfig } from "eslint/config";
import reactRefresh from "eslint-plugin-react-refresh";

export default defineConfig([
  momoReact,
  {
    files: ["**/*.{ts,tsx}"],
    extends: [reactRefresh.configs.vite],
  },
]);
