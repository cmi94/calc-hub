// Next 16.2.4 static export on Windows leaves nested segment paths separated
// by backslashes. Mirror the dotted filenames emitted by the Linux Pages build.
import { readdirSync, copyFileSync, existsSync } from "node:fs";
import { join, sep } from "node:path";
if (process.platform === "win32") {
  for (const file of readdirSync("out", { recursive: true })) {
    if (!file.endsWith(".txt")) continue;
    const parts = file.split(sep);
    const start = parts.findIndex((x) => x.startsWith("__next."));
    if (start < 0 || start === parts.length - 1) continue;
    const target = join("out", ...parts.slice(0, start), parts.slice(start).join("."));
    if (!existsSync(target)) copyFileSync(join("out", file), target);
  }
}
