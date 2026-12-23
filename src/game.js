// Positions stay normalized for saves, AI and replays. Linear pace is in pitch units.
const pitchRatio=132/105;
let attackSign=1,teamPlan='Balanced';

const LEAGUES={
"International · Europe":["Austria","Belgium","Bosnia and Herzegovina","Croatia","Czechia","England","France","Germany","Italy","Netherlands","Norway","Portugal","Scotland","Spain","Sweden","Switzerland","Türkiye","Ukraine","Poland","Denmark","Wales","Greece","Serbia"],
"International · Africa":["Algeria","Cabo Verde","Congo DR","Côte d'Ivoire","Egypt","Ghana","Morocco","Senegal","South Africa","Tunisia","Nigeria","Cameroon","Mali"],
"International · Asia":["Australia","IR Iran","Iraq","Japan","Jordan","Korea Republic","Qatar","Saudi Arabia","Uzbekistan","China","India","Indonesia","United Arab Emirates"],
"International · North & Central America":["Canada","Curaçao","Haiti","Mexico","Panama","USA","Costa Rica","Jamaica","Honduras"],
"International · South America":["Argentina","Brazil","Colombia","Ecuador","Paraguay","Uruguay","Chile","Peru","Bolivia","Venezuela"],
"International · Oceania":["New Zealand","Fiji","Tahiti"],
"Argentina · Club selection":["River Plate","Boca Juniors","Racing Club","Independiente","San Lorenzo","Vélez Sarsfield","Estudiantes","Rosario Central","Newell's Old Boys","Lanús","Talleres","Huracán","Argentinos Juniors"],
"England · Premier League":["Arsenal","Aston Villa","Bournemouth","Brentford","Brighton","Burnley","Chelsea","Crystal Palace","Everton","Fulham","Leeds United","Liverpool","Manchester City","Manchester United","Newcastle United","Nottingham Forest","Sunderland","Tottenham Hotspur","West Ham United","Wolverhampton Wanderers"],
"England · Championship":["Birmingham City","Blackburn Rovers","Bristol City","Charlton Athletic","Coventry City","Derby County","Hull City","Ipswich Town","Leicester City","Middlesbrough","Millwall","Norwich City","Oxford United","Portsmouth","Preston North End","Queens Park Rangers","Sheffield United","Sheffield Wednesday","Southampton","Stoke City","Swansea City","Watford","West Bromwich Albion","Wrexham"],
"Spain · La Liga":["Alavés","Athletic Club","Atlético Madrid","Barcelona","Celta Vigo","Elche","Espanyol","Getafe","Girona","Levante","Mallorca","Osasuna","Rayo Vallecano","Real Betis","Real Madrid","Real Oviedo","Real Sociedad","Sevilla","Valencia","Villarreal"],
"Germany · Bundesliga":["Augsburg","Bayer Leverkusen","Bayern Munich","Borussia Dortmund","Borussia Mönchengladbach","Eintracht Frankfurt","Freiburg","Hamburger SV","Heidenheim","Hoffenheim","Mainz 05","RB Leipzig","St. Pauli","Union Berlin","Werder Bremen","Wolfsburg","Schalke 04","Cologne"],
"Italy · Serie A":["Atalanta","Bologna","Cagliari","Como","Cremonese","Fiorentina","Genoa","Inter","Juventus","Lazio","Lecce","AC Milan","Napoli","Parma","Pisa","Roma","Sassuolo","Torino","Udinese","Verona"],
"France · Ligue 1":["Angers","Auxerre","Brest","Le Havre","Lens","Lille","Lorient","Lyon","Marseille","Monaco","Nantes","Nice","Paris FC","Paris Saint-Germain","Rennes","Strasbourg","Toulouse","Metz"],
"Canada · Canadian Premier League":["Atlético Ottawa","Cavalry FC","Forge FC","Halifax Wanderers","Pacific FC","Valour FC","Vancouver FC","York United"],
"USA / Canada · MLS":["Atlanta United","Austin FC","Charlotte FC","Chicago Fire","FC Cincinnati","Colorado Rapids","Columbus Crew","D.C. United","FC Dallas","Houston Dynamo","Inter Miami","LA Galaxy","Los Angeles FC","Minnesota United","CF Montréal","Nashville SC","New England Revolution","New York City FC","New York Red Bulls","Orlando City","Philadelphia Union","Portland Timbers","Real Salt Lake","San Diego FC","San Jose Earthquakes","Seattle Sounders","Sporting Kansas City","St. Louis City SC","Toronto FC","Vancouver Whitecaps"],
"Netherlands · Eredivisie":["Ajax","AZ Alkmaar","Excelsior","FC Groningen","FC Twente","FC Utrecht","Feyenoord","Fortuna Sittard","Go Ahead Eagles","Heracles Almelo","NAC Breda","NEC Nijmegen","PEC Zwolle","PSV","SC Heerenveen","Sparta Rotterdam","Telstar","Willem II"],
"Portugal · Primeira Liga":["Arouca","Benfica","Boavista","Braga","Casa Pia","Estoril","Famalicão","Farense","Gil Vicente","Moreirense","Nacional","Porto","Rio Ave","Santa Clara","Sporting CP","Vitória SC"],
"Brazil · Série A":["Atlético Mineiro","Bahia","Botafogo","Bragantino","Ceará","Corinthians","Cruzeiro","Flamengo","Fluminense","Fortaleza","Grêmio","Internacional","Juventude","Mirassol","Palmeiras","Santos","São Paulo","Sport Recife","Vasco da Gama","Vitória"],
"Saudi Arabia · Pro League":["Al Ahli","Al Ettifaq","Al Fateh","Al Fayha","Al Hazem","Al Hilal","Al Ittihad","Al Khaleej","Al Nassr","Al Okhdood","Al Qadsiah","Al Riyadh","Al Shabab","Al Taawoun","Al Wehda","Damac","NEOM SC"]
};
const COLORS={"River Plate":["#ffffff","#d71920"],"Boca Juniors":["#123b86","#ffcc00"],"Racing Club":["#85c9ef","#ffffff"],"Independiente":["#d71920","#ffffff"],"San Lorenzo":["#162b61","#b51d35"],"Vélez Sarsfield":["#ffffff","#2352a1"],"Estudiantes":["#d71920","#ffffff"],"Rosario Central":["#173b78","#ffcc00"],"Newell\u0027s Old Boys":["#bd202e","#151515"],"Lanús":["#741d38","#ffffff"],"Talleres":["#172b58","#ffffff"],"Huracán":["#ffffff","#d71920"],"Argentinos Juniors":["#d71920","#ffffff"],"Italy":["#1855a5","#ffffff"],"Nigeria":["#16834b","#ffffff"],"Chile":["#d71920","#ffffff"],"Barcelona":["#163a8a","#a51e45"],"Real Madrid":["#eeeeee","#f2a6bf"],"Arsenal":["#d71920","#ffffff"],"Chelsea":["#034694","#f5f5f5"],"Liverpool":["#c8102e","#e9e9e9"],"Manchester City":["#6cabdd","#1c2c5b"],"Manchester United":["#da291c","#f2f2f2"],"Bayern Munich":["#dc052d","#eeeeee"],"Borussia Dortmund":["#fdee00","#111111"],"Inter":["#00529f","#eeeeee"],"Juventus":["#eeeeee","#111111"],"AC Milan":["#c8102e","#111111"],"Paris Saint-Germain":["#004170","#eeeeee"],"Toronto FC":["#b5121b","#eeeeee"],"Vancouver Whitecaps":["#e9eef2","#102b55"],"Inter Miami":["#f7a8b8","#222222"]};
LEAGUES['Türkiye · Süper Lig']=Object.keys(roster22).filter(name=>roster22[name].source.startsWith('tur.1/'));
for(const [id,title] of Object.entries({
 'uefa.wchampions':'Women · European selection','eng.w.1':'Women · England','usa.nwsl':'Women · USA','uefa.weuro':'Women · European nations',
 'mex.1':'Mexico · Liga MX','bel.1':'Belgium · Pro League','sco.1':'Scotland · Premiership'
}))LEAGUES[title]=groups26[id];
for(const [id,region] of Object.entries({'uefa.euro':'Europe','caf.nations':'Africa','concacaf.gold':'North & Central America'}))LEAGUES['International · '+region].push(...groups26[id]);
for(const [key,title] of Object.entries({'jpn.1':'Japan · J1 League','den.1':'Denmark · Superliga','sui.1':'Switzerland · Super League','caf.nations':'International · Africa'})){
 const rows=squadSnapshots[key];
 LEAGUES[title]=Array.from(new Set([...(LEAGUES[title]||[]),...Object.keys(rows)]));
 Object.assign(roster22,rows);
}
for(const [name,row] of Object.entries(roster22))COLORS[name]=row.kit.map(c=>'#'+c);
let matchDuration=300;
let league="",homeClub="Barcelona",awayClub="Real Madrid",kits={home:"home",away:"away"},players=[],score=[0,0],seconds=0,clockTimer=null,paused=false,stamina=100,lesson=0,activePlayer=0,ballPos={x:50,y:50},possession="home";
const lessons=[
["Movement","Use W, A, S and D to move your controlled player around the pitch. Hold SHIFT to sprint. Release the keys to slow down."],
["Passing","Press J for a short pass to a nearby teammate. Press L for a forward through pass into space."],
["Shooting","Press K near the opponent's goal. A shot travels toward goal; get closer and face the target for a better chance."],
["Dribbling & skills","Move while keeping the ball close. Use Skill (E) to alternate a step-over and a sole roll. Aim toward space to burst past the defender."],
["Defending","When you do not have the ball, move toward the opponent. Press SPACE to attempt a tackle. Time it carefully."],
["Switch player","Press Q to cycle between your team's players and select the best defender or passing option."],
["Set pieces","Corners, goal kicks, throw-ins and free kicks restart play from the appropriate place. Penalties follow a foul in the penalty area."],
["Football rules","Avoid offside: an attacker cannot gain an advantage by being nearer the goal line than both the ball and the second-last opponent when the ball is played. Avoid reckless fouls and respect the referee."]
];
const moveData=[["Dribbling","Close control · sprint dribble · shielding · change of pace"],["Feints","Body feint · step-over · double step-over · scissors · fake shot"],["Turns","Drag-back · roulette · Cruyff turn · spin turn · stop-and-go"],["Passing","Short pass · driven pass · lofted pass · through ball · one-two"],["Shooting","Power shot · finesse/curl · chip · volley · half-volley · header"],["Defending","Jockey · standing tackle · slide tackle · block · interception"],["First touch","Cushioned touch · directional touch · chest control · thigh control"],["Set pieces","Corner · free kick · penalty · throw-in · goal kick"],["Goalkeeping","Catch · parry · dive · rush out · distribute"],["Match rules","Offside · fouls · advantage · handball · cards · added time · substitutions"]];
function show(id){if(id!=="match")clearInterval(clockTimer);document.querySelectorAll(".screen").forEach(s=>s.classList.remove("active"));document.getElementById(id).classList.add("active");if(id==="leagues")renderLeagues();if(id==="moves")renderMoves();if(id==="tutorial")renderLesson();if(id==="lineup")renderLineup()}
const ofBadgeStyle=document.createElement("style");ofBadgeStyle.textContent="#leagueGrid,#clubGrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:12px;background:#101b30;padding:14px;border-radius:14px}#leagueGrid>p{grid-column:1/-1}#leagueGrid .ofBadgeTile,#clubGrid .ofBadgeTile{aspect-ratio:1;min-width:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;text-align:center;padding:8px;background:#263b55;color:white;border:1px solid #52718c;border-radius:12px} .ofBadgeTile svg{width:55%;height:55%;max-width:76px;flex-shrink:0}.ofBadgeTile b{font-size:12px;overflow-wrap:anywhere;line-height:1.15}.ofBadgeTile small{font-size:10px}";document.head.append(ofBadgeStyle);
function ofBadgeTile(name,subtitle,colors){const b=document.createElement("button");b.className="card ofBadgeTile";const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");svg.setAttribute("viewBox","0 0 100 100");const shape=document.createElementNS(svg.namespaceURI,"path");shape.setAttribute("d","M10 10 H90 V55 Q90 80 50 95 Q10 80 10 55 Z");shape.setAttribute("fill",colors[0]);shape.setAttribute("stroke",colors[1]);shape.setAttribute("stroke-width","5");svg.append(shape);const label=document.createElementNS(svg.namespaceURI,"text");label.setAttribute("x","50");label.setAttribute("y","55");label.setAttribute("text-anchor","middle");label.setAttribute("font-size","22");label.setAttribute("font-weight","bold");label.setAttribute("fill","white");label.setAttribute("stroke","#101820");label.setAttribute("stroke-width","0.6");label.textContent=name.split(/\s+/).map(x=>x[0]).join("").slice(0,4).toUpperCase();svg.append(label);b.append(svg);if(window.ofDesigns?.has(name))label.textContent=window.ofDesigns.get(name).crest;
 else ofLoadBadge(b,svg,name,subtitle);const title=document.createElement("b");title.textContent=name;b.append(title);if(subtitle){const sub=document.createElement("small");sub.textContent=subtitle;b.append(sub);}return b;}
function renderLeagues(){leagueGrid.innerHTML="";const scope=document.createElement("p");scope.textContent="Club & international football · Current game database";leagueGrid.append(scope);Object.keys(LEAGUES).forEach(l=>{let b=ofBadgeTile(l.startsWith("Women")?l:l.startsWith("Argentina")?"Liga Profesional":l.split(" · ").pop(),LEAGUES[l].length+" teams",["#344e83","#e5c46b"]);b.onclick=()=>{league=l;leagueTitle.textContent=l;clubSearch.value="";renderClubs();show("clubs")};leagueGrid.append(b)})}
function renderClubs(){clubGrid.innerHTML="";(LEAGUES[league]||[]).filter(n=>n.toLowerCase().includes(clubSearch.value.toLowerCase())).forEach(n=>{let b=ofBadgeTile(n,"",COLORS[n]||["#375c78","#dce8ef"]);b.onclick=()=>{homeClub=n;awayClub=(LEAGUES[league].find(x=>x!==n)||"All-Stars");window.ofPreparedClub=true;savePreparedClub();setupKits();show("kits")};clubGrid.append(b)})}
function setupKits(){homeClubName.textContent=homeClub;awayClubName.textContent=awayClub;updateKitVisual("home");updateKitVisual("away")}
function palette(club,kit){let c=COLORS[club]||["#257c55","#eeeeee"];return club==="Barcelona"?(kit==="home"?["#17449b","#a50044"]:["#15121d","#59378b"]):kit==="home"?c:[c[1],c[0]]}
function setKit(side,kit){kits[side]=kit;updateKitVisual(side)}
function updateKitVisual(side){let club=side==="home"?homeClub:awayClub,c=palette(club,kits[side]);let el=document.getElementById(side+"Shirt");el.style.background=`${kitPattern(club,kits[side],c)}`;document.getElementById(side+"Home").classList.toggle("active",kits[side]==="home");document.getElementById(side+"Away").classList.toggle("active",kits[side]==="away");showKitContrast()}
function renderLineup(){let f=formation.value;let positions=f==="4-4-2"?["GK","RB","CB","CB","LB","RM","CM","CM","LM","ST","ST"]:f==="3-5-2"?["GK","CB","CB","CB","RM","CM","CM","CM","LM","ST","ST"]:f==="4-2-3-1"?["GK","RB","CB","CB","LB","CDM","CDM","RW","CAM","LW","ST"]:f==="3-4-3"?["GK","CB","CB","CB","RM","CM","CM","LM","RW","ST","LW"]:["GK","RB","CB","CB","LB","CM","CM","CM","RW","ST","LW"];lineupGrid.innerHTML="";positions.forEach((p,i)=>{let rating=95-i%5*3;let pace=[74,84,89,78,86,81,90,76,88,83,85][i];let c=document.createElement("div");c.className="card";c.innerHTML=`<span class="pill">${p}</span><h3>${["Captain","Playmaker","Defender","Winger","Striker"][i%5]}</h3><b style="color:var(--lime);font-size:25px">${rating}</b><p>Player ${i+1} · Starting XI · PAC ${pace}</p>`;lineupGrid.append(c)})}
function randomLineup(){renderLineup();say("Your lineup has been refreshed. Ready to play!")}
function startMatch(){show("match");resetMatch()}
function createPlayer(i,team,x,y){let div=document.createElement("div");div.className="player still";div.id="p"+i;div.style.setProperty("--player-skin",ofSkin(i));const look=ofAppearance(i);div.style.setProperty("--player-hair",look.hair);div.dataset.hair=look.style;div.style.setProperty("--player-build",look.build);let c=palette(team==="home"?homeClub:awayClub,kits[team]);div.innerHTML=`<b>${i%11+1}</b><div class="jersey" style="background:${kitPattern(team==="home"?homeClub:awayClub,kits[team],c)}"></div><div class="legs"><i></i><i></i></div>`;div.style.left=x+"%";div.style.top=y+"%";return div}
function resetMatch(){clearInterval(clockTimer);matchStatus.textContent="Match in progress";pauseBtn.textContent="Ⅱ PAUSE";document.getElementById("clock").textContent="00:00";score=[0,0];seconds=0;paused=false;stamina=100;activePlayer=9;ballPos={x:50,y:50};possession="home";players=[];document.getElementById("players").innerHTML="";for(let i=0;i<22;i++){let team=i<11?"home":"away",j=i%11;let x=team==="home"?12+(j%4)*8:88-(j%4)*8,y=12+Math.floor(j/4)*34+(j%2)*5;let p={x,y,team,pace:[74,84,89,78,86,81,90,76,88,83,85][j]};players.push(p);document.getElementById("players").append(createPlayer(i,team,x,y))}scoreHome.textContent=homeClub;scoreAway.textContent=awayClub;updateScore();players[activePlayer].x=48;players[activePlayer].y=50;document.getElementById("p"+activePlayer).style.left="48%";document.getElementById("p"+activePlayer).style.top="50%";moveBall(50,50);say("The referee checks the watch. We're underway!");clockTimer=setInterval(tick,1000)}
function tick(){if(paused)return;seconds++;document.getElementById("clock").textContent=String(Math.floor(seconds/60)).padStart(2,"0")+":"+String(seconds%60).padStart(2,"0");if(!heldSprint||heldMovement.size===0||stamina<=15)stamina=Math.min(100,stamina+3);document.getElementById("stamina").textContent=stamina+"%";document.getElementById("possession").textContent=possession==="home"?"YOU":possession==="away"?"OPPONENT":"LOOSE BALL";if(seconds>=matchDuration){clearInterval(clockTimer);paused=true;say("Full time! Thanks for playing O FOOTBALL.");matchStatus.textContent="FULL TIME"}}
function moveBall(x,y){if(!Number.isFinite(x)||!Number.isFinite(y))return;ballPos={x:Math.max(-1,Math.min(101,x)),y:Math.max(-1,Math.min(101,y))};ball.style.left=ballPos.x+"%";ball.style.top=ballPos.y+"%"}
function movePlayer(dx,dy){let p=players[activePlayer];if(!p||p.dismissed||!Number.isFinite(dx)||!Number.isFinite(dy))return;p.x=Math.max(2,Math.min(98,p.x+dx));p.y=Math.max(3,Math.min(97,p.y+dy));let el=document.getElementById("p"+activePlayer);if(!el)return;el.style.left=p.x+"%";el.style.top=p.y+"%";el.classList.remove("still");if(possession==="home"&&Math.hypot(p.x-ballPos.x,p.y-ballPos.y)<7)moveBall(p.x+.55,p.y)}
function nearestTeammate(){let p=players[activePlayer],best=-1,dist=999;players.forEach((q,i)=>{if(q.team==="home"&&!q.dismissed&&i!==activePlayer){let d=Math.hypot(q.x-p.x,q.y-p.y);if(d<dist){dist=d;best=i}}});return best}
function pass(through=false){let idx=nearestTeammate();if(idx<0)return;let p=players[idx];moveBall(p.x,p.y);activePlayer=idx;say(through?"A clever through ball splits the space!":"A crisp pass finds a teammate.");possession="home"}
function shoot(){if(possession!=="home"){say("Win the ball before shooting!");return}let p=players[activePlayer];let chance=Math.random();moveBall(96,50+(Math.random()-.5)*30);if(chance<.38){score[0]++;updateScore();say("GOOOOOAL! "+homeClub+" find the net! Cue the celebrations! 🎉")}else say("The shot is away! The goalkeeper makes the save or it flashes wide.");}
function tackle(){let p=players[activePlayer],opp=players.slice(11).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0];if(Math.hypot(opp.x-p.x,opp.y-p.y)<18){possession="home";moveBall(p.x,p.y);say("Great challenge! You win the ball cleanly.")}else say("Stay goal-side and close the space.");}
function aiMove(){players.slice(11).forEach((p,i)=>{let targetX=possession==="home"?Math.max(55,p.x-2):Math.min(96,p.x+1);p.x+=(targetX-p.x)*.12;p.y+=(50-p.y)*.025;let el=document.getElementById("p"+(i+11));el.style.left=p.x+"%";el.style.top=p.y+"%"});if(possession==="away"&&Math.random()<.12){possession="home";say("You read the play and recover possession.")}}
function opponentChance(){if(possession==="away"&&Math.random()<.4){score[1]++;updateScore();say("The opposition score. Time to respond!")}else{possession="away";say("The other team builds an attack. Get back and defend!")}}
function updateScore(){document.getElementById("score").textContent=score[0]+" - "+score[1]}
function say(t){document.getElementById("commentary").textContent=t}
function pauseMatch(){if(goalCelebration||varReview||kickoffSide||halfTimePanel||subPanel.style.display==="block"||seconds>=matchDuration)return;paused=!paused;pauseBtn.textContent=paused?"▶ RESUME":"Ⅱ PAUSE";say(paused?"Match paused.":"We're back underway!")}
function lessonStep(d){lesson=Math.max(0,Math.min(lessons.length-1,lesson+d));renderLesson()}
function renderLesson(){let l=lessons[lesson];lessonTitle.textContent=l[0];lessonText.textContent=l[1];lessonCount.textContent=`LESSON ${lesson+1} OF ${lessons.length}`;lessonProgress.style.width=((lesson+1)/lessons.length*100)+"%"}
function renderMoves(){
 const query=document.getElementById("moveSearch").value.trim().toLowerCase();
 moveGrid.replaceChildren();
 const matches=moveData.filter(m=>m.join(' ').toLowerCase().includes(query));
 if(!matches.length)moveGrid.textContent="No matching moves.";
 matches.forEach(m=>{let d=document.createElement("div");d.className="card";d.innerHTML=`<span class="pill">MOVE GUIDE</span><h3>${m[0]}</h3><p>${m[1]}</p>`;moveGrid.append(d)})}
const keys={arrowup:[0,-2.2],arrowdown:[0,2.2],arrowleft:[-2.2,0],arrowright:[2.2,0],w:[0,-2.2],s:[0,2.2],a:[-2.2,0],d:[2.2,0]};
document.addEventListener("keydown",e=>{if(!document.getElementById("match").classList.contains("active")||paused||seconds>=matchDuration||/INPUT|SELECT|TEXTAREA/.test(e.target?.tagName||"")||(e.repeat&&!keys[e.key.toLowerCase()]))return;let k=actionKey(e);if(keys[k]){e.preventDefault();heldMovement.add(k)}else if(k==="j")pass();else if(k==="l")pass(true);else if(k==="k"){shoot();}else if(k==="q"){switchNearest()}else if(k==="e"){performDay6Skill();}else if(k===" "){e.preventDefault();beginChallenge()}});
renderLeagues();renderMoves();renderLesson();

// Day 1: visibly identify the controlled player.
function markControlledPlayer(){document.querySelectorAll("#players .player").forEach((el,i)=>{el.style.outline=i===activePlayer?"2px solid #faff66":"";el.style.borderRadius="5px";});}
const originalResetDay1=resetMatch;resetMatch=function(){originalResetDay1();markControlledPlayer();};
document.addEventListener("keydown",()=>{if(document.getElementById("match").classList.contains("active"))markControlledPlayer();});

 // Day 1 gameplay repair: physical shot travel, possession and pace-aware pursuit.
let flight=null, lastFrame=0, motionUntil=new Map(), awayCarrier=-1;
const resetCore=resetMatch;
resetMatch=function(){flight=null;awayCarrier=-1;motionUntil.clear();resetCore();};
function paintPlayer(i){const p=players[i],el=document.getElementById("p"+i);if(!p||!el)return;el.style.left=p.x+"%";el.style.top=p.y+"%";motionUntil.set(i,performance.now()+180);el.classList.remove("still");}
function distanceToBall(p){return p&&!p.dismissed?Math.hypot(p.x-ballPos.x,p.y-ballPos.y):Infinity;}
movePlayer=function(dx,dy){const p=players[activePlayer];if(!p||!Number.isFinite(dx)||!Number.isFinite(dy))return;const sprint=sprintActive&&stamina>15; if(sprint)stamina=Math.max(0,stamina-Math.hypot(dx,dy)*.35); const speed=p.pace/84/pitchRatio;
const mouth=Math.abs(p.y+dy*speed-50)<4.92;
const edge=mouth?-.85:2;
p.x=Math.max(edge,Math.min(100-edge,p.x+dx*speed));p.y=Math.max(3,Math.min(97,p.y+dy*speed));paintPlayer(activePlayer);};
const oldPass=pass;
pass=function(through=false){if(flight||possession!=="home"||distanceToBall(players[activePlayer])>6){say("Get close to the ball before passing.");return;}oldPass(through);markControlledPlayer();};
shoot=function(){const p=players[activePlayer];if(flight||possession!=="home"||distanceToBall(p)>6){say("Get close to the ball before shooting.");return;}const targetY=50+(Math.random()-.5)*(p.x>70?20:48);flight={kind:"shot",x:ballPos.x,y:ballPos.y,targetY,side:"home",awardShooter:activePlayer,elapsed:0,duration:Math.max(.25,(98-ballPos.x)/65)};say("Shot on goal!");};
function restartAfterGoal(side){const i=side==="home"?20:9;players[i].x=side==="home"?52:48;players[i].y=50;paintPlayer(i);possession=side==="home"?"away":"home";awayCarrier=side==="home"?i:-1;if(side==="away")activePlayer=i;moveBall(50,50);markControlledPlayer();}
tackle=function(){const p=players[activePlayer];if(!flight&&possession==="away"&&distanceToBall(p)<5){possession="home";awayCarrier=-1;moveBall(p.x+.55,p.y);say("Clean tackle!");}else say("Close down the ball carrier first.");};
function reactToMiss(f){
 const shooter=f.awardShooter??(f.side==="home"?activePlayer:awayCarrier);
 const now=performance.now();
 const attackers=players.map((p,i)=>({p,i})).filter(({p,i})=>i%11&&!p.dismissed&&p.team===f.side);
 const rank=({p,i})=>i===shooter?-1:Math.hypot(p.x-(f.side==="home"?100:0),p.y-50);
 attackers.sort((a,b)=>rank(a)-rank(b)).slice(0,2).forEach(({p,i},j)=>{
  p.missAt=now+j*130;
  document.getElementById("p"+i)?.animate?.([
   {scale:"1 1"},{scale:"1 .66",offset:.28},{scale:"1 .71",offset:.44},
   {scale:"1 .64",offset:.59},{scale:"1 .7",offset:.75},{scale:"1 1"}
  ],{duration:1470,delay:j*130});
 });
}
function pursuitSpeed(p,dt,d){
 const now=performance.now();
 if(d<1||now-(p.lastRunAt??-Infinity)>120)p.runSeconds=0;
 p.lastRunAt=now;
 p.runSeconds=Math.min(2,(p.runSeconds||0)+Math.min(dt,.05));
 return 13+2.2*p.runSeconds;
}
function chase(i,x,y,dt){const p=players[i];if(restartMode==="keeper"&&performance.now()-p?.missAt<1500)return;if(p?.dismissed)return;if(!p||!Number.isFinite(x)||!Number.isFinite(y)||!Number.isFinite(dt)||dt<=0)return;x=Math.max(1,Math.min(99,x));y=Math.max(1,Math.min(99,y));const dx=x-p.x,dy=y-p.y,d=Math.hypot(dx,dy);if(d<.12)return;const step=Math.min(d,Math.min(dt,.05)*(i%11?pursuitSpeed(p,dt,d):13)/pitchRatio*(Number.isFinite(p.pace)?p.pace:84)/84*(i>=11?difficultyFactor():1));p.x+=dx/d*step;p.y+=dy/d*step;paintPlayer(i);}
function recoverLooseBall(now){
 if(paused||kickoffSide||restartMode||flight||goalCelebration||varReview)return false;
 let winner=-1,reach=1.8;
 for(let i=0;i<players.length;i++){
  const p=players[i];
  if(p.dismissed)continue;
  const distance=Math.hypot((p.x-ballPos.x)*1.05,(p.y-ballPos.y)*.68);
  if(distance<reach){winner=i;reach=distance;}
 }
 if(winner<0)return false;
 const p=players[winner];
 const keeperArea=winner%11===0&&Math.abs(p.x-(winner===0?0:100))<16&&Math.abs(p.y-50)<30;
 if(keeperArea){
  keeperRestart(winner===0?"away":"home");
  return true;
 }
 possession=p.team;
 moveBall(p.x+(p.team==="home"?.45:-.45),p.y);
 awayCarrier=p.team==="away"?winner:-1;
 if(p.team==="home"){
  if(activePlayer!==winner)vx=vy=0;
  activePlayer=winner;
  controlGrace=now+650;
 }
 markControlledPlayer();
 return true;
}
function gameplayFrame(now){requestAnimationFrame(gameplayFrame);const dt=Math.max(0,Math.min(.05,(now-lastFrame)/1000||0));lastFrame=now;if(!document.getElementById("match").classList.contains("active")||paused||seconds>=matchDuration||players.length!==22)return;
for(let i=0;i<22;i++){if((motionUntil.get(i)||0)<now)document.getElementById("p"+i)?.classList.add("still");}
if(awardLastPass && (restartMode || kickoffSide || possession!==awardLastPass.side ||
    (possession==="home"?activePlayer:awayCarrier)!==awardLastPass.to))awardLastPass=null;
if(restartMode){restartFrame(now,dt);return;}
if(kickoffSide){if(kickoffSide==="away"&&now>=kickoffAt+700)takeAwayKickoff();return;}
if(flight&&flight.kind==="pass"){const f=flight;if(f.keeperRelease){f.keeperRelease=false;f.targeted=true;}if(f.targeted){
 const receiver=players[f.to];if(!receiver||receiver.dismissed||receiver.team!==f.side){flight=null;possession="loose";return;}
 f.elapsed+=dt;const t=Math.min(1,f.elapsed/Math.max(.2,f.duration)),progress=t*(2-t);
 const ox=ballPos.x,oy=ballPos.y;
 moveBall(f.x+(f.tx-f.x)*progress,f.y+(f.ty-f.y)*progress+(f.bend||0)*Math.sin(Math.PI*progress));
 supportAI(dt);chase(f.to,f.tx,f.ty,dt);
 const dx=ballPos.x-ox,dy=ballPos.y-oy,len=dx*dx+dy*dy;
 for(let i=0;i<players.length;i++){const p=players[i];if(!p||p.dismissed||p.team===f.side)continue;
 const u=len?Math.max(0,Math.min(1,((p.x-ox)*dx+(p.y-oy)*dy)/len)):0;
 if(t>.08&&kickBounceHeight(f,t)<1.4&&Math.hypot(p.x-ox-u*dx,p.y-oy-u*dy)<(.65+d5Attr(i,"DEF")/180)){flight=null;awardRows[i].interceptions++;possession=p.team;if(i<11){activePlayer=i;controlGrace=now+650;}else awayCarrier=i;moveBall(p.x,p.y);markControlledPlayer();return;}}
 if(t>=1|| (t>.2&&kickBounceHeight(f,t)<1.4&&distanceToBall(receiver)<.85)){flight=null;if(distanceToBall(receiver)>(1.15+d5Attr(f.to,"DRI")/75)||kickBounceHeight(f,t)>1.4){possession="loose";return;}if(f.offsideReceiver){callOffside(f,ballPos.x,ballPos.y);return;}possession=receiver.team;
 awardLastPass=players[f.from]?.team===receiver.team && f.from!==f.to
  ? {from:f.from,to:f.to,side:f.side} : null;
 if(f.to<11){activePlayer=f.to;controlGrace=now+800;}else awayCarrier=f.to;moveBall(receiver.x,receiver.y);markControlledPlayer();}return;
 }if(!f.velocity){const duration=Math.max(.2,f.duration);const scale=1.3/(1-Math.exp(-1.3));f.velocity={x:scale*(f.tx-f.x)/duration,y:scale*(f.ty-f.y)/duration};f.drag=2/duration;f.spin=(f.bend||0)*.12;}f.elapsed+=dt;const t=Math.min(1,f.elapsed/f.duration);const v=f.velocity, speed=Math.hypot(v.x,v.y);const decay=Math.exp(-dt*f.drag*.65);const turn=f.spin*dt, nx=v.x*Math.cos(turn)-v.y*Math.sin(turn),ny=v.x*Math.sin(turn)+v.y*Math.cos(turn);v.x=nx*decay;v.y=ny*decay;const previousPassX=ballPos.x,previousPassY=ballPos.y;const bx=previousPassX+(nx+v.x)*.5*dt,by=previousPassY+(ny+v.y)*.5*dt;moveBall(bx,by);if((bx>=100.3||bx<=-.3)&&Math.abs(by-50)<5.05&&kickBounceHeight(f,t)<2.22){finishLineGoal(bx>=100.3?"home":"away",f.from);return;}if(bx>=100.3||bx<=-.3){flight=null;const attacking=bx>=100.3?'home':'away';if(f.side===attacking)keeperRestart(attacking,true);else startCorner(attacking,by);return;}if((by<3||by>97)&&!(f.cornerDelivery&&t<.25&&((previousPassY<3&&by>previousPassY)||(previousPassY>97&&by<previousPassY)))){flight=null;startThrow(f.side==="home"?"away":"home",ballPos.x,by<3?3:97);return;}if(speed<.5)f.elapsed=f.duration;supportAI(dt);if(Number.isInteger(f.to)&&players[f.to])chase(f.to,bx+v.x*.12,by+v.y*.12,dt*1.25);for(let i=0;i<22;i++){if(players[i]?.dismissed||(i===f.from&&t<.65)||t<.12||kickBounceHeight(f,t)>1.4)continue;if(b3SegmentDistance(players[i],previousPassX,previousPassY,bx,by)<(.7+d5Attr(i,players[i].team===f.side?"DRI":"DEF")/125)){flight=null;possession=players[i].team;if(i<11){activePlayer=i;controlGrace=now+800}else awayCarrier=i;markControlledPlayer();return;}}if(t===1||f.elapsed>=f.duration){flight=null;let closest=-1,best=2.2;players.forEach((p,i)=>{const d=distanceToBall(p);if(!p.dismissed&&d<best){best=d;closest=i}});if(closest>=0){possession=players[closest].team;if(closest<11){activePlayer=closest;controlGrace=now+650;}else awayCarrier=closest;markControlledPlayer()}else{possession="loose";}}return;}if(flight){const f=flight;const ki=f.side==="home"?11:0;const keeperX=f.penalty?(f.side==='home'?99.7:.3):(f.side==='home'?95:5);// Track the line of the shot where it crosses the keeper, including curl.
const endX=f.side==='home'?100.3:-.3;
const intercept=Math.max(0,Math.min(1,(keeperX-f.x)/(endX-f.x||1)));
const keeperY=Math.max(44,Math.min(56,f.y+(f.targetY-f.y)*intercept+(f.curve||0)*Math.sin(Math.PI*intercept)));
const reaction=.075+(100-d5Attr(ki,'REF'))*.0025;
if(!players[ki].dismissed&&f.elapsed>=reaction&&!f.keeperDive&&f.duration-f.elapsed<.46&&Math.abs(keeperY-players[ki].y)>.55){
 f.keeperDive=true;f.diveStart=f.elapsed;f.diveSide=Math.sign(keeperY-players[ki].y);animateMove(ki,'ofDive');
}
if(f.elapsed>=reaction){const remaining=Math.max(0,f.duration-f.elapsed);const diveBoost=remaining<.46?1.85:1;chase(ki,keeperX,keeperY,dt*(.85+d5Attr(ki,'REF')/150)*diveBoost);}const previousShotX=ballPos.x,previousShotY=ballPos.y,previousHeight=f.height||0;f.elapsed+=dt;const t=Math.min(1,f.elapsed/f.duration);moveBall(f.x+((f.side==="home"?100.3:-.3)-f.x)*t,f.y+(f.targetY-f.y)*t+(f.curve||0)*Math.sin(Math.PI*t));f.height=(f.arc||0)*Math.sin(Math.PI*t)+(f.endHeight||0)*t;
const keeper=players[ki],reach=1.05+d5Attr(ki,"DIV")/180,goalLine=f.side==="home"?100:0,dir=ki===0?1:-1;
const dx=ballPos.x-previousShotX,dy=ballPos.y-previousShotY;
const crossed=f.side==="home"?ballPos.x>=goalLine:ballPos.x<=goalLine;
const clip=crossed?Math.max(0,Math.min(1,(goalLine-previousShotX)/(dx||1))):1;
const shotStepSquared=(dx*1.05)**2+(dy*.68)**2;
const projection=((keeper.x-previousShotX)*dx*1.05**2+(keeper.y-previousShotY)*dy*.68**2)/(shotStepSquared||1);
const u=Math.max(0,Math.min(clip,projection));
const cx=previousShotX+dx*u,cy=previousShotY+dy*u,h=previousHeight+(f.height-previousHeight)*u;
// Resolve outfield blocks before any later keeper contact or goal-line crossing.
let block=null;
for(let i=1;i<22;i++){
 const p=players[i];
 if(i===11||p.dismissed||p.team===f.side)continue;
 const px=(p.x-previousShotX)*1.05,py=(p.y-previousShotY)*.68;
 const stepX=dx*1.05,stepY=dy*.68;
 const contact=Math.max(0,Math.min(clip,(px*stepX+py*stepY)/(shotStepSquared||1)));
 const x=previousShotX+dx*contact,y=previousShotY+dy*contact;
 const height=previousHeight+(f.height-previousHeight)*contact;
 if(dir*(x-goalLine)<=0||height>1.35||Math.hypot(px-stepX*contact,py-stepY*contact)>.55+d5Attr(i,"DEF")/250)continue;
 if(!block||contact<block.contact)block={i,x,y,contact};
}
const lateral=Math.abs(keeper.y-cy),distance=Math.hypot((keeper.x-cx)*1.05,(keeper.y-cy)*.68);
const maxHeight=1.85+d5Attr(ki,"DIV")/180;
// Angle-aware shot resolution: one probability draw per on-target shot.
if(f.goalRoll===undefined){
 const depth=Math.max(.1,Math.abs(goalLine-f.x)*1.05),offset=(f.y-50)*.68;
 const angle=Math.atan2(5.05*.68-offset,depth)-Math.atan2(-5.05*.68-offset,depth);
 const dist=Math.hypot(depth,offset), shooter=f.awardShooter??(f.side==="home"?activePlayer:awayCarrier);
 const skill=d5Attr(shooter,"SHO")/100, ability=(d5Attr(ki,"REF")+d5Attr(ki,"DIV"))/200;
 const open=keeper.dismissed||Math.abs(keeper.y-50)>15||Math.abs(keeper.x-goalLine)>22;
 const penalty=!!f.penalty|| (Math.abs(depth-11.55)<1&&Math.abs(offset)<.5&&restartMode==="penalty");
 f.goalChance=open?.95:penalty?.75:Math.max(.12,Math.min(.82,.43+angle*.55-dist*.003+skill*.16-ability*.18+(f.power??.65)*.08+Math.abs(f.targetY-50)*.025));
 f.goalRoll=Math.random();
}
const onTarget=Math.abs(f.targetY-50)<5.05&&(f.endHeight||0)<2.22;
const plannedSave=onTarget&&f.goalRoll>=f.goalChance;
const beforeLine=dir*(cx-goalLine)>0;
// A shot straight into a set keeper can hit the body before a dive starts.
const bodyContact=distance<.52&&h<1.85;
const canReach=f.elapsed>=reaction&&distance<reach+(f.keeperDive?.85:0)&&h<maxHeight;
const keeperCanSave=!keeper.dismissed&&plannedSave&&beforeLine&&t>.04&&(bodyContact||canReach);
if(block&&(!keeperCanSave||block.contact<=u)){
 const {i,x,y}=block, defender=players[i];
 awardRows[i].blocks++;
 const lateralSign=y<defender.y?-1:1;
 moveBall(x,y);
 possession="loose";
 flight={kind:"pass",side:defender.team,from:i,x,y,
  tx:pressureClamp(x+dir*6,1,99),ty:pressureClamp(y+lateralSign*8,4,96),
  elapsed:0,duration:.55,arc:.65};
 say("The defender blocks the shot!");
 return;
}
if(keeperCanSave){
 flight=null;stats.saves++;if(awardRows[ki])awardRows[ki].saves++;
 const power=f.power??.65,handling=d5Attr(ki,"HAN")/100;
 const catchChance=Math.max(.08,Math.min(.94,.95*handling+.28-power*.38-lateral*.12-h*.13));
 if(Math.random()<catchChance){animateMove(ki,"ofCatch");keeperRestart(f.side);say("Goalkeeper catches the shot cleanly!");}
 else{animateMove(ki,"ofDive");possession="loose";const x=Math.max(1,Math.min(99,cx+dir*.9)),y=Math.max(3.2,Math.min(96.8,cy));moveBall(x,y);
 const side=Math.abs(cy-50)>.5?Math.sign(cy-50):(Math.random()<.5?-1:1),length=5+power*11;
 flight={kind:"pass",side:keeper.team,from:ki,x,y,tx:Math.max(1,Math.min(99,x+dir*length)),ty:Math.max(3.1,Math.min(96.9,y+side*(4+power*9))),elapsed:0,duration:.45+power*.3,arc:Math.min(2.5,.3+h*.45+power*.6),bend:side*1.2};
 say("Brilliant parry — rebound in play!");}
 return;
}
if(t===1){flight=null;if(Math.abs(Math.abs(f.targetY-50)-5.38)<.35){say("Off the post!");rebound(f);return;}if(Math.abs(f.targetY-50)<5.05&&(f.height||0)<2.22){reviewMatchIncident('GOAL CHECK',()=>{finishLineGoal(f.side,f.awardShooter,true);return 'GOAL CONFIRMED';});}else{say("Shot wide — goal kick!");keeperRestart(f.side,true);reactToMiss(f);}}return;}
if(possession==="loose"){
 if(!recoverLooseBall(now)){
  supportAI(dt);
  recoverLooseBall(now);
 }
 return;
}updateControl(now);supportAI(dt);if(possession==="home"){
 const i=markingState.side==="away"?markingState.press:-1;
 const defender=players[i], carrier=players[activePlayer];
 if(defender&&!defender.dismissed&&carrier&&now>controlGrace){
  const reach=(chargeStart||finesseStart)?.65:(.65+d5Attr(i,"DEF")/100+.35*opponentQuality()+.002*(matchAttribute(i,"PHY")-matchAttribute(activePlayer,"PHY"))-.35*d5Attr(activePlayer,"DRI")/100);
  if(distanceToBall(defender)<reach&&Math.hypot(defender.x-carrier.x,defender.y-carrier.y)<2.8&&!matchChallengeFoul(i,activePlayer)){
   awardRows[i].tackles++;
   possession="away";
   awayCarrier=i;
   updateControl(now);
   say("The defender wins possession!");
  }
 }
}
else{day7OpponentAttack(now,dt);}

}
requestAnimationFrame(gameplayFrame);

 // Optional Day 1 extras, no audio changes.
const stats={shots:0,passes:0,saves:0,homeTime:0,totalTime:0};
let difficulty="Amateur",training=false,chargeStart=0,aim=[1,0];
try{difficulty=localStorage.getItem("ofDifficulty")||"Amateur";}catch(e){}
// Provisional gameplay ratings, not live real-world rankings.
const clubStrengthRatings={"Alavés":74,"Deportivo Alavés":74,"Alaves":74,"FC Barcelona":91,"Getafe":76,"Real Sociedad":82,"Athletic Club":84,"Villarreal":83,"Valencia":77,"Real Betis":81,"Sevilla":78,"Osasuna":76,"Celta Vigo":77,"Espanyol":74,"Rayo Vallecano":76,"Barcelona":91,"Real Madrid":92,"Manchester City":91,"Liverpool":90,"Arsenal":89,"Bayern Munich":90,"Paris Saint-Germain":91,"Inter":88,"Atlético Madrid":86,"Bayer Leverkusen":85,"Borussia Dortmund":84,"Freiburg":76,"Chelsea":85,"Manchester United":82,"Napoli":85,"Juventus":84,"AC Milan":83,"Newcastle United":83,"Benfica":82,"Porto":81,"Sporting CP":82,"PSV":81,"Ajax":79};
function clubStrength(name){if(Object.hasOwn(clubStrengthRatings,name))return clubStrengthRatings[name];const entry=Object.entries(LEAGUES).find(([k,v])=>v.includes(name));const key=entry?.[0]||"";return key.includes("Canadian Premier")?65:key.includes("Championship")?72:key.includes("MLS")?73:key.includes("Saudi")?74:key.includes("Brazil")?76:78;}
function difficultyFactor(){return (({Beginner:.65,Amateur:1,Professional:1.25,"World Class":1.4,Legendary:1.5})[difficulty]||1)*(0.85+(clubStrength(awayClub)-65)/70);}
function opponentQuality(){return Math.max(.15,Math.min(.95,.45+(clubStrength(awayClub)-78)/65+(difficultyFactor()-1)*.3));}
const extraPanel=document.createElement("div");extraPanel.className="card";extraPanel.innerHTML='<div class="toolbar"><label>Difficulty <select id="ofDifficulty"><option>Beginner</option><option>Amateur</option><option>Professional</option><option>World Class</option><option>Legendary</option></select></label><button id="ofTraining">Training arena</button><button id="ofExitMatch">Exit match</button></div><div>Stamina <progress id="ofEnergy" max="100" value="100"></progress> Shot power <progress id="ofPower" max="100" value="0"></progress></div><canvas id="ofRadar" width="220" height="120" style="max-width:100%;margin-top:10px"></canvas><p id="ofStats"></p>';
document.getElementById("match").append(extraPanel);
const difficultySelect=document.getElementById("ofDifficulty");difficultySelect.value=difficulty;difficultySelect.onchange=()=>{difficulty=difficultySelect.value;try{localStorage.setItem("ofDifficulty",difficulty)}catch(e){}};
document.getElementById("ofExitMatch").onclick=()=>{training=false;show("home")};
document.getElementById("ofTraining").onclick=()=>{resetMatch();training=true;players[activePlayer].x=75;players[activePlayer].y=50;paintPlayer(activePlayer);moveBall(77,50);say("Training: practise shots and passes.");};
const resetExtras=resetMatch;resetMatch=function(){training=false;Object.keys(stats).forEach(k=>stats[k]=0);chargeStart=0;resetExtras();};
const moveExtras=movePlayer;movePlayer=function(dx,dy){if(Math.hypot(dx,dy)>.001&&!mouseAimActive)aim=[dx,dy];moveExtras(dx,dy);};
nearestTeammate=function(){const p=players[activePlayer];let best=-1,cost=Infinity;players.forEach((q,i)=>{if(q.team!=="home"||i===activePlayer)return;const dx=q.x-p.x,dy=q.y-p.y,d=Math.hypot(dx,dy),dot=(dx*aim[0]+dy*aim[1])/(Math.max(.01,d*Math.hypot(...aim)));const c=d-18*dot;if(c<cost){cost=c;best=i;}});return best;};
const passExtras=pass;pass=function(t){const before=activePlayer;passExtras(t);if(before!==activePlayer)stats.passes++;};
const shootExtras=shoot;shoot=function(){if(!chargeStart)chargeStart=performance.now();};
window.addEventListener("blur",()=>{chargeStart=0;});
const chaseExtras=chase;chase=function(i,x,y,dt){if(training&&i>=12)return;chaseExtras(i,x,y,dt);};
const radar=document.getElementById("ofRadar"),ctx=radar.getContext("2d");
let statsFrameTime=0;
function extraFrame(now){requestAnimationFrame(extraFrame);const elapsed=statsFrameTime?Math.min(100,Math.max(0,now-statsFrameTime)):0;statsFrameTime=now;if(!document.getElementById("match").classList.contains("active")||players.length!==22)return;document.getElementById("ofEnergy").value=stamina;document.getElementById("ofPower").value=chargeStart?Math.min(100,(performance.now()-chargeStart)/9):0;document.getElementById("stamina").textContent=Math.round(stamina)+"%";if(!paused&&!restartMode&&!kickoffSide&&seconds<matchDuration&&(possession==="home"||possession==="away")){stats.totalTime+=elapsed;if(possession==="home")stats.homeTime+=elapsed;}ctx.fillStyle="#176b42";ctx.fillRect(0,0,220,120);ctx.strokeStyle="#fff";ctx.strokeRect(4,4,212,112);ctx.beginPath();ctx.moveTo(110,4);ctx.lineTo(110,116);ctx.stroke();players.forEach((p,i)=>{ctx.fillStyle=i===activePlayer?"#ffff44":p.team==="home"?"#63caff":"#ff6868";ctx.beginPath();ctx.arc(p.x*2.2,p.y*1.2,3,0,Math.PI*2);ctx.fill();});ctx.fillStyle="white";ctx.fillRect(ballPos.x*2.2-2,ballPos.y*1.2-2,4,4);document.getElementById("ofStats").textContent="Shots: "+stats.shots+" · Passes: "+stats.passes+" · Saves: "+stats.saves+" · Possession: "+Math.round(100*stats.homeTime/Math.max(1,stats.totalTime))+"%";}
requestAnimationFrame(extraFrame);

function kitPattern(club,kit,c){
 if(club==="Barcelona")return kit==="home"?`repeating-linear-gradient(90deg,${c[0]} 0 25%,${c[1]} 25% 50%)`:`radial-gradient(circle at 50% 43%,#f6dc46 0 9%,transparent 10%),linear-gradient(110deg,${c[0]} 35%,${c[1]} 50%,${c[0]} 65%)`;return `linear-gradient(90deg,${c[0]} 0 48%,${c[1]} 48% 55%,${c[0]} 55%)`;}

 // Frame-based keyboard movement independent of keyboard repeat rate.
let sprintTime=0,sprintRecovery=0,sprintActive=false;
function sprintSpeed(dt,moving){
 sprintActive=heldSprint&&moving&&stamina>15&&sprintRecovery<=1e-8;
 let speed=11;
 if(sprintActive){
  sprintTime+=dt;
  speed=16+8*Math.min(1,sprintTime/2.5);
  if(sprintTime>=3-1e-8){sprintRecovery=2;sprintTime=0;}
 }else {sprintRecovery=Math.max(0,sprintRecovery-dt);sprintTime=0;}
 return speed;
}
window.addEventListener('of-reset',()=>{sprintTime=sprintRecovery=0;sprintActive=false});
const heldMovement=new Set();let heldSprint=false, movementTime=0, vx=0,vy=0;
document.addEventListener("keydown",e=>{if(actionKey(e)==="shift"&&document.getElementById("match").classList.contains("active"))heldSprint=true;});
document.addEventListener("keyup",e=>{heldMovement.delete(actionKey(e));if(actionKey(e)==="shift")heldSprint=false;});
document.addEventListener("visibilitychange",()=>{if(document.hidden){heldMovement.clear();heldSprint=false;vx=vy=0;}});
window.addEventListener("blur",()=>{heldMovement.clear();heldSprint=false;vx=vy=0;});
function smoothMovement(now){requestAnimationFrame(smoothMovement);const dt=Math.min(.04,(now-movementTime)/1000||0);movementTime=now;
if(players[activePlayer]?.skill){vx=vy=0;sprintSpeed(dt,false);return;}
if(kickoffSide&&!training){vx=vy=0;sprintSpeed(dt,false);return;}
if(!document.getElementById("match").classList.contains("active")||paused||seconds>=matchDuration||players.length!==22){heldMovement.clear();heldSprint=false;vx=vy=0;return;}
let x=0,y=0;for(const k of heldMovement){if(!keys[k]){heldMovement.delete(k);continue;}x+=keys[k][0]*attackSign;y+=keys[k][1]*attackSign;}const d=Math.hypot(x,y),speed=sprintSpeed(dt,d>0);const blend=1-Math.exp(-dt*18);vx+=( (d?x/d*speed:0)-vx)*blend;vy+=((d?y/d*speed:0)-vy)*blend;if(Math.hypot(vx,vy)>.35)movePlayer(vx*dt,vy*dt);
}
requestAnimationFrame(smoothMovement);
const smoothStyle=document.createElement("style");smoothStyle.textContent=".player{transition:none}";document.head.append(smoothStyle);

let kickoffSide=null,kickoffAt=0,nextSkill=0,skillUntil=0,skillDirection=1,nextAIPass=0;
const shape=[[5,50],[19,18],[18,39],[18,61],[19,82],[32,25],[32,50],[32,75],[44,18],[48,50],[44,82]];
function place(i,x,y){if(players[i]?.dismissed)return;if(!players[i]||!Number.isFinite(x)||!Number.isFinite(y))return;players[i].x=Math.max(0,Math.min(100,x));players[i].y=Math.max(0,Math.min(100,y));paintPlayer(i);motionUntil.set(i,0);}
function setupKickoff(side){markingState.at=0;kickoffSide=side;kickoffAt=performance.now()+3000;flight=null;restartMode=null;possession=side;awayCarrier=side==="away"?ofLivePlayer("away",20):-1;activePlayer=ofLivePlayer("home",9);players.forEach((p,i)=>{let [x,y]=reducedShape(i);place(i,i<11?x:100-x,y);});const taker=side==="home"?activePlayer:awayCarrier;if(taker>=0)place(taker,side==="home"?49.45:50.55,50);moveBall(50,50);vx=vy=0;heldMovement.clear();markControlledPlayer();say(side==="home"?"KICKOFF — press J or Pass after the countdown.":"Opponent kickoff");}
function releaseKickoff(){if(!kickoffSide||paused||performance.now()<kickoffAt)return false;const side=kickoffSide;kickoffSide=null;setAuto(false);autoActionAt=performance.now()+7000;const i=ofLivePlayer(side,side==="home"?9:20);if(i<0)return;possession=side;flight=null;restartMode=null;vx=vy=0;controlGrace=performance.now()+1800;if(side==="home"){activePlayer=i;awayCarrier=-1;}else awayCarrier=i;place(i,side==="home"?49.45:50.55,50);moveBall(50,50);markControlledPlayer();say("Kickoff!");return true;}
function takeAwayKickoff(){
 if(kickoffSide!=="away"||!releaseKickoff())return;
 const from=awayCarrier;
 const to=players.findIndex((p,i)=>i>11&&i!==from&&!p.dismissed);
 if(to<0)return;
 const receiver=players[to];
 const distance=Math.hypot(receiver.x-50,receiver.y-50);
 flight={kind:"pass",side:"away",from,to,x:50,y:50,tx:receiver.x,ty:receiver.y,elapsed:0,
  duration:Math.max(.4,distance/34),arc:0,targeted:true};
}
const resetKickoff=resetMatch;resetMatch=function(){resetKickoff();setupKickoff("home");};
restartAfterGoal=function(side){
 flight=null;restartMode=null;keeperDeadBall=false;awayCarrier=-1;
 chargeStart=0;finesseStart=0;distributionCharge=null;heldMovement.clear();vx=vy=0;
 lastControlSide=null;lastControlPlayer=-1;controlGrace=0;
 setupKickoff(side==="home"?"away":"home");
};
const moveKickoff=movePlayer;movePlayer=function(dx,dy){if(!kickoffSide||training)moveKickoff(dx,dy);};
function switchNearest(){if(kickoffSide)return;let best=-1,d=Infinity;for(let i=0;i<11;i++){if(i===activePlayer||!players[i])continue;let n=distanceToBall(players[i]);if(n<d){d=n;best=i;}}if(best>=0){activePlayer=best;vx=vy=0;markControlledPlayer();say("Player "+(best+1)+" selected.");}}
function keeperRestart(side){let i=side==="home"?11:0;possession=side==="home"?"away":"home";awayCarrier=i===11?11:-1;if(i===0)activePlayer=0;moveBall(players[i].x,players[i].y);markControlledPlayer();}
function reducedShape(i){
 const start=i<11?0:11,live=players.slice(start,start+11).map((p,j)=>({p,j})).filter(o=>!o.p.dismissed);
 if(live.length===11)return shape[i%11];
 const out=live.filter(o=>o.j!==0),rank=out.findIndex(o=>start+o.j===i);
 if(rank<0)return shape[i%11];
 const n=out.length,def=Math.ceil(n*.44),mid=Math.min(n-def,Math.ceil(n*.33));
 const row=rank<def?0:rank<def+mid?1:2,offset=row===0?rank:row===1?rank-def:rank-def-mid,count=row===0?def:row===1?mid:n-def-mid;
 return [[19,32,46][row],(offset+1)*100/(count+1)];
}
function supportAI(dt){
if(training)return;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
let press=ofLivePlayer("away",12);for(let i=12;i<22;i++)if(distanceToBall(players[i])<distanceToBall(players[press]))press=i;
for(let i=1;i<22;i++){
if(players[i]?.dismissed||i===11||i===activePlayer||i===awayCarrier&&possession==="away"||i===press&&possession==="home")continue;
const home=i<11,j=i%11,dir=home?1:-1,attack=possession===(home?"home":"away");
let [baseX,baseY]=reducedShape(i),x=(home?baseX:100-baseX)+(ballPos.x-50)*.35,y=baseY+(ballPos.y-50)*.16;
if(attack){x+=dir*(j>=8?19:j>=5?10:3);if(j>=8){const line=players.filter(p=>!p.dismissed&&p.team!==(home?"home":"away")).map(p=>p.x).sort((a,b)=>dir*(b-a));x=home?Math.min(x,Math.max(50,ballPos.x,line[1])-2):Math.max(x,Math.min(50,ballPos.x,line[1])+2);}}
else if(j<=7&&!players[home?j+11:j].dismissed){const q=players[home?j+11:j];x=x*.65+(q.x-dir*5)*.35;y=y*.65+q.y*.35;}
if(attack&&j>=5&&!flight){const opponents=players.filter(q=>q.team!==players[i].team),mates=players.filter(q=>q!==players[i]&&q.team===players[i].team);let best=-Infinity,bx=x,by=y;for(const dx of [-5,0,5])for(const dy of [-12,0,12]){let tx=clamp(x+dir*dx,5,95),ty=clamp(y+dy,5,95);const line=opponents.map(q=>q.x).sort((a,b)=>dir*(b-a));if(line.length>1){const limit=home?Math.max(50,ballPos.x,line[1])-1:Math.min(50,ballPos.x,line[1])+1;tx=home?Math.min(tx,limit):Math.max(tx,limit);}const space=Math.min(...opponents.map(q=>Math.hypot(q.x-tx,q.y-ty))),spacing=Math.min(...mates.map(q=>Math.hypot(q.x-tx,q.y-ty)));const value=Math.min(space,18)+Math.min(spacing,12)*.6-Math.hypot(tx-x,ty-y)*.18-Math.hypot(tx-players[i].x,ty-players[i].y)*.08;if(value>best){best=value;bx=tx;by=ty;}}x=bx;y=by;}
chase(i,clamp(x,5,95),clamp(y,5,95),dt*(attack?.95:.65));
}}
function animateMove(i,c){let el=document.getElementById("p"+i);if(!el||el.classList.contains(c))return;el.classList.add(c);setTimeout(()=>el.classList.remove(c),500);}
const animStyle=document.createElement("style");animStyle.textContent="@keyframes ofFeint{0%,100%{rotate:0deg}25%{rotate:-22deg}65%{rotate:22deg}}@keyframes ofDive{0%,100%{rotate:0deg}50%{rotate:65deg}}.ofFeint{animation:ofFeint .5s ease}.ofDive{animation:ofDive .5s ease}.ofFeint .legs{animation:ofFeint .25s alternate 2}";document.head.append(animStyle);
const trainingStart=document.getElementById("ofTraining").onclick;document.getElementById("ofTraining").onclick=()=>{trainingStart();kickoffSide=null;};
const switchButton=document.createElement("button");switchButton.textContent="Switch player (Q)";switchButton.onclick=switchNearest;extraPanel.querySelector(".toolbar").append(switchButton);

let restartMode=null,restartTime=0;
const resetSetPieces=resetMatch;resetMatch=function(){restartMode=null;resetSetPieces();};
function rebound(f){flight={kind:"pass",side:f.side,from:-1,x:ballPos.x,y:ballPos.y,tx:f.side==="home"?83:17,ty:Math.max(8,Math.min(92,f.targetY+(f.targetY<50?-12:12))),elapsed:0,duration:.9,arc:1};possession="loose";}
let keeperDeadBall=false;keeperRestart=function(side,dead=false){if(paused||kickoffSide)return;keeperDeadBall=dead;let i=side==="home"?11:0;possession=side==="home"?"away":"home";awayCarrier=i===11?11:-1;if(i===0)activePlayer=0;moveBall(players[i].x,players[i].y);restartMode="keeper";restartTime=performance.now()+1800;markControlledPlayer();say(i===0?"Keeper has the ball — J to distribute.":"Opponent keeper prepares to distribute.");};
function startCorner(side,y){possession=side;let i=side==="home"?8:19;place(i,side==="home"?96:4,y<50?4:96);moveBall(players[i].x,players[i].y);if(side==="home")activePlayer=i;else awayCarrier=i;restartMode="corner";restartTime=performance.now()+1800;markControlledPlayer();say(side==="home"?"CORNER KICK — press J to cross.":"Opponent corner kick");}
function restartFrame(now,dt){let home=possession==="home";for(let i=1;i<11;i++){if(i===activePlayer)continue;let [x,y]=shape[i];chase(i,restartMode==="corner"&&home?Math.min(90,x+40):x+8,y,dt*.6);}for(let i=12;i<22;i++){if(i===awayCarrier)continue;let q=players[i-11];chase(i,Math.max(10,Math.min(90,q.x+(home?5:-5))),q.y,dt*.65);}if(!home&&now>restartTime)distributeRestart();}
function distributeRestart(){let home=possession==="home",mode=restartMode,corner=restartMode==="corner";let i=home?(corner?9:6):(corner?20:17);restartMode=null;const from=home?activePlayer:awayCarrier,q=players[i];flight={kind:"pass",side:home?"home":"away",from,to:i,x:ballPos.x,y:ballPos.y,tx:q.x,ty:q.y,elapsed:0,duration:Math.max(.5,Math.hypot(q.x-ballPos.x,q.y-ballPos.y)/25),arc:corner?4:0};say(corner?"Corner delivered!":mode==="throw"?"Throw-in taken!":mode==="free"?"Free kick taken!":"Keeper distributes the ball.");}
const setPass=pass;pass=function(t){if(restartMode){if(possession==="home"){distributeRestart();stats.passes++;}return;}setPass(t);};
const setMove=movePlayer;movePlayer=function(dx,dy){if(restartMode&&possession==='home'){return;}if(!restartMode){const p=players[activePlayer];if(!p)return;if(!kickoffSide&&possession==="home"&&distanceToBall(p)<6&&(p.y+dy<5||p.y+dy>95)){startThrow("away",p.x,p.y<50?3:97);return;}setMove(dx,dy);}};
const setTackle=tackle;tackle=function(){if(!restartMode)setTackle();};
const setShoot=shoot;shoot=function(){if(!restartMode)setShoot();};
const setSwitch=switchNearest;switchNearest=function(){if(!restartMode&&possession==="away")updateControl(performance.now());};

function startThrow(side,x,y){possession=side;let i=side==="home"?8:19;place(i,x,y);moveBall(x,y);if(side==="home")activePlayer=i;else awayCarrier=i;restartMode="throw";restartTime=performance.now()+1800;markControlledPlayer();say(side==="home"?"THROW-IN — press J":"Opponent throw-in");}
function offsideAt(p,q,side){
 if(training||!p||!q||q.dismissed)return false;
 const direction=side==="home"?1:-1;
 const defenders=players.filter(player=>player.team!==side&&!player.dismissed)
  .map(player=>player.x*direction).sort((a,b)=>b-a);
 const line=Math.max(50*direction,ballPos.x*direction,defenders[1]??-Infinity);
 return q.x*direction>line+.01;
}
function callOffside(f,x,y){
 flight=null;
 const side=f.side==="home"?"away":"home";
 const victim=ofLivePlayer(side,side==="home"?6:17);
 if(victim<0){possession="loose";return;}
 const incident=Object.freeze({side,victim,x,y,indirect:true});
 reviewMatchIncident("OFFSIDE CHECK",()=>{
  startMatchFreeKick(incident);
  say("OFFSIDE — indirect free kick");
  return "OFFSIDE CONFIRMED";
 });
}

// Home settings and quick opponent selection; session-only preferences.
function randomOpponent(){const pool=(LEAGUES[league]||Object.values(LEAGUES).flat()).filter(n=>n!==homeClub);if(!pool.length)return;awayClub=pool[Math.floor(Math.random()*pool.length)];setupKits();}
function setMatchDuration(value){const n=Number(value);if([180,300,600].includes(n))matchDuration=n;}

let controlGrace=0, lastControlSide=null,lastControlPlayer=-1,lastAutoSwitch=0;
function closestHomePlayer(){let best=-1,d=Infinity;for(let i=1;i<11;i++){if(!players[i]||players[i].dismissed)continue;const n=distanceToBall(players[i]);if(n<d){best=i;d=n;}}return best;}
function updateControl(now){
 if(possession==="home"&&(lastControlSide!=="home"||lastControlPlayer!==activePlayer))controlGrace=now+1000;
 if(possession==="away"){const best=closestHomePlayer();if(players[best]&&players[activePlayer]&&best!==activePlayer&&(lastControlSide!=="away"||(now-lastAutoSwitch>550&&distanceToBall(players[best])+1.5<distanceToBall(players[activePlayer])))){activePlayer=best;markControlledPlayer();lastAutoSwitch=now;}}
 lastControlSide=possession;lastControlPlayer=activePlayer;
}
const supportBeforeFix=supportAI;
supportAI=function(dt){
 supportBeforeFix(dt);if(possession==="away"&&!training){for(let i=12;i<22;i++){if(i===awayCarrier)continue;const [x,y]=shape[i%11];const tx=Math.max(7,Math.min(93,100-x+(ballPos.x-50)*.55-((i%11)>=6?9:0)));chase(i,tx,Math.max(7,Math.min(93,y+Math.sin(performance.now()/1600+i)*5)),dt*.55);}}if(training)return;
 const t=performance.now()/1000, attacking=possession==="home";
 const carrier=players[activePlayer];if(!carrier)return;
 for(let i=1;i<11;i++){if(i===activePlayer)continue;
 const [x,y]=shape[i],p=players[i],phase=t*.38+i*2.39;
 let tx=x+(ballPos.x-50)*.35,ty=y+(ballPos.y-50)*.18;
 if(attacking){
 const role=(i+Math.floor(t/12))%4;
 const dx=[-19,17,4,29][role],dy=[5,-9,22,-18][role];
 const blend=i<5?.30:.72;
 tx=tx*(1-blend)+(carrier.x+dx+Math.sin(phase)*9)*blend;
 ty=ty*(1-blend)+(carrier.y+dy+Math.cos(phase*.8)*11)*blend;
 }else{tx+=Math.sin(phase)*7;ty+=Math.cos(phase)*8;}
 for(let j=1;j<11;j++){if(j===i)continue;const q=players[j],dx=p.x-q.x,dy=p.y-q.y,d=Math.hypot(dx,dy);if(d<9&&d>.01){tx+=dx/d*(9-d);ty+=dy/d*(9-d);}}
 chase(i,Math.max(7,Math.min(92,tx)),Math.max(7,Math.min(93,ty)),dt*.85);
 }
};
const nearestBeforeFix=nearestTeammate;
let throughIntent=false, autoPassTarget=-1;
let autoRecent=[],autoCarryUntil=0;
nearestTeammate=function(){
 const p=players[activePlayer];if(!p)return -1;if(autoPassTarget>0&&autoPassTarget!==activePlayer)return autoPassTarget;
 let best=-1,cost=Infinity;
 for(let i=0;i<11;i++){if(i===activePlayer||!players[i])continue;const q=players[i],dx=q.x-p.x,dy=q.y-p.y,d=Math.hypot(dx,dy);const space=Math.min(...players.slice(11).map(o=>Math.hypot(o.x-q.x,o.y-q.y)));const direction=(dx*aim[0]+dy*aim[1])/Math.max(1,d*Math.hypot(...aim));const c=d-12*direction-2*Math.min(space,15)-(throughIntent?dx*.7:0);if(c<cost){cost=c;best=i;}}
 return best;
};
const passBeforeFix=pass;
pass=function(t){throughIntent=!!t;try{passBeforeFix(t);}finally{throughIntent=false;}if(possession==="home")controlGrace=performance.now()+1000;};
const resetBeforeFix=resetMatch;
resetMatch=function(){lastControlSide=null;lastControlPlayer=-1;lastAutoSwitch=0;controlGrace=0;resetBeforeFix();};

/* Experimental automatic play; manual input always takes priority. */
let spectating26=false,exhibition26=false;
let autoPlaying=false,autoLastInput=performance.now(),autoLastFrame=0,autoActionAt=0;
const autoPointers=new Set();
function setAuto(on){if(on&&!autoPlaying){autoRecent=[];autoCarryUntil=performance.now()+900;}autoPlaying=on;if(!on)autoLastInput=performance.now();}
function autoManual(){spectating26=false;setAuto(false);}
window.addEventListener('of-reset',()=>{spectating26=exhibition26=false});
document.addEventListener("keydown",e=>{if(e.isTrusted)autoManual();},true);
document.getElementById("match").addEventListener("pointerdown",e=>{autoPointers.add(e.pointerId);autoManual();},true);
document.addEventListener("pointermove",e=>{if(autoPointers.has(e.pointerId))autoManual();},true);
for(const event of ["pointerup","pointercancel","lostpointercapture"])document.addEventListener(event,e=>{if(autoPointers.delete(e.pointerId))autoManual();},true);
window.addEventListener("blur",()=>{autoPointers.clear();autoManual();});
const autoReset=resetMatch;resetMatch=function(){autoReset();setAuto(false);autoActionAt=0;autoPointers.clear();autoWasEligible=false;};
let autoWasEligible=false;
function autoFrame(now){requestAnimationFrame(autoFrame);const dt=Math.min(.04,(now-autoLastFrame)/1000||0);autoLastFrame=now;
if(!document.getElementById("match").classList.contains("active")||paused||seconds>=matchDuration||players.length!==22||training||document.hidden){autoWasEligible=false;setAuto(false);return;}
if(kickoffSide){
 if(spectating26&&kickoffSide==='home'&&now>=kickoffAt)pass(false);
 setAuto(false);return;
}
if(spectating26&&!autoPlaying){autoWasEligible=true;setAuto(true)}
if(!autoWasEligible){autoWasEligible=true;setAuto(false);return;}
if(heldMovement.size||heldSprint||autoPointers.size){autoManual();return;}
// Optional idle takeover, with immediate manual override.
if(!autoPlaying&&batch1AutoEnabled&&now-autoLastInput>=7000)setAuto(true);
if(!autoPlaying||flight||chargeStart||finesseStart||distributionCharge)return;
if(kickoffSide||restartMode){if(possession==="home"&&now>autoActionAt){if(restartMode==="keeper")distributeRestart();else pass(false);autoActionAt=now+900;}return;}
let p=players[activePlayer];if(possession==="away"){autoRecent=[];autoCarryUntil=now+900;updateControl(now);p=players[activePlayer];const dx=ballPos.x-p.x,dy=ballPos.y-p.y,d=Math.hypot(dx,dy);if(d>2)movePlayer(dx/d*dt*13,dy/d*dt*13);if(d<4&&now>autoActionAt){tackle();autoActionAt=now+650;}return;}
if(possession==="loose"){const dx=ballPos.x-p.x,dy=ballPos.y-p.y,d=Math.hypot(dx,dy);if(d>.2)movePlayer(dx/d*dt*13,dy/d*dt*13);return;}if(distanceToBall(p)>6){const dx=ballPos.x-p.x,dy=ballPos.y-p.y,d=Math.hypot(dx,dy);movePlayer(dx/d*dt*12,dy/d*dt*12);return;}
const opponents=players.slice(11),space=q=>Math.min(...opponents.map(o=>Math.hypot(o.x-q.x,o.y-q.y)));
const pressure=space(p);
if(p.x>73&&Math.abs(p.y-50)<27&&now>autoActionAt){const oldAim=aim;aim=[1,(50-p.y)*.035];try{strikeDirectional(.72);}finally{aim=oldAim;}autoActionAt=now+1500;autoRecent=[];return;}
if(now>autoActionAt&&now>autoCarryUntil&&(pressure<6||p.x<65)){
 let best=-1,bestValue=-Infinity;
 for(let i=1;i<11;i++){if(i===activePlayer||autoRecent.includes(i))continue;const q=players[i],dx=q.x-p.x,d=Math.hypot(dx,q.y-p.y);if(d<8||d>45||dx<5||space(q)<5)continue;const value=dx*1.5+space(q)*1.2-d*.25;if(value>bestValue){bestValue=value;best=i;}}
 if(best>=0){const from=activePlayer;autoPassTarget=best;try{pass(true);}finally{autoPassTarget=-1;}if(flight&&flight.kind==="pass"){autoRecent.push(from);if(autoRecent.length>3)autoRecent.shift();autoCarryUntil=now+1600;autoActionAt=now+1800;return;}}
}
let bestHeading=0,bestClearance=-Infinity;
for(const heading of [-.65,0,.65]){const q={x:Math.min(94,p.x+8),y:Math.max(8,Math.min(92,p.y+heading*8))};const value=space(q)-Math.abs(q.y-50)*.12;if(value>bestClearance){bestClearance=value;bestHeading=heading;}}
movePlayer(dt*12,dt*12*bestHeading);
}
requestAnimationFrame(autoFrame);

/* Individual awards prototype: observed match events only. */
let retiredAwards=[];
let awardRows=Array.from({length:22},()=>({goals:0,assists:0,passes:0,tackles:0,saves:0,interceptions:0,blocks:0})),awardLastPass=null;
const awardPanel=document.createElement("section");awardPanel.hidden=true;awardPanel.style.cssText="padding:12px;border:1px solid #777;border-radius:10px;margin:10px 0";document.getElementById("match").append(awardPanel);
const awardReset=resetMatch;resetMatch=function(){awardRows=Array.from({length:22},()=>({goals:0,assists:0,passes:0,tackles:0,saves:0,interceptions:0,blocks:0}));retiredAwards=[];awardLastPass=null;awardPanel.hidden=true;awardReset();};
const awardPass=pass;pass=function(t){const from=activePlayer,was=possession;awardPass(t);if(was==="home"&&possession==="home"&&from!==activePlayer&&awardRows[from]){awardRows[from].passes++;awardLastPass=null;}};
const awardTackle=tackle;tackle=function(){const was=possession;awardTackle();if(was==="away"&&possession==="home"&&awardRows[activePlayer]){awardRows[activePlayer].tackles++;awardLastPass=null;}};
const awardTick=tick;
tick=function(){
 awardTick();
 if(training||seconds<matchDuration||!awardPanel.hidden)return;
 const performances=awardRows.map((a,i)=>({a,i})).concat(retiredAwards);
 const points=a=>a.goals*5+a.assists*3+a.saves*2+a.tackles*2+a.interceptions+a.blocks*2+a.passes*.25;
 const best=performances.sort((a,b)=>points(b.a)-points(a.a))[0];
 const identity=best.identity||bigIdentity(best.i);
 awardPanel.replaceChildren();
 const h=document.createElement("h3");
 h.textContent="PLAYER OF THE MATCH";
 const line=document.createElement("p");
 const summary=["goals","assists","passes","tackles","saves","interceptions","blocks"].map(key=>{
  const n=best.a[key];
  const label=n!==1?key:key==="passes"?"pass":key.slice(0,-1);
  return n+" "+label;
 });
 line.textContent=points(best.a)>0
  ? (best.i<11?homeClub:awayClub)+" • "+identity.name+" (#"+identity.number+") — "+summary.join(", ")
  : "No recorded individual performance yet.";
 awardPanel.append(h,line);
 awardPanel.hidden=false;
};

/* Day 2 additional playable previews */
const actionNames={p:'Pause',j:'Pass',l:'Through pass',k:'Shoot',' ':'Tackle',q:'Switch / drop kick',e:'Skill',o:'Finesse',g:'Goal kick',shift:'Sprint',w:'Up',a:'Left',s:'Down',d:'Right'};
const actionDefaults=Object.fromEntries(Object.keys(actionNames).map(k=>[k,k]));
let actionBindings={...actionDefaults};
try{const saved=JSON.parse(localStorage.getItem("ofActionBindings"));if(saved)actionBindings={...actionDefaults,...saved};}catch(e){}
function actionKey(e){const k=e.key.toLowerCase();if(!e.isTrusted)return k;for(const a of Object.keys(actionBindings))if(actionBindings[a]===k)return a;return Object.hasOwn(actionDefaults,k)?"__unused":k;}
(()=>{
const hub=document.getElementById("ofExtras"),grid=hub.querySelector(".grid");
const el=(tag,parent,txt)=>{const n=document.createElement(tag);if(txt)n.textContent=txt;parent.append(n);return n;};
const panel=name=>{const p=el("details",grid);p.className="card";el("summary",p,name);return p;};
const btn=(p,t,f)=>{const b=el("button",p,t);b.type="button";b.onclick=f;return b;};
const select=(p,items)=>{const n=el("select",p);for(const t of items)el("option",n,t);return n;};
const controls=panel("Custom action keys"),inputs={};
for(const [k,name] of Object.entries(actionNames)){const l=el("label",controls,name+" ");const i=el("input",l);i.size=7;i.maxLength=5;i.value=actionBindings[k];i.setAttribute("aria-label","Key for "+name);i.onkeydown=e=>{if(e.key.length===1||e.key==="Shift"){e.preventDefault();i.value=e.key.toLowerCase()}};inputs[k]=i;}
const msg=el("p",controls);
btn(controls,"Apply action keys",()=>{const vals=Object.values(inputs).map(i=>i.value.toLowerCase());if(vals.some(k=>!(/^[a-z0-9 ]$/.test(k)||k==="shift"))||new Set(vals).size!==vals.length){msg.textContent="Choose unique letters, numbers, Space or Shift.";return;}Object.keys(inputs).forEach((k,i)=>actionBindings[k]=vals[i]);try{localStorage.setItem("ofActionBindings",JSON.stringify(actionBindings));}catch(e){}msg.textContent="Saved. Touch buttons keep their original actions.";});
btn(controls,"Restore defaults",()=>{actionBindings={...actionDefaults};Object.keys(inputs).forEach(k=>inputs[k].value=actionBindings[k]);try{localStorage.removeItem("ofActionBindings");}catch(e){}msg.textContent="Defaults restored.";});
const diff=panel("Match difficulty"),ds=select(diff,["Beginner","Amateur","Professional","World Class","Legendary"]);ds.value=difficulty;ds.onchange=()=>{difficultySelect.value=ds.value;difficultySelect.onchange();};
const statPanel=el("div",document.getElementById("match"));statPanel.className="card";const statText=el("p",statPanel);
let homeShots=0,awayShots=0,lastFlight=null;
const oldReset=resetMatch;resetMatch=function(){homeShots=awayShots=0;lastFlight=null;oldReset();};
function statFrame(){requestAnimationFrame(statFrame);if(!document.getElementById("match").classList.contains("active"))return;if(flight&&flight!==lastFlight&&flight.kind==="shot"){if(flight.side==="home")homeShots++;else if(flight.side==="away")awayShots++;}lastFlight=flight;const h=awardRows.slice(0,11),a=awardRows.slice(11),sum=(rows,k)=>rows.reduce((n,p)=>n+p[k],0),pos=stats.totalTime?Math.round(100*stats.homeTime/stats.totalTime):50;statText.textContent="MATCH STATS | Possession "+pos+"% / "+(100-pos)+"% | Shots "+homeShots+" / "+awayShots+" | Saves "+sum(h,"saves")+" / "+sum(a,"saves")+" | Home passes "+stats.passes+" | Home tackles won "+sum(h,"tackles");}requestAnimationFrame(statFrame);
const pen=panel("Penalty shootout");pen.id="ofPenaltyShootout";const shortcut=document.createElement("button");shortcut.textContent="⚽ Penalty Shootout";shortcut.type="button";shortcut.onclick=()=>{hub.open=true;pen.open=true;pen.scrollIntoView({block:"nearest"});};hub.parentNode.insertBefore(shortcut,hub);const penText=el("p",pen,"Start a five-kick shootout."),aims=["Left","Centre","Right"];let kicks=0,ph=0,pa=0,phase="idle";
const renderPen=()=>{penText.textContent="You "+ph+" – "+pa+" Opponent | Round "+Math.min(kicks+1,5)+(kicks>=5?" (sudden death if tied)":"")+" | "+phase;};
btn(pen,"Start shootout",()=>{kicks=ph=pa=0;phase="Shoot";renderPen();});
const penPower=el("input",pen);penPower.type="range";penPower.min="10";penPower.max="100";penPower.value="70";penPower.setAttribute("aria-label","Penalty shot power");const penPowerLabel=el("p",pen,"Shot power: 70%");penPower.oninput=()=>{penPowerLabel.textContent="Shot power: "+penPower.value+"%";};
for(const dir of aims)btn(pen,dir,()=>{if(phase==="Shoot"){const power=Number(penPower.value)/100,keeper=aims[Math.floor(Math.random()*3)],accuracy=Math.max(.25,1-Math.abs(power-.72)*1.65);if(Math.random()<accuracy*(dir!==keeper?.97:.18+power*.28))ph++;phase="Save";}else if(phase==="Save"){if(dir!==aims[Math.floor(Math.random()*3)])pa++;kicks++;phase=(kicks>=5&&ph!==pa)||(kicks<5&&Math.abs(ph-pa)>5-kicks)?(ph>pa?"You win!":"Opponent wins!"):"Shoot";}renderPen();});
const tour=panel("Custom knockout tournament"),clubs=Object.values(LEAGUES).flat(),picks=Array.from({length:4},(_,i)=>{const n=select(tour,clubs);n.selectedIndex=i;return n;}),tmsg=el("p",tour);let bracket=null;
btn(tour,"Create tournament",()=>{const c=picks.map(n=>n.value);if(new Set(c).size!==4){tmsg.textContent="Select four different clubs.";return;}bracket={home:c[0],opponent:c[1],other:c.slice(2),round:1,playing:false};tmsg.textContent="Semifinal: "+c[0]+" vs "+c[1]+"; "+c[2]+" vs "+c[3];});
btn(tour,"Play next round",()=>{if(!bracket||bracket.playing||bracket.round>2)return;homeClub=bracket.home;awayClub=bracket.opponent;setupKits();startMatch();bracket.playing=true;});
const oldTick=tick;tick=function(){oldTick();if(!bracket||!bracket.playing||seconds<matchDuration)return;bracket.playing=false;if(homeClub!==bracket.home||awayClub!==bracket.opponent)return;if(score[0]===score[1]){tmsg.textContent="Draw: replay this round to decide the winner.";return;}if(score[0]<score[1]){bracket.round=3;tmsg.textContent="Eliminated by "+awayClub;return;}if(bracket.round===1){bracket.round=2;bracket.opponent=bracket.other[Math.floor(Math.random()*2)];tmsg.textContent="Final: "+bracket.home+" vs "+bracket.opponent+" (other semifinal simulated).";}else{bracket.round=3;tmsg.textContent="🏆 Champion: "+bracket.home;window.dispatchEvent(new Event("of-cup-win"));}};
const drill=panel("Playable skill drills"),mode=select(drill,["Shooting","Passing","Dribbling"]),canvas=el("canvas",drill);canvas.width=300;canvas.height=180;canvas.style.cssText="width:100%;max-width:300px;touch-action:none";const c=canvas.getContext("2d"),dm=el("p",drill);let points=0,attempts=0,target={x:240,y:90},ball={x:40,y:90},running=false;
function draw(){c.fillStyle="#176b42";c.fillRect(0,0,300,180);c.strokeStyle="white";c.strokeRect(5,5,290,170);c.fillStyle="#ffae38";c.beginPath();c.arc(target.x,target.y,15,0,Math.PI*2);c.fill();c.fillStyle="white";c.beginPath();c.arc(ball.x,ball.y,7,0,Math.PI*2);c.fill();dm.textContent=points+" points / "+attempts+" attempts. "+(running?"Tap the orange target.":"Start a drill.");}
btn(drill,"Start drill",()=>{points=attempts=0;running=true;ball={x:40,y:90};target={x:240,y:90};draw();});
canvas.addEventListener("pointerdown",e=>{if(!running)return;const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*300/r.width,y=(e.clientY-r.top)*180/r.height;attempts++;if(Math.hypot(x-target.x,y-target.y)<19)points++;ball={x,y};target={x:mode.value==="Shooting"?270:30+Math.random()*240,y:25+Math.random()*130};if(attempts>=10)running=false;draw();});draw();
})();

/* Charged distribution and rolling passes */
let distributionCharge=null;
const previousPassPhysics=pass;
pass=function(through=false){if(restartMode||kickoffSide){previousPassPhysics(through);return;}if(flight||possession!=="home"||distanceToBall(players[activePlayer])>6)return;const from=activePlayer;let to=autoPassTarget>=0?autoPassTarget:day6SelectOutlet(from,through);if(to<0&&through)to=day6SelectOutlet(from,false);if(to<0||to===from||to>=11||!players[to]||players[to].dismissed)return;const q=players[to],tx=Math.max(2,Math.min(98,q.x+(through&&to!==0?Math.min(10,Math.max(0,94-q.x)):0))),ty=q.y;flight={kind:"pass",side:"home",from,to,offsideReceiver:offsideAt(players[from],q,"home"),x:ballPos.x,y:ballPos.y,tx,ty,elapsed:0,duration:Math.max(.25,Math.hypot(tx-ballPos.x,ty-ballPos.y)/42),targeted:true};stats.passes++;awardRows[from].passes++;awardLastPass=null;say(through?"Through ball into space!":"Rolling pass — chase the ball!");};
function chargeDistribution(k){if(!restartMode||possession!=="home"||paused)return false;if(!distributionCharge)distributionCharge={k,start:performance.now()};return true;}
document.addEventListener("keydown",e=>{const k=actionKey(e);if(!document.getElementById("match").classList.contains("active")||paused||/INPUT|SELECT|TEXTAREA/.test(e.target?.tagName||""))return;if(restartMode==="keeper"&&possession==="home"&&k==="j"){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)distributeRestart();return;}if(restartMode==="keeper"&&["q","g","w","a","s","d"].includes(k))return;if(restartMode==="corner"&&possession==="home"&&["j","k","l"].includes(k)){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat){if(k==="j")b5Deliver(true);else distributionCharge={k,start:performance.now()};}return;}if(["q","w","k","j","l"].includes(k)&&chargeDistribution(k)){e.preventDefault();e.stopImmediatePropagation();}},true);
document.addEventListener("keyup",e=>{if(!distributionCharge||actionKey(e)!==distributionCharge.k)return;const p=Math.min(1,(performance.now()-distributionCharge.start)/1000);distributionCharge=null;if(!restartMode||paused||possession!=="home")return;if(restartMode==="penalty"){takeMatchPenalty(p);return;}if(restartMode==="free"&&freeKickState){if(actionKey(e)==="k")takeDirectFreeKick(p);else distributeRestart();return;}if(restartMode==="corner"){b5Deliver(false,p,actionKey(e)==="l");return;}const from=activePlayer,n=Math.hypot(...aim)||1,range=8+65*p;restartMode=null;flight={kind:"pass",side:"home",from,x:ballPos.x,y:ballPos.y,tx:ballPos.x+aim[0]/n*range,ty:ballPos.y+aim[1]/n*range,elapsed:0,duration:Math.max(.5,range/(12+25*p)),arc:Math.max(0,p-.25)*7};say("Distribution — "+Math.round(p*100)+"% power");},true);
window.addEventListener("blur",()=>distributionCharge=null);
const powerStyle=document.createElement("style");powerStyle.textContent="#ofPower{accent-color:#32d65d}#ofPower::-webkit-progress-value{background:var(--kick-color,#32d65d)}#ofPower::-moz-progress-bar{background:var(--kick-color,#32d65d)}";document.head.append(powerStyle);
function chargeVisual(){requestAnimationFrame(chargeVisual);const bar=document.getElementById("ofPower");if(!bar)return;if(distributionCharge)bar.value=Math.min(100,(performance.now()-distributionCharge.start)/10);bar.style.setProperty("--kick-color",bar.value<35?"#32d65d":bar.value<76?"#f4ce38":"#f34b4b");}requestAnimationFrame(chargeVisual);

/* Directional striking preview: O charges a finesse shot. */
let finesseStart=0,mouseAimActive=false;
function strikeDirectional(power,curve=false){
 if(paused||flight||kickoffSide||restartMode||possession!=="home"||!players[activePlayer]||distanceToBall(players[activePlayer])>6)return;
 power=Number.isFinite(power)?Math.max(.05,Math.min(1,power)):.5;
 const targetY=50+Math.max(-1,Math.min(1,(Number(aim[1])||0)/Math.max(.01,Math.hypot(...aim)||1)))*5.6;
 const own=aim[0]<-Math.abs(aim[1])&&ballPos.x<35;const distance=Math.hypot((own?0:98)-ballPos.x,targetY-ballPos.y);
 flight={kind:"shot",x:ballPos.x,y:ballPos.y,targetY,side:own?"away":"home",power,awardShooter:activePlayer,elapsed:0,duration:Math.max(.32,distance*1.05*pitchRatio/(14+power*18)),arc:Math.max(0,power-.25)*2,endHeight:Math.max(0,power-.45)*2.4,height:0,curve:curve?(ballPos.y<50?1:-1)*5:0};
 if(!training)window.dispatchEvent(new CustomEvent('match-sound',{detail:'kick'}));if(!training)window.dispatchEvent(new CustomEvent("match-call",{detail:3}));stats.shots++;say(curve?"Finesse strike!":"Directional strike!");
}
document.addEventListener("keydown",e=>{if(!document.getElementById("match").classList.contains("active")||paused||restartMode||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;if(actionKey(e)==="o"){e.preventDefault();if(!finesseStart)finesseStart=performance.now();}},true);
document.addEventListener("keyup",e=>{if(actionKey(e)==="o"&&finesseStart){const power=Math.min(1,(performance.now()-finesseStart)/900);finesseStart=0;if(document.getElementById("match").classList.contains("active"))strikeDirectional(power,true);}},true);
document.addEventListener("keyup",e=>{if(actionKey(e)==="k"&&chargeStart){const power=Math.min(1,(performance.now()-chargeStart)/900);chargeStart=0;if(!paused&&!restartMode&&seconds<matchDuration&&document.getElementById("match").classList.contains("active"))strikeDirectional(power);}},true);
window.addEventListener("blur",()=>{finesseStart=0;});
const controlHint=document.createElement("p");extraPanel.prepend(controlHint);
const expandPitch=document.createElement('button');
expandPitch.id='expandPitch';
expandPitch.textContent='⛶';
expandPitch.setAttribute('aria-label','Fullscreen match');
expandPitch.onclick=()=>fullButton.click();
document.getElementById('field').append(expandPitch);
const fullButton=document.createElement("button");fullButton.textContent="Fullscreen";fullButton.onclick=async()=>{const m=document.getElementById('match');const full=document.fullscreenElement||document.webkitFullscreenElement;
if(full===m)return;
if(full===document.documentElement){m.classList.add('ofPseudoFullscreen');return}
try{const enter=m.requestFullscreen||m.webkitRequestFullscreen;if(!enter)throw Error('unsupported');await enter.call(m);try{await screen.orientation?.lock?.('landscape')}catch(e){}}catch(e){m.classList.add('ofPseudoFullscreen');}};const ofFullCSS=document.createElement('style');ofFullCSS.textContent='#match.ofPseudoFullscreen.active{position:fixed!important;inset:0!important;width:100dvw!important;height:100dvh!important;z-index:9999!important;background:#101827;overflow:hidden}#match.ofPseudoFullscreen #field{width:100%!important;height:100%!important}';document.head.append(ofFullCSS);document.addEventListener('keydown',e=>{if(e.key==='Escape'||e.key==='Tab')document.getElementById('match').classList.remove('ofPseudoFullscreen')});extraPanel.querySelector(".toolbar").append(fullButton);
function liveHints(){requestAnimationFrame(liveHints);if(!document.getElementById("match").classList.contains("active"))return;controlHint.textContent=restartMode==="keeper"&&possession==="home"?(keeperDeadBall?"Goal kick: J short pass / G long kick / draw curve":"Keeper: J throw / Q drop kick / G kick / WASD dribble"):"WASD Move · J Pass · L Through ball · K Shoot · O Curl · Space Tackle · Q Switch";if(finesseStart)document.getElementById("ofPower").value=Math.min(100,(performance.now()-finesseStart)/9);}
requestAnimationFrame(liveHints);

// Power marker follows the active player during charging.
const kickMarker=document.createElement("div");kickMarker.style.cssText="position:fixed;z-index:9999;pointer-events:none;width:100px;height:9px;background:linear-gradient(90deg,#32d65d,#f4ce38,#f34b4b);border:1px solid white;border-radius:4px;display:none";const kickArrow=document.createElement("span");kickArrow.style.cssText="position:absolute;top:-9px;transform:translateX(-50%);color:white;font-size:12px";kickArrow.textContent="▼";kickMarker.append(kickArrow);document.body.append(kickMarker);function markerFrame(){requestAnimationFrame(markerFrame);const start=finesseStart||chargeStart||distributionCharge?.start;const p=document.getElementById("p"+activePlayer);if(!start||!p||paused||!document.getElementById("match").classList.contains("active")){kickMarker.style.display="none";return;}const r=p.getBoundingClientRect();kickMarker.style.display="block";kickMarker.style.left=(r.left+r.width/2-50)+"px";kickMarker.style.top=(r.top-24)+"px";kickArrow.style.left=Math.min(100,(performance.now()-start)/9)+"%";}requestAnimationFrame(markerFrame);

// Mouse direction is measured relative to the visible controlled player.
document.getElementById("match").addEventListener("pointermove",e=>{if(e.pointerType!=="mouse"||paused)return;const p=document.getElementById("p"+activePlayer);if(!p)return;const r=p.getBoundingClientRect(),dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2;if(Math.hypot(dx,dy)>8){mouseAimActive=true;aim=[dx*attackSign,dy*attackSign];}});document.addEventListener("keydown",e=>{if(keys[e.key.toLowerCase()])mouseAimActive=false;},true);window.addEventListener("blur",()=>{mouseAimActive=false;chargeStart=0;});

function kickBounceHeight(f,t){const a=f.arc||0;if(!a)return 0;if(t<.55)return a*Math.sin(Math.PI*t/.55);if(t<.82)return a*.32*Math.sin(Math.PI*(t-.55)/.27);if(t<.94)return a*.10*Math.sin(Math.PI*(t-.82)/.12);return 0;}

// Day 4 Academy: tactical lessons and direct practice entry.
lessons.push(["Off-ball runs","Watch your wingers move into space. Aim a through pass ahead of the runner with L."],["Defensive shape","Stay goal-side, switch with Q and tackle with Space when close enough."],["Shot power","Hold K to charge, aim toward goal, then release. Low power keeps the ball closer to the grass."]);
const academyPractice=document.createElement("button");academyPractice.textContent="Start pitch practice";academyPractice.onclick=()=>document.getElementById("ofTraining").click();(document.querySelector("#tutorial .actions")||document.querySelector("#tutorial")||extraPanel).append(academyPractice);renderLesson();

// Day 4: select any starting XI player as captain before kickoff.
const day4LineupRender=renderLineup;
renderLineup=function(){day4LineupRender();const captain=document.getElementById("ofCaptain");if(!captain)return;const cards=Array.from(lineupGrid.children);function refresh(){cards.forEach((card,i)=>{const b=card.querySelector(".ofCaptainPick");if(!b)return;const selected=Number(captain.value)===i+1;b.textContent=selected?"© Captain selected":"Make captain";b.setAttribute("aria-pressed",String(selected));b.classList.toggle("active",selected);});}cards.forEach((card,i)=>{const b=document.createElement("button");b.type="button";b.className="ofCaptainPick";b.style.marginTop="8px";b.setAttribute("aria-label","Select player "+(i+1)+" as captain");b.onclick=()=>{captain.value=String(i+1);captain.dispatchEvent(new Event("change",{bubbles:true}));refresh();};card.append(b);});refresh();};

/* Day 4 fixes: shared squad UI, provisional data explicitly labelled. */
const fixPalette=palette;
palette=function(club,kit){const c=fixPalette(club,kit);if(kit!=="away"||club==="Barcelona")return c;let h=0;for(const ch of club)h=(h*31+ch.charCodeAt(0))>>>0;return ["hsl("+h%360+",72%,46%)","hsl("+(h+145)%360+",85%,75%)"];};
const fixPattern=kitPattern;
kitPattern=function(club,kit,c){return club==="Barcelona"&&kit==="away"?"radial-gradient(circle at 50% 45%,#f6dc46 0 9%,transparent 10%),linear-gradient(to bottom,#15121d 15%,#59378b 100%)":fixPattern(club,kit,c);};
const fixLineup=renderLineup;
renderLineup=function(){fixLineup();const captain=document.getElementById("ofCaptain");Array.from(lineupGrid.children).forEach((card,i)=>{const rating=Math.max(33,Math.min(99,ofTeamRating(homeClub)+[0,-3,1,-2,-4,2,-1,0,3,4,1][i]));const jersey=document.createElement("button");jersey.type="button";jersey.style.cssText="display:block;width:110px;height:100px;margin:8px auto;color:white;text-shadow:0 1px 4px black;background:"+kitPattern(homeClub,kits.home,palette(homeClub,kits.home))+";clip-path:polygon(25% 0,40% 0,50% 10%,60% 0,75% 0,100% 25%,82% 45%,76% 35%,76% 100%,24% 100%,24% 35%,18% 45%,0 25%);border:0";jersey.innerHTML="<small>PLAYER "+(i+1)+"</small><br><strong style='font-size:28px'>"+(i+1)+"</strong>";jersey.onclick=()=>{if(captain){captain.value=String(i+1);renderLineup();}};card.querySelector("h3")?.remove();const b=card.querySelector("b");if(b)b.textContent=rating;card.prepend(jersey);const note=document.createElement("small");note.textContent="Prototype roster / estimated rating";card.append(note);});};
const fixSetKit=setKit;setKit=function(side,kit){fixSetKit(side,kit);if(side==="home")renderLineup();};
const fixSupport=supportAI;supportAI=function(dt){if(training||possession!=="home"){fixSupport(dt);return;}const p=players[activePlayer];if(!p)return;for(let i=1;i<11;i++){if(i===activePlayer)continue;const q=players[i],lane=shape[i][1];let best=null,score=-Infinity;for(const dx of (i>=5?[10,20,30,-8]:[-18,-8,8]))for(const dy of [-15,0,15]){const x=Math.max(5,Math.min(94,p.x+dx)),y=Math.max(7,Math.min(93,lane+dy));const clearance=Math.min(...players.slice(11).map(o=>Math.hypot(o.x-x,o.y-y)));const spacing=Math.min(...players.slice(0,11).filter(o=>o!==q).map(o=>Math.hypot(o.x-x,o.y-y)));const value=clearance*1.6+Math.min(18,spacing)-Math.hypot(q.x-x,q.y-y)*.3-Math.abs(y-lane)*.25;if(value>score){score=value;best=[x,y];}}if(best)chase(i,best[0],best[1],dt*.95);}};
renderLineup();

// Keeper can leave a restart to dribble; normal backpasses stay at feet.
const keeperMoveFix=movePlayer;movePlayer=function(dx,dy){if(restartMode==="keeper"&&possession==="home"&&activePlayer===0){if(keeperDeadBall)return;restartMode=null;moveBall(players[0].x,players[0].y);}keeperMoveFix(dx,dy);};
const keeperPassFix=distributeRestart;distributeRestart=function(){if(restartMode==="keeper"&&possession==="home"){restartMode=null;const p=players[0],q=players[9];flight={kind:"pass",side:"home",from:0,to:9,x:p.x,y:p.y,tx:Math.min(92,q.x+12),ty:q.y,elapsed:0,duration:1.8,arc:4,power:85};say("Keeper sends a long ball forward.");return;}keeperPassFix();};

/* Explicit keeper controls and restart ball supply. */
const restartSupply={startedAt:0,readyAt:0,slot:-1,side:1,stock:[true,true,true,true],x:50,y:97};
const throwOriginal=startThrow;
startThrow=function(side,x,y){throwOriginal(side,x,y);restartSupply.side=y<50?-1:1;restartSupply.x=Math.max(2,Math.min(98,x));restartSupply.y=y<50?3:97;const slots=[14,38,62,86];let best=-1;for(let i=0;i<4;i++)if(restartSupply.stock[i]&&(best<0||Math.abs(slots[i]-x)<Math.abs(slots[best]-x)))best=i;restartSupply.slot=best;restartSupply.startedAt=performance.now();restartSupply.readyAt=restartSupply.startedAt+(best<0?2200:1800);if(best>=0)restartSupply.stock[best]=false;restartTime=restartSupply.readyAt+900;say("Ball attendant brings a replacement ball.");};
const supplyDistribute=distributeRestart;
distributeRestart=function(){if(restartMode==="throw"&&performance.now()<restartSupply.readyAt){say("Wait for the replacement ball.");return;}const wasThrow=restartMode==="throw";supplyDistribute();if(wasThrow){restartSupply.slot=-1;restartSupply.readyAt=0;}};
const supplyReset=resetMatch;resetMatch=function(){restartSupply.stock.fill(true);restartSupply.slot=-1;restartSupply.readyAt=0;restartSupply.startedAt=0;supplyReset();};
function keeperKick(drop){if(restartMode!=="keeper"||possession!=="home"||activePlayer!==0||flight)return;if(keeperDeadBall)drop=false;const p=players[0],direction=aim[0]<.2?[1,aim[1]]:aim;const len=Math.hypot(...direction)||1;const range=drop?72:55;restartMode=null;flight={kind:"pass",side:"home",from:0,to:9,x:p.x,y:p.y,tx:Math.min(97,Math.max(3,p.x+direction[0]/len*range)),ty:Math.min(96,Math.max(4,p.y+direction[1]/len*range)),elapsed:0,duration:drop?2.1:1.7,arc:drop?6:3,power:drop?90:75};say(drop?"Goalkeeper drop kick!":"Goal kick launched!");}
for(const [label,drop] of [["Drop kick (Q)",true],["Goal kick (G)",false]]){const b=document.createElement("button");b.textContent=label;b.onclick=()=>keeperKick(drop);extraPanel.querySelector(".toolbar").append(b);}
document.addEventListener("keydown",e=>{if(!paused&&document.getElementById("match").classList.contains("active")&&restartMode==="keeper"&&possession==="home"&&["q","g"].includes(actionKey(e))){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)keeperKick(actionKey(e)==="q");}},true);

function ofTeamRating(team){const offsets=[0,-3,1,-2,-4,2,-1,0,3,4,1];const base=clubStrength(team);return Math.round(offsets.reduce((sum,v)=>sum+Math.max(33,Math.min(99,base+v)),0)/11);}
function ofRatingBadge(r){const badge=document.createElement("span");badge.textContent=r;badge.title="O-Football estimated overall";badge.style.cssText="display:inline-grid;place-items:center;width:52px;height:52px;font-weight:900;color:#171717;clip-path:polygon(0 0,100% 0,100% 60%,50% 100%,0 60%);background:"+(r>=90?"#ef4444":r>=80?"#facc15":r>=70?"#a78bfa":r>=60?"#cbd5e1":"#bc8755");return badge;}
const ratingLineup=renderLineup;renderLineup=function(){ratingLineup();const header=document.createElement("div");header.className="card";header.append(document.createTextNode(homeClub+" · Team overall "),ofRatingBadge(ofTeamRating(homeClub)));lineupGrid.prepend(header);Array.from(lineupGrid.children).slice(1).forEach(card=>{const old=card.querySelector("b");if(old)old.replaceWith(ofRatingBadge(Number(old.textContent)));});};renderLineup();

// National team color approximations, not verified 2026 kit artwork.
const ofNationalColors={"Mexico":["166b43","b51e36","f5f1e4","166b43"],"South Africa":["e8bd22","187b43","187b43","e8bd22"],"Korea Republic":["e83850","17263c","f4f4f4","17263c"],"Czechia":["c92338","174b92","ffffff","174b92"],"Canada":["d71920","ffffff","ffffff","d71920"],"Switzerland":["d71920","ffffff","ffffff","d71920"],"Qatar":["791c40","ffffff","ffffff","791c40"],"Bosnia and Herzegovina":["174caa","e8c331","ffffff","174caa"],"Brazil":["f9d616","16834b","1746a2","ffffff"],"Morocco":["c92338","147745","ffffff","147745"],"Scotland":["17294c","ffffff","ffffff","17294c"],"Haiti":["1746a2","d71920","ffffff","1746a2"],"USA":["ffffff","18315b","18315b","d71920"],"Australia":["f4ca24","175c43","175c43","f4ca24"],"Paraguay":["d71920","ffffff","1746a2","ffffff"],"Türkiye":["d71920","ffffff","ffffff","d71920"],"Germany":["ffffff","171717","171717","e34c38"],"Ecuador":["f5d023","1746a2","1746a2","f5d023"],"Côte d'Ivoire":["ef8121","ffffff","ffffff","16834b"],"Curaçao":["1746a2","f4ca24","ffffff","1746a2"],"Netherlands":["f58220","171717","1746a2","f58220"],"Japan":["1746a2","ffffff","ffffff","1746a2"],"Sweden":["f4ca24","1746a2","1746a2","f4ca24"],"Tunisia":["ffffff","d71920","d71920","ffffff"],"Belgium":["a71930","e4b82c","e8eef5","a71930"],"IR Iran":["ffffff","16834b","d71920","ffffff"],"Egypt":["d71920","171717","ffffff","d71920"],"New Zealand":["ffffff","171717","171717","ffffff"],"Spain":["c91e35","e4b82c","f5e7b0","c91e35"],"Uruguay":["77c4eb","171717","ffffff","77c4eb"],"Saudi Arabia":["16834b","ffffff","ffffff","16834b"],"Cabo Verde":["1746a2","ffffff","ffffff","1746a2"],"France":["17294c","ffffff","ffffff","17294c"],"Senegal":["ffffff","16834b","16834b","e4b82c"],"Norway":["d71920","17294c","ffffff","17294c"],"Iraq":["ffffff","16834b","16834b","ffffff"],"Argentina":["83c9ed","ffffff","17294c","83c9ed"],"Austria":["d71920","ffffff","ffffff","171717"],"Algeria":["ffffff","16834b","16834b","ffffff"],"Jordan":["ffffff","d71920","d71920","171717"],"Portugal":["c92338","16834b","ffffff","16834b"],"Colombia":["f4ca24","1746a2","171717","f4ca24"],"Uzbekistan":["ffffff","1746a2","1746a2","ffffff"],"Congo DR":["1746a2","d71920","ffffff","1746a2"],"England":["ffffff","17294c","d71920","ffffff"],"Croatia":["d71920","ffffff","17294c","d71920"],"Ghana":["ffffff","171717","f4ca24","16834b"],"Panama":["d71920","ffffff","ffffff","1746a2"]};
// Keep national kit colors when switching to tournament shirt numbers.
for(const [name,row] of Object.entries(squadSnapshots['fifa.world'])){
 const colors=ofNationalColors[name];
 roster22[name]={...row,kit:colors.slice(0,2)};
 COLORS[name]=colors.slice(0,2).map(c=>'#'+c);
}
const nationalPalette=palette;palette=function(club,kit){const c=ofNationalColors[club];return c?c.slice(kit==="away"?2:0,kit==="away"?4:2).map(x=>"#"+x):nationalPalette(club,kit);};

const ofRosterRaw={"Argentina":"GK MUSSO|DF SENESI|DF TAGLIAFICO|DF MONTIEL|MF PAREDES|DF MARTÍNEZ|MF DE PAUL|MF BARCO|FW J. ALVAREZ|FW MESSI|MF LO CELSO|GK RULLI|DF ROMERO|MF PALACIOS|MF N. GONZALEZ|FW ALMADA|FW SIMEONE|FW NICO PAZ|DF OTAMENDI|MF MAC ALLISTER|FW LOPEZ|FW L. MARTINEZ|GK E. MARTINEZ|MF E. FERNANDEZ|DF MEDINA|DF MOLINA","Algeria":"GK MASTIL|DF MANDI|DF ABADA|DF TOUGAI|DF BELAID|MF ZERROUKI|FW MAHREZ|MF AOUAR|FW GOUIRI|MF CHAIBI|FW HADJ MOUSSA|FW BENBOUALI|DF HADJAM|MF BOUDAOUI|DF AIT NOURI|GK BENBOT|DF BELGHALI|FW AMOURA|MF BENTALEB|FW BOULBINA|DF BENSEBAINI|MF MAZA|GK ZIDANE|MF TITRAOUI|FW GHEDJEMIS|DF CHERGUI"};
Object.assign(ofRosterRaw,{"Australia":"GK RYAN|DF DEGENEK|DF CIRCATI|DF ITALIANO|DF BOS|DF GERIA|FW LECKIE|MF METCALFE|FW TOURE|FW HRUSTIC|FW MABIL|GK IZZO|MF O'NEILL|MF DEVLIN|DF TREWIN|DF BEHICH|FW IRANKUNDA|GK BEACH|DF SOUTTAR|FW VOLPATO|DF BURGESS|MF IRVINE|FW VELUPILLAY|MF OKON-ENGSTLER|DF HERRINGTON|FW YENGI","Austria":"GK SCHLAGER|DF AFFENGRUBER|DF DANSO|MF XAVER|DF POSCH|MF SEIWALD|FW ARNAUTOVIC|DF ALABA|MF SABITZER|MF GRILLITSCH|FW GREGORITSCH|GK WIEGELE|GK PENTZ|FW KALAJDZIC|DF LIENHART|DF MWENE|MF CHUKWUEMEKA|MF SCHMID|MF LJUBICIC|MF LAIMER|FW WIMMER|MF PRASS|DF FRIEDL|MF WANNER|DF SVOBODA|MF SCHÖPF","Belgium":"GK COURTOIS|DF DEBAST|DF THEATE|DF MECHELE|DF DE CUYPER|MF WITSEL|MF DE BRUYNE|MF TIELEMANS|FW LUKAKU|FW TROSSARD|FW DOKU|GK LAMMENS|GK PENDERS|FW LUKEBAKIO|DF MEUNIER|DF DE WINTER|FW DE KETELAERE|DF SEYS|MF MOREIRA JR|MF VANAKEN|DF CASTAGNE|MF SAELEMAEKERS|MF RASKIN|MF ONANA|DF NGOY|FW FERNANDEZ-PARDO"});
function ofRoster(team){return (ofRosterRaw[team]||"").split("|").filter(Boolean).map((v,i)=>({number:i+1,position:v.slice(0,2),name:v.slice(3)}));}
const rosterLineup=renderLineup;renderLineup=function(){rosterLineup();const squad=ofRoster(homeClub);if(!squad.length)return;const starters=["GK","DF","DF","DF","DF","MF","MF","MF","FW","FW","FW"].map((pos)=>{const index=squad.findIndex(p=>p.position===pos&&!p.used);if(index<0)return null;squad[index].used=true;return squad[index];});Array.from(lineupGrid.children).slice(1).forEach((card,i)=>{const p=starters[i];if(!p)return;const jersey=Array.from(card.querySelectorAll("button")).find(b=>b.querySelector("strong"));if(jersey){const name=jersey.querySelector("small"),num=jersey.querySelector("strong");if(name)name.textContent=p.name;if(num)num.textContent=p.number;}const label=card.lastElementChild;if(label&&label.tagName==="SMALL")label.textContent=p.position+" · estimated rating";});const bench=document.createElement("div");bench.className="card";const title=document.createElement("h3");title.textContent="Full registered squad";bench.append(title);for(const p of squad){const line=document.createElement("div");line.textContent=p.number+" · "+p.name+" · "+p.position;bench.append(line);}lineupGrid.append(bench);};

const tacticalSupport=supportAI;supportAI=function(dt){if(training)return;const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));for(const i of [0,11]){if(i===activePlayer&&possession==="home"||i===awayCarrier&&possession==="away")continue;chase(i,i===0?5:95,clamp(50+(ballPos.y-50)*.35,44,56),dt*.8);}for(let i=1;i<22;i++){if(i===11||i===activePlayer||i===awayCarrier&&possession==="away"||i===flight?.to)continue;const home=i<11,j=i%11,dir=home?1:-1,attack=possession===(home?"home":"away");let [x,y]=shape[j];x=(home?x:100-x)+(ballPos.x-50)*.32+(attack?dir*(j>=8?15:j>=5?8:2):0);y+=(ballPos.y-50)*.12;chase(i,clamp(x,6,94),clamp(y,6,94),dt*(attack?.85:.72));}};

// Prevent browser scrolling while manipulating match touch controls.
const matchTouchStyle=document.createElement("style");matchTouchStyle.textContent="#match.active canvas,#match.active button,#match.active [class*=joystick]{touch-action:none;overscroll-behavior:contain}";document.head.append(matchTouchStyle);

// 2026 World Cup registered squad numbers (FIFA / DFB).
ofRosterRaw.Brazil="GK ALISSON|MF EDERSON SILVA|DF GABRIEL|DF MARQUINHOS|MF CASEMIRO|DF ALEX SANDRO|FW VINI JR.|MF BRUNO GUIMARÃES|FW MATHEUS CUNHA|FW NEYMAR|FW RAPHINHA|GK WEVERTON|DF DANILO|DF BREMER|DF LEO PEREIRA|DF DOUGLAS SANTOS|MF FABINHO|MF DANILO SANTOS|FW ENDRICK|MF LUCAS PAQUETÁ|FW LUIZ HENRIQUE|FW MARTINELLI|GK EDERSON|DF IBAÑEZ|FW IGOR THIAGO|FW RAYAN";
ofRosterRaw.Spain="GK DAVID RAYA|DF MARC PUBILL|DF GRIMALDO|DF ERIC GARCÍA|DF MARCOS LLORENTE|MF MIKEL MERINO|FW FERRAN TORRES|MF FABIÁN RUIZ|MF GAVI|FW DANI OLMO|FW YEREMY PINO|DF PEDRO PORRO|GK JOAN GARCÍA|DF LAPORTE|MF ÁLEX BAENA|MF RODRI|FW NICO WILLIAMS|MF ZUBIMENDI|FW LAMINE YAMAL|MF PEDRI|FW OYARZABAL|DF PAU CUBARSÍ|GK UNAI SIMÓN|DF CUCURELLA|FW VÍCTOR MUÑOZ|FW BORJA IGLESIAS";

const nationalRatings={Brazil:[89,78,87,87,82,76,92,88,84,85,91,78,78,85,79,80,80,79,81,83,82,85,88,81,80,79],Spain:[86,78,85,81,84,84,85,86,85,87,81,83,84,84,83,91,88,86,93,91,85,86,87,85,77,80]};
const nationalXI={home:[],away:[]};
// Estimated game ratings for the three restored tournament squads.
for(const country of ['Australia','Austria','Belgium']){
 nationalRatings[country]??=ofRoster(country).map((p,i)=>({Australia:75,Austria:79,Belgium:82})[country]-(i>10?3:0)+i%3);
}
function nationalSquad(club){return nationalRatings[club]?ofRoster(club).map((p,i)=>({...p,rating:nationalRatings[club][i]})):[];}
function chooseNationalXI(club){const pool=nationalSquad(club);return ["GK","DF","DF","DF","DF","MF","MF","MF","FW","FW","FW"].map(pos=>{const p=pool.filter(q=>q.position===pos&&!q.used).sort((a,b)=>b.rating-a.rating)[0];if(p)p.used=true;return p;}).filter(Boolean);}
const nationalKitPattern=kitPattern;
kitPattern=function(club,kit,c){if(!nationalRatings[club])return nationalKitPattern(club,kit,c);return "linear-gradient(90deg,"+c[1]+" 0 9%,"+c[0]+" 9% 91%,"+c[1]+" 91%)";};
function paintNationalPlayer(i){const side=i<11?"home":"away",club=side==="home"?homeClub:awayClub,p=nationalXI[side][i%11],el=document.getElementById("p"+i);if(!p||!el)return;const c=palette(club,kits[side]);el.querySelector("b").textContent=p.number;el.title=p.name+" · "+p.rating;const jersey=el.querySelector(".jersey");jersey.style.background=i%11===0?"#23a78b":kitPattern(club,kits[side],c);let label=el.querySelector(".national-name");if(!label){label=document.createElement("small");label.className="national-name";el.append(label);}label.textContent=p.name;Object.assign(players[i],{name:p.name,number:p.number,rating:p.rating});}
let nationalSubs=0;
const nationalReset=resetMatch;resetMatch=function(){nationalXI.home=chooseNationalXI(homeClub);nationalXI.away=chooseNationalXI(awayClub);nationalReset();for(let i=0;i<22;i++)paintNationalPlayer(i);nationalSubs=0;};
const subPanel=document.createElement("div");subPanel.style.cssText="position:absolute;top:15%;left:50%;transform:translateX(-50%);z-index:85;background:#142033;color:white;padding:16px;border-radius:8px;display:none;max-width:90%";document.getElementById("field").append(subPanel);
const subToggle=document.createElement("button");subToggle.textContent="Subs";document.querySelector("#match .hud").append(subToggle);
const usedSubNumbers=new Set();let subWasPaused=false;
function closeSubPanel(){subPanel.style.display="none";paused=subWasPaused;pauseBtn.textContent=paused?"▶ RESUME":"Ⅱ PAUSE";}
subToggle.onclick=()=>{
 if(!nationalXI.home.length||training||flight||goalCelebration||varReview||kickoffSide||halfTimePanel||seconds>=matchDuration)return;
 if(subPanel.style.display==="block"){closeSubPanel();return;}
 subWasPaused=paused;
 paused=true;
 pauseBtn.textContent="SUBSTITUTION";
 subPanel.style.display="block";
 subPanel.replaceChildren();
 const heading=document.createElement("p");
 const limit=5;
 heading.textContent="Substitutions "+nationalSubs+"/"+limit;
 const out=document.createElement("select"),incoming=document.createElement("select");
 out.setAttribute("aria-label","Starting player to replace");
 incoming.setAttribute("aria-label","Substitute to bring on");
 nationalXI.home.forEach((p,i)=>{if(!players[i]?.dismissed)out.add(new Option(p.name,i));});
 const confirm=document.createElement("button"),cancel=document.createElement("button");
 cancel.textContent="Cancel";
 cancel.onclick=closeSubPanel;
 confirm.textContent="Confirm substitution";
 function eligible(p,i){
  const bench=myClubPrefs.bench?.[homeClub];
  return (!bench||bench.includes(p.number))&&!usedSubNumbers.has(p.number)
   &&!nationalXI.home.some(q=>q.number===p.number)&&(p.position==="GK")===(i===0);
 }
 function fillBench(){
  incoming.replaceChildren();
  if(out.value!==""){
   const i=Number(out.value);
   nationalSquad(homeClub).filter(p=>eligible(p,i)).forEach(p=>incoming.add(new Option(p.name+" · "+p.rating,p.number)));
  }
  confirm.disabled=nationalSubs>=limit||!incoming.options.length;
 }
 out.onchange=fillBench;
 confirm.onclick=()=>{
  if(out.value===""||incoming.value==="")return;
  const i=Number(out.value),old=nationalXI.home[i];
  const replacement=nationalSquad(homeClub).find(p=>p.number===Number(incoming.value));
  if(nationalSubs>=limit||!old||!replacement||players[i]?.dismissed||!eligible(replacement,i))return;
  retiredAwards.push({a:awardRows[i],i,identity:bigIdentity(i)});
  awardRows[i]={goals:0,assists:0,passes:0,tackles:0,saves:0,interceptions:0,blocks:0};
  if(awardLastPass?.to===i||awardLastPass?.from===i)awardLastPass=null;
  usedSubNumbers.add(old.number);
  nationalXI.home[i]=replacement;
  const attributes=replacement.attributes||estimatedAttributes(replacement,homeClub);
  Object.assign(players[i],{attributes,matchEnergy:100,pace:attributes.PAC||attributes.SPD||65});
  paintNationalPlayer(i);
  nationalSubs++;
  closeSubPanel();
  window.dispatchEvent(new CustomEvent("of-substitution",{detail:{side:0,slot:i,off:old.number,on:replacement.number}}));
  say("SUBSTITUTION — "+old.name+" OFF · "+replacement.name+" ON");
 };
 fillBench();
 subPanel.append(heading,out,incoming,confirm,cancel);
};
const subReset=resetMatch;resetMatch=function(){usedSubNumbers.clear();subPanel.style.display="none";return subReset();};
const nationalStyle=document.createElement("style");nationalStyle.textContent=".national-name{position:absolute;top:100%;left:50%;transform:translateX(-50%);white-space:nowrap;color:white;font-size:9px;text-shadow:0 1px 3px black;pointer-events:none}";document.head.append(nationalStyle);

 // Prototype club kit graphics; season-specific references still need review.
 const clubKitDetails={
 "Barcelona":{sponsor:"Spotify",brand:"✓",crest:"FCB",home:["#17449b","#a50044","#f4d34b"],away:["#15121d","#59378b","#f4d34b"],stripe:true},
 "Real Madrid":{sponsor:"Emirates FLY BETTER",brand:"///",crest:"RM",home:["#fafafa","#d9d9df","#222"],away:["#17203e","#435477","#fff"]},
 "Bayern Munich":{sponsor:"· T ·",brand:"///",crest:"FCB",home:["#dc052d","#a90022","#fff"],away:["#f4f4f4","#dddddd","#222"]},
 "Paris Saint-Germain":{sponsor:"QATAR AIRWAYS",brand:"✓",crest:"PSG",home:["#004170","#d71920","#fff"],away:["#f4f4f4","#004170","#18283c"],stripe:true},
 "Liverpool":{sponsor:"standard chartered",brand:"///",crest:"LFC",home:["#c8102e","#a90d25","#fff"],away:["#f4f1e7","#222","#222"]},
 "Manchester City":{sponsor:"ETIHAD AIRWAYS",brand:"PUMA",crest:"MC",home:["#6cabdd","#ffffff","#18283c"],away:["#222","#555","#fff"]},
 "Arsenal":{sponsor:"Emirates FLY BETTER",brand:"///",crest:"AFC",home:["#d71920","#fff","#fff"],away:["#18283c","#45698c","#fff"]},
 "Inter":{sponsor:"BETSSON SPORT",brand:"✓",crest:"IM",home:["#00529f","#111","#fff"],away:["#fff","#00529f","#111"],stripe:true},
 "Atlético Madrid":{sponsor:"RIYADH AIR",brand:"✓",crest:"ATM",home:["#d71920","#fff","#17294c"],away:["#17294c","#45698c","#fff"],stripe:true}
 };
 function clubKitGraphic(club,kit){
 const custom=kit==="home"&&window.ofDesigns?.get(club);
 const d=custom?{home:[custom.primary,custom.trim,custom.ink],stripe:custom.stripes,brand:"",sponsor:"",crest:custom.crest}:clubKitDetails[club];if(!d)return null;const [a,b,ink]=d[kit==="away"?"away":"home"];const esc=t=>t.replace(/&/g,"&amp;").replace(/</g,"&lt;");const stripe=d.stripe&&kit!=="away"?[20,44,68].map(x=>'<rect x="'+x+'" width="12" height="100" fill="'+b+'"/>').join(""):"";const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="'+a+'"/>'+stripe+'<path d="M0 0H100V12H0Z M0 0V100H8V0 M92 0V100H100V0" fill="'+b+'"/><path d="M37 0 Q50 25 63 0" fill="none" stroke="'+ink+'" stroke-width="3"/><g fill="'+ink+'" font-family="Arial" text-anchor="middle" font-weight="bold"><text x="28" y="30" font-size="10">'+esc(d.brand)+'</text><path d="M65 19H83V33L74 40L65 33Z" fill="'+ink+'"/><text x="74" y="31" font-size="6" fill="'+a+'">'+d.crest+'</text><text x="50" y="56" font-size="'+(d.sponsor.length>13?7:12)+'">'+esc(d.sponsor)+'</text></g></svg>';return 'url("data:image/svg+xml,'+encodeURIComponent(svg)+'") center/100% 100% no-repeat';}
 const priorClubPattern=kitPattern;kitPattern=function(club,kit,c){return clubKitGraphic(club,kit)||priorClubPattern(club,kit,c);};
 const priorClubPlayer=createPlayer;createPlayer=function(i,team,x,y){const el=priorClubPlayer(i,team,x,y),club=team==="home"?homeClub:awayClub,d=clubKitDetails[club];if(d){const c=d[kits[team]==="away"?"away":"home"];el.querySelectorAll(".legs i").forEach(leg=>leg.style.background="linear-gradient("+c[1]+" 0 48%,"+c[0]+" 48% 88%,#222 88%)");if(i%11===0)el.querySelector(".jersey").style.background="#23a78b";}return el;};

 // Club roster engine: provisional seed data, not verified 2026/27 registrations.
 const clubRosterData={
 Barcelona:"19,FW,Lamine Yamal,94|11,FW,Raphinha,92|8,MF,Pedri,92|6,MF,Gavi,85|21,MF,Frenkie de Jong,88|20,MF,Dani Olmo,87|7,FW,Ferran Torres,85|23,DF,Jules Koundé,88|2,DF,Pau Cubarsí,87|3,DF,Alejandro Balde,86|4,DF,Ronald Araújo,87|24,DF,Eric García,82|13,GK,Joan García,85|25,GK,Wojciech Szczęsny,83|16,MF,Fermín López,85|17,MF,Marc Casadó,82",
 "Real Madrid":"7,FW,Vinícius Júnior,93|5,MF,Jude Bellingham,93|10,FW,Kylian Mbappé,95|8,MF,Federico Valverde,91|14,MF,Aurélien Tchouaméni,87|6,MF,Eduardo Camavinga,86|1,GK,Thibaut Courtois,91|13,GK,Andriy Lunin,83|3,DF,Éder Militão,86|22,DF,Antonio Rüdiger,88|12,DF,Trent Alexander-Arnold,88|20,DF,Fran García,81|11,FW,Rodrygo,88|15,MF,Arda Güler,85",
 "Bayern Munich":"1,GK,Manuel Neuer,87|40,GK,Jonas Urbig,79|9,FW,Harry Kane,93|17,FW,Michael Olise,90|42,MF,Jamal Musiala,92|6,MF,Joshua Kimmich,90|8,MF,Leon Goretzka,84|45,MF,Aleksandar Pavlović,84|2,DF,Dayot Upamecano,87|3,DF,Kim Min-jae,86|19,DF,Alphonso Davies,88|27,DF,Konrad Laimer,85|7,FW,Serge Gnabry,84|14,FW,Luis Díaz,89",
 "Paris Saint-Germain":"10,FW,Ousmane Dembélé,94|7,FW,Khvicha Kvaratskhelia,90|14,FW,Désiré Doué,89|29,FW,Bradley Barcola,87|17,MF,Vitinha,92|87,MF,João Neves,89|8,MF,Fabián Ruiz,87|2,DF,Achraf Hakimi,92|25,DF,Nuno Mendes,91|5,DF,Marquinhos,88|51,DF,Willian Pacho,87|21,DF,Lucas Hernández,84|30,GK,Lucas Chevalier,86|39,GK,Matvey Safonov,81",
 Liverpool:"1,GK,Alisson,90|25,GK,Giorgi Mamardashvili,85|4,DF,Virgil van Dijk,91|5,DF,Ibrahima Konaté,87|12,DF,Conor Bradley,82|6,DF,Milos Kerkez,84|8,MF,Dominik Szoboszlai,88|10,MF,Alexis Mac Allister,89|38,MF,Ryan Gravenberch,88|7,MF,Florian Wirtz,91|11,FW,Mohamed Salah,93|18,FW,Cody Gakpo,87|9,FW,Alexander Isak,90|22,FW,Hugo Ekitike,85",
 "Manchester City":"25,GK,Gianluigi Donnarumma,91|1,GK,James Trafford,82|3,DF,Rúben Dias,89|24,DF,Joško Gvardiol,89|5,DF,John Stones,85|6,DF,Nathan Aké,85|16,MF,Rodri,93|20,MF,Bernardo Silva,88|47,MF,Phil Foden,90|4,MF,Tijjani Reijnders,87|9,FW,Erling Haaland,94|11,FW,Jérémy Doku,86|26,FW,Savinho,85|7,FW,Omar Marmoush,87",
 Arsenal:"1,GK,David Raya,88|2,DF,William Saliba,90|6,DF,Gabriel Magalhães,90|4,DF,Ben White,85|12,DF,Jurrien Timber,87|41,MF,Declan Rice,91|8,MF,Martin Ødegaard,90|36,MF,Martín Zubimendi,87|7,FW,Bukayo Saka,92|11,FW,Gabriel Martinelli,86|14,FW,Viktor Gyökeres,89|29,FW,Kai Havertz,85|19,FW,Leandro Trossard,84|13,GK,Kepa Arrizabalaga,80",
 Inter:"1,GK,Yann Sommer,86|13,GK,Josep Martínez,80|95,DF,Alessandro Bastoni,90|6,DF,Stefan de Vrij,84|28,DF,Benjamin Pavard,86|32,DF,Federico Dimarco,88|23,MF,Nicolò Barella,90|20,MF,Hakan Çalhanoğlu,88|22,MF,Henrikh Mkhitaryan,84|16,MF,Davide Frattesi,84|10,FW,Lautaro Martínez,91|9,FW,Marcus Thuram,89|14,FW,Ange-Yoan Bonny,81|30,DF,Carlos Augusto,84",
 "Atlético Madrid":"13,GK,Jan Oblak,90|1,GK,Juan Musso,81|2,DF,José María Giménez,85|24,DF,Robin Le Normand,86|15,DF,Clément Lenglet,82|21,DF,Javi Galán,80|6,MF,Koke,85|8,MF,Pablo Barrios,86|14,MF,Marcos Llorente,87|5,MF,Rodrigo De Paul,86|7,FW,Antoine Griezmann,89|19,FW,Julián Álvarez,91|9,FW,Alexander Sørloth,85|20,FW,Giuliano Simeone,84"
 };
 const priorSquadLookup=nationalSquad;
 nationalSquad=function(club){const key=club==="Atletico Madrid"?"Atlético Madrid":club==="Inter Milan"?"Inter":club==="PSG"?"Paris Saint-Germain":club;return clubRosterData[key]?clubRosterData[key].split("|").map(row=>{const [number,position,name,rating]=row.split(",");return {number:+number,position,name,rating:+rating};}):priorSquadLookup(club);};
 const priorLineupRender=renderLineup;renderLineup=function(){priorLineupRender();const xi=chooseNationalXI(homeClub);if(xi.length!==11)return;lineupGrid.querySelectorAll(".card").forEach((card,i)=>{const p=xi[i];if(!p)return;card.querySelector("h3").textContent=p.name;card.querySelector("b").textContent=p.rating;card.querySelector("p").textContent="#"+p.number+" · "+p.position;});};

 function clubOverall(club,xi=chooseNationalXI(club)){const avg=arr=>arr.length?Math.round(arr.reduce((n,p)=>n+p.rating,0)/arr.length):0;return {overall:avg(xi),attack:avg(xi.filter(p=>p.position==="FW")),midfield:avg(xi.filter(p=>p.position==="MF")),defense:avg(xi.filter(p=>p.position==="DF"||p.position==="GK"))};}
 function ratingColor(n){return n>=90?"#e43b45":n>=80?"#eac53d":n>=70?"#9859cf":n>=60?"#bfc5ce":"#b47c4d";}
 function refreshClubRatings(){let panel=document.getElementById("club-overall-ratings");if(!panel){panel=document.createElement("div");panel.id="club-overall-ratings";lineupGrid.before(panel);}panel.replaceChildren();for(const club of [homeClub,awayClub]){const v=clubOverall(club);if(!v.overall)continue;const row=document.createElement("div");row.style.cssText="display:flex;align-items:center;gap:12px;padding:8px";const badge=document.createElement("strong");badge.style.cssText="display:grid;place-items:center;width:48px;height:52px;color:#111;clip-path:polygon(0 0,100% 0,100% 65%,50% 100%,0 65%);background:"+ratingColor(v.overall);badge.textContent=v.overall;const label=document.createElement("span");label.textContent=club+" · ATT "+v.attack+" · MID "+v.midfield+" · DEF "+v.defense;row.append(badge,label);panel.append(row);}}
 const rosterRatingRender=renderLineup;renderLineup=function(){rosterRatingRender();refreshClubRatings();};
 refreshClubRatings();

 // Independent away kit palettes and textile patterns, based on 2026/27 references.
 const awayKitStyles={
 Barcelona:["#14121b","#683b91","#e8d269","fade"],
 Liverpool:["#fafafa","#d84355","#bb354a","grey"],
 Arsenal:["#f1d53d","#202735","#202735","zigzag"],
 "Manchester City":["#151515","#f6d637","#f6d637","bee"],
 "Real Madrid":["#17392d","#e9e5d8","#e9e5d8","tonal"],
 "Bayern Munich":["#ffffff","#b51b32","#182b45","polo"],
 Inter:["#fafafa","#1959a2","#1959a2","pinstripe"]
 };
 for(const [club,style] of Object.entries(awayKitStyles))clubKitDetails[club].away=style.slice(0,3);
 const priorAwayPalette=palette;palette=function(club,kit){return kit==="away"&&awayKitStyles[club]?awayKitStyles[club].slice(0,2):priorAwayPalette(club,kit);};
 const baseAwayGraphic=clubKitGraphic;clubKitGraphic=function(club,kit){const d=awayKitStyles[club];const base=baseAwayGraphic(club,kit);if(kit!=="away"||!d||!base)return base;const [a,b,ink,style]=d;let svg=decodeURIComponent(base.split('data:image/svg+xml,')[1].split('"')[0]);let pattern="";if(style==="fade")pattern='<defs><linearGradient id="fade" x2="0" y2="1"><stop stop-color="'+a+'"/><stop offset="1" stop-color="'+b+'"/></linearGradient></defs><rect width="100" height="100" fill="url(#fade)"/>';if(style==="pinstripe")for(let x=12;x<95;x+=8)pattern+='<path d="M'+x+' 0V100" stroke="'+b+'" stroke-width="0.8"/>';if(style==="zigzag")for(let y=5;y<100;y+=18)pattern+='<path d="M0 '+y+'l12 8 12 -8 12 8 12 -8 12 8 12 -8 12 8 12 -8" fill="none" stroke="'+b+'" stroke-width="4" opacity=".55"/>';if(style==="grey")pattern='<path d="M0 70L100 90M0 80L100 100" stroke="#c4c6ca" stroke-width="4" opacity=".65"/>';if(style==="bee")for(let y=12;y<100;y+=16)for(let x=10;x<100;x+=18)pattern+='<ellipse cx="'+x+'" cy="'+y+'" rx="3" ry="5" fill="'+b+'" opacity=".3"/>';if(style==="tonal")for(let x=0;x<100;x+=12)pattern+='<path d="M'+x+' 0l20 50 -20 50" fill="none" stroke="#285042" stroke-width="2"/>';if(style==="polo")pattern='<path d="M32 0L42 16 50 8 58 16 68 0" fill="#182b45" stroke="'+b+'" stroke-width="2"/>';svg=svg.replace(/(<rect width="100" height="100"[^>]*\/>)/,'$1'+pattern);return 'url("data:image/svg+xml,'+encodeURIComponent(svg)+'") center/100% 100% no-repeat';};
 updateKitVisual("home");updateKitVisual("away");

 // Active goalkeepers track the ball and narrow shooting angles.
 const keeperTrackingSupport=supportAI;
 supportAI=function(dt){keeperTrackingSupport(dt);if(training||restartMode||paused)return;for(const i of [0,11]){const p=players[i];if(!p||(i===0&&possession==="home"&&activePlayer===0)||(i===11&&possession==="away"&&awayCarrier===11))continue;const home=i===0,dist=home?ballPos.x:100-ballPos.x;const threat=possession===(home?"away":"home");const advance=threat?Math.max(0,Math.min(7,(32-dist)*.3)):0;const x=home?4+advance:96-advance;const y=Math.max(39,Math.min(61,50+(ballPos.y-50)*.55+Math.sin(performance.now()/700+i)*1.2));chase(i,x,y,dt*1.5);}};

 const closeRangeStrike=strikeDirectional;strikeDirectional=function(power,curve){const result=closeRangeStrike(power,curve);if(flight&&flight.side==="home"&&flight.kind!=="pass"&&ballPos.x>72){flight.targetY=Math.max(40,Math.min(60,flight.targetY));flight.height=Math.min(1.8,flight.height||0);flight.duration=Math.min(flight.duration,.45);}return result;};

 // Movement input must never drag an in-flight shot back to the shooter.
 const flightSafeMove=movePlayer;movePlayer=function(dx,dy){if(!flight)return flightSafeMove(dx,dy);const saved={x:ballPos.x,y:ballPos.y};try{return flightSafeMove(dx,dy);}finally{if(ballPos.x!==saved.x||ballPos.y!==saved.y)moveBall(saved.x,saved.y);}};

 const closeControlMove=movePlayer;movePlayer=function(dx,dy){const p=players[activePlayer],carry=p&&possession==="home"&&!flight&&!restartMode&&!kickoffSide&&distanceToBall(p)<6;const result=closeControlMove(dx,dy);if(carry&&!paused&&!kickoffSide&&!restartMode&&!flight&&possession==="home"){const d=Math.hypot(dx,dy);if(d<.001)return result;const stride=heldSprint&&stamina>15?1.05+1.25*Math.pow((performance.now()%430)/430,0.7):.55;moveBall(p.x+stride*dx/d,p.y+stride*dy/d);}return result;};

 // Keep opposing outfield players clear of a stationary set-piece ball.
 const clearSetPieceFrame=restartFrame;restartFrame=function(now,dt){clearSetPieceFrame(now,dt);if(!restartMode||restartMode==="keeper")return;const home=possession==="home";const start=home?12:1,end=home?22:11;for(let i=start;i<end;i++){const p=players[i],dx=p.x-ballPos.x,dy=p.y-ballPos.y;const d=Math.hypot(dx*1.05,dy*.68);if(d<9.15){const a=d>.01?Math.atan2(dy*.68,dx*1.05):(home?Math.PI:0);const x=Math.max(3,Math.min(97,ballPos.x+Math.cos(a)*9.3/1.05)),y=Math.max(4,Math.min(96,ballPos.y+Math.sin(a)*9.3/.68));place(i,x,y);}}};

 // A CPU keeper carrying the ball steps forward and finds a nearby outlet.
 const mobileKeeperRestart=restartFrame;restartFrame=function(now,dt){if(restartMode==="keeper"&&possession==="away"&&awayCarrier===11){const p=players[11];chase(11,88,Math.max(40,Math.min(60,p.y)),dt*.8);moveBall(p.x-.55,p.y);if(now>restartTime){const options=players.slice(12,22).map((q,j)=>({q,i:j+12,d:Math.hypot(q.x-p.x,q.y-p.y),space:Math.min(...players.slice(0,11).map(o=>Math.hypot(o.x-q.x,o.y-q.y)))})).sort((a,b)=>(b.space-b.d*.25)-(a.space-a.d*.25));const target=options[0];restartMode=null;flight={kind:"pass",side:"away",from:11,to:target.i,x:ballPos.x,y:ballPos.y,tx:target.q.x,ty:target.q.y,elapsed:0,duration:Math.max(.5,target.d/28),arc:1};say("Keeper distributes to a teammate.");}return;}mobileKeeperRestart(now,dt);};

const finalScoreOverlay=document.createElement("div");finalScoreOverlay.hidden=true;finalScoreOverlay.style.cssText="position:fixed;inset:0;z-index:100000;background:rgba(5,12,25,.88);align-items:center;justify-content:center;color:white;text-align:center;padding:20px";const finalScoreCard=document.createElement("div");finalScoreCard.style.cssText="background:#101e32;border:1px solid #52647b;border-radius:20px;padding:32px;width:min(520px,90vw)";finalScoreOverlay.append(finalScoreCard);finalScoreOverlay.id="ofFinalReport";
finalScoreCard.style.maxHeight="90dvh";
finalScoreCard.style.overflowY="auto";
document.getElementById("match").append(finalScoreOverlay);
let finalDismissed=false;const finalScoreTick=tick;tick=function(){finalScoreTick();if(finalDismissed||seconds<matchDuration||!finalScoreOverlay.hidden||training)return;finalScoreCard.replaceChildren();for(const [tag,value,size] of [["div","OSN · O-FOOTBALL SPORTS NETWORK","18px"],["h2","GAME OVER · FULL TIME","28px"],["p",homeClub+"  vs  "+awayClub,"20px"],["div",score[0]+" – "+score[1],"64px"],["p",score[0]>score[1]?"YOU WIN":score[0]<score[1]?"DEFEAT":"DRAW","24px"]]){const e=document.createElement(tag);e.textContent=value;e.style.cssText="font-weight:800;font-size:"+size+";margin:12px 0";finalScoreCard.append(e);}ofRenderMatchReport(finalScoreCard);ofAddHighlights(finalScoreCard);const close=document.createElement("button");close.textContent="Continue to match summary";close.onclick=()=>{finalDismissed=true;finalScoreOverlay.hidden=true;finalScoreOverlay.style.display="none";};finalScoreCard.append(close);finalScoreOverlay.hidden=false;finalScoreOverlay.style.display="flex";};
const finalScoreReset=resetMatch;resetMatch=function(){finalDismissed=false;finalScoreOverlay.hidden=true;finalScoreOverlay.style.display="none";return finalScoreReset();};

/* Batch Two: set-piece spacing and goalkeeper distribution controls. */
const batchTwoRestart=restartFrame;
restartFrame=function(now,dt){
 if(restartMode==="keeper"&&possession==="home"){const p=players[0];if(p){moveBall(p.x+.55,p.y);}}
 batchTwoRestart(now,dt);
};
const batchTwoSupport=supportAI;
supportAI=function(dt){batchTwoSupport(dt);if(training||paused||restartMode||flight||possession!=="away"||ballPos.x>27)return;const defenders=players.slice(1,11).map((p,j)=>({i:j+1,d:distanceToBall(p)})).filter(o=>o.i!==activePlayer).sort((a,b)=>a.d-b.d).slice(0,2);defenders.forEach((o,j)=>chase(o.i,Math.max(5,ballPos.x-2),Math.max(5,Math.min(95,ballPos.y+(j?4:-4))),dt*.65));};

/* Batch Two: historical/provisional club squad snapshots, game-estimated ratings. */
const batchClubData={Barcelona:"GK Joan García:85|DF Koundé:87|DF Araújo:86|DF Cubarsí:85|DF Balde:84|MF Pedri:91|MF De Jong:87|MF Dani Olmo:86|FW Lamine Yamal:92|FW Ferran Torres:84|FW Raphinha:90|GK Szczęsny:82|DF Christensen:82|MF Gavi:85|MF Fermín López:84|MF Marc Casadó:81|FW Lewandowski:87",Arsenal:"GK Raya:87|DF Timber:84|DF Saliba:89|DF Gabriel:88|DF Calafiori:83|MF Rice:89|MF Ødegaard:89|MF Zubimendi:86|FW Saka:90|FW Gyökeres:86|FW Martinelli:84|GK Kepa:80|DF White:84|MF Merino:84|FW Trossard:83|FW Havertz:84", "Bayern Munich":"GK Neuer:86|DF Laimer:84|DF Upamecano:86|DF Tah:86|DF Davies:87|MF Kimmich:90|MF Goretzka:84|MF Musiala:90|FW Olise:89|FW Kane:92|FW Luis Díaz:87|GK Urbig:78|DF Kim Min-jae:85|MF Pavlović:83|FW Gnabry:83", "Real Madrid":"GK Courtois:91|DF Alexander-Arnold:87|DF Militão:86|DF Huijsen:84|DF Carreras:83|MF Valverde:90|MF Tchouaméni:86|MF Bellingham:92|FW Rodrygo:87|FW Mbappé:94|FW Vinícius Jr.:92|GK Lunin:82|DF Rüdiger:87|MF Camavinga:86|FW Güler:85", "Atlético Madrid":"GK Oblak:89|DF Molina:82|DF Giménez:85|DF Le Normand:84|DF Ruggeri:80|MF Koke:83|MF Barrios:84|MF Gallagher:83|FW Giuliano Simeone:83|FW Julián Álvarez:89|FW Griezmann:87|GK Musso:79|DF Hancko:84|MF Llorente:85|FW Sørloth:84", Liverpool:"GK Alisson:90|DF Frimpong:85|DF Konaté:86|DF Van Dijk:91|DF Kerkez:83|MF Gravenberch:86|MF Mac Allister:88|MF Wirtz:90|FW Salah:92|FW Isak:89|FW Gakpo:86|GK Mamardashvili:85|DF Gomez:81|MF Szoboszlai:86|FW Ekitiké:84", "Manchester City":"GK Donnarumma:90|DF Nunes:82|DF Dias:89|DF Gvardiol:87|DF Aït-Nouri:83|MF Rodri:92|MF Reijnders:86|MF Foden:89|FW Doku:85|FW Haaland:94|FW Marmoush:86|GK Trafford:80|DF Stones:85|MF Bernardo Silva:87|FW Savinho:84", "Manchester United":"GK Lammens:80|DF Dalot:82|DF De Ligt:85|DF Yoro:83|DF Shaw:82|MF Bruno Fernandes:89|MF Mainoo:83|MF Ugarte:82|FW Mbeumo:86|FW Šeško:84|FW Cunha:86|GK Bayındır:77|DF Maguire:82|MF Casemiro:83|FW Amad:84",Inter:"GK Sommer:86|DF Dumfries:85|DF Bastoni:89|DF Acerbi:83|DF Dimarco:87|MF Barella:89|MF Çalhanoğlu:87|MF Mkhitaryan:83|FW Thuram:87|FW Lautaro Martínez:90|FW Bonny:79|GK Josep Martínez:79|DF De Vrij:83|MF Frattesi:83|FW Pio Esposito:79"};
for(const [club,raw] of Object.entries(batchClubData)){const rows=raw.split("|");ofRosterRaw[club]=rows.map(v=>v.split(":")[0]).join("|");nationalRatings[club]=rows.map(v=>Number(v.split(":")[1]));}
const batchRosterLineup=renderLineup;renderLineup=function(){batchRosterLineup();const squad=nationalSquad(homeClub);if(!squad.length)return;const xi=chooseNationalXI(homeClub);const cards=Array.from(lineupGrid.children).filter(c=>c.querySelector("button strong"));cards.slice(0,11).forEach((c,i)=>{const p=xi[i];if(!p)return;const b=Array.from(c.querySelectorAll("button")).find(b=>b.querySelector("strong"));b.querySelector("small").textContent=p.name;b.querySelector("strong").textContent=p.number;const note=document.createElement("p");note.textContent=p.position+" · OVR "+p.rating;c.append(note);});const panel=document.createElement("div");panel.className="card";panel.textContent="Squad ratings (game estimates; roster snapshot, not live verified): "+squad.map(p=>p.name+" "+p.rating).join(" · ");lineupGrid.append(panel);};
lessons.push(["Penalty technique","Aim away from the keeper, vary power and avoid aiming outside the posts."],["Goalkeeper distribution","Look for an unmarked teammate before releasing the ball."],["Finishing drill","Practice five shots from different angles and compare your accuracy."]);renderLesson();

/* Verified club roster snapshots: 2026/27 official club squad pages, checked 2026-11-27. Ratings remain estimates. */
const officialClubRows={"Barcelona":"1 GK Joan García|2 DF João Cancelo|3 DF Alejandro Balde|4 MF Brian Fariñas|5 DF Pau Cubarsí|6 MF Gavi|7 MF Fermín López|8 MF Pedri|9 FW Gabriel Jesus|10 FW Lamine Yamal|11 FW Raphinha|12 DF Xavi Espart|13 GK Szczęsny|14 FW Karim Adeyemi|15 DF Andreas Christensen|16 MF Rodri|17 FW Anthony Gordon|18 DF Gerard Martín|19 FW Roony Bardghji|20 MF Dani Olmo|21 MF Frenkie de Jong|22 MF Marc Bernal|23 DF Jules Koundé|24 DF Eric García|25 GK Dominik Livaković|27 FW Jesse Bisiwu|29 FW Hamza Abdelkarim","Paris Saint-Germain":"2 DF Achraf Hakimi|4 DF Lucas Beraldo|5 DF Marquinhos|6 DF Illia Zabarnyi|7 FW Khvicha Kvaratskhelia|8 MF Fabián Ruiz|9 FW Ferran Torres|10 FW Ousmane Dembélé|11 MF Maghnes Akliouche|12 DF Lucas Digne|14 FW Désiré Doué|16 GK Alessandro Longoni|17 MF Vitinha|21 DF Lucas Hernández|22 FW Mika Godts|24 MF Senny Mayulu|25 DF Nuno Mendes|27 MF Dro Fernández|30 GK Lucas Chevalier|33 MF Warren Zaïre-Emery|39 GK Matvey Safonov|47 FW Quentin Ndjantou|51 DF Willian Pacho|87 MF João Neves"};
const originalRoster=ofRoster;ofRoster=function(team){return officialClubRows[team]?officialClubRows[team].split("|").map(v=>{const [number,position,...name]=v.split(" ");return {number:Number(number),position,name:name.join(" ")};}):originalRoster(team);};
for(const club of Object.keys(officialClubRows))nationalRatings[club]=ofRoster(club).map(p=>p.position==="GK"?82:83);
let myClubPrefs={};try{myClubPrefs=JSON.parse(localStorage.getItem("ofMyClub")||"{}")||{};}catch(e){};
function saveMyClub(){try{if(!window.ofGuest)localStorage.setItem("ofMyClub",JSON.stringify(myClubPrefs));}catch(e){}}
const myClubLineup=renderLineup;renderLineup=function(){myClubLineup();const panel=document.createElement("div");panel.className="card";const title=document.createElement("h3");title.textContent="My Club · "+homeClub;panel.append(title);const keep=document.createElement("button");keep.textContent="Save as my club";keep.onclick=()=>{myClubPrefs.club=homeClub;myClubPrefs.league=league;saveMyClub();keep.textContent="Club saved";};panel.append(keep);const pool=nationalSquad(homeClub);const xi=chooseNationalXI(homeClub);const picks=[];xi.forEach((p,i)=>{const sel=document.createElement("select");pool.filter(q=>q.position===p.position).forEach(q=>sel.add(new Option(q.number+" "+q.name,q.number)));sel.value=String(p.number);picks.push(sel);panel.append(sel);});const bench=document.createElement("div");bench.textContent="Eligible substitutes";const checks=pool.map(p=>{const l=document.createElement("label"),c=document.createElement("input");c.type="checkbox";c.checked=(myClubPrefs.bench?.[homeClub]||pool.map(q=>q.number)).includes(p.number);l.append(c,document.createTextNode(p.name+" "));bench.append(l);return [p,c];});panel.append(bench);const dur=document.createElement("select");[3,5,10,15,20].forEach(n=>dur.add(new Option(n+" minutes",n*60)));dur.value=String(myClubPrefs.duration||matchDuration);panel.append(dur);const apply=document.createElement("button");apply.textContent="Save lineup, bench & duration";apply.onclick=()=>{const nums=picks.map(p=>Number(p.value));if(new Set(nums).size!==nums.length){say("Choose different players for every position.");return;}myClubPrefs.xi={...myClubPrefs.xi,[homeClub]:nums};myClubPrefs.bench={...myClubPrefs.bench,[homeClub]:checks.filter(([p,c])=>c.checked&&!nums.includes(p.number)).map(([p])=>p.number)};myClubPrefs.duration=Number(dur.value);matchDuration=myClubPrefs.duration;saveMyClub();apply.textContent="Saved";};panel.append(apply);lineupGrid.prepend(panel);};
const defaultXI=chooseNationalXI;chooseNationalXI=function(club){const pool=nationalSquad(club),saved=myClubPrefs.xi?.[club],result=saved?.map(n=>pool.find(p=>p.number===n));return result?.length===11&&result.every(Boolean)?result:defaultXI(club);};

if(Object.values(LEAGUES).flat().includes(myClubPrefs.club)){homeClub=myClubPrefs.club;league=Object.keys(LEAGUES).find(l=>LEAGUES[l].includes(homeClub));awayClub=LEAGUES[league].find(c=>c!==homeClub);}
if([...formation.options].some(o=>o.value===myClubPrefs.formation))formation.value=myClubPrefs.formation;
if([180,300,600,900,1200].includes(myClubPrefs.duration))matchDuration=myClubPrefs.duration;
const keeperSmartChase=chase;chase=function(i,x,y,dt){if((i===0||i===11)&&flight?.kind!=="shot"&&flight?.to!==i&&possession!=="loose"&&!training&&!paused&&!restartMode&&!kickoffSide&&players[i]&&!(i===activePlayer&&possession==="home")&&!(i===awayCarrier&&possession==="away")){const home=i===0,dist=home?ballPos.x:100-ballPos.x,threat=possession===(home?"away":"home");const advance=threat?Math.max(0,Math.min(9,(28-dist)*.45)):0;x=home?4+advance:96-advance;y=Math.max(35,Math.min(65,50+(ballPos.y-50)*.65));if(flight&&flight.kind!=="pass"&&flight.side===(home?"away":"home")){y=flight.targetY??y;dt*=1.8;}dt*=1.3;}return keeperSmartChase(i,x,y,dt);};

/* 2026/27 league and DFB squad snapshots, 27 November 2026. */
Object.assign(officialClubRows,{"Arsenal":"1 GK David Raya|2 DF Saliba|3 DF Mosquera|4 DF White|5 DF Hincapié|6 DF Gabriel|7 FW Saka|8 MF Ødegaard|10 MF Eze|12 DF Timber|13 GK Kepa|14 FW Gyökeres|15 DF Konsa|17 FW Tzolis|20 FW Madueke|22 MF Nwaneri|23 MF Merino|29 FW Havertz|30 GK Meslier|33 DF Calafiori|36 MF Zubimendi|39 MF Bruno Guimarães|41 MF Rice|49 DF Lewis-Skelly|56 FW Dowman","Bayern Munich":"1 GK Neuer|26 GK Ulreich|40 GK Urbig|2 DF Upamecano|3 DF Kim Min-jae|4 DF Tah|11 DF Nathaniel Brown|19 DF Davies|21 DF Ito|23 DF Boey|27 DF Laimer|44 DF Stanisic|6 MF Kimmich|8 MF Bischof|10 MF Musiala|34 MF Saibari|39 MF Ndiaye|42 MF Karl|45 MF Pavlovic|7 FW Gnabry|9 FW Kane|14 FW Luis Díaz|17 FW Olise","Real Madrid":"1 GK Courtois|13 GK Lunin|2 DF Asencio|3 DF Militão|4 DF Huijsen|12 DF Alexander-Arnold|16 DF Konaté|17 DF Cucurella|18 DF Carreras|22 DF Rüdiger|23 DF Mendy|24 DF Dumfries|5 MF Bellingham|6 MF Camavinga|8 MF Valverde|14 MF Tchouaméni|15 MF Güler|20 MF Bernardo Silva|27 MF Thiago Pitarch|7 FW Vinícius Jr.|9 FW Endrick|10 FW Mbappé|11 FW Rodrygo|19 FW Carlos Espí|21 FW Brahim Díaz|25 FW Diomande","Liverpool":"1 GK Alisson|2 DF Gomez|3 MF Endo|4 DF Van Dijk|5 DF Jacquet|6 DF Kerkez|7 MF Wirtz|8 MF Szoboszlai|9 FW Isak|10 MF Mac Allister|12 DF Bradley|14 FW Chiesa|15 DF Leoni|18 FW Gakpo|21 DF Tsimikas|22 FW Ekitiké|23 FW Víctor Muñoz|25 GK Mamardashvili|28 GK Woodman|29 FW Barcola|30 DF Frimpong|33 DF Araújo|38 MF Gravenberch|42 MF Nyoni|44 DF Chambers|52 DF Mabaya|53 MF McConnell|56 GK Jaros|67 FW Koumas|73 FW Ngumoha|76 FW Danns|95 GK Davies","Manchester City":"1 GK Donnarumma|3 DF Dias|5 MF Anderson|6 DF Guéhi|7 FW Ndiaye|8 MF Kovacic|9 FW Haaland|10 MF Cherki|11 FW Doku|13 GK Bettinelli|17 MF Enzo Fernández|21 DF Aït-Nouri|22 DF Vitor Reis|24 DF Gvardiol|27 DF Nunes|28 GK Rulli|30 MF Echeverri|32 MF Bouaddi|33 MF O'Reilly|37 MF Allan|42 FW Semenyo|45 DF Khusanov|47 MF Foden|56 FW McAidoo|61 DF Braithwaite|82 DF Rico Lewis","Manchester United":"1 GK Lammens|2 DF Dalot|3 DF Mazraoui|4 DF De Ligt|5 DF Maguire|6 DF Lisandro Martínez|7 MF Mount|8 MF Bruno Fernandes|9 FW Rashford|10 FW Cunha|11 FW Zirkzee|12 GK Darlow|13 DF Dorgu|15 DF Yoro|16 FW Amad|17 MF Andrey Santos|18 MF Tielemans|19 FW Mbeumo|20 MF Baleba|22 GK Heaton|23 DF Shaw|25 MF Ugarte|26 DF Heaven|30 FW Sesko|31 FW Lacey|37 MF Mainoo|38 MF Jack Fletcher|39 MF Tyler Fletcher|41 DF Amass|45 GK Mee"});
for(const club of ["Arsenal","Bayern Munich","Real Madrid","Liverpool","Manchester City","Manchester United"]){const old=new Map(originalRoster(club).map((p,i)=>[p.name.toLowerCase(),nationalRatings[club]?.[i]]));nationalRatings[club]=ofRoster(club).map(p=>old.get(p.name.toLowerCase())||80);}

Object.assign(officialClubRows,{"Atlético Madrid":"1 GK Musso|13 GK Oblak|25 GK Esquivel|17 DF Hancko|18 DF Marc Pubill|21 DF Cristian Romero|22 DF Grimaldo|24 DF Le Normand|30 DF Dani Martínez|3 MF Obed Vargas|4 MF Mendoza|5 MF Johnny Cardoso|6 MF Koke|7 MF Kang-in Lee|8 MF Barrios|10 MF Álex Baena|14 MF Llorente|16 FW Arnau Ortiz|20 FW Giuliano Simeone|23 MF Hjulmand|9 FW Sørloth|11 FW Lookman|15 FW Jonathan David|19 FW Julián Álvarez","Inter":"1 GK Josep Martínez|12 GK Di Gennaro|49 GK Provedel|6 DF Stones|25 DF Akanji|28 DF Pavard|30 DF Carlos Augusto|31 DF Bisseck|32 DF Dimarco|95 DF Bastoni|99 DF Spence|5 MF Stanković|7 MF Zieliński|8 MF Sučić|11 MF Luis Henrique|17 MF Diouf|20 MF Çalhanoğlu|21 MF Curtis Jones|22 MF Mkhitaryan|23 MF Barella|9 FW Thuram|10 FW Lautaro Martínez|14 FW Bonny|94 FW Pio Esposito"});
for(const club of ["Atlético Madrid","Inter"]){const old=new Map(originalRoster(club).map((p,i)=>[p.name.toLowerCase(),nationalRatings[club]?.[i]]));nationalRatings[club]=ofRoster(club).map(p=>old.get(p.name.toLowerCase())||80);}

/* November international window: Brazil 25 active call-ups; Spain confirmed subset. Unverified shirt numbers are game assignments. */
Object.assign(officialClubRows,{"Brazil":"1 GK Bento|2 GK Lucas Perri|3 GK Pedro Morisco|4 DF Arthur Dias|5 DF Carlos Augusto|6 DF Douglas Santos|7 DF Gabriel Magalhães|8 DF Jair Cunha|9 DF Jonathan Jesus|10 DF Vanderson|11 DF Vitor Reis|12 DF Wesley|13 MF André Luiz|14 MF Andrey Santos|15 MF Bruno Guimarães|16 MF Gabriel Bontempo|17 MF João Gomes|18 MF Marlon Gomes|19 FW Alisson Santana|20 FW Allan|21 FW Endrick|22 FW Estêvão|23 FW Raphinha|24 FW Rayan|25 FW Vinicius Junior","Spain":"1 GK David Raya|2 DF Marc Pubill|3 DF Dean Huijsen|4 GK Álvaro Vallés|5 DF Pau Cubarsí|6 MF Mikel Merino|7 FW Ferran Torres|8 MF Fabián Ruiz|9 FW Nico Williams|10 FW Lamine Yamal|11 MF Fermín López|12 GK Joan García|14 DF Aymeric Laporte|15 MF Álex Baena|18 MF Martín Zubimendi|20 MF Pedri|21 FW Mikel Oyarzabal|22 DF Marc Cucurella|23 GK Unai Simón"});
for(const club of ['Brazil','Spain']){nationalRatings[club]=ofRoster(club).map(p=>({ 'Lamine Yamal':94,'Pedri':92,'Vinicius Junior':92,'Raphinha':90,'Bruno Guimarães':88,'Unai Simón':86,'Gabriel Magalhães':88}[p.name]||81));}

// Day 5: defensive pressure and keeper positioning without stacking every defender on the ball.
const day5Support=supportAI;supportAI=function(dt){day5Support(dt);if(training||paused||restartMode||kickoffSide||flight||!['home','away'].includes(possession))return;const defending=possession==='home'?'away':'home';const candidates=players.map((p,i)=>({p,i,d:distanceToBall(p)})).filter(o=>o.p.team===defending&&o.i%11!==0&&o.i!==activePlayer).sort((a,b)=>a.d-b.d);const dir=defending==='home'?-1:1;candidates.slice(0,2).forEach((o,j)=>{chase(o.i,Math.max(3,Math.min(97,ballPos.x+dir*(j?5:1))),Math.max(4,Math.min(96,ballPos.y+(j?(o.p.y<ballPos.y?-7:7):0))),dt*(j?.55:.85));});};

// Day 4 navigation and touchline restarts.
const day4NavHistory=[];const day4Show=show;let day4Back=false;show=function(id){const current=document.querySelector('.screen.active')?.id;if(current&&current!==id&&!day4Back)day4NavHistory.push(current);day4Show(id);};
function day4GoBack(){const previous=day4NavHistory.pop();if(!previous)return;day4Back=true;try{show(previous);}finally{day4Back=false;}}
for(const id of ['leagues','clubs','kits','lineup','match']){const screen=document.getElementById(id);if(!screen)continue;const bar=document.createElement('div');bar.style.cssText='display:flex;gap:8px;flex-wrap:wrap;margin:8px 0';const back=document.createElement('button');back.textContent='← Back';back.onclick=()=>{if(id==='match'&&!confirm('Leave this match?'))return;day4GoBack();};bar.append(back);if(id==='match'){const retry=document.createElement('button');retry.textContent='↻ Retry match';retry.onclick=()=>{if(confirm('Restart this match from 0–0?')){heldMovement.clear();resetMatch();}};bar.append(retry);}screen.prepend(bar);}
const day4Throw=startThrow;startThrow=function(side,x,y){day4Throw(side,x,y);const i=side==='home'?8:19;players[i].y=y<50?-1.2:101.2;paintPlayer(i);};
const day4Distribute=distributeRestart;distributeRestart=function(){if(restartMode==='throw'){const i=possession==='home'?activePlayer:awayCarrier;const p=players[i];if(p){p.y=p.y<50?3:97;paintPlayer(i);}}return day4Distribute();};

// Dedicated goalkeeper simulation, independent of outfield support and auto-selection.

// Large match announcements and goal-line handling.
const bigCarrier=document.createElement('div'),bigBanner=document.createElement('div');bigCarrier.style.cssText='font:900 clamp(32px,6vw,64px) sans-serif;text-align:center;padding:10px;color:white;background:#101b30';bigBanner.style.cssText='display:none;position:fixed;top:15%;left:50%;transform:translateX(-50%);width:min(82vw,420px);box-sizing:border-box;padding:18px 22px;background:linear-gradient(135deg,#101b30f5,#243d60f5);border-left:5px solid #e9d17b;border-radius:10px;color:white;text-align:left;font:600 15px system-ui;z-index:9999;pointer-events:none;box-shadow:0 8px 28px #0006';document.getElementById('match').prepend(bigCarrier,bigBanner);let bigTimer=0,goalEpoch=0;
function bigIdentity(i){const p=players[i],e=typeof nationalXI!=='undefined'?nationalXI[i<11?'home':'away']?.[i%11]:null;return {name:e?.name||p?.name||'Player '+(i%11+1),number:e?.number||p?.number||i%11+1,position:e?.position||e?.pos||['GK','RB','CB','CB','LB','CM','CM','CM','RW','ST','LW'][i%11]};}
let goalCelebration=null;
function bigGoal(side,i,own){if(!training)window.dispatchEvent(new CustomEvent("scoring-club",{detail:side==="home"?homeClub:awayClub}));if(!training)window.dispatchEvent(new CustomEvent("match-call",{detail:4}));if(!training)ofRecordMatchEvent("goal",side,i,own);goalCelebration={side,i,own,at:performance.now(),style:Math.floor(Math.random()*3)};const club=side==='home'?homeClub:awayClub,valid=Number.isInteger(i)&&i>=0&&i<22,e=valid?bigIdentity(i):{name:club,number:'',position:''},n=valid?awardRows[i]?.goals||0:0;const label=own?'OWN GOAL':n===3?'HAT-TRICK!':n>=4?n+' GOALS!':'GOAL!';bigBanner.replaceChildren();const add=(value,style)=>{const el=document.createElement('div');el.textContent=value;el.style.cssText=style;bigBanner.append(el)};add(label,'font:800 15px system-ui;letter-spacing:2px;color:#f4d77e;margin-bottom:7px');add((valid?'#'+e.number+'  ':'')+e.name,'font:800 clamp(22px,4vw,34px) system-ui;line-height:1.15;overflow-wrap:anywhere');add([e.position,club].filter(Boolean).join(' · '),'font:600 15px system-ui;color:#d7e5f8;margin-top:6px');if(valid&&!own)add(n+' '+(n===1?'goal':'goals')+' this match','font:500 13px system-ui;color:#c2d1e5;margin-top:9px');add(score.join(' – '),'font:800 24px system-ui;margin-top:8px');bigBanner.style.display='block';clearTimeout(bigTimer);bigTimer=setTimeout(()=>bigBanner.style.display='none',3800);say(label+' '+e.name);}
function finishLineGoal(side,i,reviewed=false){
 if(paused||restartMode||kickoffSide||goalCelebration)return;
 if(!reviewed&&!training){
  reviewMatchIncident('GOAL CHECK',()=>{
   finishLineGoal(side,i,true);
   return 'GOAL CONFIRMED';
  });
  return;
 }
 const own=Number.isInteger(i)&&i>=0&&(i<11)!==(side==='home');
 flight=null;
 score[side==='home'?0:1]++;
 if(!own&&awardRows[i]){
  awardRows[i].goals++;
  const assister=awardLastPass?.to===i&&awardLastPass.side===side&&awardLastPass.from!==i?awardLastPass.from:null;
  window.dispatchEvent(new CustomEvent('confirmed-goal',{detail:{
   side,scorer:bigIdentity(i).name,assist:assister===null?null:bigIdentity(assister).name
  }}));
  if(awardLastPass?.to===i && awardLastPass.side===side && awardLastPass.from!==i)
   awardRows[awardLastPass.from].assists++;
 }
 awardLastPass=null;
 possession="loose";
 awayCarrier=-1;
 keeperDeadBall=false;
 vx=vy=0;
 heldMovement.clear();
 paused=true;
 clearInterruptedInput();
 updateScore();
 bigGoal(side,i,own);
 const celebration=goalCelebration;
 setTimeout(()=>{
  if(goalCelebration!==celebration)return;
  goalCelebration=null;
  bigBanner.style.display="none";clearInterruptedInput();
  if(seconds>=matchDuration||!document.getElementById('match').classList.contains('active'))return;
  restartAfterGoal(side);
  paused=false;
  pauseBtn.textContent="Ⅱ PAUSE";
 },3800);
}
const bigReset=resetMatch;resetMatch=function(){goalEpoch++;goalCelebration=null;clearTimeout(bigTimer);bigBanner.style.display='none';return bigReset();};
const lineMove=movePlayer;
movePlayer=function(dx,dy){
 const p=players[activePlayer];
 const carrying=p&&!paused&&!flight&&!restartMode&&!kickoffSide&&!goalCelebration&&!varReview&&possession==='home'&&distanceToBall(p)<2.8;
 const result=lineMove(dx,dy);
 if(carrying&&Math.abs(p.y-50)<4.92&&((dx>0&&p.x>=99.8)||(dx<0&&p.x<=.2))){
  const side=dx>0?'home':'away';
  p.x=dx>0?100.55:-.55;paintPlayer(activePlayer);
  moveBall(p.x,p.y);finishLineGoal(side,activePlayer);
 }
 return result;
};
function bigCarrierFrame(){requestAnimationFrame(bigCarrierFrame);if(!document.getElementById('match').classList.contains('active')||players.length!==22)return;const i=possession==='home'?activePlayer:possession==='away'?awayCarrier:-1;const e=i>=0?bigIdentity(i):null;bigCarrier.textContent=e?'#'+e.number+' '+e.name+' · '+e.position:'BALL IN PLAY';}requestAnimationFrame(bigCarrierFrame);
const areaSupport=supportAI;supportAI=function(dt){areaSupport(dt);if(training||paused||restartMode||kickoffSide||flight||!['home','away'].includes(possession))return;const home=possession==='home',dir=home?1:-1;if(home?ballPos.x<72:ballPos.x>28)return;const near=(side)=>players.map((p,i)=>({p,i,d:distanceToBall(p)})).filter(o=>o.p.team===side&&o.i%11!==0&&o.i!==activePlayer&&o.i!==awayCarrier).sort((a,b)=>a.d-b.d);near(home?'away':'home').slice(0,5).forEach((o,j)=>chase(o.i,Math.max(3,Math.min(97,ballPos.x+dir*[0,3,5,7,8][j])),Math.max(4,Math.min(96,ballPos.y+[0,-5,5,-10,10][j])),dt*(j===0?1:.65)));near(possession).slice(0,2).forEach((o,j)=>chase(o.i,Math.max(5,Math.min(95,ballPos.x+dir*9)),Math.max(7,Math.min(93,ballPos.y+(j?15:-15))),dt*1.2));};

// Draw a goalkeeper distribution gesture with mouse or touch.
const keeperDraw=document.createElement('canvas');keeperDraw.width=320;keeperDraw.height=110;keeperDraw.style.cssText='display:none;width:min(320px,90vw);height:110px;touch-action:none;background:#143b29;border:1px solid #fff8;border-radius:8px;cursor:crosshair';extraPanel.querySelector('.toolbar').append(keeperDraw);const kd=keeperDraw.getContext('2d');let kp=[],kid=null;const keeperReady=()=>restartMode==='keeper'&&possession==='home'&&activePlayer===0&&!flight&&!paused;function drawKeeper(){kd.clearRect(0,0,320,110);kd.fillStyle='#fff';kd.font='13px sans-serif';kd.fillText('Draw a curved kick →',10,18);if(kp.length){kd.strokeStyle='#f8df77';kd.lineWidth=3;kd.beginPath();kp.forEach((p,i)=>i?kd.lineTo(...p):kd.moveTo(...p));kd.stroke();}}function keeperPoint(e){const r=keeperDraw.getBoundingClientRect();return [(e.clientX-r.left)*320/r.width,(e.clientY-r.top)*110/r.height]}keeperDraw.onpointerdown=e=>{if(!keeperReady())return;kid=e.pointerId;keeperDraw.setPointerCapture(kid);kp=[keeperPoint(e)];drawKeeper()};keeperDraw.onpointermove=e=>{if(e.pointerId!==kid)return;kp.push(keeperPoint(e));drawKeeper()};keeperDraw.onpointercancel=()=>{kid=null;kp=[];drawKeeper()};keeperDraw.onpointerup=e=>{if(e.pointerId!==kid)return;kp.push(keeperPoint(e));kid=null;const a=kp[0],b=kp[kp.length-1],dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy);if(keeperReady()&&len>18){const m=kp[Math.floor(kp.length/2)],bend=((m[0]-a[0])*dy-(m[1]-a[1])*dx)/len;const prev=aim;aim=[Math.max(15,Math.abs(dx)),dy];keeperKick(len>140);aim=prev;if(flight){flight.bend=Math.max(-8,Math.min(8,bend/5));flight.arc=Math.min(8,2+len/45);}}kp=[];drawKeeper()};function keeperDrawFrame(){requestAnimationFrame(keeperDrawFrame);keeperDraw.style.display=keeperReady()?'block':'none'}drawKeeper();requestAnimationFrame(keeperDrawFrame);

const keeperDistributionRules=distributeRestart;distributeRestart=function(){if(!keeperReady())return keeperDistributionRules();const p=players[0],to=players.slice(1,11).map((q,j)=>({i:j+1,d:Math.hypot(q.x-p.x,q.y-p.y)})).sort((a,b)=>a.d-b.d)[0].i,q=players[to];restartMode=null;flight={kind:'pass',side:'home',from:0,to,x:p.x,y:p.y,tx:q.x,ty:q.y,elapsed:0,duration:Math.max(.3,Math.hypot(q.x-p.x,q.y-p.y)/35),arc:keeperDeadBall?0:1.5,targeted:true};say(keeperDeadBall?'Short goal kick':'Keeper throws to a teammate');};
const keeperShotRules=shoot;shoot=function(){if(keeperReady()){keeperKick(false);return;}return keeperShotRules();};

/* Day 5: coordinated high press, with distinct approach lanes and legal keeper restarts. */
const pressureClamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const markingState={side:null,at:0,press:-1,cover:-1,pairs:new Map()};
function coordinatedPress(dt,side,protectedBall=false){
 const now=performance.now(),dir=side==='home'?-1:1,goal=side==='home'?0:100;
 const defenders=players.map((p,i)=>({p,i})).filter(o=>o.p.team===side&&!o.p.dismissed&&o.i%11!==0&&!(side==='home'&&o.i===activePlayer));
 const attackers=players.map((p,i)=>({p,i})).filter(o=>o.p.team!==side&&!o.p.dismissed&&o.i%11!==0);
 const carrier=side==='home'?awayCarrier:activePlayer;
 if(protectedBall){for(const {p,i} of defenders){const base=shape[i%11],angle=Math.atan2((p.y-ballPos.y)*.68,(p.x-ballPos.x)*1.05),d=Math.hypot((p.x-ballPos.x)*1.05,(p.y-ballPos.y)*.68);const x=d<10?ballPos.x+Math.cos(angle||i)*10/1.05:(side==='home'?base[0]:100-base[0]),y=d<10?ballPos.y+Math.sin(angle||i)*10/.68:base[1];chase(i,pressureClamp(x,3,97),pressureClamp(y,4,96),dt*.8);}return;}
 const dist=(a,b)=>Math.hypot((a.x-b.x)*1.05,(a.y-b.y)*.68);
 const available=new Set(defenders.map(o=>o.i));
 // Reassign immediately on a pass, a change of control or a dismissal.
 const lineup=defenders.concat(attackers).map(o=>o.i).join(",");
 if(markingState.side!==side||now>=markingState.at||markingState.carrier!==carrier||markingState.lineup!==lineup){
 markingState.carrier=carrier;markingState.lineup=lineup;
 markingState.side=side;markingState.at=now+350;
 const ranked=defenders.slice().sort((a,b)=>dist(a.p,ballPos)-dist(b.p,ballPos)-(a.i===markingState.press?1.4:0)+(b.i===markingState.press?1.4:0));
 markingState.press=ranked[0]?.i??-1;markingState.cover=ranked[1]?.i??-1;
 available.delete(markingState.press);available.delete(markingState.cover);
 const old=markingState.pairs;markingState.pairs=new Map();
 const threats=attackers.filter(o=>o.i!==carrier).sort((a,b)=>Math.abs(a.p.x-goal)-Math.abs(b.p.x-goal)+.25*(Math.abs(a.p.y-50)-Math.abs(b.p.y-50)));
 for(const {p:q,i:k} of threats){let best=-1,cost=Infinity;for(const i of available){const p=players[i],base=shape[i%11],bx=side==='home'?base[0]:100-base[0];const c=dist(p,q)+Math.abs(bx-q.x)*.22+Math.abs(base[1]-q.y)*.12-(old.get(i)===k?4:0);if(c<cost){cost=c;best=i;}}if(best<0)break;available.delete(best);markingState.pairs.set(best,k);}
 }
 for(const {p,i} of defenders){
 let x,y,speed=.85;
 if(i===markingState.press){x=ballPos.x+dir*.7;y=ballPos.y;speed=1.05;}
 else if(i===markingState.cover){x=ballPos.x+dir*5;y=ballPos.y+(p.y<ballPos.y?-5:5);speed=.95;}
 else{const q=players[markingState.pairs.get(i)],base=shape[i%11],bx=(side==='home'?base[0]:100-base[0])+(ballPos.x-50)*.25,by=base[1]+(ballPos.y-50)*.12;
 if(q){const gx=goal-q.x,gy=50-q.y,len=Math.hypot(gx,gy)||1,offset=2.5+(100-d5Attr(i,'DEF'))*.025;x=q.x+gx/len*offset;y=q.y+gy/len*offset;const blend=i%11<=4?.18:.28;x=x*(1-blend)+bx*blend;y=y*(1-blend)+by*blend;}else{x=bx;y=by;}}
 // Keep the back line compact in its own third without pulling the presser off the ball.
 if(Math.abs(ballPos.x-goal)<35&&i!==markingState.press&&i!==markingState.cover){
  const line=i%11<=4?10:20;
  const centre=pressureClamp(50+(ballPos.y-50)*.38,35,65);
  x=.6*x+.4*(goal-dir*line);
  y=pressureClamp(y,centre-21,centre+21);
 }
 chase(i,pressureClamp(x,3,97),pressureClamp(y,4,96),dt*speed);
 }
}
const attackingRuns={side:null,carrier:-1,until:0,targets:new Map()};
function nearbySupport(dt,side){
 const dir=side==='home'?1:-1,carrier=side==='home'?activePlayer:awayCarrier,now=performance.now();
 const mates=players.map((p,i)=>({p,i})).filter(o=>o.p.team===side&&o.i%11!==0&&o.i!==carrier&&o.i!==activePlayer);
 const opponents=players.filter(p=>p.team!==side),c=players[carrier];if(!c)return;
 const clamp=pressureClamp,metric=(a,b)=>Math.hypot((a.x-b.x)*1.05,(a.y-b.y)*.68);
 const lines=opponents.map(p=>p.x*dir).sort((a,b)=>b-a);
 const limit=Math.max(50*dir,ballPos.x*dir,lines[1]??ballPos.x*dir);
 // For away, the halfway line in signed coordinates is -50.
 const safeX=x=>clamp(dir*Math.min(x*dir,limit-.8),4,96);
 if(attackingRuns.side!==side||attackingRuns.carrier!==carrier||now>=attackingRuns.until){
 const old=attackingRuns.targets;attackingRuns.side=side;attackingRuns.carrier=carrier;attackingRuns.until=now+650;attackingRuns.targets=new Map();
 const reserved=[c];const sorted=mates.slice().sort((a,b)=>(b.i%11)-(a.i%11));
 for(const {p,i} of sorted){
 const role=i%11,base=shape[role],lane=base[1],forward=role>=8,mid=role>=5&&role<8;
 const offsets=forward?[8,15,23,-5]:mid?[-8,5,12,19]:[-24,-15,-7,3];
 let best=null,bestScore=-Infinity;
 for(const dx of offsets)for(const y0 of [lane-12,lane,lane+12,c.y-18,c.y+18]){
 const q={x:safeX(c.x+dir*dx),y:clamp(y0,5,95)};
 const gap=Math.min(...opponents.map(o=>metric(o,q))),spacing=Math.min(...reserved.map(o=>metric(o,q)));
 const clear=Math.min(...opponents.map(o=>b3SegmentDistance(o,c.x,c.y,q.x,q.y)));
 if(spacing<4||metric(c,q)<5)continue;
 const prior=old.get(i),continuity=prior?Math.max(0,3-metric(prior,q)*.2):0;
 const score=Math.min(gap,14)*1.8+Math.min(spacing,15)*1.15+Math.min(clear,7)*1.2+dx*(forward?.6:mid?.25:-.12)-metric(p,q)*.25-Math.abs(q.y-lane)*.18+continuity;
 if(score>bestScore){bestScore=score;best=q;}
 }
 if(!best)best={x:safeX((side==='home'?base[0]:100-base[0])+(ballPos.x-50)*.3),y:clamp(lane,5,95)};
 attackingRuns.targets.set(i,best);reserved.push(best);
 }
 }
 for(const {i,p} of mates){const q=attackingRuns.targets.get(i);if(!q)continue;const role=i%11,phase=now*.00155+role*2.1;
  const burst=role>=8?Math.max(0,Math.sin(phase))*10:role>=5?Math.cos(phase)*4:0;
  const x=safeX(q.x+dir*burst),forward=(x-p.x)*dir>3;
  const lane=pressureClamp(q.y+(role>=8?7:3)*Math.sin(phase*.79),6,94);
  chase(i,x,lane,dt*(forward?1.18:.85));}
}
const priorPressureSupport=supportAI;
supportAI=function(dt){
 if(training||paused||restartMode||kickoffSide||flight||!['home','away'].includes(possession))return priorPressureSupport(dt);
 const defending=possession==='home'?'away':'home';
 coordinatedPress(dt,defending);nearbySupport(dt,possession);
 for(const i of [0,11]){
  if((i===activePlayer&&possession==="home")||(i===awayCarrier&&possession==="away")||players[i].dismissed)continue;
  const goal=i===0?0:100;
  const depth=Math.abs(ballPos.x-goal);
  const defendingGoal=players[i].team===defending;
  const advance=defendingGoal?pressureClamp((43-depth)*.22,0,6):pressureClamp((depth-25)*.095,0,6);
  const tracking=defendingGoal&&depth<24?.6:.32;
  const y=pressureClamp(50+(ballPos.y-50)*tracking,43,57);
  chase(i,goal+(i===0?1:-1)*(3+advance),y,dt*1.28);
 }
};
const priorPressureRestart=restartFrame;
restartFrame=function(now,dt){
 if(restartMode!=='keeper'||training)return priorPressureRestart(now,dt);
 nearbySupport(dt,possession);
 coordinatedPress(dt,possession==='home'?'away':'home',true);
 if(possession==='away'&&now>restartTime)distributeRestart();
};

/* Keep AI bodies separated and react to loose balls without teleporting. */
const pressureSupportV2=supportAI;
supportAI=function(dt){
 if(training||paused||restartMode||kickoffSide)return pressureSupportV2(dt);
 if(possession==='loose'&&!flight){
 for(const side of ['home','away']){
 const nearest=players.map((p,i)=>({p,i,d:distanceToBall(p)})).filter(o=>o.p.team===side&&!o.p.dismissed&&o.i%11!==0&&o.i!==activePlayer).sort((a,b)=>a.d-b.d);
 nearest.slice(0,3).forEach(({i},j)=>chase(i,pressureClamp(ballPos.x+(j===0?0:side==='home'?-3:3),3,97),pressureClamp(ballPos.y+(j===0?0:j===1?-3:3),4,96),dt*.9));
 }
 }else pressureSupportV2(dt);

};


/* Day 5: provisional squad snapshots and estimated gameplay attributes. */
Object.assign(officialClubRows,{
"Chelsea":"1 GK Robert Sánchez|24 DF Reece James|4 DF Tosin Adarabioyo|6 DF Levi Colwill|3 DF Marc Cucurella|25 MF Moisés Caicedo|8 MF Enzo Fernández|20 MF Cole Palmer|7 FW Pedro Neto|9 FW Liam Delap|11 FW Jamie Gittens|12 GK Filip Jørgensen|27 DF Malo Gusto|17 MF Andrey Santos",
"Borussia Dortmund":"1 GK Gregor Kobel|26 DF Julian Ryerson|3 DF Waldemar Anton|4 DF Nico Schlotterbeck|5 DF Ramy Bensebaini|8 MF Felix Nmecha|20 MF Marcel Sabitzer|10 MF Julian Brandt|27 FW Karim Adeyemi|9 FW Serhou Guirassy|14 FW Maximilian Beier|33 GK Alexander Meyer|25 DF Niklas Süle",
"France":"16 GK Mike Maignan|5 DF Jules Koundé|4 DF Dayot Upamecano|17 DF William Saliba|22 DF Theo Hernández|8 MF Aurélien Tchouaméni|6 MF Eduardo Camavinga|14 MF Adrien Rabiot|7 FW Ousmane Dembélé|10 FW Kylian Mbappé|20 FW Bradley Barcola|1 GK Brice Samba|2 DF Benjamin Pavard|18 MF Warren Zaïre-Emery"});
Object.assign(clubKitDetails,{"Chelsea":{sponsor:"",brand:"",crest:"CFC",home:["#034694","#ffffff","#fff"],away:["#f5f0dd","#174c45","#174c45"]},"Borussia Dortmund":{sponsor:"",brand:"",crest:"BVB",home:["#fdee00","#111111","#111"],away:["#111111","#fdee00","#fdee00"]},"Manchester United":{sponsor:"",brand:"",crest:"MU",home:["#da291c","#111111","#fff"],away:["#f4f4f4","#26384b","#26384b"]}});
const d5Palette=palette;palette=function(club,kit){return clubKitDetails[club]?.[kit==="away"?"away":"home"]?.slice(0,2)||d5Palette(club,kit);};
const d5Teams=new Set(["Barcelona","Real Madrid","Bayern Munich","Paris Saint-Germain","Liverpool","Manchester City","Arsenal","Inter","Atlético Madrid","Manchester United","Chelsea","Borussia Dortmund","Brazil","Spain","France"]);
function estimatedAttributes(p,club){const rating=Number(p.rating)||clubStrength(club),pos=p.position||"MF",keys=pos==="GK"?["DIV","HAN","KIC","REF","SPD","POS"]:["PAC","SHO","PAS","DRI","DEF","PHY"],offsets=({GK:[1,0,2,3,-30,1],DF:[-5,-29,-8,-12,3,4],MF:[-3,-8,4,3,-10,-5],FW:[5,3,-7,4,-40,-8]})[pos]||[0,0,0,0,0,0];return Object.fromEntries(keys.map((k,i)=>[k,Math.max(25,Math.min(99,rating+offsets[i]))]));}
for(const [name,row] of Object.entries(roster22)){
 const [a,b]=COLORS[name];
 const previous=new Map(nationalSquad(name).map(player=>[player.name,player.rating]));
 d5Teams.add(name);
 officialClubRows[name]=row.players.join('|');
 nationalRatings[name]=row.players.map((entry,i)=>previous.get(entry.split(' ').slice(2).join(' '))??Math.max(60,Math.min(94,clubStrength(name)+[1,0,-2,2,-1][i%5])));
 clubKitDetails[name]={sponsor:'',brand:'',crest:name.slice(0,3).toUpperCase(),
  home:[a,b,a==='#ffffff'?'#17294c':'#ffffff'],
  away:ofNationalColors[name]?['#'+ofNationalColors[name][2],'#'+ofNationalColors[name][3],a]:[b,a,b==='#ffffff'?'#17294c':'#ffffff'],
  keeper:['#e3a329','#263143','#171717'],stripe:true};
}
const d5Lookup=nationalSquad;nationalSquad=function(club){if(!d5Teams.has(club))return d5Lookup(club).map(p=>({...p,attributes:p.attributes||estimatedAttributes(p,club)}));const old=new Map(d5Lookup(club).map(p=>[p.name.toLowerCase(),p.rating]));return ofRoster(club).map(p=>{const rating=old.get(p.name.toLowerCase())||clubStrength(club);const keys=p.position==="GK"?["DIV","HAN","KIC","REF","SPD","POS"]:["PAC","SHO","PAS","DRI","DEF","PHY"];const offsets=({GK:[1,0,2,3,-30,1],DF:[-5,-29,-8,-12,3,4],MF:[-3,-8,4,3,-10,-5],FW:[5,3,-7,4,-40,-8]})[p.position]||[0,0,0,0,0,0];return {...p,rating,attributes:Object.fromEntries(keys.map((k,i)=>[k,Math.max(25,Math.min(99,rating+offsets[i]))]))};});};
function d5Slots(){return ({"4-4-2":["GK","RB","CB","CB","LB","RM","CM","CM","LM","ST","ST"],"3-5-2":["GK","CB","CB","CB","RM","CM","CM","CM","LM","ST","ST"],"4-2-3-1":["GK","RB","CB","CB","LB","CDM","CDM","RW","CAM","LW","ST"],"3-4-3":["GK","CB","CB","CB","RM","CM","CM","LM","RW","ST","LW"]})[formation.value]||["GK","RB","CB","CB","LB","CM","CM","CM","RW","ST","LW"];}
const d5Group=p=>p==="GK"?"GK":["RB","CB","LB"].includes(p)?"DF":["ST","RW","LW"].includes(p)?"FW":"MF";
const d5Picks={...myClubPrefs.xi},d5OldXI=chooseNationalXI;chooseNationalXI=function(club){if(!d5Teams.has(club))return d5OldXI(club);const pool=nationalSquad(club),used=new Set();return d5Slots().map((slot,i)=>{const options=pool.filter(p=>!used.has(p.number)&&p.position===d5Group(slot));const p=options.find(p=>p.number===d5Picks[club]?.[i])||options.sort((a,b)=>b.rating-a.rating)[0]||pool.find(p=>!used.has(p.number)&&p.position!=="GK");if(p)used.add(p.number);return p;}).filter(Boolean);};
const d5Render=renderLineup;renderLineup=function(){if(!d5Teams.has(homeClub))return d5Render();lineupGrid.replaceChildren();const xi=chooseNationalXI(homeClub),pool=nationalSquad(homeClub);const header=document.createElement("div");header.className="card";header.textContent=homeClub+" · "+formation.value+" · Estimated ratings / roster snapshot"+(roster22[homeClub]?" · "+roster22[homeClub].season+" · Approximate colors":"");const save=document.createElement("button");
 save.textContent="Save club and starting XI";
 save.onclick=()=>{
  const numbers=xi.map(p=>p.number);
  if(new Set(numbers).size!==11){save.textContent="Choose 11 different players";return;}
  const prefs={...myClubPrefs,formation:formation.value,club:homeClub,league,xi:{...myClubPrefs.xi,[homeClub]:numbers}};
  try{
   if(!window.ofGuest)localStorage.setItem("ofMyClub",JSON.stringify(prefs));
   myClubPrefs=prefs;
   save.textContent="Club and XI saved";
  }catch{save.textContent="Storage unavailable — try again";}
 };
 header.append(save);
 lineupGrid.append(header);xi.forEach((p,i)=>{const card=document.createElement("div");card.className="card";const shirt=document.createElement("div");shirt.style.cssText="width:76px;height:72px;margin:auto;display:grid;place-items:center;color:white;text-shadow:0 1px 4px black;font-size:24px;background:"+(i===0?"#23a78b":kitPattern(homeClub,kits.home,palette(homeClub,kits.home)));shirt.textContent=p.number;const h=document.createElement("h3");h.textContent=p.name;const stats=document.createElement("p");stats.textContent=d5Slots()[i]+" · OVR "+p.rating+" · "+Object.entries(p.attributes).map(([k,v])=>k+" "+v).join(" · ");const pick=document.createElement("select");pool.filter(q=>q.position===p.position).forEach(q=>pick.add(new Option(q.name,q.number)));pick.value=String(p.number);pick.onchange=()=>{const next=xi.map(q=>q.number),n=Number(pick.value),j=next.indexOf(n);if(j>=0)next[j]=p.number;next[i]=n;d5Picks[homeClub]=next;renderLineup();};const cap=document.createElement("button");cap.textContent="Make captain";cap.onclick=()=>{const el=document.getElementById("ofCaptain");if(el){el.value=String(i+1);el.dispatchEvent(new Event("change",{bubbles:true}));cap.textContent="Captain selected";}};card.append(shirt,h,stats,pick,cap);lineupGrid.append(card);});const bench=document.createElement("div");bench.className="card";bench.textContent="Bench: "+pool.filter(p=>!xi.some(q=>q.number===p.number)).map(p=>p.name).join(" · ");lineupGrid.append(bench);};
const d5Reset=resetMatch;resetMatch=function(){d5Reset();players.forEach((p,i)=>{const club=i<11?homeClub:awayClub;const member=nationalXI[i<11?"home":"away"]?.[i%11];const a=member?.attributes||estimatedAttributes(member||{position:i%11===0?"GK":i%11<5?"DF":i%11<8?"MF":"FW"},club);if(a){p.attributes=a;p.pace=a.PAC||a.SPD||65;}});};

/* Provisional historical XI snapshots; game numbers, estimated ratings, unverified kit text. */
const d5ExtraBatch=[["Newcastle United","Sela","adidas","NUFC","171717","ffffff","Nick Pope;Kieran Trippier;Fabian Schär;Sven Botman;Lewis Hall;Bruno Guimarães;Sandro Tonali;Joelinton;Anthony Elanga;Nick Woltemade;Harvey Barnes"],["Tottenham Hotspur","AIA","Nike","THFC","ffffff","14213d","Guglielmo Vicario;Pedro Porro;Cristian Romero;Micky van de Ven;Destiny Udogie;Rodrigo Bentancur;Pape Matar Sarr;James Maddison;Brennan Johnson;Dominic Solanke;Mathys Tel"],["Aston Villa","Trade Nation","adidas","AVFC","761b3d","95bfe5","Emiliano Martínez;Matty Cash;Ezri Konsa;Pau Torres;Lucas Digne;Youri Tielemans;Amadou Onana;John McGinn;Morgan Rogers;Ollie Watkins;Emiliano Buendía"],["Everton","Stake","Castore","EFC","003399","ffffff","Jordan Pickford;Nathan Patterson;James Tarkowski;Jarrad Branthwaite;Vitaliy Mykolenko;Idrissa Gueye;James Garner;Dwight McNeil;Iliman Ndiaye;Beto;Jack Grealish"],["Juventus","Jeep","adidas","J","ffffff","171717","Michele Di Gregorio;Andrea Cambiaso;Bremer;Federico Gatti;Juan Cabal;Manuel Locatelli;Khéphren Thuram;Teun Koopmeiners;Francisco Conceição;Jonathan David;Kenan Yıldız"],["AC Milan","Emirates","PUMA","ACM","bd172c","171717","Mike Maignan;Fikayo Tomori;Matteo Gabbia;Strahinja Pavlović;Pervis Estupiñán;Youssouf Fofana;Luka Modrić;Ruben Loftus-Cheek;Christian Pulisic;Santiago Giménez;Rafael Leão"],["Napoli","MSC","EA7","N","159bd7","ffffff","Alex Meret;Giovanni Di Lorenzo;Amir Rrahmani;Alessandro Buongiorno;Mathías Olivera;Stanislav Lobotka;Scott McTominay;André-Frank Zambo Anguissa;Matteo Politano;Romelu Lukaku;David Neres"],["Roma","Riyadh Season","adidas","ASR","8c1831","efb54b","Mile Svilar;Zeki Çelik;Gianluca Mancini;Evan Ndicka;Angeliño;Bryan Cristante;Manu Koné;Lorenzo Pellegrini;Paulo Dybala;Artem Dovbyk;Matías Soulé"],["Bayer Leverkusen","Barmenia","New Balance","B04","d71920","171717","Mark Flekken;Arthur;Edmond Tapsoba;Jarell Quansah;Alejandro Grimaldo;Robert Andrich;Exequiel Palacios;Aleix García;Nathan Tella;Patrik Schick;Amine Adli"],["RB Leipzig","Red Bull","PUMA","RBL","ffffff","d71920","Péter Gulácsi;Benjamin Henrichs;Willi Orbán;Castello Lukeba;David Raum;Nicolas Seiwald;Xaver Schlager;Christoph Baumgartner;Johan Bakayoko;Loïs Openda;Antonio Nusa"],["Real Betis","Gree","hummel","RBB","008b50","ffffff","Álvaro Valles;Héctor Bellerín;Marc Bartra;Natan;Ricardo Rodríguez;Marc Roca;Pablo Fornals;Isco;Antony;Cucho Hernández;Abde Ezzalzouli"],["Athletic Club","Kutxabank","Castore","AC","d71920","ffffff","Unai Simón;Andoni Gorosabel;Dani Vivian;Aitor Paredes;Yuri Berchiche;Mikel Vesga;Oihan Sancet;Beñat Prados;Iñaki Williams;Gorka Guruzeta;Nico Williams"],["Marseille","CMA CGM","PUMA","OM","ffffff","42a9df","Gerónimo Rulli;Amir Murillo;Leonardo Balerdi;Facundo Medina;Quentin Merlin;Pierre-Emile Højbjerg;Valentin Rongier;Angel Gomes;Mason Greenwood;Amine Gouiri;Jonathan Rowe"],["Argentina","","adidas","ARG","83c8ed","ffffff","Emiliano Martínez;Nahuel Molina;Cristian Romero;Nicolás Otamendi;Nicolás Tagliafico;Rodrigo De Paul;Enzo Fernández;Alexis Mac Allister;Lionel Messi;Julián Álvarez;Lautaro Martínez"],["Portugal","","PUMA","POR","c71932","176344","Diogo Costa;João Cancelo;Rúben Dias;Gonçalo Inácio;Nuno Mendes;Vitinha;Bruno Fernandes;João Neves;Bernardo Silva;Cristiano Ronaldo;Rafael Leão"],["Germany","","adidas","GER","ffffff","171717","Oliver Baumann;Joshua Kimmich;Antonio Rüdiger;Jonathan Tah;David Raum;Robert Andrich;Leon Goretzka;Florian Wirtz;Leroy Sané;Kai Havertz;Jamal Musiala"]];
for(const [club,sponsor,brand,crest,a,b,names] of d5ExtraBatch){if(roster22[club])continue;const ns=names.split(';');d5Teams.add(club);officialClubRows[club]=ns.map((n,i)=>(i+1)+' '+['GK','DF','DF','DF','DF','MF','MF','MF','FW','FW','FW'][i]+' '+n).join('|');nationalRatings[club]=ns.map(()=>79);clubKitDetails[club]={sponsor,brand,crest,home:['#'+a,'#'+b,a==='ffffff'?'#171717':'#ffffff'],away:[a==='ffffff'?'#17294c':'#ffffff','#'+b,a==='ffffff'?'#ffffff':'#171717'],stripe:['Newcastle United','Juventus','AC Milan','Real Betis','Athletic Club','Argentina'].includes(club)};}
Object.assign(clubKitDetails['Manchester United'],{sponsor:'Snapdragon',brand:'adidas'});Object.assign(clubKitDetails['Chelsea'],{brand:'Nike'});Object.assign(clubKitDetails['Borussia Dortmund'],{brand:'PUMA'});

/* Day 5 provisional reserve players and tactical lineup pitch. */
const d5ReserveRows=["Aaron Ramsdale;Dan Burn;Joe Willock;Jacob Murphy","Antonín Kinský;Kevin Danso;Archie Gray;Wilson Odobert","Marco Bizot;Tyrone Mings;Ross Barkley;Donyell Malen","Mark Travers;Michael Keane;Tim Iroegbunam;Thierno Barry","Mattia Perin;Daniele Rugani;Fabio Miretti;Dušan Vlahović","Pietro Terracciano;Koni De Winter;Samuele Ricci;Noah Okafor","Vanja Milinković-Savić;Juan Jesus;Billy Gilmour;Giovanni Simeone","Pierluigi Gollini;Mario Hermoso;Niccolò Pisilli;Stephan El Shaarawy","Janis Blaswich;Loïc Badé;Jonas Hofmann;Martin Terrier","Maarten Vandevoordt;Lukas Klostermann;Amadou Haidara;Timo Werner","Adrián;Diego Llorente;Sergi Altimira;Chimy Ávila","Julen Agirrezabala;Yeray Álvarez;Mikel Jauregizar;Álex Berenguer","Jeffrey de Lange;Ulisses Garcia;Bilal Nadir;Neal Maupay","Gerónimo Rulli;Lisandro Martínez;Giovani Lo Celso;Nicolás González","José Sá;António Silva;Rúben Neves;Gonçalo Ramos","Alexander Nübel;Nico Schlotterbeck;Pascal Groß;Niclas Füllkrug"];
d5ExtraBatch.forEach(([club],i)=>{if(roster22[club])return;officialClubRows[club]+='|'+d5ReserveRows[i].split(';').map((n,j)=>(12+j)+' '+['GK','DF','MF','FW'][j]+' '+n).join('|');});
const d5PitchRender=renderLineup;renderLineup=function(){d5PitchRender();if(!d5Teams.has(homeClub))return;const pitch=document.createElement('div');pitch.style.cssText='position:relative;min-height:390px;grid-column:1/-1;background:repeating-linear-gradient(0deg,#237c40 0 48px,#288849 48px 96px);border:2px solid white;border-radius:10px;overflow:hidden';const xi=chooseNationalXI(homeClub),slots=d5Slots();for(const [group,y] of [['GK',86],['DF',65],['MF',40],['FW',14]]){const ids=slots.map((p,i)=>d5Group(p)===group?i:-1).filter(i=>i>=0);ids.forEach((i,j)=>{const p=xi[i];if(!p)return;const el=document.createElement('div');el.style.cssText='position:absolute;transform:translate(-50%,-50%);text-align:center;color:white;font-size:11px;text-shadow:0 1px 3px black;left:'+((j+1)*100/(ids.length+1))+'%;top:'+y+'%';const shirt=document.createElement('div');shirt.style.cssText='margin:auto;width:34px;height:35px;border-radius:8px 8px 3px 3px;background:'+(group==='GK'?'#e0a629':palette(homeClub,kits.home)[0])+';box-shadow:inset -5px -4px 8px #0005;display:grid;place-items:center;font-weight:bold';shirt.textContent=p.number;const label=document.createElement('div');label.textContent=p.name+' · '+p.rating;el.append(shirt,label);pitch.append(el);});}lineupGrid.prepend(pitch);};
const d5Attr=(i,k)=>Math.max(25,Math.min(99,players[i]?.attributes?.[k]||80));
const d5Move=movePlayer;movePlayer=function(dx,dy){const factor=possession==='home'?.85+d5Attr(activePlayer,'DRI')/500:1;return d5Move(dx*factor,dy*factor);};
const d5Strike=strikeDirectional;strikeDirectional=function(power,curve=false){const old=flight;d5Strike(power*(.85+d5Attr(activePlayer,'SHO')/500),curve);if(flight&&flight!==old&&flight.side==='home'){flight.targetY+=(Math.random()-.5)*(100-d5Attr(activePlayer,'SHO'))/35;}};
const d5Pass=pass;pass=function(...args){const old=flight,i=activePlayer;d5Pass(...args);if(flight&&flight!==old&&flight.kind==='pass'&&flight.duration)flight.duration*=1.16-d5Attr(i,'PAS')/500;};

/* Batch 1: expanded matchday squads, distinct kit trims and transparent snapshot labels.
   Shirt numbers are historical reference numbers where known, not verified current registrations. */
const batchOneNumbers=[
[1,2,5,4,3,39,8,7,20,27,11,32,33,28,23],
[1,23,17,37,13,30,29,10,22,19,11,31,4,14,28],
[23,2,4,14,12,8,24,7,27,11,10,40,5,6,17],
[1,2,6,32,19,27,37,7,10,14,18,12,5,42,11],
[16,27,3,4,32,5,19,8,7,30,10,1,24,21,9],
[16,23,46,31,2,29,14,8,11,7,10,1,5,4,17],
[1,22,13,4,17,68,8,99,21,9,7,32,5,6,18],
[99,19,23,5,3,4,17,7,21,11,18,95,22,61,92],
[1,13,12,4,20,8,25,24,19,14,21,28,5,7,11],
[1,39,4,23,22,13,24,14,9,11,7,26,16,8,30],
[1,2,5,6,12,21,8,22,7,19,10,13,3,16,9],
[1,2,3,4,17,6,8,24,9,12,10,13,5,18,7],
[1,62,5,32,3,23,21,26,10,9,17,12,6,22,8],
[23,26,13,19,3,7,24,20,10,9,22,12,25,16,15],
[1,20,3,14,19,23,8,15,10,7,17,12,4,18,9],
[1,6,2,4,22,8,18,17,19,7,10,12,15,5,9]];
const batchOneBench=[
'John Ruddy;Emil Krafth;Lewis Miley;William Osula','Brandon Austin;Ben Davies;Lucas Bergvall;Richarlison','Joe Gauci;Ian Maatsen;Boubacar Kamara;Leon Bailey','Tom King;Seamus Coleman;Carlos Alcaraz;Dwight McNeil','Carlo Pinsoglio;Lloyd Kelly;Weston McKennie;Arkadiusz Milik','Lorenzo Torriani;Davide Bartesaghi;Rafael Leão;Samuel Chukwueze','Nikita Contini;Pasquale Mazzocchi;Antonio Vergara;Giuseppe Ambrosino','Renato Marin;Devyne Rensch;Tommaso Baldanzi;Eldor Shomurodov','Niklas Lomb;Piero Hincapié;Ibrahim Maza;Victor Boniface','Leopold Zingerle;El Chadaille Bitshiabu;Arthur Vermeeren;Christoph Baumgartner','Guilherme Fernandes;Aitor Ruibal;Giovani Lo Celso;Cédric Bakambu','Álex Padilla;Íñigo Lekue;Unai Gómez;Nico Serrano','Rubén Blanco;Pol Lirola;Darryl Bakola;Robinio Vaz','Walter Benítez;Germán Pezzella;Leandro Paredes;Ángel Correa','Rui Silva;Diogo Dalot;João Palhinha;Francisco Conceição','Kevin Trapp;Robin Koch;Felix Nmecha;Deniz Undav'];
d5ExtraBatch.forEach(([club],i)=>{if(roster22[club])return;
 const rows=officialClubRows[club].split('|').map((row,j)=>row.replace(/^\d+ /,batchOneNumbers[i][j]+' '));
 const used=new Set(rows.map(row=>Number(row.split(' ')[0]))), names=new Set(rows.map(row=>row.replace(/^\d+ \w+ /,'').toLowerCase()));
 batchOneBench[i].split(';').forEach((name,j)=>{if(names.has(name.toLowerCase()))return;let n=40+j;while(used.has(n))n++;used.add(n);names.add(name.toLowerCase());rows.push(n+' '+['GK','DF','MF','FW'][j]+' '+name);});
 officialClubRows[club]=rows.join('|');nationalRatings[club]=rows.map((row,j)=>j===0?82:j<11?80:75);
});
const batchOneRender=renderLineup;renderLineup=function(){batchOneRender();if(!d5Teams.has(homeClub))return;const note=document.createElement('p');note.className='small muted';note.textContent='Historical squad snapshot · estimated attributes · kit artwork and shirt numbers not verified for current season';lineupGrid.append(note);};

/* Batch 1: complete kit metadata coverage and normalize duplicate squad numbers. */
Object.assign(clubKitDetails,{
Brazil:{brand:'Nike',crest:'BRA',sponsor:'',home:['#ffdf00','#168344','#173b34'],away:['#194caa','#ffffff','#ffffff']},
Spain:{brand:'adidas',crest:'ESP',sponsor:'',home:['#c71932','#f5c344','#ffffff'],away:['#f5e9bd','#173b65','#173b65']},
France:{brand:'Nike',crest:'FRA',sponsor:'',home:['#173b65','#ffffff','#ffffff'],away:['#ffffff','#173b65','#173b65']}
});
for(const club of d5Teams){const d=clubKitDetails[club];if(d){d.keeper=['#e3a329','#263143','#171717'];if(!d.brand)d.brand='';if(!d.sponsor)d.sponsor='';}if(!officialClubRows[club])continue;const names=new Set(),nums=new Set();officialClubRows[club]=officialClubRows[club].split('|').filter(row=>{const name=row.replace(/^\d+ \w+ /,'').toLowerCase();if(names.has(name))return false;names.add(name);return true;}).map(row=>{let n=Number(row.split(' ')[0]);if(!Number.isFinite(n)||nums.has(n)){n=1;while(nums.has(n))n++;}nums.add(n);return row.replace(/^\d+ /,n+' ');}).join('|');}

/* Batch 2: attribute-dependent challenges and goalkeeper distribution. */
const batchTwoTackle=tackle;tackle=function(){if(training||restartMode||kickoffSide||flight||possession!=='away')return batchTwoTackle();const p=players[activePlayer],q=players[awayCarrier];if(!p||!q)return;const reach=1.8+d5Attr(activePlayer,'DEF')/55;if(Math.hypot(p.x-q.x,p.y-q.y)>reach){say('Close the space before tackling');return;}const chance=Math.max(.2,Math.min(.94,(distanceToBall(p)<1.7?.88:.62)+(d5Attr(activePlayer,'DEF')-d5Attr(awayCarrier,'DRI'))/180+(d5Attr(activePlayer,'PHY')-d5Attr(awayCarrier,'PHY'))/250));if(Math.random()<chance)batchTwoTackle();else say('The opponent shields the ball');};
const batchTwoMove=movePlayer;movePlayer=function(dx,dy){const before=stamina;batchTwoMove(dx,dy);if(stamina<before)stamina=Math.min(100,before-(before-stamina)*(1.35-d5Attr(activePlayer,'PHY')/180));};
const batchTwoKeeper=keeperKick;keeperKick=function(...args){const before=flight;batchTwoKeeper(...args);if(flight&&flight!==before&&flight.duration)flight.duration*=1.2-d5Attr(0,'KIC')/400;};
const batchTwoLineup=renderLineup;renderLineup=function(){batchTwoLineup();if(!d5Teams.has(homeClub))return;const pitch=lineupGrid.firstElementChild;if(!pitch||pitch.style.position!=='relative')return;for(const el of pitch.children){const shirt=el.firstElementChild;if(!shirt)continue;const number=shirt.textContent,colors=palette(homeClub,kits.home),g=shirt.style.backgroundColor||colors[0];shirt.style.cssText='position:relative;width:44px;height:62px;margin:auto;background:none;perspective:100px';const body=document.createElement('div');body.style.cssText='position:absolute;inset:0;transform:rotateY(-12deg);transform-style:preserve-3d';body.innerHTML='<div style="position:absolute;left:15px;top:0;width:14px;height:14px;border-radius:50%;background:radial-gradient(circle at 35% 25%,#edbd95,#936345)"></div><div style="position:absolute;left:8px;top:14px;width:28px;height:25px;border-radius:6px;background:'+g+';box-shadow:inset -6px -3px 8px #0007;display:grid;place-items:center;color:white;font-weight:bold">'+number+'</div><div style="position:absolute;left:2px;top:17px;width:7px;height:23px;border-radius:4px;background:linear-gradient('+g+' 0 40%,#b9825c 40%)"></div><div style="position:absolute;right:2px;top:17px;width:7px;height:23px;border-radius:4px;background:linear-gradient('+g+' 0 40%,#b9825c 40%)"></div>'+[11,25].map(x=>'<div style="position:absolute;left:'+x+'px;top:39px;width:9px;height:22px;border-radius:2px;background:linear-gradient('+colors[1]+' 0 40%,#b9825c 40% 55%,'+g+' 55% 90%,#111 90%)"></div>').join('');shirt.replaceChildren(body);}};

/* Batch 3: stable press assignments, passing lanes and controlled switching. */
let b3ManualUntil=0;
const b3Control=updateControl;updateControl=function(now){if(now<b3ManualUntil&&possession==='away'){lastControlSide=possession;lastControlPlayer=activePlayer;return;}return b3Control(now);};
switchNearest=function(){if(paused||restartMode||kickoffSide||possession==='home'||players.length!==22)return;vx=vy=0;const candidates=players.slice(0,11).map((p,i)=>({i,d:distanceToBall(p)})).filter(o=>o.i!==activePlayer&&o.i!==0&&!players[o.i].dismissed).sort((a,b)=>a.d-b.d);if(!candidates.length)return;activePlayer=candidates[0].i;b3ManualUntil=performance.now()+1500;markControlledPlayer();};
nearbySupport=function(dt,side){
 const dir=side==="home"?1:-1,carrier=side==="home"?activePlayer:awayCarrier;
 const mates=players.map((p,i)=>({p,i})).filter(o=>o.p.team===side&&!o.p.dismissed&&o.i%11!==0&&o.i!==carrier);
 // Two short passing options form a triangle, with one runner behind the ball.
 const short=mates.slice().sort((a,b)=>distanceToBall(a.p)-distanceToBall(b.p)).slice(0,2);
 short.sort((a,b)=>a.p.y-b.p.y);
 const centre=pressureClamp(ballPos.y,16,84);
 const lanes=[-12,12,-22,22,0,-9,9,-25,25,0];
 const overload=dir*(ballPos.x-50)>12 ? mates.filter(o=>!short.includes(o)&&o.i%11>=5).slice(0,2) : [];
 mates.forEach((mate,j)=>{
  const k=short.indexOf(mate);
  const depth=k===0?6:k===1?-8:j<2?18:j<5?10:-12;
  const adjustment=side==='home'&&k<0?({Balanced:0,Press:7,Contain:-7})[teamPlan]:0;
  const target={x:pressureClamp(ballPos.x+dir*(depth+adjustment),4,96)};
  target.y=k<0?pressureClamp(ballPos.y+lanes[j],4,96):centre+(k===0?-10:10);
  const run=overload.indexOf(mate);
  if(run>=0){
   target.x=pressureClamp(ballPos.x+dir*(run?9:15),4,96);
   target.y=pressureClamp(run?50:50+(ballPos.y<50?-19:19),4,96);
  }
  if(offsideAt(players[carrier],target,side))target.x=pressureClamp(ballPos.x-dir*2,4,96);
  chase(mate.i,target.x,target.y,dt*(k>=0?1.08:.78));
 });
};
const b3Chase=chase;chase=function(i,x,y,dt){const p=players[i];if(!p||!Number.isFinite(x)||!Number.isFinite(y)||!Number.isFinite(dt))return;return b3Chase(i,pressureClamp(x,1,99),pressureClamp(y,3,97),Math.max(0,Math.min(.05,dt)));};
const b3Ball=moveBall;moveBall=function(x,y){if(!Number.isFinite(x)||!Number.isFinite(y))return;return b3Ball(x,y);};

/* Batch 3: swept ball contacts and bounded player collision separation. */
function b3SegmentDistance(p,ax,ay,bx,by){const dx=(bx-ax)*1.05,dy=(by-ay)*.68,px=(p.x-ax)*1.05,py=(p.y-ay)*.68;const t=Math.max(0,Math.min(1,(px*dx+py*dy)/(dx*dx+dy*dy||1)));return Math.hypot(px-t*dx,py-t*dy);}
const b3SupportFinal=supportAI;supportAI=function(dt){if(paused||restartMode||kickoffSide||goalCelebration||varReview||players.length!==22)return;b3SupportFinal(dt);};
/* Actual WebGL miniature lineup, with CSS fallback when WebGL is unavailable. */
const b3Lineup3D=renderLineup;let b3LineupRenderer=null,b3LineupGeneration=0;
renderLineup=function(){b3LineupGeneration++;const generation=b3LineupGeneration;if(b3LineupRenderer){b3LineupRenderer();b3LineupRenderer=null;}b3Lineup3D();if(!d5Teams.has(homeClub))return;const pitch=lineupGrid.firstElementChild;if(!pitch||pitch.style.position!=='relative')return;const club=homeClub,kit=kits.home;import('../assets/vendor/three/build/three.module.min.js').then(T=>{if(generation!==b3LineupGeneration||!pitch.isConnected)return;const scene=new T.Scene(),camera=new T.OrthographicCamera(-50,50,50,-50,.1,300);camera.position.set(0,100,0);camera.up.set(0,0,-1);camera.lookAt(0,0,0);const renderer=new T.WebGLRenderer({alpha:true,antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.setSize(pitch.clientWidth,pitch.clientHeight);renderer.domElement.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none';scene.add(new T.HemisphereLight(0xffffff,0x555555,2));const light=new T.DirectionalLight(0xffffff,2);light.position.set(-20,40,30);scene.add(light);const colors=palette(club,kit);const shirts=[];for(const el of Array.from(pitch.children)){const shirt=el.firstElementChild;if(!shirt)continue;const group=new T.Group();group.position.set(parseFloat(el.style.left)-50,0,parseFloat(el.style.top)-50-4);const mat=c=>new T.MeshStandardMaterial({color:c});const skin=mat(ofSkin(Array.from(pitch.children).indexOf(el))),top=mat(parseFloat(el.style.top)>80?'#e0a629':colors[0]),shorts=mat(colors[1]||'#222222');const part=(geo,m,x,y,z)=>{const mesh=new T.Mesh(geo,m);mesh.position.set(x,y,z);group.add(mesh);};part(new T.SphereGeometry(1.05,12,8),skin,0,4.7,-2);part(new T.BoxGeometry(3.1,2,3.1),top,0,3.1,0);for(const sign of [-1,1]){part(new T.BoxGeometry(.85,1.1,2.9),top,sign*2,2.7,.1);part(new T.BoxGeometry(1.1,1.2,2.4),shorts,sign*.85,1.6,2.5);part(new T.BoxGeometry(.85,1,1.8),skin,sign*.85,1,4.3);part(new T.BoxGeometry(1,.8,1.3),top,sign*.85,.7,5.5);}scene.add(group);shirts.push(shirt);}pitch.append(renderer.domElement);renderer.render(scene,camera);shirts.forEach(shirt=>shirt.style.visibility='hidden');b3LineupRenderer=()=>{scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});renderer.dispose();renderer.domElement.remove();};}).catch(()=>{});};

/* Batch 5: corner placement, target selection and charged delivery. */
let b5Corner=null,cornerRunup=null;
const b5StartCorner=startCorner;
startCorner=function(side,y){
 b5StartCorner(side,y);
 const home=side==='home', top=y<50, i=home?activePlayer:awayCarrier;
 const x=home?99.5:.5, cy=top?.7:99.3;
 b5Corner={i,side,x,y:cy};
 place(i,home?98.7:1.3,top?2:98);moveBall(x,cy);
 say(home?'CORNER — hold K to cross, J short, L curved cross':'Opponent corner kick');
};
const b5RestartFrame=restartFrame;
restartFrame=function(now,dt){
 if(restartMode!=='corner'||!b5Corner)return b5RestartFrame(now,dt);
 const c=b5Corner,home=c.side==='home',base=home?0:11,opp=home?11:0;
 if(cornerRunup){const t=Math.min(1,(now-cornerRunup.at)/650);const q=cornerRunup;place(c.i,q.x+(c.x-q.x)*t*.92,q.y+(c.y-q.y)*t*.92);if(t>=1){const args=q.args;cornerRunup=null;b5Deliver(...args,true);return;}}
 for(let j=1;j<11;j++){const i=base+j;if(i===c.i)continue;chase(i,home?82+(j%3)*4:18-(j%3)*4,30+j*4,dt*.8);}
 for(let j=1;j<11;j++)chase(opp+j,home?88+(j%3)*2:12-(j%3)*2,31+j*3.8,dt*.8);
 chase(opp,home?97:3,50,dt);
 if(!home&&now>restartTime)distributeRestart();
};
function b5Deliver(short,power=.65,curve=false,release=false){
 if(restartMode!=='corner'||!b5Corner)return;
 const c=b5Corner,home=c.side==='home',base=home?0:11;
 if(!release){if(cornerRunup)return;const x=home?96:4,y=c.y<50?4.5:95.5;place(c.i,x,y);cornerRunup={at:performance.now(),x,y,args:[short,power,curve]};return;}
 const candidates=players.map((p,i)=>({p,i})).filter(o=>!o.p.dismissed&&o.i>base&&o.i<base+11&&o.i!==c.i);
 const target=candidates.sort((a,b)=>short?Math.hypot(a.p.x-c.x,a.p.y-c.y)-Math.hypot(b.p.x-c.x,b.p.y-c.y):Math.abs(a.p.y-50)-Math.abs(b.p.y-50))[0];
 if(!target)return;
 const tx=short?target.p.x:(home?88:12),ty=short?target.p.y:40+power*20;
 restartMode=null;b5Corner=null;
 flight={kind:'pass',side:c.side,from:c.i,to:target.i,x:c.x,y:c.y,tx,ty,elapsed:0,duration:Math.max(.35,Math.hypot(tx-c.x,ty-c.y)/(20+power*25)),cornerDelivery:true,targeted:true,arc:short?0:3+power*3,bend:curve?(c.y<50?7:-7):0};
 say(short?'Short corner taken':'Corner crossed into the box');
}
const b5Distribution=distributeRestart;
distributeRestart=function(){if(restartMode==='corner'&&b5Corner)return b5Deliver(false);return b5Distribution();};
const b5Pass=pass;pass=function(t){if(restartMode==='corner'&&b5Corner&&possession==='home')return b5Deliver(!t,.65,!!t);return b5Pass(t);};
const b5Reset=resetMatch;resetMatch=function(){b5Corner=null;cornerRunup=null;return b5Reset();};

/* Prevent keeper restart loops: select a forward outlet and release once. */
function b5KeeperOutlet(long=false,drop=false){
 if(restartMode!=='keeper'||flight||paused)return;
 const home=possession==='home',base=home?0:11,p=players[base],dir=home?1:-1;
 const options=players.map((q,i)=>({q,i,forward:(q.x-p.x)*dir,space:Math.min(...players.filter(o=>o.team!==p.team).map(o=>Math.hypot(o.x-q.x,o.y-q.y)))})).filter(o=>o.i>base&&o.i<base+11&&!o.q.dismissed);
 options.sort((a,b)=>(b.space-Math.abs(b.forward-(long?45:18))*.65)-(a.space-Math.abs(a.forward-(long?45:18))*.65));
 const target=options.find(o=>o.forward>7)||options[0];if(!target)return;
 const tx=Math.max(5,Math.min(95,target.q.x)),ty=Math.max(5,Math.min(95,target.q.y));
 const checkOffside=!keeperDeadBall&&offsideAt(p,target.q,home?'home':'away');
 restartMode=null;keeperDeadBall=false;distributionCharge=null;
 flight={kind:'pass',offsideReceiver:checkOffside,side:home?'home':'away',from:base,to:target.i,x:p.x,y:p.y,tx,ty,elapsed:0,duration:Math.max(.65,Math.hypot(tx-p.x,ty-p.y)/(long?29:19)),arc:long?(drop?5:3):0,keeperRelease:true};
 say(long?'Keeper launches the ball forward':'Keeper finds a teammate');
}
const b5KeeperDistribute=distributeRestart;distributeRestart=function(){if(restartMode==='keeper')return b5KeeperOutlet();return b5KeeperDistribute();};
keeperKick=function(drop){if(possession==='home')return b5KeeperOutlet(true,drop&&!keeperDeadBall);};
const b5KeeperFrame=restartFrame;restartFrame=function(now,dt){if(restartMode==='keeper'&&possession==='away'){if(now>restartTime)b5KeeperOutlet(true);return;}return b5KeeperFrame(now,dt);};

const b5ThrowDelivery=distributeRestart;distributeRestart=function(){const throwing=restartMode==='throw',before=flight;const result=b5ThrowDelivery();if(throwing&&flight&&flight!==before){flight.throwDelivery=true;flight.arc=2;}return result;};

/* Batch A: original game crest artwork, not licensed official badge assets. */
const batchACrestShapes={NUFC:'M4 3H36V25L20 38 4 25Z',THFC:'M20 2L35 12 30 31 20 39 10 31 5 12Z',AVFC:'M3 3H37V24Q20 43 3 24Z',EFC:'M5 3H35V28L20 38 5 28Z',J:'M8 3H32V24Q32 38 15 38L8 31Z',ACM:'M20 2A15 18 0 1 1 20 38A15 18 0 1 1 20 2Z',N:'M20 2A18 18 0 1 1 20 38A18 18 0 1 1 20 2Z'};
const batchABaseGraphic=clubKitGraphic;
clubKitGraphic=function(club,kit){const base=batchABaseGraphic(club,kit),d=clubKitDetails[club];if(kit==='home'&&window.ofDesigns?.has(club))return base;if(!base||!d)return base;const prefix='data:image/svg+xml,';const start=base.indexOf(prefix)+prefix.length;const end=base.indexOf('"',start);if(start<prefix.length||end<0)return base;let svg=decodeURIComponent(base.slice(start,end));const shape=batchACrestShapes[d.crest]||'M3 3H37V25L20 38 3 25Z';const [a,b,ink]=d[kit==='away'?'away':'home'];svg=svg.replace('<path d="M65 19H83V33L74 40L65 33Z" fill="'+ink+'"/>','<g transform="translate(64 18) scale(.5)"><path d="'+shape+'" fill="'+b+'" stroke="'+ink+'" stroke-width="2"/><path d="M12 8V27M28 8V27" stroke="'+a+'" stroke-width="3"/></g>');return base.slice(0,start)+encodeURIComponent(svg)+base.slice(end);};

/* Batch A: individual game kit palettes. Historical-inspired artwork, not certified 2026/27 replicas. */
const batchAKitPalettes={
"Newcastle United":["#123c35","#e9d6a1","#ffffff","#e6a82d"],
"Tottenham Hotspur":["#181b25","#656b77","#ffffff","#35b77c"],
"Aston Villa":["#ffffff","#761b3d","#761b3d","#e8a32e"],
"Everton":["#f5e5b8","#172f51","#172f51","#e87a35"],
"Juventus":["#e9d77a","#28375b","#28375b","#39a66a"],
"AC Milan":["#ffffff","#bd172c","#171717","#57a875"],
"Napoli":["#ffffff","#159bd7","#124c75","#e9a52e"],
"Roma":["#f3e8d1","#8c1831","#8c1831","#46a36c"],
"Bayer Leverkusen":["#ffffff","#d71920","#171717","#e5ad34"],
"RB Leipzig":["#d71920","#ffffff","#ffffff","#34a477"],
"Real Betis":["#172c45","#008b50","#ffffff","#e6a637"],
"Athletic Club":["#182a48","#d71920","#ffffff","#39a778"],
"Marseille":["#182b48","#42a9df","#ffffff","#e3a62e"],
"Argentina":["#263a83","#83c8ed","#ffffff","#e5a42c"],
"Portugal":["#f1eee5","#176344","#176344","#e7a52f"],
"Germany":["#ce427e","#50317b","#ffffff","#39a777"],
"Barcelona":["#17151f","#8055b7","#ffffff","#e5a72c"]
};
for(const [club,[a,b,ink,gk]] of Object.entries(batchAKitPalettes)){const d=clubKitDetails[club];if(!d)continue;d.away=[a,b,ink];d.keeper=[gk,'#263143','#ffffff'];}

/* Batch A: 2026/27 reference corrections, sponsor text only. */
for(const [club,sponsor] of Object.entries({"Newcastle United":"KNOX Hydrate","Everton":"CMC Markets","Roma":"Eurobet.live","Juventus":"Jeep · Visit Detroit"})){clubKitDetails[club].sponsor=sponsor;}
clubKitDetails["Newcastle United"].away=["#17243e","#394962","#ffffff"];
clubKitDetails["Everton"].away=["#e7ad38","#003399","#172f51"];

/* Remaining batch: safe restart placement and receiver selection. */
const remainingKeeperRestart=keeperRestart;
keeperRestart=function(side,dead=false){flight=null;remainingKeeperRestart(side,dead);const i=side==='home'?11:0;if(dead){place(i,i===0?6:94,50);moveBall(players[i].x,players[i].y);}if(i===11)nextAIPass=performance.now()+2200;};
const remainingThrow=startThrow;
startThrow=function(side,x,y){remainingThrow(side,Math.max(2,Math.min(98,x)),y);const i=side==='home'?activePlayer:awayCarrier;if(!players[i])return;place(i,Math.max(2,Math.min(98,x)),y<50?1:99);moveBall(players[i].x,y<50?3:97);};
const remainingCorner=startCorner;
startCorner=function(side,y){remainingCorner(side,y);if(!b5Corner)return;const i=b5Corner.i;place(i,side==='home'?98.7:1.3,y<50?1.8:98.2);};
window.addEventListener('blur',()=>{chargeStart=0;finesseStart=0;distributionCharge=null;});

/* Remaining milestone: validate roster and kit data before selection. */
const remainingTeamAudit=()=>Array.from(d5Teams,club=>{const rows=ofRoster(club),kit=clubKitDetails[club],issues=[];if(rows.length<11)issues.push('Missing players');if(!rows.some(p=>p.position==='GK'))issues.push('Missing goalkeeper');if(new Set(rows.map(p=>p.number)).size!==rows.length)issues.push('Duplicate shirt numbers');if(!kit?.home||!kit?.away)issues.push('Missing kit');return {club,players:rows.length,issues,officialAccuracy:'unverified'};});
window.ofTeamAudit=remainingTeamAudit;

/* Day 5 integration: release input on interrupted touch and reset match-local state. */
function clearInterruptedInput(){cancelChallenge();heldMovement.clear();heldSprint=false;vx=vy=0;chargeStart=0;finesseStart=0;distributionCharge=null;}
window.addEventListener('pointercancel',clearInterruptedInput);
window.addEventListener('pagehide',clearInterruptedInput);
const batchOneReset=resetMatch;
resetMatch=function(){clearInterruptedInput();statsFrameTime=0;autoRecent=[];autoPassTarget=-1;autoCarryUntil=0;return batchOneReset();};

/* Batch 1: persistent idle-play preference and safe input lifecycle. */
let batch1AutoEnabled=true;
try{batch1AutoEnabled=localStorage.getItem('ofIdleAutoV2')!=='false';}catch(e){}
const batch1Settings=document.getElementById('ofSettings');
if(batch1Settings){
 const label=document.createElement('label'),toggle=document.createElement('input');
 toggle.type='checkbox';toggle.checked=batch1AutoEnabled;
 label.append(toggle,document.createTextNode(' Auto play after 7 seconds of inactivity'));
 toggle.addEventListener('change',()=>{batch1AutoEnabled=toggle.checked;autoManual();try{localStorage.setItem('ofIdleAutoV2',String(batch1AutoEnabled));}catch(e){}});
 batch1Settings.append(label);
}
document.addEventListener('visibilitychange',()=>{if(document.hidden){clearInterruptedInput();autoPointers.clear();autoManual();}});
const batch1SwitchControl=updateControl;
updateControl=function(now){const previous=activePlayer;const result=batch1SwitchControl(now);if(previous!==activePlayer){vx=vy=0;}return result;};
const batch1ResetState=resetMatch;
resetMatch=function(){b3ManualUntil=0;motionUntil.clear();markingState.side=null;markingState.press=-1;markingState.pairs.clear();nextSkill=0;skillDirection=1;return batch1ResetState();};

/* Day 6: directional feints with cooldown and physical ball displacement. */
function performDay6Skill(){
 const i=activePlayer,p=players[i],now=performance.now();
 if(!p||p.dismissed||!i||paused||flight||restartMode||kickoffSide||possession!=='home'||distanceToBall(p)>2.8||now<nextSkill||stamina<8)return;
 const dy=Number(aim[1])||0,dx=Number(aim[0])||(dy?0:1),len=Math.hypot(dx,dy);
 const fx=dx/len,fy=dy/len,x=p.x,y=p.y,bx=ballPos.x,by=ballPos.y;
 const roll=skillDirection<0;
 const side=players.slice(11).filter(q=>!q.dismissed).reduce((best,q)=>{
  const d=Math.hypot(q.x-x,q.y-y);
  return d<best.d?{d,sign:Math.sign((q.x-x)*fy-(q.y-y)*fx)||best.sign}:best;
 },{d:5,sign:skillDirection}).sign;
 const target=(forward,lateral)=>[
  Math.max(1,Math.min(99,x+fx*forward-fy*lateral*side)),
  Math.max(3,Math.min(97,y+fy*forward+fx*lateral*side))];
 const blocked=([a,b])=>players.slice(11).some(q=>!q.dismissed&&Math.hypot(q.x-a,q.y-b)<.8);
 if(blocked(target(1.55,1.17))){say('Skill blocked — try another direction');return;}
 skillDirection*=-1;
 nextSkill=now+850;stamina-=5;controlGrace=now+410;
 const skill=p.skill={start:now,side,roll,yaw:Math.atan2(fx,fy),duration:roll?520:600};
 const smooth=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v)};
 function step(time){
  if(p.skill!==skill)return;
  if(paused||flight||restartMode||kickoffSide||players[i]!==p||activePlayer!==i||possession!=='home'||p.dismissed){delete p.skill;return;}
  const t=Math.max(0,Math.min(1,(time-now)/skill.duration));
  const plant=Math.sin(Math.PI*smooth(t/.58)),exit=smooth((t-.40)/.60);
  const pos=target(.28*smooth(t/.46)+1.27*exit,1.17*exit-.23*plant);
  if(blocked(pos)){delete p.skill;return;}
  place(i,...pos);
  const touch=smooth((t-(roll?.16:.39))/(roll?.56:.28));
  const [a,b]=target(.61+.46*touch+1.14*exit-(roll?.26*plant:0),1.17*touch);
  const gather=smooth(t/.19);
  moveBall(bx+(a-bx)*gather,by+(b-by)*gather);
  if(t<1)requestAnimationFrame(step);else delete p.skill;
 }
 requestAnimationFrame(step);
 say(roll?'Sole roll and cut!':'Step-over and burst!');
}


/* Day 6 extra polish: safe passing lanes, progressive outlets and repeat-pass avoidance. */
let day6LastOutlet=null;
function day6SelectOutlet(from,through){
 const p=players[from];if(!p)return -1;
 const opponents=players.slice(11).filter(o=>o&&!o.dismissed);let best=-Infinity,index=-1;
 for(let i=0;i<11;i++){const q=players[i];if(!q||q.dismissed||i===from||(autoPlaying&&offsideAt(p,q,"home")))continue;
 const tx=through&&i!==0?Math.min(94,q.x+10):q.x,ty=q.y;
 if(through&&(i===0||tx<ballPos.x+3||offsideAt(p,q,"home")))continue;
 const d=Math.hypot((tx-p.x)*1.05,(ty-p.y)*.68);if(d<.7)continue;
 const lane=Math.min(12,...opponents.map(o=>b3SegmentDistance(o,p.x,p.y,tx,ty)));
 const space=Math.min(12,...opponents.map(o=>Math.hypot((o.x-tx)*1.05,(o.y-ty)*.68)));
 const reverse=day6LastOutlet&&day6LastOutlet.from===i&&day6LastOutlet.to===from&&performance.now()-day6LastOutlet.at<3500;
 const value=lane*2.4+space*1.1+(tx-p.x)*(through?.55:.25)-Math.abs(d-(through?22:13))*.35-(reverse?100:0)-(i===0?5:0);
 if(value>best){best=value;index=i;}}
 return index;
}
const day6OutletPass=pass;pass=function(through=false){const before=flight;const result=day6OutletPass(through);if(flight!==before)window.dispatchEvent(new CustomEvent('match-sound',{detail:'pass'}));if(flight&&flight!==before&&flight.kind==="pass"&&flight.side==="home"&&Number.isInteger(flight.to))day6LastOutlet={from:flight.from,to:flight.to,at:performance.now()};return result;};
const day6OutletReset=resetMatch;resetMatch=function(){day6LastOutlet=null;return day6OutletReset();};

/* Match recording: independent WebGL replay, never mutates live match state. */
(()=> {
 const frames=[];let last=0,playing=false,raf=0;
 const panel=document.createElement("details");panel.className="card";
 panel.innerHTML='<summary>Match replay centre</summary><canvas width="640" height="410" style="width:100%;max-width:640px"></canvas><div class="toolbar"><button type="button">Play replay</button><button type="button">Stop</button><select aria-label="Replay speed"><option value="1">1×</option><option value="0.5">0.5×</option><option value="2">2×</option></select></div><input type="range" min="0" max="0" value="0" aria-label="Replay timeline" style="width:100%"><p aria-live="polite"></p>';
 document.getElementById("match").append(panel);
 const canvas=panel.querySelector("canvas"),slider=panel.querySelector("input"),buttons=panel.querySelectorAll("button"),status=panel.querySelector("p"),speed=panel.querySelector("select");

 let view=null,loading=null,selected=0;
 const cameraSelect=document.createElement("select");cameraSelect.setAttribute("aria-label","Replay camera");for(const [value,label] of [["broadcast","Broadcast"],["follow","Ball follow"],["behind","Behind goal"]])cameraSelect.add(new Option(label,value));panel.querySelector(".toolbar").append(cameraSelect);
 function init(){if(loading)return loading;loading=import("../assets/vendor/three/build/three.module.min.js").then(T=>{
 const renderer=new T.WebGLRenderer({canvas,antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.setSize(640,410,false);
 const scene=new T.Scene();scene.background=new T.Color(0x152b40);const camera=new T.PerspectiveCamera(48,640/410,.1,350);
 scene.add(new T.HemisphereLight(0xffffff,0x52634a,2));const sun=new T.DirectionalLight(0xffffff,2);sun.position.set(-25,60,30);scene.add(sun);
 const mat=c=>new T.MeshStandardMaterial({color:c});const white=mat(0xffffff),grass=[mat(0x247343),mat(0x2b804a)],skin=mat(0xc38b62),boots=mat(0x181818);
 function mesh(g,m,x,y,z,parent=scene){const o=new T.Mesh(g,m);o.position.set(x,y,z);parent.add(o);return o;}
 for(let n=0;n<10;n++)mesh(new T.BoxGeometry(10.5,.2,68),grass[n%2],-47.25+n*10.5,-.12,0);
 function line(x,z,w,d){mesh(new T.BoxGeometry(w,.025,d),white,x,.012,z);}
 line(0,-34,105,.12);line(0,34,105,.12);line(-52.5,0,.12,68);line(52.5,0,.12,68);line(0,0,.12,68);
 const ring=mesh(new T.RingGeometry(9.08,9.2,64),new T.MeshBasicMaterial({color:0xffffff,side:T.DoubleSide}),0,.03,0);ring.rotation.x=-Math.PI/2;
 for(const sign of [-1,1]){for(const [depth,width] of [[16.5,40.32],[5.5,18.32]]){line(sign*(52.5-depth),0,.12,width);line(sign*(52.5-depth/2),width/2,depth,.12);line(sign*(52.5-depth/2),-width/2,depth,.12);}for(const z of [-3.66,3.66])mesh(new T.BoxGeometry(.12,2.44,.12),white,sign*52.5,1.22,z);mesh(new T.BoxGeometry(.12,.12,7.44),white,sign*52.5,2.44,0);const net=new T.MeshBasicMaterial({color:0xffffff,wireframe:true,transparent:true,opacity:.3});mesh(new T.BoxGeometry(2,2.44,7.32,4,5,12),net,sign*53.5,1.22,0);}
 for(const z of [-40,40])for(let row=0;row<4;row++)mesh(new T.BoxGeometry(112,1.2,2.5),mat(row%2?0x42566d:0x263b50),0,.6+row*1.2,z+Math.sign(z)*row*2.5);
 const models=Array.from({length:22},(_,i)=>{const group=new T.Group();scene.add(group);const skin=mat(ofSkin(i)),shirt=mat(0xffffff),shorts=mat(0x222222);mesh(new T.BoxGeometry(.48,.65,.28),shirt,0,1.15,0,group);mesh(new T.SphereGeometry(.19,12,8),skin,0,1.69,0,group);const look=ofAppearance(i);if(look.style!=="bald")mesh(new T.SphereGeometry(.194,12,8,0,Math.PI*2,0,Math.PI*.48),mat(look.hair),0,1.72,0,group);group.scale.set(look.build,look.height,look.build);const limbs=[];for(const sign of [-1,1]){const leg=new T.Group();leg.position.set(sign*.13,.85,0);group.add(leg);mesh(new T.BoxGeometry(.19,.36,.2),shorts,0,-.16,0,leg);mesh(new T.BoxGeometry(.13,.35,.14),skin,0,-.49,0,leg);mesh(new T.BoxGeometry(.17,.12,.27),boots,0,-.68,.05,leg);limbs.push(leg);const arm=new T.Group();arm.position.set(sign*.32,1.4,0);group.add(arm);mesh(new T.BoxGeometry(.16,.25,.17),shirt,0,-.1,0,arm);mesh(new T.BoxGeometry(.12,.3,.13),skin,0,-.34,0,arm);limbs.push(arm);}return {group,shirt,shorts,limbs};});
 const ballModel=mesh(new T.SphereGeometry(.22,16,12),white,0,.22,0);
 view={renderer,scene,camera,models,ballModel};draw(selected);
 }).catch(()=>{status.textContent="3D replay unavailable: WebGL or network connection failed.";loading=null;});return loading;}
 function draw(i){selected=i;const f=frames[i];if(!f)return;if(!view){init();return;}renderPose(f,frames[Math.max(0,i-1)]||f,i,cameraSelect.value);
 status.textContent="3D replay • "+f.seconds+"s • "+f.score.join(" – ")+" • "+f.note;}
 function renderPose(f,prev,i,angle){
 const {renderer,scene,camera,models,ballModel}=view;
 f.players.forEach((p,k)=>{const m=models[k],q=prev.players[k],dx=(p.x-q.x)*1.05,dz=(p.y-q.y)*.68; m.group.visible=!p.dismissed;m.group.position.set((p.x-50)*1.05,0,(p.y-50)*.68);m.shirt.color.set(f.colors[k<11?0:1][0]);m.shorts.color.set(f.colors[k<11?0:1][1]||"#222222");const moving=Math.hypot(dx,dz)>.04;if(moving)m.group.rotation.y=Math.atan2(dx,dz);const swing=moving?Math.sin(i*1.4)*.65:0;m.limbs.forEach((l,n)=>l.rotation.x=swing*(n===0||n===3?1:-1));});
 const bx=(f.ball.x-50)*1.05,bz=(f.ball.y-50)*.68;ballModel.position.set(bx,.22+f.height,bz);
 if(angle==="follow"){camera.position.set(bx-14,18,bz+25);camera.lookAt(bx,0,bz);}else if(angle==="behind"){const sign=bx>0?1:-1;camera.position.set(sign*65,15,0);camera.lookAt(bx,0,bz);}else{camera.position.set(bx*.35,57,68);camera.lookAt(bx*.35,0,0);}
 renderer.render(scene,camera);}
 window.prepareHighlightCamera=()=>init().then(()=>Boolean(view));
 window.drawHighlightCamera=(ctx,clip,index,angle)=>{
  const pose=sample=>({
   players:sample.p.map(([x,y,dismissed])=>({x,y,dismissed})),
   colors:sample.colors,ball:{x:sample.b[0],y:sample.b[1]},height:sample.height
  });
  if(!view||!clip[index].colors||view.renderer.getContext().isContextLost())return false;
  renderPose(pose(clip[index]),pose(clip[Math.max(0,index-1)]),index,angle);
  ctx.drawImage(canvas,0,0,ctx.canvas.width,ctx.canvas.height);
  return true;
 };
 cameraSelect.onchange=()=>draw(Number(slider.value));panel.addEventListener("toggle",()=>{if(panel.open)draw(Number(slider.value));else stop();});
 function stop(){playing=false;cancelAnimationFrame(raf);}
 slider.oninput=()=>{stop();draw(Number(slider.value));};buttons[1].onclick=stop;
 buttons[0].onclick=()=>{stop();if(!frames.length)return;playing=true;let start=performance.now(),base=Number(slider.value);if(base>=frames.length-1)base=0;const end=frames.length-1;function step(now){if(!playing)return;let i=Math.min(end,base+Math.floor((now-start)*Number(speed.value)/100));slider.value=i;draw(i);if(i<end)raf=requestAnimationFrame(step);else stop();}raf=requestAnimationFrame(step);};
 const reset=resetMatch;resetMatch=function(){stop();frames.length=0;slider.max=slider.value=0;status.textContent="Recording new match";return reset();};
 function record(now){if(now-last>=100&&!paused&&document.getElementById("match").classList.contains("active")&&players.length===22){last=now;frames.push({players:players.map(p=>({x:p.x,y:p.y,team:p.team,dismissed:!!p.dismissed})),ball:{...ballPos},height:Math.max(0,Number(flight?.height)||0),colors:[palette(homeClub,kits.home),palette(awayClub,kits.away)],score:[...score],seconds,note:document.getElementById("commentary").textContent});if(frames.length>18000)frames.shift();slider.max=frames.length-1;}requestAnimationFrame(record);}requestAnimationFrame(record);
})();

/* Opponent decision engine: evaluate passing, carrying and shooting against the actual defensive shape. */
let day7AI={carrier:-1,until:0,target:null,lastPass:null};
// The visitor can steer, pass and shoot. Gaps in input return control to AI.
let visitorMask=0,visitorAction=0,visitorUntil=0;
window.visitorControl=(mask,prior=0)=>{
 visitorMask=mask&15;
 visitorAction|=mask&~prior&48;
 visitorUntil=performance.now()+550;
 if(!mask)visitorAction=0;
};
window.addEventListener('of-reset',()=>window.visitorControl(0));
function visitorAttack(p,i,now,dt){
 if(!exhibition26||performance.now()>visitorUntil||(!visitorMask&&!visitorAction))return false;
 const x=Number(!!(visitorMask&4))-Number(!!(visitorMask&1));
 const y=Number(!!(visitorMask&8))-Number(!!(visitorMask&2));
 const action=visitorAction;visitorAction=0;
 if(action&32){
  animateMove(i,'ofKick');
  flight={kind:'shot',x:ballPos.x,y:ballPos.y,targetY:50+y*4,side:'away',
   awardShooter:i,elapsed:0,duration:Math.max(.25,Math.hypot(p.x,p.y-50)/55),
   power:.78,arc:p.x>17?1.4:.6,endHeight:.65};
  window.dispatchEvent(new CustomEvent('match-sound',{detail:'kick'}));
  return true;
 }
 if(action&16){
  let k=-1,best=-Infinity;
  for(let j=12;j<22;j++){
   if(i===j||players[j].dismissed)continue;
   const q=players[j],dx=q.x-p.x,dy=q.y-p.y,d=Math.hypot(dx,dy)||1;
   const value=((x||(!y?-1:0))*dx+y*dy)/d-d/80;
   if(value>best){k=j;best=value}
  }
  if(k>=0){
   const q=players[k];awardRows[i].passes++;
   flight={kind:'pass',side:'away',from:i,to:k,offsideReceiver:offsideAt(p,q,'away'),
    x:ballPos.x,y:ballPos.y,tx:q.x,ty:q.y,elapsed:0,duration:Math.max(.28,Math.hypot(q.x-p.x,q.y-p.y)/35),targeted:true};
   animateMove(i,'ofKick');return true;
  }
 }
 chase(i,Math.max(1,Math.min(99,p.x+x*7)),Math.max(2,Math.min(98,p.y+y*7)),dt);
 moveBall(p.x-.55,p.y);
 return true;
}
function day7OpponentAttack(now,dt){
 if(awayCarrier<11||awayCarrier>21||!players[awayCarrier]||players[awayCarrier].dismissed){awayCarrier=players.map((p,i)=>({p,i})).filter(o=>o.i>=11&&!o.p.dismissed).sort((a,b)=>distanceToBall(a.p)-distanceToBall(b.p))[0]?.i??-1;if(awayCarrier<0){possession='loose';return;}}
 const i=awayCarrier,p=players[i],def=players.slice(0,11),outfield=def.slice(1).filter(o=>!o.dismissed);
 if(!p||!def[0])return;
 if(visitorAttack(p,i,now,dt))return;
 const quality=opponentQuality(),space=q=>Math.min(...outfield.map(o=>Math.hypot(o.x-q.x,o.y-q.y)));
 const lane=(a,b)=>Math.min(...outfield.map(o=>b3SegmentDistance(o,a.x,a.y,b.x,b.y)));
 const pressure=space(p),distance=Math.hypot(p.x*1.05,(p.y-50)*.68);
 if(day7AI.carrier!==i){day7AI.carrier=i;day7AI.until=0;day7AI.target=null;}
 if(now>=day7AI.until){
 day7AI.until=now+Math.round(420-220*quality);
 let best={kind:"carry",value:-Infinity};
 for(const dx of [-10,-5,0,4])for(const dy of [-12,-6,0,6,12]){
 const q={x:Math.max(4,Math.min(96,p.x+dx)),y:Math.max(5,Math.min(95,p.y+dy))};
 if(Math.hypot(q.x-p.x,q.y-p.y)<2)continue;
 const value= -dx*.85+Math.min(12,space(q))*1.25+Math.min(5,lane(p,q))*1.4-Math.abs(q.y-50)*.07-(pressure<3&&dx<0?3:0);
 if(value>best.value)best={kind:"carry",value,q};
 }
 if(now>=nextAIPass)for(let k=11;k<22;k++){
 const q=players[k];if(k===i||!q||q.dismissed||offsideAt(p,q,"away"))continue;
 const d=Math.hypot(q.x-p.x,q.y-p.y),clear=lane(p,q),gap=space(q);
 if(d<4||d>48||clear<1.15||gap<1.8)continue;
 const reverse=day7AI.lastPass&&day7AI.lastPass.from===k&&day7AI.lastPass.to===i&&now-day7AI.lastPass.at<4000;
 const value=(p.x-q.x)*.85+Math.min(12,gap)*1.35+Math.min(8,clear)*1.65-d*.23+(pressure<5?7:0)-(reverse?18:0)-(k===11?10:0);
 if(value>best.value)best={kind:"pass",value,k,q};
 }
 if(i!==11&&distance<36&&Math.abs(p.y-50)<30){
 for(const y of [46,48,50,52,54]){
 const q={x:0,y},clear=lane(p,q),keeperGap=Math.abs(def[0].y-y);
 const value=39-distance*.85+Math.min(6,clear)*2+keeperGap*.65+quality*8+(pressure<3?2:0);
 if(clear>1.05&&value>best.value)best={kind:"shot",value,y};
 }}
 if(best.kind==="pass"){
 const q=best.q,k=best.k;nextAIPass=now+Math.round(1050-350*quality);day7AI.lastPass={from:i,to:k,at:now};
 if(awardRows[i])awardRows[i].passes++;
 animateMove(i,"ofKick");flight={kind:"pass",side:"away",from:i,to:k,offsideReceiver:offsideAt(p,q,"away"),x:ballPos.x,y:ballPos.y,tx:q.x,ty:q.y,elapsed:0,duration:Math.max(.28,Math.hypot(q.x-ballPos.x,q.y-ballPos.y)/(20+quality*8+d5Attr(i,"PAS")*.15)),targeted:true};say("Opponent builds through an open passing lane.");return;
 }
 if(best.kind==="shot"){
 const power=Math.max(.35,Math.min(.95,d5Attr(i,"SHO")/100)),error=(Math.random()-.5)*(2+8*(1-d5Attr(i,"SHO")/100)+3*(1-quality));
 animateMove(i,"ofKick");flight={kind:"shot",x:ballPos.x,y:ballPos.y,targetY:best.y+error,side:"away",awardShooter:i,elapsed:0,duration:Math.max(.22,distance/(42+power*30)),power,arc:distance>17?1.4:.6,endHeight:.3+quality*.6};say("Opponent shoots toward the open side!");return;
 }
 day7AI.target=best.q||{x:Math.max(4,p.x-5),y:50};
 }
 const q=day7AI.target||p;
 // Shield the ball on the side away from the nearest challenge.
 const marker=outfield.reduce((best,d)=>!best||distanceToBall(d)<distanceToBall(best)?d:best,null);
 const evade=marker && pressure<5 ? Math.sign(p.y-marker.y || 50-p.y || 1)*(5-pressure) : 0;
 const skill=d5Attr(i,"DRI")/100;
 chase(i,q.x,pressureClamp(q.y+evade*skill,4,96),dt*(.75+quality*.4));
 moveBall(p.x-.55,p.y+evade*.12);
}
const day7ResetAI=resetMatch;resetMatch=function(){day7AI={carrier:-1,until:0,target:null,lastPass:null};markingState.side=null;markingState.at=0;markingState.press=-1;markingState.cover=-1;markingState.pairs.clear();attackingRuns.side=null;attackingRuns.until=0;attackingRuns.targets.clear();nextAIPass=0;return day7ResetAI();};

/* Attribute effects are applied to both teams; goalkeeper-specific values map to general skills. */
const attributeAliases={PAC:'SPD',DRI:'HAN',PAS:'KIC',DEF:'REF',PHY:'DIV',SHO:'KIC'};
function matchAttribute(i,key){const a=players[i]?.attributes;const v=a?.[key]??a?.[attributeAliases[key]]??80;return Math.max(25,Math.min(99,Number.isFinite(v)?v:80));}
const attributeChase=chase;
chase=function(i,x,y,dt){const p=players[i];if(!p)return;const energy=p.matchEnergy??100;return attributeChase(i,x,y,dt*(.72+.28*energy/100));};
let attributeLastTime=0,attributePositions=[];
function attributeFitnessFrame(now){
 requestAnimationFrame(attributeFitnessFrame);
 const dt=Math.min(.1,Math.max(0,(now-attributeLastTime)/1000||0));attributeLastTime=now;
 if(paused||restartMode||kickoffSide||players.length!==22||seconds>=matchDuration||!document.getElementById("match").classList.contains("active")){attributePositions=[];return;}
 players.forEach((p,i)=>{const old=attributePositions[i],speed=old&&dt>0?Math.hypot((p.x-old.x)*1.05,(p.y-old.y)*.68)/dt:0;attributePositions[i]={x:p.x,y:p.y};const phy=matchAttribute(i,"PHY");p.matchEnergy=Math.max(20,Math.min(100,(p.matchEnergy??100)+dt*(speed>8?-(speed-7)*(.18+(100-phy)*.005):.8+phy*.012)));});
}
requestAnimationFrame(attributeFitnessFrame);
const attributeReset=resetMatch;resetMatch=function(){const result=attributeReset();attributePositions=[];players.forEach(p=>p.matchEnergy=100);return result;};

/* Continuous body contacts: swept movement plus symmetric overlap correction. */
function bodyContactMove(i,oldX,oldY){
 const p=players[i];if(!p||paused||restartMode||kickoffSide||training)return;
 const dx=(p.x-oldX)*1.05,dy=(p.y-oldY)*.68,len=Math.hypot(dx,dy);if(len<.001)return;
 let stop=1,normal=null;
 for(let j=0;j<players.length;j++){if(j===i)continue;const q=players[j],x=(oldX-q.x)*1.05,y=(oldY-q.y)*.68,R=.78;
 const b=x*dx+y*dy,c=x*x+y*y-R*R;if(b>=0)continue;
 if(c<=0){if(0<stop){stop=0;const d=Math.hypot(x,y)||1;normal=[x/d,y/d];}continue;}
 const disc=b*b-len*len*c;if(disc<0)continue;const t=(-b-Math.sqrt(disc))/(len*len);
 if(t>=0&&t<stop){stop=t;const nx=x+dx*t,ny=y+dy*t,d=Math.hypot(nx,ny)||1;normal=[nx/d,ny/d];}
 }
 if(!normal)return;
 const t=Math.max(0,stop-.015),rx=dx*(1-t),ry=dy*(1-t),dot=Math.min(0,rx*normal[0]+ry*normal[1]);
 p.x=pressureClamp(oldX+(dx*t+(rx-dot*normal[0])*.65)/1.05,1,99);
 p.y=pressureClamp(oldY+(dy*t+(ry-dot*normal[1])*.65)/.68,3,97);paintPlayer(i);
}
const bodyChase=chase;chase=function(i,x,y,dt){const p=players[i];if(!p)return;const ox=p.x,oy=p.y;const result=bodyChase(i,x,y,dt);bodyContactMove(i,ox,oy);return result;};
const bodyMove=movePlayer;movePlayer=function(dx,dy){const i=activePlayer,p=players[i];if(!p)return bodyMove(dx,dy);const ox=p.x,oy=p.y;const result=bodyMove(dx,dy);const beforeX=p.x,beforeY=p.y;bodyContactMove(i,ox,oy);if(!flight&&!restartMode&&possession==='home'&&i===activePlayer&&Math.hypot(ballPos.x-beforeX,ballPos.y-beforeY)<3)moveBall(ballPos.x+p.x-beforeX,ballPos.y+p.y-beforeY);return result;};
function bodySeparationFrame(){
 requestAnimationFrame(bodySeparationFrame);
 if(paused||restartMode||kickoffSide||training||players.length!==22||seconds>=matchDuration||!document.getElementById("match").classList.contains("active"))return;
 const carrier=flight?-1:possession==='home'?activePlayer:possession==='away'?awayCarrier:-1;
 const bx=players[carrier]?.x,by=players[carrier]?.y;
 for(let pass=0;pass<2;pass++)for(let i=0;i<22;i++)for(let j=i+1;j<22;j++){
 const p=players[i],q=players[j];if(p.dismissed||q.dismissed)continue;const dx=(q.x-p.x)*1.05,dy=(q.y-p.y)*.68,d=Math.hypot(dx,dy);if(d>=.78)continue;
 const angle=d>.001?Math.atan2(dy,dx):(i+j)*2.39996,nx=Math.cos(angle),ny=Math.sin(angle),depth=Math.min(.35,.78-d);
 const a=1/(50+matchAttribute(i,'PHY')),b=1/(50+matchAttribute(j,'PHY'));
 for(const [k,sign,w] of [[i,-1,a/(a+b)],[j,1,b/(a+b)]]){const v=players[k];v.x=pressureClamp(v.x+sign*nx*depth*w/1.05,1,99);v.y=pressureClamp(v.y+sign*ny*depth*w/.68,3,97);paintPlayer(k);}
 }
 if(carrier>=0&&Math.hypot(ballPos.x-bx,ballPos.y-by)<3)moveBall(ballPos.x+players[carrier].x-bx,ballPos.y+players[carrier].y-by);
}
requestAnimationFrame(bodySeparationFrame);

/* Day 8: contact-based fouls and free-kick restarts for both sides. */
let matchFoul=null,freeKickState=null,lastChallengeAt=0;
function takeDirectFreeKick(power){
 if(restartMode!=='free'||!freeKickState||paused||performance.now()<restartTime)return;
 const f=freeKickState,home=f.side==='home',goalX=home?100:0;
 if(f.indirect){distributeRestart();return;}
 power=Math.max(.15,Math.min(1,power));
 const dx=Math.max(.2,Math.abs(aim[0])/(Math.hypot(...aim)||1)),dy=aim[1]/(Math.hypot(...aim)||1);
 const targetY=home?Math.max(0,Math.min(100,f.y+dy/dx*Math.abs(goalX-f.x))):50;
 restartMode=null;freeKickState=null;distributionCharge=null;
 flight={kind:'shot',side:f.side,x:f.x,y:f.y,targetY,power,awardShooter:f.victim,elapsed:0,duration:Math.max(.3,Math.abs(goalX-f.x)/(22+power*45)),arc:3+power*3,endHeight:.6+power*.6,height:0,curve:0};
 if(home)stats.shots++;say('DIRECT FREE KICK — Shot on goal!');
}

function refereeWhistle(){
 window.dispatchEvent(new CustomEvent('match-sound',{detail:'whistle'}));
}
function matchChallengeFoul(defender,victim){
 const d=players[defender],v=players[victim];if(!d||!v||d.dismissed||v.dismissed||d.team===v.team||possession!==v.team||training||paused||restartMode||flight||kickoffSide)return false;
 const now=performance.now(),dir=v.team==='home'?1:-1,behind=(d.x-v.x)*dir<-.45,dist=Math.hypot((d.x-v.x)*1.05,(d.y-v.y)*.68);
 const ballDist=Math.hypot((d.x-ballPos.x)*1.05,(d.y-ballPos.y)*.68);
 const victimBallDist=Math.hypot((v.x-ballPos.x)*1.05,(v.y-ballPos.y)*.68);
 // No contact or no nearby ball carrier: no foul from this tackle attempt.
 if(dist>3.2||victimBallDist>3.5)return false;
 const ballFirst=ballDist+.35<dist;
 const late=ballDist>dist+.45;
 // A close, ball-first challenge from the front or side is clean.
 if(ballFirst&&!behind&&ballDist<=1.6)return false;
 const risk=Math.max(.015,Math.min(.85,.06+(challengePower>.85?.4:0)+(behind?.28:0)+(100-d5Attr(defender,'DEF'))/300+(late?.28:0)+(dist>1.5?.08:0)-(ballFirst?.28:0)));
 if(Math.random()>=risk)return false;
 refereeWhistle();
 matchFoul={defender,victim,side:v.team,x:v.x,y:v.y,behind,late,ballFirst,contactDistance:dist,severity:risk,at:now};
 const f=matchFoul;if(inMatchPenaltyArea(f)||Math.abs(f.x-(f.side==='home'?84.2857:15.7143))<1.2){reviewMatchIncident('PENALTY CHECK',()=>{if(inMatchPenaltyArea(f))startMatchPenalty(f);else startMatchFreeKick(f);disciplineFoul(f);return inMatchPenaltyArea(f)?'PENALTY AWARDED':'FREE KICK — outside area';});}else{startMatchFreeKick(f);disciplineFoul(f);}return true;
}
function startMatchFreeKick(f){
 const x=Math.max(2,Math.min(98,f.x)),y=Math.max(3,Math.min(97,f.y));
 possession=f.side;flight=null;restartMode='free';restartTime=performance.now()+1800;
 if(f.side==='home')activePlayer=f.victim;else awayCarrier=f.victim;
 place(f.victim,x,y);moveBall(x,y);freeKickState={...f,x,y};markControlledPlayer();say('FOUL — '+(f.side==='home'?'Your free kick. Hold K to shoot or J to pass.':'Opponent free kick.'));
}
const foulTackle=tackle;
tackle=function(){if(training||paused||restartMode||flight||kickoffSide||possession!=='away')return foulTackle();const now=performance.now();if(now-lastChallengeAt<450)return;lastChallengeAt=now;if(!matchChallengeFoul(activePlayer,awayCarrier)){const before=possession;const result=foulTackle();if(before==='away'&&possession==='home')say('CLEAN TACKLE — Good job! Play on.');return result;}};
const foulRestartFrame=restartFrame;
restartFrame=function(now,dt){
 if(restartMode!=='free'||!freeKickState)return foulRestartFrame(now,dt);
 const f=freeKickState,dir=f.side==='home'?1:-1,defenders=players.map((p,i)=>({p,i})).filter(o=>o.p.team!==f.side&&!o.p.dismissed&&o.i%11!==0).sort((a,b)=>Math.hypot(a.p.x-f.x,a.p.y-f.y)-Math.hypot(b.p.x-f.x,b.p.y-f.y));
 const wall=Math.abs((dir>0?100:0)-f.x)<35?3:1;
 defenders.slice(0,wall).forEach((o,j)=>chase(o.i,Math.max(2,Math.min(98,f.x+dir*(9.15/(1.05*pitchRatio)))),Math.max(3,Math.min(97,f.y+(j-(wall-1)/2)*3)),dt));
 for(let i=0;i<22;i++){if(players[i].dismissed||i===f.victim||defenders.slice(0,wall).some(o=>o.i===i))continue;const p=players[i];if(p.team!==f.side&&Math.hypot((p.x-f.x)*1.05*pitchRatio,(p.y-f.y)*.68*pitchRatio)<9.15){const dx=p.x-f.x,dy=p.y-f.y,len=Math.hypot(dx*1.05*pitchRatio,dy*.68*pitchRatio)||1;chase(i,Math.max(0,Math.min(100,f.x+(dx||dir)*10/len)),Math.max(0,Math.min(100,f.y+dy*10/len)),dt);}}
 if(f.side==='away'&&now>=restartTime)distributeRestart();
};
const foulDistribution=distributeRestart;
distributeRestart=function(){
 if(restartMode!=='free'||!freeKickState)return foulDistribution();
 const f=freeKickState;if(performance.now()<restartTime)return;
 const options=players.map((p,i)=>({p,i})).filter(o=>o.p.team===f.side&&!o.p.dismissed&&o.i!==f.victim&&o.i%11!==0);
 options.sort((a,b)=>Math.abs(Math.hypot(a.p.x-f.x,a.p.y-f.y)-16)-Math.abs(Math.hypot(b.p.x-f.x,b.p.y-f.y)-16));
 const q=options[0];if(!q)return;restartMode=null;freeKickState=null;
 flight={kind:'pass',side:f.side,from:f.victim,to:q.i,offsideReceiver:offsideAt(players[f.victim],q.p,f.side),x:f.x,y:f.y,tx:q.p.x,ty:q.p.y,elapsed:0,duration:Math.max(.45,Math.hypot(q.p.x-f.x,q.p.y-f.y)/26),targeted:true,arc:.35};say('Free kick taken!');
};
const foulReset=resetMatch;resetMatch=function(){matchFoul=null;freeKickState=null;lastChallengeAt=0;return foulReset();};

/* Match discipline: persistent bookings and dismissal without changing roster indices. */
let disciplineCards=Array(22).fill(0),cardEvent=null;
const cardNotice=document.createElement('div');cardNotice.style.cssText='position:absolute;top:14%;left:max(8px,env(safe-area-inset-left));max-width:46%;z-index:85;background:#101827;color:white;padding:12px 18px;border-radius:8px;font:bold 16px system-ui;display:none;pointer-events:none';cardNotice.setAttribute('role','status');document.getElementById('field').append(cardNotice);
// Persistent booking summary, separate from the temporary referee notification.
const bookingSummary=document.createElement('div');
bookingSummary.style.cssText='padding:8px 12px;margin:8px 0;background:#172342;border-radius:8px;color:#ffe17a;font:600 12px system-ui';
bookingSummary.setAttribute('aria-live','polite');
cardNotice.before(bookingSummary);
function renderBookings(){
 const booked=disciplineCards.map((n,i)=>({n,i})).filter(o=>o.n>0);
 bookingSummary.hidden=!booked.length;
 bookingSummary.textContent=booked.length?'DISCIPLINE | '+booked.map(({i,n})=>(n>=2?'RED: ':'YELLOW: ')+(i<11?homeClub:awayClub)+' #'+bigIdentity(i).number+' '+bigIdentity(i).name).join(' · ')+' | Players: '+players.slice(0,11).filter(p=>!p.dismissed).length+' vs '+players.slice(11).filter(p=>!p.dismissed).length:'';
}
bookingSummary.hidden=true;
// Keeper physics uses slots 0 and 11. Move a live defender into that slot,
// carrying their identity, statistics and bookings. Never restore a sent-off player.
function replaceDismissedKeeper(slot){
 const sub=players.findIndex((p,i)=>i>slot&&i<slot+11&&!p.dismissed);
 if(sub<0)return;
 const side=slot===0?'home':'away',xi=nationalXI[side];
 for(const list of [players,awardRows,disciplineCards]){
  [list[slot],list[sub]]=[list[sub],list[slot]];
 }
 if(xi[0]&&xi[sub-slot]){
  [xi[0],xi[sub-slot]]=[{...xi[sub-slot],position:'GK'},xi[0]];
 }
 if(activePlayer===sub)activePlayer=ofLivePlayer('home',sub);
 if(awayCarrier===sub)awayCarrier=ofLivePlayer('away',sub);
 cardEvent.i=sub;
 place(slot,slot===0?3:97,50);
 paintNationalPlayer(slot);
 paintPlayer(slot);paintPlayer(sub);
 cardNotice.textContent+=' · New keeper #'+bigIdentity(slot).number;
}
function disciplineFoul(f){
 const i=f.defender,p=players[i];if(!p||p.dismissed)return;
 const serious=f.behind&&f.late&&!f.ballFirst&&f.contactDistance<=1.35;if(serious&&!f.cardReviewed){reviewMatchIncident('RED CARD CHECK',()=>{f.cardReviewed=true;f.forceRed=true;disciplineFoul(f);return 'RED CARD CONFIRMED';});return;}
 const booked=f.forceRed||serious||f.behind||f.severity>.34;if(!booked)return;
 const directRed=!!(serious||f.forceRed),secondYellow=!directRed&&disciplineCards[i]===1;
 disciplineCards[i]=directRed||secondYellow?2:1;const red=directRed||secondYellow;
 cardEvent={i,red,secondYellow,directRed,at:performance.now(),x:f.x,y:f.y};if(!training){if(!directRed)ofRecordMatchEvent("yellow",i<11?"home":"away",i,false);if(red)ofRecordMatchEvent("red",i<11?"home":"away",i,false);}
 const e=bigIdentity(i);cardNotice.textContent=(secondYellow?'🟨 SECOND YELLOW → 🟥 RED CARD':red?'🟥 RED CARD':'🟨 YELLOW CARD')+' — '+(i<11?homeClub:awayClub)+' #'+e.number+' '+e.name;cardNotice.style.display='block';restartTime=Math.max(restartTime,performance.now()+2600);
 if(red){p.dismissalExit={x:p.x,y:p.y,at:performance.now()};p.dismissed=true;p.x=i<11?-100:200;p.y=-100;const el=document.getElementById('p'+i);if(el)el.style.display='none';if(activePlayer===i)activePlayer=players.findIndex((q,j)=>j<11&&!q.dismissed&&j!==0);if(awayCarrier===i)awayCarrier=players.findIndex((q,j)=>j>11&&!q.dismissed);markControlledPlayer();}
 if(red&&(i===0||i===11))replaceDismissedKeeper(i);
 renderBookings();
 say(cardNotice.textContent);
}
const cardChase=chase;chase=function(i,x,y,dt){if(!players[i]?.dismissed)return cardChase(i,x,y,dt);};
const cardPaint=paintPlayer;paintPlayer=function(i){const el=document.getElementById('p'+i);if(players[i]?.dismissed){if(el)el.style.display='none';return;}if(el)el.style.display='';return cardPaint(i);};
const cardReset=resetMatch;resetMatch=function(){disciplineCards.fill(0);renderBookings();cardEvent=null;cardNotice.style.display='none';for(const p of players){p.dismissed=false;delete p.dismissalExit;}return cardReset();};
function cardFrame(now){requestAnimationFrame(cardFrame);if(cardEvent&&now-cardEvent.at>2600)cardNotice.style.display='none';}
requestAnimationFrame(cardFrame);

/* Regulation penalty awards and live match penalty kicks. */
let matchPenalty=null;
const penaltyKeeperY=y=>Math.max(45.2,Math.min(54.8,y));
function inMatchPenaltyArea(f){return (f.side==='home'?f.x>=100-16.5/1.05:f.x<=16.5/1.05)&&Math.abs(f.y-50)<=20.16/.68;}
function startMatchPenalty(f){
 const home=f.side==='home',x=home?100-11/1.05:11/1.05,dir=home?1:-1;
 possession=f.side;flight=null;freeKickState=null;restartMode='penalty';restartTime=performance.now()+2400;
 matchPenalty={...f,x,y:50};if(home)activePlayer=f.victim;else awayCarrier=f.victim;
 place(f.victim,x-dir*1.4,50);place(home?11:0,home?99.7:.3,50);moveBall(x,50);
 markControlledPlayer();say(home?'PENALTY — aim and hold K to shoot':'PENALTY — opponent to shoot');
}
function takeMatchPenalty(power=.7){
 if(restartMode!=='penalty'||!matchPenalty||paused||performance.now()<restartTime)return;
 const f=matchPenalty,home=f.side==='home';power=Math.max(.15,Math.min(1,power));
 const targetY=50+(home?Math.max(-1,Math.min(1,(Number(aim[1])||0)/(Math.hypot(...aim)||1)))*4.6:(Math.random()-.5)*10);
 restartMode=null;matchPenalty=null;distributionCharge=null;
 flight={kind:'shot',side:f.side,x:f.x,y:50,targetY,power,awardShooter:f.victim,elapsed:0,duration:Math.max(.25,11/(20+power*35)),arc:.5+power*.5,endHeight:power*.9,height:0,curve:0,penalty:true};
 if(home)stats.shots++;say('Penalty struck!');
}
const penaltyRestartFrame=restartFrame;
restartFrame=function(now,dt){
 if(restartMode!=='penalty'||!matchPenalty)return penaltyRestartFrame(now,dt);
 const f=matchPenalty,home=f.side==='home',dir=home?1:-1,gk=home?11:0;
 if(!players[gk].dismissed)place(gk,home?99.7:.3,penaltyKeeperY(players[gk].y));
 for(let i=0;i<22;i++){if(i===gk||i===f.victim||players[i].dismissed)continue;const p=players[i],x=home?Math.min(p.x,78):Math.max(p.x,22),y=Math.max(5,Math.min(95,50+(i%11-5)*5));chase(i,x,y,dt);
 // Keep all outfield players behind the mark, outside the box and penalty arc.
 if(home?p.x>78:p.x<22)place(i,x,y);}
 if(!home&&now>=restartTime)takeMatchPenalty(.55+Math.random()*.35);
};
const penaltyDistribute=distributeRestart;distributeRestart=function(){if(restartMode==='penalty')return takeMatchPenalty(.65);return penaltyDistribute();};
const penaltyReset=resetMatch;resetMatch=function(){matchPenalty=null;return penaltyReset();};

/* VAR review state: freeze play, display incident, apply decision once. */
let varReview=null,varSerial=0;
const varPanel=document.createElement('div');varPanel.id='ofVAROverlay';varPanel.setAttribute('role','status');varPanel.setAttribute('aria-live','polite');varPanel.style.cssText='position:absolute;top:24%;left:50%;transform:translateX(-50%);z-index:60;background:#111c30;color:white;border:2px solid #e6c96a;border-radius:10px;padding:16px 24px;text-align:center;min-width:220px;display:none;pointer-events:none';document.getElementById('field').append(varPanel);
function reviewMatchIncident(kind,decision){
 if(training){decision();return;}
 const token=++varSerial,epoch=goalEpoch,wasPaused=paused;paused=true;
 varReview=Object.freeze({kind,at:performance.now(),x:ballPos.x,y:ballPos.y});
 varPanel.animate?.([{opacity:.35},{opacity:1}],{duration:450});
 varPanel.textContent='VAR • '+kind+' — Reviewing incident…';pauseBtn.textContent='VAR CHECK';varPanel.style.display='block';
 setTimeout(()=>{if(token!==varSerial||epoch!==goalEpoch||!document.getElementById('match').classList.contains('active')){if(token===varSerial){varReview=null;varPanel.style.display='none';if(epoch===goalEpoch){paused=wasPaused;pauseBtn.textContent=paused?'▶ RESUME':'Ⅱ PAUSE';}}return;}
 paused=wasPaused;pauseBtn.textContent=paused?'▶ RESUME':'Ⅱ PAUSE';varReview=null;const verdict=decision();if(token!==varSerial)return;varPanel.textContent='VAR • '+verdict;
 setTimeout(()=>{if(token===varSerial)varPanel.style.display='none';},1700);
 },1800);
}
const varReset=resetMatch;resetMatch=function(){varSerial++;varReview=null;varPanel.style.display='none';return varReset();};


/* Day 8 step 10: accessible, prioritized referee decision notifications. */
const refereeNotice=document.createElement('div');
refereeNotice.setAttribute('role','status');
refereeNotice.style.cssText='position:absolute;top:8px;left:50%;transform:translateX(-50%);z-index:40;max-width:90%;width:max-content;padding:10px 16px;border-radius:9px;background:#142033;color:white;font:700 14px system-ui;text-align:center;pointer-events:none;display:none;box-shadow:0 3px 12px #0006';
document.getElementById('field').append(refereeNotice);
let refereeNoticeUntil=0,refereeNoticePriority=0;
const refereeSay=say;
say=function(message){
 refereeSay(message);
 const t=String(message),u=t.toUpperCase();
 const rules=[[/RED CARD/, 'RED CARD', '#a91e30',4],[/YELLOW CARD/,'YELLOW CARD','#796000',4],[/PENALTY/,'PENALTY','#174a8b',3],[/OFFSIDE/,'OFFSIDE','#174a8b',3],[/FOUL|FREE KICK/,'FREE KICK','#174a8b',3],[/CLEAN TACKLE|GREAT CHALLENGE/,'CLEAN TACKLE','#176b45',1]];
 const rule=rules.find(r=>r[0].test(u));if(!rule)return;
 const now=performance.now();if(now<refereeNoticeUntil&&rule[3]<refereeNoticePriority)return;
 refereeNotice.textContent=t;refereeNotice.style.background=rule[2];refereeNotice.style.display='block';refereeNoticeUntil=now+3000;refereeNoticePriority=rule[3];
};
function refereeNoticeFrame(now){requestAnimationFrame(refereeNoticeFrame);if(now>=refereeNoticeUntil||!document.getElementById('match').classList.contains('active')){refereeNotice.style.display='none';refereeNoticePriority=0;refereeNoticeUntil=0;}}
requestAnimationFrame(refereeNoticeFrame);
const refereeNoticeReset=resetMatch;
resetMatch=function(){refereeNoticeUntil=0;refereeNoticePriority=0;refereeNotice.style.display='none';return refereeNoticeReset();};

const kickoffCountdown=document.createElement('div');kickoffCountdown.style.cssText='position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);font:900 clamp(48px,12vmin,150px) system-ui;color:white;text-shadow:0 4px 20px black;z-index:10000;pointer-events:none;display:none;text-align:center';kickoffCountdown.id='ofBigCountdown';document.getElementById('field').append(kickoffCountdown);
let countdownWasActive=false,countdownGoUntil=0,countdownLast='';
function countdownFrame(now){requestAnimationFrame(countdownFrame);const active=document.getElementById('match').classList.contains('active')&&!training&&seconds<matchDuration;if(!active){countdownWasActive=false;countdownGoUntil=0;countdownLast='';kickoffCountdown.style.display='none';return;}if(countdownWasActive&&!kickoffSide)countdownGoUntil=now+700;if(kickoffSide)countdownGoUntil=0;countdownWasActive=!!kickoffSide;const label=kickoffSide?(now>=kickoffAt?(kickoffSide==='home'?'PRESS PASS':'GAME!'):String(Math.min(3,Math.max(1,Math.ceil((kickoffAt-now)/1000))))):(now<countdownGoUntil?'GAME!':'');kickoffCountdown.style.display=label?'block':'none';if(label!==countdownLast){countdownLast=label;kickoffCountdown.textContent=label;document.getElementById('ofCountdown').textContent=label;kickoffCountdown.style.color='white';if(label&&!document.getElementById('ofMotion')?.checked)kickoffCountdown.animate?.([{opacity:.25,transform:'translate(-50%,-50%) rotateY(-360deg) scale(1.3)'},{opacity:1,transform:'translate(-50%,-50%) rotateY(0deg) scale(1)'}],{duration:650,easing:'ease-out'});}}requestAnimationFrame(countdownFrame);

(()=>{const m=document.getElementById('match'),h=document.createElement('div');h.id='ofMajorKeys';m.append(h);const b=document.createElement('button');b.id='ofMiniPause';b.type='button';b.onclick=()=>{if(!kickoffSide&&!varReview)pauseMatch();b.blur();};m.append(b);function frame(){requestAnimationFrame(frame);if(!m.classList.contains('active'))return;const keeper=restartMode==='keeper'&&possession==='home';const hint=k=>actionBindings[k]===" "?"SPACE":actionBindings[k].toUpperCase();const label=(keeper?(keeperDeadBall?'WASD Move · J Short pass · G Goal kick':'WASD Move · J Throw · Q Drop kick · G Goal kick'):'WASD Move · J Pass · K Shoot · SPACE Defend').replace('WASD',['w','a','s','d'].map(hint).join('')).replace(/\b(J|G|Q|K|SPACE)\b/g,k=>hint(k==='SPACE'?' ':k.toLowerCase()));if(h.textContent!==label)h.textContent=label;b.textContent=paused?'▶':'Ⅱ';b.setAttribute('aria-label',paused?'Resume match':'Pause match');}requestAnimationFrame(frame);})();

// Block defensive and attacking actions throughout the kickoff countdown.
const kickoffSafeTackle=tackle;tackle=function(...args){if(kickoffSide&&!training)return;return kickoffSafeTackle.apply(this,args);};

/* Full-time event report: actual confirmed goals and disciplinary events. */
let ofMatchEvents=[];
function ofRecordMatchEvent(type,side,i,own){const valid=Number.isInteger(i)&&i>=0&&i<22;const name=valid?bigIdentity(i).name:"Scorer not recorded";const origin=type==='goal'&&ofLastShot?.side===side&&ofLastShot.awardShooter===i?[ofLastShot.x,ofLastShot.y]:null;ofMatchEvents.push({origin,clip:ofReplayFrames.slice(),type,side,name,own,minute:Math.max(1,Math.min(90,Math.ceil(seconds/Math.max(1,matchDuration)*90)))});}
function ofRenderMatchReport(parent){const report=document.createElement("section");report.style.cssText="width:100%;max-height:42vh;overflow:auto;text-align:center;font-size:14px";for(const [type,icon,title] of [["goal","⚽","Goals"],["yellow","🟨","Yellow cards"],["red","🟥","Red cards"]]){const heading=document.createElement("h3");heading.textContent=icon+" "+title;report.append(heading);const row=document.createElement("div");row.style.cssText="display:grid;grid-template-columns:1fr 32px 1fr;gap:8px;align-items:start";for(const side of ["home","center","away"]){const col=document.createElement("div");if(side==="center"){col.textContent=icon;}else{const events=ofMatchEvents.filter(e=>e.type===type&&e.side===side);for(const e of events){const p=document.createElement("p");p.style.margin="4px 0";p.textContent=e.name+(e.own?" (OG)":"")+" "+e.minute+"′";col.append(p);}if(!events.length)col.textContent="—";}row.append(col);}report.append(row);}parent.append(report);}
const ofReportReset=resetMatch;resetMatch=function(){ofMatchEvents=[];return ofReportReset();};

/* Match highlights: replay sampled actual pitch positions, not simulated events. */
let ofReplayFrames=[],ofReplayLast=0;
function ofReplayCapture(now){requestAnimationFrame(ofReplayCapture);if(now-ofReplayLast<100||training||paused||players.length!==22||!document.getElementById("match").classList.contains("active"))return;ofReplayLast=now;ofReplayFrames.push({p:players.map(p=>[p.x,p.y,p.dismissed]),b:[ballPos.x,ballPos.y],height:Math.max(0,Number(flight?.height)||0),colors:[palette(homeClub,kits.home),palette(awayClub,kits.away)]});if(ofReplayFrames.length>100)ofReplayFrames.shift();ofTrackAttackingHighlights();ofTrackPassingHighlight(now);}
requestAnimationFrame(ofReplayCapture);
const ofReplayReset=resetMatch;resetMatch=function(){ofReplayFrames=[];ofLastShot=null;ofRun=null;ofPassRun=null;ofPassFlight=null;return ofReplayReset();};

function ofSkin(i){return ofAppearance(i).skin;}
const ofSkinStyle=document.createElement("style");ofSkinStyle.textContent=".player::before,.player .legs i{background-color:var(--player-skin,#c48e65)}";document.head.append(ofSkinStyle);
let ofLastShot=null,ofRun=null;
function ofTrackAttackingHighlights(){if(flight?.kind==="shot"&&flight!==ofLastShot){ofLastShot=flight;const side=flight.side;ofRecordMatchEvent("shot",side,flight.awardShooter??(side==="home"?activePlayer:awayCarrier),false);const event=ofMatchEvents[ofMatchEvents.length-1];event.follow=20;}for(const e of ofMatchEvents.slice(-5)){if(e.follow>0&&ofReplayFrames.length){e.clip.push(ofReplayFrames[ofReplayFrames.length-1]);e.follow--;}}const i=possession==="home"?activePlayer:possession==="away"?awayCarrier:-1,p=players[i];if(!p||flight||restartMode){ofRun=null;return;}if(!ofRun||ofRun.i!==i){ofRun={i,x:p.x,y:p.y,near:false};return;}ofRun.near ||= players.some((q,j)=>!q.dismissed&&(j<11)!==(i<11)&&Math.hypot(q.x-p.x,q.y-p.y)<7);if(ofRun.near&&Math.hypot(p.x-ofRun.x,p.y-ofRun.y)>12){ofRecordMatchEvent("skill",i<11?"home":"away",i,false);ofMatchEvents.at(-1).follow=12;ofRun=null;}}

/* Round two: enforce eligibility after dismissals. */
function ofLivePlayer(side,preferred){const start=side==="home"?0:11;if(preferred>=start&&preferred<start+11&&players[preferred]&&!players[preferred].dismissed)return preferred;return players.findIndex((p,i)=>i>start&&i<start+11&&!p.dismissed)>=0?players.findIndex((p,i)=>i>start&&i<start+11&&!p.dismissed):players.findIndex((p,i)=>i>=start&&i<start+11&&!p.dismissed);}
const ofEligibleMove=movePlayer;movePlayer=function(...args){
 if(restartMode==="penalty"&&matchPenalty?.side==="away"&&!paused&&!players[0]?.dismissed){
  place(0,.3,penaltyKeeperY(players[0].y+args[1]));
  return;
 }if(players[activePlayer]?.dismissed)activePlayer=ofLivePlayer("home",activePlayer);if(activePlayer>=0)return ofEligibleMove(...args);};
const ofEligiblePass=pass;pass=function(...args){if(players[activePlayer]?.dismissed)return;return ofEligiblePass(...args);};
const ofEligibleShoot=shoot;shoot=function(...args){if(players[activePlayer]?.dismissed)return;return ofEligibleShoot(...args);};
const ofEligibleTackle=tackle;tackle=function(...args){if(players[activePlayer]?.dismissed)return;return ofEligibleTackle(...args);};
function ofDismissalGuard(){requestAnimationFrame(ofDismissalGuard);if(training||players.length!==22||!document.getElementById("match").classList.contains("active"))return;for(let i=0;i<22;i++){const p=players[i];if(!p.dismissed)continue;p.x=i<11?-100:200;p.y=-100;const el=document.getElementById("p"+i);if(el)el.style.display="none";}if(players[activePlayer]?.dismissed)activePlayer=ofLivePlayer("home",activePlayer);if(players[awayCarrier]?.dismissed)awayCarrier=ofLivePlayer("away",awayCarrier);if(flight?.kind==="pass"&&players[flight.to]?.dismissed){flight.to=-1;flight.targeted=false;}}
requestAnimationFrame(ofDismissalGuard);

/* Real competition and club badge artwork from ESPN public sports data; fallback on unavailable assets. */
function ofLoadBadge(button,fallback,name,subtitle){
 const codes={"Premier League":"eng.1","Championship":"eng.2","La Liga":"esp.1","Bundesliga":"ger.1","Serie A":"ita.1","Ligue 1":"fra.1","Canadian Premier League":"can.1","MLS":"usa.1","Eredivisie":"ned.1","Primeira Liga":"por.1","Série A":"bra.1","Pro League":"ksa.1","Club selection":"arg.1","Liga Profesional":"arg.1"};
 const code=codes[subtitle?name:league.split(" · ").pop()];if(!code)return;
 const cache=ofLoadBadge.cache||(ofLoadBadge.cache=new Map());
 const get=(url)=>{if(!cache.has(url))cache.set(url,fetch(url).then(r=>{if(!r.ok)throw Error("badge unavailable");return r.json();}).catch(()=>null));return cache.get(url);};
 const norm=x=>String(x||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]/g,"");
 const aliases={"Bournemouth":"AFC Bournemouth","Tottenham Hotspur":"Tottenham","West Bromwich Albion":"West Brom","Queens Park Rangers":"QPR","Alavés":"Deportivo Alavés","Athletic Club":"Athletic Bilbao","Atlético Madrid":"Atletico Madrid","Celta Vigo":"Celta de Vigo","Real Oviedo":"Oviedo","Freiburg":"SC Freiburg","Mainz 05":"Mainz","Hamburger SV":"Hamburg SV","Heidenheim":"1. FC Heidenheim","Hoffenheim":"TSG Hoffenheim","Schalke 04":"Schalke","Lyon":"Olympique Lyonnais","Marseille":"Olympique Marseille","Paris Saint-Germain":"PSG","Saint Louis City":"St. Louis CITY SC","Los Angeles FC":"LAFC","New York City FC":"New York City","CF Montréal":"CF Montreal","NEC Nijmegen":"NEC","NAC Breda":"NAC","AZ Alkmaar":"AZ","Vitória SC":"Vitoria Guimaraes","Bragantino":"Red Bull Bragantino","Vasco da Gama":"Vasco","Al Qadsiah":"Al Qadisiya","Al Wehda":"Al Wehda","Atlético Ottawa":"Atletico Ottawa","Halifax Wanderers":"HFX Wanderers FC","Brighton":"Brighton & Hove Albion","Bayern Munich":"Bayern Munich","Inter":"Internazionale","AC Milan":"AC Milan","PSV":"PSV Eindhoven","Sporting CP":"Sporting CP","CF Montréal":"CF Montreal","Vancouver Whitecaps":"Vancouver Whitecaps FC","Cologne":"FC Cologne","Al Nassr":"Al Nassr","Wolverhampton Wanderers":"Wolverhampton Wanderers"};
 const install=url=>{if(!url||!/^https:\/\//.test(url))return;const img=document.createElement("img");img.alt=name+" logo";img.style.cssText="width:64px;height:64px;object-fit:contain;max-width:100%";img.onload=()=>{if(fallback.parentNode===button)fallback.replaceWith(img);};img.src=url;};
 if(subtitle){get("https://site.api.espn.com/apis/site/v2/sports/soccer/"+code+"/scoreboard").then(d=>install(d?.leagues?.[0]?.logos?.[0]?.href));return;}
 const known={"Barcelona":83,"Real Madrid":86,"Arsenal":359,"Chelsea":363,"Liverpool":364,"Manchester City":382,"Manchester United":360,"Bayern Munich":132,"Borussia Dortmund":124,"Paris Saint-Germain":160,"Juventus":111,"Inter":110,"AC Milan":103};
 if(known[name]){install("https://a.espncdn.com/i/teamlogos/soccer/500/"+known[name]+".png");return;}
 get("https://site.api.espn.com/apis/site/v2/sports/soccer/"+code+"/teams?limit=100").then(d=>{const teams=d?.sports?.[0]?.leagues?.[0]?.teams||[];const keys=[norm(name),norm(aliases[name])].filter(Boolean);const t=teams.map(x=>x.team).find(t=>[t.displayName,t.shortDisplayName,t.name,t.location].some(v=>keys.includes(norm(v))));if(t?.logos?.[0]?.href){install(t.logos[0].href);return;}ofBadgeBackup(name,code,get,norm,keys,install);});
}

function ofBadgeBackup(name,code,get,norm,keys,install){
 const related={"eng.1":["eng.2"],"eng.2":["eng.1","eng.3"],"esp.1":["esp.2"],"ger.1":["ger.2"],"ita.1":["ita.2"],"fra.1":["fra.2"],"ned.1":["ned.2"],"por.1":["por.2"],"bra.1":["bra.2"],"ksa.1":["ksa.2"]};
 Promise.all((related[code]||[]).map(c=>get("https://site.api.espn.com/apis/site/v2/sports/soccer/"+c+"/teams?limit=100"))).then(ds=>{
 const teams=ds.flatMap(d=>d?.sports?.[0]?.leagues?.[0]?.teams||[]).map(x=>x.team);
 const t=teams.find(t=>[t.displayName,t.shortDisplayName,t.name,t.location].some(v=>keys.includes(norm(v))));
 if(t?.logos?.[0]?.href){install(t.logos[0].href);return;}
 get("https://www.thesportsdb.com/api/v1/json/3/searchteams.php?t="+encodeURIComponent(name)).then(d=>{
 const matches=(d?.teams||[]).filter(t=>t.strSport==="Soccer"&&[t.strTeam,t.strTeamAlternate,t.strTeamShort].some(v=>keys.includes(norm(v))));
 const country={"eng":"England","esp":"Spain","ger":"Germany","ita":"Italy","fra":"France","can":"Canada","usa":"United States","ned":"Netherlands","por":"Portugal","bra":"Brazil","ksa":"Saudi Arabia","arg":"Argentina"}[code.split(".")[0]];
 const t=matches.find(t=>t.strCountry===country||(code==="usa.1"&&t.strCountry==="Canada"));if(t)install(t.strBadge||t.strTeamBadge);
 });
 });
}

let ofPassRun=null,ofPassFlight=null;
function ofTrackPassingHighlight(now){
 if(restartMode||kickoffSide){ofPassRun=null;ofPassFlight=null;return;}
 if(flight?.kind==="pass"&&flight!==ofPassFlight?.ref){const side=possession;ofPassFlight={ref:flight,side,x:ballPos.x,y:ballPos.y,from:side==="home"?activePlayer:awayCarrier};return;}
 if(flight||!ofPassFlight)return;
 const p=ofPassFlight;ofPassFlight=null;const i=p.side==="home"?activePlayer:awayCarrier,q=players[i];if(possession!==p.side||!q||q.dismissed||i===p.from||Math.hypot(q.x-ballPos.x,q.y-ballPos.y)>5){ofPassRun=null;return;}
 const progress=(ballPos.x-p.x)*(p.side==="home"?1:-1),length=Math.hypot(ballPos.x-p.x,ballPos.y-p.y);
 if(!ofPassRun||ofPassRun.side!==p.side||now-ofPassRun.at>4500)ofPassRun={side:p.side,at:now,count:0,progress:0};
 ofPassRun.count++;ofPassRun.progress+=progress;
 if((length>18&&progress>12)||(ofPassRun.count>=3&&ofPassRun.progress>10)){ofRecordMatchEvent("play",p.side,i,false);ofMatchEvents.at(-1).follow=15;ofPassRun=null;}
}

/* Fictional appearance presets, stable per club and shirt slot; not real player likenesses. */
function ofAppearance(i){const club=i<11?homeClub:awayClub;let h=2166136261;for(const c of String(club)+":"+i%11)h=Math.imul(h^c.charCodeAt(0),16777619);h=h>>>0;return {skin:["#f1c7a5","#a66b43","#69432f","#d5a078","#8a5538","#e5b38d","#503222"][h%7],hair:["#241b17","#171414","#65452c","#a77b43","#38251c"][(h>>>5)%5],style:["short","curly","bald","crop"][(h>>>9)%4],height:.94+((h>>>13)%13)/100,build:.91+((h>>>18)%19)/100};}
const ofAppearanceStyle=document.createElement("style");ofAppearanceStyle.textContent='.player[data-hair]:before{box-shadow:inset 0 2px 0 var(--player-hair);}.player[data-hair="bald"]:before{box-shadow:none}.player[data-hair="curly"]:before{box-shadow:inset 0 4px 0 var(--player-hair)}.player[data-hair="crop"]:before{box-shadow:inset 0 1px 0 var(--player-hair)}';document.head.append(ofAppearanceStyle);

/* Half-time: preserve match score, cards and substitutions; away side starts second half. */
let ofHalfPlayed=false,ofHalfEpoch=0,halfTimePanel=null;
const ofHalfReset=resetMatch;
resetMatch=function(){attackSign=1;ofHalfPlayed=false;ofHalfEpoch++;halfTimePanel?.remove();halfTimePanel=null;return ofHalfReset();};
const ofHalfTick=tick;
tick=function(){
 if(kickoffSide&&!training)return;
 ofHalfTick();
 if(!training&&!paused&&seconds===matchDuration-60&&Math.abs(score[0]-score[1])<=1){
  say("FINAL MINUTE — "+(score[0]===score[1]?"All square":(score[0]>score[1]?homeClub:awayClub)+" leads by one"));
 }
 if(training||paused||ofHalfPlayed||seconds<Math.floor(matchDuration/2)||seconds>=matchDuration)return;
 clearInterruptedInput();awardLastPass=null;matchPenalty=null;freeKickState=null;
 ofHalfPlayed=true;const epoch=++ofHalfEpoch;
 paused=true;flight=null;restartMode=null;heldMovement.clear();heldSprint=false;vx=vy=0;
 matchStatus.textContent="HALF TIME";pauseBtn.textContent="HALF TIME";
 const panel=halfTimePanel=document.createElement("section");panel.id="ofHalfInterval";
 panel.setAttribute("role","status");
 panel.style.cssText="position:absolute;inset:0;display:grid;place-content:center;text-align:center;background:#101827e8;color:white;z-index:11000;font:800 clamp(20px,5vw,48px) system-ui;pointer-events:none";
 const headline=document.createElement("h2");
 headline.textContent="HALF TIME";
 const result=document.createElement("p");
 result.textContent=homeClub+" "+score[0]+" – "+score[1]+" "+awayClub;
 const summary=document.createElement("p");
 summary.style.fontSize="clamp(13px,2vw,20px)";
 summary.textContent="Your shots "+stats.shots+" · Your passes "+stats.passes+" · Saves "+stats.saves+" · Home possession "+Math.round(100*stats.homeTime/Math.max(1,stats.totalTime))+"%";
 panel.append(headline,result,summary);
 document.getElementById("match").append(panel);
 setTimeout(()=>{panel.remove();if(halfTimePanel===panel)halfTimePanel=null;if(epoch!==ofHalfEpoch||!document.getElementById("match").classList.contains("active"))return;attackSign=-1;clearInterruptedInput();setupKickoff("away");paused=false;matchStatus.textContent="Second half · Attack ←";pauseBtn.textContent="Ⅱ PAUSE";},5000);
};

/* Keep kickoff protected until the human explicitly passes. */
const passInPlay=pass;
pass=function(through=false){
 if(paused||halfTimePanel||varReview||goalCelebration)return;
 if(!kickoffSide)return passInPlay(through);
 if(kickoffSide!=="home"||through||paused||performance.now()<kickoffAt)return;
 const from=ofLivePlayer("home",9);
 const receiver=players.map((p,i)=>({p,i})).filter(o=>o.i>0&&o.i<11&&o.i!==from&&!o.p.dismissed).sort((a,b)=>Math.hypot(a.p.x-50,a.p.y-50)-Math.hypot(b.p.x-50,b.p.y-50))[0];
 if(!receiver||!releaseKickoff())return;
 const {p:q,i:to}=receiver;
 flight={kind:"pass",side:"home",from,to,x:50,y:50,tx:q.x,ty:q.y,elapsed:0,duration:Math.max(.4,Math.hypot(q.x-50,q.y-50)/32),arc:0,targeted:true};
 stats.passes++;if(awardRows[from])awardRows[from].passes++;
 say("Kickoff — ball in play!");
};

/* Day 16 batch 2: protect dead-ball states at action entry points. */
const day16ActionLocked=()=>!!(kickoffSide||goalCelebration||varReview||halfTimePanel||paused);
const day16Tackle=tackle; tackle=function(...args){if(!day16ActionLocked())return day16Tackle(...args);};
const day16Shoot=shoot; shoot=function(...args){if(!day16ActionLocked())return day16Shoot(...args);};
const day16Strike=strikeDirectional; strikeDirectional=function(...args){if(!day16ActionLocked())return day16Strike(...args);};
const day16Move=movePlayer; movePlayer=function(...args){if(!day16ActionLocked())return day16Move(...args);};
const day16Switch=switchNearest; switchNearest=function(...args){if(!day16ActionLocked())return day16Switch(...args);};
const day16NoticeSay=say;
say=function(message){
 day16NoticeSay(message);
 const t=String(message),now=performance.now();
 if(!document.getElementById("match").classList.contains("active"))return;
 const priority=/^(GOAL!|OWN GOAL|HAT-TRICK)/i.test(t)?4:/^(FINAL MINUTE|KICKOFF|HALF TIME|FULL TIME)/i.test(t)?2:/^(CORNER KICK|THROW-IN|Shot wide|Off the post|Brilliant parry|Goalkeeper catches)/i.test(t)?1:0;
 if(!priority||(now<refereeNoticeUntil&&priority<refereeNoticePriority))return;
 refereeNotice.textContent=t;refereeNotice.style.background="#142033";refereeNotice.style.display="block";refereeNoticeUntil=now+2800;refereeNoticePriority=priority;
};

/* Day 16 batch 3: device-local match records and national flags. */
const day16RecordsKey="ofPersonalRecordsV1";
let rewardForMatch;
let day16Records={conceded:0,xp:0,gems:0,coins:0,tokens:0,signings:[],played:0,wins:0,draws:0,losses:0,goals:0,bestMargin:0,mostGoals:0,cleanSheets:0};
const emptyWallet=JSON.stringify(day16Records);
window.addEventListener('guest-start',()=>{
 myClubPrefs={};
 day16Records=JSON.parse(emptyWallet);
 day16RenderRecords();
 day16RecordPanel.querySelector('small').textContent='Guest · Match records and transfers disappear on reload.';
 window.dispatchEvent(new Event('of-wallet'));
});
try{const saved=JSON.parse(localStorage.getItem(day16RecordsKey)||"null");if(saved){
 for(const k of Object.keys(day16Records))if(k!=="signings"&&Number.isSafeInteger(saved[k])&&saved[k]>=0)day16Records[k]=saved[k];
 if(saved.receipts&&typeof saved.receipts==='object')day16Records.receipts=Object.fromEntries(Object.entries(saved.receipts).filter(([id,c])=>/^legend-\d+$/.test(id)&&['coins','tokens'].includes(c)));
 if(Array.isArray(saved.signings))day16Records.signings=[...new Set(saved.signings.filter(id=>typeof id==="string"))];
}}catch(e){}
const day16RecordPanel=document.createElement("details");day16RecordPanel.className="card";day16RecordPanel.innerHTML="<summary>Personal records</summary><p></p><small>Completed matches on this device only.</small>";document.getElementById("home").append(day16RecordPanel);
function day16RenderRecords(){const r=day16Records;day16RecordPanel.querySelector("p").textContent="Played "+r.played+" · Win rate "+(r.played?Math.round(100*r.wins/r.played):0)+"% · Wins "+r.wins+" · Draws "+r.draws+" · Losses "+r.losses+" · Goals "+r.goals+" · Best winning margin "+r.bestMargin+" · Most goals in a match "+r.mostGoals+" · Clean sheets "+r.cleanSheets+" · O-Coins "+r.coins.toLocaleString()+" · O-Tokens "+r.tokens.toLocaleString();window.dispatchEvent(new Event("of-wallet"));}
day16RenderRecords();let day16Recorded=false;
const day16RecordReset=resetMatch;resetMatch=function(...args){day16Recorded=false;window.dispatchEvent(new Event("of-reset"));return day16RecordReset(...args);};
const day16RecordTick=tick;
tick=function(...args){
 const result=day16RecordTick(...args);
 if(!training&&!exhibition26&&!day16Recorded&&seconds>=matchDuration&&document.getElementById("match").classList.contains("active")){
  day16Recorded=true;
  window.dispatchEvent(new CustomEvent("of-result",{detail:{home:homeClub,away:awayClub,homeGoals:score[0],awayGoals:score[1]}}));
  const r=day16Records;
  const outcome=score[0]>score[1]?"win":score[0]===score[1]?"draw":"loss";
  r.played++;
  r[{win:"wins",draw:"draws",loss:"losses"}[outcome]]++;
  r.goals+=score[0];r.conceded+=score[1];r.xp+=10+score[0]*2+(outcome==="win"?5:0);
  r.bestMargin=Math.max(r.bestMargin,score[0]-score[1]);
  r.mostGoals=Math.max(r.mostGoals,score[0]);
  if(score[1]===0)r.cleanSheets++;
  if(rewardForMatch)r.coins+=rewardForMatch(outcome);
  day16RenderRecords();
  try{if(!window.ofGuest)localStorage.setItem(day16RecordsKey,JSON.stringify(r));}
  catch{day16RecordPanel.querySelector("small").textContent="Storage unavailable. This result is only in memory.";}
 }
 return result;
};
const day16FlagCodes={"Canada":"CA","United States":"US","USA":"US","Mexico":"MX","Brazil":"BR","Argentina":"AR","Spain":"ES","France":"FR","Germany":"DE","Portugal":"PT","Italy":"IT","England":"GB","Netherlands":"NL","Belgium":"BE","Morocco":"MA","Japan":"JP","South Korea":"KR","Australia":"AU","Saudi Arabia":"SA","Qatar":"QA","Egypt":"EG","Senegal":"SN","Uruguay":"UY","Colombia":"CO","Ecuador":"EC","Croatia":"HR","Switzerland":"CH","Austria":"AT","Norway":"NO","Algeria":"DZ","Tunisia":"TN","Iran":"IR","Iraq":"IQ","Jordan":"JO","New Zealand":"NZ","Ghana":"GH","Nigeria":"NG","South Africa":"ZA","Paraguay":"PY","Panama":"PA","Haiti":"HT","Scotland":"GB","Wales":"GB","Türkiye":"TR","Turkey":"TR","Uzbekistan":"UZ","Curaçao":"CW","Cape Verde":"CV","Cabo Verde":"CV","Czechia":"CZ","Sweden":"SE","Bosnia and Herzegovina":"BA","DR Congo":"CD"};
function day16Flag(name){if(name==="England"||name==="Scotland"||name==="Wales"){const tag={England:"gbeng",Scotland:"gbsct",Wales:"gbwls"}[name];return String.fromCodePoint(0x1f3f4,...Array.from(tag,c=>0xe0061+c.charCodeAt(0)-97),0xe007f);}const code=day16FlagCodes[name];return code?String.fromCodePoint(...Array.from(code,c=>127397+c.charCodeAt(0))):"";}
function day16FlagFrame(){requestAnimationFrame(day16FlagFrame);if(!document.getElementById("match").classList.contains("active"))return;const node=document.getElementById("ofFlags");const label=[homeClub,awayClub].map(n=>[day16Flag(n),n].filter(Boolean).join(" ")).join("  vs  ");if(node.textContent!==label)node.textContent=label;}requestAnimationFrame(day16FlagFrame);


/* Day 16 E86: contrast-aware fallback away colors for teams without dedicated kits. */
const day16OriginalPalette=palette;
function day16KitLuminance(hex){
 const h=String(hex).replace(/^#/,'');const full=h.length===3?h.split('').map(c=>c+c).join(''):h;
 if(!/^[0-9a-f]{6}$/i.test(full))return .5;
 const c=[0,2,4].map(i=>parseInt(full.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
 return .2126*c[0]+.7152*c[1]+.0722*c[2];
}
palette=function(club,kit){
 const design=window.ofDesigns?.get(club);
 if(design && kit==="home")return [design.primary,design.trim];
 const original=day16OriginalPalette(club,kit);
 if(kit!=='away'||clubKitDetails[club]?.away||ofNationalColors[club]||club==='Barcelona')return original;
 const home=day16OriginalPalette(club,'home');
 const light=day16KitLuminance(home[0])>.35;
 return [light?'#17243e':'#f4f5f7',home[0]];
};

// Compare primary shirt colours without changing the approved palettes.
function shirtContrast(home,away){
 const a=day16KitLuminance(palette(homeClub,home)[0]);
 const b=day16KitLuminance(palette(awayClub,away)[0]);
 return (Math.max(a,b)+.05)/(Math.min(a,b)+.05);
}
function strongestPair(){
 const options=['home','away'];
 return options.flatMap(home=>options.map(away=>({home,away,ratio:shirtContrast(home,away)})))
  .sort((a,b)=>b.ratio-a.ratio)[0];
}
function showKitContrast(){
 const ratio=shirtContrast(kits.home,kits.away);
 const text=ratio<2?'Similar brightness · check both shirts':'Shirt contrast';
 document.getElementById('kitContrast').textContent=text+' · '+ratio.toFixed(2)+':1';
 document.getElementById('bestKits').disabled=ratio>=strongestPair().ratio;
}
function selectBestKits(){
 const {home,away}=strongestPair();
 kits={home,away};
 setupKits();
}
/* Stable keeper possession: outlets, selective marking and zonal cover. */
const keeperShapeRestart=restartFrame;
restartFrame=function(now,dt){
 if(restartMode!=='keeper'||training||players.length!==22)return keeperShapeRestart(now,dt);
 const home=possession==='home',dir=home?1:-1,base=home?0:11,opp=home?11:0;
 const outlets=[];
 for(let j=1;j<=10;j++){const i=base+j,p=players[i],depth=j<=4?20:j<=7?40:65,y=j<=4?12+(j-1)*25:j<=7?22+(j-5)*28:18+(j-8)*32;const x=home?depth:100-depth;chase(i,x,y,dt*.65);if(j<=4&&!p.dismissed)outlets.push(i);}
 const available=new Set(outlets);
 for(let j=1;j<=10;j++){const i=opp+j,p=players[i];if(i===activePlayer&& !home)continue;let x=home?64:36,y=10+(j-1)*8.8;if(j>=7&&available.size){const target=[...available].sort((a,b)=>Math.hypot(players[a].x-p.x,players[a].y-p.y)-Math.hypot(players[b].x-p.x,players[b].y-p.y))[0];available.delete(target);x=players[target].x+dir*3.5;y=players[target].y;}else{x=home?(j<=4?76:55):(j<=4?24:45);}chase(i,Math.max(3,Math.min(97,x)),y,dt*.55);}
 if(keeperDeadBall){
  for(let j=0;j<11;j++){
   const i=opp+j,p=players[i];
   if(!p.dismissed&&(home?p.x<16:p.x>84)&&Math.abs(p.y-50)<30)place(i,home?16.5:83.5,p.y);
  }
 }
 if(!home&&now>restartTime)b5KeeperOutlet(true);
};

// Use the existing referee and dismissal rules for preview slide tackles.
let challengeStart=null,slideVisual=null,challengePower=0;
const challengeBar=document.createElement('progress');
challengeBar.max=1;challengeBar.hidden=true;
challengeBar.setAttribute('aria-label','Tackle power');
challengeBar.style.cssText='position:absolute;bottom:14%;left:40%;width:20%;z-index:99;pointer-events:none';
document.getElementById('field').append(challengeBar);
function cancelChallenge(){
 challengeStart=null;challengeBar.hidden=true;
}
function beginChallenge(){
 if(challengeStart!==null||day16ActionLocked()||restartMode||possession!=='away'||training)return tackle();
 challengeStart=performance.now();window.dispatchEvent(new CustomEvent('match-sound',{detail:'tackle'}));
 function update(){
  if(challengeStart===null)return;
  if(paused||possession!=='away'||restartMode||!document.getElementById('match').classList.contains('active'))return cancelChallenge();
  challengeBar.hidden=false;
  challengeBar.value=Math.min(1,(performance.now()-challengeStart)/900);
  requestAnimationFrame(update);
 }
 update();
}
window.addEventListener('of-reset',()=>{cancelChallenge();slideVisual=null});
document.addEventListener('keyup',e=>{
 if(actionKey(e)!==' '||challengeStart===null)return;
 const power=Math.min(1,(performance.now()-challengeStart)/900);
 cancelChallenge();
 if(day16ActionLocked()||flight||restartMode||possession!=='away'||seconds>=matchDuration)return;
 const p=players[activePlayer],q=players[awayCarrier];
 if(!p||!q||p.dismissed)return;
 const d=Math.hypot(p.x-q.x,p.y-q.y);
 if(d>6){say('Close down the player before tackling.');return}
 p.challengeAt=performance.now();
 if(power<=.48&&d>1.2){
  const step=Math.min(.42,1.6/d);
  place(activePlayer,p.x+(q.x-p.x)*step,p.y+(q.y-p.y)*step);
 }
 if(power>.48&&d<=5){
  slideVisual={i:activePlayer,until:performance.now()+500};
  place(activePlayer,p.x+(q.x-p.x)*.5,p.y+(q.y-p.y)*.5);
 }
 challengePower=power;
 try{tackle()}finally{challengePower=0}
});

// Keep controls fixed to the pitch when the camera pans or zooms.
window.addEventListener('DOMContentLoaded',()=>{
 const pitch=document.getElementById('field');
 pitch.append(expandPitch,cardNotice);
 const screen=document.getElementById('match');
 let playing=false;
 new MutationObserver(()=>{
  const active=screen.classList.contains('active');
  if(active&&!playing&&matchMedia('(any-pointer:coarse)').matches&&!document.fullscreenElement?.matches('#match')){
   screen.classList.add('ofPseudoFullscreen');
  }
  playing=active;
 }).observe(screen,{attributes:true,attributeFilter:['class']});
});
