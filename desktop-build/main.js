// Retalio Desktop (Windows)
// Fix (2026-12-27): pehle app file:// se khulti thi, Google OAuth file:// origin
// ko reject karta tha (Error 400 invalid_request). Ab app Electron ke andar ek
// chhote local server se chalti hai:
//   1) Pehle http://localhost (port 80) — ye origin Google Cloud mein pehle se
//      authorized hai, Google login popup seedha app ke andar chalta hai.
//   2) Port 80 busy ho to http://localhost:17654 — wahan login system browser
//      se hota hai (retalio.top/app/?apklogin=1) aur retalio://login deep link
//      token wapas app ko deta hai (Android wala proven flow).
// Faide: app offline bhi khulti hai (files local hain), data localStorage mein
// mehfooz rehta hai, cloud sync login ke baad khud hota hai.
const { app, BrowserWindow, shell, ipcMain } = require('electron');
const path = require('path');
const http = require('http');
const fs = require('fs');

const APP_DIR = __dirname;
const FALLBACK_PORT = 17654;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.webp': 'image/webp'
};

function tryListen(port) {
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      try {
        let urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
        if (urlPath === '/' || urlPath === '') urlPath = '/index.html';
        const filePath = path.normalize(path.join(APP_DIR, urlPath));
        if (!filePath.startsWith(APP_DIR)) {
          res.writeHead(403); res.end('Forbidden'); return;
        }
        fs.readFile(filePath, (err, data) => {
          if (err) { res.writeHead(404); res.end('Not found'); return; }
          res.writeHead(200, {
            'Content-Type': MIME[path.extname(filePath).toLowerCase()] || 'application/octet-stream',
            'Cache-Control': 'no-cache'
          });
          res.end(data);
        });
      } catch (e) {
        res.writeHead(500); res.end('Error');
      }
    });
    server.once('error', reject);
    server.listen(port, '127.0.0.1', () => resolve({ server, port }));
  });
}

async function startServer() {
  try {
    return await tryListen(80);
  } catch (e) {
    return await tryListen(FALLBACK_PORT);
  }
}

let mainWindow = null;

// Receipt print (v1.4.4): renderer window.open nahi kar sakta (handler sirf
// Google login allow karta hai), is liye print yahan main process se hota hai —
// chhupi window mein receipt load karke asal Windows print dialog khulta hai.
// Printer na ho tab bhi dialog ata hai (Microsoft Print to PDF option ke sath).
ipcMain.handle('retalio-print', async (event, html, title) => {
  const printWindow = new BrowserWindow({
    show: false, width: 420, height: 640, title: title || 'Receipt',
    webPreferences: { contextIsolation: true, nodeIntegration: false }
  });
  try {
    await printWindow.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(html));
    await new Promise((resolve) => {
      printWindow.webContents.print(
        { silent: false, printBackground: true },
        () => resolve()
      );
    });
    return true;
  } catch (e) {
    return false;
  } finally {
    if (!printWindow.isDestroyed()) printWindow.close();
  }
});

let pendingToken = null;
let pendingState = null;

function handleDeepLink(url) {
  // retalio://login#access_token=...
  try {
    const hash = url.split('#')[1] || '';
    const params = new URLSearchParams(hash);
    const token = params.get('access_token');
    const state = params.get('state') || '';
    if (!token) return;
    if (mainWindow && !mainWindow.isDestroyed()) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
      mainWindow.webContents.executeJavaScript(
        'window.retalioLoginToken && window.retalioLoginToken(' + JSON.stringify(token) + ',' + JSON.stringify(state) + ')'
      ).catch(() => { pendingToken = token; pendingState = state; });
    } else {
      pendingToken = token; pendingState = state;
    }
  } catch (e) { /* ignore */ }
}

// retalio:// protocol register karo (browser login ke baad token wapas lane ke liye)
if (process.defaultApp) {
  if (process.argv.length >= 2) {
    app.setAsDefaultProtocolClient('retalio', process.execPath, [path.resolve(process.argv[1])]);
  }
} else {
  app.setAsDefaultProtocolClient('retalio');
}

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', (event, argv) => {
    const link = argv.find((a) => a.startsWith('retalio://'));
    if (link) handleDeepLink(link);
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });
  app.on('open-url', (event, url) => { event.preventDefault(); handleDeepLink(url); });

  async function createWindow() {
    let port = FALLBACK_PORT;
    try {
      const started = await startServer();
      port = started.port;
    } catch (e) {
      console.error('Local server start nahi hua:', e && e.message);
    }
    mainWindow = new BrowserWindow({
      width: 1280,
      height: 860,
      minWidth: 900,
      minHeight: 600,
      title: 'Retalio',
      icon: path.join(__dirname, 'logo.png'),
      autoHideMenuBar: true,
      webPreferences: { contextIsolation: true, nodeIntegration: false, preload: path.join(__dirname, 'preload.js') }
    });
    const startUrl = port === 80 ? 'http://localhost/' : 'http://localhost:' + port + '/';
    mainWindow.loadURL(startUrl);
    mainWindow.webContents.on('did-finish-load', () => {
      if (pendingToken) {
        const t = pendingToken; const st = pendingState || ''; pendingToken = null; pendingState = null;
        mainWindow.webContents.executeJavaScript(
          'window.retalioLoginToken && window.retalioLoginToken(' + JSON.stringify(t) + ',' + JSON.stringify(st) + ')'
        ).catch(() => {});
      }
    });

    // Google login popup (accounts.google.com) app ke ANDAR khule, taake token
    // wapas app ko mile. Browser-login wala page aur baqi external links
    // system browser mein khulen.
    mainWindow.webContents.setWindowOpenHandler(({ url }) => {
      if (/^https:\/\/accounts\.google\.com\//.test(url)) {
        return {
          action: 'allow',
          overrideBrowserWindowOptions: {
            width: 520,
            height: 680,
            autoHideMenuBar: true,
            title: 'Sign in with Google',
            webPreferences: { contextIsolation: true, nodeIntegration: false }
          }
        };
      }
      shell.openExternal(url);
      return { action: 'deny' };
    });
  }

  app.whenReady().then(() => {
    createWindow();
    const link = process.argv.find((a) => a.startsWith('retalio://'));
    if (link) handleDeepLink(link);
  });
  app.on('window-all-closed', () => app.quit());
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
}
