// Keep match analysis numeric and on the device. Model output is never shown
// as free text or executed. A local classifier may select a reviewed exercise.
export function reportFor(r,stats){
 const possession=stats.totalTime?Math.round(100*stats.homeTime/stats.totalTime):null;
 const shots=stats.shots,passes=stats.passes;
 const title=r.home+' '+r.homeGoals+'–'+r.awayGoals+' '+r.away;
 const summary=[possession===null?'':possession+'% possession',shots+' shots',passes+' passes'].filter(Boolean).join(' · ');
 const focus=r.awayGoals>=2?'Defending':possession!==null&&possession<42?'Passing':shots<3||!r.homeGoals?'Shooting':'Dribbling';
 return {title,summary,focus};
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
