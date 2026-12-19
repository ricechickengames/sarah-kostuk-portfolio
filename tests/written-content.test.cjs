const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {loadWrittenContent,sections,readWriting}=require('../written-content.cjs');
test('separate writing files supply the biography, project descriptions, and page introductions',()=>{
 const {portfolio,details,graphics}=loadWrittenContent(path.resolve('.'));
 assert.match(portfolio.about,/Hi, I'm Sarah!/);assert.match(portfolio.about,/## My Education/);
 assert.ok(!Object.hasOwn(portfolio,'aboutFile'));assert.match(portfolio.pageCopy.homeTeaser,/University of Saskatchewan/);
 assert.ok(details.projects.length>=6);for(const project of details.projects){assert.equal(typeof project.summary,'string');assert.ok(!project.textFile)}
 assert.match(graphics.description,/Event posters/);assert.ok(portfolio.books.length>=16);
});
test('editing readable text updates output, including quotes and multiple paragraphs',()=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'portfolio-writing-'));
 try{
  fs.cpSync('content',path.join(root,'content'),{recursive:true});
  fs.writeFileSync(path.join(root,'content/writing/about.md'),'A "quoted" bio.\n\n## A new heading\n\nAnother paragraph.\n');
  const filename=path.join(root,'content/writing/project-citrus.md');
  fs.writeFileSync(filename,fs.readFileSync(filename,'utf8').replace(/## Summary\n\n[\s\S]*?\n\n## My role/,'## Summary\n\nA "fresh" description.\n\nSecond paragraph.\n\n## My role'));
  const result=loadWrittenContent(root);assert.match(result.portfolio.about,/A "quoted" bio/);
  assert.equal(result.details.projects.find(p=>p.id==='citrus').summary,'A "fresh" description.\n\nSecond paragraph.');
 }finally{fs.rmSync(root,{recursive:true,force:true})}
});
test('missing, duplicated, or misspelled sections stop a broken text edit from publishing',()=>{
 assert.throws(()=>sections('## Summary\nHello',['Summary','Results'],'project.md'),/Missing ## Results/);
 assert.throws(()=>sections('## Summary\nHello\n## Summary\nAgain',['Summary'],'project.md'),/repeated heading/);
 assert.throws(()=>sections('## Summry\nHello',['Summary'],'project.md'),/Unknown/);
 assert.throws(()=>readWriting(path.resolve('.'),'../app.js'),/Invalid writing file/);
});
test('Softball renders its full editable coaching history with safe headings, lists, and resources',async()=>{
 const vm=require('node:vm'),{portfolio,details,graphics}=loadWrittenContent(path.resolve('.'));
 const app={innerHTML:''};portfolio.categories.find(c=>c.id==='softball').body+='\n\n<script>unsafe()</script>\n\n[Unsafe](javascript:alert(1))';
 await vm.runInNewContext(fs.readFileSync('app.js','utf8'),{document:{querySelector:()=>app},location:{pathname:'/softball'},fetch:async url=>({ok:true,json:async()=>url.includes('project-details')?details:url.includes('graphic-design')?graphics:url.includes('art-media')?[]:portfolio}),console,URL});
 for(const section of ['University of Saskatchewan Women’s Softball','Coach Education','Skill Instruction','High-Performance Program','SMSL Learn to Play Softball','Coaching qualifications','Playing experience','Coaching resources'])assert.ok(app.innerHTML.includes(section),section);
 assert.match(app.innerHTML,/<h3>University of Saskatchewan/);assert.match(app.innerHTML,/<ul><li>/);assert.match(app.innerHTML,/Standards of Elite Infield Players/);assert.match(app.innerHTML,/href="https:\/\/www.sasasoftball.ca\/content\/u-of-s-history"/);
 assert.ok(!app.innerHTML.includes('<script>'));assert.ok(!app.innerHTML.includes('href="javascript:'));assert.ok(!app.innerHTML.includes('## Link 1'));
 const resourceLink=app.innerHTML.indexOf('href="/assets/coaching/standards-of-elite-infield-players.pdf"');
 assert.ok(resourceLink>=0&&resourceLink<app.innerHTML.indexOf('<h2>Coaching experience</h2>'));
 assert.equal((app.innerHTML.match(/href="\/assets\/coaching\/standards-of-elite-infield-players.pdf"/g)||[]).length,1);
 assert.ok(!app.innerHTML.includes('images.unsplash.com'));
});
test('the homepage keeps a single divider above the footer',()=>{
 const css=fs.readFileSync('style.css','utf8');
 const rules=[...css.matchAll(/\.about-teaser\{([^}]+)\}/g)].map(m=>m[1]);
 assert.ok(rules.some(rule=>/(?:^|;)border-bottom:0(?:;|$)/.test(rule)));
 assert.ok(!rules.some(rule=>/border-bottom:1px/.test(rule)));
});
