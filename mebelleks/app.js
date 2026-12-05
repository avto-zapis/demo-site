'use strict';
const byId=id=>document.getElementById(id);
const image=byId('image');
const overlay=byId('overlay');
const examples={back:[.5,.25,'Спинка'],seat:[.5,.59,'Сиденье'],arm:[.2,.52,'Подлокотник'],base:[.55,.8,'Основание или ножка']};
let points=[];
let selected=null;
let url='';
let uploaded=false;
let loadId=0;
function render(){
  overlay.replaceChildren();
  const im=image.getBoundingClientRect(),frame=byId('frame').getBoundingClientRect();
  const paint=(item,label,pending=false)=>{
    if(!item.location)return;
    const pin=document.createElement('span');pin.className='pin'+(pending?' pending':'');pin.textContent=label;
    pin.style.left=(im.left-frame.left+item.location[0]*im.width)+'px';
    pin.style.top=(im.top-frame.top+item.location[1]*im.height)+'px';
    overlay.append(pin);
  };
  points.forEach((point,index)=>paint(point,String(index+1)));
  if(selected)paint({location:selected},'+',true);
  const items=byId('items');items.replaceChildren();
  points.forEach((point,index)=>{
    const row=document.createElement('div');row.className='item';
    const text=document.createElement('span');text.textContent=(index+1)+'. '+point.area+': '+point.note;
    const remove=document.createElement('button');remove.type='button';remove.textContent='Убрать';
    remove.setAttribute('aria-label','Убрать отметку '+(index+1));
    remove.onclick=()=>{points.splice(index,1);render();byId('note').focus();};
    row.append(text,remove);items.append(row);
  });
  byId('save').disabled=!points.length;
}
image.onclick=event=>{
  const rect=image.getBoundingClientRect();
  selected=[(event.clientX-rect.left)/rect.width,(event.clientY-rect.top)/rect.height];
  render();byId('status').textContent='Точка выбрана. Добавьте комментарий.';
};
byId('file').onchange=()=>{
  const file=byId('file').files[0];
  if(!file)return;
  if(!/^image\/(jpeg|png|webp)$/.test(file.type)||file.size>12*1024*1024){
    byId('status').textContent='Выберите JPG, PNG или WebP до 12 МБ.';byId('file').value='';return;
  }
  const candidate=URL.createObjectURL(file), id=++loadId;
  const check=new Image();
  check.onload=()=>{
    if(id!==loadId){URL.revokeObjectURL(candidate);return;}
    if(url)URL.revokeObjectURL(url);
    url=candidate;uploaded=true;points=[];selected=null;image.src=url;image.alt='Фотография мебели пользователя';
    byId('legend').textContent='Нажмите на фото, чтобы отметить точное место. Можно добавить описание зоны без точки.';
    byId('status').textContent='Фотография готова к разметке.';render();
  };
  check.onerror=()=>{URL.revokeObjectURL(candidate);if(id===loadId)byId('status').textContent='Файл не открылся как изображение. Выберите другой.';};
  check.src=candidate;
};
image.onload=()=>{image.classList.toggle('tall',image.naturalHeight>image.naturalWidth*.9);render();};
window.addEventListener('resize',render);
byId('form').onsubmit=event=>{
  event.preventDefault();
  const note=byId('note').value.trim(),zone=examples[byId('zone').value];
  if(!note){byId('status').textContent='Опишите, что произошло.';byId('note').focus();return;}
  if(!selected&&!zone){byId('status').textContent='Отметьте место на фото или выберите зону.';byId('zone').focus();return;}
  if(points.length>=8){byId('status').textContent='В одном снимке помещается восемь отметок. Уберите лишнюю или сохраните этот снимок.';return;}
  points.push({location:selected||(!uploaded&&zone?[zone[0],zone[1]]:null),area:zone?zone[2]:'Место на фото',note});
  selected=null;byId('form').reset();byId('status').textContent='Отметка добавлена.';render();
};
function wrapped(ctx,line,maxWidth){
  const lines=[];let current='';
  for(const char of line){
    if(ctx.measureText(current+char).width>maxWidth&&current){lines.push(current.trim());current='';}
    current+=char;
  }
  if(current.trim())lines.push(current.trim());
  return lines;
}
byId('save').onclick=()=>{
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
  const scale=Math.min(1,930/image.naturalWidth,720/image.naturalHeight);
  const iw=Math.round(image.naturalWidth*scale),ih=Math.round(image.naturalHeight*scale);
  const cw=Math.max(iw,720),gap=22;
  ctx.font='18px system-ui';const lines=points.flatMap((point,index)=>wrapped(ctx,(index+1)+'. '+point.area+': '+point.note,cw-2*gap));
  canvas.width=cw;canvas.height=ih+78+lines.length*25;
  ctx.fillStyle='#fff9fb';ctx.fillRect(0,0,cw,canvas.height);
  const left=(cw-iw)/2;ctx.drawImage(image,left,0,iw,ih);
  points.forEach((point,index)=>{
    if(!point.location)return;
    const x=left+point.location[0]*iw, y=point.location[1]*ih;
    ctx.beginPath();ctx.arc(x,y,14,0,Math.PI*2);ctx.fillStyle='#743642';ctx.fill();
    ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.stroke();
    ctx.fillStyle='#fff';ctx.font='bold 15px system-ui';ctx.textAlign='center';ctx.fillText(String(index+1),x,y+5);
  });
  ctx.textAlign='left';ctx.fillStyle='#28201e';ctx.font='bold 21px system-ui';
  ctx.fillText(uploaded?'Отметки к ремонту мебели':'Пример отметок · фото из портфолио',gap,ih+33);
  ctx.font='18px system-ui';lines.forEach((line,i)=>ctx.fillText(line,gap,ih+61+i*25));
  canvas.toBlob(blob=>{
    if(!blob){byId('status').textContent='Не удалось создать файл. Попробуйте другое фото.';return;}
    const download=URL.createObjectURL(blob),link=document.createElement('a');link.href=download;link.download='mebelleks-remont.png';link.click();setTimeout(()=>URL.revokeObjectURL(download),1000);
  });
};
render();
