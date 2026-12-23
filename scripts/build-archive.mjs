// Export the old site separately so its layout, client code and routes never
// become part of the current app. No git checkout or network access required.
import { execFileSync } from "node:child_process";
import { renameSync, rmSync } from "node:fs";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
execFileSync(process.execPath, [require.resolve("next/dist/bin/next"), "build"], {
  cwd: "archive",
  stdio: "inherit",
});
rmSync("public/old", { recursive: true, force: true });
renameSync("archive/out", "public/old");
