# Arts-kromia · Dirección: "carta de colores y rodillo". Pared blanca, tinta y cuatro pinturas.
# Archivo ancho + Caveat (notas a mano del pintor). Movimiento: rodillo que pinta la franja del titular,
# abanico de muestras que se abre con el scroll, gotas que caen, y al pulsar una muestra se repinta la pared.
from common import e, form, notice, footer_note

ART = "Carta de colores y rodillo: pared blanca y cuatro pinturas, Archivo ancho con notas a mano. Un rodillo pinta la franja del titular, el abanico de muestras se abre con el scroll y pulsar una muestra repinta la pared."

COLORS = [("Azul Mediterráneo", "#2a6f97", "#fff"), ("Ocre", "#e3a72f", "#1c1c1c"), ("Salvia", "#8fa88a", "#1c1c1c"), ("Rosa empolvado", "#e7a6a1", "#1c1c1c"), ("Blanco roto", "#f3eee3", "#1c1c1c")]


def build(b):
    fan = "".join(f'<button type="button" class="chipc" style="--c:{c};--t:{t};--k:{i}" data-c="{c}" data-t="{t}" aria-pressed="{str(i==0).lower()}"><span>{e(n)}</span></button>' for i, (n, c, t) in enumerate(COLORS))
    svcs = "".join(f'''<li class="sv rv" style="--d:{i*.1}s;--c:{COLORS[i][1]}"><span class="sw" aria-hidden="true"></span><h3>{e(s[1])}</h3><p>{e(s[2])}</p></li>''' for i, s in enumerate(b["services"]))
    drips = "".join(f'<i style="--x:{x}%;--h:{h}px;--dl:{dl}s"></i>' for x, h, dl in [(8, 60, .2), (19, 110, .6), (33, 40, 1.1), (51, 90, .4), (64, 140, .9), (79, 70, .1), (91, 100, .7)])
    body = f'''
{notice(b)}
<header class="top"><span class="logo">ARTS-KROMIA<small>Pintores · Gràcia</small></span><a class="top-cta" href="#presupuesto">Presupuesto</a></header>
<main id="main">
<section class="hero" id="wall" style="--wall:#2a6f97;--wt:#fff">
  <div class="hero-t">
    <p class="hand">Carrer del Progrés, 17 ✎</p>
    <h1><span class="l1">Paredes limpias</span><span class="band"><span class="paint">y con color.</span></span></h1>
    <svg class="roller" viewBox="0 0 120 160" aria-hidden="true"><rect x="10" y="10" width="100" height="40" rx="18" class="rl"/><path d="M110 30 h6 v40 h-56 v20" class="hd"/><rect x="52" y="90" width="16" height="64" rx="6" class="gr"/></svg>
    <p class="lead">Pintura de pisos y locales, con la pared bien preparada antes. Cuéntanos qué quieres pintar.</p>
    <div class="ctas"><a class="btn" href="#presupuesto">Pedir presupuesto</a><a class="btn ghost" href="tel:{b["tel"]}">{e(b["phone"])}</a></div>
  </div>
  <div class="fan-w">
    <p class="hand small">Prueba un color en la pared ↓</p>
    <div class="fan" data-scroll role="group" aria-label="Muestras de color: pulsa una para pintar la portada">{fan}</div>
  </div>
</section>
<div class="drips" aria-hidden="true">{drips}</div>
<section class="svc">
  <div class="s-h rv"><h2>De la pared al último repaso.</h2><p>{e(b["services_text"])}</p></div>
  <ul class="svs">{svcs}</ul>
  <p class="hand note rv">Nota de diseño: aún no tienen reseñas en Google; aquí irían cuando las haya.</p>
</section>
<section class="quote" id="presupuesto"><div class="q rv">{form(b)}</div></section>
<section class="where"><div class="rv"><h2>{e(b["where_title"])}</h2><p>{e(b["address"])} · <a href="tel:{b["tel"]}">{e(b["phone"])}</a></p><a class="btn" href="{e(b["maps"])}" target="_blank" rel="noopener">Cómo llegar</a></div></section>
</main>
<footer class="foot"><p>{footer_note(b)}</p></footer>
'''
    css = r"""
:root{--white:#fbfaf7;--ink:#1c1c1c;--mut:#5e5b55;--blue:#2a6f97;--ochre:#e3a72f;--focus:#e3a72f}
body{background:var(--white);color:var(--ink);font:400 17px/1.6 'Archivo',system-ui,sans-serif}
.notice{background:var(--ink);color:#fff;text-align:center;padding:9px 20px;font-size:13.5px}
.top{display:flex;justify-content:space-between;align-items:center;padding:16px clamp(16px,4vw,56px)}
.logo{font:800 clamp(18px,5.4vw,24px)/1 'Archivo',sans-serif;font-stretch:125%;letter-spacing:-.01em;display:grid;gap:4px}.logo small{font:400 13px 'Archivo',sans-serif;font-stretch:100%;color:var(--mut)}
.top-cta{white-space:nowrap;text-decoration:none;font-weight:700;background:var(--ochre);padding:10px 16px;border-radius:40px 40px 40px 6px}
.hand{font:600 24px/1.1 'Caveat',cursive;color:var(--mut);margin:0 0 14px}
.hero{display:grid;grid-template-columns:1.35fr .65fr;gap:30px;align-items:center;padding:clamp(30px,5vw,60px) clamp(16px,4vw,56px)}
.hero-t{position:relative}
h1{font:800 clamp(36px,8vw,124px)/.92 'Archivo',sans-serif;font-stretch:125%;letter-spacing:-.025em;margin:0}
h1 span{display:block}
.band{position:relative;width:max-content;max-width:100%;padding:0 .12em;margin-left:-.12em}
.band::before{content:"";position:absolute;inset:.08em 0 .02em;background:var(--wall);border-radius:6px 30px 10px 24px;transform-origin:left;transform:scaleX(0);animation:roll 1.3s .5s cubic-bezier(.6,0,.3,1) forwards;transition:background .8s}
.paint{white-space:nowrap;position:relative;color:var(--wt);transition:color .8s}
@keyframes roll{to{transform:scaleX(1)}}
.roller{position:absolute;width:clamp(60px,7vw,100px);top:clamp(30px,7vw,110px);left:0;animation:rollmove 1.3s .5s cubic-bezier(.6,0,.3,1) forwards;opacity:0}
.roller .rl{fill:var(--wall);stroke:var(--ink);stroke-width:4;transition:fill .8s}.roller .hd{fill:none;stroke:var(--ink);stroke-width:5;stroke-linejoin:round}.roller .gr{fill:var(--ink)}
@keyframes rollmove{0%{opacity:1;transform:translateX(0)}90%{opacity:1}100%{opacity:0;transform:translateX(min(70vw,900px))}}
.lead{max-width:40ch;color:var(--mut);margin:24px 0 28px}
.ctas{display:flex;flex-wrap:wrap;gap:12px}
.btn{text-decoration:none;background:var(--ink);color:#fff;font-weight:700;padding:16px 24px;border-radius:40px 40px 40px 8px;transition:background .3s,transform .2s}
.btn:hover{background:var(--wall,var(--blue));transform:translateY(-2px)}
.btn.ghost{background:transparent;color:var(--ink);box-shadow:inset 0 0 0 2px var(--ink)}
.btn.ghost:hover{color:#fff}
.fan-w{justify-self:center}
.small{font-size:22px;text-align:center}
.fan{position:relative;width:200px;height:300px}
.chipc{position:absolute;left:40px;top:0;width:120px;height:260px;border:0;border-radius:10px;background:var(--c);transform-origin:50% 92%;cursor:pointer;
  transform:rotate(calc((var(--k) - 2)*var(--p,1)*16deg));transition:transform .5s cubic-bezier(.3,1.4,.5,1),box-shadow .2s;box-shadow:0 10px 20px -12px rgba(0,0,0,.5),inset 0 -52px 0 #fff;display:flex;align-items:flex-end;padding:0 10px 12px}
.chipc span{font:600 12px/1.2 'Archivo',sans-serif;color:var(--ink);text-align:left}
.chipc:hover{transform:rotate(calc((var(--k) - 2)*var(--p,1)*16deg)) translateY(-14px)}
.chipc[aria-pressed="true"]{box-shadow:0 0 0 3px var(--ink),inset 0 -52px 0 #fff}
.drips{position:relative;height:26px;background:var(--wall-c,#2a6f97);transition:background .8s}
.drips i{position:absolute;left:var(--x);top:20px;width:16px;height:0;border-radius:0 0 10px 10px;background:inherit;background:var(--wall-c,#2a6f97);animation:drip 2.6s var(--dl) cubic-bezier(.5,0,.2,1) forwards;transition:background .8s}
.drips i::after{content:"";position:absolute;left:-1px;bottom:-12px;width:18px;height:18px;border-radius:50%;background:inherit}
@keyframes drip{to{height:var(--h)}}
.svc{padding:clamp(120px,14vw,190px) clamp(16px,4vw,56px) clamp(50px,7vw,90px)}
h2{font:800 clamp(40px,5.6vw,80px)/.95 'Archivo',sans-serif;font-stretch:125%;letter-spacing:-.025em;margin:0 0 12px}
.s-h p{color:var(--mut)}
.svs{list-style:none;padding:0;margin:40px 0 0;display:grid;grid-template-columns:repeat(3,1fr);gap:22px}
.sv{border:2px solid var(--ink);border-radius:10px;padding:0 0 24px;overflow:hidden;background:#fff}
.sw{display:block;height:120px;background:var(--c);margin-bottom:20px;clip-path:inset(0 100% 0 0);transition:clip-path 1.1s cubic-bezier(.6,0,.3,1) .3s}
.sv.in .sw{clip-path:inset(0 0 0 0)}
.sv h3{font:800 24px/1.1 'Archivo',sans-serif;font-stretch:115%;margin:0 22px 6px}.sv p{margin:0 22px;color:var(--mut)}
.note{margin-top:30px;font-size:24px}
.quote{padding:clamp(40px,6vw,80px) clamp(16px,4vw,56px)}
.q{max-width:880px;margin:0 auto;background:#fff;border:2px solid var(--ink);border-radius:10px;padding:clamp(22px,4vw,46px);box-shadow:12px 12px 0 var(--wall-c,#2a6f97);transition:box-shadow .8s}
.f-title{font:800 clamp(34px,4.6vw,56px)/1 'Archivo',sans-serif;font-stretch:125%;letter-spacing:-.025em;margin:0 0 10px}
.f-text{color:var(--mut);margin:0 0 24px}
.f form{display:grid;gap:20px}
.f legend,.f-field>span{font-weight:700;margin-bottom:10px;display:block}
.chip{border:2px solid var(--ink);background:#fff;border-radius:40px 40px 40px 6px;padding:10px 16px;font-weight:600;transition:background .2s,color .2s}
.chip[aria-pressed="true"]{background:var(--ochre)}
.chip:hover{background:#f6efe0}
.f-field input,.f-field textarea{border:2px solid #d4d0c6;border-radius:10px;padding:13px 14px;font-size:17px}
.f-field input:focus,.f-field textarea:focus{outline:none;border-color:var(--ink)}
.f-err{color:#b3261e;font-weight:700;margin:0}
.f-send{justify-self:start;border:0;background:var(--ink);color:#fff;font:700 17px 'Archivo',sans-serif;padding:17px 26px;border-radius:40px 40px 40px 8px;cursor:pointer;background-image:linear-gradient(var(--ochre),var(--ochre));background-size:0 100%;background-repeat:no-repeat;transition:background-size .5s,color .3s}
.f-send:hover{background-size:100% 100%;color:var(--ink)}
.f-small{font-size:14px;color:var(--mut);margin:0}
.f-ok h3{font:800 34px 'Archivo',sans-serif;font-stretch:125%;margin:0}
.f-act{border:2px solid var(--ink);border-radius:40px;padding:12px 18px;font-weight:700;background:#fff}
.f-main{background:#1f8a4c;border-color:#1f8a4c;color:#fff}
.shake{animation:shake .35s}@keyframes shake{25%{transform:translateX(-7px)}75%{transform:translateX(7px)}}
.where{padding:0 clamp(16px,4vw,56px) clamp(60px,8vw,100px)}
.where p{color:var(--mut)}
.foot{background:var(--ink);color:#c9c5bb;padding:24px clamp(16px,4vw,56px);font-size:14px}.foot a{color:#fff}
@media (max-width:860px){.hero{grid-template-columns:1fr}.svs{grid-template-columns:1fr}.fan{transform:scale(.8);margin:-20px auto -40px}.band{width:auto}}
@media (prefers-reduced-motion:reduce){.band::before{transform:none}.roller{display:none}.drips i{height:var(--h)}}
"""
    js = r"""
(()=>{const w=document.getElementById('wall'),btns=[...document.querySelectorAll('.chipc')];
btns.forEach(b=>b.addEventListener('click',()=>{w.style.setProperty('--wall',b.dataset.c);w.style.setProperty('--wt',b.dataset.t);
document.documentElement.style.setProperty('--wall-c',b.dataset.c);btns.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));}));})();
"""
    fonts = "family=Archivo:wdth,wght@100..125,400..800&family=Caveat:wght@600"
    return dict(fonts=fonts, css=css, body=body, js=js, theme="#1c1c1c")
