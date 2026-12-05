'use strict';
const byId = id => document.getElementById(id);
const source = 'https://tomsktorgstroy.ru/catalog/';
const products = [
  ['Витрина Л-3', 'Витрины', 'stellazhi_iz_dsp/'],
  ['Витрина Л-2', 'Витрины', 'stellazhi_iz_dsp/'],
  ['Торговая витрина АП-9', 'Витрины', 'katalog_torgovogo_oborudovaniya/'],
  ['Торговый стеллаж из ДСП', 'Стеллажи', 'stellazhi_iz_dsp/'],
  ['Металлический стеллаж', 'Стеллажи', 'metallicheskie_stellazhi/'],
  ['Стойка ресепшн по размерам', 'Стойки', 'resepshn/'],
  ['Торговый остров', 'Острова', 'torgovye_ostrova/']
];
const key = 'nish-torgstroy-order-v1';
let items = [];
let category = 'Все';
let attachment = null;
try {
  const saved = JSON.parse(localStorage.getItem(key));
  if (saved && Array.isArray(saved.items)) {
    items = saved.items.filter(row => products[row.id] && typeof row.size === 'string' && typeof row.quantity === 'string');
    byId('shop').value = saved.shop || '';
    byId('comment').value = saved.comment || '';
  }
} catch {}
function persist() {
  try { localStorage.setItem(key, JSON.stringify({ items, shop: byId('shop').value, comment: byId('comment').value })); } catch {}
  byId('export').disabled = !items.length && !attachment;
}
function make(tag, label, klass) {
  const node = document.createElement(tag); node.textContent = label;
  if (klass) node.className = klass;
  return node;
}
function catalog() {
  const target = byId('products'); target.replaceChildren();
  const search = byId('search').value.trim().toLowerCase();
  products.forEach(([name, group, path], id) => {
    if ((category !== 'Все' && group !== category) || !name.toLowerCase().includes(search)) return;
    const row = make('article', '', 'tile');
    const text = make('div', '');
    const link = make('a', 'Раздел каталога'); link.href = source + path;
    text.append(make('strong', name),link);
    const add = make('button', items.some(item => item.id === id) ? 'В комплекте' : 'Добавить');
    add.type = 'button'; add.disabled = items.some(item => item.id === id); add.setAttribute('aria-label', 'Добавить: ' + name);
    add.onclick = () => { items.push({ id, quantity: '1', size: '' }); refresh(); byId('status').textContent = 'Добавлено: ' + name; };
    row.append(text,add); target.append(row);
  });
  if (!target.children.length) target.append(make('p','Ничего не найдено. Измените запрос или выберите другую категорию.'));
}
function formField(title, type, value, onInput) {
  const label = make('label', title);
  const input = document.createElement('input'); input.type = type; input.value = value;
  if (type === 'number') {input.min=1;input.max=999;input.step=1;input.required=true;}
  else {input.maxLength=80;input.placeholder='Необязательно';}
  input.oninput = () => {onInput(input.value); persist();};
  label.append(input);
  return label;
}
function renderOrder() {
  const target = byId('items'); target.replaceChildren();
  byId('count').textContent = items.length ? '(' + items.length + ')' : '';
  byId('empty').hidden = items.length > 0;
  items.forEach(item => {
    const row = make('article','','row');
    const head = make('div','','row-head');
    const remove = make('button','Убрать'); remove.type='button';
    remove.setAttribute('aria-label','Убрать: '+products[item.id][0]);
    remove.onclick = () => { items=items.filter(entry=>entry!==item);refresh(); };
    head.append(make('strong',products[item.id][0]),remove);
    const fields = make('div','','pair');
    fields.append(formField('Количество','number',item.quantity,value=>{item.quantity=value;}),
      formField('Размеры, мм','text',item.size,value=>{item.size=value;}));
    row.append(head,fields);target.append(row);
  });
}
function refresh() {catalog();renderOrder();persist();}
for (const name of ['Все', ...new Set(products.map(product=>product[1]))]) {
  const button = make('button',name); button.type='button';
  button.setAttribute('aria-pressed',String(name===category));
  button.onclick = () => { category=name; for (const other of byId('filters').children) other.setAttribute('aria-pressed',String(other===button)); catalog(); };
  byId('filters').append(button);
}
byId('search').oninput=catalog;
byId('shop').oninput=persist;
byId('comment').oninput=persist;
const fileField=byId('plan');
function setAttachment(file) {
  attachment=file;
  byId('remove-plan').hidden=!file;
  byId('attachment').textContent=file ? file.name : 'PDF, JPG или PNG до 8 МБ.';
  persist();
}
fileField.onchange=()=>{
  const file=fileField.files[0];
  if (file && (!/\.(pdf|jpe?g|png)$/i.test(file.name) || file.size>8*1024*1024)) {
    fileField.value='';setAttachment(null);byId('attachment').textContent='Выберите PDF, JPG или PNG до 8 МБ.';return;
  }
  setAttachment(file||null);
};
byId('remove-plan').onclick=()=>{fileField.value='';setAttachment(null);};
const escape = text => String(text).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
byId('export').onclick=()=>{
  const invalid=Array.from(byId('items').querySelectorAll('input')).find(input=>!input.validity.valid);
  if(invalid){invalid.reportValidity();return;}
  const rows=items.map(({id,quantity,size})=>'<li>'+escape(products[id][0])+' · '+escape(quantity)+' шт. · '+escape(size||'размеры уточнить')+'</li>').join('');
  const file=attachment;
  const save = data => {
    const doc='<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="robots" content="noindex, nofollow"><title>Комплект ТоргСтрой</title><h1>Комплект оборудования</h1><p>'+escape(byId('shop').value||'Формат уточнить')+'</p><ul>'+rows+'</ul><p>'+escape(byId('comment').value)+'</p>'+(file?'<a download="'+escape(file.name)+'" href="'+escape(data)+'">Скачать вложение: '+escape(file.name)+'</a>':'')+'<p>Черновик для обсуждения с менеджером.</p></html>';
    const url=URL.createObjectURL(new Blob([doc],{type:'text/html;charset=utf-8'})); const link=document.createElement('a');
    link.href=url;link.download='torgstroy-komplekt.html';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
    byId('status').textContent='Комплект подготовлен для скачивания.';
  };
  if(!file){save('');return;}
  const reader=new FileReader();reader.onload=()=>save(reader.result);
  reader.onerror=()=>{byId('status').textContent='Файл не прочитался. Выберите его заново.';};reader.readAsDataURL(file);
};
refresh();
