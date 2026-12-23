const fs = require('node:fs')
const path = require('node:path')
const esbuild = require('../farm/node_modules/esbuild')
process.chdir(__dirname)
const read = file => fs.readFileSync(file,'utf8')
const write = (file,content) => {
  fs.mkdirSync(path.dirname(file),{recursive:true})
  fs.writeFileSync(file,content)
}

// Reuse the train logo, guide, audio controls and classroom layout from the series.
const shell = read('../snail/page.html')
  .replace('二年级 · ','')
  .replace(/<div id="field">[\s\S]*?<section id="dock">/, `
    <div id="field">
      <svg id="stage" role="img" xmlns="http://www.w3.org/2000/svg"></svg>
      <div id="readout"></div>
    </div>
    <section id="dock">`)
  .replace('/*CSS*/',()=>read('../snail/styles.css')+'\n'+read('styles.css'))

function build(lesson,config,preview) {
  const files = Object.keys(JSON.parse(read(lesson+'/voice.json')))
    .filter(key=>!key.startsWith('film')).map(key=>['voice/'+key+'.mp3',key])
  files.push(['theme.mp3','music'],['bay.webp','bay'],['hills.webp','hills'],['recap.mp4','film'])
  const js = esbuild.buildSync({
    absWorkingDir:__dirname, entryPoints:['app.js'], bundle:true, write:false, minify:true, target:'es2020',
    define:{COURSE:JSON.stringify(lesson)}
  }).outputFiles[0].text
  const template=shell.replaceAll('蜗牛爬井',config.name)
  const online={},embedded={}
  for(const [file,key] of files){
    const source = key==='music' ? '../snail/theme.mp3' :
      file.endsWith('.webp') ? file : lesson+'/'+file
    if(preview && !fs.existsSync(source))continue
    const data=fs.readFileSync(source)
    if(data.length<4000)throw new Error('Incomplete asset '+source)
    write(lesson+'/dist/'+file,data)
    online[key]='./'+file
    const type=file.endsWith('.mp4')?'video/mp4':file.endsWith('.webp')?'image/webp':'audio/mpeg'
    embedded[key]='data:'+type+';base64,'+data.toString('base64')
  }
  const bundle=assets=>'const clips='+JSON.stringify(assets)+';\n'+js
  write(lesson+'/dist/lesson.js',bundle(online))
  write(lesson+'/dist/index.html',template.replace('<script>/*CODE*/</script>','<script src="./lesson.js"></script>'))
  if(!preview)write(lesson+'/offline/'+config.name+'.html',template.replace('/*CODE*/',()=>bundle(embedded).replace(/<\/script/gi,'<\\/script')))
}

import('./model.mjs').then(models=>{
  for (const lesson of ['meeting','pursuit']) build(lesson,models[lesson],process.argv.includes('--preview'))
})
