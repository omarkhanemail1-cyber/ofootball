// In-memory PostgreSQL for two isolated browser contexts. No network listener.
import {PGlite} from '@electric-sql/pglite';
import {readFileSync} from 'node:fs';
import {createInterface} from 'node:readline';
const db=new PGlite();
const ids=[crypto.randomUUID(),crypto.randomUUID()];
await db.exec(`create role anon;create role authenticated;create schema auth;
create table auth.users(id uuid primary key);
create function auth.uid() returns uuid language sql as $$select current_setting('app.uid')::uuid$$;
insert into auth.users values ('${ids[0]}'),('${ids[1]}');`);
for(const file of ['20261215000000_day22','20261219000000_day26','20261219000100_clubs','20261222000000_duels','20261223000000_friend_phrases']){
 await db.exec(readFileSync('supabase/migrations/'+file+'.sql','utf8'));
}
const id=crypto.randomUUID();
if(!process.argv.includes('--unpaired'))await db.query('insert into of22.pairs(id,a,b) values($1,least($2::uuid,$3::uuid),greatest($2::uuid,$3::uuid))',[id,...ids]);
await db.exec('set role authenticated');
console.log(id);
for await(const line of createInterface({input:process.stdin})){
 const [n,op,body,endpoint]=JSON.parse(line);
 await db.exec("set app.uid='"+ids[n]+"'");
 try{
  const r=await db.query(endpoint==='of_game22'?'select public.of_game22($1,$2) as x':endpoint==='of_phrases30'?'select public.of_phrases30($1,$2) as x':endpoint==='of_duel29'?'select public.of_duel29($1,$2) as x':'select public.of_club26($1,$2) as x',[op,body]);
  console.log(JSON.stringify(r.rows[0].x));
 }catch{console.log('null')}
}
await db.close();
