#!/usr/bin/env node
"use strict";

const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");

const assets = [
  "styles.css",
  "motion.js",
  "script.js",
  "site.js",
  "favicon.svg",
  "og.jpg",
  "assets/useful-studios-logo.svg",
  "assets/useful-studios-logo.png",
  "assets/f1-logo.webp",
  "assets/f1-gallery.png"
];

const htmlFiles = [
  "index.html",
  "404.html",
  "nexus/index.html",
  "f1/index.html",
  "privacy/index.html",
  "privacy/f1/index.html",
  "privacy.html",
  "privacy/nexus/index.html",
  "f1/privacy/index.html"
];

function hashFile(rel) {
  const buf = fs.readFileSync(path.join(root, rel));
  return crypto.createHash("sha256").update(buf).digest("hex").slice(0, 10);
}

const versions = {};
for (const asset of assets) {
  versions[asset] = hashFile(asset);
}

function versioned(assetPath) {
  const clean = assetPath.replace(/^\.\//, "");
  const normalized = clean.replace(/^(\.\.\/)+/, "");
  if (!versions[normalized]) return assetPath;
  return assetPath.split("?")[0] + "?v=" + versions[normalized];
}

function rewrite(content) {
  return content.replace(
    /((?:href|src|content)=["'])([^"']+\.(?:css|js|svg|png|jpg|webp))(?:\?v=[^"']*)?(["'])/g,
    function (_, prefix, assetPath, suffix) {
      return prefix + versioned(assetPath) + suffix;
    }
  ).replace(
    /(base \+ ")([^"]+\.(?:css|js|svg|png|jpg|webp))(?:\?v=[^"']*)?(")/g,
    function (_, prefix, assetPath, suffix) {
      return prefix + versioned(assetPath) + suffix;
    }
  );
}

for (const file of htmlFiles) {
  const full = path.join(root, file);
  const before = fs.readFileSync(full, "utf8");
  const after = rewrite(before);
  if (after !== before) fs.writeFileSync(full, after);
}

fs.writeFileSync(
  path.join(root, "asset-versions.json"),
  JSON.stringify(versions, null, 2) + "\n"
);

console.log("Updated asset cache-busting versions:");
for (const asset of assets) {
  console.log("  " + asset + " -> " + versions[asset]);
}
