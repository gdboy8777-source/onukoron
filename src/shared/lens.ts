import { createContext, useContext } from "react";

/**
 * How much the camera enlarges the people (the largest zoom of the running shot, so that nothing changes inside a shot).
 * The stage sets it. Fine detail (strands, weave, pores) asks for it: a person drawn small but filmed close still needs it.
 */
const Lens = createContext(1);
export const LensProvider = Lens.Provider;
export const useLens = () => useContext(Lens);

/** Outlines grow slower than the picture when the camera comes close: at zoom 3 a line is 3.1 px wide, not 6. */
const THIN = 0.6;
export const lineAt = (px: number, lens: number) => px / Math.max(1, lens) ** THIN;
/** The width a 2 px line would have without the camera's thinning, per zoom: more than 6 head units means a head under about 130 px on the screen. */
export const smallness = (outline: number, lens: number) => outline * Math.max(1, lens) ** THIN / lens;
