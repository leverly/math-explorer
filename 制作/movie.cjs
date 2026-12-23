const start=require('./browser.cjs'),fs=require('fs'),{execFileSync,spawn}=require('child_process'),path=require('path')
let exe=fs.existsSync('node_modules/.bin/esbuild')?'node_modules/.bin/esbuild':'six/node_modules/.bin/esbuild'
let js=execFileSync(exe,['movie.js','--bundle','--minify','--target=es2022'],{maxBuffer:5e6}).toString()
fs.writeFileSync('movie.html','<meta charset="utf-8"><style>*{margin:0}canvas{width:1280px;height:720px;display:block}</style><canvas id="render"></canvas><canvas id="output" width="1280" height="720"></canvas><script>'+js+'</script>')
;(async()=>{
const b=await start()
try{
const p=await b.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1.22});p.on('pageerror',e=>console.log('ERROR',e))
await p.goto('file://'+path.resolve('movie.html'))
let film=process.argv.includes('--film'),enc
if(film)enc=spawn('ffmpeg',['-nostdin','-loglevel','error','-y','-f','image2pipe','-framerate','24','-i','-','-an','-c:v','libx264','-preset','fast','-crf','16','-pix_fmt','yuv420p','movie.mp4'],{stdio:['pipe','inherit','inherit']})
for(let t of (film?Array.from({length:59*24},(_,i)=>i/24):[1,7,10,16,22,24,31,40,48,54])){
 let data=Buffer.from(await p.evaluate(t=>window.frame(t),t),'base64')
 if(!film)fs.writeFileSync('f'+t+'.jpg',data)
 else {if(!enc.stdin.write(data))await new Promise(cb=>enc.stdin.once('drain',cb));if(t%10===0)console.log(t)}
}
if(film){enc.stdin.end();await new Promise((ok,no)=>enc.on('exit',n=>n?no(n):ok()))}
}finally{await b.close()}
})()
