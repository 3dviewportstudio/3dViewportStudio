# I Care · Dirección: "la pantalla que se arregla sola". Blanco cálido, negro, rojo coral y verde batería.
# Sora. Movimiento: un móvil con el cristal roto cuyas grietas se recogen, la pantalla se enciende y la
# batería se carga; servicios con forma de pantalla; el número de reseñas grande con barra de carga.
from common import e, form, notice, footer_note

ART = "La pantalla que se arregla: blanco cálido, negro, coral y verde batería, Sora. Un móvil roto cuyas grietas se recogen, la pantalla se enciende y la batería carga; servicios en forma de pantalla."

CRACKS = ["M120 150 L92 108 L70 96 L40 60", "M120 150 L150 120 L176 70 L190 30", "M120 150 L160 170 L200 168",
          "M120 150 L100 196 L106 250 L86 300", "M120 150 L72 160 L40 190", "M92 108 L96 70 L84 40", "M160 170 L172 220 L198 250",
          "M100 196 L60 220", "M150 120 L200 112"]

ICONS = {
    "mobile": '<rect x="18" y="6" width="28" height="52" rx="6"/><path d="M26 20l8 10-6 6 8 10" class="cr"/>',
    "bolt": '<rect x="10" y="20" width="40" height="24" rx="4"/><path d="M50 28h4v8h-4"/><path d="M30 24l-6 9h8l-6 9" class="cr"/>',
    "gauge": '<rect x="18" y="6" width="28" height="52" rx="6"/><circle cx="32" cy="30" r="8"/><path d="M38 36l6 6"/>',
}


def build(b):
    cracks = "".join(f'<path d="{d}" style="--i:{i}"/>' for i, d in enumerate(CRACKS))
    scr = "".join(f'''<li class="scr rv" style="--d:{i*.1}s"><div class="notch" aria-hidden="true"></div><svg viewBox="0 0 64 64" aria-hidden="true">{ICONS[s[0]]}</svg><h3>{e(s[1])}</h3><p>{e(s[2])}</p></li>''' for i, s in enumerate(b["services"]))
    body = f'''
{notice(b)}
<header class="top"><span class="logo">I&nbsp;Care<small>Reparación de móviles · Ciutat Vella</small></span><a class="top-cta" href="#presupuesto">Pedir presupuesto</a></header>
<main id="main">
<section class="hero">
  <div class="hero-t">
    <p class="pill">Carrer del Carme, 39</p>
    <h1><span class="a">Tu móvil,</span> <span class="b">otra vez</span> <span class="c">como nuevo.</span></h1>
    <p class="lead">Pantallas rotas, baterías que no aguantan y móviles que no cargan. Dinos el modelo y qué le pasa.</p>
    <div class="ctas"><a class="btn" href="#presupuesto">Presupuesto por WhatsApp</a><a class="btn ghost" href="tel:{b["tel"]}">{e(b["phone"])}</a></div>
  </div>
  <div class="phone" role="img" aria-label="Animación: un móvil con la pantalla rota se arregla y empieza a cargar">
    <svg viewBox="0 0 240 480" aria-hidden="true">
      <rect x="6" y="6" width="228" height="468" rx="40" class="frame"/>
      <rect x="18" y="18" width="204" height="444" rx="30" class="screen"/>
      <rect x="92" y="30" width="56" height="16" rx="8" class="isl"/>
      <g class="ui"><text x="120" y="210" class="ok">Como nuevo</text>
        <rect x="70" y="236" width="100" height="40" rx="9" class="bat"/><rect x="170" y="249" width="6" height="14" rx="2" class="bat-t"/>
        <rect x="76" y="242" width="88" height="28" rx="5" class="lvl"/><text x="120" y="306" class="pct"><tspan id="pct">0</tspan> %</text></g>
      <g class="cracks">{cracks}</g>
    </svg>
  </div>
</section>
<div class="tape-w" aria-hidden="true"><div class="tape loop"><span>Pantalla · Batería · No carga · Cámara · Otras averías · </span><span>Pantalla · Batería · No carga · Cámara · Otras averías · </span></div></div>
<section class="svc">
  <div class="s-h rv"><h2>¿Qué le pasa a tu móvil?</h2><p>{e(b["services_text"])}</p></div>
  <ul class="scrs">{scr}</ul>
</section>
<section class="rev">
  <div class="rv"><p class="huge" data-count="{e(b["reviews"])}" data-dur="1800">{e(b["reviews"])}</p>
  <div class="charge" aria-hidden="true"><i></i></div>
  <p>reseñas en Google, con una media de <b>{e(b["rating"])}</b> sobre 5. <a href="{e(b["maps"])}" target="_blank" rel="noopener">Leerlas</a></p></div>
</section>
<section class="quote" id="presupuesto"><div class="q rv">{form(b, send_label="Preparar WhatsApp")}</div></section>
<section class="where"><div class="rv"><h2>{e(b["where_title"])}</h2><p>{e(b["address"])} · <a href="tel:{b["tel"]}">{e(b["phone"])}</a></p><a class="btn" href="{e(b["maps"])}" target="_blank" rel="noopener">Cómo llegar</a></div></section>
</main>
<footer class="foot"><p>{footer_note(b)}</p></footer>
'''
    css = r"""
:root{--bg:#faf7f2;--ink:#101010;--cor:#ff4d2e;--grn:#1fb862;--mut:#636058;--card:#fff;--focus:#ff4d2e}
body{background:var(--bg);color:var(--ink);font:400 17px/1.6 'Sora',system-ui,sans-serif}
.notice{background:var(--ink);color:#fff;text-align:center;padding:9px 20px;font-size:13px}.notice strong{color:#ff8b75}
.top{display:flex;justify-content:space-between;align-items:center;padding:16px clamp(16px,4vw,56px)}
.logo{font:800 28px/1 'Sora',sans-serif;letter-spacing:-.04em;display:grid;gap:4px}.logo small{font:400 12px 'Sora',sans-serif;letter-spacing:0;color:var(--mut)}
.top-cta{background:var(--ink);color:#fff;text-decoration:none;padding:12px 18px;border-radius:99px;font-weight:600;font-size:15px}
.hero{display:grid;grid-template-columns:1.3fr .7fr;gap:30px;align-items:center;padding:clamp(20px,4vw,50px) clamp(16px,4vw,56px) clamp(40px,6vw,80px)}
.pill{display:inline-block;border:1.5px solid var(--ink);border-radius:99px;padding:6px 14px;font-size:14px;margin:0 0 20px}
h1{font:800 clamp(54px,8vw,124px)/.92 'Sora',sans-serif;letter-spacing:-.055em;margin:0}
h1 span{display:block}
h1 .b{color:var(--cor);position:relative;width:max-content;max-width:100%}
.lead{max-width:40ch;color:var(--mut);margin:24px 0 28px;font-size:clamp(16px,1.3vw,19px)}
.ctas{display:flex;gap:12px;flex-wrap:wrap}
.btn{text-decoration:none;background:var(--cor);color:#fff;font-weight:700;padding:16px 24px;border-radius:99px;transition:transform .2s cubic-bezier(.3,1.6,.5,1)}
.btn:hover{transform:scale(1.05)}
.btn.ghost{background:transparent;color:var(--ink);box-shadow:inset 0 0 0 2px var(--ink)}
.phone{justify-self:center;width:min(280px,100%);animation:float 6s ease-in-out infinite}
@keyframes float{50%{transform:translateY(-10px) rotate(1.5deg)}}
.phone svg{width:100%;filter:drop-shadow(0 30px 30px rgba(16,16,16,.25))}
.frame{fill:var(--ink)}.isl{fill:#000}
.screen{fill:#2a2a2a;animation:on .8s 2s forwards}
@keyframes on{to{fill:#f4fff8}}
.cracks path{fill:none;stroke:#fff;stroke-width:2.2;stroke-linejoin:round;stroke-dasharray:200;stroke-dashoffset:0;animation:heal 1.4s cubic-bezier(.6,0,.3,1) forwards;animation-delay:calc(.6s + var(--i)*40ms)}
@keyframes heal{to{stroke-dashoffset:200;opacity:0}}
.ui{opacity:0;animation:fade .6s 2.3s forwards}
@keyframes fade{to{opacity:1}}
.ok{font:800 24px 'Sora',sans-serif;text-anchor:middle;fill:var(--ink);letter-spacing:-.03em}
.bat{fill:none;stroke:var(--ink);stroke-width:3}.bat-t{fill:var(--ink)}
.lvl{fill:var(--grn);transform-box:fill-box;transform-origin:left;transform:scaleX(0);animation:charge 2.6s 2.6s cubic-bezier(.3,0,.2,1) forwards}
@keyframes charge{to{transform:scaleX(1)}}
.pct{font:600 16px 'Sora',sans-serif;text-anchor:middle;fill:var(--mut)}
.tape-w{overflow:hidden;padding:10px 0}
.tape{display:flex;width:max-content;background:var(--cor);color:#fff;padding:16px 0;animation:mq 22s linear infinite;transform:rotate(-1.2deg);margin:0 -20px}
.tape span{font:800 34px/1 'Sora',sans-serif;letter-spacing:-.03em;white-space:pre}
@keyframes mq{to{translate:-50% 0}}
.svc{padding:clamp(56px,8vw,100px) clamp(16px,4vw,56px)}
h2{font:800 clamp(38px,5vw,70px)/1 'Sora',sans-serif;letter-spacing:-.05em;margin:0 0 12px}
.s-h p{color:var(--mut)}
.scrs{list-style:none;padding:0;margin:40px 0 0;display:grid;grid-template-columns:repeat(3,1fr);gap:22px}
.scr{background:var(--ink);color:#fff;border-radius:38px;padding:44px 28px 30px;position:relative;min-height:340px;display:flex;flex-direction:column;justify-content:flex-end;border:8px solid #2b2b2b;transition:transform .3s cubic-bezier(.3,1.5,.5,1),background .3s}
.scr:hover{transform:translateY(-8px);background:#1d1d1d}
.notch{position:absolute;top:14px;left:50%;width:70px;height:18px;margin-left:-35px;background:#000;border-radius:10px}
.scr svg{width:64px;margin-bottom:auto}
.scr svg *{fill:none;stroke:#fff;stroke-width:3;stroke-linecap:round;stroke-linejoin:round}
.scr svg .cr{stroke:var(--cor)}
.scr:hover svg .cr{stroke:var(--grn);transition:stroke .3s}
.scr h3{font:700 24px/1.15 'Sora',sans-serif;letter-spacing:-.03em;margin:0 0 6px}.scr p{margin:0;color:#bdb9b0;font-size:15px}
.rev{padding:clamp(40px,6vw,80px) clamp(16px,4vw,56px);background:#fff;border-block:1.5px solid var(--ink)}
.huge{font:800 clamp(130px,22vw,320px)/.9 'Sora',sans-serif;letter-spacing:-.07em;margin:0}
.charge{height:20px;border:2.5px solid var(--ink);border-radius:8px;margin:20px 0;padding:3px;max-width:520px}
.charge i{display:block;height:100%;background:var(--grn);border-radius:4px;width:0;transition:width 2.2s cubic-bezier(.3,0,.2,1) .3s}
.rev .in .charge i,.rv.in .charge i{width:98%}
.rev a{color:var(--ink);font-weight:700}
.quote{padding:clamp(56px,8vw,100px) clamp(16px,4vw,56px)}
.q{max-width:860px;margin:0 auto;background:var(--card);border-radius:36px;padding:clamp(24px,4vw,48px);border:1.5px solid var(--ink);box-shadow:10px 10px 0 var(--cor)}
.f-title{font:800 clamp(34px,4.6vw,56px)/1 'Sora',sans-serif;letter-spacing:-.05em;margin:0 0 10px}
.f-text{color:var(--mut);margin:0 0 24px}
.f form{display:grid;gap:20px}
.f legend,.f-field>span{font-weight:700;margin-bottom:10px;display:block;font-size:15px}
.chip{border:1.5px solid var(--ink);background:#fff;border-radius:99px;padding:10px 16px;font-weight:600;font-size:15px;transition:transform .2s cubic-bezier(.3,1.6,.5,1),background .2s,color .2s}
.chip:hover{transform:scale(1.05)}
.chip[aria-pressed="true"]{background:var(--ink);color:#fff}
.f-field input,.f-field textarea{border:1.5px solid #cbc6bb;border-radius:18px;padding:14px 16px;font-size:16px;background:var(--bg)}
.f-field input:focus,.f-field textarea:focus{outline:none;border-color:var(--ink);background:#fff}
.f-err{color:#c22b10;font-weight:700;margin:0}
.f-send{justify-self:start;border:0;background:var(--cor);color:#fff;font:700 17px 'Sora',sans-serif;padding:17px 28px;border-radius:99px;cursor:pointer;transition:transform .2s cubic-bezier(.3,1.6,.5,1)}
.f-send:hover{transform:scale(1.05)}
.f-small{font-size:13.5px;color:var(--mut);margin:0}
.f-ok h3{font:800 36px 'Sora',sans-serif;letter-spacing:-.04em;margin:0}
.f-act{border:1.5px solid var(--ink);border-radius:99px;padding:12px 18px;font-weight:700;background:#fff}
.f-main{background:var(--grn);border-color:var(--grn);color:#fff}
.shake{animation:shake .35s}@keyframes shake{25%{transform:translateX(-7px)}75%{transform:translateX(7px)}}
.where{padding:0 clamp(16px,4vw,56px) clamp(60px,8vw,100px)}
.where p{color:var(--mut)}
.foot{background:var(--ink);color:#bdb9b0;padding:24px clamp(16px,4vw,56px);font-size:13.5px}.foot a{color:#fff}
@media (max-width:860px){.hero{grid-template-columns:1fr}.phone{width:min(200px,60%);order:-1}.scrs{grid-template-columns:1fr}.scr{min-height:0}.scr svg{margin-bottom:18px}.tape span{font-size:24px}.top-cta{display:none}}
@media (prefers-reduced-motion:reduce){.screen{fill:#f4fff8}.cracks{display:none}.ui{opacity:1}.lvl{transform:none}.charge i{width:98%}}
"""
    js = r"""
(()=>{const p=document.getElementById('pct');if(!p)return;if(window.RM){p.textContent='100';return;}
setTimeout(()=>{const t0=performance.now();(function f(t){const k=Math.min(1,(t-t0)/2600);p.textContent=Math.round(100*(1-Math.pow(1-k,2.2)));if(k<1)requestAnimationFrame(f);})(t0)},2600);})();
"""
    fonts = "family=Sora:wght@400;600;700;800"
    return dict(fonts=fonts, css=css, body=body, js=js, theme="#101010")
