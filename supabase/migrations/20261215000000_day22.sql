create schema of22;
revoke all on schema of22 from public, anon, authenticated;
create table of22.saves (
 player uuid primary key references auth.users on delete cascade,
 snapshot jsonb not null check (jsonb_typeof(snapshot)='object' and octet_length(snapshot::text)<=131072),
 revision integer not null default 1,
 modified timestamptz not null default now()
);
create table of22.invites (
 sender uuid primary key references auth.users on delete cascade,
 code uuid unique not null default gen_random_uuid(),
 expires timestamptz not null default now()+interval '15 minutes'
);
create table of22.pairs (
 id uuid primary key default gen_random_uuid(),
 a uuid not null references auth.users on delete cascade,
 b uuid not null references auth.users on delete cascade,
 challenge uuid, seed integer, expires timestamptz, joined boolean default false,
 host uuid, result_a jsonb, result_b jsonb,
 unique(a,b), check(a<b)
);
create index pairs_b on of22.pairs(b);
alter table of22.saves enable row level security;
alter table of22.invites enable row level security;
alter table of22.pairs enable row level security;

-- No table grants. Every operation derives its caller from Supabase Auth.
create function public.of_game22(op text, payload jsonb default '{}')
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 me uuid := auth.uid();
 peer uuid;
 pair of22.pairs;
 result jsonb;
 rev integer;
begin
 if me is null then raise exception 'Sign in first'; end if;
 if op='read' then
  select to_jsonb(s)-'player' into result from of22.saves s where player=me;
  return coalesce(result,'{"revision":0}');
 elsif op='save' then
  if (payload->>'revision')::integer=0 then
   insert into of22.saves(player,snapshot) values(me,payload->'snapshot')
    on conflict do nothing returning revision into rev;
  else
   update of22.saves set snapshot=payload->'snapshot',modified=now(),revision=revision+1
    where player=me and revision=(payload->>'revision')::integer returning revision into rev;
  end if;
  if rev is null then raise exception 'Save changed'; end if;
  return jsonb_build_object('revision',rev);
 elsif op='invite' then
  insert into of22.invites(sender) values(me) on conflict(sender)
   do update set code=default,expires=default returning jsonb_build_object('code',code) into result;
  return result;
 elsif op='accept' then
  delete from of22.invites where code=(payload->>'code')::uuid and sender<>me and expires>now() returning sender into peer;
  if peer is null then raise exception 'Invalid invite'; end if;
  insert into of22.pairs(a,b) values(least(me,peer),greatest(me,peer)) on conflict do nothing;
 elsif op='friends' then
  select coalesce(jsonb_agg(jsonb_build_object('id',id,'host',host=me,'seed',seed,
    'challenge',case when expires>now() then challenge end,'joined',joined,
    'mine',case when a=me then result_a else result_b end,
    'theirs',case when a=me then result_b else result_a end) order by id),'[]')
    into result from of22.pairs where me in (a,b);
  return result;
 else
  select * into strict pair from of22.pairs where id=(payload->>'id')::uuid and me in (a,b) for update;
  if op='remove' then delete from of22.pairs where id=pair.id;
  elsif op='host' and (pair.expires is null or pair.expires<=now() or
    (pair.result_a is not null and pair.result_b is not null)) then
   update of22.pairs set host=me,challenge=gen_random_uuid(),seed=floor(random()*1000000)::integer,
    joined=false,result_a=null,result_b=null,expires=now()+interval '24 hours' where id=pair.id;
  elsif pair.expires>now() and pair.challenge=(payload->>'challenge')::uuid then
   if op='join' and pair.host<>me then update of22.pairs set joined=true where id=pair.id;
   elsif op='finish' and pair.joined then
    result=payload->'score';
    if result is null or result::text !~ '^\[[0-9]{1,3}, [0-9]{1,3}\]$' then raise exception 'Invalid score'; end if;
    if pair.a=me and pair.result_a is null then update of22.pairs set result_a=result where id=pair.id;
    elsif pair.b=me and pair.result_b is null then update of22.pairs set result_b=result where id=pair.id;
    else raise exception 'Already completed'; end if;
   else raise exception 'Unavailable'; end if;
  else raise exception 'Unavailable'; end if;
 end if;
 return '{"ok":true}';
end $$;
revoke all on function public.of_game22(text,jsonb) from public,anon;
grant execute on function public.of_game22(text,jsonb) to authenticated;
