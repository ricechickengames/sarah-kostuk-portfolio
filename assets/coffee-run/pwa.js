/* Coffee Run V7 install, offline and update controls. No browser account permissions requested. */
(()=>{
 const el=id=>document.getElementById(id);
 let deferred=null,registration=null,updateRequested=false,offlineReady=false;
 const installed=()=>window.matchMedia?.('(display-mode: standalone)').matches||navigator.standalone===true;
 const fileMode=document.documentElement.hasAttribute('data-coffee-demo')||location.protocol==='file:'||!window.isSecureContext;
 const render=()=>{
   el('installApp').hidden=!!installed();
   el('installApp').textContent=deferred?'Install Coffee Run':'How to install';
   el('offlineStatus').textContent=fileMode?'Standalone demo • hosting required for installation':offlineReady?(navigator.onLine?'Offline files ready':'Offline • ready to play'):'Offline setup not yet complete';
   if(installed())el('installStatus').textContent='Coffee Run is installed.';
 };
 window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();deferred=event;render()});
 window.addEventListener('appinstalled',()=>{deferred=null;el('installStatus').textContent='Coffee Run is installed.';render()});
 window.addEventListener('online',render);window.addEventListener('offline',render);
 el('installApp').onclick=async()=>{
   if(deferred){
     const prompt=deferred;deferred=null;
     try{await prompt.prompt();const result=await prompt.userChoice;el('installStatus').textContent=result.outcome==='accepted'?'Install requested.':'You can install later from your browser menu.'}catch{el('installStatus').textContent='Use your browser’s install or Add to Home Screen option.'}
     render();return
   }
   if(fileMode){el('installStatus').textContent='Open the HTTPS-hosted Coffee Run link on your phone to install it.';return}
   if(/iPhone|iPad|iPod/i.test(navigator.userAgent)||(/Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1)){
     el('installStatus').textContent='In Safari, tap Share, choose Add to Home Screen, enable Open as Web App if offered, then tap Add.';
   }else{
     el('installStatus').textContent='Open your browser menu and choose Install app or Add to Home Screen. The option depends on your browser.';
   }
 };
 function watch(reg){
   if(reg.waiting&&navigator.serviceWorker.controller){el('updateApp').hidden=false;el('updateApp').textContent='Update app'}
   reg.addEventListener('updatefound',()=>{
     const worker=reg.installing;if(!worker)return;
     worker.addEventListener('statechange',()=>{if(worker.state==='installed'&&navigator.serviceWorker.controller){el('updateApp').hidden=false;el('updateApp').textContent='Update app'}});
   });
 }
 el('updateApp').onclick=async()=>{
   const waiting=registration?.waiting;
   if(waiting){updateRequested=true;waiting.postMessage({type:'SKIP_WAITING'});el('updateApp').textContent='Updating…';return}
   try{await registration?.update();el('updateApp').textContent=registration?.waiting?'Update app':'Check for updates'}catch{el('installStatus').textContent='Could not check for an update. Try again online.'}
 };
 render();
 if(!fileMode&&'serviceWorker' in navigator){
  navigator.serviceWorker.addEventListener('controllerchange',()=>{if(updateRequested)location.reload()});
  navigator.serviceWorker.register('./sw.js',{scope:'./'}).then(reg=>{
    registration=reg;el('updateApp').hidden=false;watch(reg);return navigator.serviceWorker.ready;
  }).then(()=>{offlineReady=true;render()}).catch(()=>{el('offlineStatus').textContent='Offline setup unavailable; you can still play online.'});
 }else{el('updateApp').hidden=true}
})();
