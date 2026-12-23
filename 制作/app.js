import {setup} from './scene'
import {overlay} from './overlay'
import {icon} from './icons'
import {arm,speak,sound,set,options,silent} from './audio'
const $=q=>document.querySelector(q),$$=q=>[...document.querySelectorAll(q)],clamp=(x,a,b)=>Math.max(a,Math.min(b,x)), rnd=Math.round
const debug=location.search.includes('test'),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const base={L:100,B:300,V:20}
let s={...base,step:0,d:0,phase:'ready',view:'wide',playing:false,done:[],mistakes:{},time:0}
let currentVoice='',lastSvg='',scene,flat=false,geom,dragging=null,prev=0,cool=0,dirty=true,first=true
const stageNames=['看一看','动手量','算一算','小挑战'],views={wide:'全景',ride:'跟车',side:'侧视'}
const marks=$('#mark'),foo=$('#world')
let deck=$('#deck')
const centerFlat=()=>{
 let scale=innerWidth/(s.B+2*s.L+Math.max(100,s.L*.72)),p=x=>[innerWidth/2+x*scale*s.B/30,innerHeight*.5]
 let x=30*s.d/s.B-15,len=30*s.L/s.B
 return {x,len,p,start:p(-15),end:p(15),tail:p(x-len),nose:p(x)}
}
try{
 if(location.search.includes('flat'))throw Error('flat')
 scene=setup(foo)
}catch(e){
 flat=true;$('#noscreen').hidden=false;$('#cameras').hidden=true
}
const rows=(a,b)=>'<div class="row">'+a+b+'</div>'
const button=(id,txt,ico='',cls='',extra='')=>'<button class="btn '+cls+'" data-act="'+id+'" '+extra+'>'+icon(ico)+txt+'</button>'
const act=(...args)=>'<div class="actions">'+args.join('')+'</div>'
const next=(str='下一步',id='next')=>button(id,str,'next','primary')
const reset=()=>button('reset','','redo','icon','aria-label="重新开始本环节" title="重新开始本环节"')
const formula=t=>'<div class="formula">'+t+'</div>'
const metric=(i,t,id,unit)=>'<div class="metric"><span>'+icon(i)+t+'</span><b><output id="'+id+'">0</output> '+unit+'</b></div>'
const metrics=(time=true)=>'<div class="timing">'+(time?metric('clock',s.step===3?'全车在桥上':'已用时间','timer','秒'):'')+metric('ruler',s.step===1?'又走了':s.step===3?'这段路程':'已行驶','meter','米')+'</div>'
const slider=(a,b,msg)=>'<div class="strip"><input type="range" aria-label="'+msg+'" id="scrub" min="'+a+'" max="'+b+'" step="1" value="'+s.d+'"><small>'+msg+'</small></div>'
const val=(x,u)=>'<b>'+x+'</b>'+u
function info(){
 const fact=(name,t,x,u)=>'<span class="fact">'+icon(name)+t+val(x,u)+'</span>'
 $('#facts').innerHTML=[fact('train','车长',s.L,'米'),fact('bridge','桥长',s.B,'米'),fact('speed','速度',s.V,'米/秒')].join('<span class="sep"></span>')
}
function choose(choices,unit=''){
 let order=choices.map(v=>({v,k:Math.random()})).sort((a,b)=>a.k-b.k).map(x=>x.v)
 return '<div class="choices">'+order.map(x=>button('pick',x+unit,'','choice','data-val="'+x+'"')).join('')+'</div>'
}
function say(k){if(!k)return;currentVoice=k;if(!first)speak(k)}
function hint(text,wrong=false){
 $('#hint').textContent=text;$('#hint').className=wrong?'wrong':''
}
function ui(title,desc,controls,voice,wrong=false){
 $('#title').innerHTML=title
 hint(desc,wrong)
 const after=deck.cloneNode(false)
 after.innerHTML=controls
 deck.replaceWith(after);deck=after
 say(voice);motion();bars();renderUI();dirty=true;if(!first)paint()
}
function navbar(){
 $('#steps').innerHTML=stageNames.map((name,i)=>'<button data-act="step" data-index="'+i+'" '+(i===s.step?'aria-current="step"':'')+' class="'+(s.done.includes(i)?'done':'')+'"><b>'+(s.done.includes(i)?icon('check'):i+1)+'</b>'+name+'</button>').join('')
 $('#lab').classList.toggle('on',s.step===4)
}
function renderUI(){
 navbar()
 $('#cameras').innerHTML=Object.keys(views).map(v=>'<button data-act="cam" data-view="'+v+'" aria-pressed="'+(v===s.view)+'">'+icon(v)+views[v]+'</button>').join('')
}
function audioUI(){
 $('#sound').innerHTML=icon(Object.values(options).some(Boolean)?'sound':'mute')
 $('#settings').innerHTML=Object.entries({voice:'语音讲解',fx:'火车和提示音',music:'背景音乐'}).map(([k,v])=>'<button role="switch" aria-checked="'+options[k]+'" data-act="toggle" data-name="'+k+'">'+v+'<b></b></button>').join('')
}
function bars(){
 $$('input[type=range]').forEach(el=>el.style.setProperty('--portion',((el.value-el.min)/(el.max-el.min)*100)+'%'))
}
function motion(){
 const a=$('#timer'),b=$('#meter'),input=$('#scrub'),offset=s.step===1?s.B:s.step===3?s.L:0
 if(a)a.textContent=((s.d-offset)/s.V).toFixed(1)
 if(b)b.textContent=rnd(s.d-offset)
 if(input){input.value=rnd(s.d);input.setAttribute('aria-valuetext',rnd(s.d-offset)+' 米');bars()}
}
function success(id,confetti=true){
 sound('yes')
 if(!s.done.includes(id))s.done.push(id)
 if(!reduced&&confetti&&id===3){
  $('#burst').innerHTML=Array.from({length:10},(_,j)=>'<span style="background:'+['#f9bc16','#66bfff','#ff613d','#10c899','#fff7be'][j%5]+';--x:'+(Math.random()-.5)*40+'vw;--y:'+(-Math.random()*14-5)+'vh;animation-delay:'+Math.random()*.16+'s"></span>').join('')
 }
}
function miss(id){sound('no');s.mistakes[id]=(s.mistakes[id]||0)+1}
function enter(n){
 $('#burst').replaceChildren()
 s.step=n;s.playing=false;dragging=null
 Object.assign(s,base)
 s.view=n===0||n===4?'wide':'side'
 s.d=[0,300,400,100,0][n]
 info()
 show(['ready','drag','sum','transfer','lab'][n])
}
function show(phase){
 s.phase=phase;let controls='',wrong=false;deck.classList.toggle('ticket',phase==='ticket')
 const times=metrics(),question='<em>整列火车</em>过桥，需要多少秒？'
 if(['ready','running','paused'].includes(phase)){
  const run=s.playing,ini=phase==='ready'
  controls=rows(act(button('play',run?'暂停':ini?'发车':'继续',run?'pause':'play','primary','id="go"'),reset()),slider(0,s.B,'拖动滑块，观察火车')+times)
  ui(question,ini?'点发车，看看车头到对岸时，车尾在哪里。':run?'盯住最后一节车厢，别让它溜出视线！':'拖动火车，找一找车头到达对岸的时刻。',controls,ini?'start':phase==='running'&&s.d===0?'run':null)
 }else if(['look','oops','aha'].includes(phase)){
  const good=phase==='aha';wrong=phase==='oops'
  controls=rows(times,act(reset(),...(good?[next('动手量一量')]:[button('passed','过完了'),button('stay','还没有')])))
  ui('车头到了，<em>整列车</em>都过桥了吗？',good?'你看到了！还有一个车身留在桥上。':wrong?'再看看桥上的红色标记，车尾在哪里？':'车头到对岸了。这时候能停表吗？',controls,phase,wrong)
 }else if(phase==='drag'){
  controls='<div class="row weigh">'+act(reset(),button('less','后退','back','mini','aria-label="后退 10 米"'),button('more','前进','next','mini','aria-label="前进 10 米"'))+slider(300,450,'向右拖动，让车尾对准出口')+metrics(false)+button('check','检查','check','primary')+'</div>'
  ui('让<em>车尾</em>刚好对准桥的出口','拖动火车，或点箭头每次移动 10 米。',controls,'drag')
 }else if(phase==='match'){
  controls=rows(formula('又走了 <b>100 米</b>，刚好一个车长'),act(reset(),next('去算时间')))
  ui('车尾到了，<em>整列车</em>过桥了！','刚才车头和车尾一起向前走了 100 米。',controls,'match')
 }else if(['sum','sumBad'].includes(phase)){
  wrong=phase==='sumBad'
  controls=rows(formula('300 米 <span class="slot">？</span> 100 米'),choose(['＋','－','×']))
  ui('怎样算出<em>车头走过的路程</em>？',wrong?'把蓝色和黄色的两段路接起来，应该用什么符号？':'先走完桥长，再走一个车长。该用什么符号？',controls,'sum',wrong)
 }else if(phase==='op'){
  controls=rows(formula('400 米 <span class="slot">？</span> 20 米/秒'),choose(['×','÷','－']))
  ui('300 ＋ 100 ＝ <em>400 米</em>','每秒走 20 米，求时间该怎么算？',controls,'op')
 }else if(['time','timeBad'].includes(phase)){
  wrong=phase==='timeBad'
  controls=rows(formula('400 ÷ 20 ＝ <span class="slot">？ 秒</span>'),choose([5,15,20],' 秒'))
  ui('整列火车过桥，要用<em>几秒</em>？',wrong?'把两段时间加起来。先走 15 秒，再走 5 秒。':'你找对了算法！400 里面有几个 20？',controls,wrong?null:'divide',wrong)
 }else if(phase==='answer'){
  controls=rows(formula('（300 ＋ 100）÷ 20 ＝ <b>20 秒</b>'),act(button('replay','看回放','redo'),next('接受挑战')))
  ui('过完桥，一共用了<em>20 秒</em>','车头走了桥长和车长。15 秒加 5 秒，正好 20 秒。',controls,'answer')
 }else if(phase==='replay'){
  ui('看车头走过的<em>两段路</em>','4 倍速回放，计时器显示实际行驶时间。',rows(times,act(button('answer','结束回放'),next('接受挑战'))))
 }else if(phase==='transfer'||phase==='transferHint'){
  wrong=phase==='transferHint'
  controls=rows(formula(wrong?'（300 － 100）÷ 20':'车尾上桥 → 车头离桥'),choose([10,15,20],' 秒'))
  ui('整列车<em>都在桥上</em>有多久？',wrong?'车头已经走了 100 米。离出口还剩多少米？':'从车尾刚上桥，到车头刚要离桥，猜猜有几秒？',controls,phase,wrong)
 }else if(phase==='verifying'){
  ui('验证一下，<em>只看车头</em>','车尾上桥时开始计时。等车头到达出口就停表。',rows(times,act(button('play',s.playing?'暂停':'继续',s.playing?'pause':'play','primary'),button('toend','看结果'))))
 }else if(phase==='finish'){
  controls=rows(formula('（300 － 100）÷ 20 ＝ <b>10 秒</b>'),act(button('verify','再验证','redo'),next('领车票','ticket')))
  ui('整列车都在桥上，刚好<em>10 秒</em>','车尾刚上桥，车头离出口只剩 200 米。',controls,'proof')
 }else if(phase==='ticket'){
  let n=s.done.length
  controls=rows('<div class="pass"><div class="stub">'+icon('train')+'<b>探险车票</b><small>MATH · 001</small></div><div class="journey"><span>整列车过桥 <b>20 秒</b></span><span>全车在桥上 <b>10 秒</b></span></div><div class="stamp">'+(n===4?'全程通关':n+' / 4 站')+'</div></div>',act(button('review',Object.keys(s.mistakes).length?'再练易错题':n<4?'继续闯关':'再来一次','redo'),button('lab','自由实验','flask','primary')))
  ui(n===4?'恭喜你，<em>小小列车长</em>！':'拿到<em>挑战车票</em>啦！','先定开始和结束的时刻，再盯住同一个点。',controls,'finish')
 }else if(phase==='lab'||phase==='labEnd'){
  let end=phase==='labEnd'
  const knob=(id,t,min,max,step,u)=>'<label><span>'+t+'<b id="val'+id+'">'+s[id]+u+'</b></span><input type="range" data-prop="'+id+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+s[id]+'" aria-label="'+t+'"></label>'
  controls=rows('<div class="inputBox">'+knob('L','车长',80,140,20,' 米')+knob('B','桥长',240,400,20,' 米')+knob('V','速度',10,30,5,' 米/秒')+'</div>',act(button('play',s.playing?'暂停':end?'重播':s.d?'继续':'发车',s.playing?'pause':'play','primary'),reset(),button('leave','回课堂')))
  ui(end?'整列车过桥'+(Number.isInteger((s.B+s.L)/s.V)?'用了':'约用')+' <em>'+secs((s.B+s.L)/s.V)+' 秒</em>':'换个条件，<em>再发车</em>试试',end?'（'+s.B+' ＋ '+s.L+'）÷ '+s.V+' '+(Number.isInteger((s.B+s.L)/s.V)?'＝':'≈')+' '+secs((s.B+s.L)/s.V)+' 秒':'改变一个条件，先猜时间，再发车验证。',controls,s.d||s.playing?null:'lab')
  labTime()
 }
}
function secs(t){return +t.toFixed(2)}
function labTime(){
 if(s.step===4&&s.phase==='lab'&&s.d>0)hint('已用 '+(s.d/s.V).toFixed(1)+' 秒　·　已行驶 '+rnd(s.d)+' 米')
}
function check(){
 if(s.d===400){s.d=400;success(1);show('match')}
 else{let far=s.d>400;miss(1);hint(far?'车尾超过出口了，往回挪一点。':'车尾还在桥上，再往右挪一挪。',true);say(far?'far':'near')}
}
function select(v){
 if(s.phase.startsWith('sum')){
  if(v==='＋'){sound('yes');show('op')}
  else{miss(2);show('sumBad')}
 }else if(s.phase==='op'){
  if(v==='÷'){sound('yes');show('time')}
  else{miss(2);hint('要找 400 米里有几个 20 米。再想想用哪种运算。',true);say('op')}
 }else if(s.phase.startsWith('time')){
  if(v==='20'){s.d=400;success(2);show('answer')}
  else{miss(2);s.d=v==='15'?300:400;show('timeBad');if(v==='15'){hint('15 秒时，车尾还在桥上。再走 100 米需要几秒？',true);say('short')}else{hint('5 秒只能走 100 米。别忘了还有 300 米桥长。',true);say('op')}}
 }else if(s.phase.startsWith('transfer')){
  if(v==='10'){sound('yes');verify()}
  else{miss(3);show('transferHint')}
 }
}
function stop(){
 s.playing=false
 if(s.step===0){s.d=300;sound('stop');show('look')}
 else if(s.step===2){s.d=400;show('answer')}
 else if(s.step===3){s.d=300;success(3);show('finish')}
 else if(s.step===4){s.d=s.B+s.L;sound('yes');show('labEnd')}
}
function verify(){s.playing=true;s.d=100;silent();arm();show('verifying')}
function play(){
 if(s.phase==='labEnd')s.d=0
 s.playing=!s.playing
 if(!s.d&&s.playing)sound('horn')
 if(s.step===0)show(s.playing?'running':'paused')
 else if(s.step===3)show('verifying')
 else if(s.step===4)show('lab')
}
function rewind(val,final,snap=false){
 s.playing=false
 if(s.step===0){
  s.d=clamp(val,0,300)
  if(final&&s.d===0){s.phase='ready';$('#go').innerHTML=icon('play')+'发车';hint('点发车，看看车头到对岸时，车尾在哪里。')}
  if(final&&s.d>=299){stop();return}
  if(!$('#scrub')){show('paused')}
  else if(s.phase==='running'){s.phase='paused';$('#go').innerHTML=icon('play')+'继续';hint('再往右拖，看看车头到对岸时车尾在哪里。')}
  else if(s.d>0){$('#go').innerHTML=icon('play')+'继续';hint('再往右拖，看看车头到对岸时车尾在哪里。')}
 }else if(s.step===1){
  s.d=clamp(rnd(val),300,450)
  if(final&&snap&&Math.abs(s.d-400)<=(innerWidth<700?8:4))s.d=400
  if(s.d===400)hint('车尾对齐了！点检查，看看走了多少米。')
  else hint(s.d>400?'开过头了，试着往左挪。':'向右拖动，让车尾对准出口。')
 }
 motion();dirty=true
}
let saved=null
function laboratory(){
 if(s.step!==4){
  saved={...s,playing:false}
  if(s.phase==='running')saved.phase='paused'
  if(s.phase==='replay'){saved.phase='answer';saved.d=400}
  enter(4)
 }else{
  if(!saved)return enter(0)
  let elapsed=s.time
  s={...saved,time:elapsed};saved=null;info();show(s.phase)
 }
}
function action(b){
 let {act:a,index,view,val,name}=b.dataset
 if(!['sound','toggle'].includes(a))arm()
 if(!['toggle','sound','play'].includes(a))sound('tap')
 switch(a){
  case 'step':enter(+index);break
  case 'cam':s.view=view;renderUI();paint();break
  case 'lab':case 'leave':laboratory();break
  case 'next':enter(s.step+1);break
  case 'reset':enter(s.step);break
  case 'play':play();break
  case 'passed':miss(0);show('oops');break
  case 'stay':success(0,false);show('aha');break
  case 'check':check();break
  case 'more':rewind(s.d+10,true);break
  case 'less':rewind(s.d-10,true);break
  case 'pick':select(val);break
  case 'replay':s.playing=true;s.d=0;show('replay');break
  case 'answer':case 'toend':stop();break
  case 'verify':verify();break
  case 'ticket':show('ticket');break
  case 'review':{
   let key=Object.keys(s.mistakes).sort((a,b)=>s.mistakes[b]-s.mistakes[a])[0]
   if(key!==undefined){delete s.mistakes[key];enter(+key)}
   else{let n=[0,1,2,3].find(n=>!s.done.includes(n));if(n===undefined)s.done=[];enter(n||0)}
   break
  }
  case 'full':if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen?.().catch(()=>{});break
  case 'sound':$('#options').hidden=!$('#options').hidden;b.setAttribute('aria-expanded',!$('#options').hidden);break
  case 'toggle':set(name);audioUI();break
  case 'voice':if(!options.voice){set('voice');audioUI()}speak(currentVoice);break
 }
}
function closeOpts(){$('#options').hidden=true;$('#sound').setAttribute('aria-expanded','false')}
document.addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(!e.target.closest('#options,#sound'))closeOpts()
 if(b)action(b)
})
document.addEventListener('fullscreenchange',()=>$('#full').innerHTML=icon(document.fullscreenElement?'shrink':'full'))
if(!document.fullscreenEnabled)$('#full').hidden=true
let fineKeys=false
document.addEventListener('pointerdown',()=>fineKeys=false)
document.addEventListener('input',e=>{
 const el=e.target
 if(el.id==='scrub'){arm();rewind(+el.value,false);return}
 const id=el.dataset.prop
 if(id){
  s.playing=false;s.phase='lab';s[id]=+el.value;s.d=0;bars();info()
  $('#val'+id).textContent=s[id]+(id==='V'?' 米/秒':' 米')
  $('#title').innerHTML='换个条件，<em>再发车</em>试试'
  hint('调整好了！猜一猜，这次要用几秒？')
  $('[data-act="play"]').innerHTML=icon('play')+'发车';dirty=true
 }
})
document.addEventListener('change',e=>{if(e.target.id==='scrub')rewind(+e.target.value,true,!fineKeys)})
const touch=$('#touch')
function canDrag(){return s.step===0&&['ready','running','paused'].includes(s.phase)||s.phase==='drag'}
touch.addEventListener('pointerdown',e=>{
 if(!canDrag()||!geom||dragging)return
 arm();touch.setPointerCapture(e.pointerId)
 if(dirty)paint()
 dragging={x:e.clientX,d:s.d,ratio:s.L/(geom.nose[0]-geom.tail[0]),id:e.pointerId}
 if(s.playing){s.playing=false;show('paused')}
})
function move(e,finish=false){
 if(!dragging||dragging.id!==e.pointerId)return
 let v=dragging.d+(e.clientX-dragging.x)*dragging.ratio
 rewind(v,finish,true)
 if(finish)dragging=null
}
touch.addEventListener('pointermove',e=>move(e))
touch.addEventListener('pointerup',e=>move(e,true))
touch.addEventListener('pointercancel',()=>dragging=null)
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){closeOpts();return}
 if(e.target.matches('input')){fineKeys=true;return}
 if(canDrag()&&['ArrowLeft','ArrowRight'].includes(e.key)){
  e.preventDefault();arm();rewind(s.d+(e.key==='ArrowRight'?10:-10),true)
 }else if(e.code==='Space'&&!e.target.closest('button')&&$('[data-act="play"]')){e.preventDefault();arm();play()}
})
function paint(){
 geom=flat?centerFlat():scene.draw({d:s.d,view:s.view,L:s.L,B:s.B,time:reduced?1.6:s.time+1.6})
 const html=overlay(geom,s,null,flat)
 if(html!==lastSvg){marks.innerHTML=html;lastSvg=html}
 touch.style.cursor=canDrag()?'grab':'default'
 dirty=false
}
function tick(t){
 let dt=Math.min((t-prev)/1000,.12);prev=t
 if(document.hidden)return
 if(s.playing||s.phase==='intro')s.time+=dt
 if(s.playing){
  let end=[300,400,400,300,s.B+s.L][s.step]
  s.d=Math.min(end,s.d+dt*s.V*(s.phase==='replay'?4:1))
  if((cool-=dt)<=0){cool=.53;sound('roll')}
  if(s.d>=end)stop()
  else{motion();labTime()}
  dirty=true
 }
 if(dirty)paint()
}
document.addEventListener('visibilitychange',()=>{if(document.hidden){silent();if(s.playing){if(s.phase==='replay')stop();else play()}}prev=performance.now()})
window.addEventListener('resize',()=>dirty=true)
foo.addEventListener('webglcontextrestored',()=>dirty=true)
document.addEventListener('visibilitychange',()=>dirty=true)
$$('i[data-i]').forEach(i=>i.outerHTML=icon(i.dataset.i))
audioUI();enter(0);first=false;paint()
if(scene)scene.renderer.setAnimationLoop(tick)
else requestAnimationFrame(function loop(t){tick(t);requestAnimationFrame(loop)})
if(debug){
 window.preview=(n,v,d)=>{enter(n);s.view=v;s.d=d;if(n===0&&d>=300)stop();renderUI();paint()}
 window.inspectState=()=>({...s,geom:{tail:geom.tail,nose:geom.nose,end:geom.end},metrics:scene?.renderer.info.render})
}
