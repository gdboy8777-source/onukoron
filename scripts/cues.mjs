// Finds mouth shapes in English speech with Rhubarb Lip Sync.
//   npm run cues -- public/audio/line.wav       reads line.txt (the spoken words) if it exists,
//                                               writes line.cues.json: [{startS, endS, shape}]
// Rhubarb also prints debug lines; ignore them. Input: 16-bit PCM WAV, any sample rate, mono or stereo.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { Rhubarb } from "rhubarb-lip-sync-wasm";

const file = process.argv[2];
if (!file?.endsWith(".wav")) { console.error("Usage: npm run cues -- <file.wav>"); process.exit(2); }

const wav = readFileSync(file);
let at = 12, format, data;
while (at + 8 <= wav.length) {
  const name = wav.toString("ascii", at, at + 4), size = wav.readUInt32LE(at + 4);
  if (name === "fmt ") format = { type: wav.readUInt16LE(at + 8), channels: wav.readUInt16LE(at + 10), rate: wav.readUInt32LE(at + 12), bits: wav.readUInt16LE(at + 22) };
  if (name === "data") { data = wav.subarray(at + 8, Math.min(at + 8 + size, wav.length)); break; }
  at += 8 + size + (size % 2);
}
if (!format || !data || format.bits !== 16 || ![1, 0xfffe].includes(format.type)) {
  console.error("Needs a 16-bit PCM WAV. Convert with: ffmpeg -i in.mp3 -c:a pcm_s16le out.wav");
  process.exit(1);
}

// To mono, 16 kHz. Averaging over each step keeps high frequencies from folding back.
const total = Math.floor(data.length / 2 / format.channels), step = format.rate / 16000;
const mono = new Float32Array(total);
for (let i = 0; i < total; i++) for (let c = 0; c < format.channels; c++) mono[i] += data.readInt16LE((i * format.channels + c) * 2) / format.channels;
const pcm = Buffer.alloc(Math.floor(total / step) * 2);
for (let i = 0; i < pcm.length / 2; i++) {
  const from = Math.floor(i * step), to = Math.max(from + 1, Math.min(total, Math.floor((i + 1) * step)));
  let sum = 0;
  for (let j = from; j < to; j++) sum += mono[j];
  pcm.writeInt16LE(Math.round(sum / (to - from)), i * 2);
}

const textFile = file.replace(/\.wav$/, ".txt");
const { mouthCues } = await Rhubarb.getLipSync(pcm, existsSync(textFile) ? { dialogText: readFileSync(textFile, "utf8") } : {});
const output = file.replace(/\.wav$/, ".cues.json");
writeFileSync(output, `[\n${mouthCues.map((c) => `  ${JSON.stringify({ startS: +c.start.toFixed(3), endS: +c.end.toFixed(3), shape: c.value })}`).join(",\n")}\n]\n`);
console.log(`${output}: ${mouthCues.length} cues`);
process.exit(0);
