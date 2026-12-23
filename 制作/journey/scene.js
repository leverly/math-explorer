import {paintKit,boat,rider,pedal} from './actors'
import {position,format,end,actors} from './model.mjs'

function track(width, upper, lower, size, finish) {
  const top = upper-size*.3, bottom=lower+size*.22
  const stripes=Array.from({length:Math.ceil(width/46)},(_,i)=>
    `<rect x="${46*i}" y="-2" width="23" height="8" fill="#fff6e6"/>`).join('')
  const curb=y=>`<g transform="translate(0 ${y})"><rect y="-2" width="${width}" height="8" fill="#df4c36"/>${stripes}</g>`
  const mid=(upper+lower)*.5
  return `
    <rect y="${top-4}" width="${width}" height="${bottom-top+19}" fill="#657830" opacity=".5"/>
    <rect y="${top}" width="${width}" height="${bottom-top}" fill="url(#road)"/>
    ${upper===lower?'':`<path d="M0 ${mid}h${width}" stroke="white" stroke-width="4" stroke-dasharray="32 23" opacity=".8"/>`}
    ${curb(top)}${curb(bottom)}
    ${finish?`<rect x="${finish}" width="22" y="${top-2}" height="${bottom-top+8}" fill="url(#checks)"/>
    <path d="M${finish} ${top}V${top-size*.77}" stroke="#1f4057" stroke-width="5"/>
    <g transform="translate(${finish} ${top-size*.79}) scale(${Math.max(.4,size/150)})">
      <rect x="-4" width="80" height="45" rx="7" fill="#1c3951" stroke="white" stroke-width="3"/>
      <text x="36" y="31" fill="white" text-anchor="middle" font-size="24">终点</text>
    </g>`:''}`
}

function arrow(x,y,dir,d) {
  return `<g transform="translate(${x} ${y}) scale(${dir*d} ${d})" fill="#ffdd43" stroke="#744014" stroke-width="2.6" stroke-linejoin="round">
    <path d="M7 0l14-14H1l-14 14 14 14h20Z" transform="rotate(180)"/>
    <path d="M34 0l14-14H28L14 0l14 14h20Z" transform="rotate(180)"/>
  </g>`
}

const tint = ['#cb3d1a','#1058a8']
function gauge(x1,x2,base,upper,lower,label,width,font,success) {
  const boxWidth = label.length*.64*font+font*1.85
  const center=Math.min(width-boxWidth/2-3,Math.max(boxWidth/2+3,(x1+x2)/2))
  const points=[x1,x2].map((x,i)=>{
    const top=i?upper:lower
    return `<path d="M${x} ${top}V${base}" stroke="white" stroke-width="5" opacity=".9"/>
      <path d="M${x} ${top}V${base}" stroke="${tint[i]}" stroke-width="2.8" stroke-dasharray="5 4"/>
      <circle cx="${x}" cy="${top}" r="5.5" fill="${tint[i]}" stroke="white" stroke-width="2"/>`
  }).join('')
  return `${points}
    <path d="M${x1} ${base}H${x2} M${x1} ${base-8}v16M${x2} ${base-8}v16" fill="none" stroke="#4b4c35" stroke-width="7" stroke-linecap="round"/>
    <path d="M${x1} ${base}H${x2} M${x1} ${base-8}v16M${x2} ${base-8}v16" fill="none" stroke="#ffdf48" stroke-width="3.5" stroke-linecap="round"/>
    <g transform="translate(${center} ${base})">
      <rect x="${-boxWidth/2}" y="${-font}" width="${boxWidth}" height="${2*font}" rx="${font}" fill="${success?'#057259':'#153650'}" stroke="white" stroke-width="2"/>
      <text fill="white" text-anchor="middle" font-size="${font}" dy=".36em">${label}</text>
    </g>`
}

export function makeScene(field,c,cover=false) {
  const w=field.clientWidth,h=field.clientHeight
  const svg=field.querySelector('svg')
  const font=Math.max(13,Math.min(23,w*.016+3,h*.064))
  const compact=w<620
  const sea=c.sea
  const low=h*(sea && c.toward ? .68 : cover ? .854 : .75)
  const label=field.querySelector('#readout')
  const clearTop=label ? label.offsetTop+label.offsetHeight+10 : 0
  const maxSize=c.toward ? Math.min(w*(compact?.233:.176),h*(sea?.58:.4)) :
    Math.min(w*(compact?.175:.135),(low-clearTop)/(sea?1.43:2.28))
  const size=cover?(sea?340:218):Math.max(28,maxSize)
  const scale=size/(sea?215:150)
  const high=c.toward ? low : low-size*(sea ? .48 : cover ? .34 : 1.17)
  const pad=size+(compact?10:w*.023)
  const right=c.toward?w-pad:w-Math.max(w*.092,40)
  const extent=c.finish||Math.max(c.gap,c.gap+(c.toward?0:c.blue*end(c)))
  const unit=(right-pad)/extent
  const x=meters=>pad+meters*unit
  const finish=c.finish?x(c.finish):0
  const back=sea?'':track(w,high,low,size,cover?0:finish)
  const base=h-.5*font-11
  const names=actors(c)
  svg.setAttribute('viewBox',`0 0 ${w} ${h}`)
  const startLine=!cover&&!sea&&!c.toward?
    `<path d="M${x(c.gap)} ${high-size*.27}V${low+size*.21}" stroke="#c4e8ff" stroke-dasharray="6 5" stroke-width="4" opacity=".9"/>`:''
  const exitLine=sea&&finish?
    `<path d="M${finish} ${high-size*.45}V${low+size*.1}" stroke="white" stroke-dasharray="7 5" stroke-width="4"/>
    <text x="${finish}" y="${high-size*.5}" text-anchor="middle" font-size="${font}" fill="#103452" stroke="white" stroke-width="4" paint-order="stroke">出口</text>`:''
  svg.innerHTML=paintKit()+back+startLine+exitLine+`
    <g id="paths"></g>
    <g id="second">${sea?boat(false,c.toward):rider(false)}</g>
    <g id="first">${sea?boat(true,c.toward):rider(true)}</g>
    <g id="directions"></g><g id="gauge"></g>`
  const first=svg.querySelector('#first'),second=svg.querySelector('#second')
  const marks=svg.querySelector('#gauge'),paths=svg.querySelector('#paths'),arrows=svg.querySelector('#directions')
  const y1=low-32*scale
  const y2=high-32*scale
  function move(time) {
    const {a,b,x:ax,y:bx,remaining,together}=position(c,time)
    const left=cover?(sea?w*.385:w*.405):x(ax)
    const rightX=cover?(sea?w*.615:w*.78):x(bx)
    first.setAttribute('transform',`translate(${left} ${low}) scale(${scale})`)
    second.setAttribute('transform',`translate(${rightX} ${high}) scale(${c.toward?-scale:scale} ${scale})`)
    if(!sea){pedal(first,a);pedal(second,b+7)}
    if(cover)return
    const caption = together ? (c.toward?'相遇 · 0 米':'追上 · 0 米') :
      (time===0 ? '相距 ':'还差 ')+format(remaining)+' 米'
    marks.innerHTML=gauge(left,rightX,base-10,y2,y1,caption,w,font,together)
    const dir=c.toward?-1:1
    const arrowSize=Math.max(.4,Math.min(1.15,scale*1.1))
    const offset=arrowSize*57
    arrows.innerHTML= (rightX-left>offset*(c.toward?2.9:1.4)?arrow(left+offset,y1-size*.12,1,arrowSize):'')+
      (c.blue>0 && (c.toward ? rightX-left>offset*2.9:rightX+offset+18<(finish||w))?arrow(rightX+dir*offset,y2-size*.12,dir,arrowSize):'')
    paths.innerHTML=[a,b].map((distance,i)=>{
      if(distance<=0)return ''
      const start=i?x(c.gap):x(0)
      const target=i?rightX:left
      const line=(i?high:low)+Math.min(17,size*.11)
      return `<path d="M${start} ${line}H${target}" fill="none" stroke="white" stroke-width="8" stroke-linecap="round"/>
        <path d="M${start} ${line}H${target}" stroke="${tint[i]}" stroke-width="5" stroke-linecap="round"/>
        <circle cx="${start}" cy="${line}" r="5" fill="white" stroke="${tint[i]}" stroke-width="3"/>`
    }).join('')
    svg.setAttribute('aria-label',`${names[0]}走了${format(a)}米，${names[1]}走了${format(b)}米，间隔${format(remaining)}米`)
  }
  return move
}
