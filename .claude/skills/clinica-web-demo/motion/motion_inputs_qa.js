// Campos de fecha/hora/select a 320/360/390/412 (táctil): texto entero (scrollWidth<=clientWidth), con aire respecto al icono,
// sin scroll horizontal. Captura la fila de fecha de Agenda, el diálogo «Nueva cita» y el horario de Ajustes.
// node motion/motion_inputs_qa.js <gestion-motion.html> <dir>
const {chromium}=require('playwright');const fs=require('fs');const [file,dir]=process.argv.slice(2);fs.mkdirSync(dir,{recursive:true});
const fails=[],errs=[];const ok=(c,m)=>{if(!c){fails.push(m);console.log('  FALLO:',m)}};
(async()=>{const b=await chromium.launch();
for(const w of [320,360,390,412]){const ctx=await b.newContext({viewport:{width:w,height:800},hasTouch:true,isMobile:true,deviceScaleFactor:2,locale:'es-ES'});
 const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>{errs.push('diálogo nativo: '+d.message());d.dismiss()});await p.goto('file://'+file);await p.waitForTimeout(900);await p.evaluate(()=>{S.pac.push({id:'p1',n:'Paciente Prueba',t:''});save()});
 const chk=async(where)=>{await p.waitForTimeout(500);const r=await p.evaluate(()=>({ovf:document.documentElement.scrollWidth>innerWidth,
   inp:[...document.querySelectorAll('input[type=date],input[type=time],select')].filter(e=>e.offsetParent||e.closest('dialog[open]')).filter(e=>e.getBoundingClientRect().width>0)
   .map(e=>({id:e.id,w:Math.round(e.getBoundingClientRect().width),cut:e.scrollWidth>e.clientWidth,narrow:e.type!=='select-one'&&e.getBoundingClientRect().width<128}))}));
  ok(!r.ovf,`${w} ${where}: scroll horizontal`);for(const i of r.inp){ok(!i.cut,`${w} ${where}: #${i.id} recortado`);ok(!i.narrow,`${w} ${where}: #${i.id} demasiado estrecho (${i.w}px)`)}return r.inp.map(i=>i.id+':'+i.w).join(' ')};
 await p.tap('nav button[data-t=agenda]');console.log(w,'agenda',await chk('agenda'));await p.locator('#agenda .bar').nth(1).screenshot({path:`${dir}/${w}-fecha.png`});
 await p.tap('#agenda [data-new]');await p.fill('#ch','10:30');console.log(w,'cita',await chk('nueva cita'));await p.locator('#dc').screenshot({path:`${dir}/${w}-dialogo.png`});await p.tap('#fc button[value=x]');
 await p.tap('nav button[data-t=datos]');await p.fill('#m1','09:00');await p.fill('#m2','14:00');console.log(w,'ajustes',await chk('ajustes'));await p.locator('#fh').screenshot({path:`${dir}/${w}-horario.png`});
 await ctx.close()}
console.log('errores',errs,'fallos',fails);await b.close();process.exit(errs.length||fails.length?1:0)})();
