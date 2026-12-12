/* Motion de la web pública (index-motion.html). Usa el núcleo MX (motion-app.js): tokens, run, slidingPill, toast, hoverTap.
   Mejora progresiva: sin JS (o si falla) todo se ve; el HTML solo oculta lo que va a entrar cuando <html> tiene la clase .mo,
   que pone un script del <head> y que se quita sola a los 2,5 s si este módulo no arranca.
   Solo transform/opacity, sin blur. Con prefers-reduced-motion no hay movimiento: todo visible al instante. */
(() => {
  const root = document.documentElement, $ = (q, c = document) => c.querySelector(q), $$ = (q, c = document) => [...c.querySelectorAll(q)];
  const { run, T } = MX;
  const ease = T.ease.out, PROPS = ["opacity", "transform"];
  const clear = els => els.forEach(e => PROPS.forEach(k => e.style.removeProperty(k)));
  const shown = els => { els.forEach(e => e.classList.add("mshown")); clear(els) };
  window.__moReady = true;
  if (MX.reduced()) { root.classList.remove("mo") }

  // ---- entrada del hero (rótulo, titular, subtítulo, botones, tarjeta, sonrisa) ----
  const heroEls = [$(".hero .tag"), $(".hero h1"), $(".hero p.sub"), $(".hero .btns"), $(".stage > aside.card")].filter(Boolean);
  const arc = $(".stage > .arc");
  if (root.classList.contains("mo")) {
    requestAnimationFrame(() => {
      run(heroEls, { opacity: [0, 1], transform: ["translateY(16px)", "none"] }, { duration: 0.55, ease, delay: i => 0.02 + i * 0.06 }).then(() => shown(heroEls));
      if (arc) { arc.classList.add("mshown"); const o = getComputedStyle(arc).opacity;
        run(arc, { opacity: [0, o], transform: ["translateY(10px) scale(.97)", "none"] }, { duration: 0.9, ease, delay: 0.2 }).then(() => clear([arc])) }
    });
  }

  // ---- reveal al hacer scroll: lo que entra en el mismo fotograma sale escalonado (50 ms) ----
  const targets = [];
  $$(".reveal").forEach(el => { if (el.matches(".tlist")) { el.classList.add("mshown"); targets.push(...$$("li", el)) } else targets.push(el) });
  targets.forEach(el => el.classList.add("rv-t"));
  let queue = [], raf = 0;
  const flush = () => { raf = 0; const q = queue.sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top || a.getBoundingClientRect().left - b.getBoundingClientRect().left); queue = [];
    run(q, { opacity: [0, 1], transform: ["translateY(12px)", "none"] }, { duration: 0.45, ease, delay: i => Math.min(i, 8) * 0.05 }).then(() => shown(q)) };
  if (root.classList.contains("mo")) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; io.unobserve(e.target); queue.push(e.target); if (!raf) raf = requestAnimationFrame(flush) }), { rootMargin: "0px 0px 0px 0px", threshold: 0 });
    targets.forEach(el => io.observe(el));
  }

  // ---- cabecera compacta al pasar el hero ----
  const mh = $("#mhead"), stage = $(".stage");
  let mhOn = false;
  const onScroll = () => { const on = scrollY > stage.offsetHeight - 90; if (on === mhOn) return; mhOn = on;
    mh.toggleAttribute("inert", !on); mh.classList.toggle("on", on);
    if (!MX.reduced()) run(mh, { transform: on ? ["translateY(-110%)", "none"] : ["none", "translateY(-110%)"], opacity: on ? [0, 1] : [1, 0] }, { duration: 0.25, ease }, true) };
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  // ---- diálogos «Pedir cita» y «Aviso legal»: apertura y cierre animados ----
  const dl = [$("#cita"), $("#legal")].filter(Boolean);
  const open = HTMLDialogElement.prototype.showModal, close = HTMLDialogElement.prototype.close;
  HTMLDialogElement.prototype.showModal = function () { open.call(this); if (!dl.includes(this) || MX.reduced()) return;
    this._closing = 0; run(this, { opacity: [0, 1], transform: ["translateY(16px) scale(.97)", "none"] }, { ...T.spring.soft }, true) };
  HTMLDialogElement.prototype.close = function (v) {
    if (!dl.includes(this) || !this.open || this._closing || MX.reduced()) return close.call(this, v);
    this._closing = 1; this.classList.add("closing");
    run(this, { opacity: [1, 0], transform: ["none", "translateY(10px) scale(.98)"] }, { duration: T.dur.fast, ease: T.ease.in })
      .then(() => { this._closing = 0; this.classList.remove("closing"); close.call(this, v); clear([this]) }) };
  dl.forEach(d => d.addEventListener("cancel", e => { e.preventDefault(); d.close() }));

  // ---- confirmación (mensaje listo / solicitud enviada) ----
  const out = $("#out");
  if (out) new MutationObserver(() => { const s = out.classList.contains("show"); if (s === out._s) return; out._s = s;
    if (s && !MX.reduced()) run(out, { opacity: [0, 1], transform: ["translateY(10px) scale(.98)", "none"] }, { ...T.spring.snappy }, true) })
    .observe(out, { attributes: true, attributeFilter: ["class"] });

  // ---- selector de día y hora (versión con servidor): pastilla deslizante bajo la opción elegida ----
  ["#days", "#slots"].forEach(sel => { const box = $(sel); if (!box) return; box.classList.add("pillbox");
    const ensure = () => { let p = box.querySelector(":scope > .pill"); if (!p) { p = document.createElement("span"); p.className = "pill"; p.setAttribute("aria-hidden", "true"); box.prepend(p) } return p };
    const sync = instant => { const b = box.querySelector("button[aria-pressed=true]"), p = ensure(); p.hidden = !b; if (b) MX.slidingPill(box, p, b, instant) };
    new MutationObserver(ms => { const added = ms.some(m => m.type === "childList" && [...m.addedNodes].some(n => n.nodeType === 1 && !n.classList.contains("pill"))); sync(added) })
      .observe(box, { childList: true, subtree: true, attributes: true, attributeFilter: ["aria-pressed"] }) });

  MX.toast($("#toast"));
  MX.hoverTap(".rv figure,.step,.cbox", ".btn,.xbtn,.burger,.dsel button,.ssel button");
})();
