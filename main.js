const { app, BrowserWindow, ipcMain, dialog, shell } = require('electron');
const path = require('path');
const fs = require('fs');
const https = require('https');
const { exec } = require('child_process');

let mainWindow;
let splashWindow;
const configPath = path.join(app.getPath('userData'), 'fivelaunch_config.json');

function checkGitHubUpdate(repo = 'Zyrexiw/FiveLaunch') {
  return new Promise((resolve) => {
    const req = https.get(
      `https://api.github.com/repos/${repo}/releases/latest`,
      { headers: { 'User-Agent': 'FiveLaunch-App' } },
      (res) => {
        let body = '';
        res.on('data', (chunk) => { body += chunk; });
        res.on('end', () => {
          try {
            if (res.statusCode === 200) {
              const release = JSON.parse(body);
              const latestVersion = (release.tag_name || release.name || '').replace(/^v/, '');
              const currentVersion = app.getVersion();
              if (latestVersion && latestVersion !== currentVersion) {
                resolve({
                  hasUpdate: true,
                  latestVersion,
                  currentVersion,
                  releaseUrl: release.html_url,
                  notes: release.body
                });
                return;
              }
            }
            resolve({ hasUpdate: false });
          } catch (e) {
            resolve({ hasUpdate: false });
          }
        });
      }
    );
    req.on('error', () => resolve({ hasUpdate: false }));
    req.setTimeout(5000, () => { req.destroy(); resolve({ hasUpdate: false }); });
  });
}

function createSplashWindow() {
  splashWindow = new BrowserWindow({
    width: 420,
    height: 480,
    frame: false,
    transparent: false,
    resizable: false,
    alwaysOnTop: true,
    center: true,
    backgroundColor: '#090a0f',
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    }
  });

  splashWindow.loadFile(path.join(__dirname, 'renderer', 'splash.html'));
  splashWindow.setMenu(null);
}

function createMainWindow() {
  mainWindow = new BrowserWindow({
    width: 1050,
    height: 700,
    frame: false,
    transparent: false,
    resizable: true,
    show: false,
    minWidth: 950,
    minHeight: 650,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    },
    backgroundColor: '#0a0a0c'
  });

  mainWindow.loadFile(path.join(__dirname, 'renderer', 'index.html'));
  mainWindow.setMenu(null);
}

async function runStartupSequence() {
  createSplashWindow();
  createMainWindow();

  const sendSplash = (text, progress) => {
    if (splashWindow && !splashWindow.isDestroyed()) {
      splashWindow.webContents.send('splash-update', { text, progress });
    }
  };

  await new Promise(r => setTimeout(r, 400));
  sendSplash('Initialisation des composants...', 25);

  await new Promise(r => setTimeout(r, 600));
  sendSplash('Vérification des mises à jour...', 55);

  let updateInfo = { hasUpdate: false };
  try {
    updateInfo = await checkGitHubUpdate('Zyrexiw/FiveLaunch');
  } catch (e) {}

  await new Promise(r => setTimeout(r, 500));
  sendSplash('Chargement des serveurs...', 85);

  await new Promise(r => setTimeout(r, 500));
  sendSplash('Prêt !', 100);

  await new Promise(r => setTimeout(r, 300));

  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.show();
    if (updateInfo.hasUpdate) {
      mainWindow.webContents.send('update-available', updateInfo);
    }
  }

  if (splashWindow && !splashWindow.isDestroyed()) {
    splashWindow.close();
  }
}

app.whenReady().then(() => {
  runStartupSequence();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createMainWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

ipcMain.on('open-external', (event, url) => {
  if (url) shell.openExternal(url);
});

ipcMain.handle('check-updates', async (event, repo) => {
  return await checkGitHubUpdate(repo || 'Zyrexiw/FiveLaunch');
});

ipcMain.on('window-control', (event, action) => {
  if (!mainWindow) return;
  if (action === 'minimize') {
    mainWindow.minimize();
  } else if (action === 'maximize') {
    if (mainWindow.isMaximized()) {
      mainWindow.unmaximize();
    } else {
      mainWindow.maximize();
    }
  } else if (action === 'close') {
    mainWindow.close();
  }
});

ipcMain.handle('detect-fivem-path', () => {
  try {
    const localAppData = process.env.LOCALAPPDATA;
    if (!localAppData) return null;
    
    const defaultPath = path.join(localAppData, 'FiveM', 'FiveM.exe');
    if (fs.existsSync(defaultPath)) {
      return defaultPath;
    }
  } catch (error) {
    console.error('Error auto-detecting FiveM path:', error);
  }
  return null;
});

ipcMain.handle('select-fivem-path', async () => {
  if (!mainWindow) return null;
  const result = await dialog.showOpenDialog(mainWindow, {
    title: 'Select FiveM.exe / Choisir FiveM.exe',
    properties: ['openFile'],
    filters: [
      { name: 'FiveM Executable', extensions: ['exe'] }
    ]
  });

  if (!result.canceled && result.filePaths.length > 0) {
    return result.filePaths[0];
  }
  return null;
});

ipcMain.handle('load-config', () => {
  try {
    if (fs.existsSync(configPath)) {
      const rawData = fs.readFileSync(configPath, 'utf8');
      return JSON.parse(rawData);
    }
  } catch (error) {
    console.error('Error loading config:', error);
  }
  
  return {
    language: 'fr',
    fivemPath: '',
    defaultGamebuild: 'default',
    servers: []
  };
});

ipcMain.handle('save-config', (event, config) => {
  try {
    fs.writeFileSync(configPath, JSON.stringify(config, null, 2), 'utf8');
    return { success: true };
  } catch (error) {
    console.error('Error saving config:', error);
    return { success: false, error: error.message };
  }
});

ipcMain.handle('clear-fivem-cache', async (event, fivemPath) => {
  if (!fivemPath || !fs.existsSync(fivemPath)) {
    return { success: false, error: 'invalid_path' };
  }

  const isRunning = await new Promise((resolve) => {
    exec('tasklist', (err, stdout) => {
      if (err) {
        resolve(false);
        return;
      }
      resolve(stdout.toLowerCase().includes('fivem.exe'));
    });
  });

  if (isRunning) {
    return { success: false, error: 'game_running' };
  }

  try {
    const fivemDir = path.dirname(fivemPath);
    const dataDir = path.join(fivemDir, 'FiveM.app', 'data');
    
    if (!fs.existsSync(dataDir)) {
      return { success: false, error: 'data_dir_not_found' };
    }

    const foldersToDelete = ['cache', 'server-cache', 'server-cache-priv'];
    let deletedCount = 0;
    let missingCount = 0;

    for (const folder of foldersToDelete) {
      const folderPath = path.join(dataDir, folder);
      if (fs.existsSync(folderPath)) {
        fs.rmSync(folderPath, { recursive: true, force: true });
        deletedCount++;
      } else {
        missingCount++;
      }
    }

    if (deletedCount === 0 && missingCount === foldersToDelete.length) {
      return { success: true, message: 'already_clean' };
    }

    return { success: true };
  } catch (error) {
    console.error('Error clearing cache:', error);
    if (error.code === 'EBUSY' || error.code === 'EPERM') {
      return { success: false, error: 'game_running' };
    }
    return { success: false, error: error.message };
  }
});

function resolveCfxCode(code) {
  return new Promise((resolve, reject) => {
    const req = https.get(
      `https://servers-frontend.fivem.net/api/servers/single/${code}`,
      { headers: { Accept: 'application/json', 'User-Agent': 'FiveLaunch/1.0' } },
      (res) => {
        let body = '';
        res.on('data', (chunk) => { body += chunk; });
        res.on('end', () => {
          try {
            const data = JSON.parse(body);
            const endpoints = data?.Data?.connectEndPoints;
            const fallback = data?.Data?.EndPoint;
            const endpoint = (endpoints && endpoints.length > 0) ? endpoints[0] : fallback;
            if (endpoint) {
              resolve(endpoint);
            } else {
              reject(new Error('no_endpoint'));
            }
          } catch (e) {
            reject(e);
          }
        });
      }
    );
    req.on('error', reject);
    req.setTimeout(8000, () => { req.destroy(); reject(new Error('timeout')); });
  });
}

ipcMain.handle('launch-game', async (event, { fivemPath, serverAddress, gamebuild }) => {
  try {
    if (!serverAddress) {
      if (fivemPath && fs.existsSync(fivemPath)) {
        exec(`explorer.exe "${fivemPath}"`);
      } else {
        exec('explorer.exe "fivem://"');
      }
      return { success: true };
    }

    let address = serverAddress.trim();

    if (address.toLowerCase().startsWith('fivem://connect/')) {
      address = address.substring('fivem://connect/'.length);
    }
    if (address.toLowerCase().startsWith('https://')) {
      address = address.substring('https://'.length);
    }
    if (address.toLowerCase().startsWith('http://')) {
      address = address.substring('http://'.length);
    }

    let cleanAddress = address;
    if (cleanAddress.toLowerCase().startsWith('cfx.re/join/')) {
      cleanAddress = cleanAddress.substring('cfx.re/join/'.length);
    } else if (cleanAddress.toLowerCase().startsWith('cfx.re/')) {
      cleanAddress = cleanAddress.substring('cfx.re/'.length);
    }

    const uri = `fivem://connect/${cleanAddress}`;
    exec(`explorer.exe "${uri}"`);

    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('detect-gtav-path', async () => {
  const queryReg = (cmd, value) => {
    return new Promise((resolve) => {
      exec(cmd, (err, stdout) => {
        if (err) {
          resolve(null);
          return;
        }
        const lines = stdout.split('\n');
        for (const line of lines) {
          if (line.includes(value)) {
            const parts = line.split(value);
            if (parts.length > 1) {
              resolve(parts[1].trim());
              return;
            }
          }
        }
        resolve(null);
      });
    });
  };

  const regPaths = [
    { cmd: 'reg query "HKLM\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\Steam App 271590" /v InstallLocation', val: 'InstallLocation' },
    { cmd: 'reg query "HKLM\\SOFTWARE\\Rockstar Games\\Grand Theft Auto V" /v InstallFolder', val: 'InstallFolder' },
    { cmd: 'reg query "HKLM\\SOFTWARE\\WOW6432Node\\Rockstar Games\\Grand Theft Auto V" /v InstallFolder', val: 'InstallFolder' }
  ];

  for (const item of regPaths) {
    const regPath = await queryReg(item.cmd, item.val);
    if (regPath) {
      const exePath = path.join(regPath, 'GTA5.exe');
      if (fs.existsSync(exePath)) {
        return regPath;
      }
    }
  }

  const commonDirs = [
    path.join('C:', 'Program Files (x86)', 'Steam', 'steamapps', 'common', 'Grand Theft Auto V'),
    path.join('D:', 'SteamLibrary', 'steamapps', 'common', 'Grand Theft Auto V'),
    path.join('E:', 'SteamLibrary', 'steamapps', 'common', 'Grand Theft Auto V'),
    path.join('C:', 'Program Files', 'Epic Games', 'GTAV'),
    path.join('D:', 'Epic Games', 'GTAV'),
    path.join('E:', 'Epic Games', 'GTAV'),
    path.join('C:', 'Program Files', 'Rockstar Games', 'Grand Theft Auto V')
  ];

  for (const dir of commonDirs) {
    if (fs.existsSync(path.join(dir, 'GTA5.exe'))) {
      return dir;
    }
  }

  return null;
});

ipcMain.handle('select-gtav-path', async () => {
  if (!mainWindow) return null;
  const result = await dialog.showOpenDialog(mainWindow, {
    title: 'Select GTA5.exe Directory / Choisir le dossier de GTA5.exe',
    properties: ['openDirectory']
  });

  if (!result.canceled && result.filePaths.length > 0) {
    const selectedDir = result.filePaths[0];
    if (fs.existsSync(path.join(selectedDir, 'GTA5.exe'))) {
      return selectedDir;
    }
    return { error: 'invalid_directory' };
  }
  return null;
});

ipcMain.handle('clean-gtav', async (event, gtavPath) => {
  if (!gtavPath || !fs.existsSync(gtavPath) || !fs.existsSync(path.join(gtavPath, 'GTA5.exe'))) {
    return { success: false, error: 'invalid_path' };
  }

  const isRunning = await new Promise((resolve) => {
    exec('tasklist', (err, stdout) => {
      if (err) {
        resolve(false);
        return;
      }
      resolve(stdout.toLowerCase().includes('gta5.exe'));
    });
  });

  if (isRunning) {
    return { success: false, error: 'game_running' };
  }

  try {
    const modItems = [
      'mods', 'scripts', 'enbseries', 'reshade-shaders',
      'ScriptHookV.dll', 'ScriptHookVDotNet.dll', 'ScriptHookVDotNet2.dll', 'ScriptHookVDotNet3.dll',
      'ScriptHookVDotNet.ini', 'ScriptHookVDotNet.log', 'ScriptHookV.log',
      'd3d11.dll', 'dxgi.dll', 'd3dcompiler_47.dll', 'dinput8.dll', 'dsound.dll',
      'OpenIV.asi', 'OpenV.asi', 'modpath.asi', 'TrainerV.asi', 'NativeTrainer.asi',
      'enbseries.ini', 'enblocal.ini', 'enbpalette.bmp', 'enbmenu.txt',
      'ReShade.ini', 'ReShade.log', 'ReShade.txt', 'ReShadePreset.ini',
      'trainer.ini', 'NativeTrainer.log', 'Ent-Trainer.asi', 'Ent-Trainer.ini'
    ];

    let deletedCount = 0;
    const deletedList = [];

    for (const item of modItems) {
      const itemPath = path.join(gtavPath, item);
      if (fs.existsSync(itemPath)) {
        const stat = fs.statSync(itemPath);
        if (stat.isDirectory()) {
          fs.rmSync(itemPath, { recursive: true, force: true });
        } else {
          fs.unlinkSync(itemPath);
        }
        deletedCount++;
        deletedList.push(item);
      }
    }

    return { success: true, count: deletedCount, deletedItems: deletedList };
  } catch (error) {
    console.error('Error cleaning GTA V:', error);
    if (error.code === 'EBUSY' || error.code === 'EPERM') {
      return { success: false, error: 'game_running' };
    }
    return { success: false, error: error.message };
  }
});
