// App de escritorio de Murallo.
// - Abre la web de Murallo en su propia ventana, de forma segura.
// - Vigilante automático: revisa en el propio PC lo que copias (mensajes, correos, enlaces) y avisa si parece una estafa.
// - Se queda junto al reloj (bandeja) y puede arrancar sola al encender el ordenador.
// Nada de lo que copias sale del PC ni se guarda: solo se guarda el tipo de alerta y su puntuación.
const { app, BrowserWindow, shell, Tray, Menu, Notification, clipboard, dialog, nativeImage } = require('electron');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { analyze } = require('./scam.js');

const START = 'https://murallo.netlify.app/escudo/app';
const ORIGIN = new URL(START).origin;
const POLL_MS = 1500;
const MIN_LEN = 12;
const MAX_ALERTS = 50;

if (!app.requestSingleInstanceLock()) app.quit();
app.setAppUserModelId('es.murallo.app');

/* ---------- Ajustes y alertas (archivo local en la carpeta de datos de la app) ---------- */
const storeFile = () => path.join(app.getPath('userData'), 'murallo.json');
const defaults = { consentAt: 0, guardOn: true, autostart: true, checked: 0, alerts: [] };
let store = { ...defaults };
function load() {
  try {
    store = { ...defaults, ...JSON.parse(fs.readFileSync(storeFile(), 'utf8')) };
  } catch {
    store = { ...defaults };
  }
}
function save() {
  try {
    fs.mkdirSync(path.dirname(storeFile()), { recursive: true });
    fs.writeFileSync(storeFile(), JSON.stringify(store));
  } catch {
    /* sin disco no pasa nada: el vigilante sigue funcionando */
  }
}

/* ---------- Ventana ---------- */
let win = null;
let tray = null;
let quitting = false;

function createWindow(show = true) {
  win = new BrowserWindow({
    width: 1200,
    height: 820,
    minWidth: 380,
    show,
    backgroundColor: '#141517',
    title: 'Murallo',
    icon: path.join(__dirname, 'icon.png'),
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
  // Cerrar la ventana no apaga el vigilante: se queda en la bandeja.
  win.on('close', (e) => {
    if (!quitting && store.consentAt) {
      e.preventDefault();
      win.hide();
    }
  });
  win.loadURL(START);
}

function showWindow() {
  if (!win || win.isDestroyed()) createWindow();
  win.show();
  win.focus();
}

/* ---------- Vigilante del portapapeles ---------- */
let lastHash = '';
let timer = null;

function hash(s) {
  return crypto.createHash('sha256').update(s).digest('hex');
}

function tick() {
  let text = '';
  try {
    text = clipboard.readText().trim();
  } catch {
    return;
  }
  if (!text) return;
  const h = hash(text);
  if (h === lastHash) return;
  lastHash = h;
  if (text.length < MIN_LEN) return;

  const v = analyze(text);
  store.checked += 1;
  if (v.level !== 'seguro') {
    const alert = { at: Date.now(), score: v.score, level: v.level, kind: v.kind || v.title, reasons: v.signals.slice(0, 3).map((s) => s.label), advice: v.advice.slice(0, 3) };
    store.alerts = [alert, ...store.alerts].slice(0, MAX_ALERTS);
    notify(alert);
  }
  save();
  refreshTray();
}

function startGuard() {
  stopGuard();
  // No avisar de lo que ya estaba copiado antes de encender el vigilante.
  try {
    lastHash = hash(clipboard.readText().trim());
  } catch {
    lastHash = '';
  }
  timer = setInterval(tick, POLL_MS);
}

function stopGuard() {
  if (timer) clearInterval(timer);
  timer = null;
}

function applyGuard() {
  if (store.consentAt && store.guardOn) startGuard();
  else stopGuard();
  refreshTray();
}

function notify(a) {
  if (!Notification.isSupported()) return;
  const danger = a.level === 'peligro';
  const n = new Notification({
    title: danger ? 'Murallo: posible estafa' : 'Murallo: mensaje sospechoso',
    body: `${a.kind}\n${a.reasons.slice(0, 2).join(' · ')}\nNo pulses el enlace ni respondas.`,
    icon: path.join(__dirname, 'icon.png'),
    urgency: danger ? 'critical' : 'normal',
  });
  n.on('click', () => showAlert(a));
  n.show();
}

function showAlert(a) {
  const fecha = new Date(a.at).toLocaleString('es-ES');
  dialog.showMessageBox({
    type: a.level === 'peligro' ? 'warning' : 'info',
    title: 'Murallo',
    message: `${a.kind} · riesgo ${a.score}/100`,
    detail: `${fecha}\n\nPor qué:\n• ${a.reasons.join('\n• ')}\n\nQué hacer:\n• ${(a.advice || ['No pulses enlaces ni respondas.']).join('\n• ')}`,
    buttons: ['Entendido', 'Abrir Murallo'],
  }).then(({ response }) => response === 1 && showWindow());
}

/* ---------- Arranque con el ordenador ---------- */
function applyAutostart() {
  if (process.platform === 'linux') return; // Electron solo lo gestiona en Windows y Mac.
  app.setLoginItemSettings({ openAtLogin: !!(store.consentAt && store.autostart), args: ['--oculto'] });
}

/* ---------- Icono junto al reloj ---------- */
function trayIcon() {
  const active = store.consentAt && store.guardOn;
  const recent = store.alerts[0] && Date.now() - store.alerts[0].at < 24 * 3600 * 1000;
  const file = !active ? 'tray-pausa.png' : recent ? 'tray-alerta.png' : 'tray.png';
  return nativeImage.createFromPath(path.join(__dirname, file));
}

function refreshTray() {
  if (!tray) return;
  const active = store.consentAt && store.guardOn;
  tray.setImage(trayIcon());
  tray.setToolTip(active ? `Murallo vigila · ${store.checked} textos revisados` : 'Murallo · vigilante en pausa');
  const recent = store.alerts.slice(0, 8).map((a) => ({
    label: `${new Date(a.at).toLocaleDateString('es-ES')} · ${a.kind} (${a.score})`,
    click: () => showAlert(a),
  }));
  tray.setContextMenu(
    Menu.buildFromTemplate([
      { label: active ? 'Vigilante activo' : 'Vigilante en pausa', enabled: false },
      { label: `${store.checked} textos revisados`, enabled: false },
      { type: 'separator' },
      { label: 'Abrir Murallo', click: showWindow },
      { label: 'Últimas alertas', submenu: recent.length ? recent : [{ label: 'Ninguna por ahora', enabled: false }] },
      { type: 'separator' },
      {
        label: 'Vigilar lo que copio',
        type: 'checkbox',
        checked: !!store.guardOn,
        enabled: !!store.consentAt,
        click: (i) => {
          store.guardOn = i.checked;
          save();
          applyGuard();
        },
      },
      {
        label: 'Arrancar al encender el ordenador',
        type: 'checkbox',
        checked: !!store.autostart,
        enabled: !!store.consentAt && process.platform !== 'linux',
        click: (i) => {
          store.autostart = i.checked;
          save();
          applyAutostart();
        },
      },
      ...(store.consentAt ? [] : [{ label: 'Activar el vigilante…', click: askConsent }]),
      { type: 'separator' },
      { label: 'Retirar consentimiento y borrar mis datos', click: wipe },
      {
        label: 'Salir',
        click: () => {
          quitting = true;
          app.quit();
        },
      },
    ]),
  );
}

/* ---------- Consentimiento ---------- */
async function askConsent() {
  const { response } = await dialog.showMessageBox({
    type: 'question',
    title: 'Murallo',
    message: '¿Quieres que Murallo te avise solo de las estafas?',
    detail:
      'Murallo revisará en este ordenador cada texto que copies (un SMS, un correo, un enlace) y te avisará si parece una estafa.\n\n' +
      '• Todo se analiza aquí: nada de lo que copias sale del ordenador ni se guarda.\n' +
      '• Solo guardamos el tipo de alerta y su puntuación, para tu historial.\n' +
      '• Murallo se quedará junto al reloj y arrancará al encender el ordenador.\n' +
      '• Puedes pausarlo o borrarlo todo desde el icono cuando quieras.',
    buttons: ['Activar el vigilante', 'Ahora no'],
    defaultId: 0,
    cancelId: 1,
  });
  if (response === 0) {
    store.consentAt = Date.now();
    store.guardOn = true;
    save();
    applyAutostart();
    applyGuard();
  }
}

async function wipe() {
  const { response } = await dialog.showMessageBox({
    type: 'warning',
    title: 'Murallo',
    message: '¿Borrar tus datos y apagar el vigilante?',
    detail: 'Se borrará el historial de alertas y Murallo dejará de revisar lo que copias y de arrancar solo.',
    buttons: ['Borrar', 'Cancelar'],
    defaultId: 1,
    cancelId: 1,
  });
  if (response !== 0) return;
  store = { ...defaults, consentAt: 0 };
  try {
    fs.rmSync(storeFile(), { force: true });
  } catch {
    /* ya no existe */
  }
  stopGuard();
  applyAutostart();
  refreshTray();
}

/* ---------- Ciclo de vida ---------- */
app.on('second-instance', showWindow);
app.whenReady().then(async () => {
  load();
  const hidden = process.argv.includes('--oculto');
  tray = new Tray(trayIcon());
  tray.on('click', showWindow);
  createWindow(!hidden);
  refreshTray();
  if (!store.consentAt && !hidden) await askConsent();
  applyAutostart();
  applyGuard();
});
app.on('before-quit', () => {
  quitting = true;
});
// Con el vigilante activo la app sigue viva en la bandeja aunque no haya ventanas.
app.on('window-all-closed', () => {
  if (!store.consentAt) app.quit();
});
