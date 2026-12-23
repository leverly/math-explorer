import {opening, speaker, records as receipts} from '../opening'
import lines from './voice.json'
import {homeLink} from '../course-home'
import {setup} from './scene'
import {icon} from './icons'
import {speaking,arm,speak,stop,fx,prefs,toggle} from './audio'
import {meadow,fraction,steps,quiz} from './model'
const $=x=>document.querySelector(x),$$=x=>Array.from(document.querySelectorAll(x))
const deck=$('#deck'),field=$('#field'),hint=$('#hint'),opt=$('#soundbox')
const labels={voice:'语音讲解',music:'背景音乐',fx:'提示音'}
const reduce=matchMedia('(prefers-reduced-motion:reduce)')
const memory=()=>({done:new Set(),guess:null,trouble:new Set()})
let rec=memory(),s,saved,current='',view,drawId,timer
const toolbar=(act,label,cls='',v='',attrs='')=>`<button data-act="${act}" data-val="${v}" class="${cls}" ${attrs}>${label}</button>`
const next=(t='下一步',a='next')=>toolbar(a,t+' '+icon('next'),'primary')
const group=(...a)=>'<div class="group">'+a.join('')+'</div>'
const note=(a,b='')=>'<div class="note"><b>'+a+'</b>'+(b?'<span>'+b+'</span>':'')+'</div>'
const box=(t,cl='')=>`<span class="pill ${cl}">${t}</span>`
const facts=(...items)=>box(items.join('<i></i>'),'facts')
const records=()=>facts('<b>8</b> 头牛 <b>4</b> 天吃完','<b>6</b> 头牛 <b>6</b> 天吃完')
const predict=()=>rec.guess?'你猜的是 '+rec.guess+' 天':'每天吃 5 份，长 2 份'
const times=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const options=()=>{
 let a=[0,1,2]
 for(let i=2;i;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a
}
const input=(i,name,u)=>`<label>${name}<input type="text" inputmode="numeric" autocomplete="off" maxlength="3" id="num${i}" value="${s.inputs[i]||''}" aria-label="${name}（${u}）">${u}</label>`
function speakLine(k,force=false){current=k;speak(k,force)}
function say(line,k,style=''){speaker(k, '牧场主');hint.className=style;hint.innerHTML=line;if(k)speakLine(k)}
function tryAgain(line,record=true){
 if(record&&s.step>=3&&!saved)rec.trouble.add(s.step)
 fx('oops');say('再试试 · '+line,null,'try');speak('try')
}
function nav(){
 $('nav').innerHTML=steps.map((v,i)=>toolbar('jump',`<span>${rec.done.has(i)&&s.step!==i?icon('check'):i+1}</span>${v}`,(s.step===i?'now ': '')+(rec.done.has(i)?'done':''),i,s.step===i?'aria-current="step"':'')).join('')
 $('#lab').innerHTML=icon(saved?'back':'flask')+'<span>'+(saved?'返回课堂':'自由实验')+'</span>'
 $('#lab').setAttribute('aria-label',saved?'返回课堂':'自由实验')
}
function show(title,badges,items,tip,key,buttons,read=true){
 document.body.dataset.phase=s.p
 nav()
 $('h1').innerHTML=title
 $('#facts').innerHTML=badges
 field.innerHTML=items
 deck.innerHTML=buttons
 say(tip)
 speaker(key,'牧场主')
 current=key
 if(read)speak(key)
 layout()
}
try{if(!location.search.includes('flat'))view=setup($('#world'))}catch{}
if(!view)document.body.classList.add('flat')
function toy(type,angle='',fill=1){
 const grass=type==='turf'
 const flat=grass?'<g transform="translate(0 '+(118*(1-fill))+') scale(1 '+fill+')"><use href="#plot" width="320" height="170"/></g><rect x="12" y="123" width="296" height="29" rx="9" fill="#b86431"/><rect x="9" y="117" width="302" height="15" rx="7" fill="#9bce43"/>':'<use href="#calf" color="'+(type==='cow'?'#313343':'#ad5221')+'" '+((angle===''?type==='caramel':angle<0)?'transform="translate(220 0) scale(-1 1)"':'')+'/>'
 return `<span class="toy" data-toy="${type}" data-angle="${angle}" data-fill="${fill}" aria-hidden="true"><span><svg viewBox="0 0 ${grass?'320 170':'220 200'}" preserveAspectRatio="xMidYMax meet">${flat}</svg></span></span>`
}
function layout(jump=-1,bite=false){
 if(!view||document.body.classList.contains('flat'))return
 cancelAnimationFrame(drawId)
 const canvas=$('#world').getBoundingClientRect()
 const slots=$$('[data-toy]').map(el=>{
  const b=el.getBoundingClientRect()
  return {type:el.dataset.toy,width:b.width,height:b.height,x:b.left+b.width/2-canvas.left,y:b.bottom-canvas.top,angle:el.dataset.angle===''?undefined:+el.dataset.angle,fill:+el.dataset.fill}
 })
 const start=performance.now()
 function paint(t){
  const u=Math.min(1,(t-start)/(bite?465:382))
  if(!reduce.matches&&(bite||slots[jump])){
   if(slots[jump])slots[jump].hop=Math.sin(Math.PI*u)
   if(bite)for(let o of slots)if(o.type!=='turf')o.bite=Math.sin(Math.PI*u)**2
   if(u<1)drawId=requestAnimationFrame(paint)
  }
  view.draw(canvas.width,canvas.height,slots)
 }
 paint(start)
}
function cast(){
 const tag=(type,text,i)=>toolbar('model',toy(type)+box(text),'figure '+type,i)
 return '<div class="cast">'+tag('cow',s.seen[0]?'一天吃 1 份':'点我看食量',0)+tag('turf',s.seen[1]?'每天都长草':'点我看生长',1)+tag('caramel',s.seen[2]?'我也吃 1 份':'点我比一比',2)+'</div>'
}
function herd(n,cls=''){
 return `<div class="herd ${cls}" style="--n:${n}" role="img" aria-label="${n} 头牛">${times(n,i=>toy(i%3===1?'caramel':'cow',i>=n/2?-.4:.4))}</div>`
}
const story=opening({
 lines,icon,speak,speaking,keys:['keeperMove','foxFirst','foxSecond','keeperSame','foxMystery'],
 frame(i,key,line){
  intro(i,key,line)
  layout([1,0,2,1,0][i],i===1||i===2)
  if(i===2)fx('oops')
  story.read()
 }
})
function logbook(cows,days){
 const grass=times(days,d=>'<div>'+times(cows,j=>'<i class="'+(d*cows+j>=32?'bonus':'')+'"></i>')+'</div>')
 return `<div class="pasture">${herd(cows,'grazing')}
  <div class="logbook" style="--days:${days};--portions:${days*cows}">
   <div class="bar-caption"><b>${cows} 头牛 × ${days} 天</b><strong>共吃 ${days*cows} 份</strong></div>
   <div class="bar" aria-hidden="true">${grass}</div>
  </div>${box(cows===8?'每小格是 1 份草':'黄色的 4 份从哪里来？')}
 </div>`
}
function intro(i=-1,key='foxMystery',line='草一样多，牛却少了两头。多吃的 4 份草从哪儿来？'){
 const active=story.active(),end=story.last()
 const papers=receipts(['第一次','8 头 × 4 天','32 份'],['第二次','6 头 × 6 天','36 份'],i===1?1:i===2?2:0)
 const title=['5 头牛，<em>哪天转场</em>？','8 头牛，<em>4 天吃完</em>','6 头牛，<em>吃了 36 份</em>！','两次开始时，<em>草一样多</em>'][i]||'牛少了，怎么<em>吃得更多</em>？'
 const controls=group(toolbar('listen',story.label(),active?'pale':'primary'),
  active&&!end?toolbar('cue','下一句','pale'):'',
  end?next('我来定日子'):toolbar('next','直接猜'+icon('next'),'skipStory'))
 const scene=i===1?logbook(8,4):i===2?logbook(6,6):cast()
 show(title,papers,scene,line,key,
  group(note(story.progress()+'高山牧场 · 5 头牛哪天转场？','每头牛每天吃 1 份，草每天长得一样多。'),controls),!active)
}
function guess(){
 const days=[6,7,8,10]
 show('第几天傍晚<em>该转场</em>？',records(),'<div class="guessing">'+herd(5)+'<div class="suggestions">'+days.map(d=>toolbar('guess',d+' 天','option'+(+s.inputs[0]===d?' chosen':''),d)).join('')+'</div></div>',
 '6 头牛比 8 头牛多吃了 4 份草。换成 5 头，哪天刚好吃完？','foxDate',
 group(note('这次放 5 头牛','起初草量相同，每天长得一样多。'),group(input(0,'我猜','天'),next('记下猜想'))))
}
function simData(){
 const lab=s.p==='lab',test=s.p==='prove'
 const m=lab?meadow(s.stock,s.growth,s.cows):meadow(24,2,test?5:s.round?6:8)
 const max=isFinite(m.end)?Math.ceil(m.end):12
 return {lab,test,m,max,done:s.tick>=max,...m.at(s.tick)}
}
function slide(id,name,n,min,max,step,u){
 return `<label>${name}<b>${n} ${u}</b><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${n}" aria-label="${name}"></label>`
}
function labControls(){
 return group(slide('stock','原有',s.stock,6,48,6,'份'),slide('growth','日长',s.growth,0,6,1,'份'),slide('cows','牛',s.cows,1,10,1,'头'))
}
function simField(){
 const {lab,test,m,max,day,done,remaining,eaten}=simData()
 const frac=done&&m.end%1>0
 const amt=v=>frac?fraction(Math.round(v*m.loss),m.loss):v
 const time=frac?fraction(m.stock,m.loss):day
 const fill=remaining/(m.stock+Math.max(0,-m.loss)*max)
 return `<div class="pasture">
 ${herd(m.cows,'grazing')}
 <div class="readings">
 ${box('已过 <b>'+time+'</b> 天')}
 ${toy('turf','',fill)}
 ${box(lab||test?'剩 <b>'+amt(remaining)+'</b> 份':'吃了 <b>'+eaten+'</b> 份')}
 </div>
 <div class="track"><span>开始</span><input id="time" aria-label="放牧进度" aria-valuetext="已过 ${time} 天" type="range" min="0" max="${max}" value="${s.tick}" step="1"><span>${isFinite(m.end)?fraction(m.stock,m.loss)+' 天':'12 天'}</span></div></div>`
}
function simContent(){
 const {lab,test,m,day,done,eaten,added,remaining}=simData()
 const title=lab?'草会<em>吃完吗</em>？':test?(done?'第 8 天傍晚，<em>转场啦！</em>':'5 头牛，<em>验证转场日期</em>'):(s.round?'第二次':'第一次')+'，放 <em>'+m.cows+' 头牛</em>'
 let badges=lab?facts('每天长 <b>'+m.growth+'</b> 份','每天吃 <b>'+m.cows+'</b> 份',m.loss?'净'+(m.loss>0?'少':'增')+' <b>'+Math.abs(m.loss)+'</b> 份':'收支平衡'):test?facts('原有 <b>24</b> 份','长出 <b>'+added+'</b> 份','吃掉 <b>'+eaten+'</b> 份'):facts(s.round?'上次共吃 <b>32</b> 份':'每头牛每天吃 <b>1</b> 份','这次每天吃 <b>'+m.cows+'</b> 份')
 let tip=lab?(m.loss<0?'每天多长 '+(-m.loss)+' 份，草越吃越多。时间轴展示前 12 天。':m.loss===0?'长得和吃得一样快！原有的草一直不变。':'原有 '+m.stock+' 份 ÷ 每天净少 '+m.loss+' 份 = '+fraction(m.stock,m.loss)+' 天。'):
 test?(done?'24 ＋ 2 × 8 ＝ 40 份。草刚吃完，带 5 头牛去新牧场吧！':predict()+'。拖动时间轴，看看第几天草刚好吃完。'):
 done?(s.round?'牛少了，却多吃了 '+(eaten-32)+' 份。这些草从哪来？':'草吃完了！记下总量，再从同样的起点放 6 头牛。'):
 day?'已经吃了 '+m.cows+' × '+day+' = '+eaten+' 份。注意看草地的变化。':s.round?'回到同样的起点。6 头牛一共能吃到多少草？':'点「过一天」，看草怎样变少。也可以拖动时间轴。'
 const voice=lab?'lab':test?(done?'foxMove':'prove'):(s.round?'second':'first')+(done?'Done':'')
 const recap=lab?labControls():test?note(done?'正好吃了 8 天':'每天净少 3 份',done?(rec.guess?'你猜 '+rec.guess+' 天，实测 8 天。':'5 × 8 = 40（份）'):'24 + '+added+' − '+eaten+' = '+remaining+'（份）'):note(done?m.cows+' × '+day+' = '+eaten+'（份）':'第 '+(s.round+1)+' 次记录',done?'牧草刚好吃完':'共吃 '+eaten+' 份，等到草吃完再记。')
 const replay=toolbar('rewind',icon('redo')+' 重来','pale')
 const actions=done?group(replay,lab?next('返回课堂','lab'):next(test?'看规律':s.round?'比一比':'记录并换牛')):group(toolbar('auto',icon(timer?'pause':'play')+(timer?' 暂停':' 自动放牧'),'pale'),toolbar('day',(m.end-day<1?'吃到最后':'过一天')+' '+icon('next'),'primary'))
 return [title,badges,simField(),tip,voice,group(recap,actions)]
}
function sim(read=true,bite=false,keep=''){
 const [title,badges,items,tip,key,buttons]=simContent()
 if(!keep){show(title,badges,items,tip,key,buttons,read);if(!bite)return}
 else{
  // Preserve the active range element so a continuous drag keeps its pointer.
  const el=$('#'+keep),tmp=document.createElement('div')
  tmp.innerHTML=items+buttons
  if(keep==='time'){
   field.querySelector('.readings').outerHTML=tmp.querySelector('.readings').outerHTML
   el.setAttribute('aria-valuetext',tmp.querySelector('#time').getAttribute('aria-valuetext'))
   deck.innerHTML=buttons
  }else{
   field.innerHTML=items
   el.previousElementSibling.textContent=tmp.querySelector('#'+keep).previousElementSibling.textContent
   deck.lastElementChild.lastElementChild.innerHTML=tmp.lastElementChild.lastElementChild.innerHTML
  }
  $('h1').innerHTML=title
  $('#facts').innerHTML=badges
  say(tip)
  speaker(key,'牧场主')
  current=key
  if(read)speak(key)
 }
 layout(-1,bite)
}
function pause(){clearInterval(timer);timer=null}
function tick(auto=false){
 if(!auto)pause()
 if(simData().done)return
 s.tick++
 const done=simData().done
 if(done)pause()
 fx(done?'check':'pick')
 sim(done&&!saved,true)
}
function bar(n,days){
 let masked=s.p==='why'
 return `<div class="bar-caption"><b>${n} 头 × ${days} 天</b><strong>${n*days} 份</strong></div>
 <div class="bar ${masked?'covered':''}"><div class="common">${masked?'相同的 32 份':times(32,()=>'<i></i>')}</div>${days===6?'<div class="extra">'+(masked?'+ 4':times(4,()=>'<i></i>'))+'</div>':''}</div>`
}
function compare(){
 const masked=s.p==='why',q=quiz.why
 const graph='<div class="paper compare">'+bar(8,4)+bar(6,6)+'</div>'
 if(masked)show(q.title,facts('同样的起点','6 − 4 = <b>2</b> 天'),graph,'每头牛的食量没变，两次开始时的草量也没变。','why',choices(q))
 else show('牛少了，<em>吃的草却多了</em>？',facts('每小格是 <b>1</b> 份草'),graph,'两条从左边对齐。遮住同样长的部分，看看剩下几格。','compare',group(note('对比两次记录','第二次多吃了几份？多用了几天？'),next('遮住相同部分')))
}
function split(read=true){
 const finished=s.p==='splitDone'
 const left=4-s.pile.length
 const bundle=n=>'<span class="bundles">'+times(n,()=>'<svg viewBox="-38 -67 76 72" aria-hidden="true"><use href="#sprig"/></svg>')+'</span>'
 const bin=i=>{
  let n=s.pile.filter(v=>v===i).length
  return toolbar('put','<b>第 '+(5+i)+' 天</b>'+bundle(n)+'<strong>'+(n?n+' 份':'＋ 放一份')+'</strong>','basket',i,left?'':'disabled')
 }
 show(finished?'每天长出 <em>2 份草</em>':'把 4 份草<em>平均分</em>',facts('多吃 <b>4</b> 份','多长 <b>2</b> 天'),
 '<div class="share">'+(finished?box('4 ÷ 2 = 2（份 / 天）','formula'):box('待分 '+left+' 份'+bundle(left),'waiting'))+'<div class="bins">'+bin(0)+bin(1)+'</div></div>',
 finished?'两次吃草量之差 ÷ 天数之差 = 每天新长的草量。':'点第 5 天或第 6 天，每点一次放 1 份。两天要一样多。',s.p,
 group(note(finished?'每一天都分到 2 份':'每天长的草一样多',finished?'4 份是两天的总量。':'相同的 32 份 = 原有的草 + 前 4 天新长的草。'),group(toolbar('undo',icon('back')+' 撤回','pale','',s.pile.length?'':'disabled'),finished?next('算原有草量'):toolbar('reset','重新分','pale'))),read)
}
function choices(q){
 return group(note(q.question),group(...s.order.map(i=>toolbar('answer',q.answers[i],'option',i))))
}
function calc(){
 let q=quiz[s.p]
 const rows=[
  ['每天新长','(36 − 32) ÷ (6 − 4)','2 份'],
  ['原有草量','8 × 4 − 2 × 4','24 份'],
  ['每天净少','5 − 2','3 份'],
  ['吃完天数','24 ÷ 3','8 天']
 ]
 let index={stock:1,net:2,days:3,summary:4}[s.p],done=index===4
 const hints={stock:'32 份里，有 4 天新长的草。减掉这部分，原来有多少？',net:'2 头牛吃新长的草，其余的牛吃原有的草。',days:'算算 24 里面有几个 3。',summary:'每天吃的比长的多时，原有草量 ÷ 每天净减少的草量 = 天数。'}
 const words=done&&s.words
 const rules=['两次吃草总量之差 ÷ 天数之差','吃草总量 − 每天新长量 × 天数','每天吃草量 − 每天新长量','原有草量 ÷ 每天净减少量']
 const letters='<div class="paper math words">'+rows.map(([label],i)=>'<div class="eq"><span>'+label+'</span><b>= '+rules[i]+'</b></div>').join('')+'</div>'
 const graph='<div class="paper math">'+rows.slice(0,index+1).map(([label,eq,ans],i)=>`<div class="eq ${index===i?'current':''}"><span>${label}</span><b>${eq}</b><strong>= ${index===i?'？':ans}</strong></div>`).join('')+(s.p==='stock'?'<div class="stack"><b>原有 ？ 份</b><b>新长 2 × 4</b></div>':'')+'</div>'
 show(words?'把数字换成<em>数量关系</em>':done?'解开了<em>牛吃草问题</em>！':q.title,done?facts('5 头牛正好吃 <b>8</b> 天'):records(),words?letters:graph,words?'算原有草量时，吃草总量和天数要取自同一次放牧。':hints[s.p],words?'formulas':s.p,
 done?group((words?note('什么时候能吃完？','每天吃掉的草要比新长的多。'):note('用第二次记录验算','6 × 6 − 2 × 6 = 24（份）')),group(toolbar('words',words?'看例题':'通用公式','pale'),toolbar('replay',icon('redo')+' 再验证','pale'),next('接受挑战'))):choices(q))
}
function assign(read=true){
 const picked=s.chosen.length
 let tags=times(5,i=>{
  const on=s.chosen.includes(i)
  return toolbar('assign',toy(i%2?'caramel':'cow',i>=3?-.38:.38)+box(on?icon('check')+' 吃新草':'选我'),'helper'+(on?' selected':''),i,'aria-label="第 '+(i+1)+' 头牛吃新草" aria-pressed="'+on+'"')
 })
 show('派几头牛<em>吃新草</em>？',facts('每天新长 <b>2</b> 份','每头每天吃 <b>1</b> 份'),'<div class="helpers">'+tags+'</div>',
 picked===2?'正好！每天的新草由这 2 头吃，另外 3 头吃原有的草。':'点小牛来分组，让选中的牛恰好吃完当天的新草。再点可取消。',
 'assign',group(note('已选 '+picked+' 头牛','每天要吃 '+picked+' 份，'+(picked===2?'正好！':picked>2?'新草不够了。':'还有 '+(2-picked)+' 份。')),next('确认分组')),read)
}
function poolArt(done){
 return `<svg class="pool" role="img" aria-label="原有18吨水，每小时流入两吨，每台泵每小时抽一吨" viewBox="0 0 750 294">
 <defs><linearGradient id="water" x2="0" y2="1"><stop stop-color="#50d7ef"/><stop offset="1" stop-color="#239ddd"/></linearGradient></defs>
 <rect x="5" y="4" width="740" height="285" rx="32" fill="#fffdf1"/>
 <path d="M55 58H184V89" stroke="#507784" stroke-width="29" fill="none" stroke-linejoin="round"/>
 <path d="M165 84H203" stroke="#295267" stroke-width="12"/>
 <path d="M184 90V220" fill="none" stroke="#54caef" stroke-width="19" stroke-dasharray="21 4"/>
 <path d="M91 110V240H659V110" stroke="#254d65" stroke-width="15" fill="#e1f7fc" stroke-linejoin="round"/>
 ${done?'':'<path d="M99 146q40-13 80 0t80 0t80 0t80 0t80 0t80 0t72 0V232H99Z" fill="url(#water)"/>'}
 <path d="M560 215V77H705" stroke="#527589" stroke-width="21" stroke-linejoin="round" fill="none"/>
 <circle cx="560" cy="76" r="38" fill="#ffce4d" stroke="#be7624" stroke-width="7"/>
 <path d="M544 76H577M563 62L577 76L563 90" fill="none" stroke="#744121" stroke-width="8" stroke-linejoin="round"/>
 <g font-size="25" font-weight="800" text-anchor="middle" fill="#123850"><text x="313" y="62">每小时流入 2 吨</text>
 <text x="373" y="199" font-size="31">${done?'6 小时后刚好抽完':'原有 18 吨'}</text>
 <text x="624" y="132">${done?'5 台':'？台'}</text></g></svg>`
}
function challenge(){
 const pool=s.p.startsWith('pool'),done=s.p.endsWith('Done')
 const pic=pool?poolArt(done):'<div class="newfield">'+herd(5)+'<div class="newplot">'+toy('turf')+'</div></div>'
 const title=pool?(done?'需要 <em>5 台水泵</em>':'要用<em>几台水泵</em>？'):(done?'新牧场能吃 <em>12 天</em>':'新牧场，<em>5 头吃几天</em>？')
 const badges=pool?facts('每台每小时抽 <b>1</b> 吨','<b>6</b> 小时抽完'):facts('<b>9</b> 头牛 <b>4</b> 天吃完','<b>7</b> 头牛 <b>6</b> 天吃完')
 let tip=pool?(done?'每小时抽走 5 吨，流入 2 吨，6 小时净抽走 18 吨。':'水一直流进来。抽水时，新流进的水也要算上。'):done?'每天长 (42 − 36) ÷ 2 = 3 份。原有 36 − 3 × 4 = 24 份。':'两次起点相同，草匀速生长。每头牛每天仍吃 1 份。'
 let buttons=done?group(pool?note('18 ÷ 6 + 2 = 5（台）','验算　(5 − 2) × 6 = 18（吨）'):note('24 ÷ (5 − 3) = 12（天）','验算　5 × 12 = 24 + 3 × 12'),next(pool?'领取勋章':'再试抽水题')):
 group(pool?group(note('挑战 2 / 2'),input(0,'需要','台')):group(input(0,'每天长','份'),input(1,'能吃','天')),group(toolbar('clue','提示','pale'),next('检查','submit')))
 show(title,badges,pic,tip,s.p,buttons)
}
function finish(){
 const missed=Array.from(rec.trouble)
 const btn=missed.length?toolbar('review','易错重练','pale'):''
 const all=rec.done.size===6
 show(all?'六站<em>全部完成</em>！':'迁移<em>挑战成功</em>！',facts('牧场和水池，规律相同'),
 '<div class="award">'+toy('cow')+'<div class="medal">'+icon('star')+'牧场小专家</div>'+toy('caramel')+'</div>',
 '每天实际减少的量，等于每天用掉的量减去新增的量。','finish',
 group(note('已完成 '+rec.done.size+' / 6 站',missed.length?'可重练 · '+missed.map(i=>steps[i]).join('、'):'试试自由实验，让草既不变多也不变少。'),
 group(toolbar('film',icon('play')+' 动画回顾','pale'),btn,next(all?'再探险':'补完课堂','again'),homeLink('pale'))))
}
function render(){
 switch(s.p){
 case 'intro':return intro()
 case 'guess':return guess()
 case 'run':case 'prove':case 'lab':return sim()
 case 'compare':case 'why':return compare()
 case 'split':case 'splitDone':return split()
 case 'assign':return assign()
 case 'new':case 'newDone':case 'pool':case 'poolDone':return challenge()
 case 'end':return finish()
 default:calc()
 }
}
function go(phase){
 pause();s.p=phase;s.order=options();s.tick=0;s.clues=0
 render()
}
function begin(i,review=false){
 saved=null
 s={step:i,round:0,seen:[],inputs:[i===1?rec.guess:'',''],pile:[],chosen:[],review}
 go(['intro','guess','run','compare','stock','new'][i])
}
function complete(){
 rec.done.add(s.step)
 if(s.review)rec.trouble.delete(s.step)
 if(s.review||s.step===5){
  s.step=-1;fx('finish');go('end')
 }else begin(s.step+1)
}
function advance(){
 switch(s.p){
 case 'guess':
  if(!valid(s.inputs[0]))return tryAgain('请选或填一个 1 到 999 之间的整数。')
  rec.guess=+s.inputs[0]
  return complete()
 case 'run':if(!s.round){s.round=1;return go('run')}break
 case 'compare':return go('why')
 case 'assign':
  if(s.chosen.length!==2)return tryAgain('每天长 2 份，每头每天只吃 1 份。')
  return go('net')
 case 'prove':return go('summary')
 case 'newDone':s.inputs=['',''];return go('pool')
 }
 complete()
}
function put(i){
 if(s.pile.length>=4)return
 s.pile.push(i)
 if(s.pile.length===4&&s.pile.filter(n=>n===0).length===2){
  fx('check');return go('splitDone')
 }
 fx('pick');split(false)
 if(s.pile.length===4)tryAgain('两天分到的草要一样多。撤回一份，换一天放。')
}
const valid=x=>/^\d{1,3}$/.test(x)&&+x>0
function submit(){
 const [a,b]=s.inputs.map(Number),pool=s.p==='pool'
 if(!valid(s.inputs[0])||(!pool&&!valid(s.inputs[1])))return tryAgain('每个空格都需要填一个正整数。',false)
 if(pool){
  if(a<=2)return tryAgain(a===2?'抽走的恰好等于流进的，原来的水还没动。':'抽得比进得慢，水会越来越多。')
  const diff=(a-2)*6
  if(a!==5)return tryAgain(a===3?'每小时抽 3 吨，还会流入 2 吨。每小时净少几吨？':diff<18?'6 小时只净抽走 '+diff+' 吨，还剩 '+(18-diff)+' 吨。':'每小时净抽走 '+(a-2)+' 吨，没到 6 小时就抽完了。')
 }else{
  if(a!==3)return tryAgain(a===6?'6 份是两天多长的草。平均每天长几份？':'两次共吃 36 份和 42 份，相差 2 天。把多出的草平均分。')
  if(b!==12)return tryAgain('每天长 3 份，算对了！'+(b*2>24?'每天净少 2 份，原有 24 份，撑不到 '+b+' 天。':b+' 天只用掉 '+b*2+' 份原有的草，还剩 '+(24-b*2)+' 份。'))
 }
 fx('check');go(s.p+'Done')
}
function clue(){
 let hints=s.p==='pool'?['先算每小时要减少多少吨原有的水。','18 ÷ 6 是每小时净减少的吨数。还要抽走新流进的 2 吨。']:['两次一共吃了 9 × 4 份和 7 × 6 份，相差几份？','日生长量 = (42 − 36) ÷ (6 − 4)。再用 36 减掉 4 天新长的草。','用原有草量除以每天净少的草量。每天净少 5 减去日生长量。']
 say(hints[s.clues++%hints.length])
}
function toggleLab(){
 pause()
 if(saved){s=saved;saved=null;render()}
 else{saved=s;s={step:6,p:'lab',stock:24,growth:2,cows:5,tick:0};render()}
}
function audioUI(){
 opt.innerHTML=Object.keys(labels).map(id=>toolbar('toggle',labels[id]+' <span>'+(prefs[id]?'开':'关')+'</span>',prefs[id]?'on':'',id,'role="switch" aria-checked="'+prefs[id]+'"')).join('')
 $('[data-act="sound"]').innerHTML=icon(Object.values(prefs).some(Boolean)?'voice':'mute')
 $('[data-act="sound"]').setAttribute('aria-expanded',String(!opt.hidden))
}
function close(){opt.hidden=true;$('[data-act="sound"]').setAttribute('aria-expanded','false')}
function click(e){
 let el=e.target.closest('[data-act]')
 if(!el||el.disabled)return
 const {act:a,val:v}=el.dataset,n=Number(v)
 if(!['toggle','sound','close','film'].includes(a))arm()
 if(!['toggle','sound','answer','film','model','day','put','submit'].includes(a))fx('tap')
 if(story.active()&&!['listen','cue','voice','sound','toggle','full'].includes(a)){
  story.stop()
  if(a==='model')render()
 }
 switch(a){
 case 'jump':begin(n);break
 case 'next':advance();break
 case 'model':
  s.seen[n]=true;field.innerHTML=cast()
  if(n===1)say(lines.foxGrowth,'foxGrowth')
  else say(n?'花色不同，食量一样！每头牛每天都吃 1 份。':'把 1 头牛 1 天吃的草算作 1 份。','cow')
  layout(n);fx('pick');break
 case 'guess':$('#num0').value=v;$('#num0').dispatchEvent(new Event('input',{bubbles:true}));break
 case 'day':tick();break
 case 'auto':
  if(timer)pause()
  else timer=setInterval(()=>tick(true),s.p==='lab'?640:1020)
  sim(false);break
 case 'rewind':pause();s.tick=0;sim(false);break
 case 'answer':{
  let q=quiz[s.p]
  if(q.correct!==n){
   tryAgain(q.feedback[n]);el.classList.add('miss');break
  }
  fx('check');go({why:'split',stock:'assign',net:'days',days:'prove'}[s.p]);break
 }
 case 'put':put(n);break
 case 'undo':s.pile.pop();s.p='split';split(false);break
 case 'reset':s.pile=[];split(false);break
 case 'assign':
  if(s.chosen.includes(n))s.chosen=s.chosen.filter(i=>i!==n)
  else s.chosen.push(n)
  assign(false);layout(n);if(s.chosen.length===2)fx('check');break
 case 'words':s.words=!s.words;calc();break
 case 'replay':s.words=false;go('prove');break
 case 'clue':clue();break
 case 'submit':submit();break
 case 'review':begin([...rec.trouble][0],true);break
 case 'again':{
  let i=steps.findIndex((_,i)=>!rec.done.has(i))
  if(i<0){rec=memory();i=0}
  begin(i);break
 }
 case 'lab':toggleLab();break
 case 'voice':speakLine(current,true);break
 case 'listen':story.toggle();break
 case 'cue':story.step();break
 case 'sound':opt.hidden=!opt.hidden;audioUI();break
 case 'toggle':toggle(v);audioUI();if(v==='voice'&&prefs.voice){arm();speak(current)}if(v==='fx'&&prefs.fx)fx('check');break
 case 'full':if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen().catch(()=>say('这个浏览器暂时无法全屏。'));break
 case 'film':{
  stop()
  const vid=$('video');if(!vid.getAttribute('src'))vid.src=film
  $('#film').showModal();vid.currentTime=0;vid.play().catch(()=>{});break
 }
 case 'close':$('#film').close();break
 }
 if(e.detail===0&&!el.isConnected){
  const found=$$('[data-act]').find(it=>it.dataset.act===a&&it.dataset.val===v&&!it.disabled)
  ;(found||$('#field button:not(:disabled),#deck input,#deck button:not(:disabled)'))?.focus({preventScroll:true})
 }
}
document.addEventListener('click',e=>{if(!e.target.closest('#soundbox,[data-act=sound]'))close();click(e)})
document.addEventListener('input',e=>{
 const el=e.target
 if(/^num[01]$/.test(el.id)){
  el.value=el.value.normalize('NFKC').replace(/[^0-9]/g,'').slice(0,3)
  s.inputs[+el.id[3]]=el.value
  if(s.p==='guess')for(const b of $$('.suggestions button'))b.classList.toggle('chosen',+b.dataset.val===+el.value)
  return
 }
 if(el.type!=='range')return
 pause()
 if(el.id==='time'){
  s.tick=+el.value;sim(simData().done&&!saved,false,'time')
 }else{
  s[el.id]=+el.value;s.tick=0;sim(false,false,el.id)
 }
})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){close();if(saved)toggleLab()}
 if(e.key==='Enter'&&e.target.matches('input[inputmode]')){
  e.preventDefault()
  if(s.p==='new'&&e.target.id==='num0'&&!s.inputs[1])$('#num1').focus()
  else $('[data-act=submit],#deck [data-act=next]').click()
 }
})
document.addEventListener('fullscreenchange',()=>{$('[data-act="full"]').innerHTML=icon(document.fullscreenElement?'shrink':'full');layout()})
$('#film').addEventListener('close',()=>{$('video').pause();arm()})
document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();$('video').pause();if(timer){pause();sim(false)}}else layout()})
$$('i[data-i]').forEach(el=>el.outerHTML=icon(el.dataset.i))
if(!document.fullscreenEnabled)$('[data-act="full"]').hidden=true
$('#world').addEventListener('webglcontextlost',e=>{e.preventDefault();cancelAnimationFrame(drawId);document.body.classList.add('flat')})
$('#world').addEventListener('webglcontextrestored',()=>{if(view){document.body.classList.remove('flat');layout()}})
new ResizeObserver(()=>layout()).observe(field)
window.addEventListener('resize',()=>layout())
audioUI();begin(0)
