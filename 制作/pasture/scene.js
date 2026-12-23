import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const PI=Math.PI, Tau=2*PI, sin=Math.sin, cos=Math.cos, clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x))
let seed=204
const r=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
const pick=a=>a[Math.floor(r()*a.length)]
const cache=new Map(), col=new T.Color(), v=new T.Vector3(), norm=new T.Vector3(), tr=new T.Object3D(), nt=new T.Matrix3()
function geo(id, make){
 if(!cache.has(id)){let g=make();if(g.index)g=g.toNonIndexed();cache.set(id,g)}return cache.get(id)
}
const cube=geo('box',()=>new T.BoxGeometry()), ball=geo('ball',()=>new T.DodecahedronGeometry(1,0)), gem=geo('gem',()=>new T.IcosahedronGeometry(1,0)),orb=geo('orb',()=>new T.IcosahedronGeometry(1,1)),round=geo('round',()=>new RoundedBoxGeometry(1,1,1,1,.12))
const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),flat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
class Model{
 p=[];n=[];c=[];
 put(g,color,x,y,z,w=1,h=1,d=1,rx=0,ry=0,rz=0,ao=0){
  tr.position.set(x,y,z);tr.rotation.set(rx,ry,rz);tr.scale.set(w,h,d);tr.updateMatrix();nt.getNormalMatrix(tr.matrix)
  let {position,normal}=g.attributes
  col.set(color)
  for(let i=0;i<position.count;i++){
   v.fromBufferAttribute(position,i)
   let f=ao?1-ao*clamp(.5-v.y):1
   v.applyMatrix4(tr.matrix);norm.fromBufferAttribute(normal,i).applyNormalMatrix(nt)
   this.p.push(v.x,v.y,v.z);this.n.push(norm.x,norm.y,norm.z);this.c.push(col.r*f,col.g*f,col.b*f)
  }
  return this
 }
 box(c,x,y,z,w,h,d,a=0,b=0,k=0){this.put(cube,c,x,y,z,w,h,d,a,b,k)}
 soft(c,x,y,z,w,h,d,a=0,b=0,k=0){this.put(round,c,x,y,z,w,h,d,a,b,k)}
 rock(c,x,y,z,w,h,d,a=0,b=0,k=0,shape=ball){this.put(shape,c,x,y,z,w,h,d,a,b,k,.22)}
 cyl(c,x,y,z,w,h,top=1,n=10,rx=0,rz=0){let g=geo('cy'+top+'-'+n,()=>new T.CylinderGeometry(top,1,1,n));this.put(g,c,x,y,z,w,h,w,rx,0,rz,.09)}
 tri(c,a,b,d){
  let normal=new T.Vector3().subVectors(new T.Vector3(...b),new T.Vector3(...a)).cross(new T.Vector3(...d).sub(new T.Vector3(...a))).normalize()
  if(normal.y<0){let q=b;b=d;d=q;normal.negate()}
  col.set(c)
  for(let p of [a,b,d]){this.p.push(...p);this.n.push(normal.x,normal.y,normal.z);this.c.push(col.r,col.g,col.b)}
 }
 finish(parent,material=mat,shadow=true){
  let g=new T.BufferGeometry()
  for(let [a,b] of [['position',this.p],['normal',this.n],['color',this.c]])g.setAttribute(a,new T.Float32BufferAttribute(b,3))
  let mesh=new T.Mesh(g,material)
  mesh.receiveShadow=shadow;mesh.castShadow=shadow;parent.add(mesh)
  this.p=[];this.n=[];this.c=[]
  return mesh
 }
 oval(c,x,y,z,w,h=w,d=w,rz=0,ry=0,rx=0){
  this.put(geo('smooth',()=>new T.SphereGeometry(1,24,16)),c,x,y,z,w,h,d,rx,ry,rz,.14)
 }
 line(c,x,y,z,X,Y,Z,rad){
  const u=new T.Vector3(X-x,Y-y,Z-z),q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),u.clone().normalize()),rot=new T.Euler().setFromQuaternion(q)
  this.put(geo('pipe',()=>new T.CylinderGeometry(1,1,1,12)),c,(x+X)/2,(y+Y)/2,(z+Z)/2,rad,u.length(),rad,rot.x,rot.y,rot.z,.08)
 }
 arc(c,pts,rad){
  this.put(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),14,rad,8).toNonIndexed(),c,0,0,0)
 }
 ring(c,x,y,z,rad,tube,ry=0,rx=0){this.put(geo('ring'+rad+'-'+tube,()=>new T.TorusGeometry(rad,tube,10,48)),c,x,y,z,1,1,1,rx,ry)}
}
const milk='#fffbef',two=[-1,1],hoof='#483338',nose='#ff9b91'
function calf(parent,ginger) {
 const spots=ginger?'#b75724':'#30313e',collar=ginger?'#009781':'#ee432d'
 const m=new Model()
 // The small legs have distinct hooves and a staggered stance.
 for(const a of two)for(const b of two){
  const x=.425*a,z=-.37+.61*b+.06*a*b
  m.oval(milk,x,.473,z,.217,.418,.233)
  m.oval(hoof,x,.162,z+.02,.206,.174,.24)
  m.oval('#705156',x,.239,z+.021,.199,.114,.22)
 }
 m.oval(milk,0,1,-.373,.771,.753,1.125)
 for(let a of two){
  m.oval(spots,a*.51,1.21,-.838,.249,.428,.451,-a*.31,a*.36)
  m.oval(spots,a*.728,1.03,-.184,.061,.264,.219,a*.09,0,-.4)
  m.oval(spots,a*.652,.844,-.624,.094,.14,.167,a*.17)
 }
 m.oval(spots,0,1.533,-.623,.547,.232,.477)
 m.oval(collar,0,1.175,.216,.722,.162,.636)
 m.oval('#ffc129',0,1.08,.884,.093)
 m.cyl('#ffb421',0,.921,.918,.16,.239,.61,20)
 m.oval('#ffda43',0,.804,.918,.19,.059,.18)
 m.oval('#794425',0,.753,.928,.06)
 m.finish(parent)
 const tail=new T.Group();tail.name='tail';tail.position.set(0,1.27,-1.34);parent.add(tail)
 let a=ginger?1:-1
 m.arc(milk,[[0,0,0],[a*.17,-.18,-.35],[a*.36,-.25,-.56],[a*.58,.005,-.734]],.054)
 m.oval(spots,a*.626,.09,-.776,.105,.216,.117,-.45*a)
 m.finish(tail)
 const head=new T.Group();head.name='head';head.position.set(0,1.8,.523);parent.add(head)
 for(const a of two){
  m.oval(spots,a*.993,.323,-.115,.427,.228,.191,.24*a)
  m.oval(nose,a*1.043,.316,.023,.271,.124,.074,.25*a)
  m.arc('#ffcc79',[[a*.533,.56,-.021],[a*.685,.743,-.048],[a*.683,.916,-.026]],.106)
  m.oval('#ffe29a',a*.681,.916,-.026,.106,.123,.108)
 }
 m.oval(milk,0,.054,.018,.961,.843,.79)
 for(const a of two){
  if(ginger||a===-1){
   m.oval(spots,a*.56,.286,.481,.376,.496,.176,-a*.31,a*.55,-.24)
   m.oval(spots,a*.717,.512,.155,.225,.242,.294,a*.482)
  }
  const dark=ginger||a===-1
  m.oval(dark?milk:'#774932',a*.414,.387,.728,.107,.032,.036,-a*.18,a*.44)
  m.oval('#321f26',a*.413,.096,.741,.133,.172,.094,0,a*.34)
  m.oval('#fffefa',a*.407-.027,.15,.824,.043)
  m.oval('#ffcc8b',a*.413+.019,.049,.826,.018)
  m.oval('#ff9187',a*.648,-.105,.616,.155,.077,.048,.08*a,a*.73)
 }
 m.oval(ginger?'#d56f2f':'#474452',-.082,.836,.168,.203,.173,.23,-.66)
 m.oval(spots,.107,.828,.114,.186,.142,.21,.52)
 m.oval('#ffb2a6',0,-.289,.694,.619,.353,.361)
 for(const a of two){
  m.oval('#993f3e',a*.25,-.209,1.019,.068,.051,.027,-a*.36,a*.22)
  m.oval('#ffe5c8',a*.253,-.153,1.004,.055,.018,.023,-a*.36,a*.22)
 }
 m.arc('#7c322e',[[-.135,-.369,1.04],[0,-.416,1.038],[.135,-.369,1.04]],.019)
 m.finish(head)
}
function turf(parent){
 let m=new Model()
 m.soft('#935025',0,-.12,0,4.74,.56,2.21)
 m.soft('#c67737',0,-.044,0,4.78,.511,2.23)
 for(let i=0;i<21;i++){
  m.rock(i%2?'#e69c52':'#ab5727',-2.15+i*.211,r()*.23-.208,1.11,.045+r()*.05,.033+r()*.05,.03)
 }
 m.soft('#579c27',0,.231,0,4.9,.241,2.37)
 m.soft('#a1d738',0,.324,0,4.886,.197,2.349)
 for(let i=0;i<23;i++)m.oval(i%3?'#75b727':'#96d139',i*.203-2.23,.278,1.105,.166,.104+r()*.123,.092)
 m.finish(parent)
 let tufts=new T.Group();tufts.name='tufts';tufts.position.y=.391;parent.add(tufts)
 // Each shoot is a folded, tapering leaf along a bent midrib.
 function leaf(x,z,h,dx,dz,shade){
  const base=[x,0,z],tip=[x+dx,h,z+dz],mid=[x+dx*.35,h*.58,z+dz*.34+.04]
  let w=.095+r()*.044
  for(const s of two){
   let side=[mid[0]+s*w,mid[1]-.03,mid[2]-.073]
   m.tri(shade,base,mid,side);m.tri(shade,mid,side,tip)
  }
 }
 for(let j=0;j<4;j++)for(let i=0;i<11;i++){
  const x=i*.416-2.1+.14*r(),z=j*.517-.87+r()*.184
  let h=(1.28-.152*j)*(.6+r()*.52)
  for(let n=-2;n<=2;n++)leaf(x,z,h*(1-Math.abs(n)*.131),n*.181+r()*.173-.09,r()*.4-.2,pick(['#428c20','#70b622','#8acb23','#3c991c','#8aca1d','#b7de21']))
 }
 for(let [x,h,z] of [[-1.97,.7,.81],[-1.6,.87,.59],[-.53,.61,.92],[1.27,.8,.8],[1.83,1,.37],[.33,1.33,-.38]]){
  m.line('#469621',x-.104,0,z,x,h,z,.022)
  for(let i=0;i<6;i++){
   const a=i*Tau/6
   m.oval('#fffce9',x+.092*sin(a),h+.092*cos(a),z,.062,.105,.053,-a)
  }
  m.oval('#ffa413',x,h,z+.049,.086)
 }
 m.finish(tufts)
}
function scenery(m,aspect){
 const w=10*aspect
 function bloom(x,y,t,s,col){
  m.line('#538421',x,y,0,x+t,y+s,0,.027)
  for(const a of two)m.oval('#62ac26',x+a*.074+t*.5,y+.14,-.013,.052,.137,.044,-a*.93)
  for(let i=0;i<7;i++){
   let a=i*Tau/7
   m.oval(col,x+t+.108*sin(a),y+s+.108*cos(a),0,.065,.111,.057,-a)
  }
  m.oval('#ff9822',x+t,y+s,.059,.086)
 }
 function shrub(x,y,s){
  for(let i=0;i<12;i++){
   let u=(r()-.5)*s*2
   let sz=(r()*.27+.21)*s
   m.oval(pick(['#89c734','#65b13d','#5dab33','#98ce3b']),x+u,y+(s-Math.abs(u))*.42,-1+r()*.33,sz,sz,sz)
  }
 }
 for(const a of two){
  let near=w*.5
  for(let i=0;i<Math.max(1,near*.68);i++){
   let x=a*(near-i*.97),y=4.035+i*.115
   for(let j of [.1,.43])m.soft('#d9924d',x-a*.45,y+j,-1.4,1.139,.158,.122,0,0,-a*.106)
   m.soft('#b36637',x,y+.265,-1.32,.206,.901,.172)
   m.soft('#ffda90',x,y+.294,-1.283,.19,.886,.151)
   m.soft('#fff0b2',x,y+.718,-1.263,.218,.077,.198)
   m.oval('#98592f',x,y+.418,-1.19,.026)
  }
  shrub(a*(near-.21),3.859,.685)
  shrub(a*(near-.29),.31,1.55)
  shrub(a*(near-1.74),-.05,.96)
  for(let i=0;i<10;i++){
   let x=a*(near-r()*Math.min(2.34,w*.22))
   bloom(x,.22+r()*.907,r()*.35-.175,.28+r()*.46,pick([milk,'#ffce32',milk,'#ff9355']))
  }
  if(aspect>1.02){
   let x=a*(near-.33)
   m.line('#975230',x,4.11,-2,x+a*.16,6.76,-2,.266)
   m.line('#93562f',x,5.1,-2,x-a*.76,5.98,-2,.156)
   for(const [dx,dy,s,c] of [[.08,6.9,1.48,'#82bc37'],[-.74,6.21,.992,'#96c934'],[-.05,5.89,.972,'#5da833'],[.23,6.85,.992,'#92c83b'],[-.514,6.655,.641,'#a5d737']])m.oval(c,x+a*dx,dy,-1.77,s,s,s)
   for(let i=0;i<6;i++){
    let f=i*.9,u=x-a*(.64+.512*cos(f)),v=6.452+.62*sin(f)
    m.oval('#ef6342',u,v,-.569,.121,.119,.118)
    m.oval('#4a8931',u+.051,v+.123,-.576,.047,.095,.052,-.87)
   }
  }
 }
 for(let i=0;i<36;i++){
  let x=w*(r()-.5),y=r()*3.2+.81
  if(Math.abs(x)<w*.29||r()<.3)continue
  for(let a of [-1,0,1])m.oval(pick(['#aad42f','#83c13c','#8dc63f']),x+a*.035,y,.02,.033,.081+r()*.06,.035,-a*.58)
 }
}

const meta={cow:[3.24,2.9,.74],caramel:[3.24,2.9,-.74],turf:[5.1,2.57,0]}
function makeModels(){
 const stock={cow:new T.Group(),caramel:new T.Group(),turf:new T.Group()}
 calf(stock.cow,false);calf(stock.caramel,true);turf(stock.turf)
 return stock
}
function shade(){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=128
 let ctx=canvas.getContext('2d'),grad=ctx.createRadialGradient(64,64,0,64,64,64)
 grad.addColorStop(0,'rgba(50,41,9,0.56)');grad.addColorStop(.53,'rgba(62,54,10,0.27)');grad.addColorStop(1,'rgba(76,69,13,0)')
 ctx.fillStyle=grad;ctx.fillRect(0,0,128,128)
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
 return new T.Mesh(new T.PlaneGeometry(),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}))
}
export function setup(canvas){
 const ctx=canvas.getContext('webgl2',{alpha:true,antialias:true})
 if(!ctx)throw new Error('WebGL2 unavailable')
 let renderer=new T.WebGLRenderer({canvas,context:ctx,alpha:true,antialias:true})
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,1,12000)
 camera.position.set(0,0,6000)
 scene.add(new T.HemisphereLight('#fffaff','#ffe2bb',1.73))
 const key=new T.DirectionalLight('#fff3dc',2.13),rim=new T.DirectionalLight('#fffbe8',1.38)
 key.position.set(-4,7.5,4.9);rim.position.set(2,4.3,-5)
 scene.add(key,rim)
 const stock=makeModels(),shadow=shade(),pool=[],decor=new T.Group()
 scene.add(decor)
 let W,H
 function resize(w,h){
  if(w===W&&h===H)return
  W=w;H=h
  renderer.setPixelRatio(Math.min(2.35,Math.max(devicePixelRatio,1.55),Math.sqrt(3900000/(w*h))))
  renderer.setSize(W,H,false)
  Object.assign(camera,{left:0,right:W,top:H,bottom:0})
  camera.updateProjectionMatrix()
  for(const c of decor.children)c.geometry.dispose()
  decor.clear()
  seed=456
  const m=new Model();scenery(m,w/h);m.finish(decor,mat,false)
  decor.scale.setScalar(h/10);decor.position.set(w*.5,0,-2800)
 }
 function draw(w,h,items){
  resize(w,h)
  for(let i=0;i<Math.max(pool.length,items.length);i++){
   if(!pool[i]){
    const node=new T.Group(),d=shadow.clone()
    scene.add(node,d);pool[i]={node,d}
   }
   let {node,d}=pool[i],o=items[i]
   d.visible=node.visible=!!o
   if(!o)continue
   let {type,x,y,width,height,hop=0,angle}=o
   if(node.name!==type){node.clear();node.add(stock[type].clone());node.name=type}
   let [mw,mh,def]=meta[type],s=Math.min(width/mw,height/mh)

   let grass=type==='turf', tilt=angle??def
   const crop=o.fill??1,bite=o.bite||0
   if(grass){
    let tufts=node.getObjectByName('tufts')
    tufts.visible=crop>0;tufts.scale.y=(.12+.88*crop)*(1+hop*.25)
   }else{
    const head=node.getObjectByName('head')
    head.rotation.set(.7*bite,-tilt*.6,.046*(tilt>0?1:-1)+hop*.09)
    head.position.set(0,1.8-.67*bite,.523+.42*bite)
    node.getObjectByName('tail').rotation.z=hop*.57+bite*.33
   }
   node.position.set(x,h-y+s*(grass?.69:.061)+hop*s*(grass?0:.28),i*1.3)
   node.scale.set(s*(1-hop*.04),s*(1+hop*.039),s)
   node.rotation.set(grass?.28:.096,tilt,.049*hop)
   d.scale.set(s*mw*1.05,s*(grass?1.21:.576),1)
   d.position.set(x,h-y+s*.045,-600)
  }
  renderer.render(scene,camera)
 }
 return {draw,renderer}
}
