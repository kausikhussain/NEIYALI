import { execFileSync } from "node:child_process";
import { rmSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const outDir = join(root, ".test-dist");

try {
  execFileSync(
    process.execPath,
    [join(root, "node_modules/typescript/bin/tsc"), "-p", "tsconfig.test.json"],
    { stdio: "inherit" }
  );
  execFileSync(
    process.execPath,
    [
      "--test",
      join(outDir, "tests/catalog.test.js"),
      join(outDir, "tests/security.test.js"),
    ],
    { stdio: "inherit" }
  );
} finally {
  rmSync(outDir, { recursive: true, force: true });
}
