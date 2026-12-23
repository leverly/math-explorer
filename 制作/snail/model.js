export const well={depth:7,up:3,down:2}
export const vine={depth:9,up:4,down:2,plant:true}
export const small={...well,depth:3}
export const deep={...well,depth:8}

// One entry per change of light. A night only exists if the climb fell short.
export function trace({depth,up,down}) {
 const a=[{day:1,h:0,light:'清晨'}]
 let h=0
 for(let day=1;day<=depth;day++){
  h=Math.min(depth,h+up)
  a.push({day,h,light:'白天',end:h===depth})
  if(h===depth)break
  h=Math.max(0,h-down)
  a.push({day,h,light:'夜晚',loop:h===0})
  if(h===0)break
 }
 return a
}
