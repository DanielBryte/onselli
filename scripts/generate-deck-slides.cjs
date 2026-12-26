const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const sharp = require("sharp");

// Requires Poppler's pdftoppm on PATH. Run from the repository root.
async function main() {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), "onselli-deck-"));
  try {
    const prefix = path.join(temp, "render");
    execFileSync("pdftoppm", ["-scale-to-x", "2400", "-scale-to-y", "-1", "-png", "-singlefile", "public/Onselli-Pitch-Deck.pdf", prefix], { stdio: ["ignore", "ignore", "ignore"] });
    const source = prefix + ".png";
    const { width, height } = await sharp(source).metadata();
    if (width !== 2400 || height !== 21600) throw new Error("Expected 16 stacked 16:9 slides. Review the new PDF dimensions before regenerating.");
    const output = "public/deck-slides";
    fs.mkdirSync(output, { recursive: true });
    for (let i = 0; i < 16; i++) {
      await sharp(source)
        .extract({ left: 0, top: i * 1350, width: 2400, height: 1350 })
        .webp({ quality: 96, effort: 5 })
        .toFile(path.join(output, "slide-" + String(i + 1).padStart(2, "0") + ".webp"));
    }
  } finally {
    fs.rmSync(temp, { recursive: true, force: true });
  }
}
main().catch(error => { console.error(error); process.exitCode = 1; });

