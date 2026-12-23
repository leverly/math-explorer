import {setup} from './scene'
const w=document.querySelector('#render'),s=setup(w),out=document.querySelector('#output'),ctx=out.getContext('2d')
const ink='#102f50',yell='#ffda49',white='#fff',water='#149080', orange='#dd4919'
const clamp=v=>Math.max(0,Math.min(1,v)),ease=v=>clamp(v)**2*(3-2*clamp(v))
function line(a,b,c,d,col,lw=4,dash=[]){ctx.strokeStyle=col;ctx.lineWidth=lw;ctx.setLineDash(dash);ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(c,d);ctx.stroke();ctx.setLineDash([])}
function rect(x,y,w,h,col,rad=24){
 ctx.fillStyle=col;ctx.beginPath();ctx.roundRect(x-w/2,y-h/2,w,h,rad);ctx.fill()
}
function label(t,x,y,size=28,col=ink,bg,bold=800){
 ctx.textBaseline='middle';ctx.textAlign='center'
 ctx.font=bold+' '+size+'px "PingFang SC", "Microsoft Yahei",sans-serif'
 if(bg){let wid=ctx.measureText(t).width+size*1.53;rect(x,y+3,wid,size*1.78,'#102f5025');rect(x,y,wid,size*1.78,bg)}
 ctx.fillStyle=col;ctx.fillText(t,x,y+1)
}
function pin([x,y],t,col=ink,dy=125){
 line(x,y+5,x,y-dy,white,6,[6,4])
 line(x,y+5,x,y-dy,col,3,[6,4])
 rect(x,y,14,14,white);rect(x,y,9,9,col)
 label(t,x,y-dy,21,white,col)
}
function ruler(a,b,y,t,c){
 for(let color of ['#122a43dd',c]){
  line(a,y,b,y,color,color===c?5:9)
  for(let x of [a,b])line(x,y-9,x,y+9,color,color===c?5:9)
 }
 label(t,(a+b)/2,y,22,ink,c)
}
const sub=[[.28,'小小列车长，请看！'],[2.31,'一列 100 米长的火车'],[4.6,'要通过一座 300 米长的大桥。'],[8,''],[8.4,'车头刚上桥，开始计时！'],[11.22,'火车每秒行驶 20 米。'],[14.06,''],[14.56,'有人说，300 除以 20，'],[17.53,'15 秒就能过完桥。'],[19.61,'真的是这样吗？'],[21.6,''],[23.39,'停！车头到了对岸。'],[26.11,'再看车尾，你发现什么了？'],[29.28,''],[30.05,'最后一节车厢还在桥上！'],[32.96,'车尾和出口之间，正好差了一个车身。'],[36.9,''],[37.24,'再开 5 秒。'],[41.65,'看！车尾也到出口了。'],[44.59,'跟着车头看全程。'],[46.7,'先走 300 米，再走 100 米，'],[49.44,'一共 400 米。'],[51.64,'400 除以 20，答案是 20 秒。'],[55.42,'下一次，你来当列车长！'],[58.34,'']]
window.frame=t=>{
 let d=t<8.4?0:t<23.4?(t-8.4)*20:t<37.2?300:t<42.2?300+(t-37.2)*20:400, custom=null,view='wide'
 // Maintain a fixed reference during timed segments. Only zoom when the train is still.
 if(t<8.4){
  let k=ease((t-.5)/7.6)
  custom={center:-13.4+14.2*k,width:31+24.8*k,dist:38+16*k,yaw:.24-.166*k,pitch:.158-.021*k,rail:.56-.015*k}
 }else if(t>=23.4){
  let k=ease((t-23.8)/5.9)*(1-ease((t-42.3)/4.25))
  custom={center:.8+14.2*k,width:55.8-26*k,dist:54-15*k,yaw:.074-.054*k,pitch:.137-.052*k,rail:.545+.03*k}
 }
 let {nose,tail,start,end,p}=s.draw({d,view,time:1.6+d/20,custom})
 const bg=ctx.createLinearGradient(0,0,0,720);bg.addColorStop(0,'#63c3f9');bg.addColorStop(.52,'#f2feff');bg.addColorStop(1,'#a3e6ed')
 ctx.fillStyle=bg;ctx.fillRect(0,0,1280,720);ctx.drawImage(w,0,0,1280,720)
 let shade=ctx.createLinearGradient(0,545,0,720);shade.addColorStop(0,'#12314c00');shade.addColorStop(1,'#072744b0');ctx.fillStyle=shade;ctx.fillRect(0,545,1280,175)
 label('数学探险号   /   火车过桥',164,45,20,white,ink)
 if(t<8.4){
  label('整列火车过桥，要用几秒？',640,124,42,ink,'#fffcf3f5')
  if(t>2.3)ruler(tail[0],nose[0],531,'车长 100 米',yell)
  if(t>5.8)ruler(start[0],end[0],531,'桥长 300 米','#86f3e3')
 }else{
  label((d/20).toFixed(1)+' 秒',1169,50,29,ink,yell)
  if(t<23.4){
   if(t<14.52)label('速度   20 米 / 秒',640,106,32,ink,white)
   else label('300 ÷ 20 = 15（秒）？',640,106,35,ink,white)
   if(view==='wide')ruler(start[0],end[0],513,'桥长 300 米','#9affe5')
  }else if(t<37.2){
   label(t<30?'整列车都过桥了吗？':'车尾还差一个车长',640,99,36,ink,white)
   pin(nose,'出口',ink,150)
   if(t>26)pin(tail,'车尾',orange,150)
   if(t>=30)ruler(tail[0],end[0],526,'还差 100 米',yell)
  }else if(t<44.2){
   label('再走 100 米   ÷   每秒 20 米   =   5 秒',640,105,30,ink,white)
   pin(tail,'车尾',orange,147)
   line(end[0],end[1]-97,end[0],end[1]+69,white,5,[9,7])
   label('出口',end[0],end[1]+92,22,white,ink)
  }else{
   if(t<51.6)label(t<46.7?'车头一共走了多远？':t<48.11?'300 米':t<49.3?'300 米 + 100 米':'300 米 + 100 米 = 400 米',640,113,36,ink,white)
   else {
    label('（300 + 100）÷ 20 = 20（秒）',640,110,37,ink,yell)
    label('过桥时间 =（桥长 + 车长）÷ 速度',640,189,22,white,ink)
   }
   pin(end,'车尾',orange,104);pin(nose,'车头',ink,104)
   if(t>46.64)ruler(start[0],end[0],477,'300 米','#9affe5')
   if(t>48.15)ruler(end[0],nose[0],477,'100 米',yell)
  }
 }
 let caption=sub.filter(([x])=>x<=t).at(-1)?.[1]
 if(caption)label(caption,640,637,31,white,'#0a2647e8',700)
 return out.toDataURL('image/jpeg',.94).split(',')[1]
}
