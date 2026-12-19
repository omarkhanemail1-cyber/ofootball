alter table of22.pairs add column muted_a boolean not null default false,
 add column muted_b boolean not null default false,
 add column blocked_a boolean not null default false,
 add column blocked_b boolean not null default false,
 add column cup boolean not null default false;
create table of22.reports(
 reporter uuid references auth.users on delete cascade,
 subject uuid references auth.users on delete cascade,
 reported_at timestamptz default now(),
 primary key(reporter,subject), check(reporter<>subject)
);
alter table of22.reports enable row level security;
revoke all on of22.reports from public,anon,authenticated;
create or replace function public.of_game22(op text, payload jsonb default '{}')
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
 elsif op='blocked' then
  select coalesce(jsonb_agg(jsonb_build_object('id',id)),'[]') into result from of22.pairs
   where (me=a and blocked_a) or (me=b and blocked_b);
  return result;
 elsif op='friends' then
  select coalesce(jsonb_agg(jsonb_build_object('id',id,'host',host=me,'seed',seed,'cup',cup,'muted',case when me=a then muted_a else muted_b end,
    'challenge',case when expires>now() then challenge end,'joined',joined,
    'mine',case when a=me then result_a else result_b end,
    'theirs',case when a=me then result_b else result_a end) order by id),'[]')
    into result from of22.pairs where me in (a,b) and not blocked_a and not blocked_b;
  return result;
 else
  select * into strict pair from of22.pairs where id=(payload->>'id')::uuid and me in (a,b) for update;
  if op='unblock' then
   if (me=pair.a and pair.blocked_a) or (me=pair.b and pair.blocked_b) then
    if (me=pair.a and pair.blocked_b) or (me=pair.b and pair.blocked_a) then
     update of22.pairs set blocked_a=a<>me,blocked_b=b<>me where id=pair.id;
    else delete from of22.pairs where id=pair.id;
    end if;
   end if;
  elsif pair.blocked_a or pair.blocked_b then raise exception 'Unavailable';
  elsif op='block' then
   update of22.pairs set blocked_a=a=me,blocked_b=b=me,challenge=null,expires=null,
    joined=false,result_a=null,result_b=null,host=null where id=pair.id;
  elsif op='report' then
   insert into of22.reports(reporter,subject) values(me,case when pair.a=me then pair.b else pair.a end)
    on conflict(reporter,subject) do update set reported_at=now();
  elsif op in ('mute','unmute') then
   if pair.a=me then update of22.pairs set muted_a=(op='mute') where id=pair.id;
   else update of22.pairs set muted_b=(op='mute') where id=pair.id;
   end if;
  elsif op='remove' then delete from of22.pairs where id=pair.id;
  elsif op in ('host','cup') and (pair.expires is null or pair.expires<=now() or
    (pair.result_a is not null and pair.result_b is not null)) then
   update of22.pairs set cup=(op='cup'),host=me,challenge=gen_random_uuid(),seed=floor(random()*1000000)::integer,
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
