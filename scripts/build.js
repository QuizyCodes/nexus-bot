#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const dist = path.join(root, "dist");

const files = [
  "index.html",
  "styles.css",
  "motion.js",
  "script.js",
  "favicon.svg",
  "robots.txt",
  "404.html",
  "_redirects",
  "privacy.html",
  "privacy/index.html",
];

function copyFile(rel) {
  const from = path.join(root, rel);
  const to = path.join(dist, rel);
  if (!fs.existsSync(from)) {
    throw new Error("Missing required file: " + rel);
  }
  fs.mkdirSync(path.dirname(to), { recursive: true });
  fs.copyFileSync(from, to);
}

fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(dist, { recursive: true });

for (const file of files) {
  copyFile(file);
}

const og = path.join(root, "og.jpg");
if (fs.existsSync(og)) {
  fs.copyFileSync(og, path.join(dist, "og.jpg"));
}

console.log("Built static site into dist/");
