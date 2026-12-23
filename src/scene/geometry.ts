// Camera maths for the stage. Pure functions, no imports: runs in Remotion and in plain Node.
// A shot is {durationInFrames, from, to?}; a CameraView is the stage point at the middle of the frame + zoom.

export type View = { x: number; y: number; zoom: number };
export type ShotLike = {
  durationInFrames: number; from: View; to?: View;
  /** A camera that follows somebody: views taken every `pathStep` frames (the first one is `from`). The camera moves through them evenly, with no extra ease. */
  path?: View[]; pathStep?: number;
};

/** Frame size the camera looks through. */
export const SCREEN = { w: 1920, h: 1080 } as const;
/** Default view: the 1920x1080 area every character is placed in. */
export const HOME: View = { x: 960, y: 540, zoom: 1 };

/**
 * The set is bigger than the screen, so the camera can move and zoom out a little.
 * It is centred on HOME, which keeps the clamping below symmetric.
 */
export const WORLD = { x0: -240, x1: 2160, y0: -120, y1: 1200 } as const;
export const MIN_ZOOM = Math.max(SCREEN.w / (WORLD.x1 - WORLD.x0), SCREEN.h / (WORLD.y1 - WORLD.y0));
export const MAX_ZOOM = 5.5;
export const MIN_SHOT_FRAMES = 12;

/** Parallax factor per layer: 1 moves with the floor; lower = far away; higher = close to the lens. */
export const PARALLAX = { far: 0.55, mid: 0.8, wall: 0.94, stage: 1, foreground: 1.18 } as const;

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** Moves the view inside the set, so no empty edge can ever be visible. */
export const clampView = (v: View): View => {
  const zoom = clamp(v.zoom, MIN_ZOOM, MAX_ZOOM);
  const hw = SCREEN.w / 2 / zoom;
  const hh = SCREEN.h / 2 / zoom;
  return {
    zoom,
    x: clamp(v.x, WORLD.x0 + hw, WORLD.x1 - hw),
    y: clamp(v.y, WORLD.y0 + hh, WORLD.y1 - hh),
  };
};

/** Throws a clear error for shots that are too short or have bad numbers. */
export const validateShots = (shots: readonly ShotLike[]) => {
  shots.forEach((shot, i) => {
    const d = shot.durationInFrames;
    if (!Number.isInteger(d) || d < MIN_SHOT_FRAMES) {
      throw new Error(
        `Shot ${i} is ${d} frames long. A shot must be at least ${MIN_SHOT_FRAMES} whole frames: ` +
          `shorter shots look like a glitch. Make it longer or remove it.`,
      );
    }
    for (const view of [shot.from, shot.to]) {
      if (view && ![view.x, view.y, view.zoom].every(Number.isFinite)) {
        throw new Error(`Shot ${i} has a camera view with a missing or non-numeric x, y or zoom.`);
      }
    }
  });
};

export type Resolved = { view: View; shotIndex: number; shotFrame: number };

/** Camera for `frame`: hard cut between shots, eased move inside a shot. Holds the last view after the last shot. */
export const resolveCamera = (shots: readonly ShotLike[] | undefined, frame: number): Resolved => {
  if (!shots || shots.length === 0) return { view: HOME, shotIndex: 0, shotFrame: frame };
  validateShots(shots);
  let start = 0;
  for (let i = 0; i < shots.length; i++) {
    const shot = shots[i];
    const last = i === shots.length - 1;
    if (frame < start + shot.durationInFrames || last) {
      const local = Math.max(0, frame - start);
      if (shot.path && shot.path.length > 1) {
        const step = shot.pathStep ?? 10;
        const pos = clamp(local / step, 0, shot.path.length - 1);
        const j = Math.min(shot.path.length - 2, Math.floor(pos));
        const k = pos - j, a = shot.path[j], b = shot.path[j + 1];
        const raw = { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, zoom: a.zoom * Math.pow(b.zoom / a.zoom, k) };
        return { view: clampView(raw), shotIndex: i, shotFrame: local };
      }
      const t = shot.to ? easeInOutCubic(clamp(local / (shot.durationInFrames - 1), 0, 1)) : 0;
      const to = shot.to ?? shot.from;
      const raw = {
        x: shot.from.x + (to.x - shot.from.x) * t,
        y: shot.from.y + (to.y - shot.from.y) * t,
        // Zoom is interpolated in log space, so a push-in feels even.
        zoom: shot.from.zoom * Math.pow(to.zoom / shot.from.zoom, t),
      };
      return { view: clampView(raw), shotIndex: i, shotFrame: local };
    }
    start += shot.durationInFrames;
  }
  throw new Error("unreachable");
};

/** The point the layer with parallax `p` looks at. p = 1 is the camera itself. */
const layerCentre = (view: View, p: number) => ({
  x: HOME.x + (view.x - HOME.x) * p,
  y: HOME.y + (view.y - HOME.y) * p,
});

/** SVG transform that draws stage px on the screen for a layer with parallax factor `p`. */
export const layerTransform = (view: View, p: number) => {
  const c = layerCentre(view, p);
  const f = (n: number) => +n.toFixed(3);
  return `translate(${SCREEN.w / 2} ${SCREEN.h / 2}) scale(${f(view.zoom)}) translate(${f(-c.x)} ${f(-c.y)})`;
};

/** Where a stage point lands on the screen (pixels of the 1920x1080 frame). */
export const worldToScreen = (view: View, pt: { x: number; y: number }, p = 1) => {
  const c = layerCentre(view, p);
  return { x: SCREEN.w / 2 + (pt.x - c.x) * view.zoom, y: SCREEN.h / 2 + (pt.y - c.y) * view.zoom };
};

/** True if the screen shows only stage area inside the set, for the p = 1 layers. */
export const viewInsideSet = (view: View) => {
  const hw = SCREEN.w / 2 / view.zoom;
  const hh = SCREEN.h / 2 / view.zoom;
  const e = 1e-6;
  return view.x - hw >= WORLD.x0 - e && view.x + hw <= WORLD.x1 + e && view.y - hh >= WORLD.y0 - e && view.y + hh <= WORLD.y1 + e;
};
