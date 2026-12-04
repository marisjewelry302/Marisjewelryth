// Turns studio renders into the Ring Style Finder's option pictures.
//
//   npm run ring-guide:images                  (reads the studio picture folder)
//   node scripts/ring-guide-images.mjs "<folder>" [...more folders]
//
// The studio keeps background-free images in PIcture/Transparent.
// The script trims transparent margins and saves square WebP files.
// Options without a render keep their line icon.

import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(root, "assets/images/ring-guide");
const manifestPath = path.join(root, "app/lib/ring-guide-images.js");
const guideSource = fs.readFileSync(path.join(root, "app/lib/ring-guide.js"), "utf8");
const iconNames = new Set([...guideSource.matchAll(/icon: "([a-z0-9-]+)"/g)].map((match) => match[1]));

const DEFAULT_FOLDER = "D:/Maris Jewelry/CAD Library/PIcture/Transparent";

// Studio file name (lower case, no extension) -> icon name.
const ALIASES = {
  "band": "type-band",
  "engagement ring": "type-solitaire",
  "wedding set": "type-set",
  "4": "prong-four",
  "6": "prong-six",
  "round": "shape-round",
  "oval": "shape-oval",
  "pear": "shape-pear",
  "emerald": "shape-emerald",
  "princess": "shape-princess",
  "cusion": "shape-cushion",
  "marquise": "shape-marquise",
  "heart": "shape-heart",
  "solitaire": "style-solitaire",
  "halo": "style-halo",
  "hidden halo": "style-hidden-halo",
  "tree stone": "style-three-stone",
  "cluster": "style-cluster",
  "brezel": "prong-bezel",
  "double": "prong-double",
  "eagle": "prong-claw",
  "v": "prong-v",
  "knife": "shank-knife",
  "sholder/pave": "shank-pave",
  "plain polished": "shank-plain",
  "split shank": "shank-split",
  "twist": "shank-twist",
  "bar": "set-bar",
  "bs-bezel set": "set-bezel",
  "channel": "set-channel",
  "setting/pave": "set-pave",
  "shared prong": "set-prong",
  "half-eternity diamond ring": "cover-half",
  "hree-quarter-eternity diamond ring": "cover-three-quarter",
  "ull-eternity diamond ring": "cover-full",
  "wg": "metal-white",
  "yg": "metal-yellow",
  "rg": "metal-rose",
  "platinnum": "metal-platinum",
  "round-diamond shapes 1ct": "shape-round",
  "oval-diamond shapes 1ct": "shape-oval",
  "pear-diamond shapes 1ct": "shape-pear",
  "emerald-diamond shapes 1ct": "shape-emerald",
  "princress-diamond shapes 1ct": "shape-princess",
  "princess-diamond shapes 1ct": "shape-princess",
  "cushion-diamond shapes 1ct": "shape-cushion",
  "marquise-diamond shapes 1ct": "shape-marquise",
  "heart-diamond shapes 1ct": "shape-heart"
};

// Only these older diamond renders have a sideways orientation.
const ROTATE = { "emerald-diamond shapes 1ct": 90, "marquise-diamond shapes 1ct": 90 };

// One render can stand in for an option that shows the same piece.
const FALLBACKS = {
  "style-solitaire": "prong-four",
  "cover-half": "set-pave",
  "type-band": "set-pave"
};

const SIZE = 360;
const folders = process.argv.slice(2).length ? process.argv.slice(2) : [DEFAULT_FOLDER];

function listPictures(folder) {
  return fs.readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(folder, entry.name);
    if (entry.isDirectory()) return listPictures(full);
    return /\.(png|jpe?g|webp|tiff?)$/i.test(entry.name) ? [full] : [];
  });
}

async function convert(file, icon, base) {
  const input = sharp(file);
  if (!(await input.metadata()).hasAlpha || (await input.stats()).isOpaque) {
    throw new Error("Expected a transparent render: " + file);
  }
  const background = { r: 0, g: 0, b: 0, alpha: 0 };
  const trimmed = await input
    .rotate(ROTATE[base] || 0)
    .trim({ background, threshold: 18 })
    .png()
    .toBuffer({ resolveWithObject: true });
  const { width, height } = trimmed.info;
  const side = Math.round(Math.max(width, height) * 1.08);
  const padded = await sharp(trimmed.data)
    .extend({
      top: Math.floor((side - height) / 2),
      bottom: Math.ceil((side - height) / 2),
      left: Math.floor((side - width) / 2),
      right: Math.ceil((side - width) / 2),
      background
    })
    .png()
    .toBuffer();
  const info = await sharp(padded)
    .resize(SIZE, SIZE)
    .webp({ quality: 82 })
    .toFile(path.join(outDir, `${icon}.webp`));
  console.log(`${icon}.webp  ${Math.round(info.size / 1024)} KB  <- ${path.basename(file)}`);
}

fs.mkdirSync(outDir, { recursive: true });

const skipped = [];
for (const folder of folders) {
  for (const file of listPictures(folder)) {
    const name = path.basename(file);
    const base = name.replace(/\.[^.]+$/, "").toLowerCase();
    const category = path.basename(path.dirname(file)).toLowerCase();
    const icon = ALIASES[category + "/" + base] || ALIASES[base] || base;
    if (!iconNames.has(icon)) {
      skipped.push(name);
      continue;
    }
    await convert(file, icon, base);
  }
}

const available = new Set(
  fs.readdirSync(outDir)
    .filter((name) => name.endsWith(".webp"))
    .map((name) => name.replace(/\.webp$/, ""))
    .filter((icon) => iconNames.has(icon))
);
const entries = [...iconNames]
  .map((icon) => [icon, available.has(icon) ? icon : FALLBACKS[icon]])
  .filter(([, file]) => file && available.has(file))
  .sort(([a], [b]) => a.localeCompare(b));

// Version image URLs so long-lived caches refresh when the render changes.
function getImageUrl(file) {
  const filename = `${file}.webp`;
  const content = fs.readFileSync(path.join(outDir, filename));
  const version = createHash("sha256").update(content).digest("hex").slice(0, 12);
  return `/assets/images/ring-guide/${filename}?v=${version}`;
}

fs.writeFileSync(
  manifestPath,
  [
    "// Generated by scripts/ring-guide-images.mjs. Do not edit by hand:",
    "// add renders named after an option icon and run the script again.",
    "export const RING_GUIDE_IMAGES = {",
    ...entries.map(([icon, file], index) => `  "${icon}": "${getImageUrl(file)}"${index < entries.length - 1 ? "," : ""}`),
    "};",
    ""
  ].join("\n")
);

console.log(`\n${entries.length} options have a picture (app/lib/ring-guide-images.js).`);
const missing = [...iconNames].filter((icon) => !entries.some(([name]) => name === icon) && icon !== "unsure");
if (missing.length) console.log(`Still on line icons: ${missing.join(", ")}`);
if (skipped.length) console.log(`Ignored (name is not an option icon): ${skipped.join(", ")}`);
