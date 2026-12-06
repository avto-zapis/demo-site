const get = id => document.getElementById(id);
const ids = ['nw', 'nd', 'dw', 'dd', 'cd'];
const fields = ids.map(get);
const sliders = ids.map(id => get(id + '-range'));
const key = 'atele-desk-fit-v1';
const catalog = document.querySelector('[name=model][value=catalog]');
const custom = document.querySelector('[name=model][value=custom]');
const plan = get('plan');

try {
  const saved = JSON.parse(localStorage.getItem(key) || '[]');
  if (Array.isArray(saved)) {
    fields.forEach((field, i) => {
      if (Number.isInteger(saved[i]) && saved[i] >= Number(field.min) && saved[i] <= Number(field.max)) {
        field.value = saved[i];
      }
    });
  }
} catch {}

function attrs(id, values) {
  Object.entries(values).forEach(([name, value]) => get(id).setAttribute(name, value));
}

function draw(nw, nd, dw, dd, cd) {
  const scale = Math.min(524 / Math.max(nw, dw), 250 / Math.max(nd, dd + cd));
  const top = 36;
  const left = 320 - nw * scale / 2;
  const right = 320 + nw * scale / 2;
  const bottom = top + nd * scale;
  const deskWidth = dw * scale;
  const deskDepth = dd * scale;
  const zoneWidth = Math.min(deskWidth, 144);
  const zoneDepth = cd * scale;
  attrs('wall', { d: 'M' + left + ' ' + bottom + 'V' + top + 'H' + right + 'V' + bottom + 'Z' });
  attrs('desk', { x: 320 - deskWidth / 2, y: top, width: deskWidth, height: deskDepth });
  attrs('zone', { x: 320 - zoneWidth / 2, y: top + deskDepth, width: zoneWidth, height: zoneDepth, opacity: cd ? 1 : 0 });
  attrs('desk-label', { x: 320, y: top + deskDepth / 2, opacity: deskDepth >= 23 && deskWidth >= 48 ? 1 : 0 });
  attrs('zone-label', { x: 320, y: top + deskDepth + zoneDepth / 2, opacity: zoneDepth >= 23 && zoneWidth >= 137 ? 1 : 0 });
}

function drawRoom(nw, nd, dw, dd, cd) {
  const scale = 388 / Math.max(nw, dw);
  const a = 320 - nw * scale / 2;
  const b = 320 + nw * scale / 2;
  const left = 320 - dw * scale / 2;
  const right = 320 + dw * scale / 2;
  const depth = 102 * dd / Math.max(nd, dd + cd);
  const chairDepth = 102 * cd / Math.max(nd, dd + cd);
  const shift = depth * .35;
  const top = 120 + depth * .43;
  const floor = 213 + depth * .6;
  const cabinet = Math.min(95, (right - left) * .32);
  const renderCabinet = catalog.checked && cabinet > 22;
  const leg = Math.min(12, (right - left) * .10);
  const chairWidth = Math.min(152, (right - left) * .76);
  const chairColor = nd >= dd + cd && nw >= dw ? '#a98166' : '#963a46';
  get('scene').innerHTML = `
    <defs>
      <linearGradient id="plaster" x2="0" y2="1"><stop stop-color="#f6eee7"/><stop offset="1" stop-color="#ded0c4"/></linearGradient>
      <linearGradient id="walnut" x2="0" y2="1"><stop stop-color="#c39372"/><stop offset="1" stop-color="#9d694d"/></linearGradient>
      <linearGradient id="ground" x2="0" y2="1"><stop stop-color="#c6ad99"/><stop offset="1" stop-color="#e4d2c2"/></linearGradient>
    </defs>
    <rect width="640" height="320" fill="url(#plaster)"/>
    <path d="M0 213H640V320H0Z" fill="url(#ground)"/>
    <path d="M0 0H${a}V213L0 286Z" fill="#dfcec2"/>
    <path d="M640 0H${b}V213L640 286Z" fill="#cbb7aa"/>
    <path d="M${a} 213H${b}" stroke="#aa9081" stroke-width="2"/>
    <path d="M${left} ${floor}H${right+shift}L${right+shift+21} ${floor+13}H${left-7}Z" fill="#4c3227" opacity=".16"/>
    <path d="M${left+shift+leg/2} ${top}H${left+shift+leg*1.5}V${floor}H${left+shift+leg/2}Z" fill="#80533f"/>
    <path d="M${right+shift-leg*1.5} ${top}H${right+shift-leg/2}V${floor}H${right+shift-leg*1.5}Z" fill="#754737"/>
    ${renderCabinet ? `<rect x="${right+shift-cabinet}" y="${top+8}" width="${cabinet-5}" height="${floor-top-8}" rx="2" fill="#a16c51"/>
      <path d="M${right+shift-cabinet+3} ${top+12}h${cabinet-11}v21h-${cabinet-11}z" fill="#59382d"/>
      <path d="M${right+shift-cabinet+3} ${top+37}h${cabinet-11}m-${cabinet-11} 20h${cabinet-11}" stroke="#764939" stroke-width="2"/>
      <path d="M${right+shift-cabinet+8} ${top+45}h11m-11 20h11" stroke="#f1d7be" stroke-width="2" stroke-linecap="round"/>` : ''}
    <path d="M${left} 120H${right}L${right+shift} ${top}H${left+shift}Z" fill="url(#walnut)"/>
    <path d="M${left+shift} ${top}H${right+shift}v9H${left+shift}z" fill="#684334"/>
    ${cd ? `<path d="M${320-chairWidth/2} ${floor+7}H${320+chairWidth/2}l15 ${chairDepth * .56}H${320-chairWidth/2-12}Z" fill="${chairColor}" fill-opacity=".26" stroke="${chairColor}" stroke-width="2" stroke-dasharray="6 5"/>` : ''}
  `;
}

function describe(value) {
  if (value === 0) return 'Без запаса';
  return value > 0 ? 'Свободно ' + value + ' мм' : 'Не хватает ' + Math.abs(value) + ' мм';
}

function render() {
  const valid = fields.every(field => field.validity.valid);
  const values = fields.map(field => field.valueAsNumber);
  const [nw, nd, dw, dd, cd] = values;
  const width = nw - dw;
  const depth = nd - dd - cd;
  const fit = width >= 0 && depth >= 0;
  const result = valid ? (fit ? 'Помещается' : 'Не хватает места') : 'Проверьте размеры';
  get('result').textContent = get('mobile-result').textContent = result;
  get('result').classList.toggle('needs-space', valid && !fit);
  get('by-width').textContent = valid ? describe(width) : '—';
  get('by-depth').textContent = valid ? describe(depth) : '—';
  get('niche-size').textContent = valid ? nw + ' × ' + nd + ' мм' : '—';
  get('desk-size').textContent = valid ? dw + ' × ' + dd + ' мм' : '—';
  get('chair-size').textContent = valid ? cd + ' мм' : '—';
  get('print').disabled = get('download').disabled = !valid;
  plan.classList.toggle('preview-invalid', !valid);
  const view = document.querySelector('[name=view]:checked').value;
  plan.dataset.view = view;
  get('view-label').textContent = view === 'plan' ? 'План · вид сверху' : (catalog.checked ? 'Орех · стол из каталога' : 'Стол по вашим размерам');

  if (valid) {
    draw(...values);
    drawRoom(...values);
    try { localStorage.setItem(key, JSON.stringify(values)); } catch {}
  }
}

fields.forEach((field, i) => {
  const slider = sliders[i];
  function syncSlider() {
    slider.max = Math.max(4000, field.valueAsNumber);
    slider.value = field.value;
  }
  syncSlider();
  field.addEventListener('input', () => {
    if (field.validity.valid) syncSlider();
    if (i === 2 || i === 3) custom.checked = true;
    render();
  });
  slider.addEventListener('input', () => {
    field.value = slider.value;
    if (i === 2 || i === 3) custom.checked = true;
    render();
  });
});
if (get('dw').valueAsNumber !== 1200 || get('dd').valueAsNumber !== 600) custom.checked = true;

catalog.addEventListener('change', () => {
  get('dw').value = 1200;
  get('dd').value = 600;
  sliders[2].max = 4000;
  sliders[3].max = 4000;
  sliders[2].value = 1200;
  sliders[3].value = 600;
  render();
});
custom.addEventListener('change', render);
document.querySelectorAll('[name=view]').forEach(input => input.addEventListener('change', render));

get('print').addEventListener('click', () => window.print());
get('download').addEventListener('click', () => {
  if (!fields.every(field => field.validity.valid)) return;
  const rows = [
    'Ателье мебели. Эскиз стола',
    'Модель: ' + (catalog.checked ? 'Письменный стол из каталога, орех' : 'Стол по своим размерам'),
    'Ниша: ' + get('niche-size').textContent,
    'Стол: ' + get('desk-size').textContent,
    'Место для стула: ' + get('chair-size').textContent,
    'По ширине: ' + get('by-width').textContent,
    'По глубине: ' + get('by-depth').textContent,
  ];
  const url = URL.createObjectURL(new Blob([rows.join('\n')], {type:'text/plain;charset=utf-8'}));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'atele-stol-eskiz.txt';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});
const bar = get('mbar');
new IntersectionObserver(([entry]) => {
  bar.classList.toggle('off', entry.isIntersecting);
  bar.tabIndex = entry.isIntersecting ? -1 : 0;
}, { threshold: 0.3 }).observe(get('sum'));
render();
