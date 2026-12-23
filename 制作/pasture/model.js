// Each cow consumes one portion per day. Time and pasture change continuously.
export function meadow(stock,growth,cows){
 const loss=cows-growth
 const end=loss>0?stock/loss:Infinity
 const at=t=>{
  const day=Math.min(end,Math.max(0,t))
  return {day,remaining:day===end?0:stock-loss*day,eaten:cows*day,added:growth*day}
 }
 return {stock,cows,growth,loss,end,at}
}
export function fraction(n,d=1){
 if(!d)return '∞'
 if(n%d===0)return String(n/d)
 const gcd=(x,y)=>y?gcd(y,x%y):Math.abs(x)
 let g=gcd(n,d)
 return (n>d?Math.floor(n/d)+' 又 ':'')+(n%d)/g+'/'+d/g
}
export const steps=['真实情境','大胆猜想','亲手操作','发现规律','抽象公式','迁移挑战']
export const quiz={
 why:{title:'多吃的 <em>4 份草</em>从哪来？',question:'哪一种解释说得通？',answers:['起初草更多','多长了两天','每头吃得多'],correct:1,
  feedback:['每次开始时，地里的草一样多。只有生长时间不同。','','每头牛每天都吃 1 份。看看多出来的两天。']},
 stock:{title:'牧场<em>原来有多少草</em>？',question:'原有草量是多少？',answers:['30 份','24 份','32 份'],correct:1,
  feedback:['2 份只够算 1 天的新草。4 天呢？','','32 份里还包括 4 天内新长的草。']},
 net:{title:'每天<em>净少几份</em>草？',question:'扣掉新长的草，每天少几份？',answers:['2 份','5 份','3 份'],correct:2,
  feedback:['2 份是每天新长的量。其余几头牛吃原有的草？','5 份是牛吃的总量。草每天还能补回来 2 份。','']},
 days:{title:'5 头牛<em>能吃几天</em>？',question:'原有 24 份，每天净少 3 份。',answers:['6 天','8 天','12 天'],correct:1,
  feedback:['6 天只用掉 3 × 6 = 18 份，还剩 6 份。','','每天净少 3 份。2 份是每天的生长量。']}
}
