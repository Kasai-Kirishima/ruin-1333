const CACHE='ruins-1333-alpha-02';
const FILES=['./','./index.html','./styles.css','./manifest.webmanifest','./src/main.js','./src/data.js','./src/state.js','./src/world.js','./src/audio.js','./assets/audio/menu.wav','./assets/audio/meadow.wav','./assets/audio/village.wav','./assets/audio/battle.wav','./assets/audio/dungeon.wav'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES))));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k))))));
self.addEventListener('fetch',event=>{if(event.request.method!=='GET')return;event.respondWith(caches.match(event.request).then(hit=>hit||fetch(event.request).then(response=>{const copy=response.clone();caches.open(CACHE).then(cache=>cache.put(event.request,copy));return response;}).catch(()=>caches.match('./index.html'))));});
