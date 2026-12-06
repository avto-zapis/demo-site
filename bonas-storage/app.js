const q = selector => document.querySelector(selector);
const modules = {rail:'Штанга для одежды',shelves:'Проволочные полки',basket:'Сетчатые корзины',trousers:'Выдвижная брючница',shoes:'Выдвижная обувница'};
const key = 'bonas-layout-v2';
const width = q('#width'), range = q('#range'), note = q('#note');
let fills = ['rail','shelves','basket'];
let count = 3;
const finishes = {graphite:['Графит','#42454a'],white:['Белый','#f4f2ee']};
let finish = 'graphite';
try {
  const saved = JSON.parse(localStorage.getItem(key) || '{}');
  if (Number.isInteger(saved.width) && saved.width >= 1200 && saved.width <= 4200) width.value = saved.width;
  if ([2,3].includes(saved.count)) count = saved.count;
  if (Object.hasOwn(finishes,saved.finish)) finish = saved.finish;
  if (Array.isArray(saved.fills)) fills = fills.map((value,i) => Object.hasOwn(modules,saved.fills[i]) ? saved.fills[i] : value);
  if (typeof saved.note === 'string') note.value = saved.note.slice(0,240);
} catch {}
range.value = width.value;
q('[name=count][value="'+count+'"]').checked = true;
q('[name=finish][value='+finish+']').checked = true;
function fields() {
  const options = q('#options');
  options.replaceChildren();
  fills.slice(0,count).forEach((value,i)=>{
    const section = document.createElement('section');
    const heading = document.createElement('h3');
    const group = document.createElement('div');
    heading.id = 'section-'+i;
    heading.textContent = 'Секция '+(i+1);
    group.className = 'seg sm';
    group.setAttribute('role','radiogroup');
    group.setAttribute('aria-labelledby',heading.id);
    Object.entries(modules).forEach(([id,title])=>{
      const label = document.createElement('label');
      const radio = document.createElement('input');
      const caption = document.createElement('span');
      radio.type='radio';radio.name='module-'+i;radio.value=id;radio.checked=id===value;
      caption.textContent=title;
      radio.addEventListener('change',()=>{fills[i]=id;render();});
      label.append(radio,caption);group.append(label);
    });
    section.append(heading,group);options.append(section);
  });
}
function scene() {
  const svg = q('#rack');
  svg.replaceChildren();
  function shape(tag,attrs,content) {
    const node = document.createElementNS(svg.namespaceURI,tag);
    Object.entries(attrs).forEach(([key,value])=>node.setAttribute(key,value));
    if(content)node.textContent=content;
    svg.append(node);
  }
  const span = 280 + (width.valueAsNumber-1200)/3000*240;
  const start = (640-span)/2, step = span/count;
  const frame = finishes[finish][1];
  const line = (x1,y1,x2,y2,stroke=frame,sw=5) => shape('line',{x1,y1,x2,y2,stroke,'stroke-width':sw,'stroke-linecap':'round'});
  shape('rect',{x:0,y:0,width:640,height:410,fill:'#eee9e1'});
  shape('rect',{x:start-14,y:45,width:span+28,height:294,rx:9,fill:'#dad1c3'});
  shape('rect',{x:0,y:346,width:640,height:64,fill:'#ded8cf'});
  line(34,346,606,346,'#b3a998',2);
  line(start,55,start+span,55);
  for(let i=0;i<=count;i++){
    const x=start+i*step;
    line(x+1,55,x+1,335,'#776f62',7);line(x,55,x,335);
  }
  fills.slice(0,count).forEach((type,i)=>{
    const a=start+i*step+10,b=start+(i+1)*step-10;
    if(type==='rail'){
      line(a,105,b,105);
      for(let x=a+17,i=0;x<b-8;x+=25,i++){
        line(x,109,x,124,'#776752',2);
        shape('path',{d:'M'+(x-10)+' 145 L'+x+' 128 L'+(x+10)+' 145 V'+(218+i%2*22)+' H'+(x-10)+' Z',fill:['#9a735e','#e7dccc','#687077'][i%3]});
      }
    } else {
      const shelves = type==='shelves' ? [105,166,227,288] : type==='basket' ? [168,229,290] : type==='shoes' ? [223,278] : [188];
      shelves.forEach(y=>{
        if(type==='basket') shape('rect',{x:a,y:y-22,width:b-a,height:24,rx:4,fill:'#b7c1aa',stroke:'#52624a','stroke-width':2});
        shape('rect',{x:a,y:y-3,width:b-a,height:8,rx:2,fill:frame,stroke:'#776f62','stroke-width':1});
        for(let x=a+5;x<b;x+=10)line(x,y-8,x,y+4,'#68755d',1.5);
      });
    }
    shape('text',{x:(a+b)/2,y:374,'text-anchor':'middle',fill:'#394136','font-size':16},'Секция '+(i+1));
  });
}
function lines(){
  return fills.slice(0,count).map((id,i)=>'Секция '+(i+1)+' · '+modules[id]);
}
function render(){
  const valid = width.validity.valid;
  q('#error').textContent = valid ? '' : 'Введите ширину от 1200 до 4200 мм.';
  q('#finish-name').textContent = finishes[finish][0];
  q('#size').textContent = valid ? width.value + ' мм · '+finishes[finish][0] : 'Укажите ширину';
  const total = valid ? width.value + ' мм' : 'Уточните ширину';
  q('#total').textContent = q('#total2').textContent = total;
  q('#summary').textContent = valid ? 'Ширина стены · секций: '+count : 'Проверьте размер стены.';
  q('#print').disabled=q('#download').disabled=!valid;
  q('#rack').style.visibility=valid?'visible':'hidden';
  q('#details').replaceChildren(...fills.slice(0,count).map((id,i)=>{
    const row=document.createElement('div'), label=document.createElement('dt'), value=document.createElement('dd');
    label.textContent='Секция '+(i+1);value.textContent=modules[id];row.append(label,value);return row;
  }));
  q('#print-note').textContent=note.value.trim() ? 'Заметка · '+note.value.trim() : '';
  if(valid){
    scene();
    try { localStorage.setItem(key,JSON.stringify({width:width.valueAsNumber,count,fills,finish,note:note.value})); } catch {}
  }
}
range.addEventListener('input',()=>{width.value=range.value;render();});
width.addEventListener('input',()=>{if(width.validity.valid)range.value=width.value;render();});
document.querySelectorAll('[name=count]').forEach(input=>input.addEventListener('change',()=>{count=Number(input.value);fields();render();}));
document.querySelectorAll('[name=finish]').forEach(input=>input.addEventListener('change',()=>{finish=input.value;render();}));
note.addEventListener('input',render);
q('#print').addEventListener('click',()=>window.print());
q('#download').addEventListener('click',()=>{
  const text=['Бонас · эскиз гардеробной',q('#total').textContent+' · '+q('#summary').textContent,'Каркас · '+finishes[finish][0],...lines(),note.value.trim()].filter(Boolean).join('\n');
  const url=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));
  const link=document.createElement('a');link.href=url;link.download='bonas-eskiz.txt';link.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
});
fields();render();
