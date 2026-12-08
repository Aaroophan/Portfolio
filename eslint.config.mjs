import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTypescript,
  {
    files: ["src/**/*.{ts,tsx}"],
    ignores: ["src/components/ui/Buttons.tsx", "src/lib/icons.ts"],
    rules: {
      "no-restricted-imports": ["error", { paths: [
        { name: "lucide-react", message: "Render UI icons through PortfolioIcon; register new names in src/lib/icons.ts and display-tokens.ts." },
        { name: "next/link", message: "Use ActionButton as=\"link\" or RouteLink for internal navigation." },
      ] }],
      "no-restricted-syntax": ["error", {
        selector: "JSXOpeningElement[name.name=/^(button|a|summary)$/], JSXSelfClosingElement[name.name=/^(button|a|summary)$/]",
        message: "Render buttons, anchors and disclosure summaries through ActionButton or its shared adapters.",
      }],
    },
  },
  globalIgnores([".next/**", "out/**", "next-env.d.ts", "node_modules/**", ".tmp/**", ".cache/**", "src/content/generated/**"]),
]);
