export type Theme = 'light' | 'dark';
export const THEME_KEY = 'vs3d-theme';

/**
 * Se ejecuta antes del primer pintado: aplica el tema guardado o, si no hay, el del sistema.
 * Sin JS la web se queda en oscuro (el diseño original).
 */
export const themeScript = `(function(){try{var s=localStorage.getItem('${THEME_KEY}');var t=s==='light'||s==='dark'?s:(window.matchMedia('(prefers-color-scheme: light)').matches?'light':'dark');document.documentElement.dataset.theme=t}catch(e){document.documentElement.dataset.theme='dark'}})();`;
