const arkon = {
  name: 'ARKON Мебель',
  mark: 'А',
  subtitle: 'Мебель на заказ · Липецк',
  phone: '+7 999 750-12-12',
  address: 'Липецк, Осенний проезд, 1А',
  minimum: 0,
  priceList: [],
  photos: [],
  featured: {
    src: 'kuhnya-arkon.jpg',
    alt: 'Кухня с белыми и тёмными древесными фасадами',
    caption: 'Кухня с контрастными фасадами из карточки ARKON Мебель.',
    gallery: 'https://2gis.ru/lipetsk/gallery/firm/70000001103371067'
  },
  swatches: {title:'Цвет фасадов', items:[['Молочный','#F1ECE0'],['Тёплый дуб','#AB815D'],['Графит','#484B52'],['Олива','#79806B'],['Песочный','#C8B6A1']]},
  catalog: [
    {type:'kitchen', title:'Кухни', description:'Выберите форму гарнитура и отметьте пожелания по наполнению.'},
    {type:'wardrobe', title:'Шкафы', description:'Подберите ширину, высоту и сочетание открытых и закрытых секций.'},
    {type:'hall', title:'Прихожие', description:'Соберите хранение для верхней одежды, обуви и повседневных вещей.'},
    {type:'dressing', title:'Гардеробные', description:'Распределите место между полками, открытыми секциями и штангами.'}
  ]
};
const text = {
  lead:'Настройте размеры, компоновку и цвет. Схема и сводка обновятся сразу.',
  qtyTitle:'Габариты',
  qtyHint:'для предварительного обсуждения',
  variantTitle:'Компоновка',
  addonTitle:'Что добавить в проект',
  sumLabel:'Ваш проект',
  cond:'Стоимость рассчитана по подключённым позициям.',
  condAsk:'Стоимость уточнит проектировщик после замера и согласования материалов.',
  formTitle:'Сводка для консультации',
  button:'Подготовить заявку',
  photosTitle:'Работы'
};
function size(k,label,unit,min,max,step,value) {
  return {k,label,unit,min,max,rmax:max,step,def:value};
}
function options(...names) {
  return names.map(name => ({name}));
}
function storage(type, title, variants, addons, depth) {
  return {
    ...arkon,
    id:'arkon-' + type,
    category:arkon.catalog.find(item => item.type === type).title,
    pic:'storage',
    text:{...text,h1:title},
    qty:[
      size('width','Ширина','мм',600,4500,10,1800),
      size('height','Высота','мм',1500,3000,10,2400),
      size('depth','Глубина','мм',250,850,10,depth)
    ],
    variants,
    addons:options(...addons)
  };
}
window.PROJECTS = {
  kitchen:{
    ...arkon,
    id:'arkon-kitchen',
    category:'Кухни',
    pic:'kitchen',
    text:{...text,h1:'Спланируйте кухню под ваше помещение',qtyTitle:'Длина гарнитура',qtyHint:'суммарно по стенам'},
    qty:[size('len','Длина гарнитура','м',1,15,.1,3)],
    shapes:{title:'Форма гарнитура',items:options('Прямая','Угловая','П-образная')},
    variants:[],
    addons:options('Секции с выдвижными ящиками','Пенал под технику','Зоны подсветки')
  },
  wardrobe:storage('wardrobe','Соберите шкаф по своим размерам',[
    {name:'Закрытый',parts:['door','door','door']},
    {name:'С открытыми полками',parts:['door','door','shelves']},
    {name:'Полки и штанга',parts:['door','rail','shelves']}
  ],['Выдвижные ящики','Дополнительные полки'],600),
  hall:storage('hall','Спланируйте хранение в прихожей',[
    {name:'Шкаф и скамья',parts:['door','door','bench']},
    {name:'Скамья у входа слева',parts:['bench','door','door']},
    {name:'Шкаф и полки',parts:['door','shelves','door']}
  ],['Выдвижные ящики','Дополнительные полки','Зоны подсветки'],450),
  dressing:storage('dressing','Соберите наполнение гардеробной',[
    {name:'Больше полок',parts:['shelves','rail','shelves']},
    {name:'Больше штанг',parts:['rail','shelves','rail']},
    {name:'С закрытой секцией',parts:['door','rail','shelves']}
  ],['Выдвижные ящики','Дополнительные полки','Зоны подсветки'],550)
};
