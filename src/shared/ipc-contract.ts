export const IPC_CHANNELS = {
  openTrack: "music:open-track",
  openTrackFromPath: "music:open-track-from-path",
  requestOpenTrack: "music:request-open-track",
  rendererReady: "music:renderer-ready",
} as const;

export interface TrackDocument {
  name: string;
  path: string;
}

export interface NetizenMusicApi {
  openTrack: () => Promise<TrackDocument | null>;
  openTrackFromPath: (path: string) => Promise<TrackDocument | null>;
  onTrackOpenRequested: (
    callback: (track: TrackDocument) => void,
  ) => () => void;
  notifyRendererReady: () => void;
}
