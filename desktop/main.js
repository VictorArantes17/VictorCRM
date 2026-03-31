const { app, BrowserWindow, Menu, shell, dialog } = require('electron');
const path = require('path');

// Keep a global reference of the window object
let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    title: 'VictorCRM',
    icon: path.join(__dirname, 'app', 'icons', 'icon.png'),
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      webSecurity: true,
    },
    titleBarStyle: process.platform === 'darwin' ? 'hiddenInset' : 'default',
    backgroundColor: '#1e293b',
  });

  // Load the app
  mainWindow.loadFile(path.join(__dirname, 'app', 'index.html'));

  // Open external links in browser
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

// Application menu
function createMenu() {
  const template = [
    ...(process.platform === 'darwin' ? [{
      label: app.name,
      submenu: [
        { role: 'about', label: 'Sobre VictorCRM' },
        { type: 'separator' },
        { role: 'services' },
        { type: 'separator' },
        { role: 'hide' },
        { role: 'hideOthers' },
        { role: 'unhide' },
        { type: 'separator' },
        { role: 'quit', label: 'Sair / Quit' }
      ]
    }] : []),
    {
      label: 'File / Ficheiro',
      submenu: [
        process.platform === 'darwin' ? { role: 'close' } : { role: 'quit', label: 'Sair / Quit' }
      ]
    },
    {
      label: 'Edit / Editar',
      submenu: [
        { role: 'undo', label: 'Desfazer / Undo' },
        { role: 'redo', label: 'Refazer / Redo' },
        { type: 'separator' },
        { role: 'cut', label: 'Cortar / Cut' },
        { role: 'copy', label: 'Copiar / Copy' },
        { role: 'paste', label: 'Colar / Paste' },
        { role: 'selectAll', label: 'Selecionar Tudo / Select All' }
      ]
    },
    {
      label: 'View / Vista',
      submenu: [
        { role: 'reload', label: 'Recarregar / Reload' },
        { role: 'toggleDevTools', label: 'Ferramentas Dev' },
        { type: 'separator' },
        { role: 'resetZoom', label: 'Zoom Normal' },
        { role: 'zoomIn', label: 'Ampliar' },
        { role: 'zoomOut', label: 'Reduzir' },
        { type: 'separator' },
        { role: 'togglefullscreen', label: 'Ecrã Inteiro / Fullscreen' }
      ]
    },
    {
      label: 'Window / Janela',
      submenu: [
        { role: 'minimize', label: 'Minimizar' },
        { role: 'zoom' },
        ...(process.platform === 'darwin' ? [
          { type: 'separator' },
          { role: 'front' },
        ] : [{ role: 'close' }])
      ]
    },
    {
      label: 'Help / Ajuda',
      submenu: [
        {
          label: 'Sobre / About VictorCRM',
          click: () => {
            dialog.showMessageBox(mainWindow, {
              type: 'info',
              title: 'VictorCRM',
              message: 'VictorCRM v1.0.0',
              detail: 'CRM completo e gratuito — competidor do Salesforce e Pipedrive.\nTodos os dados são armazenados localmente no seu dispositivo.\n\nFull-featured free CRM — Salesforce & Pipedrive competitor.\nAll data is stored locally on your device.\n\n© 2024 VictorCRM. Free & Open.',
              buttons: ['OK']
            });
          }
        }
      ]
    }
  ];

  const menu = Menu.buildFromTemplate(template);
  Menu.setApplicationMenu(menu);
}

app.whenReady().then(() => {
  createMenu();
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
