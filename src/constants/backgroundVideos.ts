export const BACKGROUND_VIDEOS = [
  "/videos/nextmetal.mp4",
] as const;

export type BackgroundVideo = (typeof BACKGROUND_VIDEOS)[number];
