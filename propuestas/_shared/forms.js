// Widgets sin backend: cita (clínicas) y presupuesto por WhatsApp (oficios).
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const DAYS = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
const MONTHS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const LONG = new Intl.DateTimeFormat('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });

function single(group, onPick) {
  group.addEventListener('click', (e) => {
    const b = e.target.closest('.chip');
    if (!b) return;
    $$('.chip', group).forEach((c) => c.setAttribute('aria-pressed', String(c === b)));
    onPick && onPick(b);
  });
}
const picked = (group) => $('.chip[aria-pressed="true"]', group)?.dataset.value || '';
const cleanPhone = (v) => v.replace(/[\s().-]/g, '');
const validPhone = (v) => /^(\+?34)?[6789]\d{8}$/.test(cleanPhone(v));

export function booking(root, cfg) {
  const svc = $('[data-g="service"]', root), days = $('[data-g="day"]', root), slot = $('[data-g="slot"]', root);
  // Próximos 14 días a partir de mañana, sin domingos.
  const today = new Date(); today.setHours(12, 0, 0, 0);
  for (let i = 1; i <= 14; i++) {
    const d = new Date(today); d.setDate(today.getDate() + i);
    if (d.getDay() === 0) continue;
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'chip'; b.setAttribute('aria-pressed', 'false');
    b.dataset.value = d.toISOString().slice(0, 10);
    b.dataset.long = LONG.format(d);
    b.setAttribute('aria-label', b.dataset.long);
    b.innerHTML = `<span>${DAYS[d.getDay()]}</span><b>${d.getDate()}</b><span>${MONTHS[d.getMonth()]}</span>`;
    days.appendChild(b);
  }
  [svc, days, slot].forEach((g) => single(g));
  const form = $('form', root), err = $('.err', root), confirm = $('.confirm', root);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = form.nombre.value.trim(), tel = form.telefono.value.trim();
    const miss = [];
    if (!picked(svc)) miss.push('el servicio');
    if (!picked(days)) miss.push('el día');
    if (!picked(slot)) miss.push('la franja');
    if (name.length < 2) miss.push('tu nombre');
    if (!validPhone(tel)) miss.push('un teléfono válido');
    if (miss.length) { err.textContent = 'Falta ' + miss.join(', ') + '.'; return; }
    err.textContent = '';
    const dayLong = $('.chip[aria-pressed="true"]', days).dataset.long;
    const rows = [['Servicio', picked(svc)], ['Día', dayLong], ['Franja', picked(slot)], ['Nombre', name], ['Teléfono', tel]];
    $('.summary', confirm).innerHTML = rows.map(([k, v]) => `<dt>${k}</dt><dd>${escapeHtml(v)}</dd>`).join('');
    const text = `Hola, quiero pedir cita en ${cfg.business}.\n` + rows.map(([k, v]) => `${k}: ${v}`).join('\n');
    $('[data-act="mail"]', confirm).href = `mailto:${cfg.email || ''}?subject=${encodeURIComponent('Cita · ' + picked(svc))}&body=${encodeURIComponent(text)}`;
    $('[data-act="wa"]', confirm).href = `https://wa.me/${cfg.whatsapp || ''}?text=${encodeURIComponent(text)}`;
    form.hidden = true;
    confirm.classList.add('show');
    root.dataset.state = 'confirmed';
    $('h3', confirm).focus();
  });
  $('[data-act="edit"]', confirm).addEventListener('click', () => {
    confirm.classList.remove('show'); form.hidden = false; root.dataset.state = '';
  });
}

export function quote(root, cfg) {
  const kind = $('[data-g="kind"]', root);
  single(kind);
  const form = $('form', root), err = $('.err', root), confirm = $('.confirm', root);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = form.nombre.value.trim(), detail = form.detalle.value.trim();
    const extra = form.extra ? form.extra.value.trim() : '';
    const miss = [];
    if (!picked(kind)) miss.push(cfg.kindLabel || 'el tipo de trabajo');
    if (detail.length < 6) miss.push('una breve descripción');
    if (name.length < 2) miss.push('tu nombre');
    if (miss.length) { err.textContent = 'Falta ' + miss.join(', ') + '.'; return; }
    err.textContent = '';
    const rows = [[cfg.kindTitle || 'Trabajo', picked(kind)]];
    if (extra) rows.push([cfg.extraTitle || 'Datos', extra]);
    rows.push(['Detalle', detail], ['Nombre', name]);
    const text = `Hola, os escribo desde la web. Quería pedir presupuesto.\n` + rows.map(([k, v]) => `${k}: ${v}`).join('\n');
    const url = cfg.whatsapp ? `https://wa.me/${cfg.whatsapp}?text=${encodeURIComponent(text)}` : (cfg.tel || '#');
    $('.summary', confirm).innerHTML = rows.map(([k, v]) => `<dt>${k}</dt><dd>${escapeHtml(v)}</dd>`).join('');
    const waBtn = $('[data-act="wa"]', confirm); waBtn.href = url;
    if (!cfg.whatsapp) waBtn.lastChild.textContent = 'Llamar y contárselo';
    form.hidden = true;
    confirm.classList.add('show');
    root.dataset.state = 'confirmed';
    window.__lastWhatsApp = url;
    if (cfg.whatsapp && !cfg.noAutoOpen) window.open(url, '_blank', 'noopener');
    $('h3', confirm).focus();
  });
  $('[data-act="edit"]', confirm).addEventListener('click', () => {
    confirm.classList.remove('show'); form.hidden = false; root.dataset.state = '';
  });
}

function escapeHtml(s) { return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]); }

// Animación de entrada de secciones.
export function reveal() {
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -10% 0px' });
  $$('.reveal').forEach((el) => io.observe(el));
}
