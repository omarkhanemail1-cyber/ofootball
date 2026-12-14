// Optional calendar. Exact dates never leave the controls.
export function validBirthday(value,today=new Date()) {
  if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value))return false;
  const [y,m,d]=value.split('-').map(Number);
  const date=new Date(y,m-1,d);
  return y>=1950 && date<=today && date.getMonth()===m-1 && date.getDate()===d;
}
export function birthdaySelector(parent){
  function field(name,hint){
    const label=document.createElement('label'),select=document.createElement('select');
    label.textContent=name+' ';
    select.autocomplete='off';
    select.add(new Option(hint,''));
    label.append(select);parent.append(label);
    return select;
  }
  const day=field('Day','DD'),year=field('Year','YYYY'),month=field('Month','MM');
  const result=document.createElement('output');
  parent.append(result);
  function options(select,first,last,step=1){
    const old=select.value;
    select.length=1;
    for(let i=first;step*(last-i)>=0;i+=step){
      const n=String(i).padStart(2,'0');
      select.add(new Option(n,n));
    }
    select.value=old;
    if(select.selectedIndex<0)select.selectedIndex=0;
  }
  function update(){
    const today=new Date(),current=today.getFullYear();
    if(year.options[1]?.value!==String(current))options(year,current,1950,-1);
    const thisYear=Number(year.value)===current;
    options(month,1,thisYear?today.getMonth()+1:12);
    const last=month.value?new Date(Number(year.value)||2000,Number(month.value),0).getDate():31;
    options(day,1,thisYear&&Number(month.value)===today.getMonth()+1?today.getDate():last);
    result.value=validBirthday([year.value,month.value,day.value].join('-'),today)?'Valid date':'Choose a day, year and month.';
  }
  function clear(){
    for(const el of [day,year,month])el.selectedIndex=0;
    result.value='';
  }
  parent.onchange=update;
  parent.ontoggle=()=>parent.open?update():clear();
  const group=parent.parentElement;
  const home=parent.closest('.screen');
  const observer=new MutationObserver(()=>{
    if(group.hidden||!home?.classList.contains('active')){clear();parent.open=false;}
  });
  observer.observe(group,{attributes:true,attributeFilter:['hidden']});
  if(home)observer.observe(home,{attributes:true,attributeFilter:['class']});
  window.addEventListener('pagehide',clear);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)clear();});
  update();
}
