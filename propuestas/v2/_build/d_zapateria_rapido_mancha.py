# Rápido Mancha · Dirección: "resguardo de zapatero". Papel kraft, negro y sello rojo.
# Big Shoulders Stencil + Courier Prime. Movimiento de mostrador: suela que se cose puntada a puntada,
# sello de goma que cae con un golpe, llave cuyo dentado se talla, resguardos con troquel que se arrancan.
from common import e, form, notice, footer_note

ART = "Resguardo de zapatero: papel kraft, negro y sello rojo, letra de plantilla. Una suela que se cose puntada a puntada, sello de goma que cae de golpe, llave que se talla y resguardos troquelados."


def stitches():
    import math
    out = []
    # contorno de una suela vista desde abajo
    pts = []
    for i in range(48):
        t = i / 48 * 2 * math.pi
        rx = 64 if math.sin(t) < 0 else 50
        x = 100 + rx * math.cos(t) * (0.85 + 0.15 * math.sin(t))
        y = 150 + 128 * math.sin(t)
        pts.append((x, y))
    for i in range(len(pts)):
        x1, y1 = pts[i]
        x2, y2 = pts[(i + 1) % len(pts)]
        mx, my = x1 + (x2 - x1) * .55, y1 + (y2 - y1) * .55
        out.append(f'<line style="--i:{i}" x1="{x1:.1f}" y1="{y1:.1f}" x2="{mx:.1f}" y2="{my:.1f}"/>')
    return "".join(out)


def build(b):
    tix = "".join(f'''<li class="tk rv" style="--d:{i*.12}s"><div class="stub" aria-hidden="true"><span>Nº</span><b>{i+1:02d}</b></div><div class="tk-b"><h3>{e(s[1])}</h3><p>{e(s[2])}</p></div></li>''' for i, s in enumerate(b["services"]))
    body = f'''
{notice(b)}
<header class="top"><span class="logo">RÁPIDO MANCHA<small>Calzado y llaves · Sant Martí</small></span><a class="top-cta" href="#presupuesto">Presupuesto</a></header>
<main id="main">
<section class="hero">
  <div class="hero-t">
    <p class="typed">Gran Via de les Corts Catalanes, 873</p>
    <h1><span>Arreglar</span><span>antes que</span><span class="red">tirar.</span></h1>
    <p class="lead">Suelas, tacones, cremalleras y duplicado de llaves. Manda una foto o cuéntalo y te dicen si tiene arreglo.</p>
    <div class="ctas"><a class="btn" href="#presupuesto">Mandar foto por WhatsApp</a><a class="btn ghost" href="tel:{b["tel"]}">{e(b["phone"])}</a></div>
  </div>
  <div class="bench" aria-hidden="true">
    <svg class="sole" viewBox="0 0 200 300"><path class="sole-b" d="M100 22 C 160 22 172 90 168 140 C 164 190 150 210 150 240 C 150 270 128 284 100 284 C 72 284 52 270 52 240 C 52 210 30 190 32 140 C 34 90 40 22 100 22 Z"/>
      <rect x="62" y="206" width="76" height="70" rx="30" class="heel"/><g class="st">{stitches()}</g></svg>
    <div class="stamp">Arreglado</div>
    <svg class="key" viewBox="0 0 300 90"><circle cx="45" cy="45" r="36" class="kb"/><circle cx="45" cy="45" r="12" class="kh"/>
      <path class="blade" d="M80 32 H280 V58 H80 Z"/><path class="cut" d="M110 58 l10 14 l10 -14 l12 18 l10 -18 l14 10 l10 -10 l12 16 l12 -16 l20 0"/></svg>
  </div>
</section>
<section class="svc">
  <div class="s-h rv"><h2>Qué se arregla en el mostrador.</h2><p>{e(b["services_text"])}</p></div>
  <ol class="tks">{tix}</ol>
</section>
<section class="rate"><div class="rv"><p class="big"><span data-count="{e(b["rating"])}">{e(b["rating"])}</span></p><p>de media en Google · {e(b["reviews"])} reseñas · <a href="{e(b["maps"])}" target="_blank" rel="noopener">leerlas</a></p></div></section>
<section class="quote" id="presupuesto"><div class="q rv"><div class="perf" aria-hidden="true"></div>{form(b, send_label="Preparar mensaje")}</div></section>
<section class="where"><div class="rv"><h2>{e(b["where_title"])}</h2><p>{e(b["address"])} · <a href="tel:{b["tel"]}">{e(b["phone"])}</a></p><a class="btn" href="{e(b["maps"])}" target="_blank" rel="noopener">Cómo llegar</a></div></section>
</main>
<footer class="foot"><p>{footer_note(b)}</p></footer>
'''
    css = r"""
:root{--kraft:#d9c39b;--kraft2:#cbb185;--ink:#17140f;--red:#b8232a;--mut:#4f4434;--paper:#f6efe1;--focus:#b8232a}
body{background:var(--kraft);color:var(--ink);font:400 17px/1.55 'Courier Prime',monospace;
  background-image:radial-gradient(rgba(0,0,0,.05) 1px,transparent 1px);background-size:5px 5px}
.notice{background:var(--ink);color:var(--paper);text-align:center;padding:9px 20px;font-size:14px}
.top{display:flex;justify-content:space-between;align-items:center;padding:16px clamp(16px,4vw,56px);border-bottom:3px double var(--ink)}
.logo{font:800 26px/1 'Big Shoulders Stencil Display',sans-serif;letter-spacing:.04em;display:grid;gap:4px}.logo small{font:400 13px 'Courier Prime',monospace;letter-spacing:0}
.top-cta{text-decoration:none;font-weight:700;border:2px solid var(--ink);padding:8px 14px}
.hero{display:grid;grid-template-columns:1.15fr .85fr;gap:30px;align-items:center;padding:clamp(30px,5vw,60px) clamp(16px,4vw,56px)}
.typed{margin:0 0 16px;font-weight:700;overflow:hidden;white-space:nowrap;width:0;border-right:2px solid;animation:type 1.6s steps(36) .2s forwards,caret .7s step-end 6}
@keyframes type{to{width:36ch}}@keyframes caret{50%{border-color:transparent}}
h1{font:900 clamp(74px,11vw,170px)/.86 'Big Shoulders Stencil Display',sans-serif;margin:0;text-transform:uppercase;letter-spacing:-.01em}
h1 span{display:block;clip-path:inset(0 100% 0 0);animation:spray .7s cubic-bezier(.6,0,.3,1) forwards}
h1 span:nth-child(2){animation-delay:.25s}h1 span:nth-child(3){animation-delay:.5s}
h1 .red{color:var(--red)}
@keyframes spray{to{clip-path:inset(0 0 0 0)}}
.lead{max-width:40ch;margin:24px 0 28px}
.ctas{display:flex;flex-wrap:wrap;gap:12px}
.btn{text-decoration:none;background:var(--ink);color:var(--paper);font-weight:700;padding:16px 22px;transition:transform .15s}
.btn:hover{transform:rotate(-1.5deg) scale(1.03)}
.btn.ghost{background:transparent;color:var(--ink);box-shadow:inset 0 0 0 2px var(--ink)}
.bench{position:relative;display:grid;place-items:center;min-height:440px}
.sole{width:min(230px,60%);transform:rotate(-14deg)}
.sole-b{fill:#2b241c}.heel{fill:#3c3227}
.st line{stroke:#e8d6b0;stroke-width:3;stroke-linecap:round;opacity:0;animation:pop .05s forwards;animation-delay:calc(.6s + var(--i)*45ms)}
@keyframes pop{to{opacity:1}}
.stamp{position:absolute;top:44%;left:50%;font:900 44px/1 'Big Shoulders Stencil Display',sans-serif;text-transform:uppercase;color:var(--red);border:5px solid var(--red);padding:6px 14px;border-radius:6px;
  transform:translate(-50%,-50%) rotate(-12deg) scale(3);opacity:0;animation:slam .35s 3s cubic-bezier(.5,0,.8,.4) forwards;mix-blend-mode:multiply;
  -webkit-mask:radial-gradient(circle at 30% 40%,#000 60%,rgba(0,0,0,.65) 61%) 0 0/9px 9px}
@keyframes slam{to{transform:translate(-50%,-50%) rotate(-12deg) scale(1);opacity:.92}}
.bench{animation:thud .25s 3.3s}
@keyframes thud{50%{transform:translateY(4px)}}
.key{position:absolute;right:0;bottom:6px;width:min(260px,62%);transform:rotate(8deg)}
.kb{fill:#c69c3f}.kh{fill:var(--kraft)}.blade{fill:#c69c3f}
.cut{fill:none;stroke:var(--ink);stroke-width:3;stroke-linejoin:round;stroke-dasharray:260;stroke-dashoffset:260;animation:carve 2s 1.2s linear forwards}
@keyframes carve{to{stroke-dashoffset:0}}
.svc{padding:clamp(50px,7vw,90px) clamp(16px,4vw,56px);border-top:3px double var(--ink)}
h2{font:900 clamp(46px,6vw,88px)/.9 'Big Shoulders Stencil Display',sans-serif;text-transform:uppercase;margin:0 0 12px}
.s-h p{margin:0;max-width:44ch}
.tks{list-style:none;padding:0;margin:40px 0 0;display:grid;gap:18px}
.tk{display:grid;grid-template-columns:110px 1fr;background:var(--paper);max-width:820px;box-shadow:3px 4px 0 rgba(0,0,0,.15);transition:transform .3s}
.tk:nth-child(2){margin-left:clamp(0px,5vw,70px)}.tk:nth-child(3){margin-left:clamp(0px,10vw,140px)}
.stub{border-right:3px dashed var(--kraft2);display:grid;place-content:center;text-align:center;padding:16px;position:relative;transition:transform .45s cubic-bezier(.3,1.4,.5,1);transform-origin:right bottom}
.stub span{font-size:13px}.stub b{font:900 50px/1 'Big Shoulders Stencil Display',sans-serif;color:var(--red)}
.tk:hover .stub{transform:rotate(-8deg) translate(-6px,4px)}
.tk-b{padding:20px 24px}.tk h3{font:900 32px/1 'Big Shoulders Stencil Display',sans-serif;text-transform:uppercase;margin:0 0 6px}.tk p{margin:0}
.rate{padding:clamp(40px,6vw,70px) clamp(16px,4vw,56px);background:var(--ink);color:var(--paper)}
.big{font:900 clamp(120px,18vw,240px)/.8 'Big Shoulders Stencil Display',sans-serif;margin:0 0 .18em;color:#e8d6b0}
.rate a{color:#fff}
.quote{padding:clamp(56px,8vw,100px) clamp(16px,4vw,56px)}
.q{position:relative;max-width:860px;margin:0 auto;background:var(--paper);padding:clamp(24px,4vw,48px) clamp(24px,4vw,48px) clamp(24px,4vw,48px) clamp(34px,5vw,64px);box-shadow:4px 6px 0 rgba(0,0,0,.18)}
.perf{position:absolute;left:12px;top:0;bottom:0;width:12px;background:radial-gradient(circle,var(--kraft) 4px,transparent 5px) 0 0/12px 18px}
.f-title{font:900 clamp(40px,5vw,62px)/.9 'Big Shoulders Stencil Display',sans-serif;text-transform:uppercase;margin:0 0 10px}
.f-text{margin:0 0 24px}
.f form{display:grid;gap:20px}
.f legend,.f-field>span{font-weight:700;margin-bottom:10px;display:block;text-transform:uppercase;font-size:14px;letter-spacing:.06em}
.chip{background:transparent;border:2px solid var(--ink);padding:9px 14px;font:700 15px 'Courier Prime',monospace;transition:background .15s,color .15s,transform .15s}
.chip:hover{transform:rotate(-2deg)}
.chip[aria-pressed="true"]{background:var(--red);border-color:var(--red);color:#fff;transform:rotate(-2deg)}
.f-field input,.f-field textarea{background:transparent;border:0;border-bottom:2px dotted var(--ink);padding:10px 2px;font:400 17px 'Courier Prime',monospace;border-radius:0}
.f-field input:focus,.f-field textarea:focus{outline:none;border-bottom:2px solid var(--red);background:#fff8ea}
::placeholder{color:#7a6c58}
.f-err{color:var(--red);font-weight:700;margin:0}
.f-send{justify-self:start;background:var(--ink);color:var(--paper);border:0;padding:17px 24px;font:700 16px 'Courier Prime',monospace;cursor:pointer;transition:transform .15s}
.f-send:hover{transform:rotate(-1.5deg)}
.f-small{font-size:14px;color:var(--mut);margin:0}
.f-ok h3{font:900 46px/1 'Big Shoulders Stencil Display',sans-serif;text-transform:uppercase;margin:0;display:inline-block;color:var(--red);border:4px solid var(--red);padding:4px 12px;transform:rotate(-4deg);animation:slam2 .3s cubic-bezier(.5,0,.8,.4)}
@keyframes slam2{from{transform:rotate(-4deg) scale(2.4);opacity:0}}
.f-act{border:2px solid var(--ink);padding:12px 16px;font:700 15px 'Courier Prime',monospace;background:transparent}
.f-main{background:#1f8a4c;border-color:#1f8a4c;color:#fff}
.shake{animation:shake .35s}@keyframes shake{25%{transform:translateX(-7px)}75%{transform:translateX(7px)}}
.where{padding:0 clamp(16px,4vw,56px) clamp(60px,8vw,100px)}
.foot{background:var(--ink);color:#d9c9a8;padding:24px clamp(16px,4vw,56px);font-size:14px}.foot a{color:#fff}
@media (max-width:860px){.hero{grid-template-columns:1fr}.bench{min-height:320px}.sole{width:170px}.stamp{font-size:34px}.tk{grid-template-columns:80px 1fr}.stub b{font-size:38px}.top-cta{display:none}.typed{white-space:normal;width:auto;border:0;animation:none}}
@media (prefers-reduced-motion:reduce){.typed{width:auto;border:0}h1 span{clip-path:none}.st line{opacity:1}.stamp{opacity:.92;transform:translate(-50%,-50%) rotate(-12deg)}.cut{stroke-dashoffset:0}}
"""
    fonts = "family=Big+Shoulders+Stencil+Display:wght@800;900&family=Courier+Prime:wght@400;700"
    return dict(fonts=fonts, css=css, body=body, theme="#17140f")
