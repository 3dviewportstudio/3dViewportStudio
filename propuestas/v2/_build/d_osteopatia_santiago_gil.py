# Osteopatía Santiago Gil · Dirección: "editorial lento". Hueso, carbón, oliva y arcilla.
# Cormorant Garamond + Karla. Movimiento pausado: columna de una sola línea que se dibuja y respira,
# círculo de respiración guiada, frase que se ilumina palabra a palabra con el scroll.
import math
from common import e, form, notice, footer_note

ART = "Editorial lento: hueso, carbón, oliva y arcilla, Cormorant Garamond. Columna de una sola línea que se dibuja y respira, círculo de respiración guiada y frase que se ilumina palabra a palabra con el scroll."


def spine():
    H0, H1 = 30, 530
    def x(y):
        t = (y - H0) / (H1 - H0)
        return 120 + 26 * math.sin(t * 2 * math.pi * 1.25 + .6) * (0.6 + .5 * t)
    pts = " ".join(f"{x(y):.1f},{y}" for y in range(H0, H1 + 1, 5))
    ticks = []
    n = 24
    for i in range(n):
        y = H0 + 16 + i * (H1 - H0 - 30) / (n - 1)
        dx = (x(y + 1) - x(y - 1)) / 2
        L = math.hypot(dx, 1)
        nx, ny = 1 / L, -dx / L
        w = 6 + i * .3
        cx, cy = x(y), y
        x1, y1, x2, y2 = cx - w * nx, cy - w * ny, cx + w * nx, cy + w * ny
        ticks.append(f'<line style="--i:{i}" x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}"/>')
    return f'''<svg class="spine" viewBox="40 0 200 560" role="img" aria-label="Dibujo de una columna vertebral trazado con una sola línea">
  <polyline class="cord" points="{pts}"/>
  <g class="vt">{"".join(ticks)}</g>
  <text x="196" y="80">C</text><text x="196" y="250">D</text><text x="196" y="450">L</text>
</svg>'''


def build(b):
    marks = ["C1", "D6", "L4"]
    svcs = "".join(f'''<li class="sv rv" style="--d:{i*.12}s"><span class="mk">{marks[i]}</span><div><h3>{e(s[1])}</h3><p>{e(s[2])}</p></div></li>''' for i, s in enumerate(b["services"]))
    phrase = "Cuéntanos qué te pasa, desde cuándo y qué te impide hacer. En la primera sesión se decide el plan."
    words = phrase.split()
    ph = " ".join(f'<span style="--i:{i}">{w}</span>' for i, w in enumerate(words))
    body = f'''
{notice(b)}
<header class="top"><span class="logo">Santiago Gil<small>Osteopatía · Barcelona</small></span><a href="#cita">Pedir cita</a></header>
<main id="main">
<section class="hero">
  <div class="hero-t">
    <p class="sm">Carrer del Rosselló, 258 · Eixample</p>
    <h1><span>Escuchar</span> <span>el cuerpo</span> <em>antes de tocarlo.</em></h1>
    <p class="lead">Osteopatía para el dolor de espalda, de cuello, de articulaciones y para lo que te limite el día a día.</p>
    <a class="btn" href="#cita">Pedir cita</a>
  </div>
  <div class="hero-s">{spine()}</div>
</section>
<section class="say" data-scroll style="--n:{len(words)}"><p>{ph}</p></section>
<section class="list">
  <div class="l-h rv"><p class="sm">{e(b["services_kicker"])}</p><h2>Tres maneras de empezar.</h2><p>{e(b["services_text"])}</p></div>
  <ol class="svs">{svcs}</ol>
</section>
<section class="breath" aria-label="Ejercicio de respiración: sigue el círculo">
  <div class="circle loop" aria-hidden="true"><span class="in">Toma aire</span><span class="out">Suéltalo</span></div>
  <p class="sm">Un minuto para ti mientras decides. Sigue el círculo.</p>
</section>
<section class="rate">
  <div class="rv"><p class="r-big"><span data-count="{e(b["rating"])}">{e(b["rating"])}</span></p><p>de media en Google, en {e(b["reviews"])} reseñas. <a href="{e(b["maps"])}" target="_blank" rel="noopener">Leerlas</a></p></div>
</section>
<section class="book" id="cita"><div class="bk rv">{form(b)}</div></section>
<section class="where"><div class="rv"><h2>{e(b["where_title"])}</h2><p>{e(b["address"])}<br><a href="tel:{b["tel"]}">{e(b["phone"])}</a> · <a href="{e(b["maps"])}" target="_blank" rel="noopener">Cómo llegar</a></p></div></section>
</main>
<footer class="foot"><p>{footer_note(b)}</p></footer>
'''
    css = r"""
:root{--bone:#f2ede4;--char:#232220;--oli:#6b7350;--clay:#a5583e;--mut:#6c675e;--focus:#a5583e}
body{background:var(--bone);color:var(--char);font:400 17px/1.7 'Karla',system-ui,sans-serif}
.notice{text-align:center;padding:9px 20px;font-size:13.5px;border-bottom:1px solid #d9d1c2}
.top{display:flex;justify-content:space-between;align-items:baseline;padding:22px clamp(16px,5vw,80px)}
.logo{font:500 30px/1 'Cormorant Garamond',serif}.logo small{font:500 12px 'Karla',sans-serif;letter-spacing:.14em;text-transform:uppercase;color:var(--mut);margin-left:12px}
.top a{font-size:15px;text-underline-offset:5px}
.hero{display:grid;grid-template-columns:1.4fr .6fr;gap:40px;align-items:center;padding:clamp(30px,5vw,60px) clamp(16px,5vw,80px) clamp(40px,6vw,80px);min-height:calc(100vh - 120px)}
.sm{font-size:13px;letter-spacing:.14em;text-transform:uppercase;color:var(--oli);margin:0 0 22px}
h1{font:500 clamp(56px,8.6vw,136px)/.95 'Cormorant Garamond',serif;margin:0;letter-spacing:-.02em}
h1 span,h1 em{display:inline-block;opacity:0;filter:blur(8px);animation:focus 1.8s cubic-bezier(.2,.6,.2,1) forwards}
h1 span:nth-child(2){animation-delay:.35s}
h1 em{display:block;color:var(--clay);animation-delay:.8s}
@keyframes focus{to{opacity:1;filter:none}}
.lead{max-width:40ch;color:var(--mut);margin:28px 0 30px;font-size:clamp(17px,1.3vw,19px)}
.btn{display:inline-block;text-decoration:none;color:var(--bone);background:var(--char);padding:16px 30px;border-radius:99px;font-weight:500;letter-spacing:.02em;transition:background .4s,padding .4s}
.btn:hover{background:var(--clay);padding-inline:38px}
.hero-s{justify-self:center;height:min(72vh,560px)}
.spine{height:100%;width:auto;overflow:visible;transform-origin:50% 100%;animation:breathe 8s ease-in-out 3s infinite}
.cord{fill:none;stroke:var(--char);stroke-width:1.6;stroke-dasharray:900;stroke-dashoffset:900;animation:draw 3s cubic-bezier(.5,0,.3,1) .3s forwards}
.vt line{stroke:var(--clay);stroke-width:5;stroke-linecap:round;opacity:0;animation:pop .6s forwards;animation-delay:calc(1s + var(--i)*70ms)}
.spine text{font:italic 400 22px 'Cormorant Garamond',serif;fill:var(--oli);opacity:0;animation:pop 1s 2.8s forwards}
@keyframes draw{to{stroke-dashoffset:0}}@keyframes pop{to{opacity:1}}
@keyframes breathe{50%{transform:scaleY(1.025)}}
.say{padding:clamp(70px,10vw,140px) clamp(16px,5vw,80px);background:var(--char);color:var(--bone)}
.say p{font:400 clamp(34px,4.6vw,68px)/1.15 'Cormorant Garamond',serif;margin:0 auto;max-width:22ch}
.say span{opacity:clamp(.16,calc(var(--p,1)*var(--n)*2.1 - var(--i) - var(--n)*.35),1);transition:opacity .2s}
.list{padding:clamp(60px,8vw,120px) clamp(16px,5vw,80px)}
.l-h{max-width:640px}
h2{font:400 clamp(40px,5vw,72px)/1 'Cormorant Garamond',serif;margin:0 0 12px;letter-spacing:-.01em}
.l-h p:last-child{color:var(--mut)}
.svs{list-style:none;padding:0;margin:50px 0 0}
.sv{display:grid;grid-template-columns:120px 1fr;gap:20px;padding:30px 0;border-top:1px solid #cfc6b5;align-items:baseline}
.sv:last-child{border-bottom:1px solid #cfc6b5}
.mk{font:italic 400 44px/1 'Cormorant Garamond',serif;color:var(--clay)}
.sv h3{font:500 32px/1.1 'Cormorant Garamond',serif;margin:0 0 6px}.sv p{margin:0;color:var(--mut);max-width:50ch}
.sv{transition:padding .5s cubic-bezier(.2,.6,.2,1)}.sv:hover{padding-left:16px}
.breath{display:grid;place-items:center;gap:26px;padding:clamp(60px,8vw,110px) 16px;background:#e8e1d4;text-align:center}
.circle{width:min(300px,70vw);aspect-ratio:1;border-radius:50%;background:radial-gradient(circle,var(--bone) 0 40%,#d6cdbb 41% 100%);display:grid;place-items:center;animation:breath 10s ease-in-out infinite;box-shadow:0 0 0 1px #c9bfac}
.circle span{grid-area:1/1;font:italic 400 30px 'Cormorant Garamond',serif;color:var(--char)}
.circle .in{animation:lblin 10s infinite}.circle .out{animation:lblout 10s infinite}
@keyframes breath{0%,100%{transform:scale(.62)}45%,55%{transform:scale(1)}}
@keyframes lblin{0%,45%{opacity:1}50%,95%{opacity:0}100%{opacity:1}}
@keyframes lblout{0%,45%{opacity:0}50%,95%{opacity:1}100%{opacity:0}}
.breath .sm{margin:0}
.rate{padding:clamp(60px,8vw,100px) clamp(16px,5vw,80px) 0}
.r-big{font:300 clamp(120px,18vw,260px)/.8 'Cormorant Garamond',serif;margin:0 0 .2em;color:var(--oli)}
.rate p:last-child{max-width:36ch}
.book{padding:clamp(60px,8vw,110px) clamp(16px,5vw,80px)}
.bk{max-width:820px;margin:0 auto;border-top:1px solid var(--char);padding-top:40px}
.f-title{font:400 clamp(40px,5vw,66px)/1 'Cormorant Garamond',serif;margin:0 0 10px}
.f-text{color:var(--mut);margin:0 0 26px}
.f form{display:grid;gap:26px}
.f legend,.f-field>span{font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:var(--oli);margin-bottom:12px;display:block}
.f-hint{text-transform:none;letter-spacing:0;color:var(--mut)}
.chip{background:transparent;border:1px solid #b9ae99;border-radius:99px;padding:9px 18px;font-size:15px;transition:background .4s,color .4s,border-color .4s}
.chip:hover{border-color:var(--char)}
.chip[aria-pressed="true"]{background:var(--char);color:var(--bone);border-color:var(--char)}
.days .chip{border-radius:20px;min-width:62px;padding:8px}
.f-row{display:grid;grid-template-columns:1fr 1fr;gap:20px}
.f-field input{background:transparent;border:0;border-bottom:1px solid var(--char);padding:10px 0;font-size:18px;border-radius:0}
.f-field input:focus{outline:none;border-bottom:2px solid var(--clay)}
.f-err{color:var(--clay);margin:0;font-weight:700}
.f-send{justify-self:start;background:var(--char);color:var(--bone);border:0;border-radius:99px;padding:16px 34px;font-size:16px;cursor:pointer;transition:background .4s}
.f-send:hover{background:var(--clay)}
.f-small{font-size:14px;color:var(--mut);margin:0}
.f-ok h3{font:400 44px 'Cormorant Garamond',serif;margin:0}
.f-act{border:1px solid var(--char);border-radius:99px;padding:12px 20px;background:transparent;font-size:15px}
.f-main{background:var(--oli);border-color:var(--oli);color:#fff}
.shake{animation:shake .4s}@keyframes shake{25%{transform:translateX(-5px)}75%{transform:translateX(5px)}}
.where{padding:0 clamp(16px,5vw,80px) clamp(60px,8vw,110px)}
.where p{font-size:19px}
.foot{border-top:1px solid #d9d1c2;padding:26px clamp(16px,5vw,80px);font-size:13.5px;color:var(--mut)}
@media (max-width:860px){
  .hero{grid-template-columns:1fr;min-height:0}.hero-s{height:300px;order:-1}
  .sv{grid-template-columns:64px 1fr}.mk{font-size:34px}
  .f-row{grid-template-columns:1fr}.logo small{display:block;margin:6px 0 0}
}
@media (prefers-reduced-motion:reduce){h1 span,h1 em{opacity:1;filter:none}.cord{stroke-dashoffset:0}.vt line,.spine text{opacity:1}.circle{transform:scale(.85)}.circle .out{opacity:0}.say span{opacity:1}}
"""
    fonts = "family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;1,400;1,500&family=Karla:wght@400;500;700"
    return dict(fonts=fonts, css=css, body=body, theme="#232220")
