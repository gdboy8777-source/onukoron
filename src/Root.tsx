import { Composition } from "remotion";
import "./shared/fonts";
import { FPS, HEIGHT, WIDTH } from "./shared";
import { ContactSheet, type SheetProps } from "./ContactSheet";
import { demos as character } from "./character/demos";
import { demos as face } from "./face/demos";
import { demos as scene } from "./scene/demos";

const sheet: SheetProps = { cells: [], columns: 4 };

export const Root = () => (
  <>
    {[...character, ...face, ...scene].map((demo) => (
      <Composition key={demo.id} {...demo} fps={FPS} width={WIDTH} height={HEIGHT} />
    ))}
    <Composition
      id="contact-sheet" component={ContactSheet} defaultProps={sheet}
      durationInFrames={1} fps={FPS} width={WIDTH} height={HEIGHT}
      calculateMetadata={({ props }) => {
        const cell = (WIDTH - 4 * (props.columns - 1)) / props.columns;
        const rows = Math.max(1, Math.ceil(props.cells.length / props.columns));
        return { height: 2 * Math.ceil((rows * (cell * 9 / 16 + 4)) / 2) };
      }}
    />
  </>
);
