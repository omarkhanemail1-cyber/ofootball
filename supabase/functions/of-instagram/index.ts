// This endpoint authenticates via Instagram's single-use authorization code.
// It has no database access and returns no Meta token or profile fields.
const callbacks=new Map([
 ['https://omarkhanemail1-cyber.github.io','https://omarkhanemail1-cyber.github.io/ofootball/'],
 ['https://ofootball.pages.dev','https://ofootball.pages.dev/']
])
const encode=new TextEncoder()
const hex=(bytes:ArrayBuffer)=>Array.from(new Uint8Array(bytes),x=>x.toString(16).padStart(2,'0')).join('')

export async function handler(req:Request, env=Deno.env, request=fetch){
 const origin=req.headers.get('origin')||''
 const redirect=callbacks.get(origin)
 if(!redirect)return Response.json({},{status:403,headers:{'Cache-Control':'no-store'}})
 const headers={'Vary':'Origin','Access-Control-Allow-Origin':origin,'Access-Control-Allow-Headers':'content-type,apikey',
  'Access-Control-Allow-Methods':'POST,OPTIONS','Cache-Control':'no-store'}
 const reply=(body:object,status=200)=>Response.json(body,{headers,status})
 if(req.method==='OPTIONS')return new Response(null,{headers})
 if(req.method!=='POST')return reply({},403)
 const id=env.get('INSTAGRAM_APP_ID'),secret=env.get('INSTAGRAM_APP_SECRET')
 if(!id||!secret)return reply({enabled:false})
 try{
  const {code,session}=await req.json()
  if(!code&&!session)return reply({enabled:true,id})
  const key=await crypto.subtle.importKey('raw',encode.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign','verify'])
  const sign=async(text:string)=>hex(await crypto.subtle.sign('HMAC',key,encode.encode(text)))
  if(session){
   if(typeof session!=='string'||!/^\d{13}:[a-f0-9]{64}:[a-f0-9]{64}$/.test(session))return reply({},403)
   const [expires,user,mac]=session.split(':')
   const bytes=Uint8Array.from(mac.match(/../g)!,s=>parseInt(s,16))
   const valid=Number(expires)>Date.now()&&await crypto.subtle.verify('HMAC',key,bytes,encode.encode('of-session:'+expires+':'+user))
   return valid?reply({valid:true}):reply({},403)
  }
  if(typeof code!=='string'||code.length>2048)return reply({},400)
  const form=new FormData()
  for(const [k,v] of Object.entries({client_id:id,client_secret:secret,grant_type:'authorization_code',redirect_uri:redirect,code}))form.set(k,v)
  const token=await request('https://api.instagram.com/oauth/access_token',{method:'POST',body:form,redirect:'error',signal:AbortSignal.timeout(8000)})
  if(!token.ok)return reply({},403)
  const {access_token}=await token.json()
  if(typeof access_token!=='string'||!access_token)return reply({},403)
  const profile=await request('https://graph.instagram.com/v23.0/me?fields=user_id',{headers:{Authorization:'Bearer '+access_token},redirect:'error',signal:AbortSignal.timeout(8000)})
  if(!profile.ok)return reply({},403)
  const {user_id}=await profile.json()
  if(typeof user_id!=='string'||!/^\d{1,32}$/.test(user_id))return reply({},403)
  const payload=(Date.now()+3600000)+':'+await sign('of-user:'+user_id)
  return reply({session:payload+':'+await sign('of-session:'+payload)})
 }catch{return reply({},400)}
}
if(import.meta.main)Deno.serve((req:Request)=>handler(req))
