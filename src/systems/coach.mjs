// Keep match analysis numeric and on the device. Model output is never shown
// as free text or executed. A local classifier may select a reviewed exercise.
export function reportFor(r,stats){
 const possession=stats.totalTime?Math.round(100*stats.homeTime/stats.totalTime):null;
 const shots=stats.shots,passes=stats.passes;
 const title=r.home+' '+r.homeGoals+'–'+r.awayGoals+' '+r.away;
 const summary=[possession===null?'':possession+'% possession',shots+' shots',passes+' passes'].filter(Boolean).join(' · ');
 const focus=r.awayGoals>=2?'Defending':possession!==null&&possession<42?'Passing':shots<3||!r.homeGoals?'Shooting':'Dribbling';
 const reason=focus==='Defending'?'They scored '+r.awayGoals+' goals. Protect the middle before chasing the ball.':
  focus==='Passing'?'You had the ball for '+possession+'% of play. Give the ball carrier two passing options.':
  focus==='Shooting'?(shots<3?'You took fewer than three shots. Look for a clear lane inside the box.':'You created chances but didn’t score. Try placing the next shot instead of hitting it hard.'):
  'You scored and kept their goals below two. Try beating one defender before crossing.';
 return {title,summary,focus,reason,shots,passes,conceded:r.awayGoals};
}
export function compareGames(games){
 if(games.length<2)return 'Finish two matches this session to compare them.';
 const [before,after]=games.slice(-2);
 const changes=['shots','passes','conceded'].map(key=>{
  const delta=after[key]-before[key];
  return (key==='conceded'?'goals allowed':key)+' '+(delta>0?'+':'')+delta;
 });
 return after.title+' compared with '+before.title+' · '+changes.join(' · ')+'. '+after.reason+' '+exercises[after.focus];
}
export const exercises={
 Defending:'Track the central runner first. Wait for the ball to leave the attacker’s feet before tackling.',
 Passing:'Try three short passes in a triangle, then switch to the other wing.',
 Shooting:'Aim for the far corner from inside the box. Try five shots with a short press.',
 Dribbling:'Slow down at each cone. Push the ball ahead and sprint only after the turn.',
 Formation:'Keep two midfielders between the ball and your defenders. Check the gap after every pass.'
};
export async function localTopic(question,previous,focus,model=globalThis.LanguageModel){
 if(!model||await model.availability()!=='available')return null;
 const names=Object.keys(exercises);
 const session=await model.create();
 try{
  const label=await session.prompt('Choose a football drill for a child. Answer with one word from '+names.join(', ')+
   '. Previous drill: '+previous+'. Suggested focus: '+focus+'. Question: '+question,{signal:AbortSignal.timeout(5000)});
  return names.find(n=>n.toLowerCase()===label.trim().toLowerCase())||null;
 }finally{session.destroy()}
}

// Keep only text for session reviews. Replay frames belong to the match screen.
export function matchTimeline(result,events){
 const labels={goal:'Goal',shot:'Shot',play:'Attacking move',yellow:'Yellow card',red:'Red card'};
 return events.filter(e=>Object.hasOwn(labels,e.type)&&['home','away'].includes(e.side))
  .map(e=>({type:e.type,side:e.side,line:e.minute+'′ · '+result[e.side]+' · '+(e.own?'Own goal':labels[e.type])+' · '+e.name}));
}
export function reviewMoments(question,games){
 const text=question.toLowerCase();
 const filter=/cards?|bookings?|sent off/.test(text)?['yellow','red']:
  /who scored|scorers?|show goals|when did .*score/.test(text)?['goal']:
  /show shots|who shot/.test(text)?['shot']:
  /timeline|highlights|play.by.play|what happened/.test(text)?['goal','shot','play','yellow','red']:null;
 if(!filter)return null;
 const requested=text.match(/(?:game|match)\s*#?\s*(\d+)/);
 const game=requested?games[Number(requested[1])-1]:games.at(-1);
 if(!game)return 'Choose a finished match from Match reviews.';
 const moments=game.timeline.filter(e=>filter.includes(e.type));
 return game.title+' · '+(moments.map(e=>e.line).join(' • ')||'No matching events were recorded.')+
  (moments.some(e=>e.side==='home'&&['red','yellow'].includes(e.type))?' Stay on your feet and block the passing lane before tackling.':'');
}
