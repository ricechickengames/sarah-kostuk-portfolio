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
