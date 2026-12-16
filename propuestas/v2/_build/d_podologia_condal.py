# Centro Podológico Condal · Dirección: "mapa de presiones". Hielo clínico, azul marino y una escala
# térmica de verde agua a coral. DM Serif Display + DM Sans. Movimiento: planta del pie hecha de puntos
# cuya presión recorre la pisada (talón → dedos), huellas que avanzan con el scroll, pasos escalonados.
import math
from common import e, form, notice, footer_note

ART = "Mapa de presiones: azul hielo, marino y escala de verde agua a coral, DM Serif. Una planta del pie hecha de puntos donde la presión recorre la pisada y huellas que avanzan con el scroll."


def inside(x, y):
    def ell(cx, cy, rx, ry):
        return ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1
    if x < -6 and -46 < y < 22 and not ell(0, 50, 38, 30):
        return False  # arco interno: no apoya
    return (ell(2, -72, 30, 36) or ell(10, -12, 26, 54) or ell(2, 48, 40, 30) or
            ((x + 20) ** 2 + (y - 92) ** 2 <= 15 ** 2) or ((x - 4) ** 2 + (y - 97) ** 2 <= 9 ** 2) or
            ((x - 19) ** 2 + (y - 92) ** 2 <= 8 ** 2) or ((x - 31) ** 2 + (y - 84) ** 2 <= 7 ** 2) or
            ((x - 40) ** 2 + (y - 73) ** 2 <= 6 ** 2))


def foot():
    dots = []
    s = 6.4
    y = -112.0
    while y <= 112:
        x = -50.0
        while x <= 54:
            if inside(x, y):
                dots.append(f'<circle cx="{x+60:.1f}" cy="{120-y:.1f}" r="2.2" data-y="{y:.0f}" data-x="{x:.0f}"/>')
            x += s
        y += s
    return f'''<svg class="sole" viewBox="0 0 120 240" role="img" aria-label="Mapa de presiones de una pisada, ilustrativo: el apoyo pasa del talón a los dedos">{"".join(dots)}</svg>'''


PRINT = '<svg viewBox="0 0 30 64" aria-hidden="true"><ellipse cx="15" cy="48" rx="9" ry="11"/><ellipse cx="16" cy="22" rx="11" ry="15"/><circle cx="8" cy="4" r="3.6"/><circle cx="15" cy="3" r="2.6"/><circle cx="21" cy="5" r="2.3"/><circle cx="26" cy="9" r="2"/></svg>'


def build(b):
    steps = "".join(f'''<li class="st rv" style="--d:{i*.12}s;--i:{i}"><span class="st-n">Paso {i+1}</span><h3>{e(s[1])}</h3><p>{e(s[2])}</p></li>''' for i, s in enumerate(b["services"]))
    prints = "".join(f'<span style="--i:{i};left:{4+i*8.8}%;top:{(i%2)*34}px" class="{"r" if i%2 else "l"}">{PRINT}</span>' for i, _ in enumerate(range(11)))
    body = f'''
{notice(b)}
<header class="top"><span class="logo">Condal<small>Centro Podológico · Sant Martí</small></span><a class="top-cta" href="#cita">Pedir cita</a></header>
<main id="main">
<section class="hero">
  <div class="hero-t">
    <p class="eyebrow">Podología en la Gran Via, 929</p>
    <h1><span>Pies sanos,</span><span>paso a paso.</span></h1>
    <p class="lead">Si te duele al andar, al calzarte o al final del día, empieza por una visita. Se mira cómo pisas y qué te molesta.</p>
    <div class="ctas"><a class="btn" href="#cita">Pedir cita online</a><a class="btn ghost" href="tel:{b["tel"]}">{e(b["phone"])}</a></div>
  </div>
  <figure class="map">
    {foot()}
    <figcaption><span class="scale" aria-hidden="true"></span><span>Menos apoyo</span><span>Más apoyo</span></figcaption>
    <p class="phase" aria-hidden="true">Fase: <b>talón</b></p>
  </figure>
</section>
<section class="walk" data-scroll aria-hidden="true"><div class="prints">{prints}</div></section>
<section class="steps">
  <div class="s-h rv"><p class="eyebrow">{e(b["services_kicker"])}</p><h2>{e(b["services_title"])}</h2><p>{e(b["services_text"])}</p></div>
  <ol class="sts">{steps}</ol>
</section>
<section class="num">
  <div class="rv"><p><b data-count="{e(b["rating"])}">{e(b["rating"])}</b> de valoración media en Google, con <b data-count="{e(b["reviews"])}">{e(b["reviews"])}</b> reseñas.</p><a href="{e(b["maps"])}" target="_blank" rel="noopener">Ver en Google Maps</a></div>
</section>
<section class="book" id="cita"><div class="card rv">{form(b)}</div></section>
<section class="where"><div class="rv"><h2>{e(b["where_title"])}</h2><p>{e(b["address"])} · <a href="tel:{b["tel"]}">{e(b["phone"])}</a></p><a class="btn" href="{e(b["maps"])}" target="_blank" rel="noopener">Cómo llegar</a></div></section>
</main>
<footer class="foot"><p>{footer_note(b)}</p></footer>
'''
    css = r"""
:root{--ice:#edf3f6;--navy:#13233a;--mut:#53647a;--teal:#5fb7a6;--yel:#f2c14e;--cor:#ef6f4c;--red:#c8323a;--focus:#ef6f4c}
body{background:var(--ice);color:var(--navy);font:400 17px/1.6 'DM Sans',system-ui,sans-serif}
.notice{background:#fff;border-bottom:1px solid #d4dee6;text-align:center;padding:9px 20px;font-size:13.5px}
.top{display:flex;justify-content:space-between;align-items:center;padding:18px clamp(16px,4vw,56px)}
.logo{font:400 30px/1 'DM Serif Display',serif;display:grid;gap:4px}.logo small{font:500 12px 'DM Sans',sans-serif;color:var(--mut);letter-spacing:.04em}
.top-cta{background:var(--navy);color:#fff;text-decoration:none;padding:11px 18px;border-radius:12px;font-weight:600}
.hero{display:grid;grid-template-columns:1.2fr .8fr;gap:30px;align-items:center;padding:clamp(20px,4vw,50px) clamp(16px,4vw,56px) clamp(40px,6vw,70px)}
.eyebrow{font-weight:600;font-size:14px;color:var(--cor);margin:0 0 14px;letter-spacing:.02em}
h1{font:400 clamp(52px,8.6vw,132px)/.92 'DM Serif Display',serif;margin:0;letter-spacing:-.02em}
h1 span{display:block;opacity:0;animation:walkin 1s cubic-bezier(.2,.7,.2,1) forwards}
h1 span:nth-child(2){animation-delay:.25s;padding-left:.25em;font-style:italic;color:var(--cor)}
@keyframes walkin{from{opacity:0;transform:translateX(-.3em)}to{opacity:1;transform:none}}
.lead{max-width:38ch;color:var(--mut);margin:26px 0 28px;font-size:clamp(17px,1.4vw,20px)}
.ctas{display:flex;gap:12px;flex-wrap:wrap}
.btn{text-decoration:none;background:var(--cor);color:#fff;padding:16px 24px;border-radius:14px;font-weight:700;transition:transform .2s,box-shadow .2s;box-shadow:0 10px 24px -12px rgba(239,111,76,.8)}
.btn:hover{transform:translateY(-2px)}
.btn.ghost{background:#fff;color:var(--navy);box-shadow:inset 0 0 0 2px var(--navy)}
.map{margin:0;justify-self:center;background:#fff;border-radius:200px 200px 32px 32px;padding:34px 40px 22px;box-shadow:0 30px 60px -40px rgba(19,35,58,.5);width:min(330px,100%)}
.sole{width:100%;height:auto}
.sole circle{fill:#dfe8ee}
.map figcaption{display:grid;grid-template-columns:1fr 1fr;gap:6px 10px;font-size:12px;color:var(--mut);margin-top:16px}
.map figcaption span:nth-child(3){text-align:right}
.scale{grid-column:1/-1;height:8px;border-radius:9px;background:linear-gradient(90deg,#dfe8ee,var(--teal),var(--yel),var(--cor),var(--red))}
.phase{text-align:center;font-size:13px;margin:10px 0 0;color:var(--mut)}.phase b{color:var(--navy)}
.walk{height:120px;position:relative;overflow:hidden;background:#fff;border-block:1px solid #d4dee6}
.prints{position:absolute;inset:24px 0}
.prints span{position:absolute;width:26px;opacity:calc((var(--p,0)*14 - var(--i)) );transform:rotate(90deg)}
.prints span svg{fill:#b8c6d3}
.prints .r{transform:rotate(90deg) scaleX(-1)}
.steps{padding:clamp(56px,8vw,100px) clamp(16px,4vw,56px)}
.s-h{max-width:640px}
h2{font:400 clamp(40px,5.4vw,74px)/1 'DM Serif Display',serif;margin:0 0 12px;letter-spacing:-.02em}
.s-h p:last-child{color:var(--mut)}
.sts{list-style:none;padding:0;margin:44px 0 0;display:grid;grid-template-columns:repeat(3,1fr);gap:20px;align-items:end}
.st{background:#fff;border-radius:22px;padding:28px 26px;margin-bottom:calc(var(--i)*-48px);border-top:6px solid var(--teal)}
.st:nth-child(2){border-color:var(--yel)}.st:nth-child(3){border-color:var(--cor)}
.sts{padding-bottom:96px}
.st-n{font-size:13px;font-weight:700;color:var(--mut);letter-spacing:.06em;text-transform:uppercase}
.st h3{font:400 30px/1.1 'DM Serif Display',serif;margin:8px 0}.st p{margin:0;color:var(--mut)}
.num{background:var(--navy);color:#fff;padding:clamp(56px,7vw,90px) clamp(16px,4vw,56px)}
.num p{font:400 clamp(30px,4vw,54px)/1.2 'DM Serif Display',serif;margin:0 0 18px;max-width:22ch}
.num b{font-weight:400;color:var(--yel)}
.num a{color:#fff;font-weight:600}
.book{padding:clamp(56px,8vw,100px) clamp(16px,4vw,56px)}
.card{max-width:880px;margin:0 auto;background:#fff;border-radius:28px;padding:clamp(22px,4vw,48px);box-shadow:0 30px 60px -40px rgba(19,35,58,.45)}
.f-title{font:400 clamp(38px,5vw,58px)/1 'DM Serif Display',serif;margin:0 0 10px}
.f-text{color:var(--mut);margin:0 0 24px}
.f form{display:grid;gap:22px}
.f legend,.f-field>span{font-weight:700;margin-bottom:10px;display:block;font-size:15px}
.f-hint{font-weight:400;color:var(--mut)}
.chip{background:var(--ice);border:0;border-radius:12px;padding:11px 16px;font-weight:600;box-shadow:inset 0 0 0 1.5px #c7d4de;transition:box-shadow .2s,background .2s,color .2s}
.chip:hover{box-shadow:inset 0 0 0 2px var(--navy)}
.chip[aria-pressed="true"]{background:var(--navy);color:#fff;box-shadow:none}
.days .chip{min-width:62px;padding:8px}
.f-row{display:grid;grid-template-columns:1fr 1fr;gap:16px}
.f-field input{border:0;border-radius:12px;background:var(--ice);padding:14px 16px;font-size:17px;box-shadow:inset 0 0 0 1.5px #c7d4de}
.f-field input:focus{outline:none;box-shadow:inset 0 0 0 2px var(--navy);background:#fff}
.f-err{color:var(--red);font-weight:700;margin:0}
.f-send{justify-self:start;border:0;background:var(--cor);color:#fff;font-weight:700;font-size:17px;padding:17px 30px;border-radius:14px;cursor:pointer;transition:transform .2s}
.f-send:hover{transform:translateY(-2px)}
.f-small{font-size:14px;color:var(--mut);margin:0}
.f-ok h3{font:400 40px 'DM Serif Display',serif;margin:0}
.f-act{border:0;border-radius:12px;padding:13px 18px;font-weight:700;background:var(--ice);box-shadow:inset 0 0 0 1.5px var(--navy)}
.f-main{background:#1f9d55;color:#fff;box-shadow:none}
.shake{animation:shake .35s}@keyframes shake{25%{transform:translateX(-7px)}75%{transform:translateX(7px)}}
.where{padding:0 clamp(16px,4vw,56px) clamp(60px,8vw,100px)}
.where p{color:var(--mut)}
.foot-n{background:#fff}
footer{background:#fff;border-top:1px solid #d4dee6;padding:26px clamp(16px,4vw,56px);font-size:14px;color:var(--mut)}
@media (max-width:860px){
  .hero{grid-template-columns:1fr}.map{width:min(250px,72%);padding:24px 28px 16px}
  .sts{grid-template-columns:1fr;padding-bottom:0}.st{margin-bottom:0}
  .f-row{grid-template-columns:1fr}
  .prints span{width:20px}
}
@media (prefers-reduced-motion:reduce){h1 span{opacity:1}}
"""
    js = r"""
(()=>{const dots=[...document.querySelectorAll(".sole circle")];if(!dots.length)return;
const ph=document.querySelector('.phase b');
const stops=[[223,232,238],[95,183,166],[242,193,78],[239,111,76],[200,50,58]];
const col=v=>{v=Math.max(0,Math.min(.999,v))*4;const i=Math.floor(v),f=v-i,a=stops[i],b=stops[i+1];return `rgb(${a.map((c,k)=>Math.round(c+(b[k]-c)*f)).join(',')})`;};
const P=dots.map(d=>[+d.dataset.x,+d.dataset.y]);
function frame(phase){ // 0..1 recorrido de la pisada
  const c=-85+phase*190, lat=phase<.55?10:-12, amp=phase<.15?phase/.15:(phase>.9?(1-phase)/.1:1);
  dots.forEach((d,i)=>{const [x,y]=P[i];const v=amp*Math.exp(-((y-c)**2)/(2*34*34))*(0.75+0.25*Math.exp(-((x-lat)**2)/900));
    d.style.fill=col(v);d.setAttribute('r',(1.6+v*1.6).toFixed(2));});
  ph.textContent=phase<.3?'talón':phase<.6?'apoyo medio':'despegue de dedos';}
if(window.RM){frame(.45);return;}
let t0=performance.now();(function f(t){const p=((t-t0)/2600)%1.25;frame(Math.min(p,1));requestAnimationFrame(f);})(t0);
})();
"""
    fonts = "family=DM+Serif+Display:ital@0;1&family=DM+Sans:wght@400;500;600;700"
    return dict(fonts=fonts, css=css, body=body, js=js, theme="#13233a")
