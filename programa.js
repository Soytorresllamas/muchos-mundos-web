// D1 stores local Mexico City time, as in community.started.
export function nextMeeting(events, now = Date.now()) {
 let next = null, earliest = Infinity;
 for (const event of events) {
  if (event.available !== true || !event.start) continue;
  const start = Date.parse(event.start + '-06:00');
  if (start > now && start < earliest) {
   next = event;
   earliest = start;
  }
 }
 return next;
}

export function nextDate(start) {
 const day = new Intl.DateTimeFormat('es-MX', {
  weekday:'long', day:'numeric', month:'long', timeZone:'America/Mexico_City'
 }).format(new Date(start+'-06:00')).replace(',', '');
 return day + ', ' + start.slice(11,16) + ', hora de Ciudad de México';
}

export function publicEventUrl(event,origin){
 const prefix='/encuentros/'+event.id;
 const path=event.path?.startsWith(prefix+'-')?event.path:prefix;
 return new URL(path,origin).href;
}

export async function shareMeeting({title,url}, device=navigator) {
 if (device.share) {
  try {
   await device.share({title,url});
   return '';
  } catch(error) {
   if (error.name==='AbortError') return '';
  }
 }
 try {
  await device.clipboard.writeText(url);
  return 'Enlace copiado.';
 } catch {
  return url;
 }
}
