import { livingRoom } from "./livingRoom";
import type { SetBuilder } from "./types";

/** Stand-in, so that films can already name the place. Agent 3 draws the inside of the car here (docs/tasks/agent-3.md). */
export const car: SetBuilder = (args) => livingRoom(args);
