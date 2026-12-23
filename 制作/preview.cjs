const start=require('./browser.cjs');
const path=require('path');
(async()=>{const b=await start();try{
let p=await b.newPage({viewport:{width:1440,height:900}});p.on('pageerror',e=>console.log('ERROR',e));p.on('console',m=>{if(m.type()!=='warning')console.log(m.text().slice(0,320))})
await p.goto('file://'+path.resolve('../交付/火车过桥.html')+'?test');
for(let row of process.argv.slice(2)){
let [id,w,h,stage,view,d]=row.split(',')
if(w)await p.setViewportSize({width:+w,height:+h})
if(stage)await p.evaluate(args=>window.preview(...args),[+stage,view,+d])
await p.waitForTimeout(520)
await p.screenshot({path:id+'.jpg',quality:90})
}
}finally{await b.close()}})()
