const start=require('./browser.cjs'),fs=require('node:fs'),assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url'),path=require('node:path')
const url=process.env.LESSON_URL||pathToFileURL(path.resolve('offline/蜗牛爬井.html')).href
const errors=[]
fs.mkdirSync('checks',{recursive:true})
async function run(b,width,height){
 const touch=width<=1024
 const p=await b.newPage({viewport:{width,height},hasTouch:touch,isMobile:touch,reducedMotion:width===1440?'no-preference':'reduce'})
 p.on('pageerror',e=>errors.push(e.message))
 p.on('request',r=>{if(url.startsWith('file:')&&/^https?:/.test(r.url()))errors.push(r.url())})
 p.setDefaultTimeout(4000)
 const click=(act,v)=>p.locator((act==='move'?'#deck ':'')+'[data-act="'+act+'"]'+(v!=null?'[data-v="'+v+'"]':''))[touch?'tap':'click']()
 const phase=name=>p.waitForSelector('body[data-phase="'+name+'"]')
 const move=async(k)=>{await click('move');await p.waitForSelector('body[data-k="'+k+'"]')}
 async function snap(id){
  const out=await p.evaluate(()=>{
   const bad=[]
   for(const el of document.querySelectorAll('button, input, #board, #deck, #hint, h1, #facts, #traveler, nav')){
    const r=el.getBoundingClientRect()
    if(!r.width||!r.height)continue
    if(r.left<-.9||r.right>innerWidth+1||r.bottom>innerHeight+1||r.top<-.9)bad.push([el.id||el.innerText,r.x,r.y,r.width,r.height])
   }
   return bad
  })
  if(out.length)errors.push([width,id,out])
  if(['intro','flower','record','higher','formula','end','lab'].includes(id))await p.screenshot({path:'checks/'+width+'-'+id+'.jpg',quality:94})
 }
 try{
 await p.goto(url);await snap('intro')
 await click('move');await p.waitForSelector('body[data-k="1"]')
 if(width===1440)await p.waitForSelector('.listen.playing')
 await move(2);await click('next');await snap('guess')
 await p.fill('#number','7');await click('submit')
 await click('sound');for(const key of ['music','voice','fx'])await click('toggle',key)
 await click('sound')
 const rect=await p.locator('#handle').boundingBox()
 const x=rect.x+rect.width/2,y=rect.y+rect.height/2
 if(touch){
  const client=await p.context().newCDPSession(p)
  const fire=(type,touchPoints)=>client.send('Input.dispatchTouchEvent',{type,touchPoints})
  await fire('touchStart',[{x,y}]);await fire('touchMove',[{x,y:y-rect.height*1.6}]);await fire('touchEnd',[])
 }else{
  await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x,y-rect.height*1.6,{steps:6});await p.mouse.up()
 }
 await p.waitForSelector('body[data-k="1"]')
 await move(2);await phase('net')
 await click('answer','2 米');await p.waitForSelector('.miss')
 await click('answer','1 米')
 await move(3);await click('undo')
 for(let k=3;k<=8;k++)await move(k)
 await snap('record')
 await click('lab');await snap('lab')
 await p.locator('#up').press('Home')
 await move(1);await move(2)
 assert.match(await p.innerText('h1'),/回到井底/)
 await click('reset')
 await p.locator('#depth').press('Home')
 await click('auto');await p.waitForSelector('body[data-k="1"]')
 assert.match(await p.innerText('h1'),/爬出来/)
 await click('lab');await move(9);await phase('stop')
 await click('answer','还要滑 2 米');await click('answer','不用滑了');await phase('proof')
 assert.match(await p.innerText('#deck'),/猜第 7 天/)
 await snap('proof')
 await click('next')
 // A resize redraw replaces the SVG. Look up and measure the live node together.
 const mark=()=>p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>{
  resolve(document.querySelector('#traveler').getScreenCTM().f)
 })))
 const y0=await mark()
 assert(y0>0&&y0<height)
 await click('raise');await snap('higher')
 const y1=await mark()
 if(Math.abs(y1-y0)>2)errors.push([width,'shift',y0,y1])
 await click('answer','不用滑了');await click('answer','要滑 2 米')
 await move(10);await move(11);await click('next')
 for(const v of ['1 米','4 米','5 天'])await click('answer',v)
 await snap('formula')
 await click('next');await click('answer','第 1 天');await click('next');await snap('flower')
 await p.fill('#number','5');await click('submit');assert.match(await p.innerText('#hint'),/再想想/)
 for(let k=1;k<=7;k++)await move(k)
 await p.fill('#number','4');await click('submit');await snap('end')
 await click('film');await p.waitForFunction(()=>document.querySelector('video').currentTime>0)
 await click('close');await click('restart')
 assert.equal(await p.locator('nav .done').count(),0)
 console.log(width,height,'OK')
 }catch(e){await p.screenshot({path:'checks/fail'+width+'.jpg'});console.log(width,e.message);errors.push([width,e.stack])}
 finally{await p.close()}
}
;(async()=>{
 const {trace}=await import('./model.js')
 for(let depth=1;depth<=12;depth++)for(let up=1;up<=5;up++)for(let down=0;down<=5;down++){
  const a=trace({depth,up,down}),end=a.at(-1)
  if(depth>up&&up<=down)assert(end.loop)
  else{assert(end.end);assert.equal(end.day,depth<=up?1:1+Math.ceil((depth-up)/(up-down)))}
  assert(a.every(m=>m.h>=0&&m.h<=depth))
 }
 const b=await start()
 try{
  await Promise.all([[1440,900],[1024,768],[390,844],[320,568],[844,390]].map(([w,h])=>run(b,w,h)))
 }finally{await b.close()}
 assert.deepEqual(errors,[])
})()
