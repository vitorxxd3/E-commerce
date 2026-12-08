import { realpathSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { pathToFileURL } from "node:url";

const canonicalProjectDirectory = realpathSync.native(process.cwd());
process.chdir(canonicalProjectDirectory);

const requireFromProject = createRequire(path.join(canonicalProjectDirectory, "package.json"));
const vitestPackageDirectory = path.dirname(requireFromProject.resolve("vitest/package.json"));
const vitestCommandLinePath = realpathSync.native(path.join(vitestPackageDirectory, "vitest.mjs"));

await import(pathToFileURL(vitestCommandLinePath).href);
