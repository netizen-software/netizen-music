import { BrowserWindow, dialog, ipcMain } from "electron";
import { basename } from "node:path";
import { stat } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { IPC_CHANNELS, type TrackDocument } from "../../shared/ipc-contract";

const toTrack = (path: string): TrackDocument => ({
  name: basename(path),
  path: pathToFileURL(path).toString(),
});

export function registerTrackIpc(): void {
  ipcMain.handle(IPC_CHANNELS.openTrack, async (event) => {
    const result = await dialog.showOpenDialog(BrowserWindowFromEvent(event), {
      title: "Open Music",
      properties: ["openFile"],
      filters: [
        {
          name: "Audio",
          extensions: ["mp3", "wav", "ogg", "m4a", "aac", "flac", "opus"],
        },
      ],
    });

    if (result.canceled || result.filePaths.length === 0) return null;

    const path = result.filePaths[0];
    await stat(path);
    return toTrack(path);
  });

  ipcMain.handle(
    IPC_CHANNELS.openTrackFromPath,
    async (_event, path: string) => {
      await stat(path);
      return toTrack(path);
    },
  );
}

import type { IpcMainInvokeEvent } from "electron";

function BrowserWindowFromEvent(event: IpcMainInvokeEvent): BrowserWindow {
  return BrowserWindow.fromWebContents(event.sender) as BrowserWindow;
}
