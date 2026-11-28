// App de escritorio de Murallo: abre la web en su propia ventana, de forma segura.
const { app, BrowserWindow, shell } = require('electron');

const START = 'https://murallo.netlify.app/escudo/app';
const ORIGIN = new URL(START).origin;

if (!app.requestSingleInstanceLock()) app.quit();

function createWindow() {
  const win = new BrowserWindow({
    width: 1200,
    height: 820,
    minWidth: 380,
    backgroundColor: '#141517',
    title: 'Murallo',
    autoHideMenuBar: true,
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true },
  });
  // Solo se navega dentro de Murallo y del pago de Stripe; el resto se abre en el navegador.
  const allowed = (url) => url.startsWith(ORIGIN) || url.startsWith('https://checkout.stripe.com');
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://')) shell.openExternal(url);
    return { action: 'deny' };
  });
  win.webContents.on('will-navigate', (e, url) => {
    if (!allowed(url)) {
      e.preventDefault();
      if (url.startsWith('https://')) shell.openExternal(url);
    }
  });
  win.loadURL(START);
}

app.on('second-instance', () => BrowserWindow.getAllWindows()[0]?.focus());
app.whenReady().then(createWindow);
app.on('window-all-closed', () => app.quit());
