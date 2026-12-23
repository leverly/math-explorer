const start=require('./browser.cjs'),fs=require('node:fs'),assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url'),path=require('node:path')
const url=process.env.LESSON_URL||pathToFileURL(path.resolve('offline/牛吃草问题.html')).href
const warnings=[],errors=[]
fs.mkdirSync('checks',{recursive:true})
async function run(browser,width,height,flat=false,save=true){
 const touch=width<1100
 const p=await browser.newPage({viewport:{width,height},hasTouch:touch,isMobile:touch,reducedMotion:width===1440?'no-preference':'reduce'})
 p.setDefaultTimeout(5500)
 p.on('pageerror',e=>{errors.push(e.message);console.log('ERROR',e.message)})
 if(url.startsWith('file:'))p.on('request',req=>{if(/^https?:/.test(req.url()))errors.push(req.url())})
 await p.goto(url+(flat?'?flat':''));await p.waitForSelector('.cast')
 assert.equal(await p.locator('body.flat').count(),+flat)
 const sel=(act,val)=>act==='lab'?'#lab':'[data-act="'+act+'"]'+(val!=null?'[data-val="'+val+'"]':'')
 const click=(...a)=>p.locator(sel(...a))[touch?'tap':'click']()
 const phase=()=>p.getAttribute('body','data-phase')
 const next=()=>click('next')
 const setRange=async (id,n)=>p.locator('#'+id).evaluate((e,n)=>{e.value=n;e.dispatchEvent(new Event('input',{bubbles:true}))},n)
 const snapshot=async (id='')=>{
  let state=await phase(),name=width+'-'+state+id
  if(save){await p.waitForTimeout(90);await p.screenshot({path:'checks/'+name+'.jpg',type:'jpeg',quality:93})}
  const issues=await p.evaluate(()=>{
   let out=[]
   const rect=e=>e.getBoundingClientRect()
   const area=rect(document.querySelector('#field'))
   for(let e of document.querySelectorAll('header button, #facts, #field>* , #field button, #deck button, #deck input, #deck label, #field .pill, #field .toy, .paper, #hint')){
    const {left,right,top,bottom,width,height}=rect(e)
    if(!width||!height)continue
    let label=e.dataset.act||e.className||e.id
    if(left<-1||right>innerWidth+1||bottom>innerHeight+1)out.push([label,'clip',left,right,bottom])
    if(e.closest('#field')&&(bottom>area.bottom+1||top<area.top-1))out.push([label,'stage',top-area.top,bottom-area.bottom])
    if(e.matches('button,.paper,.pill')&&e.scrollWidth-e.clientWidth>3)out.push([label,'inside',e.scrollWidth-e.clientWidth])
   }
   return out
  })
  if(issues.length){warnings.push(name);console.log(name,JSON.stringify(issues.slice(0,6)))}
 }
 await snapshot()
 await click('model',0)
 if(width===1440)await p.waitForSelector('.listen.playing')
 await click('model',1);await click('model',2)
 await click('sound');for(const key of ['music','fx','voice'])await click('toggle',key)
 await click('sound')
 await next();await click('guess',7);await snapshot()
 await next();await snapshot()
 await click('day');await click('day');assert.match(await p.textContent('.readings'),/16/)
 await click('lab');await snapshot()
 await setRange('growth',5);await click('day');assert.match(await p.textContent('.readings'),/24/)
 await setRange('growth',6);await click('day');assert.match(await p.textContent('.readings'),/25/)
 await setRange('cows',10);await setRange('growth',1);await setRange('time',3)
 assert.match(await p.textContent('.readings'),/2 又 2\/3/);await snapshot('frac')
 await click('lab');assert.equal(await p.inputValue('#time'),'2')
 if(width===390||width===1440){
  const t=p.locator('#time'),pos=await t.boundingBox()
  if(touch)await p.touchscreen.tap(pos.x+pos.width-4,pos.y+pos.height/2)
  else{await p.mouse.move(pos.x+pos.width/2,pos.y+pos.height/2);await p.mouse.down();await p.mouse.move(pos.x+pos.width-3,pos.y+pos.height/2,{steps:8});await p.mouse.up()}
  assert.equal(await p.inputValue('#time'),'4')
  await t.press('ArrowLeft');assert.equal(await p.inputValue('#time'),'3')
 }
 await setRange('time',4);await snapshot('first')
 await next();await setRange('time',6);assert.match(await p.textContent('#deck'),/36/)
 await next();await snapshot();await next();await snapshot()
 await click('answer',0);await p.waitForSelector('#hint.try');await click('answer',2);await snapshot('retry');await click('answer',1);await snapshot()
 for(const i of [0,0,0,1])await click('put',i)
 await p.waitForSelector('#hint.try');await click('undo');await click('undo');await click('put',1);await click('put',1);await snapshot()
 await next();await snapshot()
 await click('answer',1);await click('assign',1);await click('assign',3);await snapshot()
 await next();await snapshot();await click('answer',2);await snapshot()
 await click('answer',1);await setRange('time',5);await snapshot()
 await setRange('time',8);assert.match(await p.textContent('#deck'),/7 天，实测 8 天/)
 assert.match(await p.textContent('h1'),/第 8 天傍晚，转场啦/)
 await next();await snapshot();await click('words');await snapshot('words');assert.match(await p.textContent('.math'),/天数之差/);await click('words');await next();await snapshot()
 const fill=(id,x)=>p.fill('#num'+id,''+x)
 await fill(0,6);await fill(1,12);await click('submit');await p.waitForSelector('#hint.try');await fill(0,3);await click('submit');await snapshot();await next()
 await snapshot();await fill(0,3);await click('submit');await p.waitForSelector('#hint.try');await fill(0,5);await click('submit');await snapshot()
 await next();await snapshot();assert.equal(await p.locator('nav .done').count(),6)
 if(width===1440){
  await click('film')
  await p.waitForFunction(()=>document.querySelector('video').currentTime>.06)
  assert.equal(Math.round(await p.locator('video').evaluate(v=>v.duration)),62)
  await click('close')
  await click('review');assert.equal(await phase(),'compare')
  await click('jump',2);await click('auto');await p.waitForFunction(()=>+document.querySelector('#time').value>0)
  await click('auto');const a=await p.inputValue('#time');await p.waitForTimeout(1100);assert.equal(await p.inputValue('#time'),a)
  await click('jump',1);await p.fill('#num0','９');await p.press('#num0','Enter');assert.equal(await phase(),'run')
 }
 console.log('Passed',width,height,flat?'SVG':'3D')
 await p.close()
}
;(async()=>{
 const browser=await start()
 try{
 for(const size of [[1440,900],[390,844],[844,390,true],[1024,768,false,false],[320,640,true,false],[768,1024,true,false],[1366,768,true,false],[667,375,true,false],[961,600,true,false],[1101,688,true,false],[1201,768,true,false],[1281,720,true,false]]){
  if(process.argv.length<3||process.argv.includes(String(size[0])))await run(browser,...size)
 }
 assert.deepStrictEqual(errors,[])
 assert.deepStrictEqual(warnings,[])
 }finally{await browser.close()}
})()
