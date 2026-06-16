import { app, BrowserWindow, ipcMain, safeStorage } from 'electron';
import path from 'path';
import { fileURLToPath } from 'url';
import si from 'systeminformation';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
    },
    title: "Desktop Dashboard",
  });

  if (process.env.NODE_ENV === 'development') {
    const loadDevServer = () => {
      mainWindow.loadURL('http://localhost:5173').catch(() => {
        console.log('Vite server not ready, retrying in 1s...');
        setTimeout(loadDevServer, 1000);
      });
    };
    loadDevServer();
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, 'dist/index.html'));
  }
}

app.whenReady().then(() => {
  createWindow();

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

// IPC Handler for System Metrics
ipcMain.handle('get-system-metrics', async () => {
  try {
    const [load, memory] = await Promise.all([
      si.currentLoad(),
      si.mem()
    ]);
    return {
      cpuLoad: Math.round(load.currentLoad),
      memUsedPercent: Math.round((memory.active / memory.total) * 100),
      memUsedGB: (memory.active / (1024 * 1024 * 1024)).toFixed(1),
      memTotalGB: (memory.total / (1024 * 1024 * 1024)).toFixed(1),
    };
  } catch (err) {
    console.error('Error fetching system metrics:', err);
    return null;
  }
});

// Expose app versions or general info
ipcMain.handle('get-app-info', () => {
  return {
    version: app.getVersion(),
    chrome: process.versions.chrome,
    node: process.versions.node,
    electron: process.versions.electron,
  };
});

// Encrypt string credential bound to OS account
ipcMain.handle('encrypt-token', async (event, text) => {
  if (!text) return '';
  if (!safeStorage.isEncryptionAvailable()) {
    return text;
  }
  try {
    const buffer = safeStorage.encryptString(text);
    return buffer.toString('base64');
  } catch (err) {
    console.error('Failed to encrypt credential:', err);
    return text;
  }
});

// Decrypt string credential bound to OS account
ipcMain.handle('decrypt-token', async (event, encryptedBase64) => {
  if (!encryptedBase64) return '';
  if (!safeStorage.isEncryptionAvailable()) {
    return encryptedBase64;
  }
  try {
    const buffer = Buffer.from(encryptedBase64, 'base64');
    return safeStorage.decryptString(buffer);
  } catch (err) {
    console.error('Failed to decrypt credential:', err);
    return encryptedBase64;
  }
});
