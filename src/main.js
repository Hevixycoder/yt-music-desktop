const { app, BrowserWindow, WebContentsView, ipcMain, shell, session } = require('electron');
const path = require('node:path');

const MUSIC_URL = 'https://music.youtube.com';
const PARTITION = 'persist:youtube-music';
const DISCORD_APP_ID = process.env.DISCORD_APP_ID || '';
let mainWindow;
let musicView;
let rpc;
let rpcReady = false;
let lastPresenceKey = '';

function getBounds() {
  if (!mainWindow || !musicView) return;
  const [width, height] = mainWindow.getContentSize();
  musicView.setBounds({ x: 0, y: 58, width, height: Math.max(0, height - 58) });
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 980,
    minHeight: 640,
    frame: false,
    show: false,
    backgroundColor: '#0b0b0e',
    title: 'YouTube Music Desktop',
    icon: path.join(__dirname, '..', 'assets', 'icon.png'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });

  musicView = new WebContentsView({
    webPreferences: {
      partition: PARTITION,
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });

  mainWindow.contentView.addChildView(musicView);
  getBounds();
  mainWindow.on('resize', getBounds);
  mainWindow.on('maximize', getBounds);
  mainWindow.on('unmaximize', getBounds);

  mainWindow.loadFile(path.join(__dirname, 'shell.html'));
  musicView.webContents.loadURL(MUSIC_URL);

  mainWindow.once('ready-to-show', () => mainWindow.show());

  musicView.webContents.setWindowOpenHandler(({ url }) => {
    // Keep YouTube Music and Google sign-in windows inside the app.
    if (url.startsWith('https://') || url.startsWith('http://')) {
      return { action: 'allow' };
    }
    return { action: 'deny' };
  });

  musicView.webContents.on('will-navigate', (_event, url) => {
    if (!url.startsWith('https://')) {
      // Do not allow unexpected non-HTTPS navigation.
      _event.preventDefault();
    }
  });

  musicView.webContents.on('page-title-updated', (_event, title) => {
    mainWindow?.webContents.send('page-title', title);
  });

  musicView.webContents.on('did-finish-load', () => {
    mainWindow?.webContents.send('page-title', musicView.webContents.getTitle());
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
    musicView = null;
  });
}

function setupPermissions() {
  const ses = session.fromPartition(PARTITION);
  ses.setPermissionRequestHandler((_webContents, permission, callback) => {
    // Music playback and standard site notifications.
    callback(['media', 'notifications', 'fullscreen'].includes(permission));
  });
}

function setupDiscordRPC() {
  if (!DISCORD_APP_ID) return;
  try {
    const DiscordRPC = require('discord-rpc');
    DiscordRPC.register(DISCORD_APP_ID);
    rpc = new DiscordRPC.Client({ transport: 'ipc' });
    rpc.on('ready', () => {
      rpcReady = true;
      updatePresence();
    });
    rpc.login({ clientId: DISCORD_APP_ID }).catch(() => {
      rpcReady = false;
    });
  } catch (error) {
    console.warn('Discord RPC could not start:', error.message);
  }
}

async function updatePresence() {
  if (!rpcReady || !rpc || !musicView) return;
  try {
    const metadata = await musicView.webContents.executeJavaScript(`(() => {
      const m = navigator.mediaSession && navigator.mediaSession.metadata;
      const audio = document.querySelector('audio');
      return {
        title: m?.title || document.title || 'YouTube Music',
        artist: m?.artist || '',
        album: m?.album || '',
        playing: !!audio && !audio.paused && !audio.ended
      };
    })()`, true);

    const title = String(metadata.title || 'YouTube Music').slice(0, 120);
    const artist = String(metadata.artist || '').slice(0, 120);
    const key = [title, artist, metadata.playing].join('|');
    if (key === lastPresenceKey) return;
    lastPresenceKey = key;

    if (!metadata.playing) {
      await rpc.clearActivity();
      return;
    }

    await rpc.setActivity({
      details: title,
      state: artist || 'Listening on YouTube Music',
      largeImageKey: 'ytmusic',
      largeImageText: 'YouTube Music',
      instance: false
    });
  } catch {
    // The page may be navigating; skip this update.
  }
}

app.whenReady().then(() => {
  setupPermissions();
  createWindow();
  setupDiscordRPC();
  setInterval(updatePresence, 5000);
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

ipcMain.on('window:minimize', () => mainWindow?.minimize());
ipcMain.on('window:toggle-maximize', () => {
  if (!mainWindow) return;
  if (mainWindow.isMaximized()) mainWindow.unmaximize();
  else mainWindow.maximize();
});
ipcMain.on('window:close', () => mainWindow?.close());
ipcMain.on('music:back', () => {
  if (musicView?.webContents.canGoBack()) musicView.webContents.goBack();
});
ipcMain.on('music:forward', () => {
  if (musicView?.webContents.canGoForward()) musicView.webContents.goForward();
});
ipcMain.on('music:reload', () => musicView?.webContents.reload());
ipcMain.on('music:home', () => musicView?.webContents.loadURL(MUSIC_URL));
ipcMain.on('music:external', () => shell.openExternal(MUSIC_URL));

app.on('before-quit', () => {
  try { rpc?.clearActivity(); rpc?.destroy(); } catch {}
});
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
