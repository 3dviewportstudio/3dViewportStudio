// Iconos de línea propios (sin emojis). Heredan el color del texto.
const base = { width: 22, height: 22, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true };

export const IconArrow = () => (
  <svg {...base} width={16} height={16}><path d="M7 17 17 7M9 7h8v8" /></svg>
);
export const IconDevice = () => (
  <svg {...base}><rect x="3" y="4" width="18" height="12" rx="2" /><path d="M8 20h8M12 16v4" /></svg>
);
export const IconKey = () => (
  <svg {...base}><circle cx="8" cy="15" r="4" /><path d="m10.8 12.2 8.7-8.7M16 6l3 3M14 8l2 2" /></svg>
);
export const IconHand = () => (
  <svg {...base}><path d="M12 3v9M8 6v7M16 5v8M4 10v4a8 8 0 0 0 16 0v-1" /></svg>
);
export const IconShield = () => (
  <svg {...base}><path d="M12 3 4 6v6c0 4.5 3.4 8 8 9 4.6-1 8-4.5 8-9V6z" /><path d="m9 12 2 2 4-4" /></svg>
);
export const IconLock = () => (
  <svg {...base}><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>
);
export const IconChat = () => (
  <svg {...base}><path d="M4 5h16v11H9l-5 4z" /></svg>
);
export const IconPhone = () => (
  <svg {...base}><rect x="7" y="2" width="10" height="20" rx="2" /><path d="M11 18h2" /></svg>
);
export const IconWindows = () => (
  <svg {...base}><path d="M3 5.5 10 4.5v7H3zM12 4.2 21 3v8.5h-9zM3 12.5h7v7l-7-1zM12 12.5h9V21l-9-1.2z" /></svg>
);
export const IconApple = () => (
  <svg {...base}><path d="M15.5 3.5c-1 .3-2 1.2-2.3 2.4M12 8c-1.4-.9-3.8-1-5.2.7C5 10.9 5.6 15 7.4 17.8c.9 1.4 2 2.4 3 2.2.7-.1 1-.5 1.6-.5s.9.4 1.6.5c1 .2 2.1-.8 3-2.2.5-.8.9-1.6 1.1-2.3-1.6-.7-2.4-2.200-2.200-3.800.1-1.100.7-2.100 1.700-2.700C16 7.300 13.600 7 12 8z" /></svg>
);
