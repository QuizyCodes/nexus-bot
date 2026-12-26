#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const dist = path.join(root, "dist");

const skip = new Set([
  ".git",
  "dist",
  "node_modules",
  "scripts",
  "package.json",
  "package-lock.json",
  "README.md",
  ".gitignore"
]);

function copyRecursive(from, to) {
  const stat = fs.statSync(from);
  if (stat.isDirectory()) {
    fs.mkdirSync(to, { recursive: true });
    for (const entry of fs.readdirSync(from)) {
      if (from === root && skip.has(entry)) continue;
      copyRecursive(path.join(from, entry), path.join(to, entry));
    }
    return;
  }
  fs.mkdirSync(path.dirname(to), { recursive: true });
  fs.copyFileSync(from, to);
}

const required = [
  "index.html",
  "styles.css",
  "motion.js",
  "script.js",
  "site.js",
  "favicon.svg",
  "robots.txt",
  "404.html",
  "_redirects",
  ".nojekyll",
  "privacy.html",
  "privacy/index.html",
  "privacy/f1/index.html",
  "privacy/nexus/index.html",
  "nexus/index.html",
  "f1/index.html",
  "f1/privacy/index.html",
  "assets/f1-gallery.png",
  "assets/f1-logo.webp",
  "assets/useful-studios-logo.svg",
  "assets/useful-studios-logo.png",
  "asset-versions.json"
];

for (const file of required) {
  if (!fs.existsSync(path.join(root, file))) {
    throw new Error("Missing required file: " + file);
  }
}

fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(dist, { recursive: true });
copyRecursive(root, dist);

console.log("Built static site into dist/");
console.log("GitHub Pages path after rename: /useful-studios/");
console.log("Cloudflare Pages path: /");
