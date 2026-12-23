// Run after building all three lessons. Uses local media only.
const launch=require('./snail/browser.cjs')
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const lessons=[
 ['farm','鸡兔同笼',4,'改清单'],
 ['pasture','牛吃草问题',5,'转场'],
 ['snail','蜗牛爬井',4,'去接它']
]
async function check(browser,[folder,title,length,question],width,height,auto){
 const dir=path.join(__dirname,folder)
 const p=await browser.newPage({viewport:{width,height},reducedMotion:auto?'no-preference':'reduce'})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
 p.setDefaultTimeout(4000)
 const click=a=>p.locator('#deck [data-act="'+a+'"]').click()
 const shot=async id=>{
  const bad=await p.evaluate(()=>{
   const labels=[]
   for(const el of document.querySelectorAll('header,h1,#hint,#facts,.slip,#deck button,.toy,.logbook,.print,#board,#traveler,.guest')){
    const r=el.getBoundingClientRect()
    if(r.width&&(r.left<-.8||r.right>innerWidth+.8||r.bottom>innerHeight+.8||r.top<-.8||r.height<1))labels.push([el.className, r.x,r.y,r.width,r.height])
   }
   return labels
  })
  if(bad.length)errors.push([id,bad])
  if([390,1440,320,568].includes(width)){
   fs.mkdirSync(path.join(dir,'checks'),{recursive:true})
   await p.screenshot({path:path.join(dir,'checks','story-'+width+'-'+id+'.jpg'),quality:90})
  }
 }
 try{
  await p.goto(pathToFileURL(path.join(dir,auto?'offline/'+title+'.html':'dist/index.html')).href+(auto?'':'?flat'))
  await click('listen')
  await p.waitForSelector('.listen.playing')
  await click('listen')
  assert.match(await p.innerText('#deck'),/继续/)
  await click('listen')
  for(let i=1;i<=length;i++){
   await p.waitForFunction(n=>document.querySelector('.cueNum')?.textContent.startsWith(n+' /'),i,{timeout:12000})
   if(auto)await p.waitForTimeout(i===3?1900:480)
   await shot(i)
   if(folder==='farm'&&i===3){
    assert.equal(await p.locator('.print svg').count(),24)
    for(const type of ['hen','rabbit'])assert.equal(await p.locator('[data-toy="'+type+'"]').count(),4)
   }
   if(folder==='pasture'&&(i===2||i===3)){
    assert.equal(await p.locator('.herd .toy').count(),i===2?8:6)
    assert.equal(await p.locator('.logbook i').count(),i===2?32:36)
   }
   if(folder==='snail')assert.equal(await p.getAttribute('body','data-k'),String(Math.min(i-1,2)))
   if(!auto&&i<length)await click(folder==='snail'?(i<3?'move':'reply'):'cue')
  }
  if(auto){
   await p.waitForFunction(()=>document.querySelector('#deck [data-act=listen]').innerText.includes('重播'),null,{timeout:11000})
   await click('listen')
   assert.match(await p.innerText('.cueNum'),/^1 /)
  }
  await click('next')
  assert((await p.innerText('h1')).includes(question))
  assert.equal(await p.getAttribute('#hint','data-who'),'小狐狸')
  await shot('guess')
  if(folder==='snail'){
   await p.fill('#number','7');await click('submit')
   for(let i=1;i<=9;i++){
    await click('move')
    await p.waitForSelector('body[data-k="'+i+'"]')
    if(i===2)await p.click('[data-v="1 米"]')
   }
   await p.click('[data-v="不用滑了"]')
   assert.match(await p.innerText('#board'),/井口见面啦/)
   await shot('meeting')
  }else if(folder==='farm'){
   await click('more');await click('next')
   for(let i=0;i<5;i++)await p.click('[data-act=swap][data-val="'+i+'"]')
   assert.match(await p.innerText('h1'),/清单改好/)
  }
  assert.deepEqual(errors,[])
  console.log('Passed',title,width,auto?'autoplay and replay':'manual')
 }finally{await p.close()}
}
;(async()=>{
 const browser=await launch()
 try{
  for(const [w,h] of [[1440,900],[390,844],[320,568],[844,390],[568,320],[1024,768]]){
   if(process.argv.length>2&&!process.argv.includes(String(w)))continue
   await Promise.all(lessons.map(lesson=>check(browser,lesson,w,h,w===1440)))
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
