const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const icon=id=>'<svg aria-hidden="true" class="ico"><use href="#'+id+'"/></svg>';
const root=document.documentElement;
let community=root.dataset.community||'';
let account=community+'/cuenta';
const books=[
 {topic:"Solarpunk",readings:[
  {title:"Un manifiesto solarpunk",by:"ReDes",description:"Imaginar un barrio donde la tecnología, el cuidado de la naturaleza y la vida en común se piensan juntos.",url:"https://re-des.org/un-manifiesto-solarpunk-espanol/"},
  {title:"Solarpunk, el nuevo futuro verde",by:"Brandon Aquiles López Batalla · UNAM",description:"Del cine a las azoteas verdes, un recorrido por las imágenes del futuro que aprendimos a imaginar.",url:"https://unamglobal.unam.mx/global_revista/solarpunk-el-nuevo-futuro-verde/"},
  {title:"Frenar la distopía",by:"Sam Holleran · Ecología Política",description:"Un libro para colorear sobre energía sirve de punto de partida para pensar cómo dibujar un futuro habitable.",url:"https://www.ecologiapolitica.info/frenar-la-distopia-diseno-especulativo-solarpunk-y-herramientas-visuales-para-proponer-futuros-positivos/"}
 ]},
 {topic:"Anarquismo",readings:[
  {title:"El apoyo mutuo",by:"Piotr Kropotkin",description:"Leemos el capítulo VII para conversar sobre las formas de cooperación que encontramos en una calle o en un oficio.",url:"https://es.anarchistlibraries.net/library/piotr-kropotkin-el-apoyo-mutuo"},
  {title:"Los utopistas",by:"Ricardo Flores Magón",description:"Un alegato en favor de quienes se atreven a imaginar lo que en su época parece imposible.",url:"https://es.anarchistlibraries.net/library/ricardo-flores-magon-antologia#toc21"},
  {title:"Anarquismo: lo que realmente significa",by:"Emma Goldman",description:"Goldman examina los prejuicios sobre el anarquismo y explora cómo convivir sin renunciar a la libertad individual.",url:"https://es.anarchistlibraries.net/library/emma-goldman-anarquismo-lo-que-realmente-significa"}
 ]},
 {topic:"Budismo",readings:[
  {title:"Cómo escuchar en plena conciencia",by:"Thich Nhat Hanh · Plum Village",description:"Un ejercicio para escuchar a otra persona y reconocer el impulso de responder mientras todavía está hablando.",url:"https://plumvillage.org/es/articles-es/como-escuchar-en-plena-conciencia"},
  {title:"El arte de vivir con plena consciencia",by:"Plum Village",description:"El apartado sobre meditación caminando propone coordinar el paso y la respiración en un trayecto cotidiano.",url:"https://plumvillage.org/es/mindfulness-practice"},
  {title:"Los catorce entrenamientos de la plena consciencia",by:"Orden del Interser · Plum Village",description:"Los dos primeros invitan a escuchar otras perspectivas y a reconocer cuándo nos aferramos a una idea.",url:"https://plumvillage.org/es/the-14-mindfulness-trainings"}
 ]},
 {topic:"Zapatismo",readings:[
  {title:"La nueva estructura de la autonomía zapatista",by:"EZLN",description:"Un texto de 2023 sobre la manera en que las comunidades zapatistas describen su propia organización en Chiapas.",url:"https://enlacezapatista.ezln.org.mx/2023/11/12/novena-parte-la-nueva-estructura-de-la-autonomia-zapatista/"},
  {title:"La historia de los colores",by:"Subcomandante Insurgente Marcos",description:"El viejo Antonio cuenta cómo una guacamaya llegó a llevar tantos colores en sus plumas. Un relato para leer en voz alta.",url:"https://enlacezapatista.ezln.org.mx/1994/10/27/la-historia-de-los-colores/"},
  {title:"Cuarta Declaración de la Selva Lacandona",by:"EZLN",description:"En esta declaración de 1996 aparece la frase que inspira el nombre de Muchos Mundos.",url:"https://enlacezapatista.ezln.org.mx/1996/01/01/cuarta-declaracion-de-la-selva-lacandona/"}
 ]},
 {topic:"Apoyo mutuo",readings:[
  {title:"La huerta distribuida",by:"Vecinas y vecinos de Santa María la Ribera · Casa Gallina",description:"En la Ciudad de México, un grupo de vecinos compartió semillas y cuidados desde sus propias casas. Para empezar, sugerimos las páginas 10 y 11.",url:"https://casagallina.org.mx/publicacion/la-huerta-distribuida-experiencias-de-agricultura-urbana-compartida/13/download",pdf:true},
  {title:"El tequio y la mano vuelta",by:"Los pueblos indígenas de México · UNAM",description:"La lectura 24 explora distintas formas de trabajo comunitario en México y cómo se reparten las responsabilidades.",url:"https://www.nacionmulticultural.unam.mx/100preguntas/pregunta.php?num_pre=24"},
  {title:"Guía para montar un rincón de intercambio vecinal",by:"Grupo Tangente y Asociación Vecinal Palomeras Bajas",description:"Una guía para compartir objetos, tiempo y habilidades entre quienes viven en el mismo edificio.",url:"https://tangente.coop/wp-content/uploads/2025/10/Manual-para-Montar-un-Rincon-del-Intercambio-Vecinal.pdf",pdf:true}
 ]}
];
const months=['La ciudad que cabe en una maceta','El cansancio de quien cuida','El derecho a decidir'];
const sessions=Object.create(null);
let program=[],ready=false;
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
function when(e){
 if(e.state==='cancelled')return 'Sesión cancelada';
 if(!e.start)return 'Fecha por confirmar';
 const day=new Date(e.start+'-06:00').toLocaleDateString('es-MX',{weekday:'long',day:'numeric',month:'short',year:'numeric',timeZone:'America/Mexico_City'});
 return day+' · '+esc(e.start.slice(11,16))+' CDMX';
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
    if(link.origin===community)link.href=backup+link.pathname+link.search+link.hash;
   }
   community=backup;account=backup+'/cuenta';
  }
  if(!res.ok)throw Error();
  const {events,hosts}=await res.json();program=events;
  for(const e of program)sessions[e.id-1]=e;
  $('#anfitrion .host-list').innerHTML=hosts.map(h=>{
   const portrait=h.portrait?'<img class="host-portrait" src="'+esc(h.portrait.replace(/^\//,''))+'" width="768" height="768" loading="lazy" alt="Retrato ilustrado de '+esc(h.name)+'">':'';
   return '<article'+(portrait?' class="with-portrait"':'')+'>'+portrait+'<div><h3>'+esc(h.name)+'</h3><p>'+esc(h.bio)+'</p></div></article>'
  }).join('');
  $('#anfitrion').hidden=!hosts.length;
  saved=new Set([...saved].filter(n=>sessions[n]));ready=true;updateList();
  if(panel.open&&fromAgenda)viewAgenda();
 }catch{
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
let month=0,fromAgenda=false,active=null,opener=null,topMenu=$('#nav'),toggle=$('#hamburger');
const storeName='muchos-mundos-agenda-v1';
let persistent=true, saved=new Set();
try{saved=new Set(JSON.parse(localStorage.getItem(storeName)||'[]').filter(n=>Number.isInteger(n)&&n>=0))}catch{persistent=false}
const span=n=>sessions[n].minutes===120?'2 horas':sessions[n].minutes+' min';
const pict=n=>'<div class="art-frame"><div class="print p'+(n%3)+'" aria-hidden="true"></div></div>';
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
 $('#temas').innerHTML=books.map((r,i)=>'<a href="#tema-'+i+'" data-topic="'+i+'">'+esc(r.topic)+'</a>').join(separator);
 const third=$$('#temas a')[2];
 third.nextElementSibling.classList.add('hide-phone');third.nextElementSibling.nextElementSibling.classList.add('hide-phone');
 third.insertAdjacentHTML('afterend','<span class="break"></span>');
 $('#reading-list').innerHTML=books.map(({topic,readings},n)=>`<details id="tema-${n}">
  <summary>${esc(topic)}</summary>
  <ul class="reading-set">${readings.map(({title,by,description,url,pdf})=>`<li>
   <h3>${esc(title)}</h3><p class="byline">${esc(by)}</p><p>${esc(description)}</p>
   <a class="under" href="${esc(url)}" target="_blank" rel="noopener noreferrer" aria-label="Abrir lectura${pdf?' en PDF':''} · ${esc(title)}">Abrir lectura${pdf?' en PDF':''}${icon('diagonal')}</a>
  </li>`).join('')}</ul></details>`).join('');
}
function updateList(){
 $$('#encuentros [data-month]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.month===month));
 if(!ready)return;
 const rows=program.filter(e=>e.month===month+1);
 $('#cycle-description').textContent=months[month]+(rows.some(e=>e.start)?' · Hora de Ciudad de México':' · Fechas por confirmar');
 $('#program-list').innerHTML=rows.map(e=>{
 const n=e.id-1;
 return '<article class="event">'+(month===0?pict(n):'<span class="theme-word">'+esc(books[e.topic].topic)+'</span>')+'<div class="middle"><div class="meta"><span>'+esc(e.medium)+'</span><span>'+span(n)+'</span><span data-mark="'+n+'"></span></div><h3><button class="read" data-see="'+n+'" aria-haspopup="dialog">'+esc(e.title)+'</button></h3><p>'+esc(e.summary)+'</p>'+(e.start||e.state==='cancelled'?'<p class="date">'+when(e)+(e.available?' · Reservar lugar':'')+'</p>':'')+'</div>'+icon('diagonal')+'</article>'
 }).join('')||'<p>Pronto publicaremos los encuentros de este mes.</p>';
 updateCount();
}
function updateCount(){
 $('#count').hidden=!saved.size;$('#count').textContent=saved.size;
 $$('[data-mark]').forEach(m=>{m.hidden=!saved.has(+m.dataset.mark);m.innerHTML=icon('save')})
}
function persist(){
 try{localStorage.setItem(storeName,JSON.stringify([...saved]));persistent=true}catch{persistent=false}
 updateCount()
}
function show(html,back=false){
 body.innerHTML=html;$('#back').hidden=!back;
 if(!panel.open){opener=document.activeElement;panel.showModal()}
 $('#dismiss').focus({preventScroll:true});panel.scrollTop=0;
}
function viewAgenda(){
 active=null;fromAgenda=true;
 const choices=[...saved].filter(n=>sessions[n]).sort((a,b)=>
  (sessions[a].start||'9999-12-31T23:59').localeCompare(sessions[b].start||'9999-12-31T23:59')||a-b
 ).map(n=>'<button data-see="'+n+'" class="saved-item"><span>'+esc(sessions[n].title)+'<small>'+when(sessions[n])+'</small></span>'+icon('arrow')+'</button>').join('');
 const note=persistent?(community?'Guardados en este navegador para la portada de GitHub Pages.':'Guardados en este navegador.'):'Guardados hasta que cierres esta página.';
 show('<h2 id="panel-title">Mi agenda</h2>'+(saved.size?'<p>'+note+' Revisa tus reservas en <a class="under" href="'+account+'">Mi cuenta</a>.</p>'+choices:'<p>Aquí aparecerán los encuentros que guardes. Abre una ficha y elige «Guardar en mi agenda».</p>')+'<a class="ts-button" data-jump href="#encuentros">Ver encuentros '+icon('arrow')+'</a>');
}
function showEvent(n){
 const e=sessions[n];if(!e)return;
 active=n;
 const reserve=e.available?'<a class="ts-button" href="'+account+'?evento='+e.id+'">Reservar lugar '+icon('arrow')+'</a>':'';
 const detail=e.available?(e.remaining===null?'Inscripción abierta.':e.remaining+' lugares disponibles.'):e.state==='cancelled'?'':e.remaining===0?'Cupo completo.':e.state==='planned'?'Estamos preparando esta sesión.':'Inscripciones cerradas.';
 show((n<3?pict(n):'')+'<h2 id="panel-title">'+esc(e.title)+'</h2><div class="modal-meta">'+esc(e.medium)+' · '+span(n)+' · Mes '+e.month+'</div><p>'+esc(e.description)+'</p><p><strong>'+when(e)+'</strong>'+(e.place?' · '+esc(e.place):'')+(e.facilitator?'<br>Facilita '+esc(e.facilitator):'')+'</p><p class="note">'+detail+' Guardar en mi agenda añade un favorito en este navegador.</p>'+reserve+' <button class="ts-button" id="remember"></button><br><a href="#tema-'+e.topic+'" class="under" data-topic="'+e.topic+'">Lecturas relacionadas '+icon('down')+'</a><p role="status" class="note" id="confirmation"></p>',fromAgenda);
 refreshSave();
}
function refreshSave(){
 const inList=saved.has(active);
 $('#remember').innerHTML=icon('save')+(inList?'Quitar de mi agenda':'Guardar en mi agenda');
 $('#remember').setAttribute('aria-pressed',inList);
}
const themePicker=$('.theme-tools'),compactHeader=matchMedia('(max-width: 500px)');
function moveThemePicker(){
 if(compactHeader.matches)topMenu.append(themePicker);
 else document.querySelector('footer').after(themePicker);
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
 document.title='Muchos Mundos · '+(val==='b'?'Imprenta vecinal':'Constelaciones');
 $$('[data-choose]').forEach(el=>el.setAttribute('aria-pressed',el.dataset.choose===val));
 $('.cover').className='cover ts-'+(val==='d'?'threshold':'manifest');
 if(pos){
    const restore=()=>window.scrollBy({top:pos.getBoundingClientRect().top-fraction*pos.offsetHeight,behavior:'instant'});
    restore();document.fonts.ready.then(restore);
    $('#announce').textContent=document.title;
  }
}
document.addEventListener('click',ev=>{
 const el=ev.target.closest('a,button');
 if(!ev.target.closest('#hamburger')&&topMenu.classList.contains('open'))menu(false);
 if(!el)return;
 if(el===toggle){menu(!topMenu.classList.contains('open'));return}
 const d=el.dataset;
 if(d.choose)setTheme(d.choose,true);
 if('month' in d){month=+d.month;updateList()}
 if(el.id==='agenda'||el.id==='back')viewAgenda();
 if('see' in d){fromAgenda=panel.open;showEvent(+d.see)}
 if(el.id==='remember'){
  const add=!saved.has(active);
  if(add)saved.add(active);else saved.delete(active);
  persist();refreshSave();
  $('#confirmation').textContent=add?(persistent?'Guardado en este navegador.':'Guardado hasta que cierres la página.'):'El encuentro se quitó de tu agenda.'
 }
 if(el.id==='dismiss'||'jump' in d)panel.close();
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
 if(!document.querySelector('dialog[open]')&&!ev.altKey&&!ev.metaKey&&!ev.ctrlKey&&['b','d'].includes(ev.key.toLowerCase())&&!root.hasAttribute('data-clean'))setTheme(ev.key.toLowerCase(),true);
});
document.addEventListener('focusin',e=>{if(!e.target.closest('.site-head'))menu(false)});
window.addEventListener('storage',ev=>{if(ev.key===storeName){try{saved=new Set(JSON.parse(ev.newValue||'[]').filter(n=>Number.isInteger(n)&&sessions[n]));updateCount();if(panel.open){if(active===null)viewAgenda();else refreshSave()}}catch{}}});
stars();topics();programData();setTheme(root.dataset.theme);
if(/^#tema-[0-4]$/.test(location.hash))$(location.hash).open=true;

;// The type comparison is opt-in via ?tipo=archivo, ?tipo=oswald or ?tipo=fraunces.
(() => {
 const group=document.createElement('aside');
 const choices={archivo:'Archivo Black',oswald:'Oswald',fraunces:'Fraunces'};
 group.className='type-tools';group.setAttribute('aria-label','Comparar tipografías de Imprenta vecinal');
 group.innerHTML=Object.entries(choices).map(([k,v])=>'<button data-face="'+k+'">'+v+'</button>').join('')+'<button class="hide-type" aria-label="Cerrar comparador"><svg class="ico"><use href="#cross"/></svg></button>';
 document.body.append(group);
 group.hidden=!new URLSearchParams(location.search).has('tipo');
 const mark=()=>group.querySelectorAll('[data-face]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.face===root.dataset.tipo));
 mark();
 function selectType(face){
  const anchor=[...document.querySelectorAll('main h2,.event,.readings details,main section,footer')].filter(e=>e.getBoundingClientRect().bottom>0).sort((a,b)=>Math.abs(a.getBoundingClientRect().top)-Math.abs(b.getBoundingClientRect().top))[0];
  const y=anchor?.getBoundingClientRect().top;
  root.dataset.tipo=face;mark();
  const url=new URL(location.href);url.searchParams.set('tipo',face);url.searchParams.set('estilo','b');
  try{sessionStorage.setItem('mm-tipo',face);history.replaceState(null,'',url)}catch{}
  const restore=()=>{if(anchor&&scrollY>5)window.scrollBy({top:anchor.getBoundingClientRect().top-y,behavior:'instant'})};
  restore();document.fonts.ready.then(restore);
  $('#announce').textContent='Tipografía de títulos · '+choices[face];
 }
 group.addEventListener('click',event=>{
  const button=event.target.closest('button');if(!button)return;
  if(button.dataset.face)selectType(button.dataset.face);
  else group.hidden=true;
 });
 document.addEventListener('keydown',ev=>{
  if(ev.altKey||ev.metaKey||ev.ctrlKey||document.querySelector('dialog[open]')||root.hasAttribute('data-clean')||root.dataset.theme!=='b')return;
  if(ev.key.toLowerCase()==='t'){group.hidden=!group.hidden;if(!group.hidden)group.querySelector('[aria-pressed=true]').focus()}
 });
})();
