const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs').promises;
const chokidar = require('chokidar');

let mainWindow;
const eventsFilePath = path.join(app.getPath('userData'), 'events.json');

// イベントファイルを読み込む
async function loadEventsFromFile() {
  try {
    const data = await fs.readFile(eventsFilePath, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    if (error.code === 'ENOENT') {
      // ファイルが存在しない場合は空のオブジェクトを返す
      return {};
    }
    throw error;
  }
}

// イベントファイルに保存
async function saveEventsToFile(events) {
  await fs.writeFile(eventsFilePath, JSON.stringify(events, null, 2), 'utf-8');
}

// IPCハンドラー
ipcMain.handle('load-events', async () => {
  return await loadEventsFromFile();
});

ipcMain.handle('save-events', async (event, events) => {
  await saveEventsToFile(events);
  // 他のウィンドウに通知
  BrowserWindow.getAllWindows().forEach(win => {
    if (win !== event.sender) {
      win.webContents.send('events-updated', events);
    }
  });
  return true;
});

// ファイル監視を開始
function watchEventsFile() {
  const watcher = chokidar.watch(eventsFilePath, {
    persistent: true,
    ignoreInitial: true,
  });

  watcher.on('change', async () => {
    try {
      const events = await loadEventsFromFile();
      BrowserWindow.getAllWindows().forEach(win => {
        win.webContents.send('events-updated', events);
      });
    } catch (error) {
      console.error('Error watching events file:', error);
    }
  });
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1000,
    height: 700,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js'),
    },
  });

  // 開発環境ではwebpack-dev-server、本番環境ではdistフォルダを読み込む
  // ポート8080が利用可能かチェック（開発モード）
  const isDev = !app.isPackaged;
  
  if (isDev) {
    // 開発モード: webpack-dev-serverを使用
    mainWindow.loadURL('http://localhost:8080');
    mainWindow.webContents.openDevTools();
  } else {
    // 本番モード: ビルド済みファイルを使用
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(() => {
  createWindow();
  watchEventsFile();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

