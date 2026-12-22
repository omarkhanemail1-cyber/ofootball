-- One short-lived, unranked head-to-head session per existing friendship.
create table of22.duels (
 pair_id uuid primary key references of22.pairs(id) on delete cascade,
 captain uuid not null, home integer not null check(home between 0 and 7),
 away integer check(away between 0 and 7 and away<>home),
 room uuid not null default gen_random_uuid(),
 expires timestamptz not null default now()+interval '20 minutes',
 connected timestamptz, last_frame timestamptz, frame jsonb,
 input integer not null default 0
);
alter table of22.duels enable row level security;
revoke all on of22.duels from public,anon,authenticated;
create function public.of_duel29(op text,payload jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 me uuid:=auth.uid();
 pair uuid;
 d of22.duels;
 t timestamptz:=clock_timestamp();
 data jsonb:=payload->'data';
 host boolean;
begin
 if me is null or octet_length(payload::text)>1024 then raise exception 'Unavailable';end if;
 select id into strict pair from of22.pairs
 where id=(payload->>'id')::uuid and me in(a,b)
 and not (blocked_a or blocked_b or muted_a or muted_b) for update;
 delete from of22.duels where pair_id=pair and expires<=t;
 if op='invite' then
  insert into of22.duels(pair_id,captain,home) values(pair,me,(payload->>'team')::integer);
 end if;
 select * into d from of22.duels where pair_id=pair for update;
 if not found then
  if op='status' then return '{}';end if;
  raise exception 'Expired';
 end if;
 host:=me=d.captain;
 if op in ('status','invite') then
  return jsonb_build_object('host',host,'home',d.home,'away',d.away,'room',d.room);
 end if;
 if d.room is distinct from (payload->>'room')::uuid then raise exception 'Expired';end if;
 if op='stop' or (op='finish' and host) then
  delete from of22.duels where pair_id=pair;
 elsif op='accept' and not host and d.away is null and payload->>'team' ~ '^[0-7]$' then
  update of22.duels set away=(payload->>'team')::integer where pair_id=pair;
 elsif d.away is null then raise exception 'Waiting for friend';
 elsif op='input' and not host and jsonb_typeof(data)='number' and data::text ~ '^[0-9]{1,2}$' and data::integer between 0 and 63 then
  update of22.duels set input=data::integer,connected=t where pair_id=pair;
  return jsonb_build_object('frame',d.frame,'stale',d.last_frame is null or d.last_frame<t-interval '4 seconds');
 elsif op='frame' and host then
  if jsonb_typeof(data) is distinct from 'array' or jsonb_array_length(data)<>50 or exists(
   select 1 from jsonb_array_elements(data) with ordinality as item(v,n)
   where jsonb_typeof(v)<>'number' or v::text !~ '^[0-9]{1,4}$'
   or (n<=46 and v::integer>100) or (n=50 and v::integer>21)
  ) then raise exception 'Invalid frame';end if;
  update of22.duels set frame=data,last_frame=t where pair_id=pair;
  return jsonb_build_object('keys',case when d.connected>t-interval '1 second' then d.input else 0 end,
    'ready',coalesce(d.connected>t-interval '4 seconds',false));
 else raise exception 'Unavailable'; end if;
 return '{}';
end;
$$;
revoke execute on function public.of_duel29(text,jsonb) from public,anon;
grant execute on function public.of_duel29(text,jsonb) to authenticated;
