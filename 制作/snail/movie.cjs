const start=require('./browser.cjs'),fs=require('fs'),{spawn}=require('child_process'),path=require('path')
const js=require('esbuild').buildSync({entryPoints:['movie.js'],write:false,bundle:true,minify:true}).outputFiles[0].text
fs.mkdirSync('checks',{recursive:true})
fs.writeFileSync('checks/render.html',`<!doctype html><meta charset="utf-8"><style>
body{height:100vh;margin:0;font:800 28px "PingFang SC",sans-serif;color:#15354c;background:linear-gradient(#78d7ff,#fffecc 50%);overflow:hidden}body.night{background:#466aa8}
h1,footer{position:relative;margin:0;text-align:center;z-index:5}h1{font-size:48px;padding-top:24px;text-shadow:0 2px #fff7}.night h1{color:white}
footer{background:#103445f5;color:white;position:absolute;bottom:0;left:0;right:0;padding:0 46px;line-height:82px;font-size:29px}
#field{position:absolute;top:94px;height:540px;width:100%}#stage{width:100%;height:100%;overflow:visible}
#board{position:absolute;top:54%;transform:translateY(-50%);background:#fffff3;border-radius:28px;box-shadow:0 6px #61372845;text-align:center;padding:22px 0}
b{display:block;line-height:2.2}b:last-child{background:#ffdd69}#handle{display:none}
</style>${fs.readFileSync('art.svg','utf8')}<h1></h1><div id="field"><svg id="stage"></svg><div id="handle"></div><div id="board"></div></div><footer></footer><script>const voice=${fs.readFileSync('voice.json','utf8')};${js}</script>`)
;(async()=>{
const b=await start()
try{
 const p=await b.newPage({viewport:{width:1280,height:720}})
 p.on('pageerror',e=>console.log('ERROR',e))
 await p.goto(require('url').pathToFileURL(path.resolve('checks/render.html')).href)
 const film=process.argv.includes('--film')
 let enc,prev
 if(film)enc=spawn('ffmpeg',['-nostdin','-loglevel','error','-y','-f','image2pipe','-framerate','24','-i','-','-an','-c:v','libx264','-preset','fast','-crf','18','-pix_fmt','yuv420p','checks/raw.mp4'],{stdio:['pipe','inherit','inherit']})
 for(let t of (film?Array.from({length:62*24},(_,i)=>i/24):[0,9,13,18,28,35,42,49,59])){
  const key=await p.evaluate(t=>{window.frame(t);const m=document.querySelector('#traveler').getAttribute('transform');return m+document.querySelector('h1').innerText},t)
  if(!prev||prev.key!==key)prev={key,data:await p.screenshot({type:'jpeg',quality:95})}
  if(!film)fs.writeFileSync('checks/f'+t+'.jpg',prev.data)
  else if(!enc.stdin.write(prev.data))await new Promise(cb=>enc.stdin.once('drain',cb))
 }
 if(film){enc.stdin.end();await new Promise((ok,no)=>enc.on('exit',n=>n?no(n):ok()))}
}finally{await b.close()}
})()
