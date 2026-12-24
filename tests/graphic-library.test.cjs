const test=require('node:test'),assert=require('node:assert/strict'),path=require('node:path');
const {validateGraphics}=require('../graphic-library.cjs');
test('new Graphic Design images are independent from the Art collection',()=>{
 const graphics=require('../content/graphic-design.json'),art=graphics.items.filter(item=>item.src.startsWith('/assets/art-library/'));
 assert.equal(validateGraphics(graphics,art,path.resolve('.')).size,graphics.items.length);
 assert.equal(graphics.items.filter(item=>item.src.startsWith('/assets/graphic-design/')).length,3);
});
test('graphic design references reject duplicates, missing files, and traversal',()=>{
 for(const items of [[{src:'/assets/graphic-design/missing.png'}],[{src:'/assets/graphic-design/../secret.png'}],[{src:'https://example.com/design.png'}],[{src:'/assets/art-library/existing.png'},{src:'/assets/art-library/existing.png'}]])assert.throws(()=>validateGraphics({id:'graphic-design',items},[{src:'/assets/art-library/existing.png'}],path.resolve('.')));
});
