// Load the official beacon only on public production pages.
(() => {
 const {origin,pathname,search,hash}=location;
 const main='https://muchosmundos.torresllamas.com';
 const mirror='https://soytorresllamas.github.io';
 const meeting=/^\/encuentros\/[1-9]\d{0,11}(?:-[a-z0-9-]+)?$/;
 const publicPage=origin===main && (pathname==='/' || meeting.test(pathname));
 const publicMirror=origin===mirror && /^\/muchos-mundos-web\/(?:index\.html)?$/.test(pathname);
 if(!publicPage && !publicMirror)return;
 if(navigator.globalPrivacyControl || navigator.doNotTrack==='1')return;
 if(hash.includes('='))return;
 for(const key of new URLSearchParams(search).keys()){
  if(!/^(?:estilo|limpio|utm_[a-z_]+|fbclid|gclid|igshid|igsh|srsltid)$/i.test(key))return;
 }

 // A link from a private page can carry account details in document.referrer.
 if(document.referrer){
  const from=new URL(document.referrer);
  if(from.search || (from.origin===main && from.pathname!=='/' && !meeting.test(from.pathname)))return;
 }
 const token=document.currentScript?.dataset.site;
 if(!token || document.querySelector('script[data-cf-beacon]'))return;
 const script=document.createElement('script');
 script.type='module';
 script.src='https://static.cloudflareinsights.com/beacon.min.js';
 script.dataset.cfBeacon=JSON.stringify({token});
 document.body.append(script);
})();
