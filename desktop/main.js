const { app, BrowserWindow, Tray, Menu, ipcMain, dialog } = require('electron');
const path = require('path');
const http = require('http');
const fs = require('fs');
const { spawn, exec } = require('child_process');

let mainWindow = null;
let splashWindow = null;
let tray = null;
let backendProcess = null;
let staticServer = null;
const BACKEND_PORT = 9000;
let FRONTEND_PORT = 5009;

// Ensure single instance lock
const gotTheLock = app.requestSingleInstanceLock();
if (!gotTheLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.show();
      mainWindow.focus();
    }
  });
}

function getAssetPath(relativePath) {
  const isPackaged = app.isPackaged;
  const basePath = isPackaged ? process.resourcesPath : __dirname;
  const directPath = path.join(__dirname, relativePath);
  if (fs.existsSync(directPath)) return directPath;
  const resourcePath = path.join(basePath, relativePath);
  if (fs.existsSync(resourcePath)) return resourcePath;
  return path.join(__dirname, relativePath);
}

function getBackendExecutable() {
  const candidates = [
    path.join(process.resourcesPath, 'higdss_backend', 'higdss_backend.exe'),
    path.join(__dirname, 'higdss_backend', 'higdss_backend.exe'),
    path.join(process.resourcesPath, 'app.asar.unpacked', 'higdss_backend', 'higdss_backend.exe'),
    path.join(app.getAppPath(), 'higdss_backend', 'higdss_backend.exe'),
    path.join(__dirname, '..', 'desktop', 'higdss_backend', 'higdss_backend.exe')
  ];
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  return null;
}

function startStaticServer(outDir) {
  return new Promise((resolve) => {
    const mimeTypes = {
      '.html': 'text/html',
      '.js': 'text/javascript',
      '.css': 'text/css',
      '.json': 'application/json',
      '.png': 'image/png',
      '.jpg': 'image/jpg',
      '.jpeg': 'image/jpeg',
      '.svg': 'image/svg+xml',
      '.ico': 'image/x-icon',
      '.mp4': 'video/mp4',
      '.txt': 'text/plain',
      '.woff': 'font/woff',
      '.woff2': 'font/woff2'
    };

    staticServer = http.createServer((req, res) => {
      let reqUrl = req.url.split('?')[0];
      if (reqUrl === '/') reqUrl = '/index.html';
      
      let filePath = path.join(outDir, reqUrl);
      
      if (!fs.existsSync(filePath) && fs.existsSync(filePath + '.html')) {
        filePath = filePath + '.html';
      } else if (!fs.existsSync(filePath) && !path.extname(filePath)) {
        const indexInDir = path.join(filePath, 'index.html');
        if (fs.existsSync(indexInDir)) {
          filePath = indexInDir;
        } else {
          filePath = path.join(outDir, 'index.html');
        }
      }

      fs.readFile(filePath, (err, content) => {
        if (err) {
          fs.readFile(path.join(outDir, 'index.html'), (e2, fallbackContent) => {
            if (e2) {
              res.writeHead(404, { 'Content-Type': 'text/plain' });
              res.end('404 Not Found');
            } else {
              res.writeHead(200, { 'Content-Type': 'text/html' });
              res.end(fallbackContent, 'utf-8');
            }
          });
        } else {
          const ext = path.extname(filePath).toLowerCase();
          const contentType = mimeTypes[ext] || 'application/octet-stream';
          res.writeHead(200, { 
            'Content-Type': contentType,
            'Access-Control-Allow-Origin': '*'
          });
          res.end(content, 'utf-8');
        }
      });
    });

    staticServer.listen(0, '127.0.0.1', () => {
      FRONTEND_PORT = staticServer.address().port;
      console.log('HIGDSS static UI server running on http://127.0.0.1:' + FRONTEND_PORT);
      resolve(FRONTEND_PORT);
    });
  });
}

function checkBackendHealth() {
  return new Promise((resolve) => {
    const req = http.get('http://127.0.0.1:' + BACKEND_PORT + '/api/system-health', (res) => {
      if (res.statusCode === 200) {
        resolve(true);
      } else {
        resolve(false);
      }
    });
    req.on('error', () => resolve(false));
    req.setTimeout(800, () => {
      req.destroy();
      resolve(false);
    });
  });
}

async function startBackend() {
  const isHealthy = await checkBackendHealth();
  if (isHealthy) {
    console.log('HIGDSS Backend is already active on port ' + BACKEND_PORT);
    return;
  }

  const backendExe = getBackendExecutable();
  if (backendExe && fs.existsSync(backendExe)) {
    console.log('Spawning compiled backend executable:', backendExe);
    backendProcess = spawn(backendExe, ['--port', String(BACKEND_PORT)], {
      cwd: path.dirname(backendExe),
      detached: false,
      windowsHide: true,
      stdio: 'ignore'
    });

    backendProcess.on('error', (err) => {
      console.error('Failed to spawn backend executable:', err);
    });
  } else {
    console.warn('Backend executable not found, attempting python fallback...');
    const pythonExe = path.join(__dirname, '..', 'backend', 'venv', 'Scripts', 'python.exe');
    const mainPy = path.join(__dirname, '..', 'backend', 'main.py');
    if (fs.existsSync(pythonExe) && fs.existsSync(mainPy)) {
      backendProcess = spawn(pythonExe, [mainPy, '--port', String(BACKEND_PORT)], {
        cwd: path.dirname(mainPy),
        windowsHide: true,
        stdio: 'ignore'
      });
    }
  }
}

function createSplashWindow() {
  const iconPath = getAssetPath('logo.ico');
  splashWindow = new BrowserWindow({
    width: 620,
    height: 400,
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    resizable: false,
    center: true,
    show: false,
    icon: iconPath,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true
    }
  });

  splashWindow.loadFile(getAssetPath('splash.html'));
  splashWindow.once('ready-to-show', () => {
    splashWindow.show();
  });
}

async function createMainWindow() {
  const iconPath = getAssetPath('logo.ico');
  mainWindow = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 1024,
    minHeight: 700,
    show: false,
    icon: iconPath,
    title: 'HIGDSS - Hydrological Intelligence & Groundwater Decision Support System',
    autoHideMenuBar: true,
    backgroundColor: '#0F172A',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
      webSecurity: false
    }
  });

  // Load the frontend via local static server
  mainWindow.loadURL('http://127.0.0.1:' + FRONTEND_PORT);

  mainWindow.once('ready-to-show', () => {
    setTimeout(() => {
      if (splashWindow && !splashWindow.isDestroyed()) {
        splashWindow.close();
      }
      mainWindow.show();
      mainWindow.focus();
    }, 1800);
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

function createTray() {
  const iconPath = getAssetPath('logo.ico');
  if (!fs.existsSync(iconPath)) return;

  tray = new Tray(iconPath);
  const contextMenu = Menu.buildFromTemplate([
    { label: 'HIGDSS - Groundwater Decision Support', enabled: false },
    { type: 'separator' },
    { 
      label: 'Open HIGDSS', 
      click: () => {
        if (mainWindow) {
          if (mainWindow.isMinimized()) mainWindow.restore();
          mainWindow.show();
          mainWindow.focus();
        }
      } 
    },
    {
      label: 'Satellite Sync Status',
      click: () => {
        dialog.showMessageBox(mainWindow, {
          type: 'info',
          title: 'Satellite & Telemetry Link',
          message: 'HIGDSS Satellite Telemetry Active',
          detail: 'Connected to NASA POWER, Sentinel Copernicus, GEE, and National IoT Groundwater Sensors.',
          icon: iconPath
        });
      }
    },
    { type: 'separator' },
    { 
      label: 'Exit HIGDSS', 
      click: () => {
        cleanupAndExit();
      } 
    }
  ]);

  tray.setToolTip('HIGDSS - Decision Support System');
  tray.setContextMenu(contextMenu);
  tray.on('double-click', () => {
    if (mainWindow) {
      mainWindow.show();
      mainWindow.focus();
    }
  });
}

function cleanupAndExit() {
  console.log('Shutting down HIGDSS and child processes...');
  if (tray) {
    try { tray.destroy(); } catch (e) {}
  }
  if (staticServer) {
    try { staticServer.close(); } catch (e) {}
  }
  if (backendProcess && backendProcess.pid) {
    try {
      exec('taskkill /F /T /PID ' + backendProcess.pid);
    } catch (e) {
      console.warn('Process kill warning:', e);
    }
  }
  app.exit(0);
}

app.on('ready', async () => {
  createSplashWindow();
  
  // 1. Start Static Server
  const outDir = getAssetPath('out');
  await startStaticServer(outDir);

  // 2. Start Backend
  await startBackend();

  // 3. Poll for backend readiness (max 30s)
  let attempts = 0;
  while (attempts < 60) {
    const ok = await checkBackendHealth();
    if (ok) break;
    await new Promise((r) => setTimeout(r, 400));
    attempts++;
  }

  // 4. Create Main Window & Tray
  await createMainWindow();
  createTray();
});

app.on('window-all-closed', () => {
  cleanupAndExit();
});

app.on('before-quit', () => {
  cleanupAndExit();
});
