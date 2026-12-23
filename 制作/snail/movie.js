import {paint} from './scene'
import {trace,well} from './model'
const starts=[0,7,15,22,30,37,45,52.5]
const lines=[
 ['蜗牛第几天能爬出井口？','井深 7 米','白天爬 3 米','晚上滑 2 米'],
 ['先看第一天','从井底出发','白天　0 ＋ 3 ＝ 3','夜晚　3 − 2 ＝ 1'],
 ['过了一天一夜','白天爬 3 米','晚上滑 2 米','3 − 2 ＝ 1（米）'],
 ['每晚停在哪里？','第 1 夜　1 米','第 2 夜　2 米','第 3 夜　3 米','第 4 夜　4 米'],
 ['第 5 天，向上爬！','从 4 米出发','白天爬 3 米','4 ＋ 3 ＝ 7（米）'],
 ['到了井口，还会滑吗？','第 5 天','已到井口','只爬，不滑！'],
 ['留出最后一个白天','最后爬 3 米','7 − 3 ＝ 4（米）','前面用 4 天 4 夜'],
 ['小蜗牛爬出来啦！','前面 4 天 4 夜','再加 1 个白天','4 ＋ 1 ＝ 5（天）']
]
const a=trace(well), $=s=>document.querySelector(s)
let last='',scene
window.frame=t=>{
 const i=starts.findLastIndex(s=>t>=s)
 const moves=[7.8,11.6,22.2,23.5,24.9,26.1,27.45,28.65,31.4]
 const k=moves.filter((s,j)=>t>=s+(j===8?3.6:j<2?2:.97)).length
 const f=Math.min(1,Math.max(0,(t-moves[k])/(k===8?3.6:k<2?2:.97)))||0
 const dark=f>0?k%2===1:k>0&&k%2===0
 const key=[i,k,dark].join('-')
 if(last!==key){
  scene=paint($('#field'),well,a,k,i>=6)
  scene.lighting(dark)
  if(k===9)scene.celebrate()
  $('#board').innerHTML='<b>'+lines[i].slice(1,i===3?Math.max(2,1+Math.floor(k/2)):i===1?k+2:undefined).join('</b><b>')+'</b>'
  $('h1').innerText=lines[i][0]
  $('footer').innerText=voice['film'+(i+1)]
  last=key
 }
 if(k<9)scene.place(a[k].h+(a[k+1].h-a[k].h)*(.5-.5*Math.cos(Math.PI*f)),Math.sin(f*Math.PI*6))
}
