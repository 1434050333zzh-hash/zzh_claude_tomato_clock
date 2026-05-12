const { app, BrowserWindow, Tray, Menu, Notification, ipcMain, nativeImage } = require('electron');
const path = require('path');

let mainWindow = null;
let tray = null;

// 创建应用图标 (简单的番茄形状)
function createTrayIcon() {
  // 创建一个 16x16 的图标
  const size = 16;
  const canvas = `
    <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg">
      <circle cx="8" cy="8" r="7" fill="#ff6b6b"/>
      <circle cx="8" cy="8" r="5" fill="#ee5a5a"/>
      <path d="M8 3 L8 1" stroke="#4a9c4a" stroke-width="1.5"/>
      <ellipse cx="9.5" cy="2.5" rx="1.5" ry="1" fill="#4a9c4a" transform="rotate(-30 9.5 2.5)"/>
    </svg>
  `;

  // 使用 base64 编码的图片作为托盘图标
  const iconBase64 = 'data:image/svg+xml;base64,' + Buffer.from(canvas).toString('base64');
  return nativeImage.createFromDataURL(iconBase64);
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 400,
    height: 500,
    resizable: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js')
    },
    icon: createTrayIcon()
  });

  mainWindow.loadFile('index.html');

  // 最小化到托盘
  mainWindow.on('minimize', function(event) {
    event.preventDefault();
    mainWindow.hide();
  });

  mainWindow.on('close', function(event) {
    if (!app.isQuitting) {
      event.preventDefault();
      mainWindow.hide();
    }
  });
}

function createTray() {
  const icon = createTrayIcon();
  tray = new Tray(icon);

  const contextMenu = Menu.buildFromTemplate([
    {
      label: '显示窗口',
      click: function() {
        mainWindow.show();
      }
    },
    {
      label: '退出',
      click: function() {
        app.isQuitting = true;
        app.quit();
      }
    }
  ]);

  tray.setToolTip('番茄钟');
  tray.setContextMenu(contextMenu);

  tray.on('double-click', function() {
    mainWindow.show();
  });
}

// 显示系统通知
function showNotification(title, body) {
  if (Notification.isSupported()) {
    const notification = new Notification({
      title: title,
      body: body,
      icon: createTrayIcon()
    });
    notification.show();
  }
}

app.whenReady().then(() => {
  createWindow();
  createTray();

  // 监听渲染进程的消息
  ipcMain.on('show-notification', (event, { title, body }) => {
    showNotification(title, body);
  });

  app.on('activate', function() {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', function() {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});