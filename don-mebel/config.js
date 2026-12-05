const dim=(k,label,min,max,def)=>({k,label,unit:'мм',min,max,rmax:max,step:10,def});
window.PROJECTS={
  partition:{
    id:'don-sliding',name:'ДОН-Мебель',mark:'Д',subtitle:'Раздвижные системы · Воронеж',
    phone:'+7 980 245-97-03',address:'Воронеж, ул. Урицкого, 70',category:'Перегородка',
    pic:'partition',minimum:0,priceList:[],photos:[],addons:[],
    text:{
      h1:'Примерьте раздвижную перегородку к проёму',
      lead:'Задайте размеры и число полотен. Подвигайте перегородку на схеме и посмотрите, какой проход остаётся.',
      qtyTitle:'Габариты проёма',qtyHint:'предварительные',variantTitle:'Число полотен',
      sumLabel:'Ваш эскиз',condAsk:'Размер прохода на схеме приблизительный. Профиль, нахлёст и направляющие уточняет проектировщик.',
      formTitle:'Параметры для консультации',button:'Подготовить сводку'
    },
    qty:[dim('width','Ширина',1000,4500,2400),dim('height','Высота',1800,3100,2500)],
    variants:[{name:'Два полотна',panels:2},{name:'Три полотна',panels:3},{name:'Четыре полотна',panels:4}],
    swatches:{title:'Заполнение на эскизе',items:[['Светлое матовое','#e4e6df'],['Древесный тон','#b98f68'],['Графит','#657274']]},
    photosTitle:'Каталог систем'
  }
};
