import {test} from 'node:test';
import assert from 'node:assert/strict';
import {handler} from '../supabase/functions/of-instagram/index.ts';
test('professional Instagram session is short lived, signed and hides provider data',async()=>{
 const env={get:k=>k.endsWith('ID')?'test-app':'test-secret'};
 const call=(body,config=env)=>handler(new Request('https://example.org',{method:'POST',headers:{origin:'https://omarkhanemail1-cyber.github.io'},body:JSON.stringify(body)}),config,async(url,init)=>{
  if(init.body){
   assert.equal(init.body.get('code'),'fixture');
   return Response.json({access_token:'private-token'});
  }
  assert.equal(init.headers.Authorization,'Bearer private-token');
  return Response.json({user_id:'12345678901234'});
 });
 assert.deepEqual(await (await call({},{get:()=>null})).json(),{enabled:false});
 const {session}=await (await call({code:'fixture'})).json();
 assert.doesNotMatch(session,/private-token|12345678901234/);
 assert.equal((await call({session})).status,200);
 assert.equal((await call({session:session.slice(0,-1)+(session.endsWith('0')?'1':'0')})).status,403);
 const clock=Date.now;
 try{Date.now=()=>clock()+3601000;assert.equal((await call({session})).status,403)}finally{Date.now=clock}
});
