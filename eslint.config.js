import js from "@eslint/js";
import globals from "globals";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import tseslint from "typescript-eslint";
import { globalIgnores } from "eslint/config";

export default tseslint.config([
  globalIgnores(["dist"]),
  {
    files: ["**/*.{ts,tsx}"],
    extends: [
      js.configs.recommended, // Basic recommended JS linting
      tseslint.configs.recommended, // Recommended TypeScript linting
      reactHooks.configs["recommended-latest"], // Enforces React Hooks rules
      reactRefresh.configs.vite, // Improves linting for Vite + React Fast Refresh
    ],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
    },
    rules: {
      "no-console": "error", // Disallow console statements
      "no-unused-vars": "off",
      "@typescript-eslint/no-unused-vars": [
        "error",
        {
          varsIgnorePattern: "^_",
          argsIgnorePattern: "^_",
          caughtErrorsIgnorePattern: "^_",
        },
      ], // Disallow unused variables (ignore _-prefixed)
      "no-debugger": "error", // Disallow debugger statements
      "@typescript-eslint/no-explicit-any": "off", // Allow usage of 'any' type
    },
  },
]);
