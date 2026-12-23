const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const {pathToFileURL}=require('node:url')
const start=require('../制作/snail/browser.cjs')
const dist=path.resolve(__dirname,'../dist')
const checks=path.resolve(__dirname,'../制作/snail/checks')
const url=process.argv[2]||pathToFileURL(path.join(dist,'index.html')).href
const widths=[320,390,560,680,681,740,820,1024,1280,1440]
async function check() {
 const browser=await start()
 try{
  fs.mkdirSync(checks,{recursive:true})
  const p=await browser.newPage()
  p.setDefaultTimeout(10000)
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.goto(url)
  await p.waitForFunction(()=>[...document.images].every(i=>i.naturalWidth>0))
  assert.equal(await p.locator('#courses article:visible').count(),6)
  assert(await p.locator('nav').isHidden())
  for(const width of widths){
   await p.setViewportSize({width,height:820})
   const problems=await p.evaluate(()=>{
    const rect=el=>el.getBoundingClientRect()
    const cards=[...document.querySelectorAll('article')]
    const issues=[]
    if(document.body.scrollWidth>innerWidth)issues.push('overflow')
    cards.forEach((el,i)=>{
     const r=rect(el),other=rect(cards[i^1])
     if(r.y!==other.y||r.x===other.x)issues.push('columns')
     const arrow=rect(el.querySelector('h2 svg')),extra=rect(el.querySelector('.extras a'))
     if(arrow.bottom>extra.y&&arrow.right>=extra.x)issues.push('controls overlap '+i)
     for(const a of el.querySelectorAll('a')){
      const b=rect(a)
      if(b.x<r.x||b.right>r.right||b.bottom>r.bottom)issues.push('clip '+i)
     }
    })
    return issues
   })
   if([320,390,681,1280].includes(width))await p.screenshot({path:path.join(checks,'catalog-'+width+'.jpg'),fullPage:true,quality:94})
   assert.deepEqual(problems,[],String(width)+'px '+problems)
  }
  if(!process.argv[2]){
   const html=fs.readFileSync(path.join(dist,'index.html'),'utf8')
   const articles=html.match(/<article[\s\S]*?<\/article>/g)
   await p.route('https://example.test/**',route=>{
    const u=new URL(route.request().url())
    if(u.pathname!=='/')return route.abort()
    const n=Number(u.searchParams.get('count'))
    const items=Array.from({length:n},(_,i)=>articles[i%articles.length].replace('<article ','<article data-number="'+(i+1)+'" ')).join('')
    return route.fulfill({contentType:'text/html; charset=utf-8',body:html.replace(/<article[\s\S]*<\/article>/,items)})
   })
   for(const n of [10,11,23]){
    await p.goto('https://example.test/?count='+n)
    const pages=Math.ceil(n/10)
    assert.equal(await p.locator('nav').isVisible(),pages>1)
    for(let i=0;i<pages;i++){
     const cards=p.locator('#courses article:visible')
     assert.equal(await cards.count(),Math.min(n-10*i,10))
     assert.equal(await cards.first().getAttribute('data-number'),String(i*10+1))
     assert.equal(await cards.evaluateAll(nodes=>new Set(nodes.map(el=>el.offsetTop)).size),Math.ceil(Math.min(n-10*i,10)/2))
     if(i+1<pages)await p.click('[rel=next]')
    }
    assert(await p.locator('[rel=next]').isHidden())
    if(pages>1){
     await p.reload()
     await p.click('[rel=prev]')
     assert.equal(await p.locator('article:visible').first().getAttribute('data-number'),String((pages-2)*10+1))
    }
    console.log(n,'cards',pages,'pages OK')
   }
   await p.goto('https://example.test/?count=23&page=999')
   assert.equal(await p.locator('article:visible').count(),3)
   await p.unroute('https://example.test/**')
   await p.goto(url)
  }
  for(const lesson of ['相遇问题','追击问题']){
    await p.click('[aria-label="开始探险，'+lesson+'"]')
    await p.waitForSelector('#first')
    assert.equal(await p.locator('.brand strong').innerText(),lesson)
    await p.goto(url)
  }
  assert.deepEqual(errors,[])
  await p.click('[aria-label="开始探险，蜗牛爬井"]')
  await p.waitForSelector('#traveler')
  console.log(widths.length,'widths OK',p.url())
 }finally{await browser.close()}
}
check()
