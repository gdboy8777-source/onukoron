import { loadFont } from "@remotion/fonts";
import medium from "@fontsource/hind-siliguri/files/hind-siliguri-bengali-500-normal.woff2";
import bold from "@fontsource/hind-siliguri/files/hind-siliguri-bengali-700-normal.woff2";
import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from "remotion";
import { FONT, sec, tween } from "../shared";

void loadFont({ family: "Hind Siliguri", url: medium, weight: "500" });
void loadFont({ family: "Hind Siliguri", url: bold, weight: "700" });

export type ReelItem = {
  title: string;
  /** One plain sentence: what the viewer should notice. */
  note?: string;
  /** Clip (.mp4) or image (.jpg, .png), relative to the folder of showreel.json. */
  src: string;
  /** The same thing in an earlier round. Shown beside `src` as "before". */
  before?: string;
  /** Time on screen. Default 5. */
  seconds?: number;
  /** Start inside the clip, in seconds. */
  startS?: number;
  /** 0.25 = four times slower. Default 1. */
  rate?: number;
  /** Play the sound of `src`. Only for our own clips. */
  sound?: boolean;
  /** Short labels that appear while the item plays; `atS` counts from the start of the item. */
  steps?: { atS: number; text: string }[];
};

export type Reel = {
  /** For example "এজেন্ট ১" or "ম্যানেজার". */
  who: string;
  title: string;
  subtitle: string;
  items: ReelItem[];
  /** Honest list of what still looks weak. */
  weak: string[];
  next: string[];
};

const INTRO = sec(3.5);
const OUTRO = sec(7);
const lengthOf = (item: ReelItem) => sec(item.seconds ?? 5);
export const reelLength = (reel: Reel) => INTRO + OUTRO + reel.items.reduce((sum, item) => sum + lengthOf(item), 0);

const INK = "#1f2a37", PAPER = "#f7f0e3", ACCENT = "#d9572b", OLD = "#7b8794", GOOD = "#2b7a5b";
const base: CSSProperties = { fontFamily: `"Hind Siliguri", ${FONT}, sans-serif`, color: INK, background: PAPER };

const Rise = ({ at, children, style }: { at: number; children: ReactNode; style?: CSSProperties }) => {
  const frame = useCurrentFrame();
  const t = tween(frame, [at, at + 24], [0, 1]);
  return <div style={{ ...style, opacity: t, transform: `translateY(${(1 - t) * 30}px)` }}>{children}</div>;
};

const Media = ({ src, item, muted }: { src: string; item: ReelItem; muted: boolean }) => {
  const frame = useCurrentFrame();
  const fit: CSSProperties = { width: "100%", height: "100%", objectFit: "contain", display: "block" };
  if (/\.(jpe?g|png)$/i.test(src)) {
    return <Img src={staticFile(src)} style={{ ...fit, transform: `scale(${tween(frame, [0, lengthOf(item)], [1, 1.03])})` }} />;
  }
  return <OffthreadVideo src={staticFile(src)} muted={muted} trimBefore={sec(item.startS ?? 0)} playbackRate={item.rate ?? 1} style={fit} />;
};

const Frame = ({ label, color, children, style }: { label?: string; color?: string; children: ReactNode; style: CSSProperties }) => (
  <div style={{ position: "absolute", overflow: "hidden", borderRadius: 24, background: "#e6dcc9", boxShadow: "0 14px 40px #1f2a3730", ...style }}>
    {children}
    {label && <div style={{ position: "absolute", left: 24, top: 20, background: color, color: "#fff", fontWeight: 700, fontSize: 44, lineHeight: 1, padding: "18px 28px 12px", borderRadius: 14 }}>{label}</div>}
  </div>
);

const Item = ({ item, index, count }: { item: ReelItem; index: number; count: number }) => {
  const frame = useCurrentFrame();
  const step = item.steps?.filter((s) => sec(s.atS) <= frame).at(-1);
  const main = <Media src={item.src} item={item} muted={!item.sound} />;
  return (
    <AbsoluteFill style={base}>
      {item.before ? (
        <>
          <Frame label="আগে" color={OLD} style={{ left: 40, top: 150, width: 900, height: 506 }}><Media src={item.before} item={item} muted /></Frame>
          <Frame label="এখন" color={GOOD} style={{ left: 980, top: 150, width: 900, height: 506 }}>{main}</Frame>
        </>
      ) : (
        <Frame style={{ left: 288, top: 24, width: 1344, height: 756 }}>{main}</Frame>
      )}
      {step && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 800, textAlign: "center", lineHeight: 1 }}>
          <span style={{ background: INK, color: "#fff", display: "inline-block", fontSize: 38, fontWeight: 700, padding: "16px 28px 10px", borderRadius: 14 }}>{step.text}</span>
        </div>
      )}
      <Rise at={4} style={{ position: "absolute", left: 288, right: 100, top: 890 }}>
        <div style={{ fontSize: 56, fontWeight: 700, lineHeight: 1.2 }}>{item.title}</div>
        {item.note && <div style={{ fontSize: 40, fontWeight: 500, lineHeight: 1.35, color: "#4a5666" }}>{item.note}</div>}
      </Rise>
      <div style={{ position: "absolute", left: 0, bottom: 0, height: 10, background: ACCENT, width: `${((index + frame / lengthOf(item)) / count) * 100}%` }} />
    </AbsoluteFill>
  );
};

const List = ({ title, lines, color, at }: { title: string; lines: string[]; color: string; at: number }) => (
  <div style={{ flex: 1 }}>
    <Rise at={at} style={{ fontSize: 60, fontWeight: 700, color, marginBottom: 24 }}>{title}</Rise>
    {lines.map((line, i) => (
      <Rise key={line} at={at + 14 + i * 14} style={{ fontSize: 42, fontWeight: 500, lineHeight: 1.4, marginBottom: 22, paddingLeft: 26, borderLeft: `6px solid ${color}` }}>{line}</Rise>
    ))}
  </div>
);

/** Short video that shows a person who does not read code what was done in a round. */
export const Showreel = (reel: Reel) => {
  let at = INTRO;
  return (
    <AbsoluteFill style={base}>
      <Sequence durationInFrames={INTRO}>
        <AbsoluteFill style={{ ...base, justifyContent: "center", padding: 160 }}>
          <Rise at={0} style={{ fontSize: 54, fontWeight: 700, color: ACCENT }}>{reel.who}</Rise>
          <Rise at={10} style={{ fontSize: 120, fontWeight: 700, lineHeight: 1.2 }}>{reel.title}</Rise>
          <Rise at={22} style={{ fontSize: 52, fontWeight: 500, color: "#4a5666" }}>{reel.subtitle}</Rise>
        </AbsoluteFill>
      </Sequence>
      {reel.items.map((item, i) => {
        const from = at;
        at += lengthOf(item);
        return <Sequence key={from} from={from} durationInFrames={lengthOf(item)}><Item item={item} index={i} count={reel.items.length} /></Sequence>;
      })}
      <Sequence from={at} durationInFrames={OUTRO}>
        <AbsoluteFill style={{ ...base, flexDirection: "row", gap: 90, padding: "150px 130px" }}>
          <List title="এখনও দুর্বল" lines={reel.weak} color={ACCENT} at={0} />
          <List title="এরপর" lines={reel.next} color={GOOD} at={40} />
        </AbsoluteFill>
      </Sequence>
    </AbsoluteFill>
  );
};
