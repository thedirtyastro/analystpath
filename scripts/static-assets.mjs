/*  scripts/static-assets.mjs
 *  Some static hosts refuse folders that start with an underscore.
 *  This copies `out/` to `dist/`, renames `_next` to `next-assets`
 *  and rewrites every reference to it, so the export works anywhere.
 *
 *  Usage:  npm run build:portable
 */
import { cp, readdir, readFile, rename, rm, stat, writeFile } from "node:fs/promises";
import { join } from "node:path";

const OUT = "out";
const DIST = "dist";
const TEXT = /\.(html|js|css|json|txt|map|svg)$/i;

async function walk(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await walk(p)));
    else out.push(p);
  }
  return out;
}

async function walkDirs(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const p = join(dir, entry.name);
    out.push(p, ...(await walkDirs(p)));
  }
  return out;
}

async function main() {
  await stat(OUT).catch(() => {
    console.error("No out/ folder. Run `npm run build` first.");
    process.exit(1);
  });
  await rm(DIST, { recursive: true, force: true });
  await cp(OUT, DIST, { recursive: true });
  await rename(join(DIST, "_next"), join(DIST, "next-assets"));

  /* ...and folders inside it, deepest first */
  const renames = [];
  const dirs = await walkDirs(DIST);
  for (const dir of dirs.sort((a, b) => b.length - a.length)) {
    const parts = dir.split("/");
    const name = parts[parts.length - 1];
    if (name.startsWith("_")) {
      const clean = name.replace(/^_+/, "");
      parts[parts.length - 1] = clean;
      await rename(dir, parts.join("/"));
      renames.push([name + "/", clean + "/"]);
    }
  }

  /* some hosts also refuse file names that start with an underscore */
  for (const file of await walk(DIST)) {
    const parts = file.split("/");
    const name = parts[parts.length - 1];
    if (name.startsWith("_")) {
      const clean = name.replace(/^_+/, "");
      parts[parts.length - 1] = clean;
      await rename(file, parts.join("/"));
      renames.push([name, clean]);
    }
  }

  let touched = 0;
  for (const file of await walk(DIST)) {
    if (!TEXT.test(file)) continue;
    const before = await readFile(file, "utf8");
    let after = before.split("_next/").join("next-assets/");
    /* the app icon is emitted with an absolute path - make it relative too */
    after = after.split('href="/icon.svg').join('href="./icon.svg');
    for (const [from, to] of renames) after = after.split(from).join(to);
    /* inside a stylesheet, asset urls resolve against the stylesheet's own
       folder (next-assets/static/css/), so point them up one level instead
       of repeating the whole path - otherwise the fonts 404. */
    if (file.endsWith(".css")) {
      after = after.replace(/url\(\s*\.?\/?next-assets\/static\/media\//g, "url(../media/");
    }
    if (after !== before) { await writeFile(file, after); touched++; }
  }
  console.log(`dist/ ready - renamed _next to next-assets, un-prefixed ${renames.length} files, rewrote ${touched} files`);
}
main();
