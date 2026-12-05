'use strict';
const byId=id=>document.getElementById(id);
const keys=['top','bottom','left','right'];
const edges=['Длинная 1','Длинная 2','Короткая 1','Короткая 2'];
const materials=['ЛДСП','МДФ','ХДФ','Столешница'];
const form=byId('form');
const storage='nish-konstruktiv-parts-v1';
let parts=[];
let editing=-1;
try{
  const data=JSON.parse(localStorage.getItem(storage));
  if(Array.isArray(data))parts=data.filter(row=>row&&typeof row.name==='string'&&typeof row.note==='string'&&materials.includes(row.material)&&['thickness','length','width','quantity'].every(key=>Number.isInteger(row[key])&&row[key]>0)&&Array.isArray(row.edges)&&row.edges.every(index=>Number.isInteger(index)&&edges[index]));
}catch{}
function make(tag,text,klass){
  const node=document.createElement(tag);node.textContent=text;
  if(klass)node.className=klass;
  return node;
}
function preview(){
  for(const key of keys)byId('edge-'+key).classList.toggle('selected',byId(key).checked);
  byId('preview-length').textContent=byId('length').value ? byId('length').value+' мм' : 'Длина';
  byId('preview-width').textContent=byId('width').value ? byId('width').value+' мм' : 'Ширина';
}
function reset(){
  editing=-1;form.reset();byId('cancel').hidden=true;
  byId('editor-title').textContent='Добавить деталь';byId('save').textContent='Добавить деталь';preview();
}
function edit(index){
  editing=index;const item=parts[index];
  for(const key of ['name','material','thickness','length','width','quantity','note'])byId(key).value=item[key];
  keys.forEach((key,i)=>{byId(key).checked=item.edges.includes(i);});
  byId('cancel').hidden=false;byId('editor-title').textContent='Правка детали';byId('save').textContent='Сохранить правку';
  byId('name').focus();preview();
}
function render(){
  const target=byId('rows');target.replaceChildren();
  parts.forEach((item,index)=>{
    const row=make('article','','part');const info=make('div','');
    info.append(make('strong',item.name),make('small',item.material+' · '+item.thickness+' мм · '+item.length+' × '+item.width+' мм · '+item.quantity+' шт.'));
    info.append(make('small',item.edges.length?'Кромка: '+item.edges.map(i=>edges[i]).join(', '):'Без кромки'));
    if(item.note)info.append(make('small',item.note));
    const actions=make('div','','actions');
    const change=make('button','Изменить');change.onclick=()=>edit(index);
    const remove=make('button','Убрать');remove.onclick=()=>{
      parts.splice(index,1);
      if(editing===index)reset();else if(editing>index)editing-=1;
      render();byId('name').focus();
    };
    actions.append(change,remove);row.append(info,actions);target.append(row);
  });
  byId('count').textContent=parts.length?parts.length+' поз. / '+parts.reduce((sum,row)=>sum+row.quantity,0)+' шт.':'';
  byId('empty').hidden=parts.length>0;
  byId('download').disabled=!parts.length;
  try{localStorage.setItem(storage,JSON.stringify(parts));}catch{}
}
form.oninput=preview;
form.onsubmit=event=>{
  event.preventDefault();
  const length=Number(byId('length').value),width=Number(byId('width').value);
  if(width>length){byId('status').textContent='Длина должна быть не меньше ширины. Сверьте обозначения сторон.';byId('length').focus();return;}
  const item={name:byId('name').value.trim()||'Деталь '+(editing>=0?editing+1:parts.length+1),material:byId('material').value,
    length,width,thickness:Number(byId('thickness').value),quantity:Number(byId('quantity').value),
    edges:keys.flatMap((key,i)=>byId(key).checked?[i]:[]),note:byId('note').value.trim()};
  const isEdit=editing>=0;
  if(isEdit)parts[editing]=item;else parts.push(item);
  reset();render();byId('status').textContent=isEdit?'Правка сохранена.':'Деталь добавлена.';
};
byId('cancel').onclick=()=>{reset();byId('status').textContent='Правка отменена.';};
const cell=value=>{
  const raw=String(value);const safe=/^[\s\uFEFF]*[=+\-@]/.test(raw)?"'"+raw:raw;
  return '"'+safe.replaceAll('"','""')+'"';
};
byId('download').onclick=()=>{
  const header=['Деталь','Материал','Толщина, мм','Длина, мм','Ширина, мм','Количество','Кромка','Комментарий'];
  const rows=parts.map(row=>[row.name,row.material,row.thickness,row.length,row.width,row.quantity,row.edges.map(i=>edges[i]).join(', '),row.note]);
  const csv='\uFEFF'+[header,...rows].map(row=>row.map(cell).join(';')).join('\r\n');
  const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));
  const link=document.createElement('a');link.href=url;link.download='konstruktiv-raspil.csv';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
};
preview();render();
