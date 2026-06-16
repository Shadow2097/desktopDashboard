import { app, BrowserWindow, ipcMain, safeStorage, session } from 'electron';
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

  if (process.env.NODE_ENV === 'development' && !app.isPackaged) {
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
  // Setup Content Security Policy (S-01)
  session.defaultSession.webRequest.onHeadersReceived((details, callback) => {
    const isDev = process.env.NODE_ENV === 'development';
    const csp = isDev
      ? "default-src 'self'; script-src 'self' 'unsafe-eval' http://localhost:5173; style-src 'self' 'unsafe-inline' http://localhost:5173 https://fonts.googleapis.com; font-src https://fonts.gstatic.com; connect-src 'self' ws://localhost:5173 http://localhost:5173 https://api.openweathermap.org https://api.github.com https://www.googleapis.com https://gmail.googleapis.com; img-src 'self' data:;"
      : "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; connect-src 'self' https://api.openweathermap.org https://api.github.com https://www.googleapis.com https://gmail.googleapis.com; img-src 'self' data:;";
    callback({
      responseHeaders: {
        ...details.responseHeaders,
        'Content-Security-Policy': [csp]
      }
    });
  });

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
  if (!text) return { success: true, encrypted: false, value: '' };
  if (!safeStorage.isEncryptionAvailable()) {
    console.warn('⚠️ safeStorage encryption is not available on this host. Credential will be saved in plaintext.');
    return { success: true, encrypted: false, value: text };
  }
  try {
    const buffer = safeStorage.encryptString(text);
    return { success: true, encrypted: true, value: buffer.toString('base64') };
  } catch (err) {
    console.error('Failed to encrypt credential:', err);
    return { success: false, encrypted: false, value: text, error: err.message };
  }
});

// Decrypt string credential bound to OS account
ipcMain.handle('decrypt-token', async (event, encryptedBase64) => {
  if (!encryptedBase64) return { success: true, decrypted: false, value: '' };
  if (!safeStorage.isEncryptionAvailable()) {
    return { success: true, decrypted: false, value: encryptedBase64 };
  }
  try {
    const buffer = Buffer.from(encryptedBase64, 'base64');
    const decrypted = safeStorage.decryptString(buffer);
    return { success: true, decrypted: true, value: decrypted };
  } catch (err) {
    console.error('Failed to decrypt credential:', err);
    return { success: false, decrypted: false, value: encryptedBase64, error: err.message };
  }
});
