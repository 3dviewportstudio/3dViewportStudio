// Compatibilidad: gestion-motion.html e index-motion.html abiertos como archivo (file://) con user-agent de Chrome Android y Chrome escritorio.
// node motion/compat_qa.js <gestion-motion.html> <index-motion.html> <dir>
const {chromium,devices}=require('playwright');const fs=require('fs');const [app,web,dir]=process.argv.slice(2);fs.mkdirSync(dir,{recursive:true});
const UA={android:'Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36',
 desktop:'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'};
const fails=[],errs=[];const ok=(c,m)=>{if(!c){fails.push(m);console.log('  FALLO:',m)}else console.log('  ok:',m)};
(async()=>{const b=await chromium.launch();
for(const [tag,opt] of [['chrome-android',{...devices['Pixel 7'],userAgent:UA.android}],['chrome-desktop',{viewport:{width:1366,height:768},userAgent:UA.desktop}]]){
 const ctx=await b.newContext({...opt,locale:'es-ES'});const p=await ctx.newPage();p.setDefaultTimeout(8000);
 p.on('pageerror',e=>errs.push(tag+' '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/ERR_|Failed to load/.test(m.text()))errs.push(tag+' '+m.text())});
 p.on('dialog',d=>{errs.push(tag+' diálogo nativo: '+d.message());d.dismiss()});
 const tap=s=>opt.hasTouch?p.locator(s).first().tap():p.locator(s).first().click();
 await p.goto('file://'+app);await p.waitForTimeout(900);ok(/Chrome\/131/.test(await p.evaluate(()=>navigator.userAgent)),`${tag}: user-agent de Chrome`);
 await p.evaluate(()=>{S.pac.push({id:'a',n:'María Fernández',t:'612345678'});S.cit.push({id:'c',p:'a',t:'',d:hoy,h:'10:00',n:'',ok:''});save()});
 await tap('nav button[data-t=agenda]');await p.waitForTimeout(800);await tap('#lag button.x');await p.waitForTimeout(400);
 ok(await p.$eval('#dq',d=>d.open),`${tag}: la papelera abre nuestra confirmación`);await p.screenshot({path:`${dir}/${tag}-app-confirmar.png`});
 await tap('#dqok');await p.waitForTimeout(400);ok(await p.evaluate(()=>S.cit.length===0&&JSON.parse(localStorage.getItem('gestion:centre-dental-la-serreta')).cit.length===0),`${tag}: borra y guarda`);
 ok(await p.evaluate(()=>getComputedStyle(document.querySelector('#toast')).pointerEvents==='auto'),`${tag}: «Deshacer» se puede pulsar`);await p.screenshot({path:`${dir}/${tag}-app-deshacer.png`});
 await tap('#toast .undo');await p.waitForTimeout(400);ok(await p.evaluate(()=>S.cit.length===1),`${tag}: Deshacer recupera`);
 for(const t of ['hoy','pac','trat','datos','agenda']){await tap(`nav button[data-t=${t}]`);await p.waitForTimeout(500);ok(await p.evaluate(t=>document.querySelector('main section.on').id===t&&document.querySelector('nav [aria-selected=true]').dataset.t===t,t),`${tag}: pestaña ${t}`)}
 ok(!(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth)),`${tag}: app sin scroll horizontal`);
 await p.goto('file://'+web);await p.waitForTimeout(1500);await tap('.hero [data-cita]');await p.waitForTimeout(600);ok(await p.$eval('#cita',d=>d.open),`${tag}: web «Pedir cita» abre`);
 await p.fill('#n','Ana');await p.fill('#t','600123456');await tap('#f button[type=submit]');await p.waitForTimeout(500);ok(/Ana/.test(await p.textContent('#msg')),`${tag}: web prepara el mensaje`);
 await p.screenshot({path:`${dir}/${tag}-web-cita.png`});await tap('#cita .xbtn');await p.waitForTimeout(500);ok(!(await p.$eval('#cita',d=>d.open)),`${tag}: web cierra el diálogo`);
 ok(!(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth)),`${tag}: web sin scroll horizontal`);await ctx.close()}
console.log('errores',errs,'fallos',fails);await b.close();process.exit(errs.length||fails.length?1:0)})();
