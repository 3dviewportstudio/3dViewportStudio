// node layout_check.js <dir con subcarpetas/index.html> : solapes, titular >2 líneas, tag estirado, desborde (1440x900, 1280x720, 1100x700, 390x844, 320x568)
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const root=path.resolve(process.argv[2]);
const VPS=[[1440,900],[1280,720],[1100,700],[390,844],[320,568]];
(async()=>{const b=await chromium.launch();let bad=0;
for(const d of fs.readdirSync(root).sort()){const f=root+'/'+d+'/index.html';if(!fs.existsSync(f))continue;const msgs=[];
 for(const [w,h] of VPS){const p=await b.newPage({viewport:{width:w,height:h}});await p.emulateMedia({reducedMotion:'reduce'});await p.goto('file://'+f);await p.waitForTimeout(250);
  const r=await p.evaluate(()=>{const o=[];const q=s=>document.querySelector(s);
   const els={tag:q('.hero .tag'),h1:q('.hero h1'),sub:q('.hero p.sub'),btns:q('.hero .btns'),card:q('.card')};
   const lines=e=>{const r=document.createRange();r.selectNodeContents(e);return [...r.getClientRects()].filter(x=>x.width>2)};
   const R=Object.fromEntries(Object.entries(els).filter(([,e])=>e).map(([k,e])=>[k,e.getBoundingClientRect()]));
   const ks=Object.keys(R);for(let i=0;i<ks.length;i++)for(let j=i+1;j<ks.length;j++){const a=R[ks[i]],c=R[ks[j]];
    if(a.left<c.right-1&&c.left<a.right-1&&a.top<c.bottom-1&&c.top<a.bottom-1)o.push('solape '+ks[i]+'/'+ks[j]);}
   const lh=parseFloat(getComputedStyle(els.h1).lineHeight);const nl=Math.round(R.h1.height/lh);if(nl>2)o.push("h1 "+nl+" líneas");
   const t=els.tag;if(t&&R.tag.height>44)o.push('tag alto '+Math.round(R.tag.height));
   if(t&&getComputedStyle(t).display!=='none'&&R.tag.width>t.scrollWidth+40)o.push('tag estirado '+Math.round(R.tag.width));
   if(document.documentElement.scrollWidth>innerWidth)o.push('desborde horizontal');
   const arc=q('.arc');if(arc){const a=arc.getBoundingClientRect();for(const k of ['h1','sub','btns','tag']){for(const c of (k==='btns'||k==='tag'?[R[k]]:lines(els[k]))){if(c&&a.left<c.right&&c.left<a.right&&a.top<c.bottom&&c.top<a.bottom&&innerWidth>860)o.push('sonrisa cruza '+k)}}}
   return o;});
  r.forEach(m=>msgs.push(w+'x'+h+' '+m));await p.close();}
 console.log(d.padEnd(24),msgs.join(' | ')||'ok');bad+=msgs.length}
console.log('PROBLEMAS',bad);await b.close()})()
