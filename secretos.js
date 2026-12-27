// Tres hallazgos de la portada. Solo duran en la página abierta.
(() => {
 const find = selector => document.querySelector(selector);
 const announce = text => {find('#announce').textContent=text};
 const trigger = find('.postal-open');
 const dialog = find('#correos');
 const letters = [
  ['León', '9 de abril de 2036', 'avatares/brote.webp', 'Luz',
   'Hoy saqué un taladro de la biblioteca. En la ficha venían los nombres de las doce personas que lo habían pedido antes. Llamé a la tercera. Vino a ayudarme a colgar el librero.'],
  ['Xochimilco', '17 de junio de 2041', 'avatares/ajolote.webp', 'Inés',
   'A las seis apagamos los motores del canal para grabar el amanecer. Mi nieta escuchó la cinta de hace veinte años y me preguntó dónde estaban todas las ranas.'],
  ['Oaxaca', '2 de agosto de 2048', 'avatares/maiz.webp', 'Simón',
   'En el sobre de las semillas de mi abuela decía «para cuando vuelvan las lluvias». Hoy repartimos la primera cosecha. En el tuyo escribí «para cuando vuelvas tú».'],
  ['Guadalajara', '12 de mayo de 2052', 'avatares/colibri.webp', 'Ana',
   'Cambiaron el mapa de la ciudad en las paradas del camión. Ahora también marca las calles donde se puede caminar a la sombra. El árbol que plantamos frente a casa ya sale en el mapa.'],
  ['Mérida', '23 de febrero de 2060', 'avatares/luna.webp', 'Nico',
   'El jueves nos tocó apagar las luces de la cuadra. Desde la azotea, papá vio la Vía Láctea por primera vez. Yo ya la conocía. Me gustó ser quien se la enseñó.']
 ];
 // Las cartas comparten espacio para que el control de avance permanezca fijo.
 const copies=letters.map(letter=>{
  const span=document.createElement('span');
  span.textContent=letter[4];
  span.setAttribute('aria-hidden','true');
  find('.post-copy').append(span);
  return span;
 });
 let current=0;
 function readLetter(step){
  copies[current].setAttribute('aria-hidden','true');
  current=(current+step+letters.length)%letters.length;
  const [city,date,image,author]=letters[current];
  find('.post-town').textContent=city;
  find('.post-date').textContent=date;
  find('.post-stamp img').src=image;
  copies[current].removeAttribute('aria-hidden');
  find('.post-author').textContent=author;
  find('.post-number').textContent='0'+(current+1)+' / 0'+letters.length;
 }
 trigger.addEventListener('click',()=>{
  readLetter(0);
  dialog.showModal();
  dialog.scrollTop=0;
 });
 dialog.querySelector('.x').onclick=()=>dialog.close();
 dialog.querySelectorAll('[data-post]').forEach(b=>b.onclick=()=>readLetter(Number(b.dataset.post)));
 dialog.addEventListener('keydown',ev=>{
  if(ev.altKey||ev.metaKey||ev.ctrlKey)return;
  if(ev.key==='ArrowRight'||ev.key==='ArrowLeft'){
   ev.preventDefault();
   readLetter(ev.key==='ArrowRight'?1:-1);
  }
 });
 dialog.addEventListener('click',ev=>{
  if(ev.target!==dialog)return;
  const r=dialog.getBoundingClientRect();
  if(ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom)dialog.close();
 });

 // Las coordenadas forman la silueta de un colibrí, con dos alas y una cola bifurcada.
 const seal=find('.star-seal');
 const sky=find('.origin');
 const points=[[4,32],[63,54],[77,44],[92,48],[99,59],[108,36],[151,4],[145,33],[128,59],[165,38],[204,36],[173,63],[133,76],[125,88],[177,124],[139,113],[152,134],[108,105],[81,86],[67,61],[78,55]];
 const traces=[[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,0],[4,12],[4,8,10],[4,6],[1,19,4],[19,13,17],[17,15]];
 function starMap(){
  const lines=traces.map(path=>'<polyline pathLength="1" points="'+path.map(i=>points[i].join(',')).join(' ')+'"/>').join('');
  const stars=points.map(([x,y],i)=>[0,6,10,14,20].includes(i)
   ? '<use href="#twinkle" x="'+(x-6)+'" y="'+(y-6)+'" width="12" height="12"/>'
   : '<circle cx="'+x+'" cy="'+y+'" r="'+(i%3===0?2.55:1.75)+'"/>').join('');
  seal.insertAdjacentHTML('beforeend','<svg class="hummingbird" viewBox="-7 -6 221 150" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.2">'+lines+'</g><g fill="currentColor">'+stars+'</g></svg>');
  const field=document.createElement('div');
  field.className='night-sky';field.setAttribute('aria-hidden','true');
  for(let i=0;i<130;i++){
   const dot=document.createElement('i');
   dot.style.cssText='left:'+Math.random()*100+'%;top:'+Math.random()*100+'%;opacity:'+(0.3+Math.random()*.65);
   field.append(dot);
  }
  sky.prepend(field);
 }
 function night(on){
  if(on&&!seal.querySelector('.hummingbird'))starMap();
  seal.setAttribute('aria-pressed',String(on));
  sky.classList.toggle('starlit',on);
 }
 seal.addEventListener('click',()=>night(!sky.classList.contains('starlit')));

 // Jardín efímero. El enlace a inicio conserva su función desde el primer toque.
 const blooms=[
  '<use href="#flower" x="-21" y="-21" width="42" height="42"/><circle r="6" fill="var(--heart)"/>',
  '<path d="M0 17Q-23 14-18-17L-6-6L1-21L8-5L20-16Q20 15 0 17"/>',
  '<path d="M-5-9C-5-28 10-26 7-8C24-20 30-3 12 2C31 10 15 24 5 11C4 31-13 25-8 10C-26 21-28 1-12 0C-26-12-14-22-5-9Z"/><circle r="6" fill="var(--heart)"/>'
 ];
 let garden,removeGarden;
 function clearGarden(){
  clearTimeout(removeGarden);
  garden?.remove();
 }
 function plant(){
  clearGarden();
  garden=document.createElement('div');
  garden.className='seed-garden';
  garden.setAttribute('aria-hidden','true');
  const count=Math.min(42,Math.ceil(innerWidth/64)+1);
  for(let i=0;i<count;i++){
   const lean=Math.round(Math.random()*28-14);
   const height=80+Math.round(Math.random()*64);
   const delay=Math.round((1-Math.abs(2*i/(count-1)-1))*620+Math.random()*180);
   garden.insertAdjacentHTML('beforeend',`<svg viewBox="-45 -25 90 ${height+25}" style="left:${(i+.5)*100/count}%;--lag:${delay}ms">
    <path fill="var(--leaf)" d="M-2 ${height} Q-10 45 ${lean} 0 L${lean+3} 1 Q-6 45 3 ${height}Z"/>
    <path fill="var(--leaf)" d="M-3 60 Q-36 57 -38 28 Q-8 29 -3 60 M-4 74 Q2 42 32 42 Q28 67 -4 74"/>
    <g transform="translate(${lean} 0) rotate(${lean*1.5})">${blooms[i%blooms.length]}</g></svg>`);
  }
  document.body.append(garden);
  removeGarden=setTimeout(clearGarden,5800);
  announce('Brotó un jardín en la orilla de la pantalla.');
 }
 let taps=0,last=0;
 find('.brand').addEventListener('click',ev=>{
  if(ev.altKey||ev.ctrlKey||ev.metaKey||ev.shiftKey)return;
  const now=performance.now();
  taps=now-last<1250?taps+1:1;
  last=now;
  if(taps===3){taps=0;plant()}
 });
 const word='semilla';
 let matched=0;
 document.addEventListener('keydown',ev=>{
  if(ev.key==='Escape'){
   clearGarden();
   if(!find('dialog[open]')&&sky.classList.contains('starlit'))night(false);
  }
  if(ev.repeat||ev.isComposing||ev.ctrlKey||ev.altKey||ev.metaKey||find('dialog[open]')||
   ev.target.isContentEditable||ev.target.closest('input,textarea,select,[role=textbox]')){matched=0;return}
  const key=ev.key.toLowerCase();
  matched=key===word[matched]?matched+1:Number(key===word[0]);
  if(matched===word.length){matched=0;plant()}
 });
})();
