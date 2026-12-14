import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {generateKeyPairSync,sign} from 'node:crypto';
import {accounts} from '../src/online/accounts.mjs';

const origin='https://game.example';
const {privateKey,publicKey}=generateKeyPairSync('rsa',{modulusLength:2048});
const encode=v=>Buffer.from(JSON.stringify(v)).toString('base64url');
for(const provider of ['google','apple'])test(provider+' callback, private session, preset gate and logout',async t=>{
  const apple=provider==='apple',issuer=apple?'https://appleid.apple.com':'https://accounts.google.com';
  let nonce,broken=false,blocked=false;
  const deliveries=[];
  const fetcher=async(url,{body})=>{
    if(!body)return Response.json({keys:[{...publicKey.export({format:'jwk'}),kid:'test'}]});
    assert.equal(body.get('code'),'fixture');
    const now=Math.floor(Date.now()/1000);
    const data=encode({alg:'RS256',kid:'test'})+'.'+encode({iss:issuer,sub:'private',aud:'client',
      exp:now+60,iat:now,nonce:broken?'invalid':nonce});
    return Response.json({id_token:data+'.'+sign('RSA-SHA256',Buffer.from(data),privateKey).toString('base64url')});
  };
  const profile={presetMessages:true};
  const handler=accounts({origin,secret:'x'.repeat(32),clients:{[provider]:{id:'client',secret:'test'}},fetcher,
    permissions:async()=>({blocked,sender:profile,recipient:profile}),moderate:async()=>true,
    deliver:async(_,text)=>deliveries.push(text)});
  const server=createServer(handler);
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  t.after(()=>server.close());
  const request=(path,opts={})=>fetch('http://127.0.0.1:'+server.address().port+'/api/'+path,{redirect:'manual',...opts});
  const cookie=r=>r.headers.getSetCookie()[0].split(';')[0];
  async function login(){
    const r=await request('login/'+provider);
    const params=new URL(r.headers.get('location')).searchParams;
    nonce=params.get('nonce');
    const body=new URLSearchParams({code:'fixture',state:params.get('state')});
    const callback=c=>request('callback/'+provider+(apple?'':'?'+body),
      {headers:{cookie:c},...(apple?{method:'POST',body}:{})});
    assert.equal((await callback('')).status,403);
    const result=await callback(cookie(r));
    assert.equal((await callback(cookie(r))).status,403);
    return result;
  }
  broken=true;assert.equal((await login()).status,403);
  broken=false;const r=await login();
  assert.equal(r.status,303);
  assert.match(r.headers.get('set-cookie'),/Secure; HttpOnly/);
  const headers={cookie:cookie(r),origin};
  const session=async()=>await (await request('session',{headers})).json();
  assert.equal((await session()).signedIn,provider);
  const send=body=>request('preset',{method:'POST',headers,body});
  for(const text of ['123456','+1 555 010 0000','12 Example Street','住所','nice-pass\n55555','１２３４５６'])
    assert.equal((await send(text)).status,403);
  blocked=true;assert.equal((await send('nice-pass')).status,403);
  blocked=false;assert.equal((await send('nice-pass')).status,200);
  assert.deepEqual(deliveries,['Nice pass!']);
  assert.equal((await request('logout',{method:'POST',headers})).status,200);
  assert.equal((await session()).signedIn,null);
  assert.equal((await send('nice-pass')).status,403);
});
