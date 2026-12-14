import { announceLine } from "../verdict/verdict.js";

// The one line that teaches a new threat, the first time it comes.
export const showTip = (text) => { if (text) announceLine(text); };
