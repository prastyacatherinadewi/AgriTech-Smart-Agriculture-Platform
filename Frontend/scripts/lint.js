import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const esbuild = require(require.resolve("esbuild", { paths: [process.cwd(), path.resolve(process.cwd(), "..")] }));

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const frontendRoot = path.resolve(__dirname, "..");

function walkFiles(dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name === "dist" || entry.name === ".git") {
      continue;
    }
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(fullPath));
    } else {
      results.push(fullPath);
    }
  }
  return results;
}

const allFiles = walkFiles(frontendRoot);
const tsFiles = allFiles.filter((f) => f.endsWith(".ts") || f.endsWith(".tsx"));
if (tsFiles.length > 0) {
  console.error("Found unexpected TypeScript files in Frontend:", tsFiles);
  process.exit(1);
}

const sourceFiles = allFiles.filter(
  (f) => f.endsWith(".js") || f.endsWith(".jsx") || f.endsWith(".mjs"),
);

for (const file of sourceFiles) {
  const code = fs.readFileSync(file, "utf8");
  const loader = file.endsWith(".jsx") ? "jsx" : "js";
  esbuild.transformSync(code, {
    loader,
    jsx: "preserve",
    target: "esnext",
    sourcefile: file,
  });
}

console.log(`Frontend JS/JSX syntax check passed (${sourceFiles.length} files).`);
