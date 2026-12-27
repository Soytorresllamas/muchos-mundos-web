(() => {
 const params = new URLSearchParams(location.search);
 let chosen = params.get('estilo');
 try { chosen ||= sessionStorage.getItem('mm-estilo') } catch { /* Preferencia opcional */ }
 if (chosen === 'd') document.documentElement.dataset.theme='d';
 if (params.has('limpio')) document.documentElement.dataset.clean='';
})();

(() => {
 const key=new URLSearchParams(location.search).get('tipo');
 let tipo='archivo';
 try{if(location.pathname!=='/'&&!location.pathname.endsWith('.html'))tipo=sessionStorage.getItem('mm-tipo')||tipo}catch{}
 if(['archivo','oswald','fraunces'].includes(key))tipo=key;
 document.documentElement.dataset.tipo=tipo;
 try{sessionStorage.setItem('mm-tipo',tipo)}catch{}
})();
