const fs=require('fs'),start=require('./browser.cjs')
;(async()=>{const b=await start()
 try{
  fs.mkdirSync('output/pdf',{recursive:true})
  const p=await b.newPage()
  await p.emulateMedia({media:'print'})
  await p.goto(require('url').pathToFileURL(require('path').resolve('handout.html')).href)
  await p.evaluate(svg=>{
   document.body.insertAdjacentHTML('afterbegin',svg)
   document.querySelectorAll('use[href="art.svg#snail"]').forEach(el=>el.setAttribute('href','#snail'))
  },fs.readFileSync('art.svg','utf8'))
  const gaps=await p.evaluate(()=>[...document.querySelectorAll('footer')].map(f=>f.getBoundingClientRect().top-f.previousElementSibling.getBoundingClientRect().bottom))
  console.log('Footer clearances',gaps)
  await p.pdf({path:'output/pdf/蜗牛爬井·实验单与教师提问页.pdf',preferCSSPageSize:true,printBackground:true})
 }finally{await b.close()}
})()
