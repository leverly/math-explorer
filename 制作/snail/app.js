import {opening, speaker} from '../opening'
import lines from './voice.json'
import {homeLink} from '../course-home'
import {well,small,deep,vine,trace} from './model'
import {paint} from './scene'
import {icon} from './icons'
import {speaking,arm,prefs,fx,speak,toggle,stop} from './audio'
const $=sel=>document.querySelector(sel)
const deck=$('#deck'), board=$('#board'), handle=$('#handle'), field=$('#field')
const names=['真实情境','大胆猜想','亲手操作','发现规律','列出算式','迁移挑战']
const done=new Set()
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let state, saved, prediction, anim=0, timer=0, running=false, dragging, scene, currentClip
const btn=(act,txt,kind='pale',ico='',value='')=>`<button class="${kind}" data-act="${act}" data-v="${value}">${icon(ico)}${txt}</button>`
const next=(txt='下一步')=>btn('next',txt+icon('next'),'primary')
const note=(title,sub='')=>`<div class="note"><b>${title}</b>${sub?'<span>'+sub+'</span>':''}</div>`
const answer=txt=>`<label>第 <input id="number" aria-label="${txt}" inputmode="numeric" maxlength="2" autocomplete="off" placeholder="？"> 天</label>`
const shuffle=items=>{const copy=items.slice();for(let i=copy.length-1;i;i--){const j=Math.floor(Math.random()*(i+1));[copy[i],copy[j]]=[copy[j],copy[i]]}return copy}
const choice=(list,key='answer')=>{
 if(!state.order)state.order=shuffle(list)
 return state.order.map(v=>btn(key,v,'option','',v)).join('')
}
const story=opening({
 lines,icon,speak,speaking,keys:['littleAsk','littleDay','foxNight','littleWait'],
 frame(i){
  if(i===0)state.k=0
  if((i===1||i===2)&&state.k===i-1)move()
  else render(true)
 }
})
const start=(step,phase='',k=0,c=well)=>{story.stop();state={step,phase,k,c};render(true)}
const enter=step=>{saved=null;start(step,'',[0,0,0,0,9,9,0][step],step===6?small:well)}
function go(){
 const {step,phase}=state
 if(step===4&&phase==='raised')return start(4,'slide',9,deep)
 if(step===6&&phase==='passed')return start(6,'flower',0,vine)
 done.add(step)
 enter(step+1)
}
function navigation(){
 const {step}=state
 $('nav').innerHTML=names.map((name,i)=>`<button class="${done.has(i+1)?'done ':''}${step===i+1?'now':''}" ${step===i+1?'aria-current="step"':''} data-act="nav" data-v="${i+1}"><span>${done.has(i+1)?icon('check'):i+1}</span>${name}</button>`).join('')
 $('#lab').innerHTML=icon(step?'flask':'back')+'<span>'+(step?'自由实验':'返回课堂')+'</span>'
 $('#lab').setAttribute('aria-label',step?'自由实验':'返回课堂')
}
function journal(a,k,unit){
 const last=a[k], d=last.day
 let rows=''
 for(let i=Math.max(1,d-4);i<=d;i++){
  const day=a[2*i-1],night=a[2*i]
  rows+=`<div class="record ${d===i?'active':''}"><span>第 ${i} 天</span><b>${2*i-1<=k?day.h:'·'}</b><b>${2*i<=k?night.h:day.end&&2*i-1<=k?'—':'·'}</b></div>`
 }
 return `<small>爬行记录（${unit}）</small><div class="record titles"><span>天数</span><span>白天</span><span>夜晚</span></div>${rows}`
}
const card=(title,...lines)=>`<small>${title}</small>${lines.map(t=>'<p>'+t+'</p>').join('')}`
function faces(c,k){
 const a=trace(c),m=a[k],u=c.plant?'格':'米'
 return card(`第 ${m.day} 天 · ${m.light}`,`<strong>${m.h}</strong> ${u}`,m.end?'到达终点！':m.loop?'又回到井底':`还差 ${c.depth-m.h} ${u}`)
}
function arrangeBoard(){
 const {step,phase,c,k}=state
 const a=trace(c),m=a[k],u=c.plant?'格':'米'
 let content=faces(c,k)
 if(step===1&&!k||step===2)content=card('小蜗牛的一天','<span class="sunicon">☀</span> 白天 ↑ 3 米','<span class="moonicon">☾</span> 晚上 ↓ 2 米')
 if((step===1&&k===2)||step===2)content=card('小狐狸的约定','第 <strong>7</strong> 天来接','真的合适吗？')
 if(step===3||step===6&&phase==='flower')content=journal(a,k,u)
 if(step===3&&phase==='proof')content=card('井口见面啦！','<s>第 7 天</s> → 第 <strong>5</strong> 天','爬了 5 次，滑了 4 次')
 if(step===4)content=card(k===9?'第 5 天 · 比一比':'两口井比一比','7 米井　已到井口',!phase?'8 米井　？':k===9?'8 米井　还差 1 米':k===10?'第 5 夜　在 5 米':'8 米井　第 6 天到')
 if(step===5){
  const n=Number(phase)||0
  content=card('我的算式',...['3 − 2 ＝ '+(n>=1?'1 米':'？'),'7 − 3 ＝ '+(n>=2?'4 米':'？'),'4 ＋ 1 ＝ '+(n>=3?'5 天':'？')].slice(0,n+1))
 }
 if(step===6&&phase==='end')content=card('挑战成功！','3 米井　第 1 天','9 格花茎　第 4 天','到了就停！')
 board.innerHTML=content
}
function draw(){
 const {step,phase,k,c}=state,a=trace(c)
 scene=paint(field,c,a,k,step===5,step===4,phase==='proof')
 scene.lighting(a[k].light==='夜晚')
 handle.hidden=!deck.querySelector('[data-act="move"]')
 if(!handle.hidden){
  scene.goal()
  handle.setAttribute('aria-label',k%2?'夜晚，向下滑':'白天，向上爬')
 }
 if(a[k].end&&!['stop','flower'].includes(phase)&&!(step===5&&phase!=='3'))scene.celebrate()
}
function show(title,hint,clip,info,buttons){
 const {c,step}=state,u=c.plant?'格':'米'
 $('h1').innerHTML=title
 $('#facts').innerHTML=`<div class="pill"><span>${icon('ruler')} ${c.plant?'花茎':'井深'} ${c.depth} ${u}</span><i></i><span>白天 ↑ ${c.up} ${u}</span><i></i><span>晚上 ↓ ${c.down} ${u}</span></div>`
 $('#hint').textContent=hint
 $('#hint').className=''
 speaker(clip)
 currentClip=clip
 if(step===0 && deck.querySelector("#sliders") && document.activeElement?.type==="range")deck.querySelector(".controls").innerHTML=buttons
 else deck.innerHTML=`<div class="group">${info}<div class="group controls">${buttons}</div></div>`
 arrangeBoard()
 draw()
}
function controls(a,auto=false){
 const {k}=state
 const next=a[k+1], delta=next?next.h-a[k].h:0
 const undo=k?btn('undo','退一步','pale','back'):''
 return undo+(auto&&next?btn('auto',running?'暂停':'自动','pale',running?'pause':'play'):'')+
 (next?btn('move',k%2?'晚上 ↓ '+Math.abs(delta):'白天 ↑ '+delta,'primary'):btn('reset','再试一次','pale','redo'))
}
function render(read=false){
 cancelAnimationFrame(anim);anim=0;clearTimeout(timer);dragging=null
 const {step,phase,k,c}=state,a=trace(c),m=a[k]
 document.body.dataset.phase=phase
 document.body.dataset.k=k
 const prevFocus=document.activeElement?.dataset.act
 document.body.dataset.step=step
 navigation()
 const where=note(`第 ${m.day} 天 · ${m.light}`,`现在离${c.plant?'地面':'井底'} ${m.h} ${c.plant?'格':'米'}${step===3&&prediction?'　我猜第 '+prediction+' 天':''}`)
 if(step===1){
  const key=story.key()||['littleAsk','littleDay','foxNight'][k]
  const play=btn('listen',story.label(),story.active()||k?'pale':'primary')
  const action=k<2?btn('move',k?'看夜晚':'看白天','pale'):story.last()?'':btn('reply','听回答','pale')
  const turn=k===2?next('我来选日子'):btn('next','直接猜'+icon('next'),'skipStory')
  show(k===2?'第 7 天来接，<em>会晚吗</em>？':'小狐狸，<em>哪天来接我</em>？',
   lines[key],key,note(story.progress()+'花园小井 · 井口见',[
    '从井底出发，爬到 7 米就出井。','天快黑了，明早会从哪里出发？','爬到 3 米，又滑回 1 米。'
   ][k]),play+action+turn)
 }
 if(step===2)show('你会<em>第几天</em>去接它？','我猜第 7 天。你觉得呢？选一天，或自己填。','foxPick',note('约好见面的日子'),choice(['第 3 天','第 5 天','第 7 天'],'guess')+answer('猜测的天数')+btn('submit','记下来','primary'))
 if(step===3){
  if(phase==='net')show('一天一夜，<em>升高几米</em>？','白天爬了 3 米，夜里滑了 2 米。看看黄箭头。','first',note('3 − 2 ＝ ？'),choice(['1 米','2 米','3 米']))
  else if(phase==='stop')show('到了井口，<em>还会滑吗</em>？','先看黄箭头。小蜗牛还在井里吗？','stop',note('第 5 天 · 白天','4 ＋ 3 ＝ 7（米）'),choice(['还要滑 2 米','不用滑了']))
  else if(phase==='proof')show('第 <em>5</em> 天，井口见！','幸好今天来了！第 7 天才来，小蜗牛就要等我两天了。','foxMeet',note(prediction?'我猜第 '+prediction+' 天　实测第 5 天':'爬了 5 次，滑了 4 次'),btn('reset','再走一次','pale','redo')+next('找规律'))
  else show('带小蜗牛<em>爬出井口</em>吧！',k===8?'现在是 4 米。再爬 3 米会在哪里？':k===2?'一天一夜升高了 1 米。接着走吧！':k%2?'还没到井口。天黑了，往下滑。':'点按钮，或拖动小蜗牛到发光的横线。',k===8?'near':k===2?'net':k===0?'start':'hint',where,controls(a))
 }
 if(step===4){
  if(!phase)show('井再深 <em>1 米</em>，会怎样？','先看第 5 天白天。把井加深，再比一比。','change',note('第 5 天 · 白天','从 4 米爬到 7 米'),btn('raise','井深改成 8 米','primary'))
  else if(phase==='raised')show('第 5 天晚上，<em>滑不滑</em>？','蜗牛还在 7 米的地方，井口在哪儿？','compare',note('黄箭头和井口重合了吗？'),choice(['要滑 2 米','不用滑了']))
  else if(!m.end)show(k===9?'差 <em>1 米</em>，还没出去！':'再爬一次，<em>够了吗</em>？',k===9?'在 8 米深的井里，第 5 晚还得滑。':'从 5 米出发，往上爬 3 米。','higher',where,btn('move',k===9?'晚上 ↓ 2 米':'白天 ↑ 3 米','primary'))
  else show('先看<em>到没到</em>，再决定滑不滑','没到，夜里才滑。到了，就停！','rule',note('7 米井用 5 天，8 米井用 6 天'),btn('again','再比一次','pale','redo')+next('列算式'))
 }
 if(step===5){
  const n=Number(phase)||0
  const tasks=[
   ['一天一夜，<em>升高几米</em>？','回到 7 米井，先算爬了又滑的那几天。','calc','3 − 2 ＝ ？',['1 米','2 米','5 米']],
   ['最后爬 3 米，<em>前面爬多高</em>？','黄色是最后爬的 3 米。下面的绿条有几米？','reserve','7 − 3 ＝ ？',['3 米','4 米','5 米']],
   ['再爬一个白天，<em>共几天</em>？','一天一夜升高 1 米，4 米用 4 天 4 夜。','add','4 ＋ 1 ＝ ？',['4 天','5 天','7 天']]
  ]
  if(n<3){const [q,h,v,e,answers]=tasks[n];show(q,h,v,note(e),choice(answers))}
  else show('前 4 天，再加<em>最后 1 天</em>','最后一个白天只爬不滑，别多减一次。','sum',note('4 ＋ 1 ＝ 5（天）'),btn('again','再算一次','pale','redo')+next('去挑战'))
 }
 if(step===6){
  if(!phase)show('只有 3 米，<em>第几天</em>出井？','第一关。白天爬 3 米，够到井口吗？','short',note('换一口浅井'),choice(['第 1 天','第 2 天','第 3 天']))
  if(phase==='passed')show('第 1 天就<em>爬出来了</em>！','从井底爬 3 米，正好到井口。','again',note('一次就够了！'),next('去爬花茎'))
  if(phase==='flower')show('第几天能<em>爬到花顶</em>？',m.end?'已经到花顶了。数一数，爬了几个白天？':'第二关。白天最多爬 4 格，夜里滑 2 格。','stem',where,(m.end?btn('reset','重走','pale','redo'):btn('move',k%2?'滑一滑':'爬一爬','pale'))+answer('到达花顶的天数')+btn('submit','验证','primary'))
  if(phase==='end')show('第 <em>4</em> 天，到花顶啦！','从第 6 格再爬 3 格就到了，最后一天不用爬满 4 格。','finish',note('挑战成功！','每天爬完先看一看，到了就停。'),btn('restart','再探险','pale','redo')+btn('film','动画回顾','primary','play')+homeLink('pale'))
 }
 if(!step){
  const params=[['depth','井深',1,12],['up','白天爬',1,5],['down','晚上滑',0,5]]
  const knobs=params.map(([id,t,min,max])=>`<label>${t} ${c[id]} 米<input aria-label="${t}" type="range" min="${min}" max="${max}" value="${c[id]}" id="${id}"></label>`).join('')
  show(m.loop?'每晚都<em>回到井底</em>':m.end?`第 <em>${m.day}</em> 天爬出来了！`:'换个数字，<em>试试看</em>！',m.loop?'白天够不到井口，每晚又回到 0 米。这样爬不出去。':m.end?'到了就停。改一个数字，再试试吧！':'改一改井深、白天爬和晚上滑的米数。','lab','<div id="sliders">'+knobs+'</div>',controls(a,true))
 }
 if(read){if(step===1&&story.active())story.read();else speak(currentClip)}
 if(prevFocus&&document.activeElement===document.body) (deck.querySelector(`[data-act="${prevFocus}"]`)||deck.querySelector('button')||$('nav .now'))?.focus({preventScroll:true})
 if(running&&a[k+1])timer=setTimeout(move,650)
 else running=false
}
function move(from){
 if(anim)return
 const {k,c,step}=state, a=trace(c), to=a[k+1]
 if(!to||handle.hidden)return
 const h=typeof from==='number'?from:a[k].h
 clearTimeout(timer)
 const startTime=performance.now(),duration=reduced.matches?1:k%2?670:940
 scene.lighting(k%2===1)
 fx(k%2?'back':'add')
 speak(null)
 function frame(time){
  const t=Math.max(0,Math.min(1,(time-startTime)/duration))
  scene.place(h+(to.h-h)*(.5-.5*Math.cos(Math.PI*t)),Math.sin(t*6*Math.PI))
  if(t<1){anim=requestAnimationFrame(frame);return}
  state.k++
  state.order=null
  if(step===3)state.phase=state.k===2?'net':to.end?'stop':''
  if(step===4&&to.end)state.phase='rule'
  if(step===1||step===3&&[2,8,9].includes(state.k)||step===4&&to.end)render(true)
  else render()
  if(to.end)fx('check')
 }
 anim=requestAnimationFrame(frame)
}
function mistake(msg,id='hint',el){
 $('#hint').className='try'
 $('#hint').textContent='再想想　'+msg
 el?.classList.add('miss')
 fx('oops');speak(id)
}
function respond(v,el){
 const {step,phase}=state
 if(step===3&&phase==='net'){
  if(v!=='1 米')return mistake('从 3 米往下数两格，停在哪儿？','first',el)
  start(3,'walk',2)
 }else if(step===3&&phase==='stop'){
  if(v!=='不用滑了')return mistake('已经爬出井口了，脚下还有井壁吗？','again',el)
  start(3,'proof',9)
 }else if(step===4){
  if(v!=='要滑 2 米')return mistake('7 米还没到 8 米。','compare',el)
  go()
 }else if(step===5){
  const n=Number(phase)||0
  if(v!==['1 米','4 米','5 天'][n])return mistake(['爬 3 米又滑 2 米，要用减法。','数一数绿色的小段。','前面 4 天，再加最后 1 天。'][n],currentClip,el)
  start(5,String(n+1),9)
 }else if(step===6){
  if(v!=='第 1 天')return mistake('想一想，第一天白天能到几米？','short',el)
  start(6,'passed',1,small)
 }
 fx('check')
}
function submit(v){
 const n=Number(v||$('#number').value)
 if(!Number.isInteger(n)||n<=0){mistake('填一个 1 到 99 的整数。',null);$('#number').focus();return}
 if(state.step===2){prediction=n;go();fx('pick');return}
 if(n!==4)return mistake(n<4?'第 3 天白天只能爬到第 8 格。':'第 3 晚在第 6 格，离花顶还剩几格？')
 done.add(6)
 start(6,'end',7,vine)
 fx('finish')
}
function soundBox(){
 $('#soundbox').innerHTML=Object.entries({voice:'自动讲解',music:'背景音乐',fx:'提示音'}).map(([key,name])=>
 `<button data-act="toggle" data-v="${key}" role="switch" aria-checked="${prefs[key]}" class="${prefs[key]?'on':''}">${name}<span>${prefs[key]?'开':'关'}</span></button>`).join('')
 $('[data-act="sound"]').innerHTML=icon(Object.values(prefs).some(Boolean)?'voice':'mute')
}
function menu(open){
 $('#soundbox').hidden=!open
 $('[data-act="sound"]').setAttribute('aria-expanded',open)
}
const dialog=$('dialog'),video=$('video')
dialog.onclose=()=>{video.pause();arm()}
document.addEventListener('click',e=>{
 const el=e.target.closest('button')
 if(!e.target.closest('.tools'))menu(false)
 if(!el)return
 const {act,v}=el.dataset
 if(act==='close'){dialog.close();return}
 arm()
 if(!['sound','toggle'].includes(act))menu(false)
 if(act==='sound'){soundBox();menu($('#soundbox').hidden);return}
 if(act==='toggle'){toggle(v);soundBox();$('[data-v="'+v+'"]').focus();return}
 if(act==='full'){
  if(document.fullscreenElement)document.exitFullscreen()
  else document.documentElement.requestFullscreen?.().catch(()=>{})
  return
 }
 if(act==='voice'){speak(currentClip,true);return}
 if(el===handle&&e.detail>0)return
 if(anim&&el.closest('#deck')&&!['auto','reset','undo'].includes(act))return
 if(story.active()&&act==='move'){story.step();return}
 if(story.active()&&!['listen','reply'].includes(act))story.stop()
 if(act!=='move')fx('tap')
 if(act!=='auto')running=false
 if(act==='lab'&&!state.step)speak(null)
 const {step,k,c,phase}=state
 switch(act){
  case 'listen':story.toggle();break
  case 'reply':story.play(3);break
  case 'nav':enter(+v);break
  case 'next':go();break
  case 'move':move();break
  case 'guess':submit(v.match(/\d+/)[0]);break
  case 'submit':submit();break
  case 'answer':respond(v,el);break
  case 'reset':start(step,phase==='flower'?phase:'',0,c);break
  case 'undo':state.k=Math.max(0,k-1);state.phase='';state.order=null;render();speak(null);break
  case 'again':enter(step);break
  case 'raise':
   start(4,'raised',9,deep)
   if(!reduced.matches){
    $('#base').animate([{transform:'translateY(47.5px)'},{transform:'translateY(0)'}],{duration:500,easing:'ease-out'})
    board.animate([{opacity:0},{opacity:1}],{duration:400})
   }
   break
  case 'auto':running=!running;render();break
  case 'lab':
   if(step){saved=state;start(0,'',0,{...well})}
   else{state=saved;saved=null;render()}
   break
  case 'restart':done.clear();prediction=null;enter(1);break
  case 'film':stop();if(!video.src)video.src=film;video.currentTime=0;dialog.showModal();video.play().catch(()=>{});break
 }
})
document.addEventListener('input',e=>{
 const el=e.target
 if(el.id==='number')el.value=el.value.replace(/[^0-9]/g,'')
 if(el.type==='range'){
  state.c[el.id]=Number(el.value)
  state.k=0;running=false
  el.parentNode.firstChild.nodeValue=el.getAttribute('aria-label')+' '+el.value+' 米'
  // Keep the range element in place and retain pointer capture.
  clearTimeout(timer);cancelAnimationFrame(anim);anim=0
  el.focus({preventScroll:true})
  render()
 }
})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape')menu(false)
 if(e.target.id==='number'&&e.key==='Enter'&&!anim)submit()
 if(dialog.open||e.target.matches('input,button'))return
 if(e.code==='Space'||e.key==='ArrowUp'||e.key==='ArrowDown'){
  if(!handle.hidden&&(e.code==='Space'||(e.key==='ArrowUp')===(state.k%2===0))){e.preventDefault();arm();story.stop();move()}
 }
})
handle.addEventListener('pointerdown',e=>{
 if(anim||dragging)return
 e.preventDefault();arm();if(story.active())story.pause()
 handle.setPointerCapture(e.pointerId)
 const {c,k}=state, a=trace(c)
 dragging={y:e.clientY,start:a[k].h,diff:a[k+1].h-a[k].h,f:0,id:e.pointerId}
})
handle.addEventListener('pointermove',e=>{
 const d=dragging
 if(d?.id!==e.pointerId||!d.diff)return
 d.f=Math.max(0,Math.min(1,(d.y-e.clientY)/scene.dy/d.diff))
 scene.place(d.start+d.diff*d.f)
})
handle.addEventListener('pointerup',e=>{
 const d=dragging
 if(d?.id!==e.pointerId)return
 dragging=null
 if(d.f>.55||Math.abs(e.clientY-d.y)<7||!d.diff){story.stop();move(d.start+d.diff*d.f)}
 else{scene.place(d.start);mistake('拖到发光的横线，或者点下方按钮。',null)}
})
handle.addEventListener('pointercancel',()=>{dragging=null;draw()})
document.addEventListener('fullscreenchange',()=>{$('[data-act="full"]').innerHTML=icon(document.fullscreenElement?'shrink':'full')})
if(!document.fullscreenEnabled)$('[data-act="full"]').hidden=true
document.querySelectorAll('[data-i]').forEach(el=>el.outerHTML=icon(el.dataset.i))
new ResizeObserver(()=>{if(state)draw()}).observe(field)
enter(1)
