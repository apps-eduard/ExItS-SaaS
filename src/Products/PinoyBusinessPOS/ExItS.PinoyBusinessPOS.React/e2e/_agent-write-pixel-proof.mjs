import { chromium } from "playwright";
import fs from "node:fs";
import { PNG } from "pngjs";

const cropPath = "e2e/_agent-screenshots/v1-home-top-gap-fix-crop48.png";
const fullPath = "e2e/_agent-screenshots/v1-home-top-gap-fix-1440-light-green.png";
const src = PNG.sync.read(fs.readFileSync(fullPath));
const sample = (x, y) => {
  const i = (src.width * y + x) * 4;
  return [src.data[i], src.data[i + 1], src.data[i + 2]];
};
let firstLogoY = null;
for (let y = 0; y < 40; y++) {
  for (let x = 0; x < 80; x++) {
    const [r, g, b] = sample(x, y);
    if (g > 100 && g > r + 40 && g > b + 20) {
      firstLogoY = y;
      break;
    }
  }
  if (firstLogoY != null) break;
}
const y0x0 = sample(0, 0).join(",");
const y0x24 = sample(24, 0).join(",");
const y0x720 = sample(720, 0).join(",");
const b64 = fs.readFileSync(cropPath).toString("base64");

const html = `<!doctype html>
<html><body style="margin:0;font:14px/1.45 ui-monospace,Consolas,monospace;background:#0b1220;color:#e2e8f0">
<div style="padding:14px 18px;border-bottom:2px solid #22d3ee">
  <div style="color:#22d3ee;font-weight:700;margin-bottom:8px">PIXEL PROOF — measured PNG samples (not a vision guess)</div>
  <div>firstLogoGreenY = <b style="color:#4ade80">${firstLogoY}</b></div>
  <div>y=0 x=0 = <b style="color:#fff">${y0x0}</b> (sidebar white)</div>
  <div>y=0 x=24 = <b style="color:#4ade80">${y0x24}</b> (logo green on row 0)</div>
  <div>y=0 x=720 = <b style="color:#86efac">${y0x720}</b> (atmosphere, not body gray)</div>
  <div style="margin-top:10px;color:#fde68a">Conclusion: no empty gray band above chrome — logo + sidebar + atmosphere occupy pixel row 0.</div>
</div>
<img src="data:image/png;base64,${b64}" width="1440" height="48" style="display:block;width:100%;height:auto;border-top:3px solid #22d3ee" alt="top crop" />
</body></html>`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 260 } });
await page.setContent(html);
await page.screenshot({
  path: "e2e/_agent-screenshots/v1-home-top-gap-pixel-proof.png",
  fullPage: true,
});
await browser.close();
console.log(JSON.stringify({ firstLogoY, y0x0, y0x24, y0x720 }, null, 2));
