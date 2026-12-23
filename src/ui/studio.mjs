import {quote as quoteOrder} from '../systems/orders.mjs?v=48';
import {classics,legends,purchase,release} from '../systems/transfers.mjs?v=48';
import {transferPrice} from '../systems/economy.mjs';

export function classicHub({section,button,add,read,save,names}){
  const $=id=>document.getElementById(id);
  const guide=section(0,'Keyboard guide');
  const keys=add(guide,'p');
  guide.ontoggle=()=>{
    const key=k=>actionBindings[k]===' '?'Space':actionBindings[k].toUpperCase();
    keys.textContent='Arrows or configured movement keys · '+key('shift')+' sprint · '+key('j')+' pass / kick off · '+
      key('l')+' through ball · hold '+key('k')+' to shoot · '+key(' ')+' tackle · '+key('q')+' switch player';
  };
  button(guide,'Search the move guide',()=>show('moves'));
  const tracker=section(5,'Development roadmap');
  const overview=add(tracker,'p','Open to read the checklist.');
  const days=add(tracker,'div');
  tracker.ontoggle=async()=>{
    if(!tracker.open||days.children.length)return;
    try{
      const r=await fetch(new URL('../../docs/DEVELOPMENT_PLAN.md',import.meta.url),{cache:'no-store'});
      if(!r.ok)throw Error();
      const plan=await r.text();
      const tasks=plan.split(/^## Day /m).slice(1,13);
      if(tasks.length!==12)throw Error();
      let done=0,total=0;
      days.replaceChildren();
      for(const day of tasks){
        const rows=[...day.matchAll(/^- \[([ x])\] (.+)$/gm)];
        const checked=rows.filter(m=>m[1]==='x').length;
        const d=add(days,'details');
        add(d,'summary','Day '+day.split(' ')[0]+' · '+checked+'/'+rows.length);
        for(const [,mark,title] of rows)add(d,'p',(mark==='x'?'✓ ':'○ ')+title);
        done+=checked;total+=rows.length;
      }
      overview.textContent=done+' of '+total+' accepted in this build';
    }catch{overview.textContent='Checklist unavailable. Reopen to retry.';}
  };
  const database=$('ofDatabase');
  database.parentElement.addEventListener('toggle',()=>{
    const entries=Object.values(LEAGUES).flat();
    database.textContent=Object.keys(LEAGUES).length+' competitions · '+new Set(entries).size+' distinct teams · '+entries.length+' entries';
  });
  const theme=$('ofTheme');
  theme.value=read('ofTheme20','red')==='dark'?'dark':'red';
  theme.onchange();
  theme.addEventListener('change',()=>save('ofTheme20',theme.value));

  // Custom strips stay local and never overwrite the shipped kit data.
  const studio=section(3,'Jersey and badge studio');
  const select=add(studio,'select');
  select.setAttribute('aria-label','Team to customize');
  function input(label,type){
    const el=add(add(studio,'label',label+' '),'input');
    el.type=type;return el;
  }
  const primary=input('Shirt','color'),trim=input('Trim','color'),stripe=input('Stripes','checkbox');
  const initials=input('Shield letters','text');initials.maxLength=4;
  const preview=add(studio,'div');
  preview.style.cssText='width:140px;height:140px;margin:14px auto;padding-top:32px;clip-path:polygon(25% 0,40% 0,50% 9%,60% 0,75% 0,100% 20%,85% 40%,78% 32%,78% 100%,22% 100%,22% 32%,15% 40%,0 20%)';
  const shield=add(preview,'strong');
  shield.style.cssText='display:block;width:50%;margin:auto;clip-path:polygon(0 0,100% 0,90% 75%,50% 100%,10% 75%);padding:10px 0 15px;text-align:center';
  const status=add(studio,'output');
  const designs=window.ofDesigns=new Map();
  window.ofDesignVersion=0;
  const valid=d=>d&&[d.primary,d.trim].every(v=>/^#[0-9a-f]{6}$/i.test(v))&&/^[A-Z0-9]{1,4}$/.test(d.crest);
  const saved=read('ofKits20',[]);
  if(Array.isArray(saved))for(const entry of saved){
    if(Array.isArray(entry)&&names.has(entry[0])&&valid(entry[1])){
      const {primary,trim,stripes,crest}=entry[1];
      designs.set(entry[0],{primary,trim,stripes:!!stripes,crest,ink:day16KitLuminance(primary)>.2?'#101729':'#ffffff'});
    }
  }
  function draw(){
    const ink=day16KitLuminance(primary.value)>.2?'#101729':'#ffffff';
    const crest=initials.value.toUpperCase();
    preview.style.background=stripe.checked?'repeating-linear-gradient(90deg,'+primary.value+' 0 14px,'+trim.value+' 14px 28px)':primary.value;
    shield.style.background=ink;shield.style.color=primary.value;shield.textContent=crest;
    return {primary:primary.value,trim:trim.value,stripes:stripe.checked,crest,ink};
  }
  function load(){
    const team=select.value,d=designs.get(team);
    const colours=palette(team,'home');
    primary.value=colours[0];trim.value=colours[1];stripe.checked=!!d?.stripes;
    initials.value=d?.crest||team.replace(/[^a-z0-9]/gi,'').slice(0,3).toUpperCase()||'FC';
    draw();status.textContent='';
  }
  select.onchange=load;
  studio.ontoggle=()=>{
    if(!studio.open)return;
    select.replaceChildren();
    for(const n of [...names].sort())select.add(new Option(n,n));
    if(names.has(homeClub))select.value=homeClub;
    load();
  };
  for(const el of [primary,trim,stripe,initials])el.oninput=draw;
  function persist(){
    window.ofDesignVersion++;
    status.textContent=save('ofKits20',[...designs])?'Saved on this device':'Session only';
  }
  button(studio,'Apply home kit',()=>{
    const d=draw();
    if(!valid(d)){status.textContent='Use 1–4 letters or digits.';return;}
    designs.set(select.value,d);persist();
  });
  button(studio,'Restore original',()=>{designs.delete(select.value);load();persist();});

  const machine=section(2,'Football Time Machine');
  add(machine,'p','Replay a Barcelona final with historical starters. Ratings and shirt numbers are estimates.');
  function register(team,players,colours){
    officialClubRows[team]=players.map((p,i)=>(i+1)+' '+p.position+' '+p.name).join('|');
    nationalRatings[team]=players.map(p=>p.rating);
    COLORS[team]=colours;
  }
  function start(a,b){
    homeClub=a;awayClub=b;selectBestKits();startMatch();
  }
  for(const fixture of classics){
    const teams=['Barcelona',fixture.opponent].map((club,i)=>{
      const name=club+' '+fixture.year;
      const players=fixture.teams[i].split('|').map((name,j)=>({
        name,position:j===0?'GK':j<=4?'DF':j<=7?'MF':'FW',
        rating:legends.find(p=>p.name===name)?.rating||85
      }));
      register(name,players,palette(club,'home'));return name;
    });
    button(machine,fixture.year+' · Barcelona vs '+fixture.opponent,()=>start(...teams));
  }

  const market=section(3,'Legend transfers');
  market.id='legendMarket';
  add(market,'p','Estimated ratings · local currency only. Sign players for Legends XI. Nico, Ravi and Sol are fictional academy players.');
  const balance=add(market,'p'),player=add(market,'select');
  player.setAttribute('aria-label','Legend to sign');
  for(const p of legends)player.add(new Option(p.name+' · '+p.rating,p.id));
  const filters=add(market,'div');
  player.before(filters);
  const search=add(filters,'input');
  search.type='search';search.placeholder='Find a legend';search.setAttribute('aria-label','Player name');
  function filter(label,values){
    const field=add(filters,'select');field.setAttribute('aria-label',label);
    for(const value of values)field.add(new Option(value));
    field.onchange=drawCards;return field;
  }
  const view=filter('Collection',['Recommended','My Players','Watchlist']);
  const leagueFilter=filter('Playing career',['All leagues','La Liga','Serie A','Premier League','Academy']);
  const clubs=[[1],[1],[1],[1,2],[1,2,3],[1,2],[2],[2],[4],[4],[4]];
  const role=filter('Position',['All positions','GK','DF','MF','FW']);
  const rating=filter('Minimum rating',['All ratings','94','95','96']);
  const max=filter('Maximum O-Coins',['Any price','5000000','10000000','25000','100000','500000']);
  const sort=filter('Sort by',['Top rated','Lowest price','Name']);
  const orders=add(market,'details');
  add(orders,'summary','My orders · this session');
  const history=add(orders,'ol');
  function receipt(text){
    const line=add(history,'li','Completed · '+text);
    history.prepend(line);
  }
  const basket=new Set(),fills=[];
  const deal=add(filters,'details');add(deal,'summary','Buy or sell a group');
  const count=add(deal,'p','Select players below. One copy per player.');
  const side=add(deal,'select'),currency=add(deal,'select');
  side.setAttribute('aria-label','Order type');currency.setAttribute('aria-label','Payment currency');
  for(const name of ['buy','sell'])side.add(new Option(name));
  for(const name of ['coins','tokens'])currency.add(new Option(name));
  const limit=add(deal,'input');limit.type='number';limit.min=0;
  limit.placeholder='Optional total offer';limit.setAttribute('aria-label','Total offer');
  add(deal,'p','Buy at or below your offer. Sell at or above it. Unmatched orders expire immediately. Prices are fixed by rating.');
  const decision=add(deal,'output');decision.setAttribute('role','status');
  function selection(){
   count.textContent='Quantity '+basket.size+' · '+legends.filter(p=>basket.has(p.id)).map(p=>p.name).join(', ');
  }
  button(deal,'Review order',()=>{
   try{
    const q=quoteOrder(day16Records,[...basket],side.value,currency.value,limit.value===''?null:+limit.value);
    const description=side.value+' · '+q.fills.map(f=>f.name).join(', ')+' · '+q.total.toLocaleString()+' O-'+currency.value;
    if(!q.matched){
     decision.textContent='Offer expired. Listed total '+q.total.toLocaleString();
     history.prepend(add(history,'li','Expired · '+description));return;
    }
    if(!confirm('Confirm '+description+'?')){decision.textContent='Cancelled';return}
    if(!window.ofGuest)localStorage.setItem(day16RecordsKey,JSON.stringify(q.updated));
    day16Records=q.updated;fills.push(...q.fills);receipt(description);
    basket.clear();selection();decision.textContent='Completed';day16RenderRecords();
   }catch(error){decision.textContent=error.message}
  });
  button(deal,'Clear selection',()=>{basket.clear();selection();drawCards()});
  const valueBox=add(filters,'details');
  add(valueBox,'summary','Market value & session prices');
  const values=add(valueBox,'p'),chart=add(valueBox,'canvas');
  chart.width=460;chart.height=100;chart.style.maxWidth='100%';
  function recordPrice(id,currency){
   const p=legends.find(p=>p.id===id);
   fills.push({id,currency,unit:transferPrice(p.rating)[currency]});
  }
  function pricesFor(p){
   const prices=fills.filter(f=>f.id===p.id&&f.currency==='coins').map(f=>f.unit);
   const value=transferPrice(p.rating).coins;
   values.textContent=p.name+' · '+value.toLocaleString()+' O-Coins'+(prices.length?
     ' · Low '+Math.min(...prices).toLocaleString()+' · High '+Math.max(...prices).toLocaleString()+' · '+prices.length+' trades':' · No coin trades yet');
   chart.hidden=!prices.length;chart.setAttribute('aria-label',values.textContent);
   const ctx=chart.getContext('2d');ctx.clearRect(0,0,460,100);
   const series=prices.slice(-40);
   ctx.fillStyle='#8de6cb';
   series.forEach((n,i)=>ctx.fillRect(i*460/series.length,100-96*n/10000000,Math.min(36,450/series.length),96*n/10000000));
  }
  const watched=new Set(),cards=add(filters,'div');
  cards.className='legendGrid';
  search.oninput=drawCards;
  function drawCards(){
    cards.replaceChildren();
    const owned=id=>day16Records.signings.includes(id);
    const cost=p=>transferPrice(p.rating).coins;
    const rows=legends.filter(p=>p.name.toLowerCase().includes(search.value.trim().toLowerCase())
      &&(!leagueFilter.selectedIndex||clubs[legends.indexOf(p)].includes(leagueFilter.selectedIndex))
      &&(!role.selectedIndex||p.position===role.value)
      &&(!rating.selectedIndex||p.rating>=+rating.value)
      &&(!max.selectedIndex||cost(p)<=+max.value)
      &&(!view.selectedIndex||(view.selectedIndex===1?owned(p.id):watched.has(p.id))));
    rows.sort((a,b)=>sort.selectedIndex===2?a.name.localeCompare(b.name):sort.selectedIndex?cost(a)-cost(b):b.rating-a.rating);
    if(!rows.length)add(cards,'p','No matching players.');
    for(const p of rows){
      const tile=add(cards,'article');
      const pick=button(tile,'',()=>{
        player.value=p.id;
        if(owned(p.id))outgoing.value=p.id;
        refresh();
      });
      pick.setAttribute('aria-pressed',player.value===p.id);
      add(pick,'strong',(p.rating<85?'Academy · ':p.rating>=95?'Premium · ':'')+p.rating+'  ·  '+p.position);
      const shirt=add(pick,'span',p.name.split(' ').map(s=>s[0]).join(''));
      shirt.className='marketKit';shirt.setAttribute('aria-hidden','true');
      shirt.style.setProperty('--shirt',({GK:'#88e7a2',DF:'#92d8ff',MF:'#ffcf65',FW:'#ffad9b'})[p.position]);
      add(pick,'b',p.name);
      add(pick,'small',owned(p.id)?'In squad':cost(p).toLocaleString()+' O-Coins');
      const select=button(tile,basket.has(p.id)?'✓ Selected':'+ Order',()=>{
        if(basket.has(p.id))basket.delete(p.id);else basket.add(p.id);
        selection();deal.open=true;drawCards();
      });
      select.setAttribute('aria-pressed',basket.has(p.id));
      button(tile,watched.has(p.id)?'★ Watching':'☆ Watch',()=>{
        if(watched.has(p.id))watched.delete(p.id);else watched.add(p.id);
        drawCards();
      });
    }
  }
  const notice=add(market,'output');
  const buttons=['coins','tokens'].map(currency=>button(market,'',()=>{
    const chosen=legends[player.selectedIndex];
    try{
      const updated=purchase(day16Records,chosen,currency);
      if(!confirm('Sign '+chosen.name+' for '+transferPrice(chosen.rating)[currency].toLocaleString()+' O-'+currency+'?'))return;
      if(!window.ofGuest)localStorage.setItem(day16RecordsKey,JSON.stringify(updated));
      recordPrice(chosen.id,currency);
      receipt('Signed '+chosen.name+' · '+transferPrice(chosen.rating)[currency].toLocaleString()+' O-'+currency);
      day16Records=updated;
      day16RenderRecords();
      notice.textContent=chosen.name+' joined Legends XI.';
    }catch(error){notice.textContent=error instanceof DOMException?'Cannot save this purchase.':error.message;}
  }));
  add(market,'p','Coach desk · Sell for the listed price in the original currency, or trade toward the player selected above. Only purchases with a saved receipt qualify.');
  const outgoing=add(market,'select');
  outgoing.setAttribute('aria-label','Outgoing legend');
  const quote=add(market,'p');
  quote.id='tradeQuote';
  quote.setAttribute('aria-live','polite');
  function transfer(trade){
    try{
      const updated=release(day16Records,outgoing.value,trade?player.value:null);
      if(!confirm((trade?'Trade ':'Sell ')+outgoing.selectedOptions[0].text+(trade?'':' for '+(updated[day16Records.receipts[outgoing.value]]-day16Records[day16Records.receipts[outgoing.value]]).toLocaleString()+' O-'+day16Records.receipts[outgoing.value])+'?'))return;
      if(!window.ofGuest)localStorage.setItem(day16RecordsKey,JSON.stringify(updated));
      const method=day16Records.receipts[outgoing.value];
      recordPrice(outgoing.value,method);
      if(trade)recordPrice(player.value,method);
      receipt((trade?'Traded ':'Sold ')+outgoing.selectedOptions[0].text+(trade?' for '+player.selectedOptions[0].text:''));
      day16Records=updated;day16RenderRecords();notice.textContent='Transfer completed.';
    }catch(e){notice.textContent=e instanceof DOMException?'Cannot save transfer.':e.message}
  }
  const sell=button(market,'Sell via coach',()=>transfer(false));
  sell.dataset.coachSale='';
  const swap=button(market,'Trade via coach',()=>transfer(true));
  const exhibition=button(market,'Play Legends XI vs Barcelona',()=>{
    const positions=['GK','DF','DF','DF','DF','MF','MF','MF','FW','FW','FW'];
    const signed=legends.filter(p=>day16Records.signings.includes(p.id));
    const squad=positions.map((position,i)=>{
      const j=signed.findIndex(p=>p.position===position);
      return j<0?{position,name:'Academy '+(i+1),rating:75}:signed.splice(j,1)[0];
    });
    register('Legends XI',squad,['#311665','#f2c74d']);start('Legends XI','Barcelona');
  });
  function refresh(){
    drawCards();
    const r=day16Records,p=legends[player.selectedIndex],prices=transferPrice(p.rating);
    pricesFor(p);
    balance.textContent=r.coins.toLocaleString()+' O-Coins · '+r.tokens.toLocaleString()+' O-Tokens';
    buttons[0].textContent='Pay '+prices.coins.toLocaleString()+' O-Coins';
    buttons[1].textContent='Pay '+prices.tokens.toLocaleString()+' O-Tokens';
    for(const b of buttons)b.disabled=r.signings.includes(p.id);
    const prior=outgoing.value;
    outgoing.replaceChildren();
    for(const l of legends)if(r.signings.includes(l.id)&&r.receipts?.[l.id])outgoing.add(new Option(l.name+' · '+r.receipts[l.id],l.id));
    if([...outgoing.options].some(o=>o.value===prior))outgoing.value=prior;
    sell.disabled=swap.disabled=!outgoing.value;
    const held=legends.find(l=>l.id===outgoing.value);
    if(!held)quote.textContent='Sign a legend first to see your trade credit. Only players with a purchase receipt qualify.';
    else{
      const currency=r.receipts[held.id],credit=transferPrice(held.rating)[currency],difference=prices[currency]-credit;
      const amount=n=>Math.abs(n).toLocaleString()+' O-'+currency;
      const invalid=r.signings.includes(p.id);
      swap.disabled=invalid||difference>r[currency];
      quote.textContent=held.name+' · Sale value '+amount(credit)+' · '+(invalid?'Choose a player you do not own.':
        p.name+' · '+(difference===0?'Even trade':difference>0?'You pay '+amount(difference):'You receive '+amount(difference))+
        (swap.disabled?' · Short by '+amount(difference-r[currency]):' · Balance after trade '+amount(r[currency]-difference)));
    }
    exhibition.disabled=!legends.some(p=>r.signings.includes(p.id));
  }
  player.onchange=()=>{notice.textContent='';refresh();};
  outgoing.onchange=refresh;
  window.addEventListener('guest-start',()=>{basket.clear();fills.length=0;selection();watched.clear();history.replaceChildren();refresh()});
  window.addEventListener('of-wallet',refresh);refresh();
}
