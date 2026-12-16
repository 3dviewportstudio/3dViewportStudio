# Tallers Àngel · Dirección: "orden de reparación". Papel de taller, rojo de señal, Anton + Plex Mono.
# Movimiento mecánico: cuentarrevoluciones que da un acelerón, marquesina de dibujo de neumático,
# engranaje ligado al scroll, cuentakilómetros que rueda con las reseñas.
import math
ART = "Orden de reparación: papel de taller, rojo de señal y Anton. Cuentarrevoluciones que acelera, marquesina de neumático, engranaje ligado al scroll y cuentakilómetros de reseñas."
from common import e, form, notice, footer_note


def tach():
    ticks = []
    for i in range(0, 41):
        a = math.radians(-210 + i * 6)  # de -210 a 30 grados (240 de barrido)
        r1, r2 = (78, 66) if i % 5 == 0 else (78, 72)
        x1, y1 = 100 + r1 * math.cos(a), 100 + r1 * math.sin(a)
        x2, y2 = 100 + r2 * math.cos(a), 100 + r2 * math.sin(a)
        red = ' class="red"' if i >= 32 else ""
        ticks.append(f'<line{red} x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}"/>')
    nums = []
    for n in range(0, 9):
        a = math.radians(-210 + n * 30)
        x, y = 100 + 54 * math.cos(a), 100 + 54 * math.sin(a) + 4
        nums.append(f'<text x="{x:.1f}" y="{y:.1f}">{n}</text>')
    return f'''<svg class="tach" viewBox="0 0 200 200" role="img" aria-label="Cuentarrevoluciones que da un acelerón y se queda al ralentí">
  <circle cx="100" cy="100" r="92" class="rim"/>
  <g class="ticks">{"".join(ticks)}</g>
  <g class="nums">{"".join(nums)}</g>
  <text x="100" y="140" class="unit">x1000 rpm</text>
  <g class="needle"><path d="M100 100 L100 30" /><circle cx="100" cy="100" r="7"/></g>
</svg>'''


def gear(teeth=12, r=80, depth=12):
    pts = []
    for i in range(teeth * 4):
        a = 2 * math.pi * i / (teeth * 4)
        rr = r if (i % 4) in (0, 1) else r - depth
        pts.append(f"{100 + rr * math.cos(a):.1f},{100 + rr * math.sin(a):.1f}")
    return f'<svg class="gear" viewBox="0 0 200 200" aria-hidden="true"><polygon points="{" ".join(pts)}"/><circle cx="100" cy="100" r="26"/></svg>'


ICONS = {
    "Mantenimiento": '''<svg viewBox="0 0 64 64" aria-hidden="true"><g class="nut"><polygon points="32,18 44,25 44,39 32,46 20,39 20,25"/><circle cx="32" cy="32" r="6"/></g><g class="wr"><path d="M32 32 L58 58"/><path d="M52 52 l8 -2 l2 8"/></g></svg>''',
    "Diagnóstico de averías": '''<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M10 44a22 22 0 0 1 44 0"/><path d="M14 44h4M46 44h4M32 22v4M18 30l3 3M46 30l-3 3"/><g class="ndl"><path d="M32 44 L44 30"/><circle cx="32" cy="44" r="3"/></g></svg>''',
    "Reparaciones": '''<svg viewBox="0 0 64 64" aria-hidden="true"><g class="tyre"><circle cx="32" cy="32" r="22"/><circle cx="32" cy="32" r="10"/><path d="M32 10v6M32 48v6M10 32h6M48 32h6M16.4 16.4l4.3 4.3M43.3 43.3l4.3 4.3M16.4 47.6l4.3-4.3M43.3 20.7l4.3-4.3"/></g></svg>''',
}


def odo(n):
    cols = "".join(
        f'<span class="odo-c" style="--t:{d}"><span>{"".join(f"<i>{k}</i>" for k in range(10))}</span></span>' for d in str(n))
    return f'<span class="odo" aria-label="{n}"><span aria-hidden="true">{cols}</span></span>'


def build(b):
    svcs = b["services"]
    rows = "".join(f'''<li class="row rv" style="--d:{i*.08}s">
  <span class="row-n">0{i+1}</span>
  <span class="row-ic">{ICONS.get(s[1], "")}</span>
  <span class="row-t"><b>{e(s[1])}</b><span>{e(s[2])}</span></span>
  <svg class="row-ck" viewBox="0 0 28 28" aria-hidden="true"><rect x="2" y="2" width="24" height="24"/><path d="M7 14l5 5 10-11"/></svg>
</li>''' for i, s in enumerate(svcs))
    letters = lambda w, off: "".join(f'<span style="--i:{i+off}">{c}</span>' for i, c in enumerate(w))
    tread = "".join('<path d="M{0} 0 l18 14 l-18 14 M{1} 0 l18 14 l-18 14"/>'.format(x, x + 10) for x in range(0, 400, 40))
    body = f'''
{notice(b)}
<header class="top">
  <span class="logo">TALLERS ÀNGEL<small>Taller mecánico · Gràcia</small></span>
  <a class="top-cta" href="#presupuesto">Pedir presupuesto</a>
</header>
<main id="main">
<section class="hero">
  <div class="hero-l">
    <p class="ot">Orden de reparación <span>Nº 11 · Carrer de Siracusa</span></p>
    <h1 aria-label="Tallers Àngel"><span class="w" aria-hidden="true">{letters("TALLERS", 0)}</span><span class="w red" aria-hidden="true">{letters("ÀNGEL", 7)}</span></h1>
    <p class="lead">Taller mecánico de barrio en Gràcia. Nos cuentas qué hace el coche, lo miramos y te decimos qué necesita.</p>
    <div class="ctas"><a class="btn" href="#presupuesto">Presupuesto por WhatsApp</a><a class="btn ghost" href="tel:{b["tel"]}">{e(b["phone"])}</a></div>
  </div>
  <div class="hero-r">{tach()}<p class="tach-cap">De 0 a lo que haga falta.</p></div>
</section>
<div class="tread loop" aria-hidden="true"></div>
<section class="work" id="trabajos" data-scroll>
  {gear()}
  <div class="work-h rv"><p class="k">{e(b["services_kicker"])}</p><h2>{e(b["services_title"])}</h2><p>{e(b["services_text"])}</p></div>
  <ol class="rows">{rows}</ol>
</section>
<section class="km">
  <div class="km-in rv">
    <p class="k">En Google</p>
    <p class="km-big"><span data-count="{e(b["rating"])}">{e(b["rating"])}</span><small>/5</small></p>
    <p class="km-row">{odo(b["reviews"])}<span>reseñas en el cuentakilómetros</span></p>
    <a class="lnk" href="{e(b["maps"])}" target="_blank" rel="noopener">Ver reseñas en Google Maps</a>
  </div>
</section>
<section class="quote" id="presupuesto">
  <div class="sheet rv">
    <div class="sheet-h"><span>Hoja de presupuesto</span><span>Copia para el cliente</span></div>
    {form(b, send_label="Preparar mensaje para el taller")}
  </div>
</section>
<section class="where">
  <div class="rv"><p class="k">Dónde</p><h2>{e(b["where_title"])}</h2><p class="addr">{e(b["address"])}</p>
  <div class="ctas"><a class="btn" href="{e(b["maps"])}" target="_blank" rel="noopener">Cómo llegar</a><a class="btn ghost" href="tel:{b["tel"]}">Llamar al {e(b["phone"])}</a></div></div>
</section>
</main>
<footer class="foot"><p>{footer_note(b)}</p></footer>
'''
    css = r"""
:root{--paper:#eeebe3;--ink:#161513;--red:#d3311d;--grey:#6b675f;--line:#cfc9bc;--focus:#d3311d}
body{background:var(--paper);color:var(--ink);font:400 17px/1.55 'IBM Plex Sans',system-ui,sans-serif}
.notice{background:var(--ink);color:#f3f0e8;font:500 12.5px/1.4 'IBM Plex Mono',monospace;padding:9px 20px;text-align:center}
.notice strong{color:#ff7a66;font-weight:600}
.top{display:flex;justify-content:space-between;align-items:center;padding:18px clamp(16px,4vw,48px);border-bottom:2px solid var(--ink)}
.logo{font:400 22px/1 'Anton',sans-serif;letter-spacing:.02em;display:grid;gap:4px}
.logo small{font:500 11px/1 'IBM Plex Mono',monospace;letter-spacing:.08em;text-transform:uppercase;color:var(--grey)}
.top-cta{font:600 13px/1 'IBM Plex Mono',monospace;text-transform:uppercase;letter-spacing:.06em;text-decoration:none;border:2px solid var(--ink);padding:11px 14px;transition:background .2s,color .2s}
.top-cta:hover{background:var(--ink);color:var(--paper)}
.hero{display:grid;grid-template-columns:1.25fr .9fr;gap:clamp(20px,4vw,60px);align-items:center;padding:clamp(28px,5vw,64px) clamp(16px,4vw,48px) clamp(36px,5vw,70px);
  background-image:linear-gradient(var(--line) 1px,transparent 1px);background-size:100% 36px}
.ot{font:500 13px/1 'IBM Plex Mono',monospace;text-transform:uppercase;letter-spacing:.08em;display:flex;gap:14px;flex-wrap:wrap;margin:0 0 18px}
.ot span{color:var(--grey)}
h1{margin:0;font:400 clamp(76px,13vw,200px)/.86 'Anton',sans-serif;letter-spacing:-.005em;display:grid}
h1 .w{display:flex;overflow:hidden;padding:.14em 0 .02em;margin-top:-.14em}
h1 .w span{display:inline-block;transform:translateY(105%);animation:piston .9s cubic-bezier(.3,1.6,.5,1) forwards;animation-delay:calc(var(--i)*55ms + .15s)}
h1 .red{color:var(--red);padding-top:.3em;margin-top:-.04em}
@keyframes piston{to{transform:none}}
.lead{max-width:34ch;font-size:clamp(17px,1.5vw,20px);margin:22px 0 26px}
.ctas{display:flex;flex-wrap:wrap;gap:12px}
.btn{font:600 15px/1 'IBM Plex Mono',monospace;text-decoration:none;background:var(--red);color:#fff;padding:17px 20px;border:2px solid var(--red);transition:transform .15s,box-shadow .15s;box-shadow:4px 4px 0 var(--ink)}
.btn:hover{transform:translate(-2px,-2px);box-shadow:6px 6px 0 var(--ink)}
.btn:active{transform:translate(3px,3px);box-shadow:1px 1px 0 var(--ink)}
.btn.ghost{background:transparent;color:var(--ink);border-color:var(--ink)}
.hero-r{justify-self:center;width:min(440px,100%)}
.tach{width:100%;overflow:visible}
.tach .rim{fill:var(--ink)}
.tach .ticks line{stroke:#f3f0e8;stroke-width:2}
.tach .ticks .red{stroke:#ff5a45}
.tach .nums text{fill:#f3f0e8;font:400 12px 'Anton',sans-serif;text-anchor:middle}
.tach .unit{fill:#9d978b;font:500 7px 'IBM Plex Mono',monospace;text-anchor:middle;letter-spacing:.1em}
.tach .needle{transform-box:view-box;transform-origin:100px 100px;transform:rotate(-120deg);animation:rev 2.6s cubic-bezier(.5,0,.3,1) .5s forwards,idle .18s 3.1s infinite alternate}
.tach .needle path{stroke:#ff5a45;stroke-width:3.5;stroke-linecap:round}
.tach .needle circle{fill:#f3f0e8}
@keyframes rev{0%{transform:rotate(-120deg)}35%{transform:rotate(98deg)}48%{transform:rotate(92deg)}75%{transform:rotate(-78deg)}100%{transform:rotate(-86deg)}}
@keyframes idle{from{transform:rotate(-86deg)}to{transform:rotate(-83deg)}}
.tach-cap{text-align:center;font:500 13px 'IBM Plex Mono',monospace;color:var(--grey);margin:10px 0 0}
.tread{height:44px;background:var(--ink) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='48' height='44'%3E%3Cpath d='M6 8l20 14L6 36M20 8l20 14-20 14' fill='none' stroke='%234a463f' stroke-width='6'/%3E%3C/svg%3E") repeat-x 0 0/48px 44px;animation:roll 1.2s linear infinite}
@keyframes roll{to{background-position:48px 0}}
.work{position:relative;padding:clamp(56px,8vw,110px) clamp(16px,4vw,48px);overflow:hidden}
.gear{position:absolute;right:-120px;top:40px;width:420px;opacity:.09;transform:rotate(calc(var(--p,0)*360deg))}
.gear polygon{fill:var(--ink)}.gear circle{fill:var(--paper)}
.k{font:500 13px/1 'IBM Plex Mono',monospace;text-transform:uppercase;letter-spacing:.1em;color:var(--red);margin:0 0 14px}
h2{font:400 clamp(40px,6vw,78px)/.95 'Anton',sans-serif;margin:0 0 14px;text-transform:uppercase}
.work-h{max-width:720px;position:relative}
.work-h p:last-child{max-width:40ch;color:var(--grey)}
.rows{list-style:none;margin:44px 0 0;padding:0;border-top:2px solid var(--ink);position:relative}
.row{display:grid;grid-template-columns:70px 84px 1fr 34px;gap:20px;align-items:center;padding:22px 0;border-bottom:1px dashed var(--grey)}
.row-n{font:400 40px/1 'Anton',sans-serif;color:var(--red)}
.row-t{display:grid;gap:4px}.row-t b{font:400 26px/1.1 'Anton',sans-serif;text-transform:uppercase;letter-spacing:.01em}.row-t span{color:var(--grey);max-width:52ch}
.row-ic svg{width:64px;height:64px;fill:none;stroke:var(--ink);stroke-width:3;stroke-linecap:round;stroke-linejoin:round}
.row-ck{width:28px}.row-ck rect{fill:none;stroke:var(--ink);stroke-width:2}
.row-ck path{fill:none;stroke:var(--red);stroke-width:3.5;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:30;stroke-dashoffset:30;transition:stroke-dashoffset .5s .5s}
.row.in .row-ck path{stroke-dashoffset:0}
.row:hover .nut,.row.in .nut{animation:spin 1.4s cubic-bezier(.5,0,.3,1)}
.nut{transform-box:fill-box;transform-origin:center}
.wr{transform-origin:32px 32px;transform-box:view-box}
.row.in .wr{animation:crank 1.4s cubic-bezier(.5,0,.3,1)}
@keyframes spin{to{transform:rotate(60deg)}}
@keyframes crank{50%{transform:rotate(-35deg)}}
.ndl{transform-box:view-box;transform-origin:32px 44px;transform:rotate(-60deg);transition:transform 1.2s cubic-bezier(.3,1.5,.5,1) .3s}
.row.in .ndl{transform:rotate(10deg)}
.row:hover .ndl{transform:rotate(30deg)}
.tyre{transform-box:view-box;transform-origin:32px 32px}
.row.in .tyre{animation:tyre 1.6s cubic-bezier(.4,0,.2,1)}
.row:hover .tyre{animation:tyre 1s linear infinite}
@keyframes tyre{to{transform:rotate(360deg)}}
.km{background:var(--ink);color:#f3f0e8;padding:clamp(56px,8vw,100px) clamp(16px,4vw,48px)}
.km .k{color:#ff7a66}
.km-big{font:400 clamp(110px,20vw,260px)/.85 'Anton',sans-serif;margin:0;display:flex;align-items:flex-start;gap:8px}
.km-big small{font-size:.28em;color:#8f897d;margin-top:.3em}
.km-row{display:flex;align-items:center;gap:16px;flex-wrap:wrap;font:500 14px 'IBM Plex Mono',monospace;color:#bdb7aa;margin:18px 0 22px}
.odo{display:inline-flex;background:#000;padding:6px;gap:3px;border-radius:4px}
.odo>span{display:flex;gap:3px}
.odo-c{width:34px;height:48px;overflow:hidden;background:#f3f0e8;color:var(--ink);border-radius:2px;font:400 34px/48px 'Anton',sans-serif;text-align:center}
.odo-c:last-child{background:#ff5a45;color:#fff}
.odo-c>span{display:flex;flex-direction:column;transition:transform 2.2s cubic-bezier(.2,.7,.1,1)}
.odo-c i{font-style:normal;height:48px}
.km-in.in .odo-c>span{transform:translateY(calc(var(--t)*-48px))}
.lnk{font:600 14px 'IBM Plex Mono',monospace;color:#f3f0e8;text-underline-offset:4px}
.quote{padding:clamp(56px,8vw,100px) clamp(16px,4vw,48px)}
.sheet{max-width:860px;margin:0 auto;background:#fbfaf6;border:2px solid var(--ink);box-shadow:10px 10px 0 var(--ink)}
.sheet-h{display:flex;justify-content:space-between;gap:10px;padding:10px 18px;border-bottom:2px solid var(--ink);font:500 12px 'IBM Plex Mono',monospace;text-transform:uppercase;letter-spacing:.08em;background:repeating-linear-gradient(-45deg,#fbfaf6 0 10px,#f0ede4 10px 20px)}
.f{padding:clamp(20px,4vw,40px)}
.f-title{font:400 clamp(36px,5vw,58px)/.95 'Anton',sans-serif;text-transform:uppercase;margin:0 0 10px}
.f-text{color:var(--grey);margin:0 0 26px;max-width:52ch}
.f form{display:grid;gap:22px}
.f legend,.f-field>span{font:600 12.5px/1 'IBM Plex Mono',monospace;text-transform:uppercase;letter-spacing:.08em;margin-bottom:10px;display:block}
.chip{border:2px solid var(--ink);background:transparent;padding:10px 14px;font:500 15px 'IBM Plex Sans',sans-serif;transition:background .15s,color .15s,transform .1s}
.chip:hover{background:#ece7da}
.chip[aria-pressed="true"]{background:var(--ink);color:#fff;transform:rotate(-1.5deg)}
.f-field input,.f-field textarea{border:0;border-bottom:2px solid var(--ink);background:transparent;padding:10px 2px;font-size:17px;border-radius:0;resize:vertical}
.f-field input:focus,.f-field textarea:focus{outline:none;border-bottom-color:var(--red);background:#fff5f2}
.f-err{color:var(--red);font:600 14px 'IBM Plex Mono',monospace;margin:0}
.f-send{justify-self:start;background:var(--red);color:#fff;border:2px solid var(--ink);padding:18px 24px;font:600 15px 'IBM Plex Mono',monospace;text-transform:uppercase;letter-spacing:.04em;cursor:pointer;box-shadow:5px 5px 0 var(--ink);transition:transform .12s,box-shadow .12s}
.f-send:hover{transform:translate(-2px,-2px);box-shadow:7px 7px 0 var(--ink)}
.f-send:active{transform:translate(4px,4px);box-shadow:1px 1px 0 var(--ink)}
.f-small{font:500 13px 'IBM Plex Mono',monospace;color:var(--grey);margin:0}
.f-ok h3{font:400 40px/1 'Anton',sans-serif;text-transform:uppercase;margin:0;position:relative;display:inline-block}
.f-ok h3::after{content:"OK";position:absolute;right:-90px;top:-14px;border:3px solid var(--red);color:var(--red);padding:2px 10px;font-size:28px;transform:rotate(-12deg) scale(2);opacity:0;animation:stamp .4s .15s cubic-bezier(.3,1.6,.5,1) forwards}
@keyframes stamp{to{transform:rotate(-12deg);opacity:1}}
.f-sum dt{font:500 13px 'IBM Plex Mono',monospace;text-transform:uppercase}
.f-act{border:2px solid var(--ink);padding:14px 16px;font:600 14px 'IBM Plex Mono',monospace;background:transparent}
.f-main{background:var(--red);color:#fff;border-color:var(--red)}
.shake{animation:shake .35s}
@keyframes shake{25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}
.where{padding:clamp(40px,6vw,80px) clamp(16px,4vw,48px) clamp(60px,8vw,100px);border-top:2px solid var(--ink)}
.addr{font:500 clamp(18px,2vw,22px) 'IBM Plex Mono',monospace;margin:0 0 24px}
.foot{background:var(--ink);color:#bdb7aa;padding:28px clamp(16px,4vw,48px);font:400 13px/1.6 'IBM Plex Mono',monospace}
.foot a{color:#fff}
@media (max-width:820px){
  .hero{grid-template-columns:1fr}
  .hero-r{width:min(210px,58%);order:-1;margin-top:-6px}
  .row{grid-template-columns:44px 1fr 28px;gap:12px}
  .row-ic{display:none}
  .row-n{font-size:30px}
  .gear{width:280px;right:-110px}
  .top-cta{display:none}
  .f-ok h3::after{right:-70px}
}
@media (prefers-reduced-motion:reduce){.tach .needle{transform:rotate(-86deg)}h1 .w span{transform:none}.km-in .odo-c>span{transform:translateY(calc(var(--t)*-48px))}}
"""
    fonts = "family=Anton&family=IBM+Plex+Mono:wght@400;500;600&family=IBM+Plex+Sans:wght@400;500;600"
    return dict(fonts=fonts, css=css, body=body, theme="#161513")
