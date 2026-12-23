#!/usr/bin/env python3
"""Finds when each word of an English narration is spoken.

  npm run align -- public/audio/story.wav      reads story.txt (exactly the spoken words),
                                               writes story.words.json: [{word, startS, endS}]

Needs: python3 -m pip install pocketsphinx numpy     (works offline, the English model is included)
Input: 16-bit PCM WAV. Convert with: ffmpeg -i in.mp3 -ac 1 -c:a pcm_s16le out.wav
Write numbers and symbols as words ("thirty five", "percent").
A wrong text is not always noticed: listen and compare a few words.
Unknown names: add story.dict with lines like   tyler T AY L ER   (CMU sounds).
"""
import json, re, sys, wave
from pathlib import Path

try:
    import numpy as np
    from pocketsphinx import Decoder
except ImportError:
    sys.exit("Missing packages. Run: python3 -m pip install pocketsphinx numpy")

if len(sys.argv) < 2 or not sys.argv[1].endswith(".wav"):
    sys.exit(__doc__)
wav = Path(sys.argv[1])
text = wav.with_suffix(".txt").read_text(encoding="utf8").replace("\u2019", "'")

with wave.open(str(wav)) as w:
    if w.getsampwidth() != 2:
        sys.exit("Needs a 16-bit PCM WAV.")
    rate, channels = w.getframerate(), w.getnchannels()
    audio = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).reshape(-1, channels).mean(1)
seconds = len(audio) / rate
# To 16 kHz: smooth first, so that high sounds do not fold back.
k = max(1, round(rate / 16000))
audio = np.convolve(audio, np.ones(k) / k, "same")
n = int(seconds * 16000)
pcm = np.interp(np.arange(n) * rate / 16000, np.arange(len(audio)), audio).astype(np.int16).tobytes()

shown = [t for t in re.split(r"[\s\u2014]+|--", text) if re.search(r"[A-Za-z0-9]", t)]
if any(re.search(r"\d", t) for t in shown):
    sys.exit("Write numbers as words: " + ", ".join(t for t in shown if re.search(r"\d", t)))
# "blue-eyed" is spoken as two words; remember which shown word each one belongs to.
spoken = [(re.sub(r"^'+|'+$", "", part), i) for i, t in enumerate(shown) for part in re.findall(r"[a-z']+", t.lower())]
spoken = [(s, i) for s, i in spoken if s]

decoder = None
for beam in (1e-80, 1e-120, 1e-200):  # a wider search only if the narrow one fails
    d = Decoder(samprate=16000, bestpath=False, beam=beam, pbeam=beam, wbeam=beam * 1e10, loglevel="FATAL")
    extra = wav.with_suffix(".dict")
    if extra.exists():
        for line in extra.read_text().splitlines():
            if line.strip():
                name, sounds = line.split(maxsplit=1)
                d.add_word(name.lower(), sounds.strip(), True)
    unknown = sorted({s for s, _ in spoken if d.lookup_word(s) is None})
    if unknown:
        sys.exit(f"Unknown words, add them to {extra}: " + ", ".join(unknown))
    d.set_align_text(" ".join(s for s, _ in spoken))
    d.start_utt(); d.process_raw(pcm, full_utt=True); d.end_utt()
    found = [s for s in (d.seg() or []) if not re.match(r"^[<\[(+]", s.word)]
    if len(found) == len(spoken):
        decoder = d
        break
if decoder is None:
    sys.exit("The text does not fit the sound. Check that the .txt has exactly the spoken words.")

words = [{"word": t, "startS": None, "endS": None} for t in shown]
for seg, (_, i) in zip(found, spoken):
    if words[i]["startS"] is None:
        words[i]["startS"] = round(seg.start_frame / 100, 2)
    words[i]["endS"] = round((seg.end_frame + 1) / 100, 2)
out = wav.with_suffix(".words.json")
out.write_text("[\n" + ",\n".join("  " + json.dumps(w, ensure_ascii=False) for w in words) + "\n]\n", encoding="utf8")
pace = len(words) / seconds
if not 1.3 < pace < 4.5:
    print(f"WARNING: {pace:.1f} words per second is unusual. Does the .txt have exactly the spoken words?")
print(f"{out}: {len(words)} words in {seconds:.1f} s")
