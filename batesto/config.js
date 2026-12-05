const works = [
  {id:'wood',type:'kitchen', title:'Белая кухня с древесной столешницей', detail:'Светлые фасады и контрастная рабочая поверхность.', file:'wood.webp'},
  {id:'high',type:'kitchen', title:'Кухня с антресолями', detail:'Хранение до потолка и ровная линия фасадов.', file:'high.webp'},
  {id:'frame',type:'kitchen', title:'Кухня с рамочными фасадами', detail:'Светлые фасады и подсветка рабочей зоны.', file:'frame.webp'},
  {id:'stairs',type:'storage', title:'Шкаф под лестницей', detail:'Встроенное хранение в пространстве со скосом.', file:'stairs.webp'},
  {id:'mirror',type:'storage', title:'Шкаф с зеркалом и подсветкой', detail:'Зеркальная секция и свет в составе мебели.', file:'mirror.webp'}
];
const batesto = {
  name:'Batesto', mark:'Б', subtitle:'Мастерская мебели · Липецк',
  phone:'+7 920 520-50-62', address:'Липецк, Поперечный проезд, с27А',
  minimum:0, variants:[], priceList:[], photos:[], works,
  swatches:{title:'Тон для эскиза',items:[['Молочный','#e6ddd0'],['Дуб','#ac815c'],['Серо-зелёный','#75847c'],['Графит','#484947']]},
  text:{
    qtyTitle:'Размеры для эскиза', qtyHint:'примерные, до замера', variantTitle:'Наполнение',
    addonTitle:'Что обсудить на замере', sumLabel:'Ваш проект',
    cond:'Уточните стоимость после замера.', condAsk:'Стоимость зависит от размеров, материалов и фурнитуры.',
    formTitle:'Сводка для замера', button:'Собрать сводку', photosTitle:'Работы'
  }
};
const option = (name, parts) => ({name,parts});
const dim = (k,label,unit,min,max,step,def) => ({k,label,unit,min,max,rmax:max,step,def});
window.PROJECTS = {
  kitchen:{
    ...batesto, id:'batesto-kitchen', category:'Кухни', pic:'kitchen',
    text:{...batesto.text,h1:'Кухня начинается с выбора деталей', lead:'Возьмите за основу понравившиеся работы Batesto, добавьте размеры и пожелания. Сводку можно сохранить к замеру.'},
    qty:[dim('len','Длина гарнитура','м',1,12,.1,3)],
    shapes:{title:'Форма гарнитура',items:['Прямая','Угловая','П-образная'].map(name=>option(name))},
    addons:['Зоны подсветки','Пенал под технику','Секции с ящиками'].map(name=>option(name))
  },
  storage:{
    ...batesto, id:'batesto-storage', category:'Шкафы', pic:'storage',
    text:{...batesto.text,h1:'Шкаф для вашего пространства',lead:'Отметьте работы, которые подсказывают идею. Укажите размеры ниши и важные детали для выезда мастера.'},
    qty:[dim('width','Ширина','мм',600,4500,10,1800),dim('height','Высота','мм',1200,3000,10,2400),dim('depth','Глубина','мм',250,850,10,550)],
    variants:[option('Закрытые фасады',['door','door','door']),option('Полки и штанга',['door','rail','shelves']),option('Открытая секция',['door','shelves','door'])],
    addons:['Полки','Ящики','Зоны подсветки'].map(name=>option(name))
  }
};
