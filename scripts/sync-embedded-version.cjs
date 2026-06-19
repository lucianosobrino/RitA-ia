const fs = require("fs");
const path = require("path");

const rootDir = path.resolve(__dirname, "..");
const versionFile = path.join(rootDir, "dist", "versione.txt");
const indexFile = path.join(rootDir, "dist", "index.html");

const version = fs.readFileSync(versionFile, "utf8").trim();
if (!version) {
  throw new Error("dist/versione.txt is empty. Cannot sync embedded version.");
}

const indexHtml = fs.readFileSync(indexFile, "utf8");

if (!/window\.__RITA_VERSION_DEFAULT\s*=\s*'[^']*';/.test(indexHtml)) {
  throw new Error("Could not find window.__RITA_VERSION_DEFAULT assignment in dist/index.html");
}

const updated = indexHtml.replace(
  /(window\.__RITA_VERSION_DEFAULT\s*=\s*')[^']*(';)/,
  `$1${version}$2`
);

if (updated !== indexHtml) {
  fs.writeFileSync(indexFile, updated, "utf8");
  console.log(`[sync:embedded-version] Updated __RITA_VERSION_DEFAULT to ${version}`);
} else {
  console.log(`[sync:embedded-version] __RITA_VERSION_DEFAULT already ${version}`);
}
