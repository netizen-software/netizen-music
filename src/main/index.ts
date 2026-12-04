import { app, BrowserWindow, ipcMain, Menu } from "electron";
import { createMainWindow } from "./window";
import { registerTrackIpc } from "./ipc/track";
import { IPC_CHANNELS } from "../shared/ipc-contract";

const gotSingleInstanceLock = app.requestSingleInstanceLock();

if (!gotSingleInstanceLock) {
  app.quit();
}

let rendererReady = false;

app.on("second-instance", () => {
  const window = BrowserWindow.getAllWindows()[0];
  if (window) {
    window.focus();
  }
});

app.whenReady().then(() => {
  registerTrackIpc();
  ipcMain.on(IPC_CHANNELS.rendererReady, (event) => {
    rendererReady = true;
    event.returnValue = rendererReady;
  });

  Menu.setApplicationMenu(null);
  createMainWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createMainWindow();
    }
  });
});

app.on("window-all-closed", () => {
  app.quit();
});
