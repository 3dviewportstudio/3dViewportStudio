# Fontanero Oliva · Dirección: "pared de azulejo". Azulejo blanco con junta, azul cobalto y tubería de cobre.
# Rubik. Movimiento de agua: tubería que se llena, grifo que gotea y hace ondas, columna de tubería que
# acompaña el scroll con el agua subiendo, vaso que se llena con la nota de Google.
from common import e, form, notice, footer_note

ART = "Pared de azulejo: blanco con junta, azul cobalto y cobre, Rubik. Tubería que se llena de agua, grifo que gotea con ondas, una bajante que se llena con el scroll y la nota de Google dentro de un vaso."

ICONS = {
    "drop": '<path d="M32 8s16 17 16 28a16 16 0 0 1-32 0C16 25 32 8 32 8z"/><path class="sh" d="M24 38a8 8 0 0 0 8 8"/>',
    "wrench": '<path d="M40 8a12 12 0 0 0-11 16L10 43a5 5 0 0 0 7 7l19-19a12 12 0 0 0 16-11l-7 4-6-2-2-6z"/>',
    "gauge": '<circle cx="32" cy="34" r="20"/><path d="M32 34l10-10"/><path d="M20 34h4M40 34h4M32 22v4"/><path d="M26 6h12M32 6v8"/>',
}

TAP = '''<svg class="tap" viewBox="0 0 420 300" role="img" aria-label="Una tubería de cobre se llena de agua hasta el grifo, que gotea">
  <path class="pipe" d="M0 60 H180 Q210 60 210 90 V120 Q210 150 240 150 H300"/>
  <path class="water" d="M0 60 H180 Q210 60 210 90 V120 Q210 150 240 150 H300"/>
  <rect x="290" y="128" width="26" height="44" rx="5" class="body"/>
  <path d="M304 128 v-18 M290 108 h28" class="handle"/>
  <path d="M316 140 h40 q14 0 14 14 v14" class="spout"/>
  <g class="drop-g"><path class="drop" d="M370 180 c-6 9 -8 13 -8 17 a8 8 0 0 0 16 0 c0 -4 -2 -8 -8 -17z"/></g>
  <ellipse class="rip r1" cx="370" cy="286" rx="30" ry="6"/><ellipse class="rip r2" cx="370" cy="286" rx="30" ry="6"/>
</svg>'''


def build(b):
    tiles = "".join(f'''<li class="tile rv" style="--d:{i*.1}s"><svg viewBox="0 0 64 64" aria-hidden="true">{ICONS[s[0]]}</svg><h3>{e(s[1])}</h3><p>{e(s[2])}</p></li>''' for i, s in enumerate(b["services"]))
    body = f'''
{notice(b)}
<header class="top"><span class="logo"><b>Oliva</b> fontanero<small>Luis Fernando Oliva · Gràcia</small></span><a class="top-cta" href="https://wa.me/{b["whatsapp"]}" target="_blank" rel="noopener">WhatsApp</a></header>
<div class="riser" data-scroll aria-hidden="true"><i></i></div>
<main id="main">
<section class="hero">
  <div class="hero-t">
    <p class="chipline">Fontanero en Gràcia · Carrer del Profeta, 4</p>
    <h1>Que el agua vaya por <span>donde toca.</span></h1>
    <p class="lead">Fugas, grifos, cisternas y atascos. Cuéntalo como puedas por WhatsApp y te dicen qué hace falta.</p>
    <div class="ctas"><a class="btn" href="#presupuesto">Pedir presupuesto</a><a class="btn ghost" href="tel:{b["tel"]}">{e(b["phone"])}</a></div>
  </div>
  <div class="hero-i">{TAP}</div>
</section>
<section class="svc">
  <div class="s-h rv"><h2>Fugas, grifos e instalación.</h2><p>{e(b["services_text"])}</p></div>
  <ul class="tiles">{tiles}</ul>
</section>
<section class="glass-s">
  <div class="glass rv" aria-hidden="true" style="--lv:{float(b["rating"].replace(",", "."))/5:.3f}"><svg viewBox="0 0 200 200"><defs><clipPath id="gc"><circle cx="100" cy="100" r="92"/></clipPath></defs>
    <g clip-path="url(#gc)"><g class="wave loop"><path d="M0 70 Q25 60 50 70 T100 70 T150 70 T200 70 T250 70 T300 70 T350 70 T400 70 V220 H0Z"/></g></g>
    <circle cx="100" cy="100" r="92" class="rim"/></svg></div>
  <div class="rv"><p class="big"><span data-count="{e(b["rating"])}">{e(b["rating"])}</span> sobre 5</p><p>Es la nota media de {e(b["reviews"])} reseñas en Google.</p><a href="{e(b["maps"])}" target="_blank" rel="noopener">Leer las reseñas</a></div>
</section>
<section class="quote" id="presupuesto"><div class="q rv">{form(b)}</div></section>
<section class="where"><div class="rv"><h2>{e(b["where_title"])}</h2><p>{e(b["address"])} · <a href="tel:{b["tel"]}">{e(b["phone"])}</a></p><a class="btn" href="{e(b["maps"])}" target="_blank" rel="noopener">Cómo llegar</a></div></section>
</main>
<footer class="foot"><p>{footer_note(b)}</p></footer>
'''
    css = r"""
:root{--tile:#fbfcfd;--grout:#dfe5ea;--cob:#1f47b8;--cob2:#2f63e0;--cu:#c46a37;--ink:#14213d;--mut:#55627a;--focus:#c46a37}
body{color:var(--ink);font:400 17px/1.6 'Rubik',system-ui,sans-serif;background:var(--tile) linear-gradient(var(--grout) 2px,transparent 2px) 0 0/60px 60px,var(--tile);
  background-image:linear-gradient(var(--grout) 2px,transparent 2px),linear-gradient(90deg,var(--grout) 2px,transparent 2px);background-size:60px 60px}
.notice{background:var(--cob);color:#fff;text-align:center;padding:9px 20px;font-size:14px}
.top{display:flex;justify-content:space-between;align-items:center;padding:16px clamp(16px,4vw,56px) 16px clamp(46px,6vw,90px);background:var(--tile);border-bottom:2px solid var(--grout)}
.logo{font:500 24px/1 'Rubik',sans-serif;display:grid;gap:4px}.logo b{font-weight:800;color:var(--cob)}.logo small{font-size:12px;color:var(--mut);font-weight:400}
.top-cta{background:#1f9d55;color:#fff;text-decoration:none;font-weight:700;padding:10px 16px;border-radius:10px}
.riser{position:fixed;left:clamp(14px,2vw,28px);top:0;bottom:0;width:14px;background:#e9d3c4;border-inline:3px solid var(--cu);z-index:5;pointer-events:none}
.riser i{position:absolute;left:0;right:0;bottom:0;height:calc(var(--p,0)*100%);background:linear-gradient(var(--cob2),var(--cob));transition:height .15s}
.riser::before,.riser::after{content:"";position:absolute;left:-7px;right:-7px;height:12px;background:var(--cu);border-radius:3px;top:30%}
.riser::after{top:70%}
main,.foot{padding-left:clamp(30px,4vw,40px)}
.hero{display:grid;grid-template-columns:1fr 1fr;gap:30px;align-items:center;padding:clamp(30px,5vw,70px) clamp(16px,4vw,56px)}
.chipline{display:inline-block;background:var(--tile);border:2px solid var(--grout);padding:6px 12px;border-radius:8px;font-size:14px;color:var(--mut);margin:0 0 18px}
h1{font:800 clamp(52px,7vw,104px)/.95 'Rubik',sans-serif;margin:0;letter-spacing:-.035em}
h1 span{color:var(--cob);display:inline-block;background:linear-gradient(var(--cob),var(--cob)) left bottom/100% 0 no-repeat;-webkit-background-clip:text;background-clip:text}
h1 span{animation:fill 1.6s 1.2s cubic-bezier(.5,0,.2,1) both;color:transparent;-webkit-text-stroke:2px var(--cob)}
@keyframes fill{to{background-size:100% 100%}}
.lead{max-width:38ch;color:var(--mut);margin:24px 0 28px;font-size:clamp(17px,1.4vw,20px);background:var(--tile)}
.ctas{display:flex;gap:12px;flex-wrap:wrap}
.btn{text-decoration:none;background:var(--cob);color:#fff;font-weight:700;padding:16px 24px;border-radius:12px;transition:transform .2s,background .2s}
.btn:hover{background:var(--cob2);transform:translateY(-2px)}
.btn.ghost{background:var(--tile);color:var(--ink);box-shadow:inset 0 0 0 2px var(--ink)}
.hero-i{background:var(--tile);border:2px solid var(--grout);border-radius:20px;padding:20px}
.tap{width:100%;overflow:visible}
.pipe{fill:none;stroke:var(--cu);stroke-width:22;stroke-linecap:round}
.water{fill:none;stroke:var(--cob2);stroke-width:10;stroke-linecap:round;stroke-dasharray:420;stroke-dashoffset:420;animation:flow 1.8s .3s cubic-bezier(.5,0,.3,1) forwards}
@keyframes flow{to{stroke-dashoffset:0}}
.tap .body{fill:#b8c2cc;stroke:var(--ink);stroke-width:3}.tap .handle{stroke:var(--ink);stroke-width:7;stroke-linecap:round;fill:none}
.tap .spout{fill:none;stroke:#b8c2cc;stroke-width:16;stroke-linecap:round}
.drop{fill:var(--cob2)}
.drop-g{animation:drip 1.8s 2s cubic-bezier(.6,0,1,1) infinite;opacity:0}
@keyframes drip{0%{transform:translateY(0) scale(.3);opacity:1}25%{transform:translateY(0) scale(1)}70%{transform:translateY(92px);opacity:1}71%,100%{transform:translateY(92px);opacity:0}}
.drop-g{transform-box:fill-box;transform-origin:50% 0}
.rip{fill:none;stroke:var(--cob2);stroke-width:2;opacity:0;transform-box:fill-box;transform-origin:center;animation:rip 1.8s 2s infinite}
.r2{animation-delay:2.25s}
@keyframes rip{0%,69%{opacity:0;transform:scale(.2)}72%{opacity:.9}100%{opacity:0;transform:scale(1.5)}}
.svc{padding:clamp(50px,7vw,90px) clamp(16px,4vw,56px)}
.s-h{background:var(--tile);display:inline-block;padding:4px 8px 4px 0}
h2{font:800 clamp(38px,5vw,66px)/1 'Rubik',sans-serif;letter-spacing:-.03em;margin:0 0 10px}
.s-h p{color:var(--mut);margin:0}
.tiles{list-style:none;padding:0;margin:36px 0 0;display:grid;grid-template-columns:repeat(3,minmax(0,300px));gap:0;border:2px solid var(--grout);width:max-content;max-width:100%}
.tile{aspect-ratio:1;background:#fff;border:2px solid var(--grout);padding:26px;display:flex;flex-direction:column;justify-content:flex-end;transition:background .3s,transform .3s cubic-bezier(.3,1.5,.5,1);position:relative}
.tile:hover{background:var(--cob);color:#fff;transform:scale(1.04);z-index:2}
.tile:hover p{color:#dbe4ff}.tile:hover svg *{stroke:#fff}
.tile svg{width:56px;margin-bottom:auto}
.tile svg *{fill:none;stroke:var(--cob);stroke-width:3.5;stroke-linecap:round;stroke-linejoin:round}
.tile svg .sh{stroke:#9db4f0}
.tile.in svg{animation:bob 1s cubic-bezier(.3,1.5,.5,1)}
@keyframes bob{0%{transform:translateY(-20px);opacity:0}}
.tile h3{font:700 22px/1.15 'Rubik',sans-serif;margin:0 0 6px}.tile p{margin:0;color:var(--mut);font-size:15px}
.glass-s{display:flex;align-items:center;gap:clamp(24px,5vw,70px);flex-wrap:wrap;padding:clamp(40px,6vw,80px) clamp(16px,4vw,56px);background:var(--ink);color:#fff}
.glass{width:min(240px,60vw)}
.glass svg{width:100%}
.rim{fill:none;stroke:#fff;stroke-width:4}
.wave path{fill:var(--cob2)}
.wave{animation:wave 3s linear infinite;transform:translateY(122px)}
.glass.in .wave{transform:translateY(calc(122px - var(--lv)*184px))}
.glass .wave{transition:transform 2s cubic-bezier(.3,0,.2,1)}
@keyframes wave{to{translate:-100px 0}}
.big{font:800 clamp(56px,7vw,96px)/1 'Rubik',sans-serif;letter-spacing:-.03em;margin:0}
.glass-s a{color:#fff;font-weight:600}
.quote{padding:clamp(50px,7vw,90px) clamp(16px,4vw,56px)}
.q{max-width:860px;margin:0 auto;background:#fff;border:2px solid var(--grout);border-radius:20px;padding:clamp(22px,4vw,46px);box-shadow:0 20px 50px -30px rgba(20,33,61,.4)}
.f-title{font:800 clamp(34px,4.6vw,54px)/1 'Rubik',sans-serif;letter-spacing:-.03em;margin:0 0 10px}
.f-text{color:var(--mut);margin:0 0 24px}
.f form{display:grid;gap:20px}
.f legend,.f-field>span{font-weight:700;margin-bottom:10px;display:block}
.chip{border:2px solid var(--grout);background:#fff;border-radius:10px;padding:10px 14px;font-weight:500;transition:border-color .2s,background .2s}
.chip:hover{border-color:var(--cob)}
.chip[aria-pressed="true"]{background:var(--cob);border-color:var(--cob);color:#fff}
.f-field input,.f-field textarea{border:2px solid var(--grout);border-radius:10px;padding:13px 14px;font-size:17px;background:#fbfcfd}
.f-field input:focus,.f-field textarea:focus{outline:none;border-color:var(--cob)}
.f-err{color:#b3261e;font-weight:700;margin:0}
.f-send{justify-self:start;border:0;background:var(--cob);color:#fff;font-weight:700;font-size:17px;padding:16px 26px;border-radius:12px;cursor:pointer;position:relative;overflow:hidden}
.f-send::after{content:"";position:absolute;left:0;right:0;bottom:0;height:0;background:var(--cob2);transition:height .35s;z-index:0}
.f-send:hover::after{height:100%}.f-send span{position:relative;z-index:1}
.f-small{font-size:14px;color:var(--mut);margin:0}
.f-ok h3{font:800 36px 'Rubik',sans-serif;margin:0}
.f-act{border:2px solid var(--ink);border-radius:10px;padding:12px 16px;font-weight:700;background:#fff}
.f-main{background:#1f9d55;border-color:#1f9d55;color:#fff}
.shake{animation:shake .35s}@keyframes shake{25%{transform:translateX(-7px)}75%{transform:translateX(7px)}}
.where{padding:0 clamp(16px,4vw,56px) clamp(60px,8vw,100px)}
.where>div{background:var(--tile);display:inline-block;padding-right:10px}
.where p{color:var(--mut)}
.foot{background:var(--ink);color:#c5cbd8;padding-block:24px;padding-right:clamp(16px,4vw,56px);font-size:14px}.foot p{margin:0 0 0 clamp(16px,4vw,56px)}.foot a{color:#fff}
@media (max-width:860px){
  .hero{grid-template-columns:1fr}.tiles{grid-template-columns:1fr 1fr;width:auto}.tile{aspect-ratio:auto;min-height:220px}
  .top{padding-left:46px}.logo small{display:none}
}
@media (max-width:520px){.tiles{grid-template-columns:1fr}.tile{min-height:0}.tile svg{margin-bottom:14px}}
@media (prefers-reduced-motion:reduce){.water{stroke-dashoffset:0}h1 span{background-size:100% 100%}.glass .wave{transform:translateY(calc(122px - var(--lv)*184px))}}
"""
    fonts = "family=Rubik:wght@400;500;700;800"
    return dict(fonts=fonts, css=css, body=body, theme="#1f47b8")
