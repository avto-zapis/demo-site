'use strict';
const byId = id => document.getElementById(id);
const form = byId('settings');
const dims = ['width', 'height', 'depth'];
const defaults = [2100, 2450, 600];
const labels = ['Ширина', 'Высота', 'Глубина'];
const types = ['Длинная одежда', 'Короткая одежда', 'Полки', 'Ящики'];
const variants = ['Больше места для одежды', 'Больше полок'];
const key = 'nish-tomshkaf-sketch-v1';
const initial = () => ({ dimensions: defaults.map(String), doors: 0, selected: 0, layouts: [[0, 1, 2], [1, 2, 3]], notes: '' });
let state = initial();
try {
  const saved = JSON.parse(localStorage.getItem(key));
  if (saved && Array.isArray(saved.dimensions) && saved.dimensions.length === 3 &&
      saved.dimensions.every(value => typeof value === 'string') &&
      [0, 1].includes(saved.selected) && [0, 1, 2].includes(saved.doors) &&
      typeof saved.notes === 'string' && Array.isArray(saved.layouts) && saved.layouts.length === 2 &&
      saved.layouts.every(layout => Array.isArray(layout) && layout.length > 0 && layout.length <= 4 && layout.every(type => types[type]))) state = saved;
} catch {}
dims.forEach((name, i) => { byId(name).value = state.dimensions[i]; });
byId('doors').selectedIndex = state.doors;
byId('notes').value = state.notes;
form.elements.variant.value = String(state.selected);
const canvas = byId('drawing');
const ctx = canvas.getContext('2d');

function dimensions() {
  return dims.map((name, i) => {
    const field = byId(name);
    return field.value !== '' && field.validity.valid ? Number(field.value) : defaults[i];
  });
}
function summary() {
  const measures = dims.map((name, i) => {
    const field = byId(name);
    return labels[i] + ': ' + (field.value && field.validity.valid ? field.value + ' мм (примерно)' : 'уточнить на замере');
  });
  const door = byId('doors').selectedOptions[0].textContent;
  return ['Эскиз шкафа для ТомШкафа', ...measures, 'Открывание: ' + door, 'Вариант: ' + variants[state.selected],
    ...state.layouts[state.selected].map((type, i) => 'Секция ' + (i + 1) + ': ' + types[type]),
    'Заметка: ' + (state.notes.trim() || 'нет'), 'Эскиз для обсуждения. Размеры и конструкцию подтвердит проектировщик.'].join('\n');
}
function draw() {
  const [width, height] = dimensions();
  ctx.fillStyle = '#eee5d7';
  ctx.fillRect(0, 0, 900, 650);
  const scale = Math.min(350 / width, 410 / height);
  const w = width * scale;
  const h = height * scale;
  const y = 110;
  for (const [i, layout] of state.layouts.entries()) {
    const x = 225 + i * 450 - w / 2;
    ctx.fillStyle = i === state.selected ? '#77432d' : '#554638';
    ctx.font = '650 19px system-ui';
    ctx.textAlign = 'center';
    ctx.fillText(variants[i], x + w / 2, 49);
    ctx.font = '16px system-ui';
    ctx.fillText(byId('width').value && byId('width').validity.valid ? width + ' мм' : 'Ширина по замеру', x + w / 2, 84);
    ctx.strokeStyle = '#786653';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(x, 92); ctx.lineTo(x + w, 92); ctx.stroke();
    const section = w / layout.length;
    layout.forEach((type, index) => {
      const col = x + index * section;
      ctx.fillStyle = ['#d9b891', '#e4c9a9', '#f4e3c9', '#d2a27a'][type];
      ctx.fillRect(col, y, section, h);
      ctx.strokeStyle = '#5c4b3b';
      ctx.lineWidth = 2;
      ctx.strokeRect(col, y, section, h);
      const rows = type === 2 ? [.2, .4, .6, .8] : type === 3 ? [.55, .7, .85] : type === 1 ? [.18, .63] : [.17];
      rows.forEach(r => {
        ctx.beginPath();ctx.moveTo(col + 4, y + h * r);ctx.lineTo(col + section - 4, y + h * r);ctx.stroke();
        if (type === 3) {
          ctx.beginPath();ctx.moveTo(col + section * .4, y + h * r + 12);ctx.lineTo(col + section * .6, y + h * r + 12);ctx.stroke();
        }
      });
      if (type < 2) {
        ctx.beginPath();ctx.moveTo(col + section * .15, y + h * .25);ctx.lineTo(col + section * .85, y + h * .25);ctx.stroke();
      }
    });
    ctx.strokeStyle = i === state.selected ? '#81442b' : '#8b7662';
    ctx.lineWidth = i === state.selected ? 6 : 3;
    ctx.strokeRect(x, y, w, h);
    ctx.fillStyle = '#554638';
    ctx.font = '16px system-ui';
    ctx.fillText(layout.length + (layout.length === 1 ? ' секция' : ' секции'), x + w / 2, y + h + 30);
  }
  ctx.fillStyle = '#66594c';
  ctx.font = '17px system-ui';
  ctx.fillText('Одинаковый масштаб для сравнения', 450, 628);
  byId('size-label').textContent = dims.every(name => byId(name).value && byId(name).validity.valid)
    ? dimensions().join(' × ') + ' мм' : 'Часть размеров уточняется';
}
function refresh() {
  dims.forEach((name, i) => { state.dimensions[i] = byId(name).value; });
  state.doors = byId('doors').selectedIndex;
  state.notes = byId('notes').value;
  const invalid = dims.find(name => !byId(name).validity.valid);
  const [w] = dimensions();
  const narrow = byId('width').value && w / state.layouts[state.selected].length < 380;
  byId('notice').textContent = invalid ? 'Проверьте размер: ' + labels[dims.indexOf(invalid)].toLowerCase() + '. Допустимый диапазон указан под полями.'
    : narrow ? 'Секции получились узкими. Уберите одну секцию или отметьте это для проектировщика.' : '';
  byId('download').disabled = !!invalid;
  byId('copy').disabled = !!invalid;
  byId('result').textContent = summary();
  canvas.setAttribute('aria-label', 'Схема. ' + state.layouts.map((layout, i) => variants[i] + ': ' + layout.map(type => types[type]).join(', ')).join('. '));
  try { localStorage.setItem(key, JSON.stringify(state)); } catch {}
  draw();
}
function renderSections() {
  const container = byId('sections');
  container.replaceChildren();
  const layout = state.layouts[state.selected];
  layout.forEach((value, i) => {
    const row = document.createElement('div');
    row.className = 'section-row';
    const select = document.createElement('select');
    select.setAttribute('aria-label', 'Наполнение секции ' + (i + 1));
    types.forEach((type, index) => select.add(new Option(type, index, false, value === index)));
    select.addEventListener('change', () => { layout[i] = Number(select.value); refresh(); });
    const remove = document.createElement('button');
    remove.type = 'button'; remove.textContent = 'Убрать';
    remove.setAttribute('aria-label', 'Убрать секцию ' + (i + 1));
    remove.disabled = layout.length === 1;
    remove.onclick = () => { layout.splice(i, 1); renderSections(); container.querySelectorAll('select')[Math.min(i, layout.length - 1)].focus(); refresh(); };
    row.append(select, remove); container.append(row);
  });
  const add = document.createElement('button');
  add.type = 'button'; add.textContent = 'Добавить секцию'; add.disabled = layout.length >= 4;
  add.onclick = () => { layout.push(2); renderSections(); container.querySelector('div:last-of-type select').focus(); refresh(); };
  container.append(add);
}
form.addEventListener('input', event => { if (!event.target.matches('select, input[type=radio]')) refresh(); });
byId('doors').addEventListener('change', refresh);
form.addEventListener('change', event => {
  if (event.target.name !== 'variant') return;
  state.selected = Number(event.target.value); renderSections(); refresh();
});
form.addEventListener('submit', event => event.preventDefault());
byId('copy').onclick = async () => {
  try { await navigator.clipboard.writeText(summary()); byId('feedback').textContent = 'Сводка скопирована.'; }
  catch { byId('feedback').textContent = 'Откройте сводку проекта и скопируйте текст вручную.'; byId('result').parentElement.open = true; }
};
byId('download').onclick = () => {
  const output = document.createElement('canvas');
  output.width = 900; output.height = 1110;
  const pen = output.getContext('2d');
  pen.fillStyle = '#fffdf8'; pen.fillRect(0, 0, 900, 1110); pen.drawImage(canvas, 0, 0);
  pen.fillStyle = '#241e19'; pen.font = '19px system-ui';
  let y = 683;
  for (const line of summary().split('\n')) {
    let current = '';
    for (const word of line.split(' ')) {
      if (pen.measureText(current + ' ' + word).width > 815 && current) { pen.fillText(current, 42, y); y += 24; current = ''; }
      current += (current ? ' ' : '') + word;
    }
    pen.fillText(current, 42, y, 815); y += 27;
  }
  output.toBlob(blob => {
    if (!blob) { byId('feedback').textContent = 'Не удалось сохранить рисунок. Скопируйте сводку.'; return; }
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a'); link.href = url; link.download = 'tomshkaf-eskiz.png'; link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
};
renderSections();
refresh();

