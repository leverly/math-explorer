const start=require('../snail/browser.cjs')
const fs=require('node:fs')
const path=require('node:path')
process.chdir(__dirname)

function handout(meet){
  const title=meet?'相遇问题':'追击问题'
  const topic=meet?'海湾救援':'山谷骑行赛'
  const id=meet?'meeting':'pursuit'
  const cover=fs.readFileSync('../../site/covers/'+id+'.jpg').toString('base64')
  const problem=meet?'送电艇和救护船相距 1800 米。红艇每分钟开 200 米，蓝船每分钟开 100 米。小海龟的保温箱只剩 7 分钟的电。蓝船该原地等，还是迎上去？':
    '最后一段直道上，蓝队领先 240 米，离终点还有 720 米。红队每分钟骑 240 米，蓝队每分钟骑 180 米。红队说一分钟就能追上，你同意吗？'
  const lab=meet?'两船同时相向开。请从出发那一刻开始计时。':'两队同向骑。请从红队落后 240 米时开始计时。'
  const question=meet?'两船相遇时离哪一头更近？在图上标出你猜的位置。':'谁会先碰到终点线？在图上标出你猜的追上位置。'
  const test=meet?'两队从相距 1500 米的绿道两端同时出发，相向骑行。红队每分钟骑 180 米，蓝队每分钟骑 120 米。几分钟后交旗？交接台离红队起点多少米？':
  '救援艇在无人艇后方 360 米处开始追赶。两艇同向，救援艇每分钟开 180 米，无人艇每分钟漂 60 米。几分钟追上？出口距救援艇起点 600 米，追上时离出口还有多远？'
  const table=meet?[0,1,2,4,6]:[0,1,2,3,4]
  const guide=meet?[
    ['真实情境','先模拟原地等。第 7 分钟停住，指给我看，红艇开了多远？还差多少？','200 × 7 = 1400（米），还差 400 米。重置的是出发前的模拟，时间从两船同时出发算起。'],
    ['大胆猜想','如果蓝船迎上去，能赶上吗？会在正中间相遇吗？','先收集不同判断。让孩子在图上点出猜想的位置，说明理由，再开始实验。'],
    ['亲手操作','第 1 分钟少了哪两段？两个船头的定位点重合时，还剩几分钟的电？','第 1、2、4、6 分钟的间隔依次为 1500、1200、600、0 米。第 6 分钟相遇，余电可用 1 分钟。'],
    ['发现规律','把时间都停在第 1 分钟。蓝船原地等和迎上来，间隔有什么不同？','原地等还差 1600 米，迎上来还差 1500 米。相向行驶时，两边走的路都缩短了间隔。'],
    ['抽象公式','能用两船实际走过的路来验算吗？','200 ＋ 100 = 300（米/分），1800 ÷ 300 = 6（分）。1200 ＋ 600 = 1800（米）。相遇点偏向蓝船起点。'],
    ['迁移挑战','能把交接台放在绿道正中间吗？为什么？','1500 ÷ (180 ＋ 120) = 5（分）。红队骑了 900 米，蓝队骑了 600 米。交接台要从中点向蓝队起点移 150 米。']
  ]:[
    ['真实情境','红队说一分钟就能追上。定格第 1 分钟，它碰到的是哪条线？','红队到的是蓝队的出发线。蓝队已经往前骑了 180 米。计时从红队落后 240 米时开始。'],
    ['大胆猜想','追上和获胜是一回事吗？刚好在终点追上，应该怎么判？','让学生分别预测追上时间和冲线顺序，保留不同意见，暂缓公布结果。'],
    ['亲手操作','用定位点看前轮。哪一分钟对齐？那一刻离终点还差几米？','第 1、2、3、4 分钟的间隔依次为 180、120、60、0 米。两只前轮同时压线，判平局。'],
    ['发现规律','如果蓝队停下，红队能追回多少？蓝队也骑时，少追回了多少？','先看静止，再看同向。把两段路的起点对齐，红队多骑的 60 米才是每分钟追回的距离。'],
    ['抽象公式','为什么用 240 米除以速度差？能用实际路程检验吗？','240 − 180 = 60（米/分），240 ÷ 60 = 4（分）。红队骑了 960 米，蓝队骑了 720 米，正好多骑 240 米。'],
    ['迁移挑战','如果两队一样快呢？再把追赶搬到水上，应该用哪个间隔？','同速时差距不变。无人艇领先 360 米，360 ÷ (180 − 60) = 3（分），600 − 180 × 3 = 60（米）。']
  ]
  const header=(name,n)=>`<header><b>数学探险号　 /　${title}</b><span>${n===1?'姓名 _________________　 日期 __________':'四至六年级　 /　建议 15–20 分钟'}</span></header>
    <h1>${topic} <small>·　${name}</small></h1>`
  const footer=n=>`<footer><span>数学探险号　 /　${title}</span><span>${n}　/　2</span></footer>`
  return `<!doctype html><meta charset="utf-8"><title>${title} · 实验单与教师提问页</title>
  <style>
  @page{size:A4;margin:0}
  *{box-sizing:border-box}
  body{--ink:#163650;--accent:${meet?'#105e99':'#006c5c'};--wash:${meet?'#eaf6ff':'#eaf7f0'};margin:0;color:var(--ink);font:16px/1.65 "PingFang SC","Microsoft YaHei",sans-serif}
  section{height:297mm;position:relative;padding:13mm 16mm;break-after:page}
  section:last-of-type{break-after:auto}
  header,footer{display:flex;justify-content:space-between;align-items:center;color:var(--accent);font-size:14px;border-bottom:2px solid var(--accent);padding:0 0 9px}
  h1{font-size:31px;margin:13px 0 14px;line-height:1.38}
  small{font-size:19px;margin-left:12px;color:var(--accent)}
  article{display:flex;align-items:center;background:var(--wash);border-radius:14px;overflow:hidden}
  img{width:225px}article p{padding:0 15px;font-size:15px}
  p{margin:4px 0}
  h2{font-size:19px;color:var(--accent);margin:12px 0 4px}
  .map{display:flex;justify-content:space-between;margin:21px 6px 0;border-top:3px solid var(--ink);font-size:14px;font-weight:bold}
  .map span{padding-top:5px;position:relative}
  .map span:before{position:absolute;content:"";width:3px;height:14px;background:var(--ink);top:-8px}
  .map span:last-child:before{right:0}
  .map span:nth-child(2):not(:last-child){margin-left:15%;margin-right:auto}
  table{border-collapse:collapse;width:100%;text-align:center;margin:9px 0;font-size:15px}
  th,td{border:1px solid #92adba;height:33px}
  th{background:var(--wash)}
  .lines{height:65px;border-bottom:1px solid #90aeba}
  .lines:before{display:block;content:'';height:32px;border-bottom:1px solid #90aeba}
  footer{position:absolute;bottom:11mm;left:16mm;right:16mm;color:#506d80;border:none;border-top:1px solid #9db5c2;padding:8px 0 0}
  .guide{padding:10px 16px;border-left:5px solid var(--accent);background:var(--wash)}
  .guide p{font-size:15px}
  .step{padding:11px 0;border-bottom:1px solid #bbced4;display:grid;grid-template-columns:112px 1fr;gap:15px}
  .step h2{margin:0;font-size:18px}
  .step p{font-size:15.5px;line-height:1.62;margin-bottom:0}
  .step b{font-size:16px}
  </style>
  <section>${header('学生实验单',1)}
  <article><img src="data:image/jpeg;base64,${cover}"><p>${problem}</p></article>
  <h2>1　先猜，再画一画</h2>
  ${lab}我猜要 ______ 分钟才能${meet?'相遇':'追上'}。<p>${question}</p>
  <div class="map"><span>${meet?'红艇起点 →':'红队起点 →'}</span>${meet?'<span>← 蓝船起点</span>':'<span>蓝队起点 →</span><span>终点</span>'}</div>
  <h2>2　动手记录</h2>
  <table><tr><th>时间（分）</th><th>红方已走（米）</th><th>蓝方已走（米）</th><th>还相距（米）</th></tr>
  ${table.map(n=>'<tr><td>'+n+'</td>'+(n?'<td></td><td></td><td></td>':'<td>0</td><td>0</td><td>'+(meet?1800:240)+'</td>')+'</tr>').join('')}</table>
  <p>${meet?'交接时，保温箱还剩 ______ 分钟的电。原地等到第 7 分钟，还差 ______ 米。':'红队骑了 ______ 米，蓝队骑了 ______ 米。我给出的判决是 _________________。'}</p>
  <h2>3　解释你的发现</h2>
  <p>每分钟间隔缩短 ______ 米。我用${meet?'两船':'两队'}的速度列式求时间，还能用实际路程检验。</p><div class="lines"></div>
  <h2>4　换个场景，再试一次</h2>
  <p>${test}</p><div class="lines"></div>
  ${footer(1)}</section>
  <section>${header('教师提问页',2)}
  <div class="guide"><b>${meet?'先让两种调度方案都有人支持。':'先让学生分别替红队和蓝队说一句理由。'}</b><p>同桌一人操作，一人读数，回放时交换。点两边的对话框听角色发言。六个环节可直接跳转。</p></div>
  ${guide.map(([title,prompt,answer],i)=>`<div class="step"><h2>${i+1}　${title}</h2><div><b>${prompt}</b><p>${answer}</p></div></div>`).join('')}
  <h2>自由实验 · 只改一个条件</h2>
  <p>${meet?'把蓝船的速度改成每分钟 200 米。两船同速，4.5 分钟后在中点相遇，各走 900 米。让学生说说改变速度后，为什么时间和位置都会改变。':'把红队速度改成每分钟 160 米，蓝队仍为每分钟 180 米。每分钟又落后 20 米。播放 5 分钟后，间隔从 240 米变成 340 米。'}</p>
  <h2>离开课堂前</h2><p>${meet?'请画出蓝船走的 600 米，说明为什么相遇的地点偏向蓝船起点。':'请用一句话告诉红队，为什么追上了蓝队，却没能单独获胜？'}</p>
  ${footer(2)}</section>`
}
async function main(){
  fs.mkdirSync('checks',{recursive:true})
  const browser=await start()
  try{
    await require('./movie.cjs')(browser)
    for(const [id,title] of [['meeting','相遇问题'],['pursuit','追击问题']]){
      const page=await browser.newPage()
      await page.setViewportSize({width:793,height:1122})
      await page.emulateMedia({media:'print'})
      await page.setContent(handout(id==='meeting'))
      const margins=await page.evaluate(()=>[...document.querySelectorAll('footer')].map(f=>
        f.getBoundingClientRect().top-f.previousElementSibling.getBoundingClientRect().bottom))
      console.log(id,margins)
      if(Math.min(...margins)<5)throw new Error('Worksheet overflow')
      await page.pdf({path:'../../六步互动课/'+title+'·实验单与教师提问页.pdf',printBackground:true,preferCSSPageSize:true})
      await page.close()
    }
  }finally{await browser.close()}
}
main()
