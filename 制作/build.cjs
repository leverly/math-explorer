const fs=require('node:fs'), {execFileSync}=require('node:child_process')
let exe=fs.existsSync('node_modules/.bin/esbuild')?'node_modules/.bin/esbuild':'six/node_modules/.bin/esbuild'
let js=execFileSync(exe,['app.js','--bundle','--minify','--legal-comments=inline','--target=es2020'],{maxBuffer:12e6}).toString()
let text=JSON.parse(fs.readFileSync('voice.json')),aud={}
for(let k in text)if(!k.startsWith('film')&&fs.existsSync('voice/'+k+'.mp3'))aud[k]=fs.readFileSync('voice/'+k+'.mp3').toString('base64')
aud.music=fs.readFileSync('theme.mp3').toString('base64')
let html=fs.readFileSync('page.html','utf8').replace('/*CSS*/',()=>fs.readFileSync('styles.css','utf8')).replace('/*CODE*/',()=>('/*'+fs.readFileSync('node_modules/three/LICENSE')+'*/\nconst spoken='+JSON.stringify(text)+', clips='+JSON.stringify(aud)+';\n'+js.replace(/<\/script/gi,'<\\/script')))
fs.writeFileSync('../交付/火车过桥.html',html)
