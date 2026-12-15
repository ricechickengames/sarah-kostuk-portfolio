const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'dist');
const mime={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'application/javascript','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.svg':'image/svg+xml','.pdf':'application/pdf','.mp4':'video/mp4','.webm':'video/webm'};
http.createServer((req,res)=>{
 let name;try{name=decodeURIComponent(new URL(req.url,'http://localhost').pathname)}catch{res.writeHead(400).end();return}
 if(/^\/(admin|edit)(\/|\.|$)/.test(name)){res.writeHead(302,{Location:'/'}).end();return}
 if(['/auth','/callback'].includes(name)){res.writeHead(410,{'Content-Type':'text/plain'}).end('Website editing is disabled.');return}
 if(name.endsWith('/'))name+='index.html';
 if(!path.extname(name))name+='.html';
 const file=path.resolve(root,'.'+name);if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return}
 fs.readFile(file,(error,data)=>{if(error){res.writeHead(404).end('Not found');return}res.writeHead(200,{'Content-Type':mime[path.extname(file).toLowerCase()]||'application/octet-stream','Cache-Control':'no-store'});res.end(data)})
}).listen(4173,'127.0.0.1',()=>console.log('Local: http://127.0.0.1:4173'));
