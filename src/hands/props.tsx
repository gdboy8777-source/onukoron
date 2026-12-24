/**
 * A phone for `held`. Origin = the grip point (the middle of the palm); the phone's long side runs along the
 * hand, so use it with `heldRotates` and the `phone` action. Units are stage px at scale 1.
 */
export const Phone = ({ lit = true }: { lit?: boolean }) => (
  <g transform="translate(0 -6)">
    <rect x={-21} y={-52} width={42} height={92} rx={8} fill="#2b2f36" stroke="#14171c" strokeWidth={3} />
    <rect x={-17} y={-46} width={34} height={80} rx={4} fill={lit ? "#8fb7d8" : "#1b2128"} />
    {lit && <path d="M -17 -46 L 17 -46 L 17 -20 Z" fill="#ffffff" opacity={0.16} />}
    <circle cx={0} cy={-49} r={1.8} fill="#14171c" />
  </g>
);

/** A mug for `held`: origin = the grip point, the handle on the right. Units are stage px at scale 1. */
export const Cup = ({ color = "#e8e1d2", shade = "#c4baa4", steam = true }: { color?: string; shade?: string; steam?: boolean }) => (
  <g transform="translate(0 -4)">
    <path d="M 16 -14 C 36 -14 36 18 14 18" fill="none" stroke="#4a3f33" strokeWidth={9} strokeLinecap="round" />
    <path d="M 16 -14 C 36 -14 36 18 14 18" fill="none" stroke={color} strokeWidth={5} strokeLinecap="round" />
    <path d="M -19 -30 L 19 -30 L 16 28 Q 0 34 -16 28 Z" fill={color} stroke="#4a3f33" strokeWidth={3} strokeLinejoin="round" />
    <path d="M 4 -30 L 19 -30 L 16 28 Q 10 30 4 31 Z" fill={shade} opacity={0.6} />
    <ellipse cx={0} cy={-30} rx={19} ry={4.5} fill="#5a3a24" stroke="#4a3f33" strokeWidth={3} />
    {steam && <path d="M -6 -40 q -5 -8 0 -14 q 5 -6 0 -12 M 5 -42 q -5 -8 0 -14" fill="none" stroke="#ffffff" strokeWidth={2.4} strokeLinecap="round" opacity={0.5} />}
  </g>
);
