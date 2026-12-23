import { homeLink } from '../course-home'
import { icon } from '../snail/icons'
import { arm, prefs, fx, speak, toggle, stop } from '../snail/audio'
import { meeting, pursuit, relay, drift, gain, duration, end, position, format, minutes, actors } from './model.mjs'
import { makeScene } from './scene'

const sea = COURSE === 'meeting'
const main = sea ? meeting : pursuit
const challenge = sea ? relay : drift
const chapters = ['真实情境','大胆猜想','亲手操作','发现规律','抽象公式','迁移挑战']
const completed = new Set()
const $ = selector => document.querySelector(selector)
const field = $('#field'), deck = $('#deck'), readout = $('#readout')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
let state, saved, guess, forecast, currentClip, paint, frame
let playing = false

const btn = (action,text,kind='pale',symbol='',value='') =>
  `<button class="${kind}" data-act="${action}" data-v="${value}">${icon(symbol)}${text}</button>`
const next = text => btn('next',text+icon('next'),'primary')
const note = (text,sub='') => `<div class="note"><b>${text}</b><span>${sub}</span></div>`
const entry = (name,unit='分钟') => `<label><input id="number" aria-label="${name}" placeholder="？" maxlength="4" autocomplete="off" inputmode="numeric"> ${unit}</label>`+btn('submit','确认','primary','check')
const choices = (values, action='answer') => {
  if(!state.order) {
    const order = [...values]
    for(let i=order.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1))
      ;[order[i],order[j]]=[order[j],order[i]]
    }
    state.order=order
  }
  return state.order.map(v=>btn(action,v,'option','',v)).join('')
}
function pause(){
  cancelAnimationFrame(frame)
  playing=false
}
function open(step,phase='',time=0,config=main){
  pause()
  state={step,phase,time,c:config}
  render(true)
}
function visit(step){
  saved=null
  if(step===4)return open(4,'still',1,{...main,blue:0})
  if(step===5)return open(5,'op',1)
  if(step===6)return sea?open(6,'transfer',0,relay):open(6,'equal',0,{...pursuit,blue:240})
  open(step)
}
function advance(){
  const {step,phase}=state
  if(step===4 && phase==='still'){
    open(4,'compare')
    return play()
  }
  if(step===6 && phase==='same')return open(6,'transfer',0,drift)
  completed.add(step)
  visit(step+1)
}
function navigation() {
  const {step}=state
  $('nav').innerHTML=chapters.map((name,i)=>{
    const done=completed.has(i+1), now=i+1===step
    return `<button class="${done?'done ':''}${now?'now':''}" ${now?'aria-current="step"':''} data-act="nav" data-v="${i+1}"><span>${done?icon('check'):i+1}</span>${name}</button>`
  }).join('')
  const lab=step?'自由实验':'返回课堂'
  $('#lab').innerHTML=icon(step?'flask':'back')+'<span>'+lab+'</span>'
  $('#lab').setAttribute('aria-label',lab)
}

function facts(c) {
  const [first,second]=actors(c)
  return `<div class="pill"><span>${icon('ruler')} 起初 ${c.gap} 米</span><i></i>
    <span class="red">${first} ${c.red} <small>米/分</small> →</span><i></i>
    <span class="blue">${second} ${c.blue?c.blue+' <small>米/分</small> '+(c.toward?'←':'→'):'原地等'}</span></div>`
}
function present(title,hint,clip,info,buttons,visual='') {
  currentClip=clip
  $('h1').innerHTML=title
  $('#hint').textContent=hint
  $('#hint').className=''
  readout.innerHTML=visual
  $('#facts').innerHTML=facts(state.c)
  if(state.step===0 && document.activeElement?.closest('#sliders')){
    deck.querySelector('.controls').innerHTML=buttons
  }else{
    deck.innerHTML='<div class="group">'+info+'<div class="group controls">'+buttons+'</div></div>'
  }
}
const dialogue = (red,blue) => `<div class="dialogue">
  ${btn('radio',red,'','sound','radioRed')}${btn('radio',blue,'','sound','radioBlue')}</div>`
const panel = html => '<div class="panel">'+html+'</div>'
const telemetry = '<div class="panel telemetry"></div>'
function clock(){
  const {c,time,step}=state
  const m=position(c,time)
  const display=$('.telemetry')
  if(display){
    let status=''
    if(c.limit){
      const charged=m.together && (step!==3 || state.phase==='success')
      status=charged?'已接电':'电量 '+format(Math.max(0,c.limit-time))+' 分'
    }
    if(c.finish)status='蓝距'+(c.sea?'出口 ':'终点 ')+format(c.finish-m.y)+' 米'
    display.innerHTML=`<b>${icon('clock')}${minutes(m.t)}</b><b class="red">红 ${format(m.a)} 米</b><b class="blue">蓝 ${format(m.b)} 米</b>${status?'<b>'+status+'</b>':''}`
  }
  const slider=$('#timeline')
  if(slider){
    slider.value=time
    slider.setAttribute('aria-valuetext',minutes(time))
  }
  const playButton=$('[data-act="play"]')
  if(playButton){
    const replay=time>=end(c)
    playButton.innerHTML=icon(playing?'pause':replay?'redo':'play')+(playing?'暂停':replay?'重播':'播放')
  }
  if(step===0){
    let message = '改变起点间隔或速度，再看两者之间的距离。'
    const closing=gain(c)
    if(time>0){
      if(m.together)message=minutes(m.t)+' 时'+(c.toward?'相遇':'追上')+'。每分钟缩短 '+closing+' 米。'
      else if(closing===0)message='两人一样快，始终相距 '+c.gap+' 米，追不上。'
      else if(closing<0)message='后面更慢，间隔每分钟增加 '+(-closing)+' 米，追不上。'
      else message='间隔每分钟缩短 '+closing+' 米。'
    }
    $('#hint').textContent=message
  }
  paint?.(time)
}
function seek(t){
  state.time=position(state.c,t).t
  clock()
}
function playback(){
  return btn('back','退 1 分')+btn('play','播放','pale','play')+btn('step','进 1 分')
}
function finishMotion(){
  pause()
  const {step,phase,c}=state
  seek(endTime())
  if(step===1)return open(1,'crisis',state.time,c)
  if(step===4)return open(4,'rule',1)
  if(step===5)return open(5,'proof',duration(main))
  if(phase==='equalRun')return open(6,'same',state.time,c)
  if(phase==='verify'){
    completed.add(6)
    fx('finish')
    return open(6,'finish',duration(c),c)
  }
  fx('pick')
}
function endTime(){
  if(state.step===4 || (state.step===1&&!sea))return 1
  return end(state.c)
}
function play(){
  if(playing){
    pause()
    clock()
    return
  }
  if(state.time>=endTime())seek(0)
  playing=true
  const start=performance.now(),offset=state.time
  const demo=state.step===1
  const speed=demo ? (sea?970:4600) : state.step===4?1800:Math.min(1200,11000/endTime())
  const run=now=>{
    const value=offset+(now-start)/speed
    if(value>=endTime()){
      // Keep the last frame visible until the dispatcher's question ends.
      if(demo && $('.listen.playing') && now-start<11000){
        if(state.time!==endTime())seek(endTime())
        frame=requestAnimationFrame(run)
        return
      }
      return finishMotion()
    }
    seek(reduced.matches?Math.floor(value*2)/2:Math.floor(value*100)/100)
    frame=requestAnimationFrame(run)
  }
  frame=requestAnimationFrame(run)
}

function intro(){
  const {phase}=state
  if(phase==='demo'){
    return present(sea?'原地等，<em>还来得及吗</em>？':'骑完 240 米，<em>追上了吗</em>？',
      sea?'蓝船停下。看着电量，红艇能赶到吗？':'看清蓝队的位置，它也在向前骑。','wait',
      note(sea?'方案一 · 原地等':'比赛回放 · 第 1 分钟'),btn('play','暂停','pale','pause')+btn('skip','看结果','primary'),telemetry)
  }
  if(phase==='crisis'){
    return present(sea?'电用完了，<em>还差 400 米</em>！':'一分钟后，<em>还差 180 米</em>！',
      sea?'模拟结束。救护船提议：“要是我们一开始也迎上去呢？”':'红队刚到蓝队的出发线，蓝队又骑了 180 米。到终点时，红队能反超吗？','crisis',
      note(sea?'换个方案 · 两船同时出发':'蓝队离终点还剩 540 米',sea?'蓝船每分钟能开 100 米。':'红队能在冲线前反超吗？'),
      btn('demo','再看一次','pale','redo')+next(sea?'试试迎上去':'我来预测'),telemetry)
  }
  if(sea){
    present('能在<em>断电前</em>送到电池吗？','小海龟的保温箱只剩 7 分钟的电。调度员，出发前先模拟一下！','intro',
      note('海湾救援 · 航线模拟','两船在同一条航线上，红艇带着备用电池。'),
      btn('demo','试试原地等','pale','play')+next('迎上去试试'),
      dialogue('我带电池，等我！','只剩 7 分钟了！'))
  }else{
    present('最后 720 米，<em>谁先冲线</em>？','蓝队领先 240 米，离终点还有 720 米。红队更快，你来当裁判！','intro',
      note('山谷骑行赛 · 最后直道','从现在开始计时，两队保持各自的速度。'),
      btn('demo','看第 1 分钟','pale','play')+next('我来预测'),
      dialogue('我 1 分钟就能追上！','我一直领先，赢定了！'))
  }
}
function predict(){
  if(state.phase==='idea'){
    return present(sea?'相遇点在<em>哪里</em>？':'你看好<em>谁</em>？',
      sea?'两船同时出发。猜猜相遇点偏向哪一头？':'从这一段开始计时。两辆车的前轮，谁先碰线？','idea',
      note('我猜 '+guess+' 分钟'+(sea?'相遇':'追上')),choices(sea?['靠红艇起点','正中间','靠蓝船起点']:['红队先到','同时冲线','蓝队先到'],'forecast'))
  }
  present(sea?'迎面开，<em>几分钟</em>能相遇？':'从本段起点算，<em>几分钟</em>追上？',
    sea?'两船同时出发，相向行驶。先选或填一个时间。':'红队从落后 240 米的那一刻开始追。选或填一个时间。','guess',
    note('先记下你的想法'),choices(sea?['5 分钟','6 分钟','9 分钟']:['1 分钟','3 分钟','4 分钟'],'guess')+entry('猜测的分钟数'))
}
function experiment(){
  if(state.phase==='referee'){
    return present('终点定格，<em>请你判罚</em>','看两只前轮的最前端，谁先碰到终点线？','referee',
      note('终点裁判 · 第 4 分钟'),choices(['红队赢','平局','蓝队赢'],'verdict'),telemetry)
  }
  if(state.phase==='waiting'){
    return present('如果<em>原地等</em>呢？','同一时刻出发，蓝船原地等，7 分钟后还差 400 米。','replay',
      note('方案一 · 电量用完了','红艇开了 1400 米。'),btn('return','回看交接','primary','back'),telemetry)
  }
  if(state.phase==='success'){
    const result=sea?'靠蓝船起点':'同时冲线'
    const compare=guess?'你猜 '+guess+' 分钟'+(forecast?'，'+forecast:'')+'。':''
    return present(sea?'电池接上了！<em>还剩 1 分钟</em>':'前轮同时压线，<em>平局</em>！',
      compare+'实测 '+duration(main)+' 分钟，'+result+'。','success',
      note(sea?'两船在距红艇起点 1200 米处相遇':'红队刚追上，比赛就结束了',sea?'红艇走 1200 米，蓝船走 600 米。':'红队骑 960 米，蓝队骑 720 米。'),
      (sea?btn('waiting','如果原地等？'):'')+btn('repeat','再试一次','pale','redo')+next('找规律'),telemetry)
  }
  const range=`<label class="timeline">${guess?'我猜 '+guess+' 分钟':'拖动时间'}<input id="timeline" aria-label="拖动时间" type="range" min="0" max="${duration(main)}" step=".01" value="0"></label>`
  present(sea?'两船<em>什么时候</em>能交接？':'前轮<em>什么时候</em>对齐？',
    sea?'拖动时间或逐分前进，两个船头的定位点重合时，交接电池。':'拖动时间或逐分前进，两只前轮最前端对齐时，按下判定。','start',
    range,playback()+btn('judge',sea?'交接电池':'判定追上','primary','check'),telemetry)
}
function discovery(){
  const {phase}=state
  if(phase==='still'){
    present('第 1 分钟，<em>蓝方停下</em>会怎样？',
      sea?'蓝船原地等，只有红艇走了 200 米。间隔少了多少？':'假如蓝队停下，红队骑 240 米，刚好追上。','compare',
      note(sea?'间隔从 1800 米变成 1600 米':'间隔从 240 米变成 0 米','保持红方速度不变，再看同一分钟。'),
      next(sea?'让蓝船迎上来':'让蓝队继续骑'),telemetry)
  }else if(phase==='compare'){
    present('再看<em>同一分钟</em>','仔细看两段路。',null,note('两边都动起来了'),btn('skip','看结果','primary'),telemetry)
  }else if(phase==='rule'){
    present('第 1 分钟，间隔<em>缩短了多少</em>？',
      sea?'红艇开了 200 米，蓝船迎上来 100 米。':'红队骑了 240 米，蓝队也向前骑了 180 米。','rule',
      note(sea?'1800 米 → 1500 米':'240 米 → 180 米','比较开始和结束时的间隔。'),
      choices(sea?['100 米','200 米','300 米']:['60 米','180 米','420 米']),telemetry)
  }else{
    present(sea?'相向而行，<em>从两头缩短</em>':'同向追赶，<em>多骑的才算</em>',
      sea?'两段路都用来缩短间隔。每分钟靠近 300 米。':'蓝队向前的 180 米，红队也得骑。多出的 60 米才是追回的路。','why',
      note(sea?'每分钟缩短 300 米':'每分钟追回 60 米',sea?'两边走的路合起来看。':'把两段路的起点对齐，比一比。'),
      btn('repeat','再比一次','pale','redo')+next('列算式'),diagram())
  }
}
function diagram(){
  return sea ? panel('<div class="sum"><b>→ 200 米</b><b>100 米 ←</b></div>') :
    panel('<div class="diff"><b>红 240 米 →</b><b>蓝 180 米 →</b><span>多 60</span></div>')
}
function formula(){
  const expr=sea?'200 ＋ 100':'240 − 180'
  const speed=sea?'速度和':'速度差'
  const rate=gain(main)
  const total=main.gap+' ÷ '+rate+' = '+duration(main)+'（分）'
  if(state.phase==='op'){
    present('每分钟靠近多少米，用<em>哪个符号</em>？',sea?'两船迎面开，哪两段要合起来？':'比一比两人每分钟骑的路，红队多骑多少？','op',
      note(main.red+'　？　'+main.blue+'　＝　'+rate+'（米/分）'),choices(['＋','−','×','÷']),diagram())
  }else if(state.phase==='time'){
    present('起点间隔里有<em>几个 '+rate+' 米</em>？','每分钟缩短 '+rate+' 米。请算出'+(sea?'相遇':'追上')+'时间。','time',
      note(main.gap+' ÷ '+rate+' = ？（分）',speed+' = '+expr+' = '+rate+'（米/分）'),entry('算出的分钟数'),panel(expr+' = '+rate+'（米/分）'))
  }else if(state.phase==='proof'){
    present((sea?'相遇':'追上')+'时间 = 起点间隔 ÷ <em>'+speed+'</em>',
      sea?'两段路相加，刚好填满原来的间隔。':'红队多骑的路，刚好等于起初落后的距离。','proof',
      note(total,expr+' = '+rate+'（米/分）'),btn('verify','回放验证','pale','play')+next('挑战新情境'),
      panel(sea?'<b class="red">1200</b> ＋ <b class="blue">600</b> = 1800（米）':'<b class="red">960</b> − <b class="blue">720</b> = 240（米）'))
  }else{
    present(total,'用两段实际路程检验结果。',null,note('每分钟缩短 '+rate+' 米'),btn('skip','看结果','primary'),telemetry)
  }
}
function transfer(){
  const {phase}=state
  if(phase==='equal'){
    return present('蓝队提速，<em>还能追上吗</em>？','蓝队提到每分钟 240 米，红队保持原速。','transfer',
      note('两队现在一样快','蓝队仍领先 240 米，距终点 720 米。'),choices(['能追上','追不上']))
  }
  if(phase==='same'){
    return present('一样快，<em>差距不变</em>','两队每分钟都骑 240 米。蓝队冲线时，仍领先 240 米。','same',
      note('速度差为 0','后面速度更快，才有机会追上。'),next('去海湾救援'),telemetry)
  }
  if(phase==='transfer'){
    return present(sea?'绿道交旗，<em>几分钟</em>相遇？':'无人艇漂走了！<em>几分钟</em>追上？',
      sea?'两队从绿道两端同时相向骑行。队长想把交接台摆在正中间。':'无人艇顺流向右漂。救援艇在后方 360 米处出发，同向追赶。',sea?'transfer':'boat',
      note(sea?'两端相距 1500 米':'救援艇距出口 600 米','先算时间，再确定位置。'),entry('挑战所需分钟数'))
  }
  if(phase==='location'){
    return present(sea?'交接台离<em>红队起点</em>多少米？':'追上时，离<em>出口</em>还有多远？',
      sea?'两队都骑了 5 分钟。想一想，交接台应该放在哪里？':'救援艇从距出口 600 米处出发。3 分钟后追上无人艇。','location',
      note(sea?'从红队起点量起':'从追上地点量到出口'),entry('剩余或行驶的米数','米'))
  }
  if(phase==='finish'){
    return present(sea?'队旗交到了！<em>偏向蓝队一侧</em>':'拦住了！<em>还剩 60 米</em>',
      sea?'180 × 5 = 900（米），比中点远 150 米。':'600 − 180 × 3 = 60（米），在出口前追上了。','finish',
      note(sea?'1500 ÷ (180 ＋ 120) = 5（分）':'360 ÷ (180 − 60) = 3（分）'),
      btn('film','动画回顾','primary','play')+btn('restart','复练','pale','redo')+homeLink('pale'),telemetry)
  }
  present('看看<em>实际位置</em>','观察两条轨迹和剩余间隔。',null,note('播放验证'),btn('skip','看结果','primary'),telemetry)
}
function lab(){
  const {c}=state
  const sliders=[['gap','间隔',60,2400,60],['red','红速',20,320,20],['blue','蓝速',0,320,20]]
  const html=sliders.map(([key,title,min,max,step])=>
    `<label><span>${title} <output id="out-${key}">${c[key]}</output></span><input type="range" data-key="${key}" value="${c[key]}" min="${min}" max="${max}" step="${step}"></label>`).join('')
  present(sea?'两船<em>多久相遇</em>？':'后面的车<em>一定能追上吗</em>？','','lab',
    '<div id="sliders">'+html+'</div>',playback()+btn('reset','归零','primary','redo'),telemetry)
}

function draw(){
  paint=null
  clock()
  paint=makeScene(field,state.c)
  paint(state.time)
}
function render(read=false){
  const previous=document.activeElement?.dataset.act
  document.body.dataset.step=state.step
  document.body.dataset.phase=state.phase
  $('#sky').style.backgroundImage='url("'+(state.c.sea?clips.bay:clips.hills)+'")'
  document.body.classList.toggle('water',state.c.sea)
  navigation()
  ;[lab,intro,predict,experiment,discovery,formula,transfer][state.step]()
  $('.listen').hidden=!currentClip
  draw()
  if(read)speak(currentClip)
  if(previous && document.activeElement===document.body){
    const target=deck.querySelector('[data-act="'+previous+'"]')||deck.querySelector('input,button')
    target?.focus({preventScroll:true})
  }
}
function retry(message,clip='hint'){
  $('#hint').className='try'
  $('#hint').textContent=message
  fx('oops')
  speak(clip)
  const input=$('#number')
  if(input)input.select()
}
function answer(value){
  const {step,phase}=state
  if(step===4){
    if(parseInt(value)!==gain(main))return retry(sea?'从 1800 米到 1500 米，少了多少？':'180 米是还差的距离。用原来的 240 米减去它。')
    fx('check')
    return open(4,'why',1)
  }
  if(step===5){
    if(value!==(sea?'＋':'−'))return retry(sea?'两端都在靠近，两段路要合起来。':'红队只追回了比蓝队多骑的那一段。')
    fx('check')
    return open(5,'time',1)
  }
  if(value!=='追不上')return retry('每分钟两个人都骑 240 米，间隔会变小吗？','transfer')
  open(6,'equalRun',0,{...pursuit,blue:240})
  play()
}
function submit(raw){
  if(!/^[1-9]\d{0,3}$/.test(raw))return retry('请填写 1 到 9999 之间的整数。',null)
  const value=Number(raw)
  const {step,phase}=state
  if(step===2){
    guess=value
    forecast=null
    return open(2,'idea')
  }
  if(step===5){
    if(value!==duration(main))return retry('用起点间隔 '+main.gap+' 米，除以每分钟缩短的 '+gain(main)+' 米。','time')
    fx('check')
    return open(5,'proof',duration(main))
  }
  if(phase==='transfer'){
    if(value!==duration(challenge))return retry(sea?'每分钟从两头靠近，先算 180 ＋ 120。':'每分钟追回 180 − 60 米。想想要追回的距离是多少。',null)
    fx('check')
    return open(6,'location',0,challenge)
  }
  if(value!==(sea?900:60))return retry(sea?'红队每分钟骑 180 米，一共骑了 5 分钟。':'救援艇走了 180 × 3 米。用 600 米减去这段路。','location')
  open(6,'verify',0,challenge)
  play()
}
function judge(){
  pause()
  clock()
  const point=position(main,state.time)
  if(!point.together)return retry('还差 '+format(point.remaining)+' 米。再往前一点，让两个定位点对齐。','early')
  if(!sea)return open(3,'referee',duration(main))
  fx('finish')
  open(3,'success',duration(main))
}
function verdict(value){
  if(value!=='平局')return retry('看两只前轮和终点线之间还有没有空隙。再判一次。','line')
  fx('finish')
  open(3,'success',duration(main))
}
function adjust(delta){
  pause()
  $('#hint').className=''
  if(state.step===3)$('#hint').textContent=sea?'两船的定位点重合时，按交接电池。':'前轮最前端对齐时，按判定追上。'
  seek(state.time+delta)
}
function toggleLab(){
  pause()
  if(saved){
    state=saved
    saved=null
    render(true)
    if(['verify','compare','equalRun'].includes(state.phase))play()
    return
  }
  saved=state
  open(0,'',0,{...main,finish:null,limit:null})
}
function soundMenu(visible){
  const box=$('#soundbox')
  box.hidden=!visible
  $('[data-act="sound"]').setAttribute('aria-expanded',String(visible))
  if(!visible)return
  box.innerHTML=Object.entries({voice:'自动讲解',music:'背景音乐',fx:'提示音'}).map(([key,title])=>
    btn('toggle',title+'<span>'+(prefs[key]?'开':'关')+'</span>',prefs[key]?'on':'','',key)).join('')
}
function full(){
  const root=document.documentElement
  if(document.fullscreenElement)return document.exitFullscreen()
  if(root.requestFullscreen)return root.requestFullscreen()
  if(document.webkitFullscreenElement)return document.webkitExitFullscreen()
  return root.webkitRequestFullscreen?.()
}
const dialog=$('#film'), video=$('video')
const actions={
  nav:value=>visit(Number(value)), next:advance, lab:toggleLab, repeat:()=>visit(state.step),
  demo:()=>{
    open(1,'demo',0,sea?{...meeting,blue:0}:pursuit)
    play()
  },
  guess:value=>submit(String(parseInt(value))),
  forecast:value=>{forecast=value;advance()},
  submit:()=>submit($('#number').value.trim()), answer, verdict,
  waiting:()=>open(3,'waiting',7,{...meeting,blue:0}),
  return:()=>open(3,'success',duration(main)),
  radio:key=>speak(key,true),
  play, skip:finishMotion, judge, step:()=>adjust(1), back:()=>adjust(-1), reset:()=>adjust(-state.time),
  verify:()=>{open(5,'verify');play()},
  restart:()=>{completed.clear();guess=null;forecast=null;visit(1)},
  voice:()=>speak(currentClip,true),
  sound:()=>soundMenu($('#soundbox').hidden),
  toggle:key=>{toggle(key);soundMenu(true)},
  full:()=>full()?.catch(()=>{}),
  film:()=>{
    stop()
    dialog.showModal()
    video.src=clips.film
    video.play().catch(()=>{})
  },
  close:()=>dialog.close()
}
dialog.addEventListener('close',()=>{video.pause();arm()})
document.addEventListener('click',event=>{
  if(!event.target.closest('.tools'))soundMenu(false)
  const button=event.target.closest('button[data-act]')
  if(!button)return
  const {act,v}=button.dataset
  if(act!=='close')arm()
  if(!['voice','film','close','toggle'].includes(act))fx('tap')
  actions[act](v)
})
deck.addEventListener('input',event=>{
  const input=event.target
  if(input.id==='timeline'){
    adjust(Number(input.value)-state.time)
  }else if(input.dataset.key){
    pause()
    state.c[input.dataset.key]=Number(input.value)
    $('#out-'+input.dataset.key).textContent=input.value
    state.time=0
    render()
  }
})
document.addEventListener('keydown',event=>{
  if(event.key==='Escape')soundMenu(false)
  if(dialog.open)return
  if(event.target.id==='number'&&event.key==='Enter'){
    event.preventDefault()
    arm()
    actions.submit()
    return
  }
  if(event.target.closest('input,button,a'))return
  if(![0,3].includes(state.step)||state.phase)return
  const key={'ArrowRight':'step','ArrowLeft':'back',' ':'play'}[event.key]
  if(key){event.preventDefault();arm();actions[key]()}
})
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){
    pause()
    clock()
    stop()
    video.pause()
  }
})
if(!document.documentElement.requestFullscreen&&!document.documentElement.webkitRequestFullscreen)$('[data-act="full"]').hidden=true
document.querySelectorAll('[data-i]').forEach(item=>item.outerHTML=icon(item.dataset.i))
visit(1)
new ResizeObserver(draw).observe(field)
