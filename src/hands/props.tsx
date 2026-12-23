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
