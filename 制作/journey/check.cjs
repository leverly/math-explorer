const fs=require('node:fs')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
const start=require('../snail/browser.cjs')
process.chdir(__dirname)
fs.mkdirSync('checks',{recursive:true})

async function lesson(browser,id,title,online){
  const meet=id==='meeting'
  const errors=[]
  const p=await browser.newPage({viewport:{width:1440,height:900},hasTouch:true})
  p.setDefaultTimeout(4500)
  p.on('pageerror',error=>errors.push(error.message))
  p.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
  const base=id+(online?'/dist/index.html':'/offline/'+title+'.html')
  await p.goto(pathToFileURL(path.resolve(base)).href)
  const click=act=>p.click('[data-act="'+act+'"]')
  const val=(act,v)=>p.click('[data-act="'+act+'"][data-v="'+v+'"]')
  const enter=async value=>{await p.fill('#number',String(value));await p.press('#number','Enter')}
  const phase=key=>p.waitForSelector('body[data-phase="'+key+'"]')
  const snap=name=>p.screenshot({path:'checks/'+id+'-'+name+'.jpg',quality:94})
  const checkText=async (selector,expected)=>assert((await p.textContent(selector)).includes(expected),selector+' '+expected)
  const nav=n=>val('nav',n)
  const layout=async name=>{
    const issue=await p.evaluate(()=>{
      const rect=el=>el.getBoundingClientRect()
      const result=[]
      for(const item of document.querySelectorAll('header button,h1,#hint,#deck button,#deck input,.dialogue button,.panel,.home-link')){
        const box=rect(item)
        if(box.width && (box.left<-.5||box.right>innerWidth+.5||box.bottom>innerHeight+.5))result.push(item.innerText||item.id)
      }
      const rider=rect(document.querySelector('#second'))
      const readout=rect(document.querySelector('#readout'))
      if(rider.top < readout.bottom && readout.height>0)result.push('readout')
      return result
    })
    if(issue.length)errors.push(name+': '+issue.join(','))
  }
  await p.waitForSelector('#first')
  if(online){
    await click('voice')
    await p.waitForSelector('.listen.playing')
    await nav(6)
    await p.close()
    assert.deepEqual(errors,[])
    return
  }
  await snap('intro')
  await val('radio','radioRed')
  await p.waitForSelector('.listen.playing')
  await click('sound')
  for(const key of ['music','fx'])await val('toggle',key)
  await click('sound')
  await click('demo')
  await click('play')
  await click('play')
  await p.waitForSelector('body[data-phase="crisis"]',{timeout:13500})
  await click('sound')
  await val('toggle','voice')
  await click('sound')
  await checkText('#gauge',meet?'400':'180')
  await snap('crisis')
  await click('next')
  await enter('0')
  await p.waitForSelector('#hint.try')
  await enter(meet?9:1)
  await val('forecast',meet?'正中间':'红队先到')
  await click('judge')
  await p.waitForSelector('#hint.try')
  await click('step')
  await checkText('#gauge',meet?'1500':'180')
  await click('lab')
  if(!meet){
    const slider=p.locator('[data-key="blue"]')
    await slider.fill('240')
    await click('step')
    await checkText('#hint','一样快')
    await slider.fill('260')
    await click('step')
    await checkText('#hint','后面更慢')
  }
  await click('lab')
  await checkText('#gauge',meet?'1500':'180')
  await click('back')
  const slider=await p.locator('#timeline').boundingBox()
  await p.mouse.move(slider.x+7,slider.y+slider.height/2)
  await p.mouse.down()
  await p.mouse.move(slider.x+slider.width-1,slider.y+slider.height/2,{steps:15})
  await p.mouse.up()
  await snap('stop')
  await click('judge')
  if(!meet){
    await phase('referee')
    await val('verdict','红队赢')
    await p.waitForSelector('#hint.try')
    await val('verdict','平局')
  }else{
    await click('waiting')
    await checkText('#gauge','400')
    await click('return')
  }
  await phase('success')
  await checkText('#hint',meet?'9 分钟':'1 分钟')
  await snap('success')
  await click('next')
  await click('next')
  await phase('rule')
  await val('answer',meet?'200 米':'180 米')
  await p.waitForSelector('#hint.try')
  await val('answer',meet?'300 米':'60 米')
  await phase('why')
  await click('next')
  await snap('formula')
  await val('answer',meet?'−':'＋')
  await p.waitForSelector('#hint.try')
  await val('answer',meet?'＋':'−')
  await enter(2)
  await p.waitForSelector('#hint.try')
  await enter(meet?6:4)
  await phase('proof')
  await click('verify')
  await click('skip')
  await click('next')
  if(!meet){
    await val('answer','能追上')
    await p.waitForSelector('#hint.try')
    await val('answer','追不上')
    await click('skip')
    await phase('same')
    await click('next')
  }
  await phase('transfer')
  await snap('transfer')
  await enter(7)
  await p.waitForSelector('#hint.try')
  await enter(meet?5:3)
  await enter(10)
  await p.waitForSelector('#hint.try')
  await enter(meet?900:60)
  await click('skip')
  await phase('finish')
  await snap('finish')
  await click('film')
  await p.waitForFunction(()=>document.querySelector('video').currentTime>.05)
  await click('close')
  await click('restart')
  for(const [width,height] of [[320,568],[390,844],[768,1024],[844,390],[1024,768],[1280,720],[1440,900]]){
    await p.setViewportSize({width,height})
    for(const step of [1,2,3,4,5,6,0]){
      if(step)await nav(step)
      else await click('lab')
      await layout(width+'-'+step)
      if([390,844].includes(width)&&[1,3,5].includes(step))await snap(width+'-'+step)
      if(step===3){
        const slider=await p.locator('#timeline').boundingBox()
        await p.touchscreen.tap(slider.x+slider.width-8,slider.y+slider.height/2)
        await checkText('#gauge',meet?'相遇':'追上')
      }
    }
  }
  console.log(id,'offline, voice, animation, 6 chapters, lab, film, touch')
  assert.deepEqual(errors,[])
  await p.close()
}
async function main(){
  const {gain,duration,end,position}=await import('./model.mjs')
  for(const toward of [true,false]){
    for(let red=20;red<=320;red+=20)for(let blue=0;blue<=320;blue+=20)for(let gap=60;gap<=2400;gap+=60){
      const c={red,blue,gap,toward}
      const last=position(c,end(c))
      assert.equal(last.together,gain(c)>0)
      assert.ok(Math.abs(last.y-(gap+(toward?-1:1)*blue*last.t))<1e-7)
      if(last.together)assert.equal(last.t,duration(c))
    }
  }
  const b=await start()
  try{
    for(const [id,title] of [['meeting','相遇问题'],['pursuit','追击问题']]){
      await lesson(b,id,title,true)
      await lesson(b,id,title,false)
    }
  }finally{await b.close()}
}
main()
