// Re-render the covers from the lesson scenes without classroom controls.
const fs = require('node:fs')
const path = require('node:path')
const start = require('../制作/snail/browser.cjs')
const esbuild = require('../制作/farm/node_modules/esbuild')
const width = 1080, height = 540
const lessons = {
  'train-bridge': ['six', {d:190,time:3.1,custom:{center:-1.5,width:18.5,dist:23,yaw:.46,pitch:.155,rail:.607}}],
  'chicken-rabbit': ['farm', [
    {type:'barn',x:540,y:398,width:272,height:276},
    {type:'hen',x:229,y:456,width:323,height:335,angle:.36},
    {type:'rabbit',x:855,y:454,width:337,height:402,angle:-.38}
  ]],
  'cow-grass': ['pasture', [
    {type:'turf',x:534,y:479,width:310,height:170},
    {type:'cow',x:235,y:416,width:362,height:368,angle:.47},
    {type:'caramel',x:841,y:438,width:367,height:370,angle:-.56,bite:.39}
  ]],
  'snail-well':['snail']
}
async function main(){
  const browser=await start()
  try{
    for(const [slug,[source,params]] of Object.entries(lessons)){
      const dir=path.resolve(__dirname,'../制作',source)
      const read=file=>fs.readFileSync(path.join(dir,file),'utf8')
      const js=esbuild.buildSync({entryPoints:[path.join(dir,'scene.js')],bundle:true,format:'iife',globalName:'scene',write:false}).outputFiles[0].text
      const p=await browser.newPage({viewport:{width,height}})
      const art=source==='snail'?read('art.svg')+'<div id="field"><svg id="stage"></svg><div id="handle"></div><div id="board"></div></div>':(source==='six'?'':read('land.svg'))+'<canvas></canvas>'
      await p.setContent(`<!doctype html><meta charset="utf-8"><style>body{margin:0;background:linear-gradient(#71caff,#daeffa 55%,#fffac7);font-family:system-ui}body,canvas,#field,#stage{width:100vw;height:100vh}canvas{position:absolute;inset:0}</style>${art}`)
      await p.addScriptTag({content:js})
      await p.evaluate(({source,params})=>{
        if(source==='snail'){
          const field=document.querySelector('#field')
          scene.paint(field,{depth:7},[{h:6}],0)
          field.querySelector('svg').setAttribute('viewBox','-578 -25 748 374')
          document.querySelector('#traveler use').setAttribute('transform','translate(-29 -3) scale(.96)')
        }else{
          const renderer=scene.setup(document.querySelector('canvas'))
          if(source==='six')renderer.draw(params)
          else renderer.draw(innerWidth,innerHeight,params)
        }
      },{source,params})
      await p.screenshot({path:path.join(__dirname,'covers',slug+'.jpg'),quality:92})
      await p.close()
    }
    await require('../制作/journey/movie.cjs')(browser)
  }finally{await browser.close()}
}
main()
