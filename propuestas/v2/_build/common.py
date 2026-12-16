# Piezas comunes de las demos v2 (motion design, sin 3D ni fotos).
# Lo común es solo lo invisible: datos, formularios, aviso, accesibilidad y JS de base.
# Cada demo define su propia maquetación, paleta, tipografía y animaciones en d_<slug>.py.
import html, sys, json, urllib.parse
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]          # propuestas/
sys.path.insert(0, str(ROOT / "_shared"))
import data, data2  # noqa: E402

LUCAS = "3dviewportstudio@gmail.com"


def load():
    b = {}
    b.update(data.BUSINESSES)
    b.update(data2.EXTRA)
    for slug, x in b.items():
        x["slug"] = slug
        x["tel"] = "+34" + x["phone"].replace(" ", "")
        x.setdefault("whatsapp", "")
        x["maps"] = "https://www.google.com/maps/search/?api=1&query=" + urllib.parse.quote(x["name"] + ", " + x["address"])
    return b


def e(s):
    return html.escape(str(s), quote=True)


def notice(b, cls="notice"):
    return (f'<div class="{cls}" role="note"><strong>Propuesta de diseño de ViewportStudio3D</strong>'
            f' · no es la web oficial de {e(b["name"])}</div>')


def footer_note(b):
    return (f'Propuesta de diseño de ViewportStudio3D · no es la web oficial de {e(b["name"])}. '
            f'Diseño y animación: Lucas, Viewport Studio 3D · <a href="mailto:{LUCAS}">{LUCAS}</a>. '
            f'Datos de contacto y valoración tomados de Google Maps (15/12/2026).')


def rating_line(b):
    if not b.get("reviews"):
        return ""
    return f'{b["rating"]} en Google · {b["reviews"]} reseñas'


def svc_list(b):
    return [(s[1], s[2]) for s in b["services"]]


# ---------------------------------------------------------------- formularios
def form(b, title=None, text=None, send_label=None):
    """Formulario de cita (clínicas), presupuesto por WhatsApp o tarjeta de llamada (solo fijo)."""
    if b["mode"] == "booking":
        return _booking(b, title, text, send_label)
    if b["whatsapp"]:
        return _quote(b, title, text, send_label)
    return _call(b, title, text)


def _chips(name, items):
    return "".join(f'<button type="button" class="chip" aria-pressed="false" data-value="{e(i)}">{e(i)}</button>' for i in items)


def _booking(b, title, text, send_label):
    title = title or b["booking_title"]
    text = text or b["booking_text"]
    act2 = (f'<a class="f-act f-main" data-act="wa" href="#" target="_blank" rel="noopener">Enviar por WhatsApp</a>'
            f'<a class="f-act" href="tel:{b["tel"]}">O llama al {e(b["phone"])}</a>') if b["whatsapp"] else \
           (f'<a class="f-act f-main" href="tel:{b["tel"]}">Llamar al {e(b["phone"])}</a>'
            f'<button type="button" class="f-act" data-act="copy">Copiar los datos</button>')
    return f'''<div class="f" data-form="booking" data-wa="{e(b["whatsapp"])}" data-biz="{e(b["name"])}">
  <h2 class="f-title" id="cita-t">{e(title)}</h2>
  <p class="f-text">{e(text)}</p>
  <form novalidate aria-labelledby="cita-t">
    <fieldset class="f-g"><legend>Motivo</legend><div class="chips" data-g="service">{_chips("service", b["booking_services"])}</div></fieldset>
    <fieldset class="f-g"><legend>Día <span class="f-hint">(próximas dos semanas, sin domingos)</span></legend><div class="chips days" data-g="day"></div></fieldset>
    <fieldset class="f-g"><legend>Franja</legend><div class="chips" data-g="slot">{_chips("slot", ["Mañana", "Mediodía", "Tarde"])}</div></fieldset>
    <div class="f-row">
      <label class="f-field"><span>Nombre</span><input name="nombre" autocomplete="name" required placeholder="Tu nombre"></label>
      <label class="f-field"><span>Teléfono</span><input name="telefono" type="tel" inputmode="tel" autocomplete="tel" required placeholder="600 000 000"></label>
    </div>
    <p class="f-err" role="alert" aria-live="assertive"></p>
    <button class="f-send" type="submit"><span>{e(send_label or "Pedir cita")}</span></button>
    <p class="f-small">Es una petición: {"te escriben o te llaman" if b["whatsapp"] else "la clínica te llama"} para cerrar la hora exacta.</p>
  </form>
  <div class="f-ok" hidden>
    <h3 tabindex="-1">Listo. Revisa los datos.</h3>
    <dl class="f-sum"></dl>
    <div class="f-acts">{act2}<button type="button" class="f-act f-ghost" data-act="edit">Cambiar algo</button></div>
    <p class="f-small f-copied" aria-live="polite"></p>
  </div>
</div>'''


def _quote(b, title, text, send_label):
    title = title or b["quote_title"]
    text = text or b["quote_text"]
    ex_label, ex_ph = b["quote_extra"]
    return f'''<div class="f" data-form="quote" data-wa="{e(b["whatsapp"])}" data-biz="{e(b["name"])}"
  data-kind-title="{e(b["quote_kind_title"])}" data-kind-err="{e(b["quote_kind_err"])}" data-extra-title="{e(ex_label)}">
  <h2 class="f-title" id="pre-t">{e(title)}</h2>
  <p class="f-text">{e(text)}</p>
  <form novalidate aria-labelledby="pre-t">
    <fieldset class="f-g"><legend>{e(b["quote_kind_label"])}</legend><div class="chips" data-g="kind">{_chips("kind", b["quote_kinds"])}</div></fieldset>
    <label class="f-field"><span>{e(ex_label)}</span><input name="extra" placeholder="{e(ex_ph)}"></label>
    <label class="f-field"><span>{e(b["quote_detail_label"])}</span><textarea name="detalle" rows="3" required placeholder="{e(b["quote_detail_ph"])}"></textarea></label>
    <label class="f-field"><span>Nombre</span><input name="nombre" autocomplete="name" required placeholder="Tu nombre"></label>
    <p class="f-err" role="alert" aria-live="assertive"></p>
    <button class="f-send" type="submit"><span>{e(send_label or "Preparar mensaje")}</span></button>
    <p class="f-small">No se envía nada solo: revisas el mensaje y lo mandas tú por WhatsApp.</p>
  </form>
  <div class="f-ok" hidden>
    <h3 tabindex="-1">Mensaje listo.</h3>
    <dl class="f-sum"></dl>
    <div class="f-acts"><a class="f-act f-main" data-act="wa" href="#" target="_blank" rel="noopener">Abrir WhatsApp</a><button type="button" class="f-act f-ghost" data-act="edit">Cambiar algo</button></div>
  </div>
</div>'''


def _call(b, title, text):
    title = title or "Llama y cuéntalo."
    text = text or "Lo más rápido es llamar y contarlo. Puede ser, por ejemplo:"
    tips = "".join(f"<li>{e(k)}</li>" for k in b["quote_kinds"] if k.lower() != "otra cosa")
    return f'''<div class="f f-callcard" data-form="call">
  <h2 class="f-title">{e(title)}</h2>
  <p class="f-text">{e(text)}</p>
  <ul class="f-tips" aria-label="Ejemplos">{tips}</ul>
  <a class="f-send f-call" href="tel:{b["tel"]}"><span>Llamar al {e(b["phone"])}</span></a>
  <p class="f-small">Dirección: {e(b["address"])}</p>
</div>'''


# ---------------------------------------------------------------- CSS y JS base
BASE_CSS = r"""
*,*::before,*::after{box-sizing:border-box}
html{-webkit-text-size-adjust:100%;scroll-behavior:smooth}
body{margin:0;min-height:100vh;overflow-x:hidden;-webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility}
@supports (overflow:clip){html,body{overflow-x:clip}}
img,svg{display:block;max-width:100%}
a{color:inherit}
button,input,textarea{font:inherit;color:inherit}
.sr{position:absolute!important;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.skip{position:absolute;left:12px;top:-60px;z-index:99;padding:10px 14px;background:#000;color:#fff;border-radius:6px;text-decoration:none}
.skip:focus{top:12px}
:focus-visible{outline:3px solid var(--focus,#1a5cff);outline-offset:3px}
fieldset{border:0;margin:0;padding:0;min-width:0}
legend{padding:0}
.chips{display:flex;flex-wrap:wrap;gap:8px}
.chip{cursor:pointer}
.f-field{display:grid;gap:6px}
.f-field input,.f-field textarea{width:100%}
.f-err:empty{display:none}
.f-ok[hidden],form[hidden]{display:none!important}
.f-sum{display:grid;grid-template-columns:auto 1fr;gap:6px 16px;margin:16px 0}
.f-sum dt{opacity:.7}
.f-sum dd{margin:0;font-weight:600;overflow-wrap:anywhere}
.f-acts{display:flex;flex-wrap:wrap;gap:10px}
.f-act{cursor:pointer;text-decoration:none;display:inline-flex;align-items:center;justify-content:center}
.days .chip{display:grid;justify-items:center;line-height:1.1}
.days .chip b{font-size:1.15em}
.days .chip span{font-size:.72em;text-transform:uppercase;letter-spacing:.06em}
.f-tips{display:flex;flex-wrap:wrap;gap:8px;list-style:none;padding:0;margin:0 0 20px}
.f-call{text-decoration:none;display:inline-flex}
/* revelado al hacer scroll (solo con JS) */
html.js .rv{opacity:0;transform:translateY(24px);transition:opacity .8s cubic-bezier(.2,.7,.2,1),transform .8s cubic-bezier(.2,.7,.2,1);transition-delay:var(--d,0s)}
html.js .rv.in{opacity:1;transform:none}
@media (prefers-reduced-motion:reduce){
  html{scroll-behavior:auto}
  *,*::before,*::after{animation-duration:.001ms!important;animation-delay:0s!important;animation-iteration-count:1!important;transition-duration:.001ms!important;transition-delay:0s!important}
  .loop{animation:none!important}
  html.js .rv{opacity:1;transform:none}
}
"""

CORE_JS = r"""
(()=>{
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
window.RM=RM;
const DAYS=['dom','lun','mar','mié','jue','vie','sáb'],MON=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
const LONG=new Intl.DateTimeFormat('es-ES',{weekday:'long',day:'numeric',month:'long'});
const esc=s=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const single=g=>g&&g.addEventListener('click',ev=>{const b=ev.target.closest('.chip');if(!b)return;$$('.chip',g).forEach(c=>c.setAttribute('aria-pressed',String(c===b)));});
const picked=g=>($('.chip[aria-pressed="true"]',g)||{}).dataset?.value||'';
const okPhone=v=>/^(\+?34)?[6789]\d{8}$/.test(v.replace(/[\s().-]/g,''));
function done(root,rows,form){
  const ok=$('.f-ok',root);
  $('.f-sum',ok).innerHTML=rows.map(([k,v])=>`<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('');
  form.hidden=true;ok.hidden=false;root.dataset.state='ok';
  $('h3',ok).focus();
  root.dispatchEvent(new CustomEvent('formdone',{bubbles:true}));
}
function wire(root){
  const kind=root.dataset.form, form=$('form',root); if(!form)return;
  const err=$('.f-err',root), ok=$('.f-ok',root), wa=root.dataset.wa, biz=root.dataset.biz;
  $$('.chips',root).forEach(single);
  if(kind==='booking'){
    const days=$('[data-g="day"]',root), t=new Date(); t.setHours(12,0,0,0);
    for(let i=1;i<=14;i++){const d=new Date(t);d.setDate(t.getDate()+i);if(d.getDay()===0)continue;
      const b=document.createElement('button');b.type='button';b.className='chip';b.setAttribute('aria-pressed','false');
      b.dataset.value=LONG.format(d);b.setAttribute('aria-label',b.dataset.value);
      b.innerHTML=`<span>${DAYS[d.getDay()]}</span><b>${d.getDate()}</b><span>${MON[d.getMonth()]}</span>`;days.appendChild(b);}
  }
  form.addEventListener('submit',ev=>{
    ev.preventDefault();const miss=[];let rows=[],text='';
    const name=form.nombre.value.trim();
    if(kind==='booking'){
      const g=n=>picked($(`[data-g="${n}"]`,root)), tel=form.telefono.value.trim();
      if(!g('service'))miss.push('el motivo');if(!g('day'))miss.push('el día');if(!g('slot'))miss.push('la franja');
      if(name.length<2)miss.push('tu nombre');if(!okPhone(tel))miss.push('un teléfono válido');
      rows=[['Motivo',g('service')],['Día',g('day')],['Franja',g('slot')],['Nombre',name],['Teléfono',tel]];
      text=`Hola, quiero pedir cita en ${biz}.\n`+rows.map(([k,v])=>`${k}: ${v}`).join('\n');
    }else{
      const k=picked($('[data-g="kind"]',root)), det=form.detalle.value.trim(), ex=form.extra.value.trim();
      if(!k)miss.push(root.dataset.kindErr);if(det.length<6)miss.push('una frase de lo que pasa');if(name.length<2)miss.push('tu nombre');
      rows=[[root.dataset.kindTitle,k]];if(ex)rows.push([root.dataset.extraTitle,ex]);rows.push(['Detalle',det],['Nombre',name]);
      text=`Hola, os escribo desde la web. Quería pedir presupuesto.\n`+rows.map(([k,v])=>`${k}: ${v}`).join('\n');
    }
    if(miss.length){err.textContent='Falta '+miss.join(', ')+'.';root.classList.remove('shake');void root.offsetWidth;root.classList.add('shake');return;}
    err.textContent='';
    const w=$('[data-act="wa"]',ok); if(w&&wa)w.href=`https://wa.me/${wa}?text=${encodeURIComponent(text)}`;
    root.dataset.msg=text;
    done(root,rows,form);
  });
  const cp=$('[data-act="copy"]',root);
  cp&&cp.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(root.dataset.msg);$('.f-copied',root).textContent='Copiado.';}catch(e){$('.f-copied',root).textContent='No se ha podido copiar; apúntalo a mano.';}});
  $('[data-act="edit"]',root).addEventListener('click',()=>{ok.hidden=true;form.hidden=false;root.dataset.state='';$('button,input',form).focus();});
}
$$('[data-form]').forEach(wire);
// revelados
const io=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target);}}),{rootMargin:'0px 0px -8% 0px'});
$$('.rv').forEach(el=>io.observe(el));
// contadores: <span data-count="4,9"> o "209"
const cio=new IntersectionObserver(es=>es.forEach(x=>{if(!x.isIntersecting)return;cio.unobserve(x.target);
  const el=x.target,raw=el.dataset.count,dec=raw.includes(',')?raw.split(',')[1].length:0,to=parseFloat(raw.replace(',','.'));
  if(RM){el.textContent=raw;return;}const t0=performance.now(),dur=+(el.dataset.dur||1400);
  const step=t=>{const p=Math.min(1,(t-t0)/dur),v=to*(1-Math.pow(1-p,3));el.textContent=v.toFixed(dec).replace('.',',');if(p<1)requestAnimationFrame(step);else el.textContent=raw;};
  requestAnimationFrame(step);}),{threshold:.6});
$$('[data-count]').forEach(el=>cio.observe(el));
// progreso de scroll por elemento: --p de 0 a 1 mientras cruza la pantalla
const sp=$$('[data-scroll]');
if(sp.length&&!RM){let tick=false;const upd=()=>{tick=false;const h=innerHeight;sp.forEach(el=>{const r=el.getBoundingClientRect();const p=Math.min(1,Math.max(0,(h-r.top)/(h+r.height)));el.style.setProperty('--p',p.toFixed(4));});};
  addEventListener('scroll',()=>{if(!tick){tick=true;requestAnimationFrame(upd);}},{passive:true});addEventListener('resize',upd);upd();}
else sp.forEach(el=>el.style.setProperty('--p',1));
})();
"""


def page(b, *, fonts, css, body, js="", theme="#ffffff", lang="es"):
    desc = b["meta"]
    return f'''<!doctype html>
<html lang="{lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(b["name"])} · propuesta de web</title>
<meta name="description" content="{e(desc)}">
<meta name="robots" content="noindex, nofollow">
<meta name="theme-color" content="{theme}">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?{fonts}&display=swap">
<script>document.documentElement.classList.add('js')</script>
<style>{BASE_CSS}
{css}</style>
</head>
<body>
<a class="skip" href="#main">Saltar al contenido</a>
{body}
<script>{CORE_JS}</script>
<script>{js}</script>
</body>
</html>
'''
