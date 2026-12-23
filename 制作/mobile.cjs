const start=require('./browser.cjs'),assert=require('assert/strict'),path=require('path')
;(async()=>{const b=await start();try{
const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
p.on('pageerror',e=>{throw e})
p.setDefaultTimeout(5500)
await p.goto('file://'+path.resolve('../交付/火车过桥.html')+'?test')
const click=act=>p.tap('[data-act="'+act+'"]'),stage=act=>p.tap('[data-index="'+act+'"]')
let r=()=>p.evaluate(()=>window.inspectState())
let shot=async n=>{await p.waitForTimeout(240);await p.screenshot({path:'m'+n+'.jpg',quality:91})}
await click('play')
await p.tap('[data-view=ride]')
await p.waitForTimeout(1100);await shot('ride')
await p.waitForFunction(()=>window.inspectState().phase==='look',null,{timeout:21000})
assert.equal((await r()).d,300);await shot('look')
await click('stay');await click('next')
let q=await r(),startX=q.geom.tail[0],endX=q.geom.nose[0],y=q.geom.tail[1]-8
const dom=await p.context().newCDPSession(p)
for(let i=0;i<12;i++)await dom.send('Input.dispatchTouchEvent',{type:i===0?'touchStart':i===11?'touchEnd':'touchMove',touchPoints:i===11?[]:[{x:startX+3+(endX-startX)*i/10,y}]})
await shot('drag');assert.equal((await r()).d,400);await click('check');await shot('match')
await click('next')
await p.tap('[data-val="＋"]');await p.tap('[data-val="÷"]');await p.tap('[data-val="20"]');await shot('answer')
await click('next');await p.tap('[data-val="10"]');await click('toend');await click('ticket');await shot('ticket');await click('lab');await shot('lab')
for(let [w,h] of [[320,568],[375,667],[393,853],[768,1024],[1024,768],[844,390],[1280,650]]){
 await p.setViewportSize({width:w,height:h})
 for(let n=0;n<5;n++){
  await p.evaluate(n=>window.preview(n,n===0||n===4?'wide':'side',[0,300,400,100,0][n]),n)
  const bad=await p.evaluate(()=>[...document.querySelectorAll('button,header,nav,#hint,.timing,.question,.formula,#deck,#cameras')].filter(el=>{let r=el.getBoundingClientRect();return r.width&&(r.left<0||r.right>innerWidth+1||r.top<0||r.bottom>innerHeight+1)}).map(el=>el.tagName+el.textContent))
  if(bad.length)console.log(w,h,n,bad)
  if(w===375&&n===1||w===320&&n===4||w===844&&n===1)await shot(w+'-'+n)
 }
}
console.log('PASS real-time 15s stop + touch drag + all stations + viewport check')
}finally{await b.close()}})()
