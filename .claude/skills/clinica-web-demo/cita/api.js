// diálogo de cita (versión automática: huecos reales y reserva en el servidor de la clínica)
const API={{API_URL_JS}}+'/api/'+{{SLUG_JS}},TEL='{{PHONE_DISPLAY}}';
const dlg=$('#cita'),f=$('#f'),out=$('#out'),msg=$('#msg'),ferr=$('#ferr'),daysEl=$('#days'),slotsEl=$('#slots'),send=$('#send');
let lastFocus=null,CFG=null,selD='',selH='',done=false;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fdate=(d,o)=>new Date(d+'T12:00:00Z').toLocaleDateString('es-ES',{timeZone:'UTC',...o});
const addD=(s,n)=>{const d=new Date(s+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)};
const sinRed=`No hay conexión con el sistema de citas. Revisa tu conexión y vuelve a intentarlo, o llama al <a href="tel:{{PHONE_TEL}}">${TEL}</a>.`;
const err=(h)=>{ferr.innerHTML=h;if(h)ferr.scrollIntoView({block:'nearest'})};
async function call(path,opt){let r;try{r=await fetch(API+path,{cache:'no-store',...opt})}catch(e){const x=new Error('red');x.red=1;throw x}
  let j={};try{j=await r.json()}catch(e){}if(!r.ok){const x=new Error(j.mensaje||'Error '+r.status);x.status=r.status;throw x}return j}
async function loadCfg(){daysEl.innerHTML='<p>Cargando días…</p>';slotsEl.innerHTML='';err('');
  try{CFG=await call('/config')}catch(e){CFG=null;daysEl.innerHTML=`<p>${e.red?sinRed:esc(e.message)}</p>`;slotsEl.innerHTML='<p><button type="button" class="lglink" id="retry">Volver a intentarlo</button></p>';$('#retry').onclick=loadCfg;return}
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
const openCita=()=>{lastFocus=document.activeElement;closeMenu();if(done){f.reset();done=false;selH=''}f.style.display='';$('#privn').style.display='';out.classList.remove('show');err('');dlg.showModal();loadCfg()};
$$('[data-cita]').forEach(b=>b.addEventListener('click',openCita));
$$('#cita [data-close]').forEach(b=>b.addEventListener('click',()=>dlg.close()));
dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
dlg.addEventListener('close',()=>{if(lastFocus&&lastFocus.focus)lastFocus.focus()});
f.addEventListener('submit',async e=>{e.preventDefault();err('');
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
  catch(x){if(x.red)err(sinRed+' <b>Tu cita no se ha enviado.</b>');
    else if(x.status===409){err('Ese hueco se acaba de ocupar. Elige otra hora.');pickDay(selD)}
    else if(x.status===429)err(`Has hecho demasiados intentos. Espera unos minutos o llama al <a href="tel:{{PHONE_TEL}}">${TEL}</a>.`);
    else err(esc(x.message))}
  finally{send.disabled=false;send.textContent='Pedir esta cita'}});
const lg=$('#legal');$$('[data-legal]').forEach(b=>b.addEventListener('click',()=>lg.showModal()));lg.addEventListener('click',e=>{if(e.target===lg||e.target.closest('[data-close]'))lg.close()});
