import { makeScene } from './scene'
import { meeting, pursuit, position, format } from './model.mjs'

const sea = MOVIE==='meeting'
const config=sea?meeting:pursuit
const field=document.querySelector('#field')
const captions = sea ? [
  '保温箱还能撑 7 分钟', '原地等，7 分钟够吗？','换个办法 · 一起出发',
  '第 1 分钟 · 从两头靠近','速度和　200 ＋ 100 = 300（米/分）',
  '相遇时间　1800 ÷ 300 = 6（分）','相遇点　1200 ＋ 600 = 1800（米）','电池送到！还剩 1 分钟'
] : [
  '蓝队离终点还有 720 米','1 分钟，红队能追上吗？','蓝队也在向前骑',
  '速度差　240 − 180 = 60（米/分）','每分钟追回 60 米','追上时间　240 ÷ 60 = 4（分）',
  '前轮同时压线　960 − 720 = 240（米）','刚好追上，平局！'
]
const ranges=sea?[[0,0],[0,7],[0,0],[0,1],[1,2],[2,6],[6,6],[6,6]] :
  [[0,0],[0,1],[1,1],[1,1],[1,3],[3,4],[4,4],[4,4]]
let last,move
window.showCover=()=>{
  document.body.className='cover'
  makeScene(field,config,true)(0)
}
window.drawFrame=(index,fraction)=>{
  const c=sea&&index===1?{...config,blue:0}:config
  if(last!==index){
    document.querySelector('h1').textContent=captions[index]
    document.querySelector('footer').textContent=script['film'+(index+1)]
    move=makeScene(field,c)
    last=index
  }
  const [start,finish]=ranges[index]
  const t=format(start+(finish-start)*Math.min(1,Math.max(0,(fraction-.1)/.7)))
  const {a,b}=position(c,t)
  document.querySelector('aside').innerHTML='<span>'+t+' 分</span><b>红 '+format(a)+' 米</b><b>蓝 '+format(b)+' 米</b>'
  move(t)
  return index+':'+t
}
