// The classroom owns the scene. This player only advances the conversation.
// A muted or unavailable recording falls back to a reading interval.
const $ = selector => document.querySelector(selector)
const keeper = `<svg class="guest" aria-hidden="true" viewBox="0 0 100 100">
 <g stroke="#54332a" stroke-width="2.5" stroke-linejoin="round">
 <path fill="#208677" d="M11 99Q19 66 50 70Q84 69 89 99"/>
 <path fill="#ffe6b0" d="M28 80L50 96L72 80"/>
 <circle fill="#c57d3f" cx="50" cy="52" r="37"/>
 <path fill="#ffc54e" d="M20 30Q24 3 42 6L57 6Q78 3 81 32"/>
 <path fill="#cd482b" d="M21 24Q50 16 79 24L81 34L19 34Z"/>
 <ellipse fill="#ffda6b" cx="50" cy="34" rx="48" ry="8"/>
 <path d="M14 33Q45 27 86 33" stroke="#dfa03e" fill="none"/>
 <ellipse fill="#ffe1af" stroke="none" cx="50" cy="71" rx="23" ry="15"/>
 <path d="M44 66Q50 63 56 66Q50 76 44 66Z" fill="#432527"/>
 <path d="M43 76Q50 83 57 76" fill="none" stroke-linecap="round"/>
 ${[32,68].map(x=>`<ellipse fill="#31252a" cx="${x}" cy="54" rx="3.6" ry="5"/><circle fill="white" stroke="none" cx="${x+1}" cy="52" r="1.7"/>`).join('')}
 </g></svg>`
const snail = '<svg class="guest" aria-hidden="true" viewBox="-90 -130 185 160"><use href="#snail"/></svg>'

export function speaker(key, name='农场主') {
 const talk=$('.talk')
 talk.querySelector('.guest')?.remove()
 const farmer=key?.startsWith('keeper'), little=key?.startsWith('little')
 $('#hint').dataset.who=farmer?name:little?'小蜗牛':key?.startsWith('fox')?'小狐狸':''
 if (farmer||little) talk.insertAdjacentHTML('afterbegin',farmer?keeper:snail)
}

// Display the two records together so the discrepancy survives a skipped line.
export function records(a,b,focus=0){
 return '<div class="ledger">'+[a,b].map(([label,line,value],i)=>
  `<div class="slip ${focus===i+1?'lit':''}"><small>${label}</small><span>${line}</span><b>${value}</b></div>`
 ).join('<i>?</i>')+'</div>'
}

export function opening({lines, keys, icon, speak, speaking, frame}) {
 let index=-1, playing=false, finished=false, timer
 const key=()=>keys[index]
 const active=()=>index>=0
 const last=()=>index===keys.length-1
 function stop(){
  clearTimeout(timer)
  if(active())speak(null)
  playing=false
  index=-1
 }
 function play(i){
  clearTimeout(timer)
  playing=true
  finished=false
  index=i
  frame(i,key(),lines[key()])
 }
 function read(){
  if(!playing)return
  const k=key()
  speak(k)
  const began=performance.now()
  const duration=Math.max(2100,lines[k].length*178)
  function finish(){
   if(!playing||k!==key())return
   if(speaking() && performance.now()-began<duration+12000){
    timer=setTimeout(finish,120)
   }else if(!last())play(index+1)
   else{
    playing=false
    finished=true
    updateButton()
   }
  }
  timer=setTimeout(finish,duration)
 }
 function label(){
  if(!active())return icon('play')+'播放故事'
  if(playing)return icon('pause')+'暂停'
  return finished?icon('redo')+'重播':icon('play')+'继续'
 }
 function updateButton(){
  const button=$('#deck [data-act="listen"]')
  if(button)button.innerHTML=label()
 }
 function pause(){
  clearTimeout(timer)
  playing=false
  speak(null)
  updateButton()
 }
 function toggle(){
  if(playing)return pause()
  play(!active()||finished?0:index)
 }
 function step(){
  if(!last())play(index+1)
 }
 function progress(){
  return active()?`<span class="cueNum">${index+1} / ${keys.length}</span> `:''
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing)pause()})
 return {active, last, key, play, step, pause, stop, toggle, read, label, progress}
}
