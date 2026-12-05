const pupils = document.querySelector('#pupils');
const spare = document.querySelector('#spare');
const map = document.querySelector('#map');
const result = document.querySelector('#result');
const error = document.querySelector('#error');
const printButton = document.querySelector('#print');

function update() {
  const valid = pupils.validity.valid && spare.validity.valid;
  printButton.disabled = !valid;
  map.replaceChildren();
  error.textContent = valid ? '' : 'Введите от 1 до 60 учеников и от 0 до 30 запасных стульев.';
  if (!valid) {
    result.textContent = 'Уточните параметры класса.';
    return;
  }
  const people = pupils.valueAsNumber;
  const capacity = Number(document.querySelector('input[name=seats]:checked').value);
  const desks = Math.ceil(people / capacity);
  for (let desk = 0; desk < desks; desk++) {
    const shape = document.createElement('span');
    shape.className = 'desk';
    for (let place = 0; place < capacity; place++) {
      const seat = document.createElement('span');
      seat.className = desk * capacity + place < people ? 'seat' : 'seat vacant';
      shape.append(seat);
    }
    map.append(shape);
  }
  const type = capacity === 1 ? 'одноместные' : 'двухместные';
  result.textContent = `Столы (${type}) — ${desks} шт. Стулья — ${people + spare.valueAsNumber} шт.`;
}
document.querySelector('.settings').addEventListener('input', update);
printButton.addEventListener('click', () => window.print());
update();