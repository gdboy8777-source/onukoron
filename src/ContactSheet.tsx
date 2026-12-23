import { AbsoluteFill, Img } from "remotion";

export type SheetProps = { cells: { src: string; label: string }[]; columns: number };

/** Used by `npm run sheet` to show many frames in one image. */
export const ContactSheet = ({ cells, columns }: SheetProps) => (
  <AbsoluteFill style={{ background: "#111", display: "grid", gridTemplateColumns: `repeat(${columns}, 1fr)`, gap: 4 }}>
    {cells.map((cell) => (
      <div key={cell.label} style={{ position: "relative" }}>
        <Img src={cell.src} style={{ width: "100%", display: "block" }} />
        <span style={{ position: "absolute", left: 0, top: 0, background: "#000", color: "#ff0", font: "16px monospace", padding: "2px 6px" }}>
          {cell.label}
        </span>
      </div>
    ))}
  </AbsoluteFill>
);
