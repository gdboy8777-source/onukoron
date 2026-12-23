import { livingRoom } from "./livingRoom";
import type { SetBuilder } from "./types";

/** Stand-in, so that films can already name the place. Agent 3 draws the diner here (docs/tasks/agent-3.md). */
export const diner: SetBuilder = (args) => livingRoom(args);
