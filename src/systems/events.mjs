// Calendar dates are evaluated on the device. The Umm al-Qura calendar is an
// estimate for communities that use local moon sightings.
function parts(date,calendar){
 const format=new Intl.DateTimeFormat('en-US',{calendar,month:'numeric',day:'numeric'});
 if(format.resolvedOptions().calendar!==calendar)return {};
 return Object.fromEntries(format.formatToParts(date).map(({type,value})=>[type,Number(value)]));
}
function easter(year){
 const a=year%19,b=Math.floor(year/100),c=year%100;
 const h=(19*a+b-Math.floor(b/4)-Math.floor((b-Math.floor((b+8)/25)+1)/3)+15)%30;
 const l=(32+2*(b%4)+2*Math.floor(c/4)-h-c%4)%7;
 const n=h+l-7*Math.floor((a+11*h+22*l)/451)+114;
 return 100*Math.floor(n/31)+n%31+1;
}
export function calendarEvents(date){
 const year=date.getFullYear(),md=(date.getMonth()+1)*100+date.getDate();
 const lunar=parts(date,'chinese'),hijri=parts(date,'islamic-umalqura');
 const events=[];
 if(md<=107)events.push('New Year');
 if(md>=1201||md<301)events.push('Winter');
 if(md>=601&&md<901)events.push('Summer');
 if(lunar.month===1&&lunar.day<=7)events.push('Lunar New Year');
 if(hijri.month===9)events.push('Ramadan');
 if((hijri.month===10&&hijri.day<=3)||(hijri.month===12&&hijri.day>=10&&hijri.day<=13))events.push('Eid');
 if(md>=1224&&md<=1226)events.push('Christmas');
 if(md===easter(year))events.push('Easter');
 if(year===2026&&md>=611&&md<=719)events.push('World Cup');
 return events;
}
export const challenges={
 'New Year':['Score a goal',r=>r.homeGoals>0],
 Winter:['Keep a clean sheet',r=>r.awayGoals===0],
 Summer:['Score twice',r=>r.homeGoals>=2],
 'Lunar New Year':['Win by two goals',r=>r.homeGoals-r.awayGoals>=2],
 Ramadan:['Complete a match',()=>true],
 Eid:['Finish unbeaten',r=>r.homeGoals>=r.awayGoals],
 Christmas:['Win a match',r=>r.homeGoals>r.awayGoals],
 Easter:['Score and keep a clean sheet',r=>r.homeGoals>0&&!r.awayGoals],
 'World Cup':['Win with a national team',r=>r.homeGoals>r.awayGoals&&r.national]
};
