// Static output only. No request rewriting or server-side dependency resolution.
import {readFile,writeFile,mkdir,readdir,lstat} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {join,dirname,relative,sep} from 'node:path'
const base=fileURLToPath(new URL('.',import.meta.url))
const output=join(base,'dist')
const files=new Map()
function add(path,source=path){files.set(path,source)}
for(const name of ['index.html','reader.html','style.css','reader.css'])add(name)
for(const name of ['app','catch','controls','dive','entry','harbor','journey','ocean','reader','skiff','stage','stroke','studies','timeline','waves'])add('src/'+name+'.js')
for(const name of ['cormorantgaramond-italic500.woff2','cormorantgaramond-normal500.woff2','geist-normal400.woff2','geist-normal500.woff2','cormorantgaramond-OFL.txt','geist-OFL.txt'])add('fonts/'+name)
for(const key of ['0','25','50','75','above','dawn','dive','gear','harbor','hold','home','horizon','leave','loss','moon','secured'])
  for(const size of ['wide','phone'])add('stills/'+size+'-'+key+'.webp')
for(const name of ['50','dawn','dive','harbor','home','horizon'])add('stills/reader-'+name+'.webp')
for(const name of ['three.core.min.js','three.module.min.js'])add('vendor/'+name,'node_modules/three/build/'+name)
add('vendor/three-LICENSE.txt','node_modules/three/LICENSE')

// Refuse an unfamiliar output tree instead of deleting files or following links.
await mkdir(output,{recursive:true})
if((await lstat(output)).isSymbolicLink())throw Error('dist must be a real directory')
async function inspect(dir){
  for(const item of await readdir(dir,{withFileTypes:true})){
    const full=join(dir,item.name),path=relative(output,full).split(sep).join('/')
    if(item.isDirectory()&&['src','vendor','fonts','stills'].includes(path))await inspect(full)
    else if(!item.isFile()||!files.has(path))throw Error('Unexpected output entry: '+path)
  }
}
await inspect(output)
function replace(text,pattern,value){
  const changed=text.replace(pattern,value)
  if(changed===text)throw Error('Review build rule '+pattern)
  return changed
}
for(const [path,source] of files){
  let data=await readFile(join(base,source))
  // Windows working trees and Linux builds should serve identical bytes.
  if(/\.(html|css|js|txt)$/.test(path))data=data.toString().replace(/\r\n/g,'\n')
  if(path==='index.html'){
    data=replace(data.toString(),'./node_modules/three/build/','./vendor/')
    data=replace(data,/<div class="studies">.*?<\/div>/,'')
  }
  if(path==='src/app.js'){
    data=replace(data.toString(),/const debug=.*?\r?\n/, 'const fixed=false\n')
    data=replace(data,/const id=Object.hasOwn.*?\r?\n/,"const id='sea'\n")
    data=replace(data,"const story=!params.has('study')",'const story=true')
    data=replace(data,/ *if\(debug\)\{samples.*?\r?\n/,'')
    data=replace(data,'const samples=[],durations=[]','const durations=[]')
    data=replace(data,/if\(debug\)window\.seaReview=[\s\S]*$/,'')
  }
  if(/\.(html|css|js)$/.test(path)&&/node_modules\/|window\.seaReview|[A-Za-z]:[\\/]Users[\\/]|127\.0\.0\.1:8744/i.test(data.toString()))
    throw Error('Development reference in '+path)
  const target=join(output,path)
  await mkdir(dirname(target),{recursive:true})
  await writeFile(target,data)
}
console.log('Built '+files.size+' files in open-sea/dist')
