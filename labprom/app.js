'use strict';
const byId=id=>document.getElementById(id);
const base='https://lab-prom.ru/laboratornaya-mebel/';
const catalog=[
  ['Стол лаборанта','stol-laboratornyj/'],
  ['Стол лаборанта с подвесной тумбой','stol-laboratornyj/'],
  ['Стол на металлическом каркасе','stol-laboratornyj/'],
  ['Подкатная тумба','?page_id=1202'],
  ['Лабораторный шкаф','?page_id=501'],
  ['Стол подсобный','stoly-podsobnye/']
];
const href=path=>path.startsWith('?')?'https://lab-prom.ru/'+path:base+path;
const localKey='nish-labprom-rooms-v1';
let rooms=[{name:'Кабинет 1', rows:[]}];
let active=0;
try {
  const value=JSON.parse(localStorage.getItem(localKey));
  if(value && Array.isArray(value.rooms) && value.rooms.length && value.rooms.every(room=>typeof room.name==='string' && Array.isArray(room.rows) && room.rows.every(row=>catalog[row.id] && typeof row.note==='string' && typeof row.quantity==='string'))){
    rooms=value.rooms;active=Math.min(rooms.length-1,Math.max(0,Number(value.active)||0));
  }
}catch{}
const make=(tag,text,klass)=>{const node=document.createElement(tag);node.textContent=text;if(klass)node.className=klass;return node;};
const room=()=>rooms[active];
function persist(){
  try{localStorage.setItem(localKey,JSON.stringify({rooms,active}));}catch{}
  byId('export').disabled=!rooms.some(item=>item.rows.length);
}
function tally(){
  const target=byId('totals');target.replaceChildren();
  rooms.forEach((item,index)=>{
    const sum=item.rows.reduce((total,row)=>total+(Number(row.quantity)||0),0);
    target.append(make('p',(item.name.trim()||'Помещение '+(index+1))+' · '+item.rows.length+' поз. · '+sum+' шт.'));
  });
}
function navigation(){
  const target=byId('rooms'); target.replaceChildren();
  rooms.forEach((item,index)=>{
    const btn=make('button',item.name.trim()||'Помещение '+(index+1));
    btn.type='button'; if(index===active) btn.setAttribute('aria-current','true');
    btn.onclick=()=>{active=index;render();byId('name').focus();};
    target.append(btn);
  });
}
function field(name,type,value,update){
  const label=make('label',name);
  const input=document.createElement('input');input.type=type;input.value=value;
  if(type==='number'){input.min=1;input.max=999;input.step=1;input.required=true;}
  else{input.maxLength=180;input.placeholder='Необязательно';}
  input.oninput=()=>{update(input.value);tally();persist();}; label.append(input);return label;
}
function render(){
  navigation();byId('name').value=room().name;byId('remove-room').disabled=rooms.length===1;
  const target=byId('lines');target.replaceChildren();
  room().rows.forEach((entry,index)=>{
    const node=make('div','','line');
    const [name,path]=catalog[entry.id];
    const head=make('div','');
    const link=make('a','В каталоге ↗');link.href=href(path);head.append(make('strong',name),link);
    const remove=make('button','Убрать');remove.type='button';
    remove.setAttribute('aria-label','Убрать позицию '+(index+1));
    remove.onclick=()=>{room().rows.splice(index,1);render();byId('add-row').focus();};
    node.append(head,field('Кол-во','number',entry.quantity,value=>{entry.quantity=value;}),
      field('Размеры и пожелания','text',entry.note,value=>{entry.note=value;}),remove);target.append(node);
  });
  byId('empty').hidden=room().rows.length>0;
  tally();persist();
}
catalog.forEach(([name],i)=>byId('product').add(new Option(name,i)));
byId('name').oninput=()=>{room().name=byId('name').value;navigation();tally();persist();};
byId('add-row').onclick=()=>{
  room().rows.push({id:Number(byId('product').value),quantity:'1',note:''});render();
  byId('lines').lastElementChild.querySelector('input').focus();
};
byId('add-room').onclick=()=>{rooms.push({name:'Кабинет '+(rooms.length+1),rows:[]});active=rooms.length-1;render();byId('name').select();};
byId('clone').onclick=()=>{
  rooms.push({name:(room().name.trim()||'Кабинет')+' (копия)',rows:room().rows.map(row=>({...row}))});
  active=rooms.length-1;render();byId('name').select();
};
byId('remove-room').onclick=()=>{
  if(rooms.length===1||!window.confirm('Удалить помещение и его позиции?'))return;
  rooms.splice(active,1);active=Math.min(active,rooms.length-1);render();byId('name').focus();
};
const cell=value=>{
  const raw=String(value); const safe=/^[\s\uFEFF]*[=+\-@]/.test(raw)?"'"+raw:raw;
  return '"'+safe.replaceAll('"','""')+'"';
};
byId('export').onclick=()=>{
  const invalid=rooms.findIndex(item=>item.rows.some(row=>!Number.isInteger(Number(row.quantity))||Number(row.quantity)<1||Number(row.quantity)>999));
  if(invalid>=0){active=invalid;render();byId('lines').querySelector(':invalid').reportValidity();return;}
  const rows=[['Помещение','Изделие','Количество','Размеры и пожелания','Каталог']];
  rooms.forEach((item,index)=>item.rows.forEach(row=>rows.push([item.name.trim()||'Помещение '+(index+1),catalog[row.id][0],row.quantity,row.note,href(catalog[row.id][1])])));
  const csv='\uFEFF'+rows.map(row=>row.map(cell).join(';')).join('\r\n');
  const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));
  const link=document.createElement('a');link.href=url;link.download='labprom-vedomost.csv';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  byId('status').textContent='Ведомость подготовлена для скачивания.';
};
render();
