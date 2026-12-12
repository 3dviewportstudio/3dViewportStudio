// Filas de cita en móvil: una cita en cada estado (Pendiente, Pendiente (web), Confirmada, Atendida, No vino) a 390 (Pixel 7 táctil, CPU 4x) y 320 px.
// Comprueba: chip sin solaparse con la papelera ni con otros botones, chip de ancho propio, papelera ≥40 px de área táctil,
// sin scroll horizontal ni transform residual 600 ms después de tocar pestañas, «Marcar atendida», papelera y diálogos.
// node motion/motion_rows_qa.js <gestion-motion.html> <dir>
const {chromium,devices}=require('playwright');const fs=require('fs');
const [file,dir]=process.argv.slice(2);fs.mkdirSync(dir,{recursive:true});const fails=[],errs=[];const ok=(c,m)=>{if(!c){fails.push(m);console.log('  FALLO:',m)}};
(async()=>{const b=await chromium.launch();
for(const [tag,opt] of [['390',devices['Pixel 7']],['320',{viewport:{width:320,height:700},hasTouch:true,isMobile:true,deviceScaleFactor:2}]]){
 const ctx=await b.newContext({...opt,locale:'es-ES'});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>{errs.push('diálogo nativo: '+d.message());d.dismiss()});
 const cdp=await ctx.newCDPSession(p);await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
 await p.goto('file://'+file);await p.waitForTimeout(1200);
 await p.evaluate(()=>{const id='pz';S.pac.push({id,n:'María Fernández López',t:'612 345 678'});
  [['','09:00'],['w','10:00'],['c','11:00'],['x','12:00'],['n','13:00'],['','14:00']].forEach(([ok,h],i)=>S.cit.push({id:'c'+i,p:id,t:(S.trat[1]||S.trat[0]||{}).id||'',d:hoy,h,n:i==5?'':'',ok,src:ok==='w'?'web':undefined,mo:ok==='w'?'Revisión':undefined}));save()});
 const tap=async sel=>{await p.locator(sel).first().tap()};
 const check=async(when)=>{await p.waitForTimeout(600);const r=await p.evaluate(()=>{
   const res={ovf:document.documentElement.scrollWidth>innerWidth,tf:[...document.querySelectorAll('main *, nav *, dialog *')].filter(e=>e.offsetParent&&getComputedStyle(e).transform!=='none'&&!e.matches('.fill,.pill,.search svg')).map(e=>e.className||e.tagName).slice(0,5),rows:[]};
   document.querySelectorAll('main section.on .row').forEach(r=>{const tg=r.querySelector('.tag'),x=r.querySelector('button.x');if(!tg||!x)return;
    const a=tg.getBoundingClientRect(),bx=x.getBoundingClientRect(),others=[...r.querySelectorAll('.acts>*:not(.x)')].filter(e=>e!==tg).map(e=>e.getBoundingClientRect());
    const hit=(p,q)=>p.left<q.right-1&&q.left<p.right-1&&p.top<q.bottom-1&&q.top<p.bottom-1;
    res.rows.push({st:tg.textContent,overlapX:hit(a,bx),overlapO:others.some(o=>hit(a,o)),chipOvf:tg.scrollWidth>tg.clientWidth+1,xSize:Math.min(bx.width,bx.height),out:a.right>r.getBoundingClientRect().right+1})});return res});
  ok(!r.ovf,`${tag} ${when}: scroll horizontal`);ok(!r.tf.length,`${tag} ${when}: transform residual ${r.tf}`);
  for(const x of r.rows){ok(!x.overlapX,`${tag} ${when}: chip «${x.st}» solapa papelera`);ok(!x.overlapO,`${tag} ${when}: chip «${x.st}» solapa botones`);ok(!x.chipOvf,`${tag} ${when}: texto del chip «${x.st}» desborda`);ok(x.xSize>=40,`${tag} ${when}: papelera ${x.xSize}px <40`);ok(!x.out,`${tag} ${when}: chip fuera de la tarjeta`)}
  return r.rows.length};
 await tap('nav button[data-t=agenda]');console.log(tag,'filas',await check('agenda'));await p.screenshot({path:`${dir}/${tag}-1-estados.png`,fullPage:true});
 await tap('#lag [data-st][data-to=x]');await p.waitForTimeout(120);await p.screenshot({path:`${dir}/${tag}-2-atendida-120ms.png`});await check('marcar atendida');
 const nb=await p.$$eval('#lag .row',r=>r.length);await tap('#lag button.x');await p.waitForTimeout(450);ok(await p.$eval('#dq',d=>d.open),`${tag}: papelera abre confirmación`);await p.screenshot({path:`${dir}/${tag}-confirmar.png`});await tap('#dq button[value=ok]');await p.waitForTimeout(100);await p.screenshot({path:`${dir}/${tag}-3-borrar-100ms.png`});await check('papelera');ok(await p.$$eval('#lag .row',r=>r.length)===nb-1,`${tag}: eliminar cita con toque`);
 await tap('#agenda [data-new]');await p.waitForTimeout(150);await p.screenshot({path:`${dir}/${tag}-4-dialogo.png`});await tap('#fc button[value=x]');await check('diálogo');
 for(const t of ['hoy','pac','trat','datos','agenda']){await tap(`nav button[data-t=${t}]`);await check('pestaña '+t)}
 await p.screenshot({path:`${dir}/${tag}-5-final.png`,fullPage:true});await ctx.close()}
console.log('errores',errs,'fallos',fails);await b.close();process.exit(errs.length||fails.length?1:0)})();
