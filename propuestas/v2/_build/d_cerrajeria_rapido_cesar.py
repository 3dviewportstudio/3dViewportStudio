# Rápido César · Dirección: "bombín y latón". Verde casi negro, latón y crema. Alfa Slab One + Inconsolata.
# Movimiento: corte de un bombín de pines; entra la llave, los pines suben hasta la línea de corte y se
# abre. Llaveros que se balancean, chapa de latón con la nota. Solo fijo: botón de llamada.
from common import e, form, notice, footer_note

ART = "Bombín y latón: verde casi negro, latón y crema, Alfa Slab One. Corte de un bombín donde entra la llave, los pines suben a la línea de corte y abre; llaveros que se balancean. Solo botón de llamada (fijo)."

PINS = [(110, 22), (160, 36), (210, 28), (260, 40), (310, 18)]  # x, largo del pin de llave


def lock():
    pins = []
    for x, L in PINS:
        s = 45 - L
        top = 165 - L
        y0, y1 = 36, top - 40
        zz = " ".join(f"L{x + (6 if k % 2 else -6)} {y0 + (y1 - y0) * k / 10:.1f}" for k in range(11))
        sc = (y1 - y0 - s) / (y1 - y0)
        pins.append(f'''<g class="pin" style="--s:{-s}px;--k:{sc:.3f}">
  <path class="spring" d="M{x} {y0} {zz}"/>
  <rect class="drv" x="{x-9}" y="{top-40}" width="18" height="40" rx="3"/>
  <rect class="kp" x="{x-9}" y="{top}" width="18" height="{L}" rx="3"/>
</g>''')
    # perfil de la llave: picos donde va cada pin
    pts = ["400,186", "92,186", "92,170"]
    for x, L in PINS:
        s = 45 - L
        y = 165 - s
        pts += [f"{x-14},{y+8}", f"{x-4},{y}", f"{x+4},{y}", f"{x+14},{y+8}"]
    pts += ["340,170", "400,170"]
    key = f'<g class="key"><polygon points="{" ".join(pts)}"/><rect x="398" y="150" width="90" height="56" rx="20"/><circle cx="460" cy="178" r="11" class="hole"/></g>'
    return f'''<svg class="lock" viewBox="30 20 470 200" role="img" aria-label="Corte de una cerradura de pines: entra la llave, los pines se alinean con la línea de corte y la cerradura abre">
  <rect x="50" y="30" width="300" height="180" rx="18" class="house"/>
  <rect x="70" y="120" width="260" height="76" rx="38" class="plug"/>
  <rect x="80" y="160" width="250" height="28" rx="4" class="way"/>
  {"".join(pins)}
  <line x1="60" y1="120" x2="340" y2="120" class="shear"/>
  {key}
  <text x="200" y="203" class="open">ABIERTO</text>
</svg>'''


def build(b):
    tags = "".join(f'''<li class="tag rv" style="--d:{i*.12}s"><span class="ring" aria-hidden="true"></span><div class="plate"><span class="no">{["A", "B", "C"][i]}</span><h3>{e(s[1])}</h3><p>{e(s[2])}</p></div></li>''' for i, s in enumerate(b["services"]))
    body = f'''
{notice(b)}
<header class="top"><span class="logo">Rápido César<small>Llaves, cerrajería y calzado · Ciutat Vella</small></span><a class="top-cta" href="tel:{b["tel"]}">Llamar</a></header>
<main id="main">
<section class="hero">
  <div class="hero-t">
    <p class="mono">Carrer de l'Hospital, 65 · baixos</p>
    <h1>Cerrajería y&nbsp;llaves <span>en el Raval.</span></h1>
    <p class="lead">Duplicado de llaves, cerraduras y puertas que no cierran bien. También arreglan calzado.</p>
    <a class="btn" href="tel:{b["tel"]}">Llamar al {e(b["phone"])}</a>
  </div>
  <div class="hero-i">{lock()}</div>
</section>
<section class="svc">
  <div class="s-h rv"><p class="mono">{e(b["services_kicker"])}</p><h2>{e(b["services_text"])}</h2></div>
  <ul class="tags">{tags}</ul>
</section>
<section class="brass-s"><div class="brass rv"><span class="screw" aria-hidden="true"></span><span class="screw r" aria-hidden="true"></span><p class="big"><span data-count="{e(b["rating"])}">{e(b["rating"])}</span></p><p>en Google · {e(b["reviews"])} reseñas</p></div><a class="lnk" href="{e(b["maps"])}" target="_blank" rel="noopener">Leer las reseñas en Google Maps</a></section>
<section class="call" id="presupuesto"><div class="cc rv">{form(b, title="Llama y te dicen cómo lo hacen.", text="Es teléfono fijo: lo más rápido es llamar al local. Puede ser, por ejemplo:")}</div></section>
<section class="where"><div class="rv"><h2>{e(b["where_title"])}</h2><p>{e(b["address"])}</p><a class="btn ghost" href="{e(b["maps"])}" target="_blank" rel="noopener">Cómo llegar</a></div></section>
</main>
<footer class="foot"><p>{footer_note(b)}</p></footer>
'''
    css = r"""
:root{--bg:#0f1d18;--bg2:#16281f;--brass:#c9a14a;--brass2:#e2c27a;--cream:#efe7d3;--mut:#a7b0a4;--steel:#9aa3a0;--focus:#e2c27a}
body{background:var(--bg);color:var(--cream);font:400 18px/1.6 'Inconsolata',monospace}
.notice{background:var(--brass);color:#14130c;text-align:center;padding:9px 20px;font-size:14.5px}
.top{display:flex;justify-content:space-between;align-items:center;padding:18px clamp(16px,4vw,56px);border-bottom:1px solid #26402f}
.logo{font:400 26px/1 'Alfa Slab One',serif;color:var(--brass2);display:grid;gap:6px}.logo small{font:400 14px 'Inconsolata',monospace;color:var(--mut)}
.top-cta{background:var(--brass);color:#14130c;text-decoration:none;font-weight:700;padding:10px 18px;border-radius:4px}
.mono{color:var(--brass2);font-size:15px;letter-spacing:.06em;margin:0 0 18px}
.hero{display:grid;grid-template-columns:1fr 1.1fr;gap:30px;align-items:center;padding:clamp(30px,5vw,70px) clamp(16px,4vw,56px)}
h1{font:400 clamp(48px,6.6vw,100px)/1 'Alfa Slab One',serif;margin:0;letter-spacing:-.01em}
h1 span{color:var(--brass2);display:inline-block;animation:click .5s 2.2s cubic-bezier(.3,1.8,.5,1) both}
@keyframes click{from{transform:rotate(-8deg) scale(.9);opacity:0}}
.lead{color:var(--mut);max-width:40ch;margin:22px 0 28px}
.btn{display:inline-block;text-decoration:none;background:var(--brass);color:#14130c;font:700 19px 'Inconsolata',monospace;padding:16px 26px;border-radius:4px;box-shadow:inset 0 -4px 0 rgba(0,0,0,.25);transition:background .2s,transform .2s}
.btn:hover{background:var(--brass2);transform:translateY(-2px)}
.btn.ghost{background:transparent;color:var(--brass2);box-shadow:inset 0 0 0 2px var(--brass)}
.lock{width:100%;overflow:visible}
.house{fill:var(--bg2);stroke:var(--brass);stroke-width:3}
.plug{fill:#2c4a3a}.way{fill:#0a1410}
.drv{fill:var(--steel)}.kp{fill:var(--brass)}
.spring{fill:none;stroke:var(--mut);stroke-width:2.2;transform-box:fill-box;transform-origin:top}
.shear{stroke:var(--cream);stroke-width:1.4;stroke-dasharray:6 6;opacity:.5}
.key{animation:key 6s cubic-bezier(.6,0,.3,1) infinite}
.key polygon,.key rect{fill:var(--brass2)}.key .hole{fill:var(--bg)}
@keyframes key{0%,6%{transform:translateX(330px)}30%,70%{transform:translateX(0)}92%,100%{transform:translateX(330px)}}
.pin .drv,.pin .kp{animation:lift 6s cubic-bezier(.4,0,.2,1) infinite}
@keyframes lift{0%,22%{transform:translateY(0)}32%,72%{transform:translateY(var(--s))}82%,100%{transform:translateY(0)}}
.pin .spring{animation:squash 6s cubic-bezier(.4,0,.2,1) infinite}
@keyframes squash{0%,22%{transform:scaleY(1)}32%,72%{transform:scaleY(var(--k))}82%,100%{transform:scaleY(1)}}
.shear{animation:shear 6s infinite}
@keyframes shear{0%,33%{stroke:var(--cream);opacity:.5}38%,70%{stroke:#7ee2a0;opacity:1}76%,100%{stroke:var(--cream);opacity:.5}}
.open{font:400 16px 'Alfa Slab One',serif;fill:#7ee2a0;text-anchor:middle;opacity:0;animation:opn 6s infinite}
@keyframes opn{0%,36%{opacity:0}40%,68%{opacity:1}72%,100%{opacity:0}}
.svc{padding:clamp(56px,8vw,100px) clamp(16px,4vw,56px)}
h2{font:400 clamp(36px,4.6vw,62px)/1.05 'Alfa Slab One',serif;margin:0 0 12px}
.tags{list-style:none;padding:0;margin:50px 0 0;display:grid;grid-template-columns:repeat(3,1fr);gap:26px}
.tag{display:grid;justify-items:center}
.ring{width:54px;height:54px;border-radius:50%;border:6px solid var(--steel);margin-bottom:-14px;position:relative;z-index:1}
.plate{background:var(--cream);color:#1a1a12;border-radius:16px 16px 40px 40px;padding:30px 24px 32px;text-align:center;transform-origin:50% -20px;transition:transform .3s}
.tag:hover .plate,.tag.in .plate{animation:swing 2.4s cubic-bezier(.3,0,.3,1)}
@keyframes swing{15%{transform:rotate(9deg)}35%{transform:rotate(-6deg)}55%{transform:rotate(3.5deg)}75%{transform:rotate(-1.5deg)}100%{transform:none}}
.no{display:inline-grid;place-items:center;width:44px;height:44px;border-radius:50%;background:var(--bg);color:var(--brass2);font:400 20px 'Alfa Slab One',serif}
.plate h3{font:400 24px/1.15 'Alfa Slab One',serif;margin:14px 0 6px}.plate p{margin:0;color:#4f5348}
.brass-s{display:grid;justify-items:center;gap:16px;padding:clamp(40px,6vw,80px) 16px}
.brass{position:relative;background:linear-gradient(135deg,#a77f2e,#e9cf8c 45%,#b48a35 60%,#d9b766);color:#2a1f08;border-radius:10px;padding:26px 70px;text-align:center;box-shadow:inset 0 2px 0 rgba(255,255,255,.4),0 20px 40px -20px #000}
.brass .big{font:400 clamp(90px,12vw,150px)/.9 'Alfa Slab One',serif;margin:0}
.brass p{margin:0;font-weight:700}
.screw{position:absolute;top:50%;left:18px;width:20px;height:20px;margin-top:-10px;border-radius:50%;background:radial-gradient(circle,#d9b766,#8a6a28);box-shadow:inset 0 0 0 1px rgba(0,0,0,.3)}
.screw::after{content:"";position:absolute;left:3px;right:3px;top:9px;height:2px;background:#5a4517;transform:rotate(35deg)}
.screw.r{left:auto;right:18px}
.lnk{color:var(--brass2)}
.call{padding:clamp(40px,6vw,80px) clamp(16px,4vw,56px)}
.cc{max-width:760px;margin:0 auto;background:var(--bg2);border:2px solid var(--brass);border-radius:14px;padding:clamp(24px,5vw,50px);text-align:center}
.f-title{font:400 clamp(32px,4.4vw,50px)/1.05 'Alfa Slab One',serif;margin:0 0 12px}
.f-text{color:var(--mut);margin:0 0 20px}
.f-tips{justify-content:center}.f-tips li{border:1px solid var(--brass);border-radius:99px;padding:6px 14px;color:var(--brass2)}
.f-call{background:var(--brass);color:#14130c;padding:18px 30px;font:700 22px 'Inconsolata',monospace;border-radius:4px;margin-bottom:14px;transition:background .2s}
.f-call:hover{background:var(--brass2)}
.f-small{color:var(--mut);font-size:15px;margin:0}
.where{padding:0 clamp(16px,4vw,56px) clamp(60px,8vw,100px);text-align:center}
.where p{color:var(--mut)}
.foot{border-top:1px solid #26402f;padding:24px clamp(16px,4vw,56px);font-size:14px;color:var(--mut)}.foot a{color:var(--cream)}
@media (max-width:860px){.hero{grid-template-columns:1fr}.hero-i{order:-1}.tags{grid-template-columns:1fr;gap:10px}.logo small{display:none}}
@media (prefers-reduced-motion:reduce){.key{transform:none}.pin .drv,.pin .kp{transform:translateY(var(--s))}.open{opacity:1}.shear{stroke:#7ee2a0;opacity:1}}
"""
    fonts = "family=Alfa+Slab+One&family=Inconsolata:wght@400;700"
    return dict(fonts=fonts, css=css, body=body, theme="#0f1d18")
