# Veterinae · Dirección: "libro ilustrado de barrio". Crema, verde botella, tomate y mantequilla.
# Young Serif + Nunito. Movimiento tierno: perro dibujado que mueve la cola y ladea la cabeza,
# huellas que cruzan la pantalla, gato que asoma y parpadea, línea de latido que se dibuja.
from common import e, form, notice, footer_note

ART = "Libro ilustrado de barrio: crema, verde botella y tomate, Young Serif. Perro de formas simples que mueve la cola, huellas que cruzan la portada, gato que asoma y parpadea y un latido que se dibuja."

PAW = '<svg class="paw" viewBox="0 0 40 40" aria-hidden="true"><ellipse cx="20" cy="27" rx="9" ry="8"/><circle cx="9" cy="16" r="4"/><circle cx="16" cy="9" r="4"/><circle cx="25" cy="9" r="4"/><circle cx="31" cy="16" r="4"/></svg>'

ICONS = {
    "paw": '<svg viewBox="0 0 64 64" aria-hidden="true"><ellipse cx="32" cy="42" rx="14" ry="12"/><circle cx="15" cy="25" r="6"/><circle cx="26" cy="14" r="6"/><circle cx="39" cy="14" r="6"/><circle cx="49" cy="25" r="6"/></svg>',
    "syringe": '<svg viewBox="0 0 64 64" aria-hidden="true" class="ln"><path d="M14 50l8-8M18 54l-8-8M22 42l20-20 6 6-20 20z"/><path d="M42 22l8-8M46 10l8 8M30 34l4 4M34 30l4 4"/></svg>',
    "bowl": '<svg viewBox="0 0 64 64" aria-hidden="true" class="ln"><path d="M8 34h48c0 10-10 18-24 18S8 44 8 34z"/><path d="M22 34c0-6 4-10 10-10s10 4 10 10"/><circle cx="26" cy="20" r="2"/><circle cx="36" cy="16" r="2"/></svg>',
}

DOG = '''<svg class="dog" viewBox="0 0 260 210" role="img" aria-label="Ilustración de un perro que mueve la cola">
  <ellipse cx="130" cy="196" rx="92" ry="9" class="sh"/>
  <g class="tail"><path d="M58 112 C 34 104, 26 80, 36 62" /></g>
  <rect x="50" y="96" width="128" height="62" rx="31" class="fur"/>
  <rect x="64" y="140" width="18" height="52" rx="9" class="fur2"/><rect x="92" y="142" width="18" height="50" rx="9" class="fur"/>
  <rect x="140" y="140" width="18" height="52" rx="9" class="fur2"/><rect x="164" y="142" width="18" height="50" rx="9" class="fur"/>
  <path d="M86 98 q10 30 0 58" class="spot"/>
  <g class="head">
    <rect x="150" y="44" width="78" height="70" rx="34" class="fur"/>
    <ellipse cx="226" cy="92" rx="22" ry="17" class="snout"/>
    <ellipse cx="243" cy="84" rx="8" ry="6" class="nose"/>
    <path d="M224 104 q8 10 18 0" class="mouth"/>
    <g class="eye"><circle cx="200" cy="72" r="6" class="nose"/><circle cx="202" cy="70" r="2" fill="#fff"/></g>
    <path d="M160 50 C 140 52, 136 86, 150 104 C 162 96, 172 70, 170 52 Z" class="ear"/>
    <path d="M150 106 h 40" class="collar"/><circle cx="182" cy="116" r="7" class="tag"/>
  </g>
</svg>'''

CAT = '''<svg class="cat" viewBox="0 0 160 80" aria-hidden="true">
  <path d="M20 80 V30 L38 6 L56 26 H104 L122 6 L140 30 V80 Z" class="catb"/>
  <g class="eyes"><ellipse cx="60" cy="50" rx="7" ry="9"/><ellipse cx="100" cy="50" rx="7" ry="9"/></g>
  <path d="M76 62 l4 4 4-4" class="catn"/>
</svg>'''


def build(b):
    paws = "".join(f'<span style="--i:{i};left:{6 + i*8.6}%;top:{78 - i*7 + (6 if i % 2 else 0)}%;--r:{58 + (i % 2)*10}deg">{PAW}</span>' for i in range(11))
    cards = "".join(f'''<li class="card rv" style="--d:{i*.12}s;--tilt:{(-2.5, 1.8, -1.2)[i]}deg;--c:var({("--tom", "--but", "--sky")[i]})">
  <span class="ic">{ICONS[s[0]]}</span><h3>{e(s[1])}</h3><p>{e(s[2])}</p></li>''' for i, s in enumerate(b["services"]))
    body = f'''
{notice(b)}
<header class="top">
  <span class="logo">Veterinae<small>Clínica Veterinària · Les Corts</small></span>
  <a class="top-cta" href="#cita">Pedir cita</a>
</header>
<main id="main">
<section class="hero">
  <div class="paws loop" aria-hidden="true">{paws}</div>
  <div class="hero-t">
    <p class="tag">Carrer de Galileu, 314</p>
    <h1><span class="ln1">Cuidamos de</span> <span class="ln2">quien te espera</span> <span class="ln3">en casa.</span></h1>
    <p class="lead">Clínica veterinaria en Les Corts. Pide la visita desde el móvil y te llaman para confirmar la hora.</p>
    <div class="ctas"><a class="btn" href="#cita">Reservar visita</a><a class="btn ln" href="tel:{b["tel"]}">Llamar · {e(b["phone"])}</a></div>
  </div>
  <div class="hero-i">{DOG}</div>
</section>
<section class="visits">
  <div class="v-h rv"><p class="tag">{e(b["services_kicker"])}</p><h2>{e(b["services_title"])}</h2><p>{e(b["services_text"])}</p></div>
  <ul class="cards">{cards}</ul>
  <svg class="ecg" viewBox="0 0 1200 80" preserveAspectRatio="none" aria-hidden="true"><path d="M0 40 H420 l18 -6 l12 6 h20 l10 -34 l14 66 l12 -40 l8 8 h40 l16 -8 l14 8 H1200"/></svg>
</section>
<section class="love">
  <div class="bubble rv"><p><span data-count="{e(b["rating"])}">{e(b["rating"])}</span> de 5</p><p class="small">con <b data-count="{e(b["reviews"])}">{e(b["reviews"])}</b> reseñas en Google</p><a href="{e(b["maps"])}" target="_blank" rel="noopener">Leer las reseñas</a></div>
</section>
<section class="book" id="cita">
  <div class="book-in rv">{CAT}{form(b, send_label="Pedir la visita")}</div>
</section>
<section class="where">
  <div class="rv"><h2>{e(b["where_title"])}</h2><p>{e(b["address"])}<br>Tel. <a href="tel:{b["tel"]}">{e(b["phone"])}</a></p><a class="btn" href="{e(b["maps"])}" target="_blank" rel="noopener">Cómo llegar</a></div>
</section>
</main>
<footer class="foot"><p>{footer_note(b)}</p></footer>
'''
    css = r"""
:root{--cr:#fbf3e6;--cr2:#f4e7d1;--gr:#1f3d34;--tom:#e2553a;--but:#f2c14e;--sky:#9cc9c0;--car:#d68a3c;--mut:#5d6b64;--focus:#e2553a}
body{background:var(--cr);color:var(--gr);font:400 18px/1.6 'Nunito',system-ui,sans-serif}
.notice{background:var(--gr);color:var(--cr);text-align:center;padding:9px 20px;font-size:14px}
.top{display:flex;justify-content:space-between;align-items:center;padding:18px clamp(16px,4vw,56px)}
.logo{font:400 30px/1 'Young Serif',serif;display:grid;gap:4px}.logo small{font:700 12px 'Nunito',sans-serif;letter-spacing:.08em;text-transform:uppercase;color:var(--mut)}
.top-cta{background:var(--but);color:var(--gr);text-decoration:none;font-weight:800;padding:12px 18px;border-radius:99px;box-shadow:0 4px 0 var(--gr);transition:transform .15s,box-shadow .15s}
.top-cta:hover{transform:translateY(2px);box-shadow:0 2px 0 var(--gr)}
.hero{position:relative;display:grid;grid-template-columns:1.15fr 1fr;align-items:center;gap:30px;padding:clamp(20px,4vw,50px) clamp(16px,4vw,56px) clamp(50px,7vw,90px);overflow:hidden}
.paws{position:absolute;inset:0;pointer-events:none}
.paws span{position:absolute;width:32px;opacity:0;transform:rotate(var(--r));animation:step 7s infinite;animation-delay:calc(var(--i)*.35s)}
.paws .paw{fill:var(--cr2)}
@keyframes step{0%{opacity:0;transform:rotate(var(--r)) scale(.4)}6%{opacity:1;transform:rotate(var(--r)) scale(1)}55%{opacity:1}75%,100%{opacity:0}}
.hero-t{position:relative}
.tag{display:inline-block;font:800 13px/1 'Nunito',sans-serif;letter-spacing:.1em;text-transform:uppercase;background:var(--gr);color:var(--cr);padding:8px 12px;border-radius:99px;margin:0 0 20px}
h1{font:400 clamp(50px,7.4vw,112px)/.98 'Young Serif',serif;margin:0;letter-spacing:-.02em}
h1>span{display:inline-block;opacity:0;transform:translateY(40px) rotate(3deg);animation:hop .9s cubic-bezier(.3,1.5,.5,1) forwards}
.ln1{animation-delay:.1s!important}.ln2{animation-delay:.25s!important;color:var(--tom)}.ln3{animation-delay:.4s!important}
@keyframes hop{to{opacity:1;transform:none}}
.lead{max-width:34ch;margin:24px 0 28px;color:var(--mut);font-size:clamp(18px,1.5vw,21px)}
.ctas{display:flex;flex-wrap:wrap;gap:12px}
.btn{display:inline-block;text-decoration:none;background:var(--tom);color:#fff;font-weight:800;padding:16px 24px;border-radius:99px;box-shadow:0 5px 0 var(--gr);transition:transform .15s,box-shadow .15s}
.btn:hover{transform:translateY(3px);box-shadow:0 2px 0 var(--gr)}
.btn.ln{background:#fff;color:var(--gr)}
.hero-i{position:relative;background:var(--but);border-radius:50% 50% 46% 54%/55% 48% 52% 45%;aspect-ratio:1;display:grid;place-items:center;animation:blob 9s ease-in-out infinite alternate}
@keyframes blob{to{border-radius:44% 56% 52% 48%/48% 56% 44% 52%}}
.dog{width:82%;overflow:visible}
.dog .fur{fill:var(--car)}.dog .fur2{fill:#bf7330}.dog .snout{fill:#f1c58e}.dog .nose{fill:var(--gr)}.dog .ear{fill:#a55f24}
.dog .spot{fill:none;stroke:#bf7330;stroke-width:10;stroke-linecap:round}
.dog .mouth{fill:none;stroke:var(--gr);stroke-width:3;stroke-linecap:round}
.dog .collar{stroke:var(--tom);stroke-width:9;stroke-linecap:round}.dog .tag{fill:var(--but);stroke:var(--gr);stroke-width:2}
.dog .sh{fill:rgba(31,61,52,.15)}
.dog .tail path{fill:none;stroke:var(--car);stroke-width:14;stroke-linecap:round}
.dog .tail{transform-box:view-box;transform-origin:58px 112px;animation:wag .32s ease-in-out infinite alternate}
@keyframes wag{from{transform:rotate(-14deg)}to{transform:rotate(22deg)}}
.dog .head{transform-box:view-box;transform-origin:180px 110px;animation:tilt 5s ease-in-out infinite}
@keyframes tilt{0%,60%,100%{transform:none}68%,86%{transform:rotate(-11deg)}}
.dog .eye{transform-box:fill-box;transform-origin:center;animation:blink 4s infinite}
@keyframes blink{0%,46%,50%,100%{transform:none}48%{transform:scaleY(.1)}}
.visits{position:relative;padding:clamp(56px,8vw,100px) clamp(16px,4vw,56px);background:#fff;border-radius:40px 40px 0 0}
.v-h{max-width:640px}
h2{font:400 clamp(38px,5vw,66px)/1.02 'Young Serif',serif;margin:0 0 12px;letter-spacing:-.015em}
.v-h p:last-child{color:var(--mut)}
.cards{list-style:none;padding:0;margin:44px 0 30px;display:grid;grid-template-columns:repeat(3,1fr);gap:22px}
.card{background:var(--c);border-radius:28px;padding:28px 26px 30px;transform:rotate(var(--tilt));transition:transform .3s cubic-bezier(.3,1.5,.5,1)}
html.js .card.rv{transform:translateY(30px) rotate(calc(var(--tilt)*3))}
html.js .card.rv.in{transform:rotate(var(--tilt))}
.card:hover,html.js .card.rv.in:hover{transform:rotate(0) translateY(-6px) scale(1.02)}
.card:nth-child(1){color:#fff}
.card h3{font:400 28px/1.1 'Young Serif',serif;margin:18px 0 8px}.card p{margin:0}
.ic{display:grid;place-items:center;width:76px;height:76px;border-radius:50%;background:rgba(255,255,255,.85)}
.ic svg{width:46px;fill:var(--gr)}.ic .ln{fill:none;stroke:var(--gr);stroke-width:4;stroke-linecap:round;stroke-linejoin:round}
.card:hover .ic svg{animation:wig .5s}
@keyframes wig{30%{transform:rotate(-12deg)}60%{transform:rotate(10deg)}}
.ecg{width:100%;height:60px}
.ecg path{fill:none;stroke:var(--tom);stroke-width:3;stroke-linejoin:round;stroke-dasharray:1400;stroke-dashoffset:1400;animation:beat 3.2s linear infinite}
@keyframes beat{0%{stroke-dashoffset:1400}70%{stroke-dashoffset:0;opacity:1}100%{stroke-dashoffset:0;opacity:0}}
.love{background:#fff;padding:10px clamp(16px,4vw,56px) clamp(60px,8vw,100px);display:grid;place-items:center}
.bubble{position:relative;background:var(--gr);color:var(--cr);border-radius:36px;padding:34px 44px;text-align:center}
.bubble::after{content:"";position:absolute;left:50%;bottom:-22px;border:14px solid transparent;border-top:18px solid var(--gr);transform:translateX(-50%)}
.bubble p{margin:0;font:400 clamp(60px,8vw,110px)/1 'Young Serif',serif}
.bubble .small{font:600 18px 'Nunito',sans-serif;margin:8px 0 14px}
.bubble a{color:var(--but);font-weight:800}
.book{padding:clamp(60px,8vw,110px) clamp(16px,4vw,56px)}
.book-in{position:relative;max-width:860px;margin:60px auto 0;background:#fff;border-radius:36px;padding:clamp(22px,4vw,48px);box-shadow:0 8px 0 var(--gr)}
.cat{position:absolute;width:130px;top:-62px;right:60px;z-index:0}
.catb{fill:var(--gr)}.cat .eyes{fill:var(--but);transform-box:fill-box;transform-origin:center;animation:blink 5s infinite .6s}
.catn{fill:none;stroke:var(--tom);stroke-width:3;stroke-linecap:round}
html.js .book-in.rv .cat{transform:translateY(60px);transition:transform .7s cubic-bezier(.3,1.5,.5,1) .5s}
html.js .book-in.in .cat{transform:none}
.f{position:relative;z-index:1}
.f-title{font:400 clamp(38px,5vw,58px)/1 'Young Serif',serif;margin:0 0 10px}
.f-text{color:var(--mut);margin:0 0 24px}
.f form{display:grid;gap:22px}
.f legend,.f-field>span{font-weight:800;margin-bottom:10px;display:block}
.f-hint{font-weight:600;color:var(--mut)}
.chip{border:2px solid var(--gr);background:#fff;border-radius:18px;padding:10px 16px;font-weight:700;transition:transform .2s cubic-bezier(.3,1.5,.5,1),background .2s}
.chip:hover{transform:translateY(-3px) rotate(-2deg)}
.chip[aria-pressed="true"]{background:var(--but);transform:rotate(-2deg);box-shadow:0 3px 0 var(--gr)}
.days .chip{min-width:64px;padding:8px}
.f-row{display:grid;grid-template-columns:1fr 1fr;gap:16px}
.f-field input{border:2px solid #d8ccb6;border-radius:18px;background:var(--cr);padding:14px 16px;font-size:17px}
.f-field input:focus{outline:none;border-color:var(--gr);background:#fff}
.f-err{color:#b8341c;font-weight:800;margin:0}
.f-send{justify-self:start;border:0;background:var(--tom);color:#fff;font:800 18px 'Nunito',sans-serif;padding:17px 30px;border-radius:99px;box-shadow:0 5px 0 var(--gr);cursor:pointer;transition:transform .15s,box-shadow .15s}
.f-send:hover{transform:translateY(3px);box-shadow:0 2px 0 var(--gr)}
.f-small{font-size:15px;color:var(--mut);margin:0}
.f-ok h3{font:400 40px 'Young Serif',serif;margin:0}
.f-act{border:2px solid var(--gr);border-radius:99px;padding:13px 20px;font-weight:800;background:#fff}
.f-main{background:var(--gr);color:var(--cr)}
.shake{animation:shake .35s}@keyframes shake{25%{transform:translateX(-7px)}75%{transform:translateX(7px)}}
.where{padding:0 clamp(16px,4vw,56px) clamp(60px,8vw,100px);text-align:center}
.where p{color:var(--mut);font-size:20px}
.foot{background:var(--gr);color:#cfd9d4;padding:26px clamp(16px,4vw,56px);font-size:14px}.foot a{color:#fff}
@media (max-width:860px){
  .hero{grid-template-columns:1fr}.hero-i{width:min(330px,86%);justify-self:center}
  .cards{grid-template-columns:1fr}.f-row{grid-template-columns:1fr}
  .cat{right:24px;width:100px;top:-48px}.book-in{margin-top:40px}
  .top-cta{padding:10px 14px;font-size:15px}.logo{font-size:24px}
}
@media (prefers-reduced-motion:reduce){h1>span{opacity:1;transform:none}.paws span{opacity:.8}}
"""
    fonts = "family=Young+Serif&family=Nunito:wght@400;600;700;800"
    return dict(fonts=fonts, css=css, body=body, theme="#1f3d34")
