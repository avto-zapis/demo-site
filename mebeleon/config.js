const base = {
  name:'Мебелеон', mark:'М', subtitle:'Фабрика мебели · Старый Оскол',
  phone:'', address:'Старый Оскол, микрорайон Степной, 13', minimum:0, priceList:[], photos:[],
  featured:{
    src:'photos/commercial.webp', alt:'Деревянная столешница вдоль окна в коммерческом помещении',
    caption:'Пример коммерческого интерьера из фотогалереи фабрики.',
    gallery:'https://2gis.ru/staroskol/gallery/firm/8444777582298017'
  },
  swatches:{title:'Тон для эскиза',items:[['Светлый ясень','#d6bd9d'],['Тёплый дуб','#a8835c'],['Графит','#4d5250'],['Светло-серый','#d6d5ca']]},
  text:{h1:'Мебель для торгового пространства',lead:'Задайте габариты каждой позиции и соберите общую ведомость для проектировщика.',qtyTitle:'Габариты изделия',qtyHint:'предварительные',variantTitle:'Компоновка',addonTitle:'Дополнения',sumLabel:'Текущая позиция',cond:'',condAsk:'Размеры и стоимость уточняются после замера.',formTitle:'Контакт для консультации',button:'Посмотреть сводку',photosTitle:'Работы фабрики'}
};
const dim=(k,label,min,max,def)=>({k,label,unit:'мм',min,max,rmax:max,step:10,def});
function project(category, id, height, depth, variants){
  return {...base,category,id,pic:'storage',
    qty:[dim('width','Ширина',600,4500,1600),dim('height','Высота',650,3000,height),dim('depth','Глубина',250,1000,depth)],
    variants:variants.map(([name,parts])=>({name,parts})),
    addons:[{name:'Дополнительные полки'},{name:'Секции с ящиками'}]};
}
window.PROJECTS={
  rack:project('Стеллаж','mebeleon-rack',2100,450,[['Открытые полки',['shelves','shelves','shelves']],['Закрытая секция',['door','shelves','shelves']]]),
  counter:project('Стойка','mebeleon-counter',1000,600,[['Закрытые фасады',['door','door','door']],['Ниша для хранения',['door','shelves','door']]]),
  storage:project('Шкаф','mebeleon-storage',2400,600,[['Сплошные фасады',['door','door','door']],['Доступ к полкам',['door','shelves','shelves']]])
};
