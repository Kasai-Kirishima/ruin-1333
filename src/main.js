import { ORIGINS, RACES, CLASSES, TRAITS, STAT_INFO, ITEMS, ENEMIES, WORLD_HISTORY, RACE_BONUSES, CLASS_BONUSES } from './data.js';
import { freshState, loadSaved, persist } from './state.js';
import { audio } from './audio.js';
import { NPCS, RESOURCES, QUESTS, hash2, getRegion, isRoad, isWater, isBuilding, isTree, isBlocked, getClock } from './world.js';

const app=document.querySelector('#app');
let state=loadSaved();
let toastTimer;
const $=(s,el=document)=>el.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const statKeys=Object.keys(STAT_INFO);
const raceGlyph=(name)=> name.includes('эльф')?'✧':name.includes('ор')?'♜':name.includes('дракон')?'♢':name.includes('фе')?'❋':name.includes('скел')?'☠':name.includes('вамп')?'☽':name.includes('слиз')?'◉':'✦';

function toast(message){const el=$('#toast');el.textContent=message;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),2300);}
function save(){if(persist(state))toast('Сохранение записано');else toast('Не удалось сохранить данные');}
function startAudio(track){if(!state.settings.music)return;audio.setEnabled(state.settings.sfx||state.settings.music);audio.setVolumes(state.settings.musicVolume,state.settings.effectsVolume,state.settings.ambienceVolume,state.settings.masterVolume);audio.start(track);}
function sound(name){if(state.settings.sfx)audio.sfx(name);}
function switchScreen(screen){state.screen=screen;state.modal=null;state.dialogue=null;render();}

function menu(){
  const hasSave=!!state.character;
  return `<section class="menu-screen">
    <div class="menu-top"><span class="sigil">R</span><span class="tiny-kicker">ХРОНИКИ ЗАБЫТЫХ ЗЕМЕЛЬ</span><span class="version">ALPHA 0.2.0</span></div>
    <div class="menu-center"><div class="ornament">✦ ━━━━━ ◈ ━━━━━ ✦</div><div class="logo-title">RUINS <span>1333</span></div><div class="logo-subtitle">МИР, КОТОРЫЙ ПОМНИТ КАЖДЫЙ ШАГ</div><div class="menu-divider"><i></i> ❖ <i></i></div>
      <nav class="main-nav">
        <button class="menu-btn primary" data-act="new-game"><span>Ⅰ</span><b>Новая сессия</b><small>Создать нового героя</small></button>
        <button class="menu-btn" data-act="continue" ${hasSave?'':'disabled'}><span>Ⅱ</span><b>Продолжить</b><small>${hasSave?esc(state.character.name)+' · сохранённая сессия':'Сохранение отсутствует'}</small></button>
        <button class="menu-btn" data-act="saves"><span>Ⅲ</span><b>Сохранения</b><small>Летопись ваших путешествий</small></button>
        <button class="menu-btn" data-act="history"><span>Ⅳ</span><b>История мира</b><small>Народы, державы и земли</small></button>
        <div class="nav-row"><button class="menu-btn compact" data-act="profile">Профиль</button><button class="menu-btn compact" data-act="friends">Знакомые</button><button class="menu-btn compact" data-act="settings">Настройки</button></div>
      </nav>
    </div>
    <div class="menu-footer"><span>ОДИНОЧНОЕ ПРИКЛЮЧЕНИЕ</span><span>САНТИЛИЯ · ИМПЕРИЯ АРАН</span><span>© RUINS 1333</span></div>
  </section>`;
}

function creator(){
  const d=state.draft, step=state.creatorStep;
  const steps=['Происхождение','Раса','Класс','Внешность','Черты','Характеристики','Снаряжение','Появление'];
  let body='';
  if(step===0){body=`<p class="lead">Откуда началась история вашего героя?</p><div class="choice-grid origins">${ORIGINS.map((o,i)=>`<button class="choice-card ${d.origin===i?'selected':''}" data-origin="${i}"><span class="choice-emblem">${['⌖','♧','☼','♨','♢'][i]}</span><b>${o.name}</b><small>${o.desc}</small></button>`).join('')}</div>`;}
  if(step===1){body=`<p class="lead">Выберите народ, к которому принадлежит персонаж.</p><div class="choice-grid race-grid">${RACES.map(r=>`<button class="choice-card race-card ${d.race===r?'selected':''}" data-race="${esc(r)}"><span class="choice-emblem">${raceGlyph(r)}</span><b>${r}</b></button>`).join('')}</div>`;}
  if(step===2){body=`<p class="lead">Путь, которому герой посвятил свои умения.</p><div class="choice-grid class-grid">${CLASSES.map((c,i)=>`<button class="choice-card ${d.className===c?'selected':''}" data-class="${esc(c)}"><span class="choice-emblem">${['⚔','♜','✥','ϟ','☾','✧','➶','♧'][i%8]}</span><b>${c}</b></button>`).join('')}</div>`;}
  if(step===3){body=`<p class="lead">Настройте облик героя. В этой версии внешность представлена параметрами и портретным силуэтом.</p><div class="appearance-layout"><div class="portrait-card"><div class="portrait-halo">${raceGlyph(d.race)}</div><div class="portrait-person">♟</div><strong>${esc(d.name||'Безымянный')}</strong><span>${esc(d.race)} · ${esc(d.className)}</span><small>${esc(ORIGINS[d.origin].name)}</small></div><div class="form-fields"><label>Имя персонажа<input data-field="name" maxlength="28" value="${esc(d.name)}" placeholder="Введите имя"></label><div class="field-row"><label>Возраст<input type="number" data-field="age" min="16" max="120" value="${d.age}"></label><label>Рост, см<input type="number" data-field="height" min="100" max="240" value="${d.height}"></label><label>Вес, кг<input type="number" data-field="weight" min="30" max="250" value="${d.weight}"></label></div><label>Тон кожи<select data-field="skin">${['Светлая','Оливковая','Смуглая','Тёмная','Пепельная','Необычная'].map(s=>`<option ${d.skin===s?'selected':''}>${s}</option>`).join('')}</select></label><div class="check-grid">${[['tattoo','Татуировки'],['scar','Шрамы'],['makeup','Макияж']].map(([k,v])=>`<label class="checkline"><input type="checkbox" data-field="${k}" ${d[k]?'checked':''}>${v}</label>`).join('')}</div></div></div>`;}
  if(step===4){const balance=5+d.traits.reduce((n,id)=>{const t=TRAITS.find(x=>x.id===id);return n+(t?(t.positive?-t.cost:t.cost):0);},0);body=`<div class="trait-head"><p class="lead">Выберите особенности поведения. Можно оставить очки нераспределёнными.</p><div class="point-balance ${balance<0?'bad':''}">ОЧКИ: <b>${balance}</b></div></div><div class="trait-grid">${TRAITS.map(t=>`<button class="trait-card ${d.traits.includes(t.id)?'selected':''}" data-trait="${t.id}"><span class="trait-mark">${d.traits.includes(t.id)?'✓':t.positive?'+':'−'}</span><span><b>${t.name}</b><small>${t.desc}</small></span><em>${t.positive?`−${t.cost}`:`+${t.cost}`}</em></button>`).join('')}</div><p class="hint">Черты расы, класса и происхождения могут дополнительно влиять на поведение в полной версии.</p>`;}
  if(step===5){body=`<div class="stat-intro"><p class="lead">Базовые показатели героя. Раса и происхождение дают небольшие поправки.</p><span>Свободные очки: <b>${d.statPoints??8}</b></span></div><div class="stats-grid">${statKeys.map(k=>{const [name,desc]=STAT_INFO[k];const val=d.stats[k];return `<div class="stat-row"><div><b>${name}</b><small>${desc}</small></div><button data-stat="${k}" data-delta="-1" ${val<=1?'disabled':''}>−</button><strong>${val}</strong><button data-stat="${k}" data-delta="1" ${(d.statPoints??8)<=0||val>=20?'disabled':''}>+</button></div>`;}).join('')}</div><p class="hint">Здоровье и мана задают запас ресурсов; скорость определяет число клеток перемещения за ход.</p>`;}
  if(step===6){body=`<div class="shop-head"><p class="lead">Небольшой дорожный запас. Необязательно тратить все деньги.</p><div class="gold">◈ ${d.gold} монет</div></div><div class="shop-grid">${ITEMS.filter(it=>['bread','potion','dagger','cloak','torch','map'].includes(it.id)).map(it=>`<div class="shop-item"><div class="item-icon">${({bread:'▤',potion:'⚗',dagger:'†',cloak:'♧',torch:'♨',map:'⌖'})[it.id]}</div><div><b>${it.name}</b><small>${it.desc}</small><em>${it.cost} мон.</em></div><button class="buy-btn" data-buy="${it.id}" ${d.gold<it.cost?'disabled':''}>Взять</button></div>`).join('')}</div><div class="bag-line">Взято: ${d.inventory.length?d.inventory.map(id=>ITEMS.find(x=>x.id===id)?.name).join(', '):'пока пусто'}</div>`;}
  if(step===7){body=`<p class="lead">Выберите точку начала своего пути.</p><div class="spawn-card selected"><div class="spawn-art">✧</div><div><span class="tiny-kicker">СТАРТОВАЯ ОБЛАСТЬ</span><h3>Луга Сантилии</h3><p>Просторные зелёные луга под властью Империи Аран. Отсюда ведут дороги к деревне Миртар, реке Кулан и лесу Сантилии.</p><span class="available">● ДОСТУПНО</span></div></div><p class="hint">Другие области будут открываться по мере расширения мира.</p>`;}
  return `<section class="creator-screen"><header class="sub-header"><button class="back-link" data-act="menu">← В меню</button><div><span class="tiny-kicker">СОЗДАНИЕ ГЕРОЯ</span><b>Новый персонаж</b></div><span class="step-count">${step+1} / 8</span></header><div class="creator-progress">${steps.map((s,i)=>`<button class="progress-step ${i===step?'active':''} ${i<step?'done':''}" data-step="${i}" ${i>step?'disabled':''}><i>${i<step?'✓':i+1}</i><span>${s}</span></button>`).join('')}</div><div class="creator-content"><div class="section-heading"><div><span class="tiny-kicker">ЭТАП ${String(step+1).padStart(2,'0')}</span><h2>${steps[step]}</h2></div><span class="heading-rune">❖</span></div>${body}</div><footer class="creator-footer"><button class="secondary-btn" data-act="creator-back" ${step===0?'disabled':''}>Назад</button><span class="footer-note">RUINS 1333 · СОЗДАНИЕ ПЕРСОНАЖА</span><button class="gold-btn" data-act="creator-next">${step===7?'Начать путешествие':'Продолжить'} <span>→</span></button></footer></section>`;
}

function statBar(label,val,max,cls){return `<div class="meter ${cls}"><div class="meter-caption"><span>${label}</span><b>${val} / ${max}</b></div><div class="meter-track"><i style="width:${Math.max(0,Math.min(100,val/max*100))}%"></i></div></div>`;}
function game(){
  const c=state.character,w=state.world,combat=state.combat;
  const region=combat?'БОЕВОЕ СТОЛКНОВЕНИЕ':getRegion(w.x,w.y),clock=getClock(w.turn);
  return `<section class="game-screen"><header class="game-header"><button class="game-brand" data-act="game-menu"><span class="brand-sigil">R</span><b>RUINS 1333</b><small>ALPHA 0.2.0</small></button><div class="location-title"><span>ТЕКУЩАЯ ОБЛАСТЬ</span><b>${esc(region)}</b></div><div class="header-actions"><button data-act="journal" title="Дневник">▤ <span>Дневник</span></button><button data-act="inventory" title="Инвентарь">▦ <span>Инвентарь</span></button><button data-act="map" title="Карта">⌖ <span>Карта</span></button><button data-act="save" title="Сохранить">♧ <span>Сохранить</span></button><button data-act="settings" title="Настройки">⚙</button></div></header>
  <div class="game-body"><aside class="left-panel"><div class="hero-card"><div class="hero-avatar">${raceGlyph(c.race)}</div><div><span class="tiny-kicker">УРОВЕНЬ ${c.level||1}</span><b>${esc(c.name)}</b><small>${esc(c.race)} · ${esc(c.className)}</small></div></div><div class="meters">${statBar('ЗДОРОВЬЕ',c.hp??c.stats.health,c.stats.health,'health')}${statBar('МАНА',c.mp??c.stats.mana,c.stats.mana,'mana')}<div class="xp-line"><span>ОПЫТ</span><b>${c.xp||0} / ${(c.level||1)*100}</b></div><div class="xp-track"><i style="width:${Math.min(100,(c.xp||0)/((c.level||1)*100)*100)}%"></i></div></div><div class="panel-block"><span class="panel-label">ХАРАКТЕРИСТИКИ</span>${[['Сила','strength'],['Ловкость','agility'],['Выносливость','endurance'],['Интеллект','intelligence'],['Харизма','charisma'],['Удача','luck'],['Скорость','speed']].map(([n,k])=>`<div class="mini-stat"><span>${n}</span><b>${c.stats[k]}</b></div>`).join('')}</div><div class="panel-block coins-block"><span class="panel-label">МОНЕТЫ</span><b>◈ ${c.gold}</b></div><div class="psych-tag"><span class="panel-label">ПСИХОЛОГИЧЕСКИЙ ПОРТРЕТ</span><b>${esc(c.psych||'Нейтральный')}</b></div></aside>
  <section class="world-panel"><div class="world-topline"><span>${combat?'⚔ ХОД СРАЖЕНИЯ':`⌖ ${esc(region.toUpperCase())}`}</span><span>${combat?`Ход ${combat.turn} · Действия: ${combat.ap}`:`День ${clock.day} · ${String(clock.hour).padStart(2,'0')}:00 · Ход ${w.turn} · Шаги: ${w.moves}`}</span></div><div class="canvas-wrap"><canvas id="worldCanvas" width="960" height="544" aria-label="Бесшовная игровая карта"></canvas>${!combat?'<div class="mini-map-wrap"><div class="mini-map-title">МИНИ-КАРТА</div><canvas id="miniMapCanvas" width="176" height="112"></canvas></div><div class="move-pad" aria-label="Сенсорное управление"><button data-move="0,-1">▲</button><button data-move="-1,0">◀</button><button data-move="0,1">▼</button><button data-move="1,0">▶</button></div>':''}${state.settings.showFps?'<div class="fps-overlay">FPS <b id="fpsValue">--</b></div>':''}<div class="canvas-legend"><span><i class="legend-dot player-dot"></i> Вы</span><span><i class="legend-dot npc-dot"></i> Персонажи</span><span><i class="legend-dot road-dot"></i> Дорога</span><span>✿ Предметы</span></div></div><div class="world-bottom"><span>${combat?'Победите противников или обезвредьте их нелетально.':'Мир непрерывен: двигайтесь к лесу, Миртару или реке, не покидая карту.'}</span><span>⌖ ${w.x}, ${w.y}</span></div></section>
  <aside class="right-panel">${combat?combatPanel():explorePanel()}</aside></div>
  <footer class="game-footer"><span>⛨ ${esc(c.name)} · ур. ${c.level||1}</span><span>${esc(region.toUpperCase())} · ДЕНЬ ${clock.day}</span><span>WASD / стрелки · E — действие · ESC — меню</span></footer>${renderModal()}</section>`;
}
function explorePanel(){
  const w=state.world;
  const active=Object.entries(QUESTS).filter(([id])=>['active','return'].includes(w.quests?.[id]?.status));
  const main=active[0];
  let questMarkup=main?active.map(([id,q])=>{const qs=w.quests[id],stage=qs.status==='return'?'return':'active';let objective=q.objective[stage];if(id==='herbs'&&stage==='active')objective=`Соберите лунную траву: ${qs.progress||0}/3.`;if(id==='smith'&&stage==='active')objective=`Найдите железные обломки: ${qs.progress||0}/3.`;return `<div class="quest-mini"><b>${esc(q.title)}</b><p>${esc(objective)}</p><small>${qs.status==='return'?'↩ Вернитесь к заказчику':'◈ '+q.giver}</small></div>`;}).join(''):`<b>Пока нет активных заданий</b><p>Поговорите с Игнатом, а затем исследуйте дороги, лес и деревню Миртар.</p>`;
  const region=getRegion(w.x,w.y);
  return `<div class="panel-block quest-block"><span class="panel-label">ЖУРНАЛ ПРИКЛЮЧЕНИЙ · ${active.length}</span>${questMarkup}</div><div class="panel-block action-block"><span class="panel-label">ДЕЙСТВИЯ</span><button class="action-btn featured" data-act="interact">◉ <span>Взаимодействовать</span><small>Персонаж, предмет или точка интереса рядом</small></button><button class="action-btn" data-act="end-move">↻ <span>Завершить ход</span><small>Время движется на 2 часа</small></button><button class="action-btn" data-act="look">⌕ <span>Осмотреться</span><small>Окрестности и подсказки</small></button><button class="action-btn" data-act="stealth">♧ <span>Скрытность</span><small>Осторожное передвижение</small></button></div><div class="panel-block region-block"><span class="panel-label">ОКРЕСТНОСТИ</span><b>${esc(region)}</b><p>${esc(regionDescription(region))}</p><small>Координаты: ${w.x}, ${w.y}</small></div>`;
}
function regionDescription(region){return ({'Луга Сантилии':'Открытые поля, тракт и повозка купца Игната.','Деревня Миртар':'Таверна, кузница, травница и жители поселения.','Лес Сантилии':'Тенистые тропы, сбор трав и старые следы.','Река Кулан':'Река пересекает дорогу. Перейти можно по каменному мосту.','Берега Кулана':'Восточный берег и рыбацкие стоянки.'})[region]||'Неизведанная земля.';}

function combatPanel(){const co=state.combat;return `<div class="battle-status"><span class="panel-label">ПРОТИВНИКИ</span>${co.enemies.map((e,i)=>`<div class="enemy-row ${e.stunned||!e.alive?'inactive':''}"><span>${e.stunned?'◌':'⚔'} ${esc(e.name)}</span><b>${e.stunned?'Обезврежен':e.alive?`${e.hp}/${e.maxHp} HP`:'Побеждён'}</b><div class="enemy-bar"><i style="width:${e.alive?e.hp/e.maxHp*100:0}%"></i></div></div>`).join('')}</div><div class="panel-block action-block"><span class="panel-label">БОЕВЫЕ ДЕЙСТВИЯ</span><button class="action-btn featured" data-act="attack" ${co.ap<=0?'disabled':''}>⚔ <span>Обычная атака</span><small>Нанести урон соседнему врагу</small></button><button class="action-btn" data-act="nonlethal" ${co.ap<=0?'disabled':''}>⊣ <span>Обезвредить</span><small>Попытаться оглушить противника</small></button><button class="action-btn" data-act="defend" ${co.ap<=0?'disabled':''}>⬡ <span>Защищаться</span></button><button class="action-btn" data-act="stealth" ${co.ap<=0?'disabled':''}>♧ <span>Скрытный манёвр</span></button><button class="action-btn" data-act="end-turn">↻ <span>Завершить ход</span></button><button class="action-btn flee" data-act="flee">↩ <span>Отступить</span></button></div>`;}

function renderModal(){
  if(state.dialogue){const d=state.dialogue;return `<div class="modal-shade"><section class="dialogue-box"><div class="dialogue-portrait">${d.icon||'♟'}</div><div class="dialogue-content"><span class="tiny-kicker">РАЗГОВОР</span><h3>${esc(d.speaker)}</h3><p>${esc(d.text)}</p><div class="dialogue-choices">${d.choices.map((c,i)=>`<button class="dialogue-choice" data-choice="${i}">${esc(c.label)}</button>`).join('')}</div></div><button class="modal-close" data-act="close-dialogue">×</button></section></div>`;}
  if(!state.modal)return '';
  const type=state.modal;
  let title='',body='';
  if(type==='journal'){title='Дневник приключений';const active=Object.entries(QUESTS).filter(([id])=>['active','return'].includes(state.world.quests?.[id]?.status));const completed=Object.entries(QUESTS).filter(([id])=>state.world.quests?.[id]?.status==='complete');body=`<div class="journal-entry"><span class="tiny-kicker">АКТИВНЫЕ ЗАДАНИЯ · ${active.length}</span>${active.length?active.map(([id,q])=>{const qs=state.world.quests[id],stage=qs.status==='return'?'return':'active';let objective=q.objective[stage];if(id==='herbs'&&stage==='active')objective=`Соберите лунную траву: ${qs.progress||0}/3.`;if(id==='smith'&&stage==='active')objective=`Найдите железные обломки: ${qs.progress||0}/3.`;return `<article class="quest-journal-card"><h3>${esc(q.title)}</h3><p>${esc(q.description)}</p><b>${esc(objective)}</b><small>Заказчик: ${esc(q.giver)} · Награда: ${q.reward.gold} монет / ${q.reward.xp} опыта</small></article>`;}).join(''):'<p>Нет активных поручений. Жители Миртара и странники в лесу могут предложить работу.</p>'}</div><div class="journal-entry"><span class="tiny-kicker">ЗАВЕРШЁННЫЕ ЗАДАНИЯ · ${completed.length}</span>${completed.length?completed.map(([id,q])=>`<p>✓ ${esc(q.title)}</p>`).join(''):'<p>Пока нет завершённых заданий.</p>'}</div><div class="journal-entry"><span class="tiny-kicker">ПОСЛЕДНИЕ СОБЫТИЯ</span>${state.log.slice(-12).reverse().map(x=>`<p>— ${esc(x)}</p>`).join('')}</div>`;}
  if(type==='inventory'){title='Инвентарь';body=`<div class="inventory-hero"><div class="portrait-person">♟</div><div><b>${esc(state.character.name)}</b><small>${esc(state.character.race)} · ${esc(state.character.className)}</small><p>Уровень ${state.character.level||1} · Опыт ${state.character.xp||0}. Используйте и найденные предметы заданий.</p></div></div><div class="inventory-grid">${Array.from({length:20},(_,i)=>{const id=state.character.inventory[i];const item=ITEMS.find(x=>x.id===id);return `<div class="inventory-slot ${item?'filled':''}">${item?`<span class="inventory-glyph">${({bread:'▤',potion:'⚗',dagger:'†',cloak:'♧',torch:'♨',map:'⌖',moon_herb:'✿',lost_satchel:'▣',iron_scrap:'✥',wolf_clue:'⌁',torn_net:'⌁'})[id]||'✦'}</span><b>${esc(item.name)}</b><small>${esc(item.type)}</small>${id==='potion'?`<button data-use="potion">Использовать</button>`:''}`:`<span>·</span>`}</div>`;}).join('')}</div><p class="hint">Монеты: ◈ ${state.character.gold}</p>`;}
  if(type==='map'){title='Карта земель Сантилии';body=`<div class="region-map-wrap"><canvas id="regionMapCanvas" width="960" height="430"></canvas></div><div class="map-key"><span>● Вы</span><span>⌂ Миртар</span><span>♧ Лес</span><span>≈ Кулан</span><span>✿ Предметы</span></div><p class="hint">Единая карта без экранов загрузки. Камера следует за героем; путь между лугами, лесом, Миртаром и рекой физически непрерывен.</p>`;}
  if(type==='history'){title='История мира';body=`<div class="history-list">${WORLD_HISTORY.map(([h,p])=>`<article><span>❖</span><div><h3>${esc(h)}</h3><p>${esc(p)}</p></div></article>`).join('')}</div>`;}
  if(type==='saves'){title='Сохранения';body=`<div class="save-card"><div><b>${state.character?esc(state.character.name):'Пустой слот'}</b><small>${state.character?`${esc(state.character.race)} · ${esc(state.character.className)} · ${state.world.visited.at(-1)||'Луга Сантилии'}`:'Сохранённая сессия отсутствует'}</small></div><button data-act="save">Сохранить</button></div><p class="hint">Сохранение хранится локально в браузере на этом устройстве.</p>`;}
  if(type==='profile'){title='Профиль игрока';body=`<div class="profile-card"><div class="profile-avatar">${state.profile.icon?`<img class="profile-image" src="${esc(state.profile.icon)}" alt="Иконка профиля">`:'♙'}</div><div><label>Никнейм<input data-profile="nickname" value="${esc(state.profile.nickname)}" maxlength="24"></label><label>Иконка профиля<input type="file" accept="image/*" data-profile-icon></label><span class="tiny-kicker">УНИКАЛЬНЫЙ ID</span><b class="profile-id">${esc(state.profile.id)}</b><button class="small-btn" data-act="copy-id">Копировать ID</button></div></div><div class="profile-stats"><span>Создано героев <b>${state.character?1:0}</b></span><span>Обнаружено регионов <b>${state.world.visited.length}</b></span><span>Записей в летописи <b>${state.log.length}</b></span></div>`;}
  if(type==='friends'){title='Знакомые';body=`<p>Система знакомых подготовлена для будущего мультиплеера. Сейчас доступен локальный список-заготовка.</p><div class="friend-search"><input placeholder="ID игрока (демо)" data-friend-input><button data-act="add-friend">Добавить</button></div><p class="hint">Сетевой поиск и приглашения требуют серверной части и пока не подключены.</p>${state.friends.map(f=>`<div class="friend-entry">♙ ${esc(f)} <button data-remove-friend="${esc(f)}">Удалить</button></div>`).join('')}`;}
  if(type==='settings'){title='Настройки';body=`<div class="settings-list"><label class="setting-line"><span><b>Музыка</b><small>Оригинальный процедурный саундтрек</small></span><input type="checkbox" data-setting="music" ${state.settings.music?'checked':''}></label><label class="setting-line"><span><b>Звуковые эффекты</b><small>Интерфейс, окружение и бой</small></span><input type="checkbox" data-setting="sfx" ${state.settings.sfx?'checked':''}></label><label class="setting-line range-setting"><span><b>Общая громкость</b><small>${Math.round(state.settings.masterVolume*100)}%</small></span><input type="range" min="0" max="1" step=".01" data-volume="masterVolume" value="${state.settings.masterVolume}"></label><label class="setting-line range-setting"><span><b>Громкость музыки</b><small>${Math.round(state.settings.musicVolume*100)}%</small></span><input type="range" min="0" max="1" step=".01" data-volume="musicVolume" value="${state.settings.musicVolume}"></label><label class="setting-line range-setting"><span><b>Громкость окружения</b><small>${Math.round(state.settings.ambienceVolume*100)}%</small></span><input type="range" min="0" max="1" step=".01" data-volume="ambienceVolume" value="${state.settings.ambienceVolume}"></label><label class="setting-line range-setting"><span><b>Громкость эффектов</b><small>${Math.round(state.settings.effectsVolume*100)}%</small></span><input type="range" min="0" max="1" step=".01" data-volume="effectsVolume" value="${state.settings.effectsVolume}"></label><label class="setting-line"><span><b>Показывать сетку</b><small>Клетки перемещения на карте</small></span><input type="checkbox" data-setting="grid" ${state.settings.grid?'checked':''}></label><label class="setting-line"><span><b>Счётчик FPS</b><small>Диагностическая информация</small></span><input type="checkbox" data-setting="showFps" ${state.settings.showFps?'checked':''}></label></div><p class="hint">Настройки сохраняются в локальном профиле. Музыка запускается после первого нажатия на экран.</p>`;}
  if(type==='shop'){title='Лавка Леи';body=`<div class="shop-modal-head">У вас ◈ ${state.character.gold} монет. Товары можно покупать, найденные ресурсы — продавать.</div><div class="market-list">${ITEMS.filter(it=>['bread','potion','dagger','cloak','torch','map'].includes(it.id)).map(it=>`<div class="market-row"><div><b>${esc(it.name)}</b><small>${esc(it.desc)}</small></div><span>${it.cost} ◈</span><button data-market-buy="${it.id}" ${state.character.gold<it.cost?'disabled':''}>Купить</button></div>`).join('')}</div><h3>Продать найденное</h3><div class="market-list">${state.character.inventory.map((id,i)=>({id,i})).filter(({id})=>!['moon_herb','lost_satchel','iron_scrap','wolf_clue','torn_net'].includes(id)).map(({id,i})=>{const it=ITEMS.find(x=>x.id===id);return it?`<div class="market-row"><div><b>${esc(it.name)}</b><small>${esc(it.type)}</small></div><span>${Math.max(1,Math.floor((it.cost||2)*.5))} ◈</span><button data-market-sell="${i}">Продать</button></div>`:''}).join('')||'<p>Пока нечего продавать.</p>'}</div>`;}
  if(type==='defeat'){title='Путешествие прервано';body=`<p>Ваш герой потерял сознание. Сражение можно начать заново или вернуться в главное меню.</p><div class="pause-actions"><button data-act="retry">Повторить столкновение</button><button data-act="menu">В главное меню</button></div>`;}
  if(type==='pause'){title='Пауза';body=`<div class="pause-actions"><button data-act="resume">Продолжить игру</button><button data-act="save">Сохранить сессию</button><button data-act="settings">Настройки</button><button data-act="menu">В главное меню</button></div>`;}
  return `<div class="modal-shade" data-act="shade-close"><section class="modal-card"><header><div><span class="tiny-kicker">RUINS 1333</span><h2>${title}</h2></div><button class="modal-close" data-act="close-modal">×</button></header><div class="modal-body">${body}</div></section></div>`;
}

let fpsRaf=0,fpsLast=0,fpsFrames=0;
function fpsLoop(t){if(state.screen!=='game'||!state.settings.showFps){fpsRaf=0;return;}if(!fpsLast)fpsLast=t;if(t-fpsLast>=1000){const el=$('#fpsValue');if(el)el.textContent=Math.round(fpsFrames*1000/(t-fpsLast));fpsFrames=0;fpsLast=t;}fpsFrames++;fpsRaf=requestAnimationFrame(fpsLoop);}
function syncFps(){if(state.screen==='game'&&state.settings.showFps){if(!fpsRaf){fpsLast=0;fpsFrames=0;fpsRaf=requestAnimationFrame(fpsLoop);}}else if(fpsRaf){cancelAnimationFrame(fpsRaf);fpsRaf=0;}}
function render(){
  if(state.screen==='menu')app.innerHTML=menu();
  else if(state.screen==='creator')app.innerHTML=creator();
  else app.innerHTML=game();
  if(state.screen==='game'){drawCanvas();if(state.modal==='map')drawOverviewMap();}
  syncFps();
}
function beginCreator(){state.draft=freshState().draft;state.creatorStep=0;switchScreen('creator');startAudio('menu');}
function finishCreator(){
  const d=state.draft; if(!d.name.trim()){toast('Введите имя персонажа');state.creatorStep=3;render();return;}
  const origin=ORIGINS[d.origin];for(const [k,v] of Object.entries(origin.bonus))d.stats[k]+=v;
  for(const bonus of [RACE_BONUSES[d.race]||{},CLASS_BONUSES[d.className]||{}])for(const [k,v] of Object.entries(bonus))d.stats[k]=Math.max(1,Math.min(40,d.stats[k]+v));
  for(const traitId of d.traits){const trait=TRAITS.find(t=>t.id===traitId);if(trait?.id==='frail')d.stats.health=Math.max(1,d.stats.health-3);if(trait?.id==='nimble')d.stats.speed++;if(trait?.id==='bookworm')d.stats.intelligence++;if(trait?.id==='observant')d.stats.luck++;if(trait?.id==='kind')d.stats.charisma++;if(trait?.id==='brave')d.stats.endurance++;if(trait?.id==='hothead'){d.stats.strength++;d.stats.charisma=Math.max(1,d.stats.charisma-1);}if(trait?.id==='clumsy')d.stats.agility=Math.max(1,d.stats.agility-2);if(trait?.id==='greedy')d.stats.luck++;if(trait?.id==='coward')d.stats.endurance=Math.max(1,d.stats.endurance-1);}
  state.character={...structuredClone(d),hp:d.stats.health,mp:d.stats.mana,xp:0,level:1,psychScore:0,psych:'Нейтральный'};
  const base=freshState();state.world={...base.world,x:3,y:7,turn:1,moves:movementPoints()};state.combat=null;state.log=[`Герой ${d.name} прибыл на Луга Сантилии.`];state.screen='game';state.modal=null;state.dialogue=null;state.audioStarted=true;startAudio('meadow');saveSilently();render();toast('Путешествие начинается');
}
function movementPoints(){return Math.max(2,Math.min(5,Math.ceil((state.character?.stats.speed??5)/3)));}
function saveSilently(){persist(state);}
function updatePsych(delta){const c=state.character;if(!c)return;c.psychScore=(c.psychScore||0)+delta;c.psych=c.psychScore>=3?'Добродетель':c.psychScore>0?'Добрый':c.psychScore<=-3?'Кровожадный':c.psychScore<0?'Злодей':'Нейтральный';}
function openDialogue(speaker,text,choices,icon='♟'){state.dialogue={speaker,text,choices,icon};render();sound('open');}
function chooseDialogue(i){const d=state.dialogue;if(!d)return;const choice=d.choices[i];if(!choice)return;state.dialogue=null;choice.run?.();saveSilently();render();}
function questStatus(id){return state.world.quests[id]||(state.world.quests[id]={status:'inactive',progress:0});}
function itemCount(id){return state.character.inventory.filter(x=>x===id).length;}
function startQuest(id){const q=QUESTS[id],qs=questStatus(id);if(qs.status!=='inactive')return;qs.status='active';qs.progress=id==='herbs'?itemCount('moon_herb'):id==='smith'?itemCount('iron_scrap'):id==='cargo'?(itemCount('lost_satchel')?1:0):id==='wolves'?(state.world.flags.wolfClue?1:0):id==='nets'?(itemCount('torn_net')?1:0):0;if((id==='herbs'&&qs.progress>=3)||(id==='smith'&&qs.progress>=3)||(id==='cargo'&&qs.progress)||(id==='wolves'&&qs.progress)||(id==='nets'&&qs.progress))qs.status='return';state.log.push(`Получено задание: ${q.title}.`);toast(`Новое задание: ${q.title}`);}
function awardXP(amount){const c=state.character;c.xp=(c.xp||0)+amount;let gained=0;while(c.xp>=(c.level||1)*100){c.xp-=(c.level||1)*100;c.level=(c.level||1)+1;c.stats.health+=2;c.hp=Math.min(c.stats.health,c.hp+2);c.stats.mana+=1;c.mp=Math.min(c.stats.mana,c.mp+1);gained++;}if(gained)toast(`Новый уровень: ${c.level}!`);}
function completeQuest(id){const qs=questStatus(id),q=QUESTS[id];if(qs.status!=='return')return;qs.status='complete';state.character.gold+=q.reward.gold;awardXP(q.reward.xp);if(id==='cargo')state.character.inventory=state.character.inventory.filter(x=>x!=='lost_satchel');if(id==='herbs')state.character.inventory=state.character.inventory.filter(x=>x!=='moon_herb');if(id==='smith')state.character.inventory=state.character.inventory.filter(x=>x!=='iron_scrap');if(id==='nets')state.character.inventory=state.character.inventory.filter(x=>x!=='torn_net');state.log.push(`Задание «${q.title}» завершено. Получено ${q.reward.gold} монет и ${q.reward.xp} опыта.`);sound('success');toast(`Задание выполнено · +${q.reward.gold} монет`);saveSilently();}
function updateQuestForItem(item){const w=state.world;
  if(item==='moon_herb'){const q=questStatus('herbs');if(q.status==='active'){q.progress=itemCount(item);if(q.progress>=3){q.status='return';toast('Травы собраны. Вернитесь к Мире.');}}}
  if(item==='iron_scrap'){const q=questStatus('smith');if(q.status==='active'){q.progress=itemCount(item);if(q.progress>=3){q.status='return';toast('Металл собран. Вернитесь к Борину.');}}}
  if(item==='lost_satchel'&&questStatus('cargo').status==='active'){questStatus('cargo').status='return';toast('Мешок найден. Отнесите его Марте.');}
  if(item==='wolf_clue'&&questStatus('wolves').status==='active'){questStatus('wolves').status='return';w.flags.wolfClue=true;toast('Следы изучены. Вернитесь к Альвену.');}
  if(item==='torn_net'&&questStatus('nets').status==='active'){questStatus('nets').status='return';toast('Сеть найдена. Отнесите её Рурику.');}
}
function collectResource(resource){if(state.world.collected.includes(resource.id))return;state.world.collected.push(resource.id);if(resource.item==='wolf_clue'){state.world.flags.wolfClue=true;}else state.character.inventory.push(resource.item);updateQuestForItem(resource.item);state.log.push(`Найдено: ${resource.name}.`);sound('success');toast(`Получено: ${resource.name}`);saveSilently();render();}
function talkToNPC(npc){
  const q=(id)=>questStatus(id).status;
  if(npc.id==='ignat'){
    if(q('roadside')==='return'){openDialogue('Игнат','Вот это помощь! Дорога снова открыта. Прими плату за смелость и потраченное время.',[{label:'Получить награду',run:()=>completeQuest('roadside')},{label:'Как дела на тракте?',run:()=>openDialogue('Игнат','Пока тихо. Но дальние дороги никогда не бывают спокойными надолго.',[{label:'Понятно',run:()=>{}}],'♙')}],'♙');return;}
    if(q('roadside')==='complete'){openDialogue('Игнат','С тех пор как ты помог, обозы снова идут по тракту. Я этого не забуду.',[{label:'До встречи',run:()=>{}}],'♙');return;}
    if(q('roadside')==='active'){openDialogue('Игнат','Разбойники засели восточнее повозки. Будь осторожен и не дай им окружить себя.',[{label:'Я разберусь',run:()=>{}}],'♙');return;}
    openDialogue('Игнат, купец','Доброго дня, путник. Трое головорезов перегородили тракт впереди. Поможешь очистить дорогу? За работу заплачу.',[{label:'Помочь купцу',run:()=>{startQuest('roadside');updatePsych(1);state.world.metIgnat=true;}},{label:'Спросить о землях',run:()=>openDialogue('Игнат','На западе лесные тропы. На востоке стоит Миртар, а ещё дальше шумит Кулан. Через реку ведёт старый каменный мост.',[{label:'Благодарю',run:()=>{}}],'♙')},{label:'Отказаться',run:()=>{updatePsych(-1);state.world.metIgnat=true;state.log.push('Вы отказались от просьбы Игната.');}}],'♙');return;
  }
  if(npc.id==='mira'){
    if(q('herbs')==='return'){openDialogue('Мира, травница','Этого достаточно. Теперь я смогу приготовить настой для больных. Благодарю.',[{label:'Передать травы',run:()=>completeQuest('herbs')}],'❀');return;}
    if(q('herbs')==='complete'){openDialogue('Мира','Если найдёшь ещё лунную траву — принеси. В лесу она растёт у старых корней.',[{label:'Хорошо',run:()=>{}}],'❀');return;}
    openDialogue('Мира, травница',q('herbs')==='active'?`Мне нужны три побега лунной травы. Сейчас у тебя ${itemCount('moon_herb')} из 3.`:'Лесные настои помогают от лихорадки, но мои запасы почти иссякли. Принесёшь три побега лунной травы из леса?',q('herbs')==='active'?[{label:'Я продолжаю поиски',run:()=>{}}]:[{label:'Взяться за поиски',run:()=>startQuest('herbs')},{label:'Спросить о Миртаре',run:()=>openDialogue('Мира','Миртар невелик, зато кузница Борина работает даже в непогоду. А в таверне Марты всегда найдётся слух.',[{label:'Спасибо',run:()=>{}}],'❀')}],'❀');return;
  }
  if(npc.id==='marta'){
    if(q('cargo')==='complete'){openDialogue('Марта','С тех пор обозы больше не теряют груз на этом участке. Заглядывай в таверну, путник.',[{label:'До встречи',run:()=>{}}],'⌂');return;}
    if(q('cargo')==='return'){openDialogue('Марта, хозяйка таверны','Мой мешок! Там были специи и письма для постояльцев. Держи обещанную плату.',[{label:'Вернуть мешок',run:()=>completeQuest('cargo')}],'⌂');return;}
    if(q('cargo')==='complete'){openDialogue('Марта','Добро пожаловать в «Старый тракт». Слухи здесь меняются быстрее погоды.',[{label:'До встречи',run:()=>{}}],'⌂');return;}
    openDialogue('Марта, хозяйка таверны',q('cargo')==='active'?'Мешок должен быть где-то на тракте к западу от деревни. Поищи у дороги.':'Один из обозов растерял товар на тракте. Не поможешь найти мой дорожный мешок? Он должен быть неподалёку от Миртара.',[{label:q('cargo')==='active'?'Я ещё ищу':'Помочь с поисками',run:()=>{if(q('cargo')==='inactive')startQuest('cargo');}},{label:'Что нового в деревне?',run:()=>openDialogue('Марта','Кузнецу нужны железные обломки, а травница Мира ищет редкие растения. В лесу последнее время видели волков.',[{label:'Запомнить',run:()=>{}}],'⌂')}],'⌂');return;
  }
  if(npc.id==='borin'){
    if(q('smith')==='complete'){openDialogue('Борин','Кузница снова работает в полную силу. Если понадобится добрый клинок — заглядывай.',[{label:'До встречи',run:()=>{}}],'⚒');return;}
    if(q('smith')==='return'){openDialogue('Борин, кузнец','Отличная сталь для переплавки. Теперь смогу закончить заказ стражи.',[{label:'Передать обломки',run:()=>completeQuest('smith')}],'⚒');return;}
    openDialogue('Борин, кузнец',q('smith')==='active'?`Уже ${itemCount('iron_scrap')} из 3 частей. Ищи обломки у старых складов и вдоль дороги.`:'Имперский гарнизон заказал новые крепления, а железа не хватает. Соберёшь три груды обломков вокруг Миртара?',q('smith')==='active'?[{label:'Продолжить поиск',run:()=>{}}]:[{label:'Помочь кузнецу',run:()=>startQuest('smith')},{label:'Посмотреть товары',run:()=>{state.modal='shop';}}],'⚒');return;
  }
  if(npc.id==='alwen'){
    if(q('wolves')==='complete'){openDialogue('Альвен','Я проверил овраг. Благодаря твоим сведениям охотники обходят это место.',[{label:'Понятно',run:()=>{}}],'♧');return;}
    if(q('wolves')==='return'){openDialogue('Альвен, следопыт','Значит, следы ведут к старому оврагу. Я предупрежу охотников. Хорошая работа.',[{label:'Передать наблюдения',run:()=>completeQuest('wolves')}],'♧');return;}
    openDialogue('Альвен, следопыт',q('wolves')==='active'?'Ищи отпечатки у старой опушки, глубже в лесу. Не трогай кусты с колючими плодами.':'В лесу появились свежие следы. Не похоже на обычную лису. Осмотри их на дальней тропе и расскажи мне.',q('wolves')==='active'?[{label:'Поищу',run:()=>{}}]:[{label:'Осмотреть лес',run:()=>startQuest('wolves')},{label:'Спросить о тропах',run:()=>openDialogue('Альвен','Старые тропы петляют среди елей. Держись просек и не сходи в глубокую чащу без нужды.',[{label:'Понял',run:()=>{}}],'♧')}],'♧');return;
  }
  if(npc.id==='rurik'){
    if(q('nets')==='complete'){openDialogue('Рурик','Сети снова в порядке. Теперь улов будет лучше.',[{label:'Хорошего улова',run:()=>{}}],'⚓');return;}
    if(q('nets')==='return'){openDialogue('Рурик, рыбак','Вот мои сети! С ними я завтра смогу выйти на воду. Спасибо, путник.',[{label:'Вернуть сеть',run:()=>completeQuest('nets')}],'⚓');return;}
    openDialogue('Рурик, рыбак',q('nets')==='active'?'Сеть должна быть на восточном берегу, чуть южнее моста.':'Течение унесло мои сети на тот берег. Перейди мост и поищи их у камышей.',q('nets')==='active'?[{label:'Поищу у камышей',run:()=>{}}]:[{label:'Помочь рыбаку',run:()=>startQuest('nets')},{label:'Спросить о реке',run:()=>openDialogue('Рурик','Кулан глубок, но у старого моста течение спокойнее. Дальше на север есть брод, но его ещё не расчистили.',[{label:'Спасибо',run:()=>{}}],'⚓')}],'⚓');return;
  }
  if(npc.id==='lea'){
    openDialogue('Лея, торговка','У меня найдётся немного дорожного снаряжения. Цены честные, а товар меняется редко.',[{label:'Открыть лавку',run:()=>{state.modal='shop';}},{label:'Не сейчас',run:()=>{}}],'◈');return;
  }
  if(npc.id==='eron'){
    openDialogue('Эрон, имперский стражник','В Миртаре порядок держится на простых вещах: не мешай торговле, уважай жителей и не ходи к реке в грозу.',[{label:'Спросить об Империи Аран',run:()=>openDialogue('Эрон','Империя собирает пошлины с торговых путей. Пока налоги платят, стража охраняет тракт.',[{label:'Понятно',run:()=>{}}],'⚑')},{label:'Попрощаться',run:()=>{}}],'⚑');return;
  }
}
function interact(){
  if(state.combat)return;
  const w=state.world;
  const resource=RESOURCES.filter(r=>!w.collected.includes(r.id)).map(r=>({...r,d:Math.abs(r.x-w.x)+Math.abs(r.y-w.y)})).filter(r=>r.d<=1).sort((a,b)=>a.d-b.d)[0];
  if(resource){collectResource(resource);return;}
  const npc=NPCS.map(n=>({...n,d:Math.abs(n.x-w.x)+Math.abs(n.y-w.y)})).filter(n=>n.d<=2).sort((a,b)=>a.d-b.d)[0];
  if(npc){talkToNPC(npc);return;}
  if(Math.abs(w.x-8)+Math.abs(w.y-7)<=2){talkToNPC(NPCS[0]);return;}
  toast('Рядом нет персонажей или предметов. Подойдите ближе к отмеченному объекту.');
}
function enterCombat(){
  if(state.combat)return;state.world.banditsTriggered=true;state.combat={turn:1,ap:2,player:{x:1,y:4,guard:0,hidden:false},enemies:structuredClone(ENEMIES),log:['Разбойники преградили дорогу.']};state.screen='game';startAudio('battle');state.log.push('На тракте появились разбойники.');render();toast('Началось сражение');
}
function discoverRegion(){const region=getRegion(state.world.x,state.world.y);if(!state.world.discovered.includes(region)){state.world.discovered.push(region);state.world.visited.push(region);state.log.push(`Открыта новая область: ${region}.`);toast(`Исследована область: ${region}`);if(region==='Деревня Миртар')startAudio('village');else if(region==='Лес Сантилии')startAudio('meadow');else if(region==='Река Кулан')startAudio('meadow');}}
function tryMove(dx,dy){
  if(state.screen!=='game')return;
  if(state.combat){const co=state.combat;if(co.ap<=0)return;const nx=co.player.x+dx,ny=co.player.y+dy;if(nx<0||nx>9||ny<0||ny>7||co.enemies.some(e=>e.alive&&!e.stunned&&e.x===nx&&e.y===ny)){sound('error');return;}co.player.x=nx;co.player.y=ny;co.ap--;sound('step');if(co.ap<=0)enemyTurn();render();saveSilently();return;}
  const w=state.world;if(w.moves<=0){toast('Шаги на этот ход закончились. Нажмите «Завершить ход».');return;}
  const nx=w.x+dx,ny=w.y+dy;if(isBlocked(nx,ny)){sound('error');toast(isWater(nx,ny)?'Здесь глубокая вода. Ищите каменный мост к востоку.':'Путь преграждают деревья или строение.');return;}
  w.x=nx;w.y=ny;w.moves--;sound('step');discoverRegion();
  const road=questStatus('roadside');const banditDistance=Math.abs(w.x-16)+Math.abs(w.y-7);
  if(road.status==='active'&&!w.banditsTriggered&&banditDistance<=2){enterCombat();return;}
  if(getRegion(nx,ny)==='Деревня Миртар'&&w.flags.firstVillageVisit!==true){w.flags.firstVillageVisit=true;state.log.push('Вы впервые вошли в деревню Миртар.');toast('Миртар · в поселении есть несколько жителей и заданий.');}
  if(!w.metIgnat&&!w.flags.ignatGreeting&&Math.abs(w.x-8)+Math.abs(w.y-6)<=2){w.flags.ignatGreeting=true;saveSilently();talkToNPC(NPCS[0]);return;}
  if(hash2(nx,ny,w.turn)>0.985&&w.moves>0){state.log.push('Ветер принёс запах дождя с реки.');}
  render();saveSilently();
}
function endMove(){state.world.turn++;state.world.moves=movementPoints();const clock=getClock(state.world.turn);state.log.push(`Начался ${clock.day}-й день, ${String(clock.hour).padStart(2,'0')}:00.`);sound('open');render();saveSilently();}
function distance(a,b){return Math.abs(a.x-b.x)+Math.abs(a.y-b.y);}
function nearestEnemy(){const p=state.combat.player;return state.combat.enemies.filter(e=>e.alive&&!e.stunned).sort((a,b)=>distance(p,a)-distance(p,b))[0];}
function playerCombatAction(type){const co=state.combat;if(!co||co.ap<=0)return;const p=co.player,e=nearestEnemy();
  if(type==='attack'||type==='nonlethal'){
    if(!e||distance(p,e)>1){toast('Подойдите к противнику на соседнюю клетку.');return;}
    let dmg=Math.max(3,Math.floor(state.character.stats.strength*.9+Math.random()*4));
    if(type==='nonlethal'){dmg+=2;e.hp=Math.max(1,e.hp-dmg);e.stunned=true;updatePsych(1);co.log.push(`${e.name} обезврежен и остался жив.`);sound('block');}
    else{e.hp-=dmg;if(e.hp<=0){e.hp=0;e.alive=false;updatePsych(-1);co.log.push(`${e.name} побеждён.`);}else co.log.push(`Вы нанесли ${dmg} урона: ${e.name}.`);sound('hit');}
    co.ap--;checkCombatEnd();
  } else if(type==='defend'){p.guard=5;co.ap--;co.log.push('Вы приготовились отражать удар.');sound('block');}
  else if(type==='stealth'){p.hidden=true;co.ap--;co.log.push('Вы скрылись за складками местности.');sound('step');}
  if(state.combat){if(co.ap<=0)enemyTurn();render();}saveSilently();
}
function enemyTurn(){const co=state.combat;if(!co)return;const p=co.player;
  for(const e of co.enemies){if(!e.alive||e.stunned)continue;if(distance(e,p)<=1){let dmg=Math.max(1,e.strength-(p.guard||0));if(p.hidden){dmg=Math.max(0,dmg-2);p.hidden=false;}p.guard=0;state.character.hp=Math.max(0,state.character.hp-dmg);co.log.push(`${e.name} атакует: −${dmg} здоровья.`);sound('hit');if(state.character.hp<=0){state.dialogue=null;state.modal='defeat';break;}}
    else{const dx=Math.sign(p.x-e.x),dy=Math.abs(p.y-e.y)>Math.abs(p.x-e.x)?Math.sign(p.y-e.y):0;const mx=dy?0:dx,my=dy?dy:0;const nx=e.x+mx,ny=e.y+my;if(nx>=0&&nx<10&&ny>=0&&ny<8&&!co.enemies.some(o=>o!==e&&o.alive&&!o.stunned&&o.x===nx&&o.y===ny)){e.x=nx;e.y=ny;}}
  }
  if(state.combat){co.turn++;co.ap=2;}
  render();saveSilently();
}
function checkCombatEnd(){const co=state.combat;if(!co)return;if(co.enemies.every(e=>!e.alive||e.stunned)){state.combat=null;const q=questStatus('roadside');if(q.status==='active'){q.status='return';state.world.banditsCleared=true;state.log.push('Разбойники больше не угрожают тракту. Вернитесь к Игнату за наградой.');toast('Тракт очищен · вернитесь к Игнату');}else{state.log.push('Противники больше не представляют угрозы.');}state.world.moves=movementPoints();startAudio('meadow');sound('success');render();saveSilently();}}
function travelTo(place){toast('Все области находятся на одной общей карте. Идите по дороге в нужном направлении.');}
function drawCanvas(){
  const canvas=$('#worldCanvas');if(!canvas)return;const ctx=canvas.getContext('2d');if(state.combat)drawBattle(ctx,canvas);else{drawWorld(ctx,canvas);drawMiniMap();}
}
function tileScreen(wx,wy,startX,startY,tw=32,th=32){return {x:(wx-startX)*tw,y:(wy-startY)*th};}
function drawWorld(ctx,canvas){
  const cols=30,rows=17,tw=32,th=32,w=state.world,startX=w.x-15,startY=w.y-8;
  ctx.clearRect(0,0,canvas.width,canvas.height);
  for(let sy=0;sy<rows;sy++)for(let sx=0;sx<cols;sx++){
    const wx=startX+sx,wy=startY+sy,p=tileScreen(wx,wy,startX,startY),h=hash2(wx,wy,12),region=getRegion(wx,wy);
    let color=region==='Лес Сантилии'?(h>.5?'#354b32':'#3e5638'):region==='Деревня Миртар'?(h>.5?'#69664a':'#726c4e'):(h>.5?'#587346':'#607c4d');
    if(isWater(wx,wy))color=(sx+sy)%2?'#355d68':'#3d6974';
    if(isRoad(wx,wy))color=region==='Деревня Миртар'?'#9a8764':'#a18a65';
    ctx.fillStyle=color;ctx.fillRect(p.x,p.y,tw,th);
    if(isWater(wx,wy)){ctx.strokeStyle='#76a5a9';ctx.globalAlpha=.28;ctx.beginPath();ctx.moveTo(p.x+4,p.y+9+h*8);ctx.quadraticCurveTo(p.x+16,p.y+3,p.x+28,p.y+13);ctx.stroke();ctx.globalAlpha=1;}
    else if(!isRoad(wx,wy)&&h>.68){ctx.fillStyle=region==='Лес Сантилии'?'#718454':'#8d9a57';ctx.globalAlpha=.2;ctx.fillRect(p.x+4+h*12,p.y+5,2,2);ctx.fillRect(p.x+20,p.y+19+h*5,2,2);ctx.globalAlpha=1;}
    if(isRoad(wx,wy)){ctx.fillStyle='#5c4a34';ctx.globalAlpha=.14;ctx.fillRect(p.x,p.y+24,tw,2);ctx.globalAlpha=1;}
    if(state.settings.grid){ctx.strokeStyle='rgba(231,222,194,.12)';ctx.strokeRect(p.x,p.y,tw,th);}
  }
  // A vertical river with a fixed stone bridge: the river and both banks share one coordinate space.
  for(let y=startY;y<=startY+rows;y++){
    if(y===7){const p=tileScreen(47,y,startX,startY);ctx.fillStyle='#8c8266';ctx.fillRect(p.x-32,p.y+7,96,18);ctx.fillStyle='#b3a17d';for(let n=0;n<5;n++)ctx.fillRect(p.x-25+n*18,p.y+9,3,14);}
  }
  // Settlement buildings remain fixed in world coordinates; they never load as a separate scene.
  const buildings=[{x:30,y:3,w:3,h:2,name:'ТАВЕРНА',roof:'#75483a'},{x:37,y:3,w:3,h:2,name:'КУЗНИЦА',roof:'#665044'},{x:28,y:11,w:3,h:2,name:'ТРАВНИЦА',roof:'#526b45'},{x:36,y:11,w:3,h:2,name:'СКЛАД',roof:'#756044'}];
  buildings.forEach(b=>{const p=tileScreen(b.x,b.y,startX,startY);if(p.x<-110||p.x>canvas.width||p.y<-90||p.y>canvas.height)return;ctx.fillStyle='#332d22';ctx.fillRect(p.x-2,p.y+3,b.w*tw+4,b.h*th+3);ctx.fillStyle='#b49a70';ctx.fillRect(p.x,p.y+5,b.w*tw,b.h*th-3);ctx.fillStyle=b.roof;ctx.beginPath();ctx.moveTo(p.x-5,p.y+8);ctx.lineTo(p.x+b.w*tw/2,p.y-20);ctx.lineTo(p.x+b.w*tw+5,p.y+8);ctx.closePath();ctx.fill();ctx.fillStyle='#28251d';ctx.fillRect(p.x+b.w*tw/2-6,p.y+th,12,th-4);ctx.fillStyle='#eadab6';ctx.font='9px Georgia';ctx.textAlign='center';ctx.fillText(b.name,p.x+b.w*tw/2,p.y+th*2+12);ctx.textAlign='left';});
  // Merchant's cart and the opening roadside scene.
  let cp=tileScreen(8,7,startX,startY);ctx.fillStyle='#493724';ctx.fillRect(cp.x+4,cp.y+6,25,16);ctx.fillStyle='#967249';ctx.fillRect(cp.x+6,cp.y+2,21,8);ctx.fillStyle='#22231d';for(const ox of [8,25]){ctx.beginPath();ctx.arc(cp.x+ox,cp.y+25,5,0,Math.PI*2);ctx.fill();}
  // Fixed landmarks, quest markers and people all move with the same camera.
  if(questStatusSafe('roadside')==='active'&&!w.banditsCleared){[[16,7],[18,8],[18,5]].forEach(([x,y],i)=>{const p=tileScreen(x,y,startX,startY);drawPerson(ctx,p.x+16,p.y+16,['#73473a','#80513e','#59413e'][i]);ctx.fillStyle='#f0c579';ctx.font='bold 10px Georgia';ctx.fillText('!',p.x+22,p.y+8);});}
  RESOURCES.forEach(r=>{if(w.collected.includes(r.id))return;const p=tileScreen(r.x,r.y,startX,startY);if(p.x<-20||p.x>canvas.width+20||p.y<-20||p.y>canvas.height+20)return;ctx.fillStyle='#e3c77c';ctx.beginPath();ctx.arc(p.x+16,p.y+16,9,0,Math.PI*2);ctx.fill();ctx.fillStyle='#37402a';ctx.font='bold 14px Georgia';ctx.textAlign='center';ctx.fillText(r.icon,p.x+16,p.y+21);ctx.textAlign='left';});
  const questForNpc={ignat:'roadside',mira:'herbs',marta:'cargo',borin:'smith',alwen:'wolves',rurik:'nets'};
  NPCS.forEach(n=>{const p=tileScreen(n.x,n.y,startX,startY);if(p.x<-30||p.x>canvas.width+30||p.y<-30||p.y>canvas.height+30)return;drawPerson(ctx,p.x+16,p.y+16,n.id==='ignat'?'#b88b54':n.id==='alwen'?'#66825a':n.id==='eron'?'#7d8b9a':'#a88869');ctx.fillStyle='#f0e2c2';ctx.font='11px Georgia';ctx.fillText(n.name,p.x-6,p.y+4);const qid=questForNpc[n.id],status=qid?questStatusSafe(qid):'complete';if(qid&&status!=='complete'){ctx.fillStyle=status==='return'?'#94c78b':'#e8c579';ctx.beginPath();ctx.arc(p.x+26,p.y-2,7,0,Math.PI*2);ctx.fill();ctx.fillStyle='#27281e';ctx.font='bold 10px Georgia';ctx.textAlign='center';ctx.fillText(status==='return'?'?':'!',p.x+26,p.y+2);ctx.textAlign='left';}});
  // Small harmless wildlife on open tiles, generated from world coordinates (not random per frame).
  for(let wy=startY;wy<startY+rows;wy++)for(let wx=startX;wx<startX+cols;wx++){if(isTree(wx,wy)||isWater(wx,wy)||isRoad(wx,wy))continue;if(hash2(wx,wy,45)>.997){const p=tileScreen(wx,wy,startX,startY);ctx.fillStyle='#c7b58a';ctx.beginPath();ctx.ellipse(p.x+17,p.y+19,5,3,0,0,Math.PI*2);ctx.fill();ctx.fillRect(p.x+18,p.y+13,2,6);}}
  const px=15*tw+tw/2,py=8*th+th/2;ctx.fillStyle='rgba(10,10,8,.35)';ctx.beginPath();ctx.ellipse(px,py+12,13,6,0,0,Math.PI*2);ctx.fill();drawPerson(ctx,px,py,'#d7d4c0',true);ctx.strokeStyle='#e8c77c';ctx.lineWidth=2;ctx.beginPath();ctx.arc(px,py,17,0,Math.PI*2);ctx.stroke();
  const clock=getClock(w.turn);if(clock.hour>=19||clock.hour<6){const alpha=clock.hour>=21||clock.hour<4?.34:.18;ctx.fillStyle=`rgba(14,22,39,${alpha})`;ctx.fillRect(0,0,canvas.width,canvas.height);}
  ctx.fillStyle='rgba(15,18,13,.55)';ctx.fillRect(0,canvas.height-25,canvas.width,25);ctx.fillStyle='#efe2c3';ctx.font='12px Georgia';ctx.fillText(`${getRegion(w.x,w.y).toUpperCase()} · ${w.x}, ${w.y}`,12,canvas.height-8);
}
function questStatusSafe(id){return state.world.quests?.[id]?.status||'inactive';}
function drawMiniMap(){const c=$('#miniMapCanvas');if(!c||state.combat)return;const ctx=c.getContext('2d'),w=state.world,cols=22,rows=14,tw=c.width/cols,th=c.height/rows,sx=w.x-11,sy=w.y-7;ctx.clearRect(0,0,c.width,c.height);for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){const wx=sx+x,wy=sy+y,region=getRegion(wx,wy);ctx.fillStyle=isWater(wx,wy)?'#315967':region==='Лес Сантилии'?'#304b31':region==='Деревня Миртар'?'#746c4c':'#5c7547';ctx.fillRect(x*tw,y*th,tw+1,th+1);if(isRoad(wx,wy)){ctx.fillStyle='#ae9368';ctx.fillRect(x*tw,y*th,tw+1,th+1);}}NPCS.forEach(n=>{const x=(n.x-sx)*tw,y=(n.y-sy)*th;if(x>=0&&x<c.width&&y>=0&&y<c.height){ctx.fillStyle='#e0bd78';ctx.fillRect(x-2,y-2,4,4);}});ctx.fillStyle='#fff0bd';ctx.beginPath();ctx.arc((w.x-sx)*tw+tw/2,(w.y-sy)*th+th/2,4,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#fff0bd';ctx.strokeRect(0,0,c.width,c.height);}
function drawOverviewMap(){const c=$('#regionMapCanvas');if(!c)return;const ctx=c.getContext('2d');ctx.clearRect(0,0,c.width,c.height);const minX=-27,maxX=58,minY=-3,maxY=21,tw=c.width/(maxX-minX),th=c.height/(maxY-minY);for(let y=minY;y<maxY;y++)for(let x=minX;x<maxX;x++){ctx.fillStyle=isWater(x,y)?'#315c68':getRegion(x,y)==='Лес Сантилии'?'#344d32':getRegion(x,y)==='Деревня Миртар'?'#766e4e':'#5e7949';ctx.fillRect((x-minX)*tw,(y-minY)*th,tw+1,th+1);if(isRoad(x,y)){ctx.fillStyle='#ac9369';ctx.fillRect((x-minX)*tw,(y-minY)*th,tw+1,th+1);}}const labels=[{x:2,y:4,t:'ЛУГА САНТИЛИИ'},{x:-19,y:5,t:'ЛЕС САНТИЛИИ'},{x:31,y:2,t:'МИРТАР'},{x:46,y:1,t:'КУЛАН'}];ctx.fillStyle='#f0e2c2';ctx.font='bold 15px Georgia';labels.forEach(a=>ctx.fillText(a.t,(a.x-minX)*tw,(a.y-minY)*th));NPCS.forEach(n=>{const x=(n.x-minX)*tw,y=(n.y-minY)*th;ctx.fillStyle='#e5c17a';ctx.beginPath();ctx.arc(x,y,5,0,Math.PI*2);ctx.fill();});RESOURCES.forEach(r=>{if(state.world.collected.includes(r.id))return;const x=(r.x-minX)*tw,y=(r.y-minY)*th;ctx.fillStyle='#d9db9b';ctx.fillRect(x-2,y-2,4,4);});const px=(state.world.x-minX)*tw,py=(state.world.y-minY)*th;ctx.fillStyle='#fff0b3';ctx.beginPath();ctx.arc(px,py,8,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#26271e';ctx.lineWidth=2;ctx.stroke();ctx.strokeStyle='#d9c28f';ctx.strokeRect(0,0,c.width,c.height);}
function drawPerson(ctx,x,y,color,hero=false){ctx.fillStyle='#1d2019';ctx.beginPath();ctx.ellipse(x,y+11,9,5,0,0,Math.PI*2);ctx.fill();ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y-5,6,0,Math.PI*2);ctx.fill();ctx.fillRect(x-6,y,12,13);if(hero){ctx.fillStyle='#dfc48c';ctx.fillRect(x-2,y-12,4,3);}}
function drawBattle(ctx,canvas){const co=state.combat,cols=10,rows=8,tw=canvas.width/cols,th=canvas.height/rows;ctx.clearRect(0,0,canvas.width,canvas.height);
  for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){ctx.fillStyle=(x+y)%2?'#545c48':'#5c654e';ctx.fillRect(x*tw,y*th,tw,th);ctx.strokeStyle='rgba(235,225,199,.18)';ctx.strokeRect(x*tw,y*th,tw,th);}
  // cover and rock
  [[4,1],[4,6],[2,1],[5,4]].forEach(([x,y])=>{ctx.fillStyle='#454334';ctx.beginPath();ctx.arc((x+.5)*tw,(y+.5)*th,tw*.19,0,Math.PI*2);ctx.fill();});
  const p=co.player;drawBattleUnit(ctx,(p.x+.5)*tw,(p.y+.5)*th,'#d6c49a','Вы',true);
  co.enemies.forEach((e,i)=>{if(!e.alive&&!e.stunned)return;drawBattleUnit(ctx,(e.x+.5)*tw,(e.y+.5)*th,e.stunned?'#8b927e':'#9c5745',e.stunned?'ОГЛ':'ВРГ',false);ctx.fillStyle='#25241d';ctx.fillRect(e.x*tw+8,e.y*th+7,tw-16,5);ctx.fillStyle='#bd6a53';ctx.fillRect(e.x*tw+8,e.y*th+7,(tw-16)*Math.max(0,e.hp/e.maxHp),5);});
  ctx.fillStyle='rgba(12,13,10,.65)';ctx.fillRect(0,canvas.height-30,canvas.width,30);ctx.fillStyle='#eee2c8';ctx.font='14px Georgia';ctx.fillText(`ХОД ${co.turn}  ·  ДЕЙСТВИЙ ОСТАЛОСЬ: ${co.ap}`,16,canvas.height-11);
}
function drawBattleUnit(ctx,x,y,color,label,hero){ctx.fillStyle='rgba(0,0,0,.25)';ctx.beginPath();ctx.ellipse(x,y+13,15,7,0,0,Math.PI*2);ctx.fill();ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y-5,10,0,Math.PI*2);ctx.fill();ctx.fillRect(x-10,y+2,20,18);ctx.strokeStyle=hero?'#e6c982':'#311f1a';ctx.lineWidth=3;ctx.strokeRect(x-11,y-16,22,38);ctx.fillStyle='#f0e4cb';ctx.font='bold 12px Arial';ctx.textAlign='center';ctx.fillText(label,x,y-23);ctx.textAlign='left';}

app.addEventListener('click',e=>{
  const b=e.target.closest('button,[data-act],[data-origin],[data-race],[data-class],[data-trait],[data-step],[data-stat],[data-buy],[data-choice],[data-use],[data-remove-friend]');if(!b)return;
  const act=b.dataset.act;
  if(b.dataset.origin!==undefined){state.draft.origin=+b.dataset.origin;render();sound('click');return;}
  if(b.dataset.race){state.draft.race=b.dataset.race;render();sound('click');return;}
  if(b.dataset.class){state.draft.className=b.dataset.class;render();sound('click');return;}
  if(b.dataset.trait){const id=b.dataset.trait;const arr=state.draft.traits;state.draft.traits=arr.includes(id)?arr.filter(x=>x!==id):[...arr,id];render();sound('click');return;}
  if(b.dataset.step!==undefined){if(+b.dataset.step<=state.creatorStep){state.creatorStep=+b.dataset.step;render();}return;}
  if(b.dataset.stat){const d=state.draft,k=b.dataset.stat,delta=+b.dataset.delta;d.statPoints??=8;if(delta>0&&d.statPoints>0&&d.stats[k]<20){d.stats[k]++;d.statPoints--;}else if(delta<0&&d.stats[k]>1){d.stats[k]--;d.statPoints++;}render();return;}
  if(b.dataset.buy){const it=ITEMS.find(x=>x.id===b.dataset.buy);if(it&&state.draft.gold>=it.cost){state.draft.gold-=it.cost;state.draft.inventory.push(it.id);sound('coin');render();}return;}
  if(b.dataset.choice!==undefined){chooseDialogue(+b.dataset.choice);return;}
  if(b.dataset.use){if(b.dataset.use==='potion'){const i=state.character.inventory.indexOf('potion');if(i>=0){state.character.hp=Math.min(state.character.stats.health,state.character.hp+12);state.character.inventory.splice(i,1);sound('success');toast('Здоровье восстановлено');render();}}return;}
  if(b.dataset.removeFriend){state.friends=state.friends.filter(x=>x!==b.dataset.removeFriend);render();return;}
  if(b.dataset.move){const [dx,dy]=b.dataset.move.split(',').map(Number);tryMove(dx,dy);return;}
  if(b.dataset.marketBuy){const it=ITEMS.find(x=>x.id===b.dataset.marketBuy);if(it&&state.character.gold>=it.cost){state.character.gold-=it.cost;state.character.inventory.push(it.id);sound('coin');render();saveSilently();toast(`Куплено: ${it.name}`);}return;}
  if(b.dataset.marketSell!==undefined){const i=Number(b.dataset.marketSell),id=state.character.inventory[i],it=ITEMS.find(x=>x.id===id);if(it){state.character.inventory.splice(i,1);const price=Math.max(1,Math.floor((it.cost||2)*.5));state.character.gold+=price;sound('coin');render();saveSilently();toast(`Продано за ${price} монет`);}return;}
  if(act){sound('click');switch(act){
    case'menu':switchScreen('menu');startAudio('menu');break;
    case'new-game':beginCreator();break;
    case'continue':if(state.character){state.screen='game';state.modal=null;render();startAudio(state.combat?'battle':'meadow');}break;
    case'creator-back':state.creatorStep=Math.max(0,state.creatorStep-1);render();break;
    case'creator-next':if(state.creatorStep<7){if(state.creatorStep===4){const balance=5+state.draft.traits.reduce((n,id)=>{const t=TRAITS.find(x=>x.id===id);return n+(t?(t.positive?-t.cost:t.cost):0);},0);if(balance<0){toast('Баланс очков не может быть отрицательным');return;}}state.creatorStep++;render();}else finishCreator();break;
    case'game-menu':state.modal='pause';render();break;
    case'journal':case'inventory':case'map':case'history':case'saves':case'profile':case'friends':case'settings':state.modal=act;render();break;
    case'close-modal':state.modal=null;render();break;
    case'shade-close':if(e.target===b){state.modal=null;render();}break;
    case'close-dialogue':state.dialogue=null;render();break;
    case'interact':interact();break;
    case'end-move':endMove();break;
    case'look':{const region=getRegion(state.world.x,state.world.y),near=NPCS.filter(n=>Math.abs(n.x-state.world.x)+Math.abs(n.y-state.world.y)<=5).map(n=>n.name);toast(`${region}. ${near.length?'Рядом: '+near.join(', '):'Поблизости никого не видно.'}`);state.log.push(`Вы осмотрели окрестности: ${region}.`);break;}
    case'stealth':if(state.combat)playerCombatAction('stealth');else{toast('Вы передвигаетесь осторожно.');state.log.push('Вы двигались скрытно.');sound('step');}break;
    case'destination':travelTo(b.dataset.dest);break;
    case'attack':playerCombatAction('attack');break;
    case'nonlethal':playerCombatAction('nonlethal');break;
    case'defend':playerCombatAction('defend');break;
    case'end-turn':if(state.combat){state.combat.ap=0;enemyTurn();}break;
    case'flee':if(state.combat){state.combat=null;state.world.banditsTriggered=false;state.world.x=12;state.world.y=7;startAudio('meadow');state.log.push('Вы отступили от разбойников.');render();saveSilently();toast('Вы покинули бой.');}break;
    case'save':save();break;
    case'resume':state.modal=null;render();break;
    case'retry':state.character.hp=state.character.stats.health;state.combat={turn:1,ap:2,player:{x:1,y:4,guard:0,hidden:false},enemies:structuredClone(ENEMIES),log:['Вы снова вступили в бой.']};state.modal=null;render();startAudio('battle');break;
    case'copy-id':navigator.clipboard?.writeText(state.profile.id).then(()=>toast('ID скопирован')).catch(()=>toast(state.profile.id));break;
    case'add-friend':{const val=$('[data-friend-input]')?.value.trim();if(val){state.friends.push(val);render();toast('Добавлено в локальный список');}break;}
  }}
});

app.addEventListener('change',e=>{
  const el=e.target;
  if(el.dataset.field){const k=el.dataset.field;state.draft[k]=el.type==='checkbox'?el.checked:el.type==='number'?Math.max(+el.min||0,Math.min(+el.max||999,+el.value||0)):el.value;}
  if(el.dataset.setting){state.settings[el.dataset.setting]=el.checked;audio.setEnabled(state.settings.music||state.settings.sfx);if(el.dataset.setting==='music'){if(el.checked)startAudio(state.combat?'battle':'meadow');else audio.stop();}render();saveSilently();}
  if(el.dataset.volume){state.settings[el.dataset.volume]=+el.value;audio.setVolumes(state.settings.musicVolume,state.settings.effectsVolume,state.settings.ambienceVolume,state.settings.masterVolume);render();saveSilently();}
  if(el.dataset.profile){state.profile.nickname=el.value.slice(0,24);saveSilently();}
  if(el.dataset.profileIcon&&el.files?.[0]){const reader=new FileReader();reader.onload=()=>{state.profile.icon=reader.result;saveSilently();render();toast('Иконка профиля обновлена');};reader.readAsDataURL(el.files[0]);}
});
app.addEventListener('input',e=>{const el=e.target;if(el.dataset.volume){state.settings[el.dataset.volume]=+el.value;audio.setVolumes(state.settings.musicVolume,state.settings.effectsVolume,state.settings.ambienceVolume,state.settings.masterVolume);const small=el.closest('.setting-line')?.querySelector('small');if(small)small.textContent=`${Math.round(+el.value*100)}%`;}});
const canvasClick=e=>{const c=$('#worldCanvas');if(!c)return;const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*c.width,y=(e.clientY-r.top)/r.height*c.height;if(state.combat){const tx=Math.floor(x/(c.width/10)),ty=Math.floor(y/(c.height/8));const dx=tx-state.combat.player.x,dy=ty-state.combat.player.y;if(Math.abs(dx)+Math.abs(dy)===1)tryMove(dx,dy);}else{const tx=Math.floor(x/32)+(state.world.x-15),ty=Math.floor(y/32)+(state.world.y-8);const dx=tx-state.world.x,dy=ty-state.world.y;if(Math.abs(dx)+Math.abs(dy)===1)tryMove(dx,dy);}};
app.addEventListener('click',e=>{if(e.target.id==='worldCanvas')canvasClick(e);});
window.addEventListener('keydown',e=>{if(state.screen!=='game')return;if(['INPUT','TEXTAREA'].includes(document.activeElement?.tagName))return;if(e.key==='Escape'){if(state.dialogue)state.dialogue=null;else if(state.modal)state.modal=null;else state.modal='pause';render();return;}if(state.modal||state.dialogue)return;const dirs={ArrowUp:[0,-1],w:[0,-1],ц:[0,-1],ArrowDown:[0,1],s:[0,1],ы:[0,1],ArrowLeft:[-1,0],a:[-1,0],ф:[-1,0],ArrowRight:[1,0],d:[1,0],в:[1,0]};if(dirs[e.key]){e.preventDefault();tryMove(...dirs[e.key]);}if(e.key==='e'||e.key==='E'||e.key==='у'||e.key==='У'){interact();}});

// Touch movement pad: visible on small screens, also useful on desktop.
if('serviceWorker' in navigator && location.protocol!=='file:'){window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));}
render();
