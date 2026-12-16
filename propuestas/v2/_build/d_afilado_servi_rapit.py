# Servi Rapit · Dirección: "filo y chispa". Acero, negro y naranja de chispa. Inter Tight muy negra en cursiva.
# Movimiento: muela que gira y suelta chispas, titular que se corta en diagonal y se vuelve a juntar,
# secciones con bordes en bisel, tijeras que se abren y cierran.
from common import e, form, notice, footer_note

ART = "Filo y chispa: acero, negro y naranja de chispa, Inter Tight negra en cursiva. Muela que gira soltando chispas, titular que se corta en diagonal y se junta, y secciones con borde en bisel."

ICONS = {
    "scissors": '<g class="bl1"><path d="M32 34 L58 10"/><circle cx="16" cy="48" r="8"/><path d="M22 43 L32 34"/></g><g class="bl2"><path d="M32 34 L58 58" transform="translate(0 -0)"/><circle cx="16" cy="20" r="8"/><path d="M22 25 L32 34"/></g>',
    "key": '<circle cx="18" cy="32" r="10"/><path d="M28 32h28v8M48 32v6M40 32v5"/>',
    "shoe": '<path d="M6 42c0-8 4-20 10-20 4 0 6 6 12 8l18 6c6 2 12 4 12 10v4H6z"/><path d="M6 50h52"/>',
}


def build(b):
    sparks = "".join(f'<i style="--a:{a}deg;--d:{d}s;--l:{l}px"></i>' for a, d, l in
                     [(200, 0, 160), (215, .12, 200), (228, .3, 140), (190, .45, 180), (240, .2, 120), (205, .6, 220), (222, .75, 170), (196, .9, 150), (234, .52, 190), (210, .38, 230), (218, .05, 130), (186, .66, 170)])
    svcs = "".join(f'''<li class="sv rv" style="--d:{i*.1}s"><svg viewBox="0 0 64 64" aria-hidden="true" class="ic-{s[0]}">{ICONS[s[0]]}</svg><h3>{e(s[1])}</h3><p>{e(s[2])}</p></li>''' for i, s in enumerate(b["services"]))
    word = "AFILADO"
    body = f'''
{notice(b)}
<header class="top"><span class="logo">SERVI RAPIT<small>Calzado · llaves · afilado</small></span><a class="top-cta" href="#presupuesto">WhatsApp</a></header>
<main id="main">
<section class="hero">
  <div class="hero-t">
    <p class="k">Gran Via, 685 · esquina Nàpols</p>
    <h1 aria-label="Afilado, llaves y calzado"><span class="cut" aria-hidden="true"><span class="a">{word}</span><span class="b">{word}</span></span><span class="sub" aria-hidden="true">llaves y calzado</span></h1>
    <p class="lead">Tijeras, cuchillos y herramientas con el filo gastado. También copias de llaves y arreglos de calzado. Cuéntanos qué traes.</p>
    <div class="ctas"><a class="btn" href="#presupuesto">Presupuesto por WhatsApp</a><a class="btn ghost" href="tel:{b["tel"]}">{e(b["phone"])}</a></div>
  </div>
  <div class="grind" aria-hidden="true"><div class="wheel loop"></div><div class="sparks">{sparks}</div><div class="blade"></div></div>
</section>
<section class="svc">
  <div class="s-h rv"><h2>{e(b["services_title"])}</h2><p>{e(b["services_text"])}</p></div>
  <ul class="svs">{svcs}</ul>
</section>
<section class="rate"><div class="rv"><p class="big"><span data-count="{e(b["rating"])}">{e(b["rating"])}</span><small> / 5</small></p><p>{e(b["reviews"])} reseñas en Google. <a href="{e(b["maps"])}" target="_blank" rel="noopener">Leerlas</a></p></div></section>
<section class="quote" id="presupuesto"><div class="q rv">{form(b)}</div></section>
<section class="where"><div class="rv"><h2>{e(b["where_title"])}</h2><p>{e(b["address"])} · <a href="tel:{b["tel"]}">{e(b["phone"])}</a></p><a class="btn" href="{e(b["maps"])}" target="_blank" rel="noopener">Cómo llegar</a></div></section>
</main>
<footer class="foot"><p>{footer_note(b)}</p></footer>
'''
    css = r"""
:root{--steel:#d6d9dc;--steel2:#b9bec3;--ink:#0d0d0d;--sp:#ff6a13;--sp2:#ffb347;--mut:#4b5056;--focus:#ff6a13}
body{background:var(--steel);color:var(--ink);font:400 17px/1.55 'Inter Tight',system-ui,sans-serif;
  background-image:repeating-linear-gradient(90deg,rgba(255,255,255,.18) 0 1px,transparent 1px 3px)}
.notice{background:var(--ink);color:#e9ebed;text-align:center;padding:9px 20px;font-size:13.5px}.notice strong{color:var(--sp2)}
.top{display:flex;justify-content:space-between;align-items:center;padding:16px clamp(16px,4vw,56px)}
.logo{font:900 italic 26px/1 'Inter Tight',sans-serif;letter-spacing:-.04em;display:grid;gap:4px}.logo small{font:500 13px 'Inter Tight',sans-serif;font-style:normal;letter-spacing:0;color:var(--mut)}
.top-cta{background:var(--ink);color:#fff;text-decoration:none;font-weight:700;padding:10px 16px;clip-path:polygon(10px 0,100% 0,calc(100% - 10px) 100%,0 100%)}
.hero{display:grid;grid-template-columns:1.3fr .7fr;gap:20px;align-items:center;padding:clamp(20px,4vw,50px) clamp(16px,4vw,56px) clamp(70px,9vw,120px);background:var(--ink);color:#fff;clip-path:polygon(0 0,100% 0,100% calc(100% - 70px),0 100%)}
.k{color:var(--sp2);font-weight:600;margin:0 0 14px}
h1{margin:0;font:900 italic clamp(70px,12vw,190px)/.85 'Inter Tight',sans-serif;letter-spacing:-.025em}
.cut{display:grid;position:relative}
.cut span{grid-area:1/1}
.cut .a{clip-path:polygon(0 0,100% 0,100% 38%,0 62%);animation:slA 1.4s .3s cubic-bezier(.7,0,.2,1) both}
.cut .b{clip-path:polygon(0 62%,100% 38%,100% 100%,0 100%);color:#fff;animation:slB 1.4s .3s cubic-bezier(.7,0,.2,1) both}
@keyframes slA{0%{transform:translate(-.2em,-.05em)}40%{transform:translate(-.2em,-.05em)}100%{transform:none}}
@keyframes slB{0%{transform:translate(.2em,.05em)}40%{transform:translate(.2em,.05em)}100%{transform:none}}
.cut::after{content:"";position:absolute;left:-2%;right:-2%;top:50%;height:3px;background:#fff;transform:rotate(-7deg) scaleX(0);animation:slash .5s .1s cubic-bezier(.7,0,.2,1),gone .4s 1.3s forwards;transform-origin:left}
@keyframes slash{to{transform:rotate(-7deg) scaleX(1)}}@keyframes gone{from{transform:rotate(-7deg) scaleX(1)}to{transform:rotate(-7deg) scaleX(1);opacity:0}}
.cut::before{content:"";position:absolute;left:0;right:0;bottom:-.04em;height:.07em;background:var(--sp);transform:skewX(-20deg)}
.sub{display:block;font-size:.36em;letter-spacing:-.01em;color:#c9cdd1;margin-top:.12em}
.lead{max-width:42ch;color:#c9cdd1;margin:24px 0 28px}
.ctas{display:flex;flex-wrap:wrap;gap:12px}
.btn{text-decoration:none;background:var(--sp);color:#0d0d0d;font-weight:800;padding:16px 26px;clip-path:polygon(12px 0,100% 0,calc(100% - 12px) 100%,0 100%);transition:background .2s,transform .2s}
.btn:hover{background:var(--sp2);transform:translateX(4px)}
.btn.ghost{background:#fff}
.grind{position:relative;justify-self:center;width:min(320px,80vw);aspect-ratio:1}
.wheel{position:absolute;inset:8%;border-radius:50%;background:repeating-conic-gradient(#5d6166 0 3deg,#7a7f85 3deg 7deg,#4b4f54 7deg 10deg);box-shadow:inset 0 0 0 18px #2b2d30,inset 0 0 0 30px #8d9298,0 0 0 4px #000;animation:spin .9s linear infinite}
.wheel::after{content:"";position:absolute;inset:40%;border-radius:50%;background:#1b1c1e;box-shadow:0 0 0 6px #aaa}
@keyframes spin{to{transform:rotate(360deg)}}
.blade{position:absolute;left:-30%;top:4%;width:80%;height:26px;background:linear-gradient(#f2f4f6,#9ea4aa);clip-path:polygon(0 0,100% 30%,100% 100%,0 100%);transform:rotate(-18deg);box-shadow:0 2px 0 #000}
.sparks{position:absolute;left:28%;top:14%}
.sparks i{position:absolute;width:3px;height:16px;border-radius:2px;background:linear-gradient(var(--sp2),var(--sp));transform:rotate(var(--a)) translateY(0);opacity:0;animation:spark .7s var(--d) linear infinite}
@keyframes spark{0%{opacity:1;transform:rotate(var(--a)) translateY(0)}100%{opacity:0;transform:rotate(var(--a)) translateY(var(--l))}}
.svc{padding:clamp(30px,5vw,60px) clamp(16px,4vw,56px) clamp(56px,8vw,100px)}
h2{font:900 italic clamp(40px,5.6vw,82px)/.92 'Inter Tight',sans-serif;letter-spacing:-.02em;margin:0 0 12px}
.s-h p{color:var(--mut)}
.svs{list-style:none;padding:0;margin:40px 0 0;display:grid;grid-template-columns:repeat(3,1fr);gap:0}
.sv{background:#fff;padding:30px 30px 34px;clip-path:polygon(0 0,100% 0,100% 100%,0 100%);border-left:2px solid var(--ink);transition:background .25s,color .25s}
.sv:first-child{border-left:0}
.sv:hover{background:var(--ink);color:#fff}.sv:hover p{color:#c9cdd1}.sv:hover svg *{stroke:var(--sp)}
.sv svg{width:64px;margin-bottom:18px;overflow:visible}
.sv svg *{fill:none;stroke:var(--ink);stroke-width:3.5;stroke-linecap:round;stroke-linejoin:round}
.ic-scissors .bl1,.ic-scissors .bl2{transform-box:view-box;transform-origin:32px 34px}
.sv:hover .ic-scissors .bl1,.sv.in .ic-scissors .bl1{animation:snip1 .5s 2}
.sv:hover .ic-scissors .bl2,.sv.in .ic-scissors .bl2{animation:snip2 .5s 2}
@keyframes snip1{50%{transform:rotate(14deg)}}@keyframes snip2{50%{transform:rotate(-14deg)}}
.sv h3{font:900 italic 28px/1 'Inter Tight',sans-serif;letter-spacing:-.015em;margin:0 0 8px}.sv p{margin:0;color:var(--mut)}
.rate{background:var(--sp);padding:clamp(70px,9vw,120px) clamp(16px,4vw,56px) clamp(100px,12vw,160px);clip-path:polygon(0 50px,100% 0,100% calc(100% - 50px),0 100%)}
.big{font:900 italic clamp(120px,19vw,260px)/.8 'Inter Tight',sans-serif;letter-spacing:-.07em;margin:0 0 .15em}.big small{font-size:.25em;letter-spacing:-.02em}
.rate a{color:var(--ink);font-weight:800}
.quote{padding:clamp(40px,6vw,80px) clamp(16px,4vw,56px)}
.q{max-width:880px;margin:0 auto;background:#fff;padding:clamp(24px,4vw,48px);clip-path:polygon(0 0,calc(100% - 40px) 0,100% 40px,100% 100%,40px 100%,0 calc(100% - 40px))}
.f-title{font:900 italic clamp(34px,4.6vw,56px)/.95 'Inter Tight',sans-serif;letter-spacing:-.02em;margin:0 0 10px}
.f-text{color:var(--mut);margin:0 0 24px}
.f form{display:grid;gap:20px}
.f legend,.f-field>span{font-weight:800;margin-bottom:10px;display:block}
.chip{border:2px solid var(--ink);background:#fff;padding:10px 16px;font-weight:700;clip-path:polygon(8px 0,100% 0,calc(100% - 8px) 100%,0 100%);transition:background .15s,color .15s}
.chip:hover{background:var(--steel)}
.chip[aria-pressed="true"]{background:var(--ink);color:#fff}
.f-field input,.f-field textarea{border:2px solid var(--steel2);padding:13px 14px;font-size:17px;background:#f4f5f6;border-radius:0}
.f-field input:focus,.f-field textarea:focus{outline:none;border-color:var(--sp);background:#fff}
.f-err{color:#b3261e;font-weight:800;margin:0}
.f-send{justify-self:start;border:0;background:var(--sp);color:var(--ink);font:900 italic 20px 'Inter Tight',sans-serif;padding:17px 30px;cursor:pointer;clip-path:polygon(12px 0,100% 0,calc(100% - 12px) 100%,0 100%);transition:background .2s}
.f-send:hover{background:var(--sp2)}
.f-small{font-size:14px;color:var(--mut);margin:0}
.f-ok h3{font:900 italic 38px 'Inter Tight',sans-serif;letter-spacing:-.04em;margin:0}
.f-act{border:2px solid var(--ink);padding:12px 18px;font-weight:800;background:#fff}
.f-main{background:#1f8a4c;border-color:#1f8a4c;color:#fff}
.shake{animation:shake .35s}@keyframes shake{25%{transform:translateX(-7px)}75%{transform:translateX(7px)}}
.where{padding:0 clamp(16px,4vw,56px) clamp(60px,8vw,100px)}
.where p{color:var(--mut)}
.foot{background:var(--ink);color:#b9bec3;padding:24px clamp(16px,4vw,56px);font-size:14px}.foot a{color:#fff}
@media (max-width:860px){.hero{grid-template-columns:1fr}.grind{width:200px;order:-1}.svs{grid-template-columns:1fr}.sv{border-left:0;border-top:2px solid var(--ink)}.sv:first-child{border-top:0}}
@media (prefers-reduced-motion:reduce){.sparks{display:none}.cut::after{display:none}}
"""
    fonts = "family=Inter+Tight:ital,wght@0,400;0,500;0,600;0,700;0,800;1,800;1,900"
    return dict(fonts=fonts, css=css, body=body, theme="#0d0d0d")
