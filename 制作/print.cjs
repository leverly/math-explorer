const start=require('./browser.cjs'),path=require('path')
;(async()=>{let b=await start()
try{
let p=await b.newPage()
await p.emulateMedia({media:'print'})
await p.goto('file://'+path.resolve('handout.html'))
console.log(await p.evaluate(()=>[...document.querySelectorAll('section')].map(s=>s.lastElementChild.getBoundingClientRect().y-s.lastElementChild.previousElementSibling.getBoundingClientRect().bottom)))
await p.pdf({path:'../交付/火车过桥·课堂设计与实验单.pdf',preferCSSPageSize:true,printBackground:true})
}finally{await b.close()}})()
