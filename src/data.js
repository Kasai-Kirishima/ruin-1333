export const ORIGINS = [
  { name: 'Подземелье', desc: 'Вырос среди камня, сырости и забытых коридоров.', bonus: { endurance: 1, intelligence: 1 } },
  { name: 'Лес', desc: 'Знаком с лесными тропами, звериными следами и тишиной.', bonus: { agility: 1, luck: 1 } },
  { name: 'Пустыня', desc: 'Научился беречь силы и замечать опасность издалека.', bonus: { endurance: 1, speed: 1 } },
  { name: 'Болото', desc: 'Привык к зыбкой земле, туману и непростым соседям.', bonus: { health: 1, luck: 1 } },
  { name: 'Горы', desc: 'Суровые высоты закалили тело и волю.', bonus: { strength: 1, endurance: 1 } }
];

export const RACES = [
  'Люди','Полуэльфы','Полуорки','Лесные эльфы','Тёмные эльфы','Дворфы','Гномы','Орки','Гоблины','Хобгоблины','Багбиры','Кобольды','Драконорождённые','Водолюди','Кошколюди','Лисолюди','Крысолюди','Кицуне','Птицелюди','Крокодилолюди','Акулолюди','Пселюди','Ослолюди','Пауколюди','Кентавры','Фавны','Гарпии','Феи','Леприконы','Древолюди','Гриболюди','Скелеты','Вампиры','Гули','Демоны','Суккубы','Инкубы','Камбионы','Ангелы','Падшие ангелы','Слизь'
];

export const CLASSES = [
  'Воин','Рыцарь','Паладин','Берсерк','Тёмный рыцарь','Магический воин','Лучник','Следопыт','Охотник','Друид','Метатель','Конница','Маг','Чародей','Чернокнижник','Некромант','Прорицатель','Жрец','Целитель','Монах','Проститутка','Плут','Вор','Шпион','Перевёртыш','Кузнец','Инженер','Повар','Бард','Дипломат','Алхимик','Картограф'
];

export const TRAITS = [
  { id:'brave', name:'Храбрость', desc:'Сохраняет самообладание перед угрозой.', cost:2, positive:true },
  { id:'observant', name:'Наблюдательность', desc:'Легче замечает детали и скрытые вещи.', cost:2, positive:true },
  { id:'kind', name:'Добросердечность', desc:'Люди чаще готовы довериться.', cost:1, positive:true },
  { id:'nimble', name:'Проворство', desc:'Небольшое преимущество в перемещении.', cost:2, positive:true },
  { id:'bookworm', name:'Книжный ум', desc:'Лучше разбирается в знаниях и магии.', cost:2, positive:true },
  { id:'coward', name:'Трусость', desc:'В опасности проще отступить.', cost:2, positive:false },
  { id:'greedy', name:'Алчность', desc:'Деньги и добыча важнее обещаний.', cost:1, positive:false },
  { id:'hothead', name:'Вспыльчивость', desc:'Сложнее сохранять спокойствие.', cost:2, positive:false },
  { id:'clumsy', name:'Неуклюжесть', desc:'Точность движений даётся труднее.', cost:2, positive:false },
  { id:'frail', name:'Хрупкость', desc:'Тяжёлые нагрузки даются сложнее.', cost:2, positive:false }
];


export const RACE_BONUSES = {
  'Люди':{charisma:1,luck:1}, 'Полуэльфы':{agility:1,charisma:1}, 'Полуорки':{strength:2,endurance:1,charisma:-1},
  'Лесные эльфы':{agility:2,intelligence:1,health:-2}, 'Тёмные эльфы':{agility:1,intelligence:2,charisma:-1},
  'Дворфы':{strength:1,endurance:2,speed:-1}, 'Гномы':{intelligence:2,luck:1,strength:-1}, 'Орки':{strength:2,health:3,charisma:-1},
  'Гоблины':{agility:2,luck:1,strength:-1}, 'Хобгоблины':{strength:1,endurance:1,intelligence:1}, 'Багбиры':{strength:2,endurance:1,speed:-1},
  'Кобольды':{agility:1,intelligence:1,health:-1}, 'Драконорождённые':{strength:1,health:2,mana:2}, 'Водолюди':{endurance:1,mana:2},
  'Кошколюди':{agility:2,speed:1}, 'Лисолюди':{agility:1,luck:2}, 'Крысолюди':{agility:1,intelligence:1,luck:1}, 'Кицуне':{intelligence:1,charisma:1,mana:2},
  'Птицелюди':{agility:2,speed:1,health:-1}, 'Крокодилолюди':{strength:1,endurance:2}, 'Акулолюди':{strength:2,endurance:1},
  'Пселюди':{endurance:1,luck:1}, 'Ослолюди':{endurance:2,health:2,speed:-1}, 'Пауколюди':{agility:1,intelligence:1},
  'Кентавры':{speed:2,endurance:1}, 'Фавны':{agility:1,charisma:1}, 'Гарпии':{agility:2,speed:1,health:-1}, 'Феи':{mana:4,agility:1,health:-3},
  'Леприконы':{luck:3,strength:-1}, 'Древолюди':{health:4,endurance:2,speed:-2}, 'Гриболюди':{endurance:1,intelligence:1,mana:2},
  'Скелеты':{health:3,endurance:1,charisma:-2}, 'Вампиры':{agility:1,intelligence:1,health:2}, 'Гули':{endurance:2,health:2,charisma:-2},
  'Демоны':{strength:1,mana:3,charisma:-1}, 'Суккубы':{charisma:2,mana:2}, 'Инкубы':{charisma:2,intelligence:1}, 'Камбионы':{strength:1,charisma:1,mana:1},
  'Ангелы':{charisma:2,mana:3,health:1}, 'Падшие ангелы':{strength:1,mana:2,health:1}, 'Слизь':{health:5,speed:-2,charisma:-2}
};

export const CLASS_BONUSES = {
  'Воин':{strength:2,endurance:1}, 'Рыцарь':{strength:1,endurance:1,charisma:1}, 'Паладин':{health:2,charisma:1,mana:1},
  'Берсерк':{strength:3,health:2,intelligence:-1}, 'Тёмный рыцарь':{strength:1,endurance:1,mana:1}, 'Магический воин':{strength:1,intelligence:1,mana:2},
  'Лучник':{agility:2,speed:1}, 'Следопыт':{agility:1,endurance:1,luck:1}, 'Охотник':{agility:1,luck:1,speed:1}, 'Друид':{intelligence:1,mana:3,endurance:1},
  'Метатель':{agility:2,luck:1}, 'Конница':{strength:1,speed:2}, 'Маг':{intelligence:2,mana:5,strength:-1}, 'Чародей':{intelligence:1,charisma:1,mana:4},
  'Чернокнижник':{intelligence:2,mana:3,charisma:-1}, 'Некромант':{intelligence:2,mana:4,charisma:-1}, 'Прорицатель':{intelligence:2,luck:1,mana:2},
  'Жрец':{charisma:1,mana:3,health:1}, 'Целитель':{intelligence:1,mana:3,health:2}, 'Монах':{agility:1,endurance:2},
  'Проститутка':{charisma:2,agility:1}, 'Плут':{agility:1,luck:1,charisma:1}, 'Вор':{agility:2,luck:1}, 'Шпион':{agility:1,intelligence:1,charisma:1},
  'Перевёртыш':{agility:1,charisma:1,luck:1}, 'Кузнец':{strength:1,endurance:1,intelligence:1}, 'Инженер':{intelligence:2,agility:1},
  'Повар':{endurance:1,charisma:1,health:1}, 'Бард':{charisma:2,intelligence:1}, 'Дипломат':{charisma:3,intelligence:1},
  'Алхимик':{intelligence:2,mana:2}, 'Картограф':{intelligence:1,luck:1,agility:1}
};

export const STAT_INFO = {
  strength:['Сила','Физическая мощь и сила удара'], agility:['Ловкость','Координация и точность'], endurance:['Выносливость','Сопротивление нагрузкам'], intelligence:['Интеллект','Знания и сложные задачи'], charisma:['Харизма','Влияние на окружающих'], luck:['Удача','Шанс благоприятного исхода'], health:['Здоровье','Жизненные силы'], mana:['Мана','Запас магической энергии'], speed:['Скорость','Количество клеток за ход']
};

export const ITEMS = [
  { id:'bread', name:'Полевой хлеб', type:'Расходник', cost:3, desc:'Простая еда в дорогу.' },
  { id:'potion', name:'Малое лечебное зелье', type:'Зелье', cost:8, desc:'Восстанавливает 12 здоровья.' },
  { id:'dagger', name:'Охотничий кинжал', type:'Оружие', cost:10, desc:'Лёгкое оружие ближнего боя.' },
  { id:'cloak', name:'Дорожный плащ', type:'Броня', cost:7, desc:'Защищает от ветра и дождя.' },
  { id:'torch', name:'Факел', type:'Инструмент', cost:4, desc:'Освещает тёмные места.' },
  { id:'map', name:'Карта Сантилии', type:'Документ', cost:6, desc:'Пометки о ближайших дорогах.' },
  { id:'moon_herb', name:'Лунная трава', type:'Ингредиент', cost:4, desc:'Редкая трава, которую ценят целители.' },
  { id:'lost_satchel', name:'Обозный мешок', type:'Задание', cost:0, desc:'Мешок с товарами, потерянный на тракте.' },
  { id:'iron_scrap', name:'Железные обломки', type:'Ингредиент', cost:2, desc:'Подходят для переплавки в кузнице.' },
  { id:'wolf_clue', name:'Заметки о следах', type:'Документ', cost:0, desc:'Наблюдения о следах на лесной тропе.' },
  { id:'torn_net', name:'Порванная сеть', type:'Задание', cost:0, desc:'Старая рыбацкая сеть, найденная у реки.' }
];

export const ENEMIES = [
  { id:'cutpurse', name:'Разбойник с дубинкой', hp:18, maxHp:18, strength:4, x:7, y:2, alive:true, stunned:false },
  { id:'scout', name:'Дорожный головорез', hp:16, maxHp:16, strength:3, x:8, y:4, alive:true, stunned:false },
  { id:'leader', name:'Главарь шайки', hp:24, maxHp:24, strength:5, x:7, y:6, alive:true, stunned:false }
];

export const WORLD_HISTORY = [
  ['Сантилия','Древняя земля, получившая имя от народа людей, населявшего эти луга задолго до нынешних границ.'],
  ['Империя Аран','Государство, установившее контроль над Сантилией. Её власть ощущается в налогах, дорожных постах и печатях чиновников.'],
  ['Луга Сантилии','Плодородная равнина с лесными тропами и дорогами к Миртару, реке Кулан и лесу.'],
  ['Деревня Миртар','Небольшое поселение у тракта. Здесь путники находят ночлег, новости и работу.'],
  ['Река Кулан','Водная артерия региона. Её берега служат ориентиром торговцам и пастухам.']
];
