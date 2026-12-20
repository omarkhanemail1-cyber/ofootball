import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {generateKeyPairSync,sign} from 'node:crypto';
import {matchPhrases} from '../src/online/match-phrases.mjs';
import {createHmac} from 'node:crypto';
import {accounts} from '../src/online/accounts.mjs';

const origin='https://game.example';
const {privateKey,publicKey}=generateKeyPairSync('rsa',{modulusLength:2048});
const encode=v=>Buffer.from(JSON.stringify(v)).toString('base64url');
for(const provider of ['google','apple','facebook','instagram'])test(provider+' callback, private session, preset gate and logout',async t=>{
  const apple=provider==='apple',issuer=apple?'https://appleid.apple.com':'https://accounts.google.com';
  let nonce,broken=false,blocked=false;
  let subject='private';
  const meta=['facebook','instagram'].includes(provider);
  const fetcher=async(url,{body,headers})=>{
    if(meta){
      if(body){
        assert.equal(body.get('code'),'fixture');
        assert.equal(body.get('redirect_uri'),origin+'/api/callback/'+provider);
        return Response.json({access_token:'fixture-token'});
      }
      assert.equal(headers.Authorization,'Bearer fixture-token');
      const id=broken?'':subject==='private'?'101':subject==='other'?'202':'303';
      return Response.json({id,user_id:id});
    }
    if(!body)return Response.json({keys:[{...publicKey.export({format:'jwk'}),kid:'test'}]});
    assert.equal(body.get('code'),'fixture');
    const now=Math.floor(Date.now()/1000);
    const data=encode({alg:'RS256',kid:'test'})+'.'+encode({iss:issuer,sub:subject,aud:'client',
      exp:now+60,iat:now,nonce:broken?'invalid':nonce});
    return Response.json({id_token:data+'.'+sign('RSA-SHA256',Buffer.from(data),privateKey).toString('base64url')});
  };
  const secret='x'.repeat(32);
  const uid=id=>createHmac('sha256',secret).update(provider+':'+(meta?(id==='private'?'101':'202'):id)).digest('hex');
  const phrases=matchPhrases({
    membership(account){
      const opponent=account===uid('private')?'other':account===uid('other')?'private':null;
      if(opponent)return {id:'test',opponent:uid(opponent),ends:Date.now()+10000,
        parentalApproval:true,presetMessages:true,blocked,muted:false};
    },
    moderate:async()=>true
  });
  const handler=accounts({origin,secret,clients:{[provider]:{id:'client',secret:'test'}},fetcher,phrases});
  const server=createServer(handler);
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  t.after(()=>server.close());
  const request=(path,opts={})=>fetch('http://127.0.0.1:'+server.address().port+'/api/'+path,{redirect:'manual',...opts});
  const cookie=r=>r.headers.getSetCookie()[0].split(';')[0];
  async function login(error){
    const r=await request('login/'+provider);
    const params=new URL(r.headers.get('location')).searchParams;
    nonce=params.get('nonce');
    const body=new URLSearchParams({code:'fixture',state:params.get('state')});
    if(error){body.delete('code');body.set('error',error);}
    const callback=c=>request('callback/'+provider+(apple?'':'?'+body),
      {headers:{cookie:c},...(apple?{method:'POST',body}:{})});
    assert.equal((await callback('')).status,403);
    const result=await callback(cookie(r));
    assert.equal((await callback(cookie(r))).status,403);
    return result;
  }
  const cancel=await login(apple?'user_cancelled_authorize':'access_denied');
  assert.equal(cancel.status,303);
  assert.equal(cancel.headers.get('location'),'/?signin=cancelled');
  assert.equal((await login('provider_error')).headers.get('location'),'/?signin=failed');
  broken=true;assert.equal((await login()).status,403);
  broken=false;const r=await login();
  assert.equal(r.status,303);
  assert.match(r.headers.get('set-cookie'),/Secure; HttpOnly/);
  const headers={cookie:cookie(r),origin};
  const session=async()=>await (await request('session',{headers})).json();
  assert.equal((await session()).signedIn,provider);
  const send=body=>request('preset',{method:'POST',headers,body});
  for(const text of ['password: example','nice-pass\npassword: example','p a s s w o r d','contraseña','كلمة المرور','123456','+1 555 010 0000','12 Example Street','住所','nice-pass\n55555','１２３４５６'])
    assert.equal((await send(text)).status,403);
  blocked=true;assert.equal((await send('nice-pass')).status,403);
  blocked=false;assert.equal((await send('nice-pass')).status,200);
  async function inbox(cookie){
    return (await request('inbox',{method:'POST',headers:{origin,cookie}})).json();
  }
  subject='outsider';
  assert.deepEqual(await inbox(cookie(await login())),{});
  subject='other';
  const recipient=cookie(await login());
  assert.deepEqual(await inbox(recipient),{text:'Nice pass!'});
  assert.deepEqual(await inbox(recipient),{text:null});
  assert.equal((await request('preset',{method:'POST',headers:{origin,cookie:recipient},body:'good-game'})).status,200);
  assert.deepEqual(await inbox(headers.cookie),{text:'Good game!'});
  assert.equal((await request('logout',{method:'POST',headers})).status,200);
  assert.equal((await session()).signedIn,null);
  assert.equal((await send('nice-pass')).status,403);
});

test('recheck consent, opponent and match lifetime at send and receipt',async()=>{
 let time=1,approval=true,matchId=1;
 const chat=matchPhrases({now:()=>time,membership:account=>({id:matchId,opponent:account==='a'?'b':'a',
  ends:30000,blocked:false,muted:false,parentalApproval:approval,presetMessages:true}),moderate:async()=>true});
 const send=()=>chat.send('a','good-game',()=>true);
 const pending=send();matchId++;
 assert.equal(await pending,false);
 assert.equal(await send(),true);
 assert.equal(await send(),false);
 approval=false;
 assert.equal(chat.read('b'),null);
 time+=3000;
 assert.equal(await send(),false);
 approval=true;
 assert.equal(await send(),true);
 time+=11000;
 assert.equal(chat.read('b'),null);
 time=30001;
 assert.equal(await send(),false);
});

import {rosterPhrases} from '../src/online/roster.mjs';
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
test('trusted match file enables paired delivery and fails closed on loss of permissions',async t=>{
 const dir=mkdtempSync(join(tmpdir(),'match-test-'));
 t.after(()=>rmSync(dir,{recursive:true,force:true}));
 const path=join(dir,'roster.json'),a='a'.repeat(64),b='b'.repeat(64);
 const chat=rosterPhrases(path);
 assert.equal(chat.available(a),false);
 const member={id:'unit',ends:Date.now()+60000,blocked:false,muted:false,parentalApproval:true,presetMessages:true};
 const roster={[a]:{...member,opponent:b},[b]:{...member,opponent:a}};
 writeFileSync(path,JSON.stringify(roster));
 assert.equal(await chat.send(a,'nice-pass',()=>true),true);
 assert.equal(chat.read(b),'Nice pass!');
 assert.equal(await chat.send(b,'good-game',()=>true),true);
 roster[a].blocked=true;
 writeFileSync(path,JSON.stringify(roster));
 assert.equal(chat.read(a),null);
 writeFileSync(path,'invalid');
 assert.equal(chat.available(b),false);
});

test('reject private information requests and scam links even with consent',async()=>{
 const {authorizePreset}=await import('../src/online/message-policy.mjs');
 const allow={presetMessages:true};
 for(const text of ['Where do you live?', 'nice-pass https://example.invalid', 'Send your phone number', 'free coins at example.invalid']){
  const result=await authorizePreset(text,async()=>({sender:allow,recipient:allow,blocked:false}),async()=>true);
  assert.equal(result.ok,false);
  assert.equal(JSON.stringify(result).includes(text),false);
 }
});
