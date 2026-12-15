// Node-only companion service. Mount behind HTTPS on the same origin as the game.
import {randomBytes,createHash,createPublicKey,verify,createHmac} from 'node:crypto';


const providers={
 facebook:{authorize:'https://www.facebook.com/v23.0/dialog/oauth',scope:'public_profile',
  token:'https://graph.facebook.com/v23.0/oauth/access_token',profile:'https://graph.facebook.com/v23.0/me?fields=id'},
 instagram:{authorize:'https://www.instagram.com/oauth/authorize',scope:'instagram_business_basic',
  token:'https://api.instagram.com/oauth/access_token',profile:'https://graph.instagram.com/v23.0/me?fields=user_id'},
 google:{issuer:'https://accounts.google.com',authorize:'https://accounts.google.com/o/oauth2/v2/auth',
  token:'https://oauth2.googleapis.com/token',keys:'https://www.googleapis.com/oauth2/v3/certs'},
 apple:{issuer:'https://appleid.apple.com',authorize:'https://appleid.apple.com/auth/authorize',
  token:'https://appleid.apple.com/auth/token',keys:'https://appleid.apple.com/auth/keys'}
};
const random=()=>randomBytes(32).toString('base64url');
const decode=v=>JSON.parse(Buffer.from(v,'base64url').toString());
const cookie=(name,value,seconds,sameSite='Lax')=>
 `__Host-of-${name}=${value}; Path=/; Max-Age=${seconds}; Secure; HttpOnly; SameSite=${sameSite}`;
function readCookie(req,key){
 const prefix='__Host-of-'+key+'=';
 return req.headers.cookie?.split(/; */).find(v=>v.startsWith(prefix))?.slice(prefix.length);
}
async function json(fetcher,url,init={}){
 const response=await fetcher(url,{...init,redirect:'error',signal:AbortSignal.timeout(7000)});
 if(!response.ok)throw Error('Provider unavailable');
 return response.json();
}
async function subject(provider,clientId,nonce,token,fetcher){
 const parts=token.split('.');
 if(parts.length!==3)throw Error('Invalid response');
 const [head,body,sig]=parts;
 const h=decode(head);
 if(h.alg!=='RS256'||!h.kid)throw Error('Unexpected signature');
 const {keys}=await json(fetcher,provider.keys);
 const key=keys.find(k=>k.kid===h.kid&&k.kty==='RSA'&&(!k.use||k.use==='sig'));
 if(!key||!verify('RSA-SHA256',Buffer.from(head+'.'+body),createPublicKey({key,format:'jwk'}),Buffer.from(sig,'base64url')))
  throw Error('Invalid signature');
 const c=decode(body),now=Date.now()/1000;
 if(c.iss!==provider.issuer||c.aud!==clientId||c.nonce!==nonce||typeof c.sub!=='string'||!c.sub||
    !Number.isFinite(c.exp)||c.exp<=now||!Number.isFinite(c.iat)||c.iat>now+60||
    (c.nbf!==undefined&&!(c.nbf<=now)))throw Error('Invalid identity');
 return c.sub;
}

export function accounts({origin,clients,secret,fetcher=fetch,phrases}){
 if(!secret||secret.length<32||new URL(origin).origin!==origin||!origin.startsWith('https://'))
  throw Error('Configure an HTTPS origin and a private session secret of at least 32 characters.');
 const pending=new Map(),sessions=new Map();
 const enabled=Object.keys(providers).filter(p=>clients[p]?.id&&clients[p]?.secret);
 function prune(){
  for(const store of [pending,sessions])for(const [id,item] of store)if(item.until<=Date.now())store.delete(id);
 }
 return async function handler(req,res){
  res.setHeader('Cache-Control','no-store');
  res.setHeader('Referrer-Policy','no-referrer');
  res.setHeader('Content-Type','application/json');
  const send=(status,value={})=>{res.statusCode=status;res.end(JSON.stringify(value));};
  const redirect=url=>{res.writeHead(303,{Location:url});res.end();};
  try{
   prune();
   const url=new URL(req.url,origin),path=url.pathname;
   const sessionId=readCookie(req,'session'),user=sessions.get(sessionId);
   if(req.method==='GET'&&path==='/api/session')
    return send(200,{providers:enabled,signedIn:user?.provider||null,presets:!!(user&&phrases?.available(user.account))});
   const [,api,action,name]=path.split('/');
   if(api==='api'&&enabled.includes(name)&&['login','callback'].includes(action)){
    const provider=providers[name],client=clients[name],callback=origin+'/api/callback/'+name;
    if(action==='login'&&req.method==='GET'){
     if(pending.size>=2048)return send(429);
     const state=random(),nonce=random(),binding=random(),verifier=random();
     pending.set(state,{nonce,binding,verifier,name,until:Date.now()+300000});
     res.setHeader('Set-Cookie',cookie('flow',binding,300,'None'));
     const params=new URLSearchParams({client_id:client.id,redirect_uri:callback,response_type:'code',scope:'openid',state,nonce});
     if(provider.profile){
      params.delete('nonce');
      params.set('scope',provider.scope);
     }else if(name==='apple'){
      params.delete('scope');
      params.set('response_mode','form_post');
     }else{
      params.set('code_challenge_method','S256');
      params.set('code_challenge',createHash('sha256').update(verifier).digest('base64url'));
     }
     return redirect(provider.authorize+'?'+params);
    }
    if(action!=='callback'||req.method!==(name==='apple'?'POST':'GET'))return send(405);
    let params=url.searchParams;
    if(name==='apple'){
     let data='';
     for await(const chunk of req){data+=chunk;if(data.length>16384)return send(413);}
     params=new URLSearchParams(data);
    }
    const state=params.get('state'),attempt=pending.get(state);
    if(!attempt||attempt.name!==name||attempt.binding!==readCookie(req,'flow'))return send(403);
    pending.delete(state);
    if(params.has('error')||!params.get('code')){
     res.setHeader('Set-Cookie',cookie('flow','',0,'None'));
     const cancelled=['access_denied','user_cancelled_authorize'].includes(params.get('error'));
     return redirect(cancelled?'/?signin=cancelled':'/?signin=failed');
    }
    const body=new URLSearchParams({grant_type:'authorization_code',client_id:client.id,client_secret:client.secret,
      code:params.get('code'),redirect_uri:callback});
    if(name==='google')body.set('code_verifier',attempt.verifier);
    let tokens;
    try{
     let payload=body;
     if(name==='instagram'){
      payload=new FormData();
      for(const [k,v] of body)payload.set(k,v);
     }
     tokens=await json(fetcher,provider.token,{method:'POST',body:payload});
    }catch{
     res.setHeader('Set-Cookie',cookie('flow','',0,'None'));
     return redirect('/?signin=failed');
    }
    let sub;
    if(provider.profile){
     const access=tokens?.access_token;
     if(typeof access!=='string'||!access)return send(403);
     const profile=await json(fetcher,provider.profile,{headers:{Authorization:'Bearer '+access}});
     sub=name==='facebook'?profile.id:profile.user_id;
     if(typeof sub!=='string'||!/^\d{1,32}$/.test(sub))return send(403);
    }else sub=await subject(provider,client.id,attempt.nonce,tokens.id_token,fetcher);
    const id=random(),account=createHmac('sha256',secret).update(name+':'+sub).digest('hex');
    sessions.delete(sessionId);
    sessions.set(id,{account,provider:name,until:Date.now()+3600000});
    res.setHeader('Set-Cookie',[cookie('session',id,3600),cookie('flow','',0,'None')]);
    return redirect('/');
   }
   if(req.method!=='POST'||req.headers.origin!==origin||!user)return send(403);
   if(path==='/api/logout'){
    sessions.delete(sessionId);
    res.setHeader('Set-Cookie',cookie('session','',0));
    return send(200);
   }
   if(path==='/api/inbox'&&phrases){
    const text=phrases.read(user.account);
    if(!phrases.available(user.account))return send(403);
    return send(200,{text});
   }
   if(path==='/api/preset'&&phrases){
    // Reject any payload other than a canonical preset identifier.
    let raw='';
    for await(const chunk of req){raw+=chunk;if(raw.length>32)return send(403);}
    const active=()=>sessions.get(sessionId)===user&&user.until>Date.now();
    if(!await phrases.send(user.account,raw,active))return send(403);
    return send(200,{sent:true});
   }
   return send(403);
  }catch{return send(403,{error:'Request unavailable'});}
 };
}
