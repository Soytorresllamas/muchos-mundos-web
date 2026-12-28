import {nextMeeting,nextDate,shareMeeting,publicEventUrl} from './programa.js?v=4';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const icon=id=>'<svg aria-hidden="true" class="ico"><use href="#'+id+'"/></svg>';
const root=document.documentElement;
let community=root.dataset.community||'';
let account=community+'/cuenta';
// El catálogo del espejo puede cambiar de origen sin alterar los enlaces públicos.
const eventOrigin=community?new URL($('link[rel="canonical"]').href).origin:location.origin;
const topicNames=['Solarpunk','Anarquismo','Budismo','Zapatismo','Apoyo mutuo'];
let catalogBooks=[];
const months=['Los futuros que elegimos','El cansancio de quien cuida','El derecho a decidir'];
const sessions=Object.create(null);
$('.cycle-switch').innerHTML=months.map((theme,i)=>
 '<button type="button" data-month="'+i+'" aria-pressed="'+(i===0)+'">'+theme+'</button>').join('');
let program=[],ready=false;
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
function when(e){
 if(e.state==='cancelled')return 'Sesión cancelada';
 if(!e.start)return 'En preparación';
 const day=new Date(e.start+'-06:00').toLocaleDateString('es-MX',{weekday:'long',day:'numeric',month:'short',year:'numeric',timeZone:'America/Mexico_City'});
 return day+' · '+esc(e.start.slice(11,16))+'\u00a0CDMX';
}
async function programData(){
 $('#cycle-description').textContent='Cargando encuentros…';
 try{
  const catalog=origin=>fetch(origin+'/api/comunidad?catalogo=1',{credentials:'omit',referrerPolicy:'no-referrer'});
  let res;
  try{res=await catalog(community)}
  catch(error){
   // Solo la portada de GitHub Pages tiene un origen alterno para el catálogo.
   const backup=root.dataset.fallback;
   if(!community||!backup||backup===community)throw error;
   res=await catalog(backup);
   if(!res.ok)throw error;
   for(const link of $$('a[href]')){
    if(link.origin===community&&!link.pathname.startsWith('/encuentros/'))link.href=backup+link.pathname+link.search+link.hash;
   }
   community=backup;account=backup+'/cuenta';
  }
  if(!res.ok)throw Error();
  const {events,hosts,readings}=await res.json();program=events;
  const next=nextMeeting(program);
  if(!choseMonth)month=(next?.month??1)-1;
  const button=$('.next-date');
  button.hidden=!next;
  if(next){
   button.dataset.see=next.id-1;
   button.querySelector('span').textContent=nextDate(next.start);
   button.setAttribute('aria-label',button.textContent.trim()+' · '+next.title);
  }
  renderLibrary(readings);
  for(const e of program)sessions[e.id-1]=e;
  $('#anfitrion .host-list').innerHTML=hosts.map(h=>{
   const portrait=h.portrait?'<img class="host-portrait" src="'+esc(h.portrait.replace(/^\//,''))+'" width="768" height="768" loading="lazy" alt="Retrato ilustrado de '+esc(h.name)+'">':'';
   return '<article'+(portrait?' class="with-portrait"':'')+'>'+portrait+'<div><h3>'+esc(h.name)+'</h3><p>'+esc(h.bio)+'</p></div></article>'
  }).join('');
  $('#anfitrion').hidden=!hosts.length;
  ready=true;updateList();
 }catch{
  for(const list of $$('.topic-books'))list.innerHTML='<p>La biblioteca no está disponible. <button class="under" data-retry-books>Volver a intentar</button></p>';
  for(const retry of $$('[data-retry-books]'))retry.onclick=programData;
  $('#cycle-description').innerHTML='No pudimos cargar el programa. <button class="retry">Volver a intentar</button>';
  $('.retry').onclick=programData;
  if(community){
   const link=document.createElement('a');
   link.href=community+'/#encuentros';
   link.className='under';
   link.textContent='Consultar el programa en Muchos Mundos';
   $('#cycle-description').append(' · ',link);
  }
 }
}
let choseMonth=false,month=0,opener=null,topMenu=$('#nav'),toggle=$('#hamburger');
const span=n=>sessions[n].minutes===120?'2 horas':sessions[n].minutes+' min';
const pict=n=>'<div class="art-frame"><div class="print p'+(sessions[n].topic===3?3:n%3)+'" aria-hidden="true"></div></div>';
const panel=$('#panel'),body=$('#panel-body');
function stars(){
 let s=110;function rand(){s=(s*16807)%2147483647;return s/2147483647}
 for(let n=0;n<95;n++){
  const star=document.createElement('i'),large=n%17===0;
  const size=large?8+rand()*9:.75+rand()*1.8;
  star.style.cssText='width:'+size+'px;height:'+size+'px;top:'+(14+rand()*83)+'%;left:'+(large?40+rand()*20:rand()*65)+'%;opacity:'+(large?1:.22+rand()*.55)+';animation-delay:-'+rand()*6+'s';
  if(large)star.className='spark';
  $('.sky').append(star);
 }
}
function topics(){
 const separator='<svg class="b-only" aria-hidden="true" viewBox="0 0 34 34"><use href="#flower"/></svg><svg class="d-only" aria-hidden="true" viewBox="0 0 36 36"><use href="#twinkle"/></svg>';
 $('#temas').innerHTML=topicNames.map((topic,i)=>'<a href="#tema-'+i+'" data-topic="'+i+'">'+esc(topic)+'</a>').join(separator);
 const third=$$('#temas a')[2];
 third.nextElementSibling.classList.add('hide-phone');third.nextElementSibling.nextElementSibling.classList.add('hide-phone');
 third.insertAdjacentHTML('afterend','<span class="break"></span>');
 $('#reading-list').innerHTML=topicNames.map((topic,n)=>`<details id="tema-${n}"><summary>${esc(topic)}</summary><div class="topic-books"><p>Cargando lecturas…</p></div></details>`).join('');
}
function renderLibrary(readings){
 catalogBooks=readings;
 for(const [topic] of topicNames.entries()){
  const books=readings.filter(b=>b.topic===topic);
  const area=$('#tema-'+topic+' .topic-books');
  area.innerHTML=books.length?`<ul class="reading-set">${books.map(({title,author,description,url,pdf})=>`<li>
   <h3>${esc(title)}</h3><p class="byline">${esc(author)}</p><p>${esc(description)}</p>
   <a class="under" href="${esc(url)}" target="_blank" rel="noopener noreferrer" aria-label="Abrir lectura${pdf?' en PDF':''} · ${esc(title)}">Abrir lectura${pdf?' en PDF':''}${icon('diagonal')}</a>
  </li>`).join('')}</ul>`:'<p>Pronto compartiremos lecturas sobre este tema.</p>';
 }
}
function eventBooks(e){
 const chosen=catalogBooks.filter(b=>b.eventIds.includes(e.id));
 if(!chosen.length)return `<br><a href="#tema-${e.topic}" class="under" data-topic="${e.topic}">Explorar ${esc(topicNames[e.topic])} ${icon('down')}</a>`;
 return `<div class="assigned"><strong>Lecturas del encuentro</strong>${chosen.map(b=>
   `<a href="${esc(b.url)}" target="_blank" rel="noopener noreferrer">${esc(b.title)}${b.pdf?' (PDF)':''}<small>${esc(b.author)}</small></a>`).join('')}</div>`;
}
function updateList(){
 $$('#encuentros [data-month]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.month===month));
 if(!ready)return;
 const rows=program.filter(e=>e.month===month+1);
 $('#cycle-description').textContent='Mes '+(month+1)+(rows.some(e=>e.start)?' · Hora de Ciudad de México':'');
 $('#program-list').innerHTML=rows.map(e=>{
 const n=e.id-1;
 return '<article class="event'+(e.available?' bookable':'')+'">'+(month===0?pict(n):'<span class="theme-word">'+esc(topicNames[e.topic])+'</span>')+'<div class="middle"><div class="meta"><span>'+esc(e.medium)+'</span><span>'+span(n)+'</span></div><h3><button class="read" data-see="'+n+'" aria-haspopup="dialog">'+esc(e.title)+'</button></h3><p>'+esc(e.summary)+'</p>'+'<p class="date">'+when(e)+(e.available?' <strong>Reservar lugar</strong>':e.start&&e.state!=='cancelled'?' · '+(e.remaining===0?'Cupo completo':'Inscripciones cerradas'):'')+'</p>'+'</div>'+icon('diagonal')+'</article>'
 }).join('')||'<p>Pronto publicaremos los encuentros de este mes.</p>';
}
function show(html){
 body.innerHTML=html;
 if(!panel.open){opener=document.activeElement;panel.showModal()}
 $('#dismiss').focus({preventScroll:true});panel.scrollTop=0;
}
function showEvent(n){
 const e=sessions[n];if(!e)return;
 const reserve=e.available?'<a class="ts-button" href="'+account+'?evento='+e.id+'">Reservar lugar '+icon('arrow')+'</a>':'';
 const detail=e.available?(e.remaining===null?'Inscripción abierta.':e.remaining===1?'Queda un lugar.':e.remaining+' lugares disponibles.'):e.state==='cancelled'?'':e.remaining===0?'Cupo completo.':e.state==='planned'&&!e.start?'Fecha por confirmar.':'Inscripciones cerradas.';
 const url=publicEventUrl(e,eventOrigin);
 const notify=e.state==='planned'&&!e.start?'<a class="ts-button" href="'+esc(url)+'#aviso">Avísame cuando haya fecha</a>':'';
 show('<h2 id="panel-title">'+esc(e.title)+'</h2>'+
  '<p class="event-time"><strong>'+when(e)+'</strong><br>'+esc(e.medium)+(e.place?' · '+esc(e.place):'')+' · '+span(n)+'</p>'+
  (detail?'<p class="note">'+esc(detail)+'</p>':'')+
  '<div class="event-actions">'+(reserve||notify)+'<button class="share" type="button">Compartir</button></div>'+
  '<p role="status" class="note" id="share-status"></p>'+
  '<p>'+esc(e.description)+'</p>'+(e.facilitator?'<p><strong>Facilita</strong> '+esc(e.facilitator)+'</p>':'')+
  eventBooks(e)+'<a class="under full-event" href="'+esc(url)+'">Ver página del encuentro '+icon('arrow')+'</a>');
 const status=$('#share-status');
 $('#panel .share').onclick=async()=>{
  const result=await shareMeeting({title:e.title,url});
  if(result!==url){status.textContent=result;return}
  const address=document.createElement('span');
  address.textContent=url;
  status.replaceChildren('Copia este enlace: ',address);
 };
}
const themePicker=$('.theme-tools'),compactHeader=matchMedia('(max-width: 760px)');
function moveThemePicker(){
 menu(false);
 if(compactHeader.matches){
  toggle.after(topMenu);
  topMenu.append(themePicker);
 }else{
  $('.account-nav').before(topMenu);
  $('.site-head').after(themePicker);
 }
}
compactHeader.addEventListener('change',moveThemePicker);
moveThemePicker();
function menu(open){
 topMenu.classList.toggle('open',open);
 toggle.setAttribute('aria-expanded',open);toggle.setAttribute('aria-label',open?'Cerrar menú':'Abrir menú');
 toggle.firstChild.firstChild.setAttribute('href',open?'#cross':'#start');
}
function setTheme(val,keepPlace=false){
 const pos=keepPlace?$$('main>section, #temas, footer').find(x=>x.getBoundingClientRect().bottom>0):null;
 const fraction=pos?pos.getBoundingClientRect().top/pos.offsetHeight:0;
 root.dataset.theme=val;
 if(keepPlace)try{
  const dest=new URL(location.href);dest.searchParams.set('estilo',val);
  history.replaceState(null,'',dest)
 }catch{}
 try{sessionStorage.setItem('mm-estilo',val)}catch{}
 $$('[data-choose]').forEach(el=>el.setAttribute('aria-pressed',el.dataset.choose===val));
 $('.cover').className='cover ts-'+(val==='d'?'threshold':'manifest');
 if(pos){
    const restore=()=>window.scrollBy({top:pos.getBoundingClientRect().top-fraction*pos.offsetHeight,behavior:'instant'});
    restore();document.fonts.ready.then(restore);
    $('#announce').textContent='Estilo seleccionado · '+$('#choose-'+val).getAttribute('aria-label');
  }
}
document.addEventListener('click',ev=>{
 const el=ev.target.closest('a,button');
 if(!ev.target.closest('#hamburger')&&topMenu.classList.contains('open'))menu(false);
 if(!el)return;
 if(el===toggle){
  const open=!topMenu.classList.contains('open');
  menu(open);
  if(open)topMenu.querySelector('a').focus({preventScroll:true});
  return;
 }
 const d=el.dataset;
 if(d.choose){
  setTheme(d.choose,true);
  if(compactHeader.matches)toggle.focus({preventScroll:true});
 }
 if('month' in d){choseMonth=true;month=+d.month;updateList()}
 if('see' in d)showEvent(+d.see);
 if(el.id==='dismiss')panel.close();
 if('topic' in d){
  const t=$('#tema-'+d.topic);
  if(panel.open)panel.close();
  t.open=true;t.querySelector('summary').focus({preventScroll:true})
 }
});
panel.addEventListener('click',e=>{if(e.target===panel){const r=panel.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)panel.close()}});
panel.addEventListener('close',()=>{if(opener&&opener.isConnected&&document.activeElement===document.body)opener.focus({preventScroll:true})});
document.addEventListener('keydown',ev=>{
 if(ev.key==='Escape'&&topMenu.classList.contains('open')){menu(false);toggle.focus()}
});
document.addEventListener('focusin',e=>{if(topMenu.classList.contains('open')&&!topMenu.contains(e.target)&&e.target!==toggle)menu(false)});
stars();topics();programData();setTheme(root.dataset.theme);
if(/^#tema-[0-4]$/.test(location.hash))$(location.hash).open=true;
