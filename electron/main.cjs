const { app, BrowserWindow } = require('electron');
const path = require('path');

// Single instance lock — prevent multiple game windows
const gotLock = app.requestSingleInstanceLock();
if (!gotLock) { app.quit(); }

function createWindow() {
  const win = new BrowserWindow({
    width: 1280,
    height: 720,
    title: 'Boom Town',
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      nodeIntegration: false,
      contextIsolation: true
    }
  });

  // In production, load the built files
  if (app.isPackaged) {
    win.loadFile(path.join(__dirname, '../dist/index.html'));
  } else {
    // In dev, load from Vite dev server
    win.loadURL('http://localhost:8095');
    win.webContents.openDevTools();
  }

  win.setMenuBarVisibility(false);
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
