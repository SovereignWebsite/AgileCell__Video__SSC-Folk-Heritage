// Placeholder, so the /blocks/ page can look for the feedback block without a 404. When blocks/feedback/ exists,
// tools/site_build.mjs copies it over this folder (after blocks/site/), and the real feedback.js replaces this file.
// The page mounts feedback only when this module exports mountFeedback; until then each card shows a GitHub link.
export const placeholder = true;
