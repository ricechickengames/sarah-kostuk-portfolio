/* Coffee Run V7: cache a complete version, then update only between launches. */
const VERSION='v7.2';
const PREFIX='coffee-run:'+self.registration.scope+':';
const CACHE=PREFIX+VERSION;
const PATHS=['./','./style.css','./game.js','./pwa.js','./manifest.webmanifest',
  './icons/icon-192.png','./icons/icon-512.png','./icons/icon-maskable-512.png','./icons/apple-touch-icon.png'];
const URLS=PATHS.map(path=>new URL(path,self.registration.scope).href);
const HOME=new URL('./',self.registration.scope).href;
const INDEX=new URL('./index.html',self.registration.scope).href;
self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(CACHE);
    // Reject login redirects or incorrect MIME types rather than caching an authentication page.
    const responses=await Promise.all(URLS.map(async url=>{
      const response=await fetch(url,{cache:'reload',credentials:'same-origin'});
      if(!response.ok||response.redirected||response.url!==url)throw new Error('Unable to cache '+url);
      const type=response.headers.get('Content-Type')||'';
      if(url.endsWith('.js')&&!/(javascript|ecmascript)/i.test(type))throw new Error('Incorrect script response');
      if(url.endsWith('.css')&&!/text\/css/i.test(type))throw new Error('Incorrect stylesheet response');
      if(url.endsWith('.png')&&!/image\/png/i.test(type))throw new Error('Incorrect icon response');
      if(url.endsWith('.webmanifest')&&!/(json|manifest)/i.test(type))throw new Error('Incorrect manifest response');
      return [url,response]
    }));
    await Promise.all(responses.map(([url,response])=>cache.put(url,response)));
    // No automatic skipWaiting: an active game keeps playing with its existing files.
  })())
});
self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
  for(const key of await caches.keys())if(key.startsWith(PREFIX)&&key!==CACHE)await caches.delete(key);
  await self.clients.claim();
 })())
});
self.addEventListener('message',event=>{
 if(event.data?.type==='SKIP_WAITING')self.skipWaiting();
});
self.addEventListener('fetch',event=>{
 const request=event.request,url=new URL(request.url);
 if(request.method!=='GET'||url.origin!==self.location.origin||!url.href.startsWith(self.registration.scope))return;
 // Do not intercept arbitrary account/login URLs, API calls, or unrelated files.
 const clean=url.origin+url.pathname;
 const isHome=request.mode==='navigate'&&(clean===new URL('./',self.registration.scope).href||clean===INDEX);
 if(!URLS.includes(clean)&&!isHome)return;
 event.respondWith((async()=>{
   const cache=await caches.open(CACHE);
   const cached=await cache.match(isHome?HOME:clean);
   if(cached)return cached;
   return fetch(request);
 })());
});
