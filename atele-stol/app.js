const get = id => document.getElementById(id);
const ids = ['nw', 'nd', 'dw', 'dd', 'cd'];
const fields = ids.map(get);
const sliders = ids.map(id => get(id + '-range'));
const key = 'atele-desk-fit-v1';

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
  get('print').disabled = !valid;
  get('drawing').style.visibility = valid ? 'visible' : 'hidden';

  if (valid) {
    draw(...values);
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
    render();
  });
  slider.addEventListener('input', () => {
    field.value = slider.value;
    render();
  });
});
get('print').addEventListener('click', () => window.print());
const bar = get('mbar');
new IntersectionObserver(([entry]) => {
  bar.classList.toggle('off', entry.isIntersecting);
  bar.tabIndex = entry.isIntersecting ? -1 : 0;
}, { threshold: 0.3 }).observe(get('sum'));
render();
