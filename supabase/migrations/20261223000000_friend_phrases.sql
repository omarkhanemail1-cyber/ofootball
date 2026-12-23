-- Temporary opt-in, per friendship. Only a fixed vocabulary of numeric codes.
create table of22.phrases (
 pair_id uuid primary key references of22.pairs(id) on delete cascade,
 until_a timestamptz,until_b timestamptz,
 sent_a timestamptz,sent_b timestamptz,
 messages jsonb not null default '[]'
);
alter table of22.phrases enable row level security;
revoke all on of22.phrases from public,anon,authenticated;

create function of22.clear_phrases() returns trigger language plpgsql
security definer set search_path='' as $$
begin
 delete from of22.phrases where pair_id=new.id;
 return new;
end $$;
revoke all on function of22.clear_phrases() from public,anon,authenticated;
create trigger clear_friend_phrases after update of blocked_a,blocked_b,muted_a,muted_b on of22.pairs
for each row when (new.blocked_a or new.blocked_b or new.muted_a or new.muted_b)
execute function of22.clear_phrases();

create function public.of_phrases30(op text,payload jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 me uuid:=auth.uid();
 p of22.pairs;
 chat of22.phrases;
 t timestamptz:=clock_timestamp();
 first_side boolean;
 ready boolean;
begin
 if me is null or payload is null or jsonb_typeof(payload)<>'object'
 or octet_length(payload::text)>160 or (payload-'id'-'phrase')<>'{}'::jsonb then
  raise exception 'Unavailable';
 end if;
 select * into strict p from of22.pairs where id=(payload->>'id')::uuid
 and me in (a,b) and not (blocked_a or blocked_b or muted_a or muted_b) for update;
 first_side:=me=p.a;
 if op='off' then
  delete from of22.phrases where pair_id=p.id;
  return '{"enabled":false,"ready":false,"messages":[]}';
 end if;
 if op='on' then
  insert into of22.phrases(pair_id) values(p.id) on conflict do nothing;
  update of22.phrases set
   messages=case when until_a>t and until_b>t then messages else '[]'::jsonb end,
   until_a=case when first_side then t+interval '20 minutes' else until_a end,
   until_b=case when not first_side then t+interval '20 minutes' else until_b end
  where pair_id=p.id;
 end if;
 select * into chat from of22.phrases where pair_id=p.id;
 ready:=coalesce(chat.until_a>t and chat.until_b>t,false);
 if op='say' then
  if not ready or jsonb_typeof(payload->'phrase') is distinct from 'number'
   or (payload->>'phrase')!~'^[0-9]$'
   or (case when first_side then chat.sent_a else chat.sent_b end)>t-interval '2 seconds'
   then raise exception 'Unavailable';end if;
  if jsonb_array_length(chat.messages)>=8 then chat.messages:=chat.messages-0;end if;
  chat.messages:=chat.messages||jsonb_build_array(jsonb_build_array(first_side,payload->'phrase'));
  update of22.phrases set messages=chat.messages,
   sent_a=case when first_side then t else sent_a end,
   sent_b=case when not first_side then t else sent_b end where pair_id=p.id;
 elsif op is null or op not in ('read','on') then raise exception 'Unavailable';
 end if;
 return jsonb_build_object('enabled',coalesce((case when first_side then chat.until_a else chat.until_b end)>t,false),
 'ready',ready,'first',first_side,'messages',case when ready then chat.messages else '[]'::jsonb end);
end $$;
revoke all on function public.of_phrases30(text,jsonb) from public,anon;
grant execute on function public.of_phrases30(text,jsonb) to authenticated;
