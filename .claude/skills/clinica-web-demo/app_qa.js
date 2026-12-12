// QA de gestion.html: node app_qa.js <gestion.html> <dir_capturas> [etiqueta]
// Recorre: horario, paciente, cita, solape, confirmar, recordar (wa.me), atender, semana, CSV, copia/restaurar, borrar.
// Revisa errores de consola, desbordes (1440 y 390) y contraste de textos clave (mínimo 4.5:1).
const {chromium}=require('playwright');const fs=require('fs');
const [file,dir,tag='app']=process.argv.slice(2);fs.mkdirSync(dir,{recursive:true});
const fails=[];const ok=(c,m)=>{if(!c)fails.push(m)};
const contrast=()=>{const P=s=>{const m=s.match(/[\d.]+/g).map(Number);return{r:m[0],g:m[1],b:m[2],a:m.length>3?m[3]:1}};
 const mix=(t,b)=>({r:t.r*t.a+b.r*(1-t.a),g:t.g*t.a+b.g*(1-t.a),b:t.b*t.a+b.b*(1-t.a),a:1});
 const L=c=>{const f=v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4};return .2126*f(c.r)+.7152*f(c.g)+.0722*f(c.b)};
 const out=[];for(const sel of ['.mut','label','.b','.b.s','nav button[aria-selected=true]','nav button[aria-selected=false]','.tag','.lnk','.ev','dialog[open] label','dialog[open] input','.slots button','#toast']){
  const el=[...document.querySelectorAll(sel)].find(e=>e.offsetParent||e.closest('dialog[open]')||e.id==='toast');if(!el)continue;
  const chain=[];for(let e=el;e;e=e.parentElement){chain.push(e);if(e.tagName==='DIALOG')break}
  let bg={r:255,g:255,b:255,a:1};const root=getComputedStyle(document.body).backgroundColor;bg=mix(P(root),bg);
  for(const e of chain.reverse()){const c=P(getComputedStyle(e).backgroundColor);if(c.a>0)bg=mix(c,bg)}
  let fg=P(getComputedStyle(el).color);let op=1;for(let e=el;e;e=e.parentElement)op*=+getComputedStyle(e).opacity;fg.a*=op;fg=mix(fg,bg);
  const a=L(fg),b=L(bg);out.push([sel,+((Math.max(a,b)+.05)/(Math.min(a,b)+.05)).toFixed(2)])}return out};
(async()=>{const br=await chromium.launch();const errs=[];
for(const [name,vp] of [['d',{width:1440,height:900}],['m',{width:390,height:844}]]){
 const ctx=await br.newContext({viewport:vp,acceptDownloads:true,locale:'es-ES'});const p=await ctx.newPage();p.setDefaultTimeout(5000);
 p.on('pageerror',e=>errs.push(name+' '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/fonts\.g|ERR_/.test(m.text()))errs.push(name+' '+m.text())});
 p.on('dialog',d=>{errs.push(name+' diálogo nativo: '+d.message());d.dismiss()});
 const yes=async()=>{await p.click('#dq button[value=ok]');await p.waitForFunction(()=>!document.querySelector('#dq').open)};
 const shot=async n=>{await p.waitForTimeout(250);await p.screenshot({path:`${dir}/${tag}-${name}-${n}.png`})};
 const ovf=async w=>{const o=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth);ok(!o,`${name} desborde en ${w}`)};
 const tab=t=>p.click(`nav button[data-t=${t}]`);
 await p.goto('file://'+file);await p.waitForTimeout(800);
 const hoy=await p.evaluate(()=>hoy);const man=await p.evaluate(()=>add(hoy,1));
 await shot('0-vacio');await ovf('hoy vacío');
 // horario (todos los días para que haya huecos cualquier día de prueba)
 await tab('datos');await p.fill('#m1','09:00');await p.fill('#m2','14:00');await p.fill('#a1','16:00');await p.fill('#a2','20:00');
 for(const i of await p.$$('#dd input'))await i.check();await p.click('#fh button');await ovf('ajustes');await shot('1-ajustes');
 // paciente
 await tab('pac');await p.click('#newp');await p.fill('#pn','Prueba Uno');await p.fill('#pt','612 345 678');await shot('2-dlg-paciente');
 await p.click('#fp button[value=ok]');ok((await p.$$('#lpac .row')).length===1,`${name} paciente no creado`);
 // cita mañana 10:00
 await p.click('[data-np]');await p.fill('#cd',man);await p.fill('#ch','10:00');await p.selectOption('#ct',{index:1}).catch(()=>{});await shot('3-dlg-cita');
 await p.click('#fc button[value=ok]');
 // solape: otra a las 10:00
 await tab('agenda');await p.fill('#fday',man);await p.dispatchEvent('#fday','change');
 await p.click('#agenda [data-new]');await p.fill('#ch','10:00');await p.click('#fc button[value=ok]');
 const warn=await p.textContent('#cwarn');ok(/solapa/i.test(warn),`${name} sin aviso de solape`);await shot('4-solape');
 await p.click('#fc button[value=x]');
 ok((await p.$$('#lag .row')).length===1,`${name} cita no aparece en agenda`);
 ok((await p.$$('#lag .slots button')).length>0,`${name} sin huecos libres`);
 const wa=await p.getAttribute('#lag a[href*="wa.me"]','href');ok(wa&&wa.startsWith('https://wa.me/34612345678?text='),`${name} enlace wa.me mal: ${wa}`);
 await p.click('#lag [data-st]');ok((await p.textContent('#lag .tag'))==='Confirmada',`${name} no confirma`);await shot('5-confirmada');await ovf('agenda día');
 const cr=await p.evaluate(contrast);
 await p.click('#lag [data-st]');ok((await p.textContent('#lag .tag'))==='Atendida',`${name} no atiende`);
 // hueco -> nueva cita
 await p.click('#lag .slots button');ok(await p.$eval('#dc',d=>d.open),`${name} hueco no abre cita`);await p.click('#fc button[value=ok]');
 ok((await p.$$('#lag .row')).length===2,`${name} cita desde hueco no guardada`);
 await p.click('.seg [data-v=w]');await ovf('semana');await shot('6-semana');
 await p.click(`.day[data-go="${man}"]`);ok(await p.$eval('.seg [data-v=d]',b=>b.getAttribute('aria-pressed'))==='true',`${name} clic en día no vuelve a vista día`);
 // editar cita
 await p.click('#lag [data-ec]');await p.fill('#cn','nota editada');await p.click('#fc button[value=ok]');ok((await p.textContent('#lag')).includes('nota editada'),`${name} no edita`);
 // CSV y copia
 await tab('datos');
 let [dl]=await Promise.all([p.waitForEvent('download'),p.click('#csv')]);const csv=fs.readFileSync(await dl.path(),'utf8');ok(csv.includes('Prueba Uno')&&csv.includes('Atendida'),`${name} CSV incompleto`);
 [dl]=await Promise.all([p.waitForEvent('download'),p.click('#exp')]);const cp=`${dir}/${tag}-${name}-copia.json`;await dl.saveAs(cp);
 await p.click('#wipe');await yes();ok(await p.evaluate(()=>S.pac.length+S.cit.length)===0,`${name} no borra todo`);
 await p.setInputFiles('#imp',cp);await yes();await p.waitForTimeout(400);ok(await p.evaluate(()=>S.pac.length===1&&S.cit.length===2&&S.cfg.m1==='09:00'),`${name} no restaura`);
 await p.reload();await p.waitForTimeout(500);ok(await p.evaluate(()=>S.cit.length)===2,`${name} no persiste tras recargar`);
 await tab('datos');await p.click('#demo');await yes();await tab('hoy');await ovf('hoy con datos');await shot('7-hoy');
 // borrar
 await tab('pac');await p.fill('#q','prueba');await p.click('#lpac [data-dp]');await yes();await p.fill('#q','');await p.dispatchEvent('#q','input');
 ok(await p.evaluate(()=>!S.pac.some(x=>x.n==='Prueba Uno')&&!S.cit.some(c=>c.n==='nota editada')),`${name} no borra paciente y citas`);
 await tab('agenda');await p.fill('#fday',hoy);await p.dispatchEvent('#fday','change');const n0=await p.$$eval('#lag .row',r=>r.length);
 if(n0){await p.click('#lag [data-del]');await yes();ok((await p.$$('#lag .row')).length===n0-1,`${name} no borra cita`)}
 await tab('trat');await shot('8-trat');await ovf('tratamientos');
 const low=cr.filter(([s,v])=>v<4.5);ok(!low.length,`${name} contraste bajo ${JSON.stringify(low)}`);
 console.log(tag,name,'contraste',cr.map(([s,v])=>s.split(' ')[0]+':'+v).join(' '));
 await ctx.close()}
console.log(tag,'errores',errs,'fallos',fails);await br.close();process.exit(errs.length||fails.length?1:0)})();
