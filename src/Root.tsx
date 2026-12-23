import { Composition } from "remotion";
import "./shared/fonts";
import { FPS, HEIGHT, WIDTH } from "./shared";
import { ContactSheet, type SheetProps } from "./ContactSheet";
import { reelLength, Showreel, type Reel } from "./showreel/Showreel";
import { demos as character } from "./character/demos";
import { demos as face } from "./face/demos";
import { demos as hair } from "./hair/demos";
import { demos as hands } from "./hands/demos";
import { demos as scene } from "./scene/demos";
import { demos as film } from "./film/demos";
import { demos as combined } from "./check/demos";
import { demos as match } from "./check/match";
import { demos as heads } from "./check/heads";
import { demos as puppet } from "./check/puppet";
import { demos as rig } from "./puppet/rig/demos";
import { demos as puppetFace } from "./puppet/face/demos";
import { demos as people } from "./puppet/people/demos";
import { demos as places } from "./puppet/places/demos";

const reel: Reel = { who: "", title: "", subtitle: "", items: [], weak: [], next: [] };
const sheet: SheetProps = { cells: [], columns: 4 };

export const Root = () => (
  <>
    {[...character, ...face, ...hair, ...hands, ...scene, ...film, ...combined, ...match, ...heads, ...puppet, ...rig, ...puppetFace, ...people, ...places].map((demo) => (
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
    <Composition
      id="showreel" component={Showreel} defaultProps={reel}
      durationInFrames={reelLength(reel)} fps={FPS} width={WIDTH} height={HEIGHT}
      calculateMetadata={({ props }) => ({ durationInFrames: reelLength(props) })}
    />
  </>
);
