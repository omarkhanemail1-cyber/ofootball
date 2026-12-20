// Mirror public game assets only. Never forward cookies, credentials or arbitrary query strings.
export default {
 async fetch(request){
  const {pathname,searchParams}=new URL(request.url);
  const path=pathname==='/'?'/index.html':pathname;
  if(!['GET','HEAD'].includes(request.method))return new Response(null,{status:405});
  if(!/^\/(?:index\.html|assets\/cinema\/(?:intro|ad)\.(?:mp4|vtt)|docs\/DEVELOPMENT_PLAN\.md|(?:assets|src)\/[\w./-]+\.(?:m?js|css|json|png|webp|svg|woff2))$/.test(path))
   return new Response(null,{status:404});
  const v=searchParams.get('v')||'';
  const url='https://omarkhanemail1-cyber.github.io/ofootball'+path+(/^[\w.-]{1,40}$/.test(v)?'?v='+v:'');
  const range=request.headers.get('Range');
  const options=new Headers();
  if(path.endsWith('.mp4') && /^bytes=(?:\d+-\d*|-\d+)$/.test(range))options.set('Range',range);
  const response=await fetch(url,{method:request.method,headers:options,redirect:'manual'});
  const headers=new Headers({'Content-Type':response.headers.get('Content-Type')||'application/octet-stream',
    'Cache-Control':'no-cache','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff'});
  if(path.endsWith('.vtt'))headers.set('Content-Type','text/vtt; charset=utf-8');
  if(path.endsWith('.mp4')){
   headers.set('Content-Type','video/mp4');
   for(const key of ['Content-Length','Content-Range','Accept-Ranges']){
    if(response.headers.has(key))headers.set(key,response.headers.get(key));
   }
  }
  return new Response(response.body,{status:response.status,headers});
 }
};
