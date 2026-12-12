// Prueba de toque en móvil lento: Pixel 7 (hasTouch) + CPU 4x (CDP). Por cada icono de la barra: capturas a 30/60/120/200/300 ms,
// sección mostrada vs. indicador activo, nº de elementos con blur y elementos que quedan a medias en reposo (debe ser 0).
// node motion/motion_touch_qa.js <gestion-motion.html> <dir> <m|d|mrm> [rm]   (d = escritorio 1440; rm = prefers-reduced-motion)
const {chromium,devices}=require('playwright');const fs=require('fs');
const [file,dir,tag,rm]=process.argv.slice(2);fs.mkdirSync(dir,{recursive:true});
(async()=>{const b=await chromium.launch();const errs=[];
const ctx=await b.newContext({...(tag.startsWith('d')?{viewport:{width:1440,height:900}}:devices['Pixel 7']),reducedMotion:rm?'reduce':'no-preference',locale:'es-ES'});
const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>{errs.push('diálogo nativo: '+d.message());d.dismiss()});
const cdp=await ctx.newCDPSession(p);await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
await p.goto('file://'+file);await p.waitForTimeout(1500);await p.evaluate(()=>document.getElementById('demo').click());await p.click('#dqok');await p.waitForTimeout(800);
const out=[];
for(const t of ['agenda','hoy','pac','datos','trat','hoy']){
 const btn=p.locator(`nav button[data-t=${t}]`);const t0=Date.now();
 if(tag.startsWith('d'))await btn.click();else await btn.tap();
 for(const ms of [30,60,120,200,300]){const w=ms-(Date.now()-t0);if(w>0)await p.waitForTimeout(w);
  const st=await p.evaluate(()=>({sel:document.querySelector('nav [aria-selected=true]').dataset.t,on:document.querySelector('main section.on').id,
    blur:[...document.querySelectorAll('main *')].filter(e=>e.offsetParent&&/blur\((?!0)/.test(getComputedStyle(e).filter)).length}));
  const f=`${tag}-${t}-${ms}.png`;await p.screenshot({path:`${dir}/${f}`});out.push([t,ms,Date.now()-t0,st.sel,st.on,st.blur].join(' '))}
 await p.waitForTimeout(700);
 const end=await p.evaluate(()=>{const s=document.querySelector('main section.on');return [...s.querySelectorAll('*')].filter(e=>e.offsetParent&&!e.closest('.seg')&&(+getComputedStyle(e).opacity<1||getComputedStyle(e).filter!=='none'||(getComputedStyle(e).transform!=='none'&&!e.classList.contains('fill')&&!e.closest('.search')))).length});
 out.push(`${t} reposo: elementos en estado intermedio=${end}`)}
console.log(out.join('\n'));console.log('errores',errs);await b.close()})();
