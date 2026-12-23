const use=(name,x,y,s=1,r=0)=>`<use href="#${name}" transform="translate(${x} ${y}) rotate(${r}) scale(${s})"/>`
const group=(x,y,html)=>`<g transform="translate(${x} ${y})">${html}</g>`
const times=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const label=(x,y,t,color='#fff9dc',size=26)=>`<text x="${x}" y="${y}" font-size="${size}" font-weight="900" text-anchor="middle" fill="${color}">${t}</text>`
function garden(w,x,plant){
 let seed=109
 const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
 const n=Math.ceil(w/140)+6
 let s=''
 for(const side of [-1,1]){
  s+=use('puff',side*w*.4,-80,1.4)+use('puff',side*w*.23,9,.65)
  s+=`<path d="M0 162Q${side*w*.35} -94 ${side*w*.69} -22V225H0" fill="#9ad99b"/>`
 }
 s+=times(n,i=>use('tree',i*140-n*70,156,.38+rnd()*.54))
 s+=`<path d="M-3000 130Q-510 -5 0 145Q550 -24 3000 120V240H-3000" fill="#70be5a"/>`
 s+=times(n*2,i=>`<circle cx="${i*70-n*70}" cy="152" r="${40+rnd()*35}" fill="${rnd()>.5?'#489f56':'#63b649'}"/>`)
 const soil=plant?476:144
 if(plant){
  s+='<rect x="-3000" y="175" width="6000" height="320" fill="#abda53"/><path d="M-3000 250Q-900 150 0 288T3000 220V500H-3000" fill="#c6e960"/>'
  s+=times(n*4,i=>use('daisy',rnd()*w-w/2,225+rnd()*230,.14+rnd()*.22))
 }
 // Roots grow from the grass edge.
 s+=`<path d="M-3000 ${soil+9}H3000V2450H-3000" fill="#995341"/><rect x="-3000" width="6000" y="${soil+5}" height="560" fill="url(#dirt)"/>`
 if(!plant){
  s+=`<path d="M-3000 350Q-950 373-500 334T200 345T1300 337L3000 422V505H-3000" fill="#aa583b" opacity=".17"/>`
  s+=times(n*14,()=>{let px=rnd()*w-w/2,py=189+rnd()*520
   return group(px,py,`<ellipse rx="${rnd()*12+2}" ry="${rnd()*6+1}" transform="rotate(${rnd()*80-40})" fill="${rnd()>.5?'#9d4934':'#ffda92'}" opacity=".31"/>`)})
  for(const side of [-1,1]){
   const root=x+side*370
   s+=`<g transform="translate(${root} 146) scale(${side} 1)" fill="#a55c3a"><path d="M-40 0Q-62 88 41 111Q94 119 115 209Q116 143 75 115Q115 107 162 143Q136 93 56 97Q-8 97-8 0M-31 47Q-59 84-110 78Q-82 97-38 82L-62 145Q-55 126-18 79"/></g>`
   s+=use('carrot',x+side*239,159,1.19,side*12)+use('carrot',x+side*540,149,.8,-side*12)
  }
 }
 s+=group(0,soil,`<path d="M-3000-7H3000V33H-3000" fill="#7c482c" opacity=".35"/><path d="M-3000-21H3000V21H-3000" fill="url(#grass)"/>`+
 times(n*3,i=>`<ellipse cx="${i*47-n*70}" cy="15" rx="33" ry="${11+rnd()*12}" fill="#65ab39"/>`)+
 times(n,i=>use('sprig',i*140-n*70,-6,.4+rnd()*.6)+use('daisy',i*140-n*70+34,-33,.35+rnd()*.45)) )
 for(const side of [-1,1]){
  const edge=x+side*175
  s+=use('sprig',edge,soil-4,1.17)+use('sprig',edge+side*62,soil-6,.98)+use('cap',edge+side*116,soil-5,.9,side*11)+use('cap',edge+side*76,soil,.52,-side*9)+use('daisy',edge,soil-60,.87)
  if(!plant)s+=group(x+side*395,553,'<ellipse rx="144" ry="24" fill="#894230" opacity=".48"/>')+
   use('sprig',x+side*455,554,1.71)+use('cap',x+side*394,555,1.19,-side*8)+use('sprig',x+side*321,557,1.1)+use('daisy',x+side*338,511,.81)
 }
 return s
}
function stone(x,y,w,h){
 return group(x,y,`<rect width="${w}" height="${h}" rx="9" fill="#a27c6c" stroke="#634748" stroke-width="3"/>
 <rect width="${w}" height="${h-7}" rx="8" fill="url(#rock)"/><path d="M7 6H${w-9}" stroke="#fff6dc" stroke-width="4" stroke-linecap="round"/>
 <ellipse cx="13" cy="${h*.53}" rx="6" ry="3" fill="#987460" opacity=".29"/>`)
}
function shaft(plant){
 if(plant)return `<path d="M-16 477Q-27 305-7 94" stroke="#338344" stroke-width="39" fill="none"/><path d="M-23 477Q-34 305-14 94" stroke="#9acc35" stroke-width="14" fill="none"/>`+
 times(4,i=>group(-14,205+i*70,`<g transform="scale(${i%2?1:-1} 1)">${use('blade',0,0,1.5,64)}</g>`))+use('daisy',-33,88,2.93)
 let s=`<rect x="-151" y="112" width="302" height="396" fill="url(#wall)" rx="12"/>`
 s+=times(8,i=>`<path d="M-127 ${135+i*47}h254m-128 0m${i%2?42:-57} 0v46" stroke="#4a3032" stroke-width="3" opacity=".34"/>`)
 for(const side of [-1,1]){
  s+=times(7,i=>stone((side===1?111:-163)-(i%2?3:0),134+i*51,55,52))
  s+=stone(side===1?106:-185,96,80,44)
  s+=use('sprig',side*137,485,.61)
 }
 return s+stone(-166,478,113,38)+stone(-53,478,110,38)+stone(57,478,110,38)+use('sprig',-111,481,.41)+use('sprig',112,481,.38)
}
function ruler(c,parts,offset){
 const d=c.depth, dy=(380-offset)/d
 let s=`<rect x="48" y="${83+offset}" width="59" height="${412-offset}" rx="12" fill="#fff0bd" stroke="#7b4734" stroke-width="4"/>`
 s+=times(d+1,i=>group(0,478-i*dy,`<path d="M48 0h16" stroke="#8b5930" stroke-width="4"/>`+label(84,9,i,'#583923',Math.min(27,dy*.82))))
 if(parts){
  s+=`<rect x="-103" y="98" width="22" height="${dy*3}" rx="9" fill="#ffce38"/>`
  s+=times(4,i=>`<rect x="-103" y="${478-(i+1)*dy+1}" width="22" height="${dy-3}" rx="9" fill="#53e6be"/>`)
 }
 s+=group(0,offset,`<path d="M-106 98H48" stroke="#ffde4c" stroke-width="5" stroke-dasharray="9 5"/>
 <path d="M113 96V18" stroke="#744329" stroke-width="7"/><path d="M115 19h87l-12 21 12 20h-87" fill="#ee4933" stroke="#c0372b" stroke-width="2"/>`+label(152,48,c.plant?'花顶':'井口','#fff',23))
 return s
}
export function paint(field,c,a,k,parts=false,compare=false,meeting=false){
 const svg=field.querySelector('#stage'), handle=field.querySelector('#handle')
 const scale=Math.min(field.clientHeight/540,field.clientWidth/680)
 const w=field.clientWidth/scale, h=field.clientHeight/scale
 const x=-Math.min(w*.197,204), y=(h-540)/2
 // The same mark at 7 m must stay fixed as the rim rises to 8 m.
 const offset=compare&&c.depth===7?47.5:0
 const now=a[k], next=a[k+1],dy=(380-offset)/c.depth
 const night=now.light==='夜晚'
 const scenery=garden(w,x,c.plant)
 const left=w/2+x
 const lightX=left>354? x-Math.min(402,left*.64):x-132
 const weather=(dark)=>meeting&&left<=354?'':use(dark?'moon':'sun',lightX,left>354?23:20,left>354?.92:.54)
 svg.setAttribute('viewBox',`${-w/2} ${-y} ${w} ${h}`)
 svg.innerHTML=`<g id="base" transform="translate(0 ${offset})">${scenery}</g>
 <g id="dusk" opacity="${night?1:0}"><rect x="-3000" width="6000" y="-2300" height="4600" fill="#15205d" opacity=".48"/>${times(16,i=>use('starburst',(i*517)%w-w/2,-24-i%5*21,.42))}</g>
 <g id="weather">${weather(night)}</g>
 <g transform="translate(${x} 0)"><g transform="translate(0 ${offset*478/380}) scale(1 ${1-offset/380})">${shaft(c.plant)}</g>${ruler(c,parts,offset)}
 ${compare&&!offset?'<path d="M-106 145.5H48" stroke="white" stroke-width="3" stroke-dasharray="5 6"/>':''}
 <g id="target"></g><g id="traveler">${use('snail',-28,-3,parts?.61:.87)}
 <path d="M-100 0H42" stroke="#ffde54" stroke-width="5" stroke-linecap="round"/>
 <path d="M32-10L51 0 32 10Z" fill="#ffde54"/></g>
 <g id="sparkles"></g>
 ${meeting?'<use href="#fox" x="-185" y="8" width="86" height="86"/>':''}</g>`
 const traveler=svg.querySelector('#traveler')
 function place(height,walk=0){
  const level=478-dy*height
  traveler.setAttribute('transform',`translate(0 ${level}) scale(${1+walk*.05} ${1-walk*.05})`)
  Object.assign(handle.style,{left:(w/2+x-28)*scale+'px',top:(y+level-43)*scale+'px',width:Math.max(46,142*scale)+'px',height:Math.max(45,104*scale)+'px'})
 }
 place(now.h)
 function goal(){
  if(next)svg.querySelector('#target').innerHTML=group(0,478-next.h*dy,`<rect class="beam" x="-98" y="-6" rx="6" width="138" height="12" fill="${k%2?'#94e5ff':'#ffed63'}"/>
   ${use('starburst',-33,-12,1.2)}`)
 }
 function celebrate(){
  svg.querySelector('#sparkles').innerHTML=times(7,i=>use('starburst',-27+Math.cos(i*.59+3.02)*102,88+offset+Math.sin(i*.59+3.02)*104,.5+i%3*.22))
 }
 function lighting(dark){
  svg.querySelector('#weather').innerHTML=weather(dark)
  svg.querySelector('#dusk').setAttribute('opacity',dark?1:0)
  document.body.classList.toggle('night',dark)
 }
 const board=field.querySelector('#board')
 const bw=Math.min(394,w*.37)
 Object.assign(board.style,{width:bw*scale+'px',left:(w/2+x+209)*scale+'px',fontSize:Math.min(31,bw*.09)*scale+'px'})
 if(w>1080)board.style.left=(w/2+x+Math.min(w*.26,360))*scale+'px'
 return {place,dy:dy*scale,goal,celebrate,lighting}
}
