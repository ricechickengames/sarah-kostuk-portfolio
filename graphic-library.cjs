const fs=require('node:fs'),path=require('node:path');
function validateGraphics(graphics,artItems,root){
 if(graphics.id!=='graphic-design'||!Array.isArray(graphics.items))throw Error('Invalid graphic design collection');
 const sources=new Set(),existing=new Set((artItems||[]).map(item=>item.src));
 for(const item of graphics.items){
  const src=item.src;
  if(typeof src!=='string'||sources.has(src))throw Error('Invalid or duplicate graphic design image');
  sources.add(src);
  if(existing.has(src))continue;
  if(!/^\/assets\/graphic-design\/[a-z0-9][a-z0-9._-]*\.(png|jpe?g|webp|gif|avif)$/i.test(src)||!fs.existsSync(path.join(root,src.slice(1))))throw Error('Graphic design image does not exist: '+src);
 }
 return sources;
}
module.exports={validateGraphics};
