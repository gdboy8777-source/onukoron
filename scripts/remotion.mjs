// Renders compositions. Works offline and without a system browser on Linux x64.
//   node scripts/remotion.mjs check                             list and test-render every composition
//   node scripts/remotion.mjs still <id> <frame> <out.png>
//   node scripts/remotion.mjs sheet <id> <out.jpg> [from] [to] [count]   many frames in one image
//   node scripts/remotion.mjs video <id> <out.mp4> [scale]
//   node scripts/remotion.mjs reel <folder>                     showreel.json in the folder -> showreel.mp4
import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, extname, join, resolve } from "node:path";
import { brotliDecompressSync } from "node:zlib";
import { bundle } from "@remotion/bundler";
import { getCompositions, openBrowser, renderMedia, renderStill, selectComposition } from "@remotion/renderer";

/** Remotion's own browser download is blocked in many sandboxes, so use the one from npm. */
async function findBrowser() {
  if (process.env.REMOTION_BROWSER) return process.env.REMOTION_BROWSER;
  if (process.platform !== "linux" || process.arch !== "x64") return null;
  const { default: chromium } = await import("@sparticuz/chromium");
  const path = await chromium.executablePath();
  const starts = () => {
    try { execFileSync(path, ["--version"], { stdio: "ignore" }); return true; } catch { return false; }
  };
  if (!starts()) {
    // Missing system libraries (such as libnspr4.so): use the copies shipped with the package.
    const lib = resolve("work/browser-libs");
    if (!existsSync(join(lib, "lib"))) {
      mkdirSync(lib, { recursive: true });
      writeFileSync(join(lib, "a.tar"), brotliDecompressSync(readFileSync("node_modules/@sparticuz/chromium/bin/al2023.tar.br")));
      execFileSync("tar", ["-xf", join(lib, "a.tar"), "-C", lib]);
    }
    process.env.LD_LIBRARY_PATH = [join(lib, "lib"), process.env.LD_LIBRARY_PATH].filter(Boolean).join(":");
    if (!starts()) throw new Error("The browser does not start. Set REMOTION_BROWSER to a Chrome headless shell.");
  }
  return path;
}

/** Nearest scale that gives a whole, even frame size (steps of 32x18 px), as video needs. */
const evenScale = (scale) => Math.max(1, Math.round((Number(scale) * 1920) / 32)) * 32 / 1920;

const [command, id, ...rest] = process.argv.slice(2);
const usage = () => { console.error("Usage: npm run check | still -- <id> <frame> <out> | sheet -- <id> <out.jpg> [from] [to] [count] | video -- <id> <out.mp4> [scale] | reel -- <folder>"); process.exit(2); };
if (!["check", "still", "sheet", "video", "reel"].includes(command) || (command !== "check" && !id) || (["still", "sheet", "video"].includes(command) && !rest[0])) usage();
if (command === "still" && !rest[1]) usage();

/** Copies the clips of a showreel to one folder and returns its text with the new paths. */
function prepareReel(folder, publicDir) {
  const reel = JSON.parse(readFileSync(join(folder, "showreel.json"), "utf8"));
  for (const key of ["who", "title", "subtitle"]) if (!reel[key]) throw new Error(`showreel.json: "${key}" is missing`);
  if (!reel.items?.length) throw new Error('showreel.json: "items" is empty');
  if (!reel.weak?.length || !reel.next?.length) throw new Error('showreel.json: "weak" and "next" each need at least one line');
  rmSync(publicDir, { recursive: true, force: true });
  mkdirSync(publicDir, { recursive: true });
  let n = 0;
  const copy = (file) => {
    const from = resolve(folder, file);
    if (!existsSync(from)) throw new Error(`showreel.json: file not found: ${file}`);
    const name = `${n++}${extname(from).toLowerCase()}`;
    copyFileSync(from, join(publicDir, name));
    return name;
  };
  reel.items = reel.items.map((item) => ({ ...item, src: copy(item.src), ...(item.before && { before: copy(item.before) }) }));
  return reel;
}

const reelDir = resolve("work/reel");
const reel = command === "reel" ? prepareReel(id, reelDir) : null;
const browserExecutable = await findBrowser();
const base = { browserExecutable, chromeMode: "headless-shell", logLevel: "error" };
const serveUrl = await bundle({ entryPoint: resolve("src/index.ts"), ...(reel && { publicDir: reelDir }) });
const puppeteerInstance = await openBrowser("chrome", { browserExecutable, chromeMode: "headless-shell", logLevel: "error" });
const options = { ...base, serveUrl, puppeteerInstance };
const pick = (name, inputProps = {}) => selectComposition({ ...options, id: name, inputProps });
const still = (composition, frame, output, extra = {}) => {
  mkdirSync(dirname(resolve(output)), { recursive: true });
  return renderStill({ ...options, composition, frame, output, imageFormat: /\.jpe?g$/.test(output) ? "jpeg" : "png", ...extra });
};

let failed = false;
try {
  if (command === "check") {
    const all = (await getCompositions(serveUrl, options)).filter((c) => !["contact-sheet", "showreel"].includes(c.id));
    for (const composition of all) {
      const frame = Math.floor(composition.durationInFrames / 2);
      await still(composition, frame, `work/check/${composition.id}.jpg`, { scale: 0.5 });
      console.log(`ok  ${composition.id}  ${composition.durationInFrames} frames  (work/check/${composition.id}.jpg)`);
    }
  } else if (command === "still") {
    const [frame, output] = rest;
    await still(await pick(id), Number(frame), output);
    console.log(output);
  } else if (command === "sheet") {
    const composition = await pick(id);
    const last = composition.durationInFrames - 1;
    const [output, from = 0, to = last, count = 16] = rest;
    const n = Math.max(1, Math.min(Number(count), Number(to) - Number(from) + 1));
    const cells = [];
    for (let i = 0; i < n; i++) {
      const frame = Math.round(Number(from) + (n === 1 ? 0 : (i * (to - from)) / (n - 1)));
      const file = `work/sheet/${id}-${frame}.jpg`;
      await still(composition, frame, file, { scale: 0.25 });
      cells.push({ src: `data:image/jpeg;base64,${readFileSync(file).toString("base64")}`, label: `${frame}` });
    }
    const inputProps = { cells, columns: 4 };
    await still(await pick("contact-sheet", inputProps), 0, output, { inputProps });
    console.log(output);
  } else if (command === "reel") {
    const output = join(id, "showreel.mp4");
    await renderMedia({ ...options, composition: await pick("showreel", reel), inputProps: reel, codec: "h264", concurrency: "100%", crf: 26, offthreadVideoCacheSizeInBytes: 700_000_000, pixelFormat: "yuv420p", colorSpace: "bt709", outputLocation: output, scale: 2 / 3 });
    console.log(`${output}: ${(statSync(output).size / 1e6).toFixed(1)} MB`);
  } else {
    const [output, scale = 1, from, to] = rest;
    mkdirSync(dirname(resolve(output)), { recursive: true });
    await renderMedia({ ...options, composition: await pick(id), codec: "h264", concurrency: "100%", pixelFormat: "yuv420p", colorSpace: "bt709", outputLocation: output, scale: evenScale(scale), ...(to && { frameRange: [Number(from), Number(to)] }) });
    console.log(output);
  }
} catch (error) {
  console.error(`FAILED: ${error.stack ?? error}`);
  failed = true;
} finally {
  await puppeteerInstance.close({ silent: true });
  rmSync(serveUrl, { recursive: true, force: true });
}
process.exit(failed ? 1 : 0);
