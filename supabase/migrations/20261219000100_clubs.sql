-- Two-member clubs. Only numeric inputs and pitch positions cross the wire.
create table of22.clubs (
 pair_id uuid primary key references of22.pairs(id) on delete cascade,
 captain uuid not null, accepted boolean not null default false,
 team integer not null check(team between 0 and 7),
 stage integer not null default 0, history jsonb not null default '[]',
 room uuid, opened timestamptz, connected timestamptz,
 frame jsonb, input integer not null default 0, last_frame timestamptz
);
alter table of22.clubs enable row level security;
revoke all on of22.clubs from public,anon,authenticated;

create function public.of_club26(op text,payload jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 me uuid:=auth.uid();
 p of22.pairs;
 c of22.clubs;
 now_at timestamptz:=clock_timestamp();
 host boolean;
 data jsonb:=payload->'data';
 h integer; a integer;
begin
 if me is null or octet_length(payload::text)>1024 then raise exception 'Unavailable';end if;
 select * into strict p from of22.pairs as pair where id=(payload->>'id')::uuid and me in (pair.a,pair.b)
   and not (blocked_a or blocked_b or muted_a or muted_b) for share;
 if op='invite' then
  insert into of22.clubs(pair_id,captain,team) values(p.id,me,(payload->>'team')::integer);
 end if;
 select * into c from of22.clubs where pair_id=p.id for update;
 if not found then
  if op='status' then return '{}'::jsonb;end if;
  raise exception 'Unavailable';
 end if;
 host:=me=c.captain;
 if op='leave' then
  delete from of22.clubs where pair_id=p.id;
  return '{}'::jsonb;
 elsif op='accept' and not host then
  update of22.clubs set accepted=true where pair_id=p.id returning * into c;
 elsif op='open' and host and c.accepted and c.stage<8 then
  update of22.clubs set room=gen_random_uuid(),opened=now_at,connected=null,
   last_frame=null,frame=null,input=0 where pair_id=p.id returning * into c;
 elsif op='reset' and host and c.stage=8 then
  update of22.clubs set stage=0,history='[]' where pair_id=p.id returning * into c;
 elsif op not in ('status','invite') then
  if c.room is null or c.room is distinct from (payload->>'room')::uuid or
     not c.accepted or now_at>c.opened+interval '20 minutes' then raise exception 'Expired';end if;
  if op='stop' then
   update of22.clubs set room=null,frame=null,input=0,connected=null where pair_id=p.id;
   return '{}';
  elsif op='input' and not host and jsonb_typeof(data)='number' and data::text ~ '^[0-9]{1,2}$' and data::integer between 0 and 31 then
   update of22.clubs set input=data::integer,connected=now_at where pair_id=p.id;
   return jsonb_build_object('frame',c.frame,'stale',c.last_frame is null or c.last_frame<now_at-interval '4 seconds');
  elsif op='frame' and host then
   if jsonb_typeof(data) is distinct from 'array' or jsonb_array_length(data)<>50 or
      exists(select 1 from jsonb_array_elements(data) as e where jsonb_typeof(e)<>'number' or e::text !~ '^[0-9]{1,3}$')
     then raise exception 'Invalid frame';end if;
   update of22.clubs set frame=data,last_frame=now_at where pair_id=p.id;
   return jsonb_build_object('keys',case when c.connected>now_at-interval '1 second' then c.input else 0 end,
     'ready',coalesce(c.connected>now_at-interval '4 seconds',false));
  elsif op='finish' and host and c.connected>now_at-interval '5 seconds' and c.last_frame>now_at-interval '5 seconds' then
   h:=(c.frame->>46)::integer;a:=(c.frame->>47)::integer;
   update of22.clubs set room=null,input=0,frame=null,connected=null,
    stage=case when c.stage<3 then c.stage+1 when h>a then c.stage+1 when h=a then c.stage else 8 end,
    history=jsonb_insert(c.history,'{-1}',jsonb_build_array(c.stage,h,a),true)
    where pair_id=p.id;
   return '{"ok":true}';
  else raise exception 'Unavailable';
  end if;
 end if;
 return jsonb_build_object('captain',host,'accepted',c.accepted,'team',c.team,'stage',c.stage,'history',c.history,
   'room',case when c.opened>now_at-interval '20 minutes' then c.room end);
end $$;
revoke all on function public.of_club26(text,jsonb) from public,anon;
grant execute on function public.of_club26(text,jsonb) to authenticated;
