const channels = (hex: string): [number, number, number] => {
  const h = hex.replace("#", "");
  const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
  return [parseInt(full.slice(0, 2), 16), parseInt(full.slice(2, 4), 16), parseInt(full.slice(4, 6), 16)];
};

/** Mixes two hex colours. t = 0 gives `a`, t = 1 gives `b`. */
export const mix = (a: string, b: string, t: number): string => {
  const [ar, ag, ab] = channels(a);
  const [br, bg, bb] = channels(b);
  const c = (x: number, y: number) => Math.round(x + (y - x) * t).toString(16).padStart(2, "0");
  return `#${c(ar, br)}${c(ag, bg)}${c(ab, bb)}`;
};

/** Rounds to 2 decimals so SVG text stays short and stable. */
export const n2 = (n: number) => Math.round(n * 100) / 100;
