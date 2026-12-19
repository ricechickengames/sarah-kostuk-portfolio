const fs=require('node:fs'),path=require('node:path');
const output=path.join(__dirname,'dist');fs.mkdirSync(output,{recursive:true});
if(fs.existsSync(path.join(output,'subscribe.html')))fs.unlinkSync(path.join(output,'subscribe.html'));
// Remove editor files left by an earlier build; source files stay available locally.
const retiredAdmin=path.resolve(output,'admin');if(path.dirname(retiredAdmin)!==path.resolve(output))throw Error('Invalid editor output path');fs.rmSync(retiredAdmin,{recursive:true,force:true});
const files=['index.html','about.html','projects.html','contact.html','computer-science.html','art-craft.html','graphic-design.html','my-library.html','softball.html','app.js','style.css','_headers','_redirects'];
for(const file of files)fs.copyFileSync(path.join(__dirname,file),path.join(output,file));
for(const dir of ['assets','content'])fs.cpSync(path.join(__dirname,dir),path.join(output,dir),{recursive:true});
require('./written-content.cjs').compileWrittenContent(__dirname,output);
// Content hashes keep existing browsers from combining cached styles with a new gallery.
const assetHash=file=>require('node:crypto').createHash('sha256').update(fs.readFileSync(path.join(__dirname,file))).digest('hex').slice(0,12);
for(const file of files.filter(file=>file.endsWith('.html'))){const target=path.join(output,file);fs.writeFileSync(target,fs.readFileSync(target,'utf8').replace(/<footer>\s*<a href="\/admin\/">edit portfolio<\/a>\s*<\/footer>/g,'').replace('<a href="/">about</a><a href="/projects">projects</a>', '<a href="/">projects</a><a href="/about">about</a>').replace(/<nav aria-label="Main navigation">([\s\S]*?)<\/nav>/,(_,links)=>`<a class="skip-link" href="#app">Skip to content</a><header class="site-header"><a class="site-brand" href="/">Sarah Kostuk</a><nav aria-label="Main navigation">${links.replace('<a href="/contact">contact</a>','<a href="/my-library">my library</a><a href="/contact">contact</a>')}</nav></header>`).replace('href="style.css"',`href="style.css?v=${assetHash('style.css')}"`).replace('src="app.js"',`src="app.js?v=${assetHash('app.js')}"`));}
// Publish portfolio content only; no CMS, config or login scripts.
const artItems=require('./art-library.cjs').compileArtLibrary(path.join(__dirname,'art-library/media.json'),output);
const graphics=JSON.parse(fs.readFileSync(path.join(__dirname,'content/graphic-design.json'),'utf8'));
if(graphics.id!=='graphic-design'||!Array.isArray(graphics.items))throw Error('Invalid graphic design collection');
const movedSources=new Set(graphics.items.map(item=>item.src));
if(movedSources.size!==graphics.items.length||graphics.items.some(item=>!artItems?.some(art=>art.src===item.src)))throw Error('Graphic design items must match existing artwork assets');
fs.writeFileSync(path.join(output,'content/art-media.json'),JSON.stringify(artItems.filter(item=>!movedSources.has(item.src))));
require('./project-sites.cjs').compileProjectSites(path.join(__dirname,'project-bundles'),output);
const content=JSON.parse(fs.readFileSync('content/portfolio.json','utf8'));if(!['computer-science','art-craft','softball'].every(id=>content.categories.some(category=>category.id===id)))throw Error('Missing portfolio collection');
console.log('Built read-only portfolio in dist.');
