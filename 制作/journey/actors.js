const red = ['#ff5232','#b32628','#ff9566']
const blue = ['#1786f4','#1448ab','#68d2ff']

export function paintKit() {
  const ramp = (id,colors) => '<linearGradient x2="0" y2="1" id="'+id+'">'+
    colors.map((color,i)=>'<stop offset="'+i/(colors.length-1)+'" stop-color="'+color+'"/>').join('')+'</linearGradient>'
  return '<defs>'+
    ramp('red',[red[2],red[0],red[1]]) + ramp('blue',[blue[2],blue[0],blue[1]]) +
    ramp('glass',['#f4ffff','#6ee6fa','#256f9f'])+ramp('cream',['white','#fff8da','#dcc3a1'])+
    ramp('gold',['#fff1a7','#ffcb32','#ef8d1d'])+ramp('skin',['#ffedc3','#ffbc81'])+
    ramp('road',['#6d7a83','#84909a','#637888'])+
    '<pattern id="checks" patternUnits="userSpaceOnUse" width="22" height="22"><rect width="22" height="22" fill="white"/><path fill="#233747" d="M0 0h11v11H0zm11 11h11v11H11z"/></pattern></defs>'
}

const battery = `
  <g class="battery" stroke="#643b23" stroke-width="3">
    <path d="M-149-44v-21h23v21" fill="none"/>
    <rect x="-160" y="-59" width="46" height="34" rx="6" fill="url(#gold)"/>
    <path d="M-153-58v31m32-31v31" stroke="#ab6326" stroke-width="4"/>
    <path d="M-135-56l-12 15h9l-2 12 12-16h-9Z" stroke="none" fill="#693e22"/>
  </g>`

const turtle = `
  <g class="incubator" stroke="#155774" stroke-width="2.5">
    <rect x="-178" y="-74" width="72" height="49" rx="21" fill="#abf3ff" fill-opacity=".8"/>
    <path d="M-175-57q4-14 20-13" stroke="white" fill="none" stroke-width="5"/>
    <g stroke="#275b3e">
      <path d="M-171-39q20-37 41 0" fill="#469954"/>
      <path d="M-158-52l12 11 7-8" fill="none"/>
      <path d="M-174-41l35-2q-4-20 14-19 18 3 11 17-13 16-48 7" fill="#b1df58"/>
      <path d="M-149-42q-20 3-13 11 9 0 13-11" fill="#85bc53"/>
      <circle cx="-122" cy="-53" r="3.5" stroke="none" fill="#192d3d"/>
      <circle cx="-121" cy="-54" r="1.2" fill="white" stroke="none"/>
    </g>
  </g>`

// Coordinates are relative to the bow. The waterline and gauge use this same reference.
export function boat(isRed, rescue) {
  const [main,shadow] = isRed ? red : blue
  const paint='url(#'+(isRed?'red':'blue')+')'
  if(!isRed && !rescue) return `
    <ellipse cx="-68" cy="4" rx="75" ry="6" fill="#096e86" opacity=".43"/>
    <path d="M-139-25H0Q-9 1-40 1h-74Z" fill="${paint}" stroke="#1d3b5b" stroke-width="3"/>
    <rect x="-129" y="-34" width="115" height="11" rx="5" fill="url(#cream)" stroke="#1d3b5b" stroke-width="3"/>
    <path d="M-101-24h52" stroke="white" stroke-width="4"/>
    <path d="M-94-17v11m28-11v11" stroke="#183762" stroke-width="6"/>`
  return `
  <ellipse cx="-107" cy="5" rx="104" ry="8" fill="#006685" opacity=".4"/>
  <g stroke="#153850" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
    <path fill="#324e65" d="M-185-5l-16 2-8-26 14-4 8 15Z"/>
    <rect x="-217" y="-46" width="34" height="27" rx="7" fill="url(#cream)"/>
    <path d="M-215-36h26" stroke="${main}" stroke-width="5"/>
    ${isRed ? battery : turtle}
    <path d="M-103-67l-8-42m21 36v-28" stroke-width="4"/>
    <path d="M-109-101q-15-9-33 2l12 4-9 9q18-9 33 0Z" fill="${paint}" stroke="${shadow}" stroke-width="2"/>
    <rect x="-99" y="-97" width="18" height="18" rx="7" fill="url(#gold)"/>
    <path d="M-120-34l7-48h54l23 49Z" fill="url(#cream)"/>
    <path d="M-106-71h16v24h-18zm25 0h17l11 24h-28Z" fill="url(#glass)"/>
    <path d="M-105-58l10-10m20 9 8-8" stroke="#ffffed" opacity=".82"/>
    <rect x="-122" y="-86" width="70" height="10" rx="4" fill="${paint}"/>
    <path d="M-40-33v-16l28-3v13m-164 17v-19h-12v20" fill="none" stroke-width="2.5"/>
    <path fill="${paint}" d="M-197-33Q-42-30 0-44Q-8-13-43 0H-177Z"/>
    <path fill="${shadow}" stroke="none" d="M-181-16Q-34-11-10-30L-44-2h-131Z"/>
    <path d="M-190-22Q-33-18-7-34" fill="none" stroke="#fff7dd" stroke-width="5"/>
    <path d="M-198-36Q-48-32-2-46" fill="none" stroke-width="8"/>
    <path d="M-198-38Q-48-34-2-48" fill="none" stroke="#fff7d8" stroke-width="4"/>
    <circle cx="-93" cy="-30" r="16" fill="#19344d"/>
    <circle cx="-93" cy="-30" r="12" fill="none" stroke="#fff6de" stroke-width="8"/>
    <circle cx="-93" cy="-30" r="12" fill="none" stroke="#ff5728" stroke-width="8" stroke-dasharray="9 10" stroke-linecap="butt"/>
    <path d="M-190 0q9-6 18 0t16 0 17 0 16 0 17 0 16 0 17 0 16 0 17 0 16-2" fill="none" stroke="#d9fffd" stroke-width="5"/>
    ${isRed?'':'<path class="charged" d="M-129-94l9 9 19-21" fill="none" stroke="#faffb4" stroke-width="9"/>'}
  </g>`
}

const spokes = Array.from({length:8},(_,i)=>`<path d="M-28 0h56" transform="rotate(${i*22.5})"/>`).join('')
function wheel(x,paint) {
  return `<g transform="translate(${x} -32)">
    <circle r="30" fill="#cee7ff" fill-opacity=".12" stroke="#162840" stroke-width="6"/>
    <circle r="26" fill="none" stroke="#fffad8" stroke-width="2"/>
    <g class="spin" stroke="#d5e4ec" stroke-width="1.3">${spokes}
      <path d="M0-29q20 1 27 19" stroke="${paint}" stroke-width="4" fill="none"/>
    </g><circle r="5" fill="#fff1c5" stroke="#20394b" stroke-width="3"/>
  </g>`
}

function leg(color) {
  return `<g class="leg" fill="none" stroke-linecap="round" stroke-linejoin="round">
    <path stroke="#263550" stroke-width="15"/>
    <path stroke="${color}" stroke-width="11"/>
    <path stroke="#fffceb" stroke-width="8"/>
    <path stroke="#1c2e45" stroke-width="18"/>
  </g>`
}

export function rider(isRed) {
  const [main,shadow,light] = isRed ? red : blue
  const paint='url(#'+(isRed?'red':'blue')+')'
  const frame='M-116-32l25-38 13 39-38-1m25-38 44-4-31 43m46-1-19-55'
  return `
  <ellipse cx="-76" cy="1" rx="78" ry="6" fill="#233749" opacity=".35"/>
  ${wheel(-116,main)}${wheel(-32,main)}
  ${leg('#c4764a')}
  <g stroke="#192e48" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
    <g fill="none">
     <path d="M-94-69l-5-10m-9 0h23m34-9q30-3 19 9l-6 3" stroke-width="6"/>
     <path d="${frame}" stroke-width="9"/>
     <path d="${frame}" stroke="${main}" stroke-width="5"/>
     <path d="M-75-38l15-18" stroke="white" stroke-width="4"/>
     <circle cx="-78" cy="-31" r="10" stroke-width="4"/>
    </g>
    <path d="M-104-82q4-24 35-32l16 12-28 26Z" fill="${paint}"/>
    <path d="M-100-92l21 9m-15-14 19 8" stroke="white" fill="none" stroke-width="3"/>
    <path d="M-72-101l15 14 21-4" fill="none" stroke-width="14"/>
    <path d="M-72-101l15 14 21-4" fill="none" stroke="url(#skin)" stroke-width="9"/>
    <path d="M-76-105l9 9" stroke="${main}" stroke-width="14"/>
    <circle cx="-37" cy="-91" r="6" fill="${shadow}"/>
    <path d="M-69-114q-10-35 23-31t16 32q-2 22-30 11Z" fill="url(#skin)"/>
    <path d="M-64-110q-18-3-13-26l25 3-4 16-6 4Z" fill="#5b392c"/>
    <circle cx="-57" cy="-114" r="6" fill="#ffc791" stroke="none"/>
    <path d="M-53-121q-2 12 9 20" fill="none"/>
    <ellipse cx="-37" cy="-117" rx="3" ry="4.5" fill="#1b2b36" stroke="none"/>
    <path d="M-33-108q-5 2-8-2" fill="none" stroke-width="2"/>
    <path d="M-77-128q-16-28 19-30 27-1 37 29l-19-2-22 7Z" fill="${paint}"/>
    <path d="M-77-143l22 6m-9-12 19 6" stroke="${shadow}" stroke-width="5"/>
    <path d="M-71-152q19-8 34 7" stroke="${light}" fill="none" stroke-width="4"/>
    <path d="M-60-126l35-4" stroke="#fffbdd" stroke-width="4"/>
  </g>
  ${leg('#ffbd86')}`
}

// Solve the knee from the hip and crank pin, keeping both leg segments the same length.
export function pedal(group, distance) {
  const phase=distance*.16
  for (const rim of group.querySelectorAll('.spin')) rim.setAttribute('transform', 'rotate('+distance*21+')')
  group.querySelectorAll('.leg').forEach((leg,index)=>{
    const angle=phase+index*Math.PI
    const dx=14+13*Math.cos(angle), dy=46+13*Math.sin(angle)
    const bend=Math.sqrt(33*33/(dx*dx+dy*dy)-.25)
    const kneeX=-92+dx/2+dy*bend, kneeY=-80+dy/2-dx*bend
    const footX=dx-92, footY=dy-80
    const thigh='M-92-80L'+kneeX+' '+kneeY
    const shin=thigh+'L'+footX+' '+footY
    const paths=leg.children
    paths[0].setAttribute('d',shin)
    paths[1].setAttribute('d',shin)
    paths[2].setAttribute('d','M'+(footX-3)+' '+footY+'l11 2')
    paths[3].setAttribute('d',thigh)
  })
}
