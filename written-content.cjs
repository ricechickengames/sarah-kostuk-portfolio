const fs=require('node:fs'),path=require('node:path');

function readWriting(root,relative){
 if(typeof relative!=='string'||!/^writing\/[a-z0-9-]+\.md$/.test(relative))throw Error('Invalid writing file: '+relative);
 return fs.readFileSync(path.join(root,'content',relative),'utf8').replace(/^\uFEFF/,'').replace(/\r\n/g,'\n').trim();
}
function sections(text,allowed,file){
 const result={};let heading=null,lines=[];
 const save=()=>{if(heading!==null)result[heading]=lines.join('\n').trim()};
 for(const line of text.split('\n')){
  const match=/^## (.+?)\s*$/.exec(line);
  if(match){save();heading=match[1];if(!allowed.includes(heading)||Object.hasOwn(result,heading))throw Error('Unknown or repeated heading "'+heading+'" in '+file);lines=[]}
  else if(heading!==null)lines.push(line);
  else if(line.trim()&&!/^# /.test(line))throw Error('Place writing below a ## heading in '+file);
 }
 save();for(const label of allowed)if(!Object.hasOwn(result,label))throw Error('Missing ## '+label+' in '+file);
 return result;
}
function loadWrittenContent(root){
 const readJson=name=>JSON.parse(fs.readFileSync(path.join(root,'content',name),'utf8'));
 const portfolio=readJson('portfolio.json'),details=readJson('project-details.json'),graphics=readJson('graphic-design.json');
 if(portfolio.aboutFile){portfolio.about=readWriting(root,portfolio.aboutFile);delete portfolio.aboutFile;}
 const applyCollection=category=>{
  if(!category.textFile)return;
  const labels=['Description','A little more'];
  (category.projectEntries||[]).forEach((entry,i)=>{if(entry.descriptionFile)labels.push('Link '+(i+1)+' description')});
  (category.files||[]).forEach((entry,i)=>{if(entry.descriptionFile)labels.push('File '+(i+1)+' description')});
  const copy=sections(readWriting(root,category.textFile),labels,category.textFile);
  category.description=copy.Description;category.body=copy['A little more'];
  for(const [list,label]of [[category.projectEntries||[],'Link'],[category.files||[],'File']])list.forEach((entry,i)=>{if(entry.descriptionFile){entry.description=copy[label+' '+(i+1)+' description'];delete entry.descriptionFile}});
  delete category.textFile;
 };
 portfolio.categories.forEach(applyCollection);applyCollection(graphics);
 const projectFields={Summary:'summary','My role':'role',Process:'process',Results:'outcome'};
 for(const project of details.projects){if(!project.textFile)continue;const copy=sections(readWriting(root,project.textFile),Object.keys(projectFields),project.textFile);for(const [label,key]of Object.entries(projectFields))project[key]=copy[label];delete project.textFile;}
 const existingFile=(reference,fallback)=>reference||(fs.existsSync(path.join(root,'content',fallback))?fallback:null);
 const homeFile=existingFile(details.introduction.textFile,'writing/home.md');
 if(homeFile){const intro=details.introduction,copy=sections(readWriting(root,homeFile),['Headline','Introduction','About preview heading','About preview'],homeFile);intro.headline=copy.Headline;intro.summary=copy.Introduction;portfolio.pageCopy={...portfolio.pageCopy,homeTeaserHeading:copy['About preview heading'],homeTeaser:copy['About preview']};delete intro.textFile;}
 const contactFile=existingFile(portfolio.contactFile,'writing/contact.md');
 if(contactFile){const copy=sections(readWriting(root,contactFile),['Introduction','Message heading','Additional text'],contactFile);portfolio.pageCopy={...portfolio.pageCopy,contactIntro:copy.Introduction,contactHeading:copy['Message heading']};portfolio.contact=copy['Additional text'];delete portfolio.contactFile;}
 const libraryFile=existingFile(portfolio.libraryFile,'writing/library.md');
 if(libraryFile){portfolio.pageCopy={...portfolio.pageCopy,libraryIntro:readWriting(root,libraryFile)};delete portfolio.libraryFile;}
 return {portfolio,details,graphics};
}
function compileWrittenContent(root,output){const result=loadWrittenContent(root);for(const [key,name]of [['portfolio','portfolio.json'],['details','project-details.json'],['graphics','graphic-design.json']])fs.writeFileSync(path.join(output,'content',name),JSON.stringify(result[key],null,2)+'\n');return result;}
module.exports={sections,readWriting,loadWrittenContent,compileWrittenContent};
