// Optional setup preview only. No storage or network access.
export function validBirthday(value,today=new Date()) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y,m,d]=value.split('-').map(Number);
  const date=new Date(y,m-1,d);
  return y>=1900 && date<=today && date.getMonth()===m-1 && date.getDate()===d && date.getFullYear()===y;
}
export function birthdayPreview(parent) {
  const input=document.createElement('input'), result=document.createElement('output');
  input.type='date';
  input.min='1900-01-01';
  const now=new Date();
  input.max=new Date(now.getTime()-now.getTimezoneOffset()*60000).toISOString().slice(0,10);
  input.setAttribute('aria-label','Birthday');
  input.autocomplete='off';
  input.oninput=()=>{
    result.textContent=validBirthday(input.value)?'Valid date':'Select a real date up to today.';
  };
  parent.append(input,result);
  parent.ontoggle=()=>{if(!parent.open){input.value='';result.textContent='';}};
}
