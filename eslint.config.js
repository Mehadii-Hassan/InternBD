const tsParser = require("@typescript-eslint/parser");
const tsPlugin = require("@typescript-eslint/eslint-plugin");
const nextPlugin = require("@next/eslint-plugin-next");

module.exports = [
  nextPlugin.flatConfig.recommended,
  nextPlugin.flatConfig.coreWebVitals,
  {
    files: ["**/*.{js,mjs,cjs,ts,tsx,jsx}"],
    ignores: [
      ".next/",
      "node_modules/",
      "screenshots/",
      "reports/",
      "scraper/",
      "*.log",
      ".env*.local",
      "*.tsbuildinfo",
      "next-env.d.ts",
      "test-results/",
      "coverage/",
    ],
    languageOptions: {
      parser: tsParser,
      parserOptions: {
        project: "./tsconfig.json",
        tsconfigRootDir: __dirname,
      },
    },
    plugins: {
      "@typescript-eslint": tsPlugin,
    },
    rules: {
      "react/no-unescaped-entities": "off",
      "@typescript-eslint/no-unused-vars": "warn",
    },
  },
];
