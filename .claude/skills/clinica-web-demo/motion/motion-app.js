/* Módulo único de motion para gestion-motion.html (Motion 15 vía window.Motion).
   Tokens + funciones reutilizables. Solo anima transform / opacity / filter (ligero).
   Con prefers-reduced-motion: sin desplazamientos, ni blur, ni esqueleto: solo fundidos cortos. */
const MX = (() => {
  const { animate, stagger, spring } = window.Motion;
  const mq = matchMedia("(prefers-reduced-motion: reduce)");
  let RM = mq.matches; mq.addEventListener("change", e => (RM = e.matches));
  // blur solo en escritorio con ratón (en móvil cuesta y se ve borroso en gamas normales); máximo 2px
  const mqB = matchMedia("(hover: hover) and (pointer: fine) and (min-width: 761px)");
  const mqSlide = matchMedia("(hover: hover) and (pointer: fine)");  // deslizar el indicador solo con ratón
  const BL = n => (mqB.matches ? { filter: [`blur(${Math.min(n, 2)}px)`, "blur(0px)"] } : {});
  // ---- tokens ----
  const T = {
    dur: { fast: 0.15, base: 0.25, slow: 0.4 },
    ease: { out: [0.22, 1, 0.36, 1], inOut: [0.65, 0, 0.35, 1], in: [0.4, 0, 1, 1] },
    spring: { snappy: { type: spring, stiffness: 520, damping: 38, mass: 1 }, soft: { type: spring, stiffness: 260, damping: 30, mass: 1 }, pill: { type: spring, stiffness: 420, damping: 34, mass: 1 } },
    stagger: 0.035, staggerMax: 8, rise: 8, page: 0.22, skeletonAfter: 150, skeleton: 120,
  };
  const reduced = () => RM;
  const PROPS = ["opacity", "transform", "filter"];
  // anima y devuelve promesa que nunca rechaza; clear=true borra los estilos inline al acabar
  function run(el, kf, o = {}, clear = false) {
    const els = (Array.isArray(el) ? el : [el]).filter(Boolean);
    if (!els.length) return Promise.resolve();
    const a = animate(els, kf, o);
    const p = (a.finished || a).then(() => true, () => false);
    return clear ? p.then(ok => { if (ok) els.forEach(e => PROPS.forEach(k => e.style.removeProperty(k))); return ok }) : p;
  }
  const clean = els => els.forEach(e => { e.getAnimations().forEach(a => a.cancel()); PROPS.forEach(k => e.style.removeProperty(k)) });
  const fade = (els, dir = 1) => run(els, { opacity: dir > 0 ? [0, 1] : [1, 0] }, { duration: T.dur.fast }, dir > 0);

  // entrada escalonada: fade + subir + blur que se aclara
  function staggerIn(els) {
    els = els.filter(e => e && e.offsetParent !== null);
    const now = els.slice(0, T.staggerMax), rest = els.slice(T.staggerMax);
    if (RM) return fade(els);
    run(rest, { opacity: [0, 1] }, { duration: T.page, delay: T.stagger * now.length }, true);
    return run(now, { opacity: [0, 1], transform: [`translateY(${T.rise}px)`, "none"], ...BL(2) },
      { duration: T.page, ease: T.ease.out, delay: stagger(T.stagger) }, true);
  }
  // salida de una vista: se desvanece con ligero blur y desplazamiento
  const viewOut = el => RM ? run(el, { opacity: [1, 0] }, { duration: T.dur.fast })
    : run(el, { opacity: [1, 0], transform: ["none", "translateY(-6px)"] }, { duration: T.dur.fast, ease: T.ease.in });

  // transición de página: el indicador y la sección cambian A LA VEZ (sin fase de salida que retrase el contenido).
  // La vista nueva entra con opacity + translateY corto (220 ms). Esqueleto solo si montar la vista tarda > 150 ms.
  // Una transición nueva limpia la anterior: nunca queda contenido a medias.
  let tok = 0, last = [];
  async function pageTransition(from, switchFn, getItems, skel) {
    const my = ++tok; clean(last); if (from) clean([from]);
    const t0 = performance.now(); switchFn();
    if (!RM && skel && performance.now() - t0 > T.skeletonAfter) {
      skel.hidden = false; await new Promise(r => setTimeout(r, T.skeleton)); skel.hidden = true;
      if (my !== tok) return false;
    }
    last = getItems();
    await staggerIn(last);
    return my === tok;
  }

  // cifras: cuenta hasta el valor y se "enfocan" (blur -> nítido)
  function countUp(el, to, from = 0) {
    to = +to; from = +from || 0;
    if (RM || to === from || !isFinite(to)) { el.textContent = to; return }
    const t0 = performance.now(), d = 450 + Math.min(Math.abs(to - from), 40) * 6;
    el._cu = t0;
    const tick = t => { if (el._cu !== t0) return; const k = Math.min(1, (t - t0) / d), e = 1 - Math.pow(1 - k, 3);
      el.textContent = Math.round(from + (to - from) * e); if (k < 1) requestAnimationFrame(tick) };
    requestAnimationFrame(tick);
    run(el, { opacity: [0.35, 1], transform: ["translateY(4px)", "none"], ...BL(2) }, { duration: T.dur.slow, ease: T.ease.out }, true);
  }

  // indicador activo deslizante (solo translate). container .moving oculta el fondo estático durante el viaje
  function slidingPill(container, pill, target, instant) {
    if (!target || !pill) return;
    const x = target.offsetLeft, y = target.offsetTop, last = pill._xy, to = `translate(${x}px,${y}px)`;
    pill.style.width = target.offsetWidth + "px"; pill.style.height = target.offsetHeight + "px";
    pill._xy = to;
    const jump = instant || RM || !last || last === to || !container.offsetParent || !mqSlide.matches;
    if (jump) { container._pt = (container._pt || 0) + 1; container.classList.remove("moving"); pill.getAnimations().forEach(a => a.cancel()); pill.style.transform = to;
      // móvil/táctil: el indicador salta en el mismo fotograma que cambia la sección, con un "pop" corto (solo transform)
      if (!instant && !RM && last && last !== to) run(target, { transform: ["scale(.9)", "none"] }, { duration: T.dur.fast + 0.03, ease: T.ease.out }, true);
      return }
    const my = (container._pt = (container._pt || 0) + 1);
    container.classList.add("moving");
    run(pill, { transform: [last, to] }, { duration: 0.18, ease: T.ease.out }).then(() => { if (container._pt === my) container.classList.remove("moving") });
  }

  // tooltip oscuro con flecha, accesible: aparece con hover y con foco de teclado (Esc lo cierra)
  function tooltip(tip) {
    let cur = null, hideT = 0;
    const show = (el, fromKey) => {
      clearTimeout(hideT); cur = el; tip.textContent = el.dataset.tip; tip.hidden = false;
      const r = el.getBoundingClientRect(), side = getComputedStyle(el).getPropertyValue("--tip-side").trim() || "right";
      tip.dataset.side = side; const tw = tip.offsetWidth, th = tip.offsetHeight;
      let x, y; if (side === "top") { x = r.left + r.width / 2 - tw / 2; y = r.top - th - 10 } else { x = r.right + 12; y = r.top + r.height / 2 - th / 2 }
      x = Math.max(8, Math.min(innerWidth - tw - 8, x));
      tip.style.left = x + "px"; tip.style.top = y + "px";
      const off = side === "top" ? "translateY(4px)" : "translateX(-4px)";
      run(tip, RM ? { opacity: [0, 1] } : { opacity: [0, 1], transform: [off + " scale(.96)", "none"] }, { duration: T.dur.fast, ease: T.ease.out }, true);
    };
    const hide = () => { if (!cur) return; cur = null; run(tip, { opacity: [1, 0] }, { duration: 0.1 }).then(() => { if (!cur) { tip.hidden = true; tip.style.removeProperty("opacity") } }) };
    document.addEventListener("pointerover", e => { const el = e.target.closest("[data-tip]"); if (el && e.pointerType === "mouse" && el !== cur) show(el) });
    document.addEventListener("pointerout", e => { const el = e.target.closest("[data-tip]"); if (el && !el.contains(e.relatedTarget)) hide() });
    document.addEventListener("focusin", e => { const el = e.target.closest("[data-tip]"); if (el && el.matches(":focus-visible")) show(el); else hide() });
    document.addEventListener("focusout", hide);
    document.addEventListener("keydown", e => { if (e.key === "Escape") hide() });
    document.addEventListener("pointerdown", hide);
    addEventListener("scroll", hide, { passive: true });
  }

  // <dialog>: apertura/cierre animados (los de la app, sin tocar su lógica)
  function dialogs(list) {
    const open = HTMLDialogElement.prototype.showModal;
    HTMLDialogElement.prototype.showModal = function () {
      open.call(this); if (!list.includes(this)) return;
      this.classList.remove("closing");
      run(this, RM ? { opacity: [0, 1] } : { opacity: [0, 1], transform: ["translateY(14px) scale(.97)", "none"], ...BL(2) },
        RM ? { duration: T.dur.fast } : { ...T.spring.soft }, true);
    };
    const close = d => {
      if (!d.open || d.classList.contains("closing")) return;
      d.classList.add("closing");
      run(d, RM ? { opacity: [1, 0] } : { opacity: [1, 0], transform: ["none", "translateY(8px) scale(.98)"] }, { duration: T.dur.fast, ease: T.ease.in })
        .then(() => { d.classList.remove("closing"); d.close(); PROPS.forEach(k => d.style.removeProperty(k)) });
    };
    list.forEach(d => {
      // se registra después de los onsubmit de la app: si la app no ha cancelado el envío, cerramos con animación
      d.querySelector("form").addEventListener("submit", e => { if (e.defaultPrevented) return; e.preventDefault(); close(d) });
      d.addEventListener("cancel", e => { e.preventDefault(); close(d) });
    });
  }

  // listas: entrada de filas nuevas, salida (fantasma) de las borradas y FLIP de las que se mueven
  function listSnapshot(rows, key) {
    const m = new Map(); rows.forEach(r => { const k = key(r); if (k) m.set(k, { el: r, rect: r.getBoundingClientRect(), tag: (r.querySelector(".tag") || {}).textContent }) }); return m;
  }
  function listDiff(before, rows, key, ghostLayer, animateNew) {
    const seen = new Set();
    rows.forEach((r, i) => {
      const k = key(r); if (!k) return; seen.add(k); const b = before.get(k);
      if (!b) { if (animateNew && !RM) run(r, { opacity: [0, 1], transform: ["translateY(10px) scale(.98)", "none"], ...BL(2) }, { ...T.spring.soft, delay: Math.min(i, 6) * 0.03 }, true); else if (animateNew) fade([r]); return }
      const n = r.getBoundingClientRect(), dy = b.rect.top - n.top, dx = b.rect.left - n.left;
      if (!RM && (Math.abs(dy) > 1 || Math.abs(dx) > 1) && b.rect.height) run(r, { transform: [`translate(${dx}px,${dy}px)`, "none"] }, { ...T.spring.soft, delay: 0.07 }, true);
      const t = r.querySelector(".tag"); if (t && b.tag !== undefined && t.textContent !== b.tag) run(t, RM ? { opacity: [0.3, 1] } : { transform: ["scale(.82)", "none"], opacity: [0.4, 1] }, RM ? { duration: T.dur.fast } : T.spring.snappy, true);
    });
    if (RM || !ghostLayer) return;
    for (const [k, b] of before) if (!seen.has(k) && b.rect.height) {
      const g = b.el; g.removeAttribute("id"); g.setAttribute("aria-hidden", "true"); g.classList.add("ghost");
      Object.assign(g.style, { position: "fixed", left: b.rect.left + "px", top: b.rect.top + "px", width: b.rect.width + "px", height: b.rect.height + "px", margin: 0 });
      ghostLayer.append(g);
      run(g, { opacity: [1, 0], transform: ["none", "translateX(-16px) scale(.95)"] }, { duration: T.dur.fast, ease: T.ease.in }).then(() => g.remove());
    }
  }

  // toast: entra con spring desde abajo, sale con fundido (observa la clase .on que pone la app)
  function toast(el) {
    new MutationObserver(() => {
      const on = el.classList.contains("on"); if (on === el._on) return; el._on = on;
      if (on) run(el, RM ? { opacity: [0, 1] } : { opacity: [0, 1], transform: ["translate(-50%,16px) scale(.96)", "translate(-50%,0)"] }, RM ? { duration: T.dur.fast } : T.spring.snappy, true);
      else run(el, { opacity: [1, 0] }, { duration: T.dur.fast }, true);
    }).observe(el, { attributes: true, attributeFilter: ["class"] });
  }

  // barras de progreso: se llenan (scaleX) al entrar
  function fillBars(els) {
    els.forEach((b, i) => { const v = Math.max(0, Math.min(1, +b.dataset.v || 0)); b.style.transform = `scaleX(${v})`;
      if (!RM) run(b, { transform: ["scaleX(0)", `scaleX(${v})`] }, { duration: T.dur.slow + 0.2, ease: T.ease.out, delay: 0.15 + i * 0.05 }) });
  }

  // hover (elevación sutil, solo con ratón) y tap (escala .97) en tarjetas y botones
  function hoverTap(liftSel, tapSel) {
    const set = el => { const l = el._lift ? -3 : 0, s = el._press ? 0.97 : el._lift ? 1.01 : 1;
      el.classList.toggle("is-hover", !!el._lift);
      if (RM) return; run(el, { transform: `translateY(${l}px) scale(${s})` }, T.spring.snappy).then(ok => { if (ok && !el._lift && !el._press) el.style.removeProperty("transform") }) };
    const canHover = matchMedia("(hover: hover)").matches;
    if (canHover) {
      document.addEventListener("pointerover", e => { const el = e.target.closest(liftSel); if (el && !el._lift && e.pointerType === "mouse") { el._lift = 1; set(el) } });
      document.addEventListener("pointerout", e => { const el = e.target.closest(liftSel); if (el && el._lift && !el.contains(e.relatedTarget)) { el._lift = 0; el._press = 0; set(el) } });
    }
    document.addEventListener("pointerdown", e => { const el = e.target.closest(tapSel); if (el && !el.disabled) { el._press = 1; set(el); const up = () => { el._press = 0; set(el); removeEventListener("pointerup", up); removeEventListener("pointercancel", up) }; addEventListener("pointerup", up); addEventListener("pointercancel", up) } });
  }

  return { T, reduced, run, clean, fade, staggerIn, viewOut, pageTransition, countUp, slidingPill, tooltip, dialogs, listSnapshot, listDiff, toast, fillBars, hoverTap };
})();
