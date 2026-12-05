const dim=(k,label,min,max,def)=>({k,label,unit:'мм',min,max,rmax:max,step:10,def});
window.PROJECTS={
  wardrobe:{
    id:'valiand-compare',name:'Валианд',mark:'В',subtitle:'Корпусная мебель · Воронеж',
    phone:'+7 473 278-79-88',address:'Воронеж, Пеше-Стрелецкая, 121',
    pic:'storage',category:'Шкаф',minimum:0,priceList:[],photos:[],
    text:{
      h1:'Сравните два варианта шкафа',
      lead:'Сохраните первый эскиз и измените фасады, размеры или наполнение. Оба варианта попадут в сводку для проектировщика.',
      qtyTitle:'Габариты шкафа',qtyHint:'предварительные',variantTitle:'Компоновка',addonTitle:'Что добавить',
      sumLabel:'Текущий эскиз',condAsk:'Материалы и стоимость уточняются после замера.',formTitle:'Сводка для обсуждения',button:'Подготовить сводку'
    },
    qty:[dim('width','Ширина',600,4500,1800),dim('height','Высота',1500,3000,2450),dim('depth','Глубина',300,850,600)],
    variants:[
      {name:'Три закрытые секции',parts:['door','door','door']},
      {name:'Полки и закрытые секции',parts:['door','shelves','door']},
      {name:'Полки и штанга',parts:['door','rail','shelves']}
    ],
    addons:[{name:'Дополнительные полки'},{name:'Секции с ящиками'},{name:'Зоны подсветки'}],
    swatches:{title:'Тон для эскиза',items:[['Молочный','#e5ddd1'],['Дуб','#ac8461'],['Тёмное дерево','#645146'],['Графит','#484e51']]}
  }
};
