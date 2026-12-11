const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const errs=[];
for(const [name,vp] of [['desktop',{width:1440,height:900}],['mobile',{width:390,height:844}]]){
const p=await b.newPage({viewport:vp});await p.route(/cloudfront\.net/,r=>r.abort());p.on('pageerror',e=>errs.push(name+' '+e.message));
p.on('console',m=>{if(m.type()==='error'&&!/ERR_|403|Failed to load/.test(m.text()))errs.push(name+' '+m.text())});
await p.goto('file://'+process.argv[2]);await p.waitForTimeout(2000);
const dir=process.argv[3];
if(name==='mobile'){await p.setViewportSize({width:320,height:568});await p.click('.hero [data-cita]');await p.waitForTimeout(500);await p.screenshot({path:dir+'/m320-form.png'});console.log('m320 overflow',await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth));await p.keyboard.press('Escape');await p.setViewportSize(vp);await p.waitForTimeout(300);await p.click('#burger');await p.waitForTimeout(500);await p.screenshot({path:dir+'/m-menu.png'});
 await p.click('#mm a[href="#tratamientos"]');await p.waitForTimeout(1200);
 console.log('menu closed',!(await p.$eval('#mm',e=>e.classList.contains('open'))));
 await p.$eval('#contacto .cgrid',e=>e.scrollIntoView());await p.waitForTimeout(1500);await p.screenshot({path:dir+'/m-contact.png'});}
else{await p.click('#pnav a[href="#visita"]');await p.waitForTimeout(1500);
 console.log('scrollY after click',await p.evaluate(()=>scrollY),'active',await p.$eval('#pnav a.act',e=>e.textContent));
 await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(800);
 await p.click('.hero [data-cita]');await p.waitForTimeout(600);await p.fill('#n','Ana');await p.fill('#t','600123456');
 await p.screenshot({path:dir+'/d-form.png'});await p.click('#f button[type=submit]');await p.waitForTimeout(400);
 console.log('msg',await p.$eval('#msg',e=>e.textContent));await p.screenshot({path:dir+'/d-msg.png'});await p.keyboard.press('Escape');
 console.log('focus back',await p.evaluate(()=>document.activeElement&&document.activeElement.textContent));
 console.log('tratamientos items',await p.$$eval('.tlist li',e=>e.length),'maps target',await p.$eval('.hero a[href*="maps"]',e=>e.target));
 await p.evaluate(()=>scrollTo(0,document.body.scrollHeight));await p.waitForTimeout(1500);}
await p.screenshot({path:dir+'/'+name+'-end.png',fullPage:name==='desktop'});
console.log(name,'overflow',await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth));await p.close()}
console.log('errors',errs);await b.close()})()
