import { contextBridge, ipcRenderer } from "electron";
import type { IpcRendererEvent } from "electron";
import { IPC_CHANNELS } from "../shared/ipc-contract";
import type { NetizenMusicApi, TrackDocument } from "../shared/ipc-contract";

const subscribe = <T>(
  channel: string,
  callback: (value: T) => void,
): (() => void) => {
  const listener = (_event: IpcRendererEvent, value: T): void =>
    callback(value);
  ipcRenderer.on(channel, listener);
  return () => ipcRenderer.removeListener(channel, listener);
};

const api: NetizenMusicApi = {
  openTrack: () =>
    ipcRenderer.invoke(IPC_CHANNELS.openTrack) as Promise<TrackDocument | null>,
  openTrackFromPath: (path) =>
    ipcRenderer.invoke(
      IPC_CHANNELS.openTrackFromPath,
      path,
    ) as Promise<TrackDocument | null>,
  onTrackOpenRequested: (callback) =>
    subscribe<TrackDocument>(IPC_CHANNELS.requestOpenTrack, callback),
  notifyRendererReady: () => ipcRenderer.send(IPC_CHANNELS.rendererReady),
};

contextBridge.exposeInMainWorld("netizenMusic", api);
