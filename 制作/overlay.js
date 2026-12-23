const ink='#163b60',gold='#ffcf38',teal='#087961',red='#c43821',w='#fff'
const round=Math.round
export function overlay(m,state,mode,flat){
 let {x,len,p,nose,tail,start,end}=m
 let s='',W=innerWidth,H=innerHeight,mobile=W<700||H<500,f=mobile?12:W<1050?15:17
 const {view,step,B,L,d,phase}=state
 let compact=W<620,offset=Math.max(28,Math.min(79,W*.052,H*.076)),height=mobile?24:36
 const ln=(x,y,u,v,c,l=3,stroke='')=>'<path d="M'+x+' '+y+'L'+u+' '+v+'" stroke="'+c+'" stroke-width="'+l+'" fill="none" stroke-linecap="round" '+stroke+'/>'
 function pill(a,b,str,bg,fg,ct=0){
  let len=Array.from(str).reduce((n,c)=>n+(/[0-9. ]/.test(c)?.62:1),0),width=ct||round(len*f+f*1.75)
  a=Math.max(width/2+5,Math.min(W-width/2-5,a))
  return '<g transform="translate('+round(a)+' '+round(b)+')"><rect x="'+(-width/2)+'" y="'+(-height/2+3)+'" width="'+width+'" height="'+height+'" rx="'+height/2+'" fill="#06284940"/><rect x="'+(-width/2)+'" y="'+(-height/2)+'" width="'+width+'" height="'+height+'" rx="'+height/2+'" fill="'+bg+'" stroke="#fff" stroke-width="1.4"/><text dominant-baseline="central" text-anchor="middle" font-weight="850" font-size="'+f+'" y="-1" fill="'+fg+'">'+str+'</text></g>'
 }
 function span(a,b,str,bg,fg,color=bg,offsetY=offset){
  let [l,y]=a,[r,z]=b
  y+=offsetY;z+=offsetY
  if(l>r||l>W-5||r<5)return
  for(let [c,t] of [['#18344a90',5],[color,2.8]]){
   s+=ln(l,y,r,z,c,t)+ln(l,y-7,l,y+7,c,t)+ln(r,z-7,r,z+7,c,t)
  }
  s+=pill((l+r)/2,(y+z)/2,str,bg,fg)
 }
 function pin(pt,str,bg=ink,above=true,dx=0){
  let [a,b]=pt
  if(a<1||a>W-1)return
  let y=above?b-Math.min(W*.067+41,H*.18):b+offset
  if(view==='ride'&&above)y=b-Math.min(W*.12+25,H*.211)
  s+=ln(a,b,a+dx,y,w,4,'stroke-dasharray="6 5"')+ln(a,b,a+dx,y,bg,2,'stroke-dasharray="6 5"')+'<circle cx="'+a+'" cy="'+b+'" r="5" fill="'+bg+'" stroke="white" stroke-width="2"/>'
  s+=pill(a+dx,y,str,bg,w)
 }
 if(flat){
  let ax=start[0], ay=start[1], ex=end[0],width=nose[0]-tail[0],h=Math.min(width*.27,51)
  s+='<rect y="'+ay+'" width="100%" height="100%" fill="#36baca"/><rect y="'+ay+'" width="'+ax+'" height="100%" fill="#8cbc46"/><rect x="'+ex+'" y="'+ay+'" width="100%" height="100%" fill="#8cbc46"/>'
  for(let i=0;i<=6;i++)s+=ln(ax+(ex-ax)*i/6,ay,ax+(ex-ax)*i/6,ay+140,'#edba8e',12)
  s+=ln(0,ay,W,ay,ink,8)
  for(let i=0;i<3;i++){
   let a=tail[0]+width*i/3
   s+='<rect x="'+a+'" y="'+(ay-h)+'" rx="5" width="'+(width/3-1)+'" height="'+(h-3)+'" fill="#d43226"/>'+ln(a+5,ay-h*.69,a+width/3-6,ay-h*.69,'#fff6c2',h*.25)
   for(let q of [.2,.8])s+='<circle cx="'+(a+width*q/3)+'" cy="'+(ay-5)+'" r="'+h*.16+'" fill="'+ink+'"/>'
  }
 }
 const a=compact?'':'车长 ',b=compact?'':'桥长 '
 if(view==='ride'&&!flat&& !['look','oops','aha','drag'].includes(phase)){
  span(tail,nose,'车长 '+L+' 米',gold,ink,gold,offset)
  if(Math.abs(end[0]-W/2)<W*.45 && d>=B-L)pin(end,'出口',teal,true)
  return s
 }
 if(step===0){
  if(phase==='look'||phase==='oops'||phase==='aha'){
   if(phase!=='look')span(tail,nose,'还差 '+L+' 米',gold,ink)
   pin(tail,'车尾',red);pin(nose,'车头',ink)
   s+=pill(end[0],end[1]+offset+(phase==='look'?0:height+4),'出口',ink,w)
  }else{
   if(d<1){span(tail,nose,a+L+' 米',gold,ink);span(start,end,b+B+' 米',ink,w,w)}
   else{
    span(start,end,b+B+' 米',ink,w,w)
    if(!compact)pin(tail,'车尾',red)
   }
  }
 }else if(step===1){
  pin(tail,'车尾',red)
  if(phase==='match'){
   pin(nose,'车头')
   span(start,end,B+' 米',ink,w,w)
   span(end,nose,L+' 米',gold,ink)
  }else{
   let e=end[0],u=end[1]
   s+=ln(e,u-offset*.7,e,u+offset,ink,6)+ln(e,u-offset*.7,e,u+offset,gold,3,'stroke-dasharray="6 5"')
   s+=pill(e,u+offset,'出口',ink,w)
   let delta=B+L-d
   if(Math.abs(e-tail[0])>4){
    s+=ln(tail[0],tail[1]+11,e,u+11,gold,4)
    if(W>1000&&Math.abs(delta)>=70)s+=pill((e+tail[0])/2,u+39,Math.abs(round(delta))+' 米',gold,ink)
   }
  }
 }else if(step===2){
  span(start,end,B+' 米',ink,w,w)
  if(d>B+(compact?52:29))span(end,nose,round(d-B)+' 米',gold,ink)
  pin(nose,'车头')
  if(phase==='sumBad'||phase==='timeBad')pin(tail,'车尾',red)
 }else if(step===3){
  let from=p(-15+len,0,0)
  span(start,from,L+' 米',gold,ink)
  span(from,end,phase==='transfer'?'？ 米':(B-L)+' 米',ink,w,w)
  pin(nose,'车头')
  if(phase!=='verifying')pin(tail,'车尾',red)
 }else{
  if(d===0)span(tail,nose,a+L+' 米',gold,ink)
  span(start,end,b+B+' 米',ink,w,w)
  if(d>B+(compact?52:29))span(end,nose,round(d-B)+' 米',gold,ink)
  if(d>0)pin(tail,'车尾',red)
 }
 return s
}
