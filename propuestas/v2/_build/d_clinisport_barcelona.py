# Clinisport · Dirección: "pista de atletismo". Blanco de pista, calles en rojo arcilla, tinta azul noche.
# Barlow Condensed en cursiva. Movimiento deportivo: titular que entra al sprint, pierna articulada que
# hace sentadillas con su ángulo, cada servicio es una calle con un corredor que llega a meta.
from common import e, form, notice, footer_note

ART = "Pista de atletismo: blanco, rojo arcilla y azul noche, Barlow Condensed en cursiva. Titular al sprint, pierna articulada con su ángulo en vivo y servicios como calles con corredor que llega a meta."


def build(b):
    lanes = "".join(f'''<li class="lane rv" style="--d:{i*.1}s">
  <span class="lane-n">{i+1}</span>
  <div class="lane-b"><h3>{e(s[1])}</h3><p>{e(s[2])}</p></div>
  <span class="track" aria-hidden="true"><i class="runner"></i><i class="finish"></i></span>
</li>''' for i, s in enumerate(b["services"]))
    words = ["Vuelve", "a moverte", "bien."]
    h1 = "".join(f'<span class="sp" style="--i:{i}"><span>{w}</span></span>' for i, w in enumerate(words))
    mq = " · ".join(b["booking_services"] + ["Eixample"]) + " · "
    body = f'''
{notice(b)}
<header class="top">
  <span class="logo"><b>CLINI</b>SPORT <small>Barcelona</small></span>
  <nav aria-label="Secciones"><a href="#servicios">Servicios</a><a href="#cita" class="pill">Pedir cita</a></nav>
</header>
<main id="main">
<section class="hero">
  <div class="lanes-bg" aria-hidden="true">{"".join(f'<span><i>{n}</i></span>' for n in range(1, 7))}</div>
  <div class="hero-in">
    <p class="kick">Fisioterapia deportiva y readaptación · Carrer de París, 138</p>
    <h1>{h1}</h1>
    <p class="lead"><span>Para cuando una lesión te ha sacado del entrenamiento y quieres volver con fuerza y sin miedo.</span></p>
    <div class="ctas"><a class="btn" href="#cita">Pedir cita</a><a class="btn alt" href="tel:{b["tel"]}">{e(b["phone"])}</a></div>
  </div>
  <figure class="leg" aria-label="Dibujo animado de una pierna que flexiona la rodilla; muestra el ángulo en grados">
    <svg viewBox="50 70 230 280" aria-hidden="true">
      <line x1="40" y1="340" x2="300" y2="340" class="floor"/>
      <path class="arc" d=""/>
      <g class="thigh"><line x1="160" y1="90" x2="160" y2="200"/><g class="shin"><line x1="160" y1="200" x2="160" y2="320"/><path class="foot" d="M160 320 l38 0"/></g></g>
      <circle cx="160" cy="90" r="9" class="j"/><circle class="j knee" cx="160" cy="200" r="9"/>
    </svg>
    <figcaption><span class="deg">0</span>° de flexión</figcaption>
  </figure>
</section>
<div class="mq" aria-hidden="true"><div class="mq-in loop"><span>{e(mq*3)}</span><span>{e(mq*3)}</span></div></div>
<section class="svc" id="servicios">
  <div class="svc-h rv"><p class="kick">{e(b["services_kicker"])}</p><h2>{e(b["services_title"])}</h2><p>{e(b["services_text"])}</p></div>
  <ol class="lanes">{lanes}</ol>
</section>
<section class="score">
  <div class="board rv">
    <div><span class="big" data-count="{e(b["rating"])}">{e(b["rating"])}</span><span class="lbl">nota media en Google</span></div>
    <div><span class="big" data-count="{e(b["reviews"])}">{e(b["reviews"])}</span><span class="lbl">reseñas</span></div>
    <a href="{e(b["maps"])}" target="_blank" rel="noopener">Leerlas en Google Maps →</a>
  </div>
</section>
<section class="book" id="cita">
  <div class="book-in rv">{form(b)}</div>
</section>
<section class="where">
  <div class="rv"><h2>{e(b["where_title"])}</h2><p>{e(b["address"])} · Tel. <a href="tel:{b["tel"]}">{e(b["phone"])}</a></p><a class="btn" href="{e(b["maps"])}" target="_blank" rel="noopener">Cómo llegar</a></div>
</section>
</main>
<footer class="foot"><p>{footer_note(b)}</p></footer>
'''
    css = r"""
:root{--w:#f6f5f1;--ink:#0e1a2b;--clay:#c4432c;--clay2:#e0634a;--mut:#56606d;--lane:#ffffff;--focus:#c4432c}
body{background:var(--w);color:var(--ink);font:400 17px/1.55 'Barlow',system-ui,sans-serif}
.notice{background:var(--clay);color:#fff;padding:9px 20px;text-align:center;font:500 13px/1.4 'Barlow',sans-serif;letter-spacing:.02em}
.top{display:flex;justify-content:space-between;align-items:center;padding:16px clamp(16px,4vw,56px);position:relative;z-index:2}
.logo{font:800 italic 26px/1 'Barlow Condensed',sans-serif;letter-spacing:.01em}
.logo b{color:var(--clay)}.logo small{font:600 13px 'Barlow',sans-serif;font-style:normal;color:var(--mut);margin-left:6px;letter-spacing:.08em;text-transform:uppercase}
nav{display:flex;gap:20px;align-items:center}nav a{text-decoration:none;font-weight:600}
.pill{background:var(--ink);color:#fff;padding:10px 18px;border-radius:99px;transition:background .2s}.pill:hover{background:var(--clay)}
.hero{position:relative;display:grid;grid-template-columns:1.4fr 1fr;align-items:center;gap:20px;padding:clamp(20px,4vw,40px) clamp(16px,4vw,56px) clamp(40px,6vw,80px);overflow:hidden;background:var(--clay)}
.lanes-bg{position:absolute;inset:0;display:grid;grid-template-rows:repeat(6,1fr)}
.lanes-bg span{border-bottom:3px solid rgba(255,255,255,.6);position:relative}
.lanes-bg span:first-child{border-top:3px solid rgba(255,255,255,.75)}
.lanes-bg i{position:absolute;right:clamp(12px,3vw,40px);bottom:6px;font:800 italic 28px 'Barlow Condensed',sans-serif;color:rgba(255,255,255,.55);font-style:italic}
.hero-in{position:relative;color:#fff}
.kick{font:700 13px/1.3 'Barlow',sans-serif;letter-spacing:.12em;text-transform:uppercase;margin:0 0 14px}
h1{margin:0;font:800 italic clamp(64px,10.5vw,168px)/.84 'Barlow Condensed',sans-serif;text-transform:uppercase;letter-spacing:-.01em}
.sp{display:block;overflow:hidden;padding-right:.1em}
.sp>span{display:inline-block;transform:translateX(-110%) skewX(-18deg);animation:sprint 1s cubic-bezier(.15,.8,.2,1) forwards;animation-delay:calc(var(--i)*.16s + .2s)}
.sp:nth-child(2)>span{color:var(--ink)}
@keyframes sprint{70%{transform:translateX(3%) skewX(8deg)}to{transform:none}}
.lead{font-size:clamp(18px,1.6vw,21px);max-width:36ch;margin:22px 0 26px;font-weight:500}
.lead span{background:var(--clay);box-decoration-break:clone;-webkit-box-decoration-break:clone;padding:2px 6px;margin-left:-6px}
.kick span{background:var(--clay);padding:2px 0}
.ctas{display:flex;flex-wrap:wrap;gap:12px}
.btn{display:inline-block;text-decoration:none;background:var(--ink);color:#fff;font:700 17px/1 'Barlow',sans-serif;padding:17px 26px;border-radius:99px;transition:transform .2s,background .2s}
.btn:hover{transform:translateX(4px)}
.btn.alt{background:#fff;color:var(--ink)}
.leg{position:relative;margin:0;justify-self:center;width:min(340px,100%);background:var(--w);border-radius:28px;padding:18px 18px 14px;box-shadow:0 30px 60px -30px rgba(14,26,43,.6)}
.leg svg{width:100%}
.leg line{stroke:var(--ink);stroke-width:16;stroke-linecap:round}
.leg .floor{stroke:#d8d4ca;stroke-width:4}
.leg .foot{stroke:var(--ink);stroke-width:16;stroke-linecap:round;fill:none}
.leg .j{fill:var(--w);stroke:var(--ink);stroke-width:5}.leg .knee{stroke:var(--clay)}
.leg .arc{fill:rgba(196,67,44,.16);stroke:var(--clay);stroke-width:3}
.leg figcaption{font:800 italic 30px/1 'Barlow Condensed',sans-serif;text-align:center;color:var(--ink)}
.leg .deg{color:var(--clay);display:inline-block;min-width:2ch;text-align:right}
.mq{background:var(--ink);color:var(--w);overflow:hidden;padding:14px 0}
.mq-in{display:flex;width:max-content;animation:mq 30s linear infinite}
.mq span{font:800 italic 44px/1 'Barlow Condensed',sans-serif;text-transform:uppercase;white-space:pre;padding-right:0}
@keyframes mq{to{transform:translateX(-50%)}}
.svc{padding:clamp(56px,8vw,110px) clamp(16px,4vw,56px)}
.svc-h{max-width:760px}
h2{font:800 italic clamp(44px,6.2vw,86px)/.9 'Barlow Condensed',sans-serif;text-transform:uppercase;margin:0 0 14px}
.svc-h .kick{color:var(--clay)}.svc-h p:last-child{color:var(--mut);max-width:44ch}
.lanes{list-style:none;padding:0;margin:44px 0 0;border-top:3px solid var(--ink)}
.lane{display:grid;grid-template-columns:90px minmax(0,1.1fr) 1fr;gap:24px;align-items:center;padding:26px 0;border-bottom:3px solid var(--ink)}
.lane-n{font:800 italic 84px/.8 'Barlow Condensed',sans-serif;color:var(--clay)}
.lane h3{font:800 italic 34px/1 'Barlow Condensed',sans-serif;text-transform:uppercase;margin:0 0 6px}
.lane p{margin:0;color:var(--mut)}
.track{position:relative;height:6px;background:repeating-linear-gradient(90deg,var(--ink) 0 18px,transparent 18px 30px);opacity:.9}
.runner{position:absolute;left:0;top:50%;width:22px;height:22px;margin-top:-11px;border-radius:50%;background:var(--clay);box-shadow:-14px 0 0 -5px rgba(196,67,44,.5),-28px 0 0 -8px rgba(196,67,44,.25);transition:left 1.6s cubic-bezier(.4,0,.1,1) .3s}
.lane.in .runner{left:calc(100% - 22px)}
.finish{position:absolute;right:-4px;top:-14px;width:12px;height:34px;background:conic-gradient(var(--ink) 25%,#fff 0 50%,var(--ink) 0 75%,#fff 0) 0 0/12px 12px}
.score{background:var(--ink);color:#fff;padding:clamp(56px,7vw,90px) clamp(16px,4vw,56px)}
.board{display:flex;flex-wrap:wrap;align-items:flex-end;gap:clamp(30px,6vw,90px)}
.board div{display:grid}
.big{font:800 italic clamp(110px,15vw,210px)/.8 'Barlow Condensed',sans-serif;color:var(--clay2);font-variant-numeric:tabular-nums}
.lbl{font:600 15px 'Barlow',sans-serif;letter-spacing:.1em;text-transform:uppercase;margin-top:10px}
.board a{color:#fff;font-weight:600;margin-bottom:8px}
.book{padding:clamp(56px,8vw,110px) clamp(16px,4vw,56px);background:linear-gradient(var(--w),var(--w)) padding-box}
.book-in{max-width:900px;margin:0 auto;background:#fff;border-radius:28px;border:3px solid var(--ink);padding:clamp(20px,4vw,48px);position:relative}
.book-in::before{content:"";position:absolute;left:-3px;right:-3px;top:-3px;height:14px;border-radius:28px 28px 0 0;background:repeating-linear-gradient(90deg,var(--clay) 0 40px,var(--ink) 40px 80px)}
.f-title{font:800 italic clamp(40px,5vw,64px)/.9 'Barlow Condensed',sans-serif;text-transform:uppercase;margin:8px 0 10px}
.f-text{color:var(--mut);margin:0 0 26px}
.f form{display:grid;gap:22px}
.f legend,.f-field>span{font:700 13px/1 'Barlow',sans-serif;letter-spacing:.1em;text-transform:uppercase;margin-bottom:10px;display:block}
.f-hint{text-transform:none;letter-spacing:0;font-weight:500;color:var(--mut)}
.chip{border:2px solid var(--ink);border-radius:99px;background:#fff;padding:10px 16px;font:600 15px 'Barlow',sans-serif;transition:background .15s,color .15s,transform .15s}
.chip:hover{transform:translateY(-2px)}
.chip[aria-pressed="true"]{background:var(--clay);border-color:var(--clay);color:#fff}
.days .chip{border-radius:14px;min-width:62px;padding:8px 10px}
.f-row{display:grid;grid-template-columns:1fr 1fr;gap:16px}
.f-field input,.f-field textarea{border:2px solid #cfcbc1;border-radius:14px;padding:14px 16px;background:var(--w);font-size:17px}
.f-field input:focus{outline:none;border-color:var(--ink);background:#fff}
.f-err{color:var(--clay);font-weight:700;margin:0}
.f-send{justify-self:start;border:0;border-radius:99px;background:var(--ink);color:#fff;font:800 italic 24px/1 'Barlow Condensed',sans-serif;text-transform:uppercase;padding:18px 34px;cursor:pointer;transition:background .2s,transform .2s}
.f-send:hover{background:var(--clay);transform:translateX(4px)}
.f-small{font-size:14px;color:var(--mut);margin:0}
.f-ok h3{font:800 italic 46px/1 'Barlow Condensed',sans-serif;text-transform:uppercase;margin:6px 0 0}
.f-act{border:2px solid var(--ink);border-radius:99px;padding:13px 20px;font:700 15px 'Barlow',sans-serif;background:#fff}
.f-main{background:var(--clay);border-color:var(--clay);color:#fff}
.shake{animation:shake .35s}@keyframes shake{25%{transform:translateX(-7px)}75%{transform:translateX(7px)}}
.where{padding:0 clamp(16px,4vw,56px) clamp(60px,8vw,100px)}
.where p{font-size:19px;color:var(--mut);margin:0 0 22px}
.foot{border-top:3px solid var(--ink);padding:26px clamp(16px,4vw,56px);font-size:14px;color:var(--mut)}
@media (max-width:860px){
  .hero{grid-template-columns:1fr}
  .leg{width:min(240px,70%);padding:10px}
  .lane{grid-template-columns:52px 1fr;gap:14px}
  .lane-n{font-size:56px}
  .track{grid-column:1/-1}
  .f-row{grid-template-columns:1fr}
  nav a:not(.pill){display:none}
  .mq span{font-size:32px}
}
"""
    js = r"""
(()=>{const s=document.querySelector('.leg svg');if(!s)return;
const th=s.querySelector('.thigh'),sh=s.querySelector('.shin'),arc=s.querySelector('.arc'),deg=document.querySelector('.leg .deg');
function pose(a){ // a = flexión de rodilla en grados
  const hip=a*.55; th.setAttribute('transform',`rotate(${-hip} 160 90)`); sh.setAttribute('transform',`rotate(${a} 160 200)`);
  const r=46,H=hip*Math.PI/180,T=(a-hip)*Math.PI/180,k=[160+110*Math.sin(H),90+110*Math.cos(H)];
  const u=[-Math.sin(H),-Math.cos(H)],v=[-Math.sin(T),Math.cos(T)],cr=u[0]*v[1]-u[1]*v[0];
  const p1=[k[0]+r*u[0],k[1]+r*u[1]],p2=[k[0]+r*v[0],k[1]+r*v[1]];
  arc.setAttribute('d',`M${k[0].toFixed(1)} ${k[1].toFixed(1)} L${p1[0].toFixed(1)} ${p1[1].toFixed(1)} A${r} ${r} 0 0 ${cr>0?1:0} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)} Z`);
  s.querySelector('.knee').setAttribute('cx',k[0].toFixed(1));s.querySelector('.knee').setAttribute('cy',k[1].toFixed(1));
  deg.textContent=Math.round(a);}
if(window.RM){pose(70);return;}
const t0=performance.now();(function f(t){const x=(t-t0)/1000;pose(45-45*Math.cos(x*1.6));requestAnimationFrame(f);})(t0);
})();
"""
    fonts = "family=Barlow+Condensed:ital,wght@1,700;1,800&family=Barlow:wght@400;500;600;700"
    return dict(fonts=fonts, css=css, body=body, js=js, theme="#c4432c")
