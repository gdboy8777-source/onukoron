import { loadFont } from "@remotion/fonts";
import regular from "@fontsource/rubik/files/rubik-latin-500-normal.woff2";
import bold from "@fontsource/rubik/files/rubik-latin-800-normal.woff2";
import { FONT } from "./constants";

// Bundled with the project, so renders do not need the internet. Weights: 500 and 800.
void loadFont({ family: FONT, url: regular, weight: "500" });
void loadFont({ family: FONT, url: bold, weight: "800" });
