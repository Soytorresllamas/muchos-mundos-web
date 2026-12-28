(() => {
 try { localStorage.removeItem('muchos-mundos-agenda-v1') } catch { /* Almacenamiento bloqueado */ }
 // El pliego de ilustraciones está debajo de la portada.
 if (document.currentScript.hasAttribute('data-home') && 'IntersectionObserver' in window && !location.hash) {
  const root=document.documentElement;
  root.dataset.deferArt='';
  document.addEventListener('DOMContentLoaded',()=>{
   const sections=document.querySelectorAll('#program-list, #comunidad');
   if(!sections.length)return;
   const observer=new IntersectionObserver(entries=>{
    if(entries.some(entry=>entry.isIntersecting)){
     delete root.dataset.deferArt;
     observer.disconnect();
    }
   },{rootMargin:'100px'});
   sections.forEach(section=>observer.observe(section));
  },{once:true});
 }
 const params = new URLSearchParams(location.search);
 let chosen = params.get('estilo');
 try { chosen ||= sessionStorage.getItem('mm-estilo') } catch { /* Preferencia opcional */ }
 if (chosen === 'd') document.documentElement.dataset.theme='d';
 if (params.has('limpio')) document.documentElement.dataset.clean='';
})();
