export const freshState = () => ({
  screen:'menu', creatorStep:0,
  draft:{name:'Путник',origin:1,race:'Люди',className:'Воин',age:24,height:175,weight:75,skin:'Смуглая',tattoo:false,scar:false,makeup:false,traits:[],stats:{strength:5,agility:5,endurance:5,intelligence:5,charisma:5,luck:5,health:30,mana:12,speed:3},gold:30,inventory:[]},
  character:null, settings:{music:true,sfx:true,musicVolume:.42,effectsVolume:.68,ambienceVolume:.48,masterVolume:.8,showFps:false,grid:true,screenShake:false},
  world:{x:3,y:7,turn:1,moves:3,quest:'',questDone:false,metIgnat:false,banditsTriggered:false,visited:['Луга Сантилии'],quests:{roadside:{status:'inactive',progress:0},herbs:{status:'inactive',progress:0},cargo:{status:'inactive',progress:0},smith:{status:'inactive',progress:0},wolves:{status:'inactive',progress:0},nets:{status:'inactive',progress:0}},collected:[],flags:{},discovered:['Луга Сантилии']},
  combat:null, modal:null, dialogue:null, profile:{nickname:'Странник',id:'RU-1333-7F2A',icon:''}, friends:[], log:['Вы прибыли на Луга Сантилии.'], audioStarted:false
});

export function loadSaved(){
  try{
    const raw=localStorage.getItem('ruins1333-save');
    if(raw){
      const s=JSON.parse(raw),base=freshState();
      const world={...base.world,...(s.world||{})};
      world.quests={...base.world.quests,...(s.world?.quests||{})};
      world.collected=Array.isArray(world.collected)?world.collected:[];
      world.flags=world.flags||{};
      world.discovered=Array.isArray(world.discovered)?world.discovered:(world.visited||['Луга Сантилии']);
      world.visited=Array.isArray(world.visited)?world.visited:world.discovered;
      // Migrate the first prototype's single quest flag into the expanded quest journal.
      if(s.world?.quest && world.quests.roadside.status==='inactive'){
        world.quests.roadside.status=s.world.questDone?'complete':(s.world.metIgnat?'active':'inactive');
        world.banditsCleared=!!s.world.questDone;
      }
      const character=s.character?{xp:0,level:1,...s.character}:null;
      return {...base,...s,character,settings:{...base.settings,...s.settings},world};
    }
  }catch(e){console.warn('Не удалось загрузить сохранение',e);}
  return freshState();
}
export function persist(state){
  try{const copy={...state,screen:'menu',modal:null,dialogue:null};localStorage.setItem('ruins1333-save',JSON.stringify(copy));return true;}catch(e){return false;}
}
