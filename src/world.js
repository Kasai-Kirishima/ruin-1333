// Continuous, deterministic world data for Ruins 1333.
export const NPCS = [
  {id:'ignat',name:'Игнат',role:'Купец',x:8,y:6,icon:'♙',region:'Луга Сантилии'},
  {id:'marta',name:'Марта',role:'Хозяйка таверны',x:31,y:6,icon:'⌂',region:'Деревня Миртар'},
  {id:'mira',name:'Мира',role:'Травница',x:30,y:10,icon:'❀',region:'Деревня Миртар'},
  {id:'borin',name:'Борин',role:'Кузнец',x:38,y:7,icon:'⚒',region:'Деревня Миртар'},
  {id:'eron',name:'Эрон',role:'Имперский стражник',x:34,y:3,icon:'⚑',region:'Деревня Миртар'},
  {id:'alwen',name:'Альвен',role:'Лесной следопыт',x:-15,y:7,icon:'♧',region:'Лес Сантилии'},
  {id:'rurik',name:'Рурик',role:'Рыбак',x:53,y:8,icon:'⚓',region:'Берега Кулана'},
  {id:'lea',name:'Лея',role:'Странствующая торговка',x:35,y:10,icon:'◈',region:'Деревня Миртар'}
];

export const RESOURCES = [
  {id:'herb_1',name:'Лунная трава',item:'moon_herb',x:-8,y:10,icon:'✿',quest:'herbs'},
  {id:'herb_2',name:'Лунная трава',item:'moon_herb',x:-12,y:13,icon:'✿',quest:'herbs'},
  {id:'herb_3',name:'Лунная трава',item:'moon_herb',x:-19,y:9,icon:'✿',quest:'herbs'},
  {id:'satchel_1',name:'Потерянный дорожный мешок',item:'lost_satchel',x:24,y:8,icon:'▣',quest:'cargo'},
  {id:'scrap_1',name:'Железные обломки',item:'iron_scrap',x:26,y:13,icon:'✥',quest:'smith'},
  {id:'scrap_2',name:'Железные обломки',item:'iron_scrap',x:41,y:13,icon:'✥',quest:'smith'},
  {id:'scrap_3',name:'Железные обломки',item:'iron_scrap',x:25,y:16,icon:'✥',quest:'smith'},
  {id:'wolf_tracks',name:'Следы волков',item:'wolf_clue',x:-21,y:13,icon:'⌁',quest:'wolves'},
  {id:'torn_net',name:'Порванная рыбацкая сеть',item:'torn_net',x:55,y:12,icon:'⌁',quest:'nets'}
];

export const QUESTS = {
  roadside:{title:'Разбойники на тракте',giver:'Игнат',description:'Помогите купцу вернуть безопасность дороге.',objective:{active:'Найдите разбойников на тракте к востоку от повозки.',return:'Вернитесь к Игнату и получите награду.'},reward:{gold:40,xp:55}},
  herbs:{title:'Лекарство для Миры',giver:'Мира',description:'Травнице нужны три побега лунной травы.',objective:{active:'Соберите 3 побега лунной травы в лесу к западу.',return:'Отнесите травы Мире в Миртар.'},reward:{gold:24,xp:40}},
  cargo:{title:'Потерянный обозный груз',giver:'Марта',description:'Найдите мешок с товаром, потерянный на тракте.',objective:{active:'Отыщите дорожный мешок к востоку от Миртара.',return:'Доставьте мешок Марте в таверну.'},reward:{gold:32,xp:45}},
  smith:{title:'Материал для кузницы',giver:'Борин',description:'Соберите железные обломки для переплавки.',objective:{active:'Найдите 3 груды железных обломков возле Миртара.',return:'Передайте металл кузнецу Борину.'},reward:{gold:28,xp:45}},
  wolves:{title:'Следы у опушки',giver:'Альвен',description:'Следопыт просит проверить странные следы в лесу.',objective:{active:'Осмотрите следы на дальней лесной тропе.',return:'Вернитесь к Альвену с наблюдениями.'},reward:{gold:26,xp:50}},
  nets:{title:'Сети на другом берегу',giver:'Рурик',description:'Рыбак потерял часть снастей у восточного берега.',objective:{active:'Найдите порванную сеть за рекой Кулан.',return:'Верните сеть Рурику.'},reward:{gold:35,xp:55}}
};

export function hash2(x,y,salt=0){
  let n=(Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+Math.imul(salt|0,1442695041))|0;
  n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295;
}
export function isRoad(x,y){
  if(y===7 && x>=-36 && x<=47)return true;
  if(x===-8 && y>=7 && y<=13)return true;
  if((x===-12||x===-19) && y>=7 && y<=13)return true;
  if(y===13 && x>=-22 && x<=-19)return true;
  if(x>=28 && x<=42 && y===7)return true;
  if(x===47 && y===7)return true;
  return false;
}
export function getRegion(x,y){
  if(x>=46&&x<=50)return 'Река Кулан';
  if(x>50)return 'Берега Кулана';
  if(x>=28&&x<=43&&y>=1&&y<=16)return 'Деревня Миртар';
  if(x< -10)return 'Лес Сантилии';
  return 'Луга Сантилии';
}
export function isWater(x,y){return x>=46&&x<=50&&y!==7;}
export function isBuilding(x,y){
  const buildings=[{x:30,y:3,w:3,h:2},{x:37,y:3,w:3,h:2},{x:28,y:11,w:3,h:2},{x:36,y:11,w:3,h:2}];
  return buildings.some(b=>x>=b.x&&x<b.x+b.w&&y>=b.y&&y<b.y+b.h);
}
export function isTree(x,y){
  if(isRoad(x,y)||isBuilding(x,y)||isWater(x,y))return false;
  if(NPCS.some(n=>n.x===x&&n.y===y)||RESOURCES.some(r=>Math.abs(r.x-x)<=1&&Math.abs(r.y-y)<=1))return false;
  const forest=x< -10;
  if(forest)return hash2(x,y,4)>.72;
  return hash2(x,y,8)>.982;
}
export function isBlocked(x,y){
  if(x< -250||x>250||y< -120||y>120)return true;
  if(isWater(x,y)||isBuilding(x,y)||isTree(x,y))return true;
  return false;
}
export function getClock(turn){
  const total=8+Math.max(0,turn-1)*2;
  return {day:1+Math.floor(total/24),hour:total%24};
}
