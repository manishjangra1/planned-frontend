import { dirname } from "path";
import { fileURLToPath } from "url";
import { FlatCompat } from "@eslint/eslintrc";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({
  baseDirectory: __dirname,
});

const eslintConfig = [
  ...compat.extends("next/core-web-vitals", "next/typescript"),
  {
    rules: {
      "@typescript-eslint/no-explicit-any": "off",  // Disable 'no-explicit-any' rule
      "@typescript-eslint/no-unsafe-function-type": "off",  // Disable 'no-unsafe-function-type' rule
      "@typescript-eslint/no-unsafe-assignment": "off",  // Disable 'no-unsafe-assignment' rule
      "@typescript-eslint/no-unused-vars": "warn",  // Change unused vars from error to warning
      "react-hooks/exhaustive-deps": "warn",  // Change hook deps from error to warning
      "react/no-unescaped-entities": "warn",  // Change unescaped entities from error to warning
      "jsx-a11y/alt-text": "warn",  // Change alt text from error to warning
      "@next/next/no-img-element": "warn",  // Change img element from error to warning
      "no-console": ["warn", { "allow": ["warn", "error"] }],  // Warn on console.log/info/debug, allow warn/error
    }
  }
];

export default eslintConfig;
