// Speed bench: times N frames of a composition with the bundle already built.
//   node reports/agent-4/round-6/bench.mjs <id> <from> <count> [profileJson] [concurrency]
// `profileJson` is passed as inputProps, e.g. '{"profile":{"noBlend":true}}' (see src/scene/profile.ts).
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { brotliDecompressSync } from "node:zlib";
import { bundle } from "@remotion/bundler";
import { openBrowser, renderMedia, renderFrames, selectComposition } from "@remotion/renderer";

async function findBrowser() {
  if (process.env.REMOTION_BROWSER) return process.env.REMOTION_BROWSER;
  const { default: chromium } = await import("@sparticuz/chromium");
  const path = await chromium.executablePath();
  const starts = () => { try { execFileSync(path, ["--version"], { stdio: "ignore" }); return true; } catch { return false; } };
  if (!starts()) {
    const lib = resolve("work/browser-libs");
    if (!existsSync(join(lib, "lib"))) {
      mkdirSync(lib, { recursive: true });
      writeFileSync(join(lib, "a.tar"), brotliDecompressSync(readFileSync("node_modules/@sparticuz/chromium/bin/al2023.tar.br")));
      execFileSync("tar", ["-xf", join(lib, "a.tar"), "-C", lib]);
    }
    process.env.LD_LIBRARY_PATH = [join(lib, "lib"), process.env.LD_LIBRARY_PATH].filter(Boolean).join(":");
  }
  return path;
}

const [id, from, count, profileJson = "{}", conc = "100%"] = process.argv.slice(2);
const browserExecutable = await findBrowser();
const serveUrl = await bundle({ entryPoint: resolve("src/index.ts") });
const puppeteerInstance = await openBrowser("chrome", { browserExecutable, chromeMode: "headless-shell", logLevel: "error" });
const inputProps = JSON.parse(profileJson);
const options = { browserExecutable, chromeMode: "headless-shell", logLevel: "error", serveUrl, puppeteerInstance, inputProps };
const composition = await selectComposition({ ...options, id });
const range = [Number(from), Number(from) + Number(count) - 1];
const t0 = Date.now();
await renderMedia({ ...options, composition, codec: "h264", concurrency: conc.endsWith("%") ? conc : Number(conc), pixelFormat: "yuv420p", outputLocation: "work/bench.mp4", frameRange: range, scale: 1 });
const s = (Date.now() - t0) / 1000;
console.log(`BENCH ${id} frames ${range.join("-")} ${profileJson}: ${s.toFixed(1)} s = ${(s / count * 1000).toFixed(0)} ms/frame`);
await puppeteerInstance.close({ silent: true });
rmSync(serveUrl, { recursive: true, force: true });
process.exit(0);
