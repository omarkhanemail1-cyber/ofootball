// Mirror public game assets only. Never forward cookies, credentials or arbitrary query strings.
export default {
 async fetch(request){
  const {pathname,searchParams}=new URL(request.url);
  const path=pathname==='/'?'/index.html':pathname;
  if(!['GET','HEAD'].includes(request.method))return new Response(null,{status:405});
  if(!/^\/(?:index\.html|docs\/DEVELOPMENT_PLAN\.md|(?:assets|src)\/[\w./-]+\.(?:m?js|css|json|png|webp|svg|woff2))$/.test(path))
   return new Response(null,{status:404});
  const v=searchParams.get('v')||'';
  const url='https://omarkhanemail1-cyber.github.io/ofootball'+path+(/^[\w.-]{1,40}$/.test(v)?'?v='+v:'');
  const response=await fetch(url,{method:request.method,redirect:'manual'});
  const headers=new Headers({'Content-Type':response.headers.get('Content-Type')||'application/octet-stream',
    'Cache-Control':'no-cache','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff'});
  return new Response(response.body,{status:response.status,headers});
 }
};
