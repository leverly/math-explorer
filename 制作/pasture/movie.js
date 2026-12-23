import {setup} from './scene'
const can=document.querySelector('#world'),world=setup(can)
const page=document.querySelector('#out'),ctx=page.getContext('2d')
const bg=new Image()
bg.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(document.querySelector('svg').outerHTML.replace('width="100%" height="100%"','width="1280" height="720"'))
window.ready=bg.decode()
const times=[0,7,15,22,30,37,45,52.5,62]
const captions=[
 ['一片牧场，每天都长出一样多的草。','5 头牛，能吃几天？'],
 ['1 头牛 1 天吃的草，算 1 份。','8 头牛吃 4 天，共吃 32 份。'],
 ['从同样的草量开始。','6 头牛吃 6 天，共吃 36 份。'],
 ['原来的草一样多。','第二次多吃的 4 份，就是多出的 2 天里新长的草。'],
 ['把 4 份草平均分给这两天。','4 除以 2，每天长 2 份。'],
 ['从 32 份里，减掉 4 天新长的 8 份。','原来有 24 份草。'],
 ['让 2 头牛吃新长的草。','剩下 3 头牛，每天吃掉 3 份原来的草。'],
 ['24 除以 3，正好 8 天。','看，5 头牛吃了 40 份，草刚好吃完！']
]
const ink='#183750',mint='#00785f',tan='#a14e08',gold='#ffce49'
function text(str,x,y,size,color=ink){
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='900 '+size+'px "PingFang SC", sans-serif';ctx.fillStyle=color
 ctx.fillText(str,x,y)
}
function box(x,y,w,h,c,r=16){
 ctx.beginPath();ctx.roundRect(x-w/2,y-h/2,w,h,r);ctx.fillStyle=c;ctx.fill()
}
function pill(str,x,y,size,bg='#fffdf2',fg=ink,pad=26){
 ctx.font='900 '+size+'px "PingFang SC", sans-serif'
 let w=ctx.measureText(str).width+pad*2,h=size*1.75
 box(x,y,w,h,bg,h/2);text(str,x,y+1,size,fg)
}
const clamp=n=>Math.max(0,Math.min(1,n))
let prevKey=''
window.frame=t=>{
 const k=times.findIndex(u=>u>t)-1,dt=t-times[k],p=dt/(times[k+1]-times[k])
 const things=[]
 function add(type,x,y,width,height,opts={}){things.push({type,x,y,width,height,...opts})}
 function herd(n,y,size=156,step=160,bite=0){
  for(let i=0;i<n;i++)add(i%3===1?'caramel':'cow',640+(i-(n-1)/2)*step,y,size,size,{angle:(i<(n/2)?1:-1)*.39,bite})
 }
 const days=k===1?4:k===2?6:8,N=k===1?8:k===2?6:5
 const moment=Math.min(days,Math.max(0,(p-.075)*days/.78)),d=Math.floor(moment)
 let title=['5 头牛能吃几天？','第一次  ·  放 8 头牛','第二次  ·  放 6 头牛','为什么多吃了 4 份？','草每天长几份？','原来有多少草？','5 头牛分成两组','5 头牛，正好吃 8 天'][k]
 let desc=['8 头吃 4 天    /    6 头吃 6 天','8 × 4 = 32（份）','6 × 6 = 36（份）','36 − 32 = 4（份）     6 − 4 = 2（天）','4 ÷ 2 = 2（份 / 天）','32 − 2 × 4 = 24（份）','5 − 2 = 3（份 / 天）','24 ÷ 3 = 8（天）'][k]
 if(k===0){
  add('cow',294,499,339,303,{hop:Math.sin(Math.PI*clamp((dt-1.1)/.71))})
  add('caramel',984,500,316,278,{bite:Math.sin(Math.PI*clamp((dt-3)/1.9))})
  add('turf',640,507,355,222,{fill:.6+.4*clamp(dt/2.6)})
 }else if(k===1||k===2||k===7){
  herd(N,373,Math.min(192,1096/N),Math.min(183,1100/N),Math.sin(Math.PI*(moment-d))**4*.97)
  add('turf',642,552,352,173,{fill:1-moment/days})
 }else if(k===4){
  for(let i=0;i<4;i++){
   const progress=clamp((dt-.35-i*.69)/.53),u=progress*progress*(3-2*progress)
   add('turf',405+i*156+((i%2)*428+320+Math.floor(i/2)*151-405-i*156)*u,315+149*u,153,91,{hop:Math.sin(Math.PI*u)})
  }
 }else if(k===5){
  add('cow',267,473,190,200);add('caramel',1013,473,190,200)
  add('turf',640,397,354,187,{fill:1-clamp((dt-1)/4)*.25})
 }else if(k===6){
  for(let i=0;i<5;i++)add(i%2?'caramel':'cow',210+185*i+(i>=2?109:0),444,198,191,{angle:(i>1?-1:1)*.38,hop:Math.sin(Math.PI*clamp((dt-.53*i)/.58))})
 }
 const key=JSON.stringify(things)
 if(prevKey!==key){
  world.draw(1280,720,things)
  ctx.drawImage(bg,0,0,1280,720);ctx.drawImage(can,0,0,1280,720)
  ctx.save()
  window.layer=ctx.getImageData(0,0,1280,720)
  ctx.restore()
  prevKey=key
 }else ctx.putImageData(window.layer,0,0)
 pill('数学探险号   /   牛吃草问题',158,43,19,ink,'white',18)
 text(title,640,78,50);pill(desc,640,152,31,gold)
 if(k===1||k===2||k===7){
  pill('第 '+d+' 天',311,493,28)
  pill('共吃 '+d*N+' 份',970,493,28,mint,'white')
 }else if(k===3){
  box(640,393,856,324,'#fffdf3',29)
  for(let i=0;i<2;i++){
   let y=279+134*i
   text(i?'6 头 × 6 天  =  36 份':'8 头 × 4 天  =  32 份',461,y,28)
   for(let j=0;j<(i?36:32);j++)box(291+j*20,y+53,18,52,j<32?(dt>2.2?'#c1dad6':mint):gold,4)
  }
  if(dt>2.2)pill('多长 2 天',831,283,25,ink,'white')
  if(dt>3.7)text('+ 4 份',968,412,24,tan)
 }else if(k===4){
  for(let i=0;i<2;i++)pill('第 '+(i+5)+' 天'+(dt>=3.1?'   ·   2 份':''),396+428*i,512,29,mint,'white')
 }else if(k===5){
  box(640,472,507,95,'#fffcf2')
  box(584,472,337,65,mint);text('原有 24 份',584,473,26,'white')
  box(812,472,112,65,gold);text('新长 8 份',812,473,21)
 }else if(k===6){
  pill('吃新草  ·  2 头',306,506,27,mint,'white');pill('吃原有的草  ·  3 头',876,506,27)
 }else if(!k)pill('每天长出的草一样多',640,553,26,mint,'white')
 pill(captions[k][+(p>[.54,.5,.39,.29,.5,.54,.37,.4][k])],640,642,32,ink,'white')
 ctx.fillStyle=gold;ctx.fillRect(0,712,1280*t/62,8)
 return page.toDataURL('image/jpeg',.944).split(',')[1]
}
