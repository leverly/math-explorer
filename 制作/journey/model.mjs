export const meeting = {
  name:'相遇问题', slug:'meeting', sea:true, toward:true,
  gap:1800, red:200, blue:100, limit:7
}
export const pursuit = {
  name:'追击问题', slug:'pursuit', sea:false, toward:false,
  gap:240, red:240, blue:180, finish:960
}
export const relay = { sea:false, toward:true, gap:1500, red:180, blue:120 }
export const drift = { sea:true, toward:false, gap:360, red:180, blue:60, finish:600 }
export const gain = c => c.red + (c.toward ? c.blue : -c.blue)
export const duration = c => gain(c) > 0 ? c.gap/gain(c) : Infinity
export const end = c => Math.min(duration(c), c.limit ?? Infinity, c.finish ?
    (c.finish-c.gap)/c.blue : Infinity, gain(c) <= 0 ? 5 : Infinity)

export function position(c, minutes) {
  const t = Math.min(end(c), Math.max(0,minutes))
  const a = t*c.red
  const b = t*c.blue
  const remaining = Math.max(0,c.gap - gain(c)*t)
  return {t, a, b, x:a, y:a+remaining, remaining, together:remaining < 1e-7}
}

export const format = n => Number(n.toFixed(2))
export const minutes = t => (Math.abs(format(t)-t)>1e-7?'约 ':'')+format(t)+' 分'
export const actors = c => c.sea ? (c.toward?['送电艇','救护船']:['救援艇','无人艇']) : ['红队','蓝队']
