import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

/** Запрещает слою импортировать то, от чего он не должен зависеть. */
const restrictImports = (files, group, message) => ({
  files,
  rules: { "no-restricted-imports": ["error", { patterns: [{ group, message }] }] },
});

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  restrictImports(
    ["src/shared/**"],
    ["@/features/**", "@/core/**", "@/mocks/**", "@/app/**"],
    "shared не зависит от других слоёв.",
  ),
  restrictImports(
    ["src/features/**"],
    ["@/features/**", "@/core/**", "@/mocks/**", "@/app/**", "../../**"],
    "Модуль зависит только от shared. Связи между модулями описываются в src/core.",
  ),
  restrictImports(
    ["src/mocks/**"],
    ["@/features/**", "@/core/**", "@/app/**"],
    "Mock-сервер зависит только от shared.",
  ),
  restrictImports(
    ["src/core/**", "src/app/**"],
    ["@/features/*/**"],
    "Модуль подключается только через его index.ts.",
  ),
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    "public/mockServiceWorker.js",
  ]),
]);

export default eslintConfig;
