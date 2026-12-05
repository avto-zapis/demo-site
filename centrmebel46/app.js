const names = {amsterdam: 'Диван Амстердам', kozyrek: 'Кресло Козырёк', kub: 'Пуф Куб'};
const key = 'centrmebel46-showroom-selection';
const selected = new Set();
const buttons = [...document.querySelectorAll('[data-item]')];
const list = document.querySelector('#selection');
const status = document.querySelector('#status');
const printButton = document.querySelector('#print');

try {
  const previous = JSON.parse(localStorage.getItem(key) || '[]');
  if (Array.isArray(previous)) {
    previous.filter(id => Object.hasOwn(names, id)).forEach(id => selected.add(id));
  }
} catch {}

function update() {
  list.replaceChildren();
  buttons.forEach(button => {
    const active = selected.has(button.dataset.item);
    button.setAttribute('aria-pressed', String(active));
    button.textContent = active ? 'Убрать' : 'В подборку';
    button.setAttribute('aria-label', button.textContent + ' · ' + names[button.dataset.item]);
    if (active) {
      const row = document.createElement('li');
      row.textContent = names[button.dataset.item];
      list.append(row);
    }
  });
  status.textContent = selected.size ? `Моделей в подборке: ${selected.size}` : 'Добавьте модели из каталога.';
  printButton.disabled = selected.size === 0;
}
buttons.forEach(button => button.addEventListener('click', () => {
  const id = button.dataset.item;
  if (selected.has(id)) selected.delete(id);
  else selected.add(id);
  try { localStorage.setItem(key, JSON.stringify([...selected])); } catch {}
  update();
}));
printButton.addEventListener('click', () => window.print());
update();