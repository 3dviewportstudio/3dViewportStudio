// diálogo de cita
const dlg=$('#cita'),f=$('#f'),out=$('#out'),msg=$('#msg');
let lastFocus=null;
const openCita=()=>{lastFocus=document.activeElement;closeMenu();f.style.display='';out.classList.remove('show');dlg.showModal();setTimeout(()=>$('#n').focus(),50)};
$$('[data-cita]').forEach(b=>b.addEventListener('click',openCita));
$$('[data-close]').forEach(b=>b.addEventListener('click',()=>dlg.close()));
dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
dlg.addEventListener('close',()=>{if(lastFocus&&lastFocus.focus)lastFocus.focus()});
f.addEventListener('submit',e=>{e.preventDefault();
  if(!f.checkValidity()){f.reportValidity();return}
  msg.textContent=`Hola, soy ${$('#n').value.trim()}. Quisiera pedir cita en {{NAME}} (${$('#motivo').value.toLowerCase()}), preferiblemente por la ${$('#h').value==='Me da igual'?'mañana o la tarde':$('#h').value.toLowerCase()}. Mi teléfono: ${$('#t').value.trim()}. Gracias.`;
  f.style.display='none';out.classList.add('show');$('#copymsg').focus()});
const lg=$('#legal');$$('[data-legal]').forEach(b=>b.addEventListener('click',()=>{if(dlg.open)dlg.close();lg.showModal()}));lg.addEventListener('click',e=>{if(e.target===lg||e.target.closest('[data-close]'))lg.close()});
$('#copymsg').addEventListener('click',()=>copy(msg.textContent,'Mensaje copiado'));
