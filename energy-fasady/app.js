const profiles = [
  {id: '001', title: '3D-фрезеровка', image: 'p001.webp', finishes: ['Эмаль', 'Плёнка']},
  {id: '002', title: 'Неоклассика', image: 'p002.webp', finishes: ['Эмаль', 'Плёнка']},
  {id: '006', title: 'Лёгкая фрезеровка', image: 'p006.webp', finishes: ['Эмаль', 'Плёнка']},
  {id: '018', title: 'Классика', image: 'p018.webp', finishes: ['Эмаль', 'Плёнка', 'Шпон']},
];

const samples = document.querySelector('#samples');
const template = document.querySelector('#sample-template');

['Верхний ряд', 'Нижний ряд'].forEach((label, index) => {
  const section = template.content.firstElementChild.cloneNode(true);
  const profile = section.querySelector('.profile');
  const finish = section.querySelector('.finish');
  const image = section.querySelector('img');
  const code = section.querySelector('.code');
  section.querySelector('h2').textContent = label;
  profiles.forEach(item => profile.add(new Option(item.id + ' · ' + item.title, item.id)));
  profile.selectedIndex = index === 0 ? 1 : 3;

  function update() {
    const item = profiles.find(candidate => candidate.id === profile.value);
    const previousFinish = finish.value;
    finish.replaceChildren(...item.finishes.map(value => new Option(value, value)));
    if (item.finishes.includes(previousFinish)) finish.value = previousFinish;
    image.src = item.image;
    image.alt = item.title + ', артикул ' + item.id;
    section.querySelector('.caption').textContent = 'Доступные покрытия: ' + item.finishes.join(', ').toLowerCase();
  }

  profile.addEventListener('change', update);
  finish.addEventListener('change', () => {
    code.placeholder = finish.value === 'Эмаль' ? 'Например, RAL 1019' : 'Код из каталога материалов';
  });
  update();
  samples.append(section);
});

document.querySelector('#print').addEventListener('click', () => window.print());
