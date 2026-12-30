import { chromium } from "playwright";
import { readFileSync, writeFileSync } from "node:fs";

const manifest = JSON.parse(readFileSync("public/fleck/Fleck.json", "utf8"));
const source = readFileSync("scripts/assets/Fleck-Sprites.png", "base64");
const browser = await chromium.launch({
  channel: process.env.OX_BROWSER || "msedge",
});
try {
  const page = await browser.newPage();
  const output = await page.evaluate(
    async ({ source, clips }) => {
      const sheet = new Image();
      sheet.src = "data:image/png;base64," + source;
      await sheet.decode();
      // Pack the visible bounds once. Each animation still uses its original grid
      // coordinates, and drawing at whole pixels keeps the sprite edges sharp.

      const atlas = document.createElement("canvas");
      atlas.width = sheet.naturalWidth;
      atlas.height = sheet.naturalHeight;
      const ctx = atlas.getContext("2d");
      ctx.drawImage(sheet, 0, 0);
      const pixels = ctx.getImageData(0, 0, atlas.width, atlas.height).data;
      ctx.clearRect(0, 0, atlas.width, atlas.height);
      for (const clip of Object.values(clips)) {
        for (const { x, y, w, h } of clip.frames) {
          let left = w,
            top = h,
            right = 0,
            bottom = 0;
          for (let j = 0; j < h; j++) {
            for (let i = 0; i < w; i++) {
              if (!pixels[((y + j) * atlas.width + x + i) * 4 + 3]) continue;
              left = Math.min(left, i);
              top = Math.min(top, j);
              right = Math.max(right, i + 1);
              bottom = Math.max(bottom, j + 1);
            }
          }
          const width = right - left,
            height = bottom - top;
          if (width <= 0 || height <= 0) continue;
          const dx = x + Math.floor((w - width) / 2);
          const dy = y + Math.floor((h - height) / 2);
          ctx.drawImage(
            sheet,
            x + left,
            y + top,
            width,
            height,
            dx,
            dy,
            width,
            height,
          );
        }
      }

      return atlas.toDataURL();
    },
    { source, clips: manifest.animations },
  );
  writeFileSync(
    "public/fleck/Fleck-Sprites.png",
    Buffer.from(output.split(",")[1], "base64"),
  );
} finally {
  await browser.close();
}
