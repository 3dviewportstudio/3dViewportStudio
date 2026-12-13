// diálogo de cita (versión automática: huecos reales y reserva en el servidor de la clínica)
// demo en local: si api_url es localhost y la web se abre por http desde otro equipo (móvil por wifi), la API está en ese mismo host
const API_BASE=(()=>{const u={{API_URL_JS}};try{const x=new URL(u);if(/^(127\.0\.0\.1|localhost)$/.test(x.hostname)&&/^https?:$/.test(location.protocol)&&location.hostname&&!/^(127\.0\.0\.1|localhost)$/.test(location.hostname))return x.protocol+'//'+location.hostname+(x.port?':'+x.port:'')}catch(e){}return u})();
const API=API_BASE+'/api/'+{{SLUG_JS}},TEL='{{PHONE_DISPLAY}}';
const dlg=$('#cita'),f=$('#f'),out=$('#out'),msg=$('#msg'),ferr=$('#ferr'),daysEl=$('#days'),slotsEl=$('#slots'),send=$('#send');
let lastFocus=null,CFG=null,selD='',selH='',done=false;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fdate=(d,o)=>new Date(d+'T12:00:00Z').toLocaleDateString('es-ES',{timeZone:'UTC',...o});
const addD=(s,n)=>{const d=new Date(s+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)};
const sinRed=`No hay conexión con el sistema de citas. Revisa tu conexión y vuelve a intentarlo, o llama al <a href="tel:{{PHONE_TEL}}">${TEL}</a>.`;
const err=(h)=>{ferr.innerHTML=h;if(h)ferr.scrollIntoView({block:'nearest'})};
// si el sistema de citas no responde en 4 s (o no hay red), se pasa al modo de respaldo: mensaje preparado y la clínica llama
async function call(path,opt,ms=4000){let r;const ac=new AbortController(),tm=setTimeout(()=>ac.abort(),ms);
  try{r=await fetch(API+path,{cache:'no-store',signal:ac.signal,...opt})}catch(e){const x=new Error('red');x.red=1;throw x}finally{clearTimeout(tm)}
  let j={};try{j=await r.json()}catch(e){}if(!r.ok){const x=new Error(j.mensaje||'Error '+r.status);x.status=r.status;throw x}return j}
async function loadCfg(){daysEl.innerHTML='<p>Cargando días…</p>';slotsEl.innerHTML='';err('');
  try{CFG=await call('/config')}catch(e){CFG=null;daysEl.innerHTML='';fallback(true);return}
  fallback(false);
  $('#motivo').innerHTML=CFG.motivos.map(m=>`<option>${esc(m)}</option>`).join('');
  if(!CFG.abierto){daysEl.innerHTML=`<p>La reserva online aún no está disponible. Llama al <a href="tel:{{PHONE_TEL}}">${TEL}</a>.</p>`;return}
  const ds=[];for(let i=0;i<=CFG.max_dias&&ds.length<14;i++){const d=addD(CFG.hoy,i);if(CFG.dias.includes(new Date(d+'T12:00:00Z').getUTCDay()))ds.push(d)}
  daysEl.innerHTML=ds.map(d=>`<button type="button" data-d="${d}" aria-pressed="false" aria-label="${fdate(d,{weekday:'long',day:'numeric',month:'long'})}">${fdate(d,{weekday:'short'}).replace('.','')}<b>${fdate(d,{day:'numeric'})}</b>${fdate(d,{month:'short'}).replace('.','')}</button>`).join('');
  pickDay(ds.includes(selD)?selD:ds[0])}
async function pickDay(d){selD=d;selH='';$$('#days button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.d===d));
  slotsEl.innerHTML='<p>Buscando huecos libres…</p>';
  try{const j=await call('/slots?date='+d);if(selD!==d)return;
    slotsEl.innerHTML=j.slots.length?j.slots.map(h=>`<button type="button" data-h="${h}" aria-pressed="false">${h}</button>`).join(''):'<p>No quedan huecos este día. Prueba otro día.</p>'}
  catch(e){slotsEl.innerHTML=`<p>${e.red?sinRed:esc(e.message)}</p>`}}
daysEl.addEventListener('click',e=>{const b=e.target.closest('button[data-d]');if(b){err('');pickDay(b.dataset.d)}});
slotsEl.addEventListener('click',e=>{const b=e.target.closest('button[data-h]');if(!b)return;selH=b.dataset.h;err('');$$('#slots button').forEach(x=>x.setAttribute('aria-pressed',x===b))});
// modo de respaldo (servidor caído o inaccesible): sin día/hora; se prepara el mensaje para llamar
let FB=false,FBMSG='';
const INTRO=$('#intro').innerHTML;
function fallback(on){FB=on;$('#intro').innerHTML=on?'Deja tu nombre y teléfono y te preparamos el mensaje. <strong style="color:var(--fgc);font-weight:600">La clínica te llamará para darte día y hora.</strong>':INTRO;$('#fem').hidden=on;$('#fbnote').hidden=!on;$('#fdays').hidden=on;$('#fslots').hidden=on;$('#fpref').hidden=!on;$('#okl').hidden=on;$('#ok').required=!on;
  send.textContent=on?'Preparar mensaje':'Pedir esta cita'}
$('#fbretry').addEventListener('click',()=>{$('#fbretry').textContent='Comprobando…';loadCfg().finally(()=>{$('#fbretry').textContent='Volver a intentarlo'})});
$('#copyfb').addEventListener('click',()=>copy(FBMSG,'Mensaje copiado'));
ferr.addEventListener('click',e=>{if(e.target.id==='gofb'){err('');fallback(true);$('#n').focus()}});
const openCita=()=>{lastFocus=document.activeElement;closeMenu();$('#copyfb').hidden=true;if(done){f.reset();done=false;selH=''}f.style.display='';$('#privn').style.display='';out.classList.remove('show');err('');dlg.showModal();loadCfg()};
$$('[data-cita]').forEach(b=>b.addEventListener('click',openCita));
$$('#cita [data-close]').forEach(b=>b.addEventListener('click',()=>dlg.close()));
dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
dlg.addEventListener('close',()=>{if(lastFocus&&lastFocus.focus)lastFocus.focus()});
f.addEventListener('submit',async e=>{e.preventDefault();err('');
  if(FB){const bad=[['#n','Escribe tu nombre.'],['#t','Escribe un teléfono válido (9 cifras).']].find(([q])=>!$(q).checkValidity());if(bad){$(bad[0]).focus();return err(bad[1])}
    done=true;f.style.display='none';$('#privn').style.display='none';$('#copyfb').hidden=false;
    FBMSG=`Hola, soy ${$('#n').value.trim()}. Quisiera pedir cita en {{NAME}} (${$('#motivo').value.toLowerCase()}), preferiblemente por la ${$('#hp').value==='Me da igual'?'mañana o la tarde':$('#hp').value.toLowerCase()}. Mi teléfono: ${$('#t').value.trim()}. Gracias.`;
    msg.innerHTML='<b>Mensaje preparado (no se ha enviado)</b>'+esc(FBMSG)+'<br>Cópialo o llama a la clínica para pedir la cita.';out.classList.add('show');msg.focus();return}
  if(!CFG)return err(sinRed);
  if(!selD||!selH)return err('Elige un día y una hora libres.');
  const bad=[['#n','Escribe tu nombre.'],['#t','Escribe un teléfono válido (9 cifras).'],['#em','Revisa el email o déjalo vacío.']].find(([q])=>!$(q).checkValidity());
  if(bad){$(bad[0]).focus();return err(bad[1])}
  if(!$('#ok').checked){$('#ok').focus();return err('Para pedir cita tienes que aceptar la información sobre privacidad.')}
  send.disabled=true;send.textContent='Enviando…';
  try{const j=await call('/citas',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({nombre:$('#n').value.trim(),telefono:$('#t').value.trim(),
      email:$('#em').value.trim(),motivo:$('#motivo').value,fecha:selD,hora:selH,consentimiento:true,website:$('#website').value})});
    done=true;f.style.display='none';$('#privn').style.display='none';
    msg.innerHTML=`<b>¡Solicitud enviada!</b>${esc(fdate(selD,{weekday:'long',day:'numeric',month:'long'}))} a las ${esc(selH)}.<br>La clínica te contactará para confirmar la cita.${j.email?' Te hemos enviado un resumen por email.':''} Si no puedes venir, llama al ${TEL}.`;
    out.classList.add('show');msg.focus()}
  catch(x){if(x.red)err(sinRed+' <b>Tu cita no se ha enviado.</b> <button type="button" class="lglink" id="gofb">Preparar el mensaje para llamar</button>');
    else if(x.status===409){err('Ese hueco se acaba de ocupar. Elige otra hora.');pickDay(selD)}
    else if(x.status===429)err(`Has hecho demasiados intentos. Espera unos minutos o llama al <a href="tel:{{PHONE_TEL}}">${TEL}</a>.`);
    else err(esc(x.message))}
  finally{send.disabled=false;send.textContent=FB?'Preparar mensaje':'Pedir esta cita'}});
const lg=$('#legal');$$('[data-legal]').forEach(b=>b.addEventListener('click',()=>lg.showModal()));lg.addEventListener('click',e=>{if(e.target===lg||e.target.closest('[data-close]'))lg.close()});
