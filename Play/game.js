'use strict'
let lan=null
const $=id=>document.getElementById(id), T=THREE
const scene=new T.Scene(),cam=new T.PerspectiveCamera(53,1,.08,150)
const renderer=new T.WebGLRenderer({antialias:false})
document.body.append(renderer.domElement)
let lite=true
let renderPercent=100,slowSeconds=0,fastSeconds=0
function tuneQuality(fps){
 if(!lite||document.hidden){slowSeconds=fastSeconds=0;return}
 slowSeconds=fps<38?slowSeconds+1:0
 fastSeconds=fps>=55?fastSeconds+1:0
 const next=slowSeconds>=3?Math.max(70,renderPercent-10):fastSeconds>=8?Math.min(100,renderPercent+10):renderPercent
 if(next!==renderPercent){
  renderPercent=next;slowSeconds=fastSeconds=0;resize()
 }
}
try{lite=localStorage.getItem('village-lite')!=='off'}catch{}
renderer.shadowMap.type=T.PCFShadowMap
scene.background=new T.Color(0x9fdfff)
scene.fog=new T.FogExp2(0xb9e7ed,.016)
function resize(){
 renderer.shadowMap.enabled=!lite
 const scale=Math.sqrt((lite?950000:2100000)/Math.max(1,innerWidth*innerHeight))
 renderer.setPixelRatio(Math.min(devicePixelRatio,lite?1:1.4,scale)*(lite?renderPercent/100:1))
 $('quality').textContent=lite?'G · Nhẹ '+renderPercent+'%':'G · Đẹp'
 renderer.setSize(innerWidth,innerHeight)
 cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()
}
onresize=resize;resize()
const ambient=new T.HemisphereLight(0xfff9e2,0xffdca0,1.65)
scene.add(ambient)
const sun=new T.DirectionalLight(0xfff3d2,2.05)
sun.position.set(-17,31,14);sun.castShadow=true
Object.assign(sun.shadow.camera,{left:-29,right:29,top:29,bottom:-29,near:.5,far:95})
sun.shadow.mapSize.set(1024,1024);sun.shadow.normalBias=.035
scene.add(sun)
const mats=new Map(), cube=new T.BoxGeometry(),sphere=new T.IcosahedronGeometry(1,0)
const cylinder=new T.CylinderGeometry(1,1,1,10),cone=new T.ConeGeometry(1,1,8)
function group(parent,x=0,y=0,z=0){
 const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g
}
function mesh(g,geo,c,x,y,z,w,h,d){
 if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,flatShading:true}))
 const m=new T.Mesh(geo,mats.get(c));m.position.set(x,y,z);m.scale.set(w,h,d)
 m.castShadow=true;m.receiveShadow=true;g.add(m);return m
}
const box=(...a)=>mesh(a[0],cube,...a.slice(1)),ball=(...a)=>mesh(a[0],sphere,...a.slice(1))
let seed=9876
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
const wood=0x814c32,cream=0xffe6ad,dark=0x354543,green=0x88ba56
const walls=[]
let wallVersion=0
function block(x,z,w,d,height){walls.push({x,z,w:w/2,d:d/2,height})}
function tile(c,x,z,w,d,y=0){const b=box(scene,c,x,y-.05,z,w,.1,d);b.castShadow=false;return b}
tile(green,0,0,150,150,-.1)
tile(green,-18,0,60,96);tile(green,34,0,34,96)
tile(0x48bccc,14.5,0,5,96,-.045)
for(let i=0;i<68;i++)tile(0x8bdee1,12.5+4*rand(),rand()*55-28,.15+rand(),.08,-.038)
const road=0xe7c48a
tile(road,0,0,3.5,40,.01);tile(road,0,2,24,3,.018);tile(road,-7,-8,14,2.6,.018)
tile(road,20,2,6,3,.01);tile(road,4,-4,8,2,.018)
for(let i=0;i<16;i++)box(scene,i%2?0xb97646:0xbe8751,11.9+i*.35,.04,2,.33,.16,3.4)
for(const z of [.42,3.58]){
 box(scene,wood,14.5,.78,z,5.5,.12,.12);block(14.5,z,5.5,.13,1)
 for(let i=0;i<5;i++)box(scene,wood,12+1.25*i,.48,z,.2,.94,.2)
}
for(let i=0;i<32;i++){
 const a=i*2.4,r=44+rand()*27
 ball(scene,i%2?0x72a78a:0x519987,Math.sin(a)*r,-2,Math.cos(a)*r,16,7+rand()*13,16).castShadow=false
 if(i%2===0)for(let k=-1;k<=1;k++)ball(scene,0xffffff,Math.sin(a)*42+k*3,12+rand()*3,Math.cos(a)*42,5,2.2,3).castShadow=false
}
const forest=[]
function tree(x,z,s){
 const g=group(scene,x,0,z);g.scale.setScalar(s)
 mesh(g,cylinder,wood,0,1,0,.28,2,.28)
 const c=rand()>.25?0x4b984e:0xe2973b
 ball(g,c,0,2.65,0,1.48,1.7,1.42)
 ball(g,c,-.93,2.16,.17,1,1.13,1)
 ball(g,c===0x4b984e?0x81b843:0xf6bd43,.66,2.98,.32,1.08,1.22,1.08)
 block(x,z,.7*s,.7*s,3.8*s)
 if(Math.abs(x)<=21&&Math.abs(z)<20){
  g.userData.harvest=true
  forest.push({g,x,z,wall:walls.at(-1),cut:false})
 }
}
for(let i=0;i<66;i++){
 const a=i*2.4,r=22+rand()*12,x=Math.cos(a)*r,z=Math.sin(a)*r
 if(x<11||x>18)tree(x,z,.75+rand()*.8)
}
for(const [x,z] of [[-11,7],[-6,12],[6,11],[10,6],[-14,-4],[4,-12],[-11,-13],[10,-10],[-8,-2],[20,7],[20,-3],[-4,-16]])tree(x,z,1.1)
function house(x,z,c,angle=0,solid=true){
 const h=group(scene,x,0,z);h.rotation.y=angle
 box(h,cream,0,1.46,0,5,2.92,4)
 for(const k of [-1,1]){
  box(h,c,0,3.58,k*1.21,5.82,.23,3.02).rotation.x=k*.56
  for(const j of [-1,1])box(h,wood,2.44*k,1.5,j*2,.18,3,.18)
  box(h,wood,k*1.55,1.62,2.03,1.04,1.1,.14)
  box(h,0x538187,k*1.55,1.62,2.12,.85,.91,.08)
  box(h,cream,k*1.55,1.62,2.19,.07,.94,.05)
  box(h,cream,k*1.55,1.62,2.19,.86,.07,.05)
  box(h,wood,k*1.55,1,2.15,1.22,.18,.42)
 }
 for(let i=0;i<9;i++)box(h,cream,0,2.99+i*.15,0,4.97,.16,4.26-i*.49)
 box(h,wood,0,1.05,2.04,1.19,2.1,.16)
 ball(h,0xffcf53,.38,1,2.17,.1,.1,.1)
 box(h,0x935744,1.55,4,-.8,.62,1.95,.7)
 box(h,0xbd7552,1.55,5,-.8,.83,.23,.9)
 if(solid)block(x,z,angle?4.4:5,angle?5:4.5,4.8)
 return h
}
house(-9,-17,0x467476);house(7,-17,0xd26a42);house(-16,6,0x39877a,Math.PI/2)
house(7,17,0xc95232,Math.PI);house(21,-10,0x427782)
const cafe=house(7,-7.7,0xce5132)
for(let i=-4;i<=4;i++){
 const c=i%2?0xffedbc:0xdb5a39
 box(cafe,c,i*.5,2.56,2.65,.5,.12,1.48).rotation.x=.27
 box(cafe,c,i*.5,2.21,3.35,.5,.35,.1)
}
box(cafe,wood,0,.54,3.07,4,1,1);block(7,-4.63,4,1,1)
for(let i=-2;i<=2;i++)ball(cafe,0xffbd38,i*.67,1.15,3,.32,.22,.28)
const mill=group(scene,-5,0,-11.6)
mesh(mill,new T.CylinderGeometry(1.48,2.26,6,12),0xffe0a3,0,3,0,1,1,1)
mesh(mill,cone,0xae4531,0,7,0,2.38,2.8,2.38)
box(mill,wood,0,1.1,2.13,1.34,2.2,.28)
block(-5,-11.6,4.6,4.6,8)
const sails=group(mill,0,5.3,2.38)
for(let i=0;i<4;i++){
 const arm=group(sails);arm.rotation.z=i*Math.PI/2
 box(arm,wood,0,1.85,0,.16,3.7,.14)
 box(arm,0xfff7d9,.4,2.32,0,.68,2.58,.08)
 for(let j=0;j<5;j++)box(arm,wood,.4,1.13+j*.6,.06,.78,.055,.08)
}
ball(sails,wood,0,0,.08,.44,.44,.35)
const crops=[]
tile(0xa66e39,-6,5.9,7,4,.023)
for(let row=0;row<3;row++){
 const g=group(scene,-3.55-row*2.28,0,5.9);crops.push(g)
 for(let i=0;i<4;i++)for(let j=0;j<9;j++){
  const x=i*.47-.7,z=j*.4-1.6,y=.55+rand()*.22
  box(g,0xd49825,x,y*.5,z,.085,y,.085)
  ball(g,i%2?0xffc32d:0xffde5b,x,y,z,.2,.34,.16)
 }
}
for(const [z,from,to] of [[3.85,-9.5,-6.15],[3.85,-3.85,-2.5],[8,-9.5,-2.5]]){
 const n=Math.ceil((to-from)/1.5)
 for(let i=0;i<=n;i++)box(scene,wood,from+(to-from)*i/n,.46,z,.17,.93,.17)
 box(scene,0xb57842,(from+to)/2,.52,z,to-from,.2,.12);block((from+to)/2,z,to-from,.16,1)
}
for(let i=0;i<310;i++){
 const x=rand()*38-17,z=rand()*38-19
 if(Math.abs(x)<2||Math.abs(z-2)<1.8||x>11&&x<18||x<-2&&x>-10&&z>3.6&&z<8.4||Math.abs(z+8)<1.5||Math.abs(z+4)<1.2)continue
 const b=ball(scene,i%4===0?0xfff9c2:i%5===0?0xff9068:0x699e43,x,.12,z,.13,.19,.13)
 b.castShadow=false
}
// A roadside stall facing the village road.
const stall=group(scene,3.6,0,9.6)
box(stall,wood,0,.52,0,1.2,1,2.7)
for(const k of [-1,1])box(stall,wood,.4,1.55,k*1.21,.12,2.5,.12)
for(let i=-3;i<=3;i++){
 const color=i%2?0x318c88:0xffefbb
 box(stall,color,0,2.47,i*.43,2,.13,.44).rotation.z=.16
 box(stall,color,-.93,2.18,i*.43,.12,.26,.44)
 ball(stall,i<0?0xda4c25:0xffbc35,0,1.2,i*.35,.23,.26,.23)
}
block(3.6,9.6,1.25,2.7,2.6)
// Batch by geometry, keeping crop rows and rotating sails in their own coordinate spaces.
const paint=new T.MeshLambertMaterial({color:0xffffff,flatShading:true})
function batchMeshes(root,accept){
 const batches=new Map()
 root.updateWorldMatrix(true,true)
 const inverse=root.matrixWorld.clone().invert()
 root.traverse(m=>{
  if(!m.isMesh||m.isInstancedMesh||!accept(m))return
  const key=m.geometry.id+'/'+m.castShadow
  if(!batches.has(key))batches.set(key,[])
  batches.get(key).push(m)
 })
 for(const batch of batches.values()){
  const a=batch[0],inst=new T.InstancedMesh(a.geometry,paint,batch.length)
  batch.forEach((m,i)=>{
   inst.setColorAt(i,m.material.color)
   inst.setMatrixAt(i,new T.Matrix4().multiplyMatrices(inverse,m.matrixWorld))
   m.removeFromParent()
  })
  inst.castShadow=a.castShadow;inst.receiveShadow=true;root.add(inst)
 }
}
batchMeshes(scene,m=>!m.parent.userData.harvest&&!crops.includes(m.parent)&&m.parent.parent!==sails)
for(const row of crops)batchMeshes(row,()=>true)
batchMeshes(sails,()=>true)
function character(x,z,shirt,hat){
const hero=group(scene,x,.03,z),body=group(hero)
const skin=0xf1ad76
box(body,shirt,0,.89,0,.59,.68,.41)
box(body,0x4c3029,0,1.49,0,.65,.55,.56)
box(body,skin,0,1.42,-.1,.63,.48,.51)
const limbs=[]
for(const k of [-1,1]){
 box(body,0xff9173,k*.21,1.35,-.365,.08,.044,.016)
 box(body,0x52372b,k*.146,1.50,-.366,.115,.025,.022)
 box(body,0xf4cf81,k*.215,1.02,-.218,.068,.31,.024)
 box(body,0x2b2423,k*.14,1.42,-.366,.052,.086,.03)
 const leg=group(body,k*.16,.62,0),arm=group(body,k*.4,1.16,0)
 box(leg,0x284359,0,-.27,0,.25,.51,.31)
 box(leg,0x57362c,0,-.53,-.04,.26,.16,.41)
 box(arm,shirt,0,-.15,0,.21,.31,.35)
 box(arm,skin,0,-.4,0,.19,.25,.26)
 limbs.push({k,leg,arm})
}
box(body,0x934330,0,1.31,-.365,.102,.026,.02)
box(body,0xffc655,0,1.155,0,.62,.088,.46)
box(body,0x904024,0,.92,.27,.53,.56,.22)
box(body,0xe79b43,0,1.04,.4,.51,.24,.08)
box(body,0xffd763,0,1.01,.456,.14,.15,.04)
mesh(body,cylinder,0xeaa63c,0,1.72,0,.59,.084,.59)
mesh(body,cylinder,hat,0,1.84,0,.39,.23,.39)
mesh(body,cylinder,0xb54425,0,1.79,0,.405,.09,.405)
batchMeshes(body,m=>m.parent===body)
const shade=new T.Mesh(new T.CircleGeometry(.46,12),new T.MeshBasicMaterial({color:0x39301b,transparent:true,opacity:.24,depthWrite:false}))
shade.rotation.x=-Math.PI/2
scene.add(shade)
hero.userData.shade=shade
return {hero,body,limbs}
}
const {hero,body,limbs}=character(0,9.6,0x17827c,0xffc758)
const marker=mesh(scene,cone,0xffb300,0,2,0,.24,.42,.24)
marker.rotation.z=Math.PI
const keys=new Set(),pos=hero.position
let yaw=0,pitch=.32,zoom=7.3,drag=false,speedY=0,phase=0,time=0
let count=0,coins=10,hunger=55,food=20,stage=0,round=0,notice=0
const goals=[[-3.55,5.9],[-5.83,5.9],[-8.11,5.9],[-5,-8.3],[7,-3.15]]
const target=()=>goals[stage]
const distance=()=>Math.hypot(pos.x-target()[0],pos.z-target()[1])
const label=()=>stage<3?'Gặt lúa':stage===3?'Bán 3 bó · +6 xu':'Ăn cơm · '+meal(coins,hunger,food)[0]+' xu'
function note(s){$('toast').textContent=s;notice=time+2.5}
function interact(){
 if(distance()>1.8){note('Đến gần hơn để tương tác');return}
 if(stage<3){
  crops[stage].scale.y=.17;stage++;count++;spend(4);hunger=Math.min(100,hunger+8)
  note('+1 bó lúa')
 }else if(stage===3){
  coins+=6;food+=3;count=0;stage++;note('Đã bán lúa · +6 xu')
 }else{
  const [price,relief]=meal(coins,hunger,food)
  if(coins>=price&&food>0&&price>0&&price<=20&&relief>0&&relief<=100){
   coins-=price;food--;energy=Math.min(100,energy+25);hunger=Math.max(0,hunger-relief);round++
   note('Xong vụ '+round+' · Đã ăn cơm!')
  }else note('Chưa mua được cơm · Về ruộng làm thêm')
  forest.forEach(t=>fell(t,false))
  stage=0;crops.forEach(g=>g.scale.y=1)
 }
}
let logs=0,apples=0,opened=false,lastSave='',saveTime=0
const storeKey='lang-nho-harvest-05'
const market=()=>Math.hypot(pos.x-3.6,pos.z-9.6)<2.45
const nearby=()=>forest.find(t=>!t.cut&&(pos.x-t.x)**2+(pos.z-t.z)**2<2.1**2)
function fell(t,cut){
 wallVersion++
 t.cut=cut;t.wall.height=cut?.32:3.8*t.g.scale.x
 t.g.children.forEach((m,i)=>{if(i)m.visible=!cut})
 const trunk=t.g.children[0]
 trunk.scale.y=cut?.32:2;trunk.position.y=trunk.scale.y/2
}
// Tools are mounted on the hand. The float and fishing line use world coordinates.
const hand=limbs[1].arm
const axe=group(hand,0,-.49,0)
box(axe,0x74432b,0,-.24,0,.082,.89,.082)
box(axe,0x465969,0,-.59,-.06,.14,.24,.34)
box(axe,0xcdded9,0,-.59,-.24,.15,.34,.08)
const rod=group(hand,0,-.45,0)
box(rod,0x955428,0,-1.16,0,.052,2.66,.052)
for(let i=0;i<4;i++)box(rod,0xffd570,0,-.3-i*.69,0,.069,.065,.069)
const tip=group(rod,0,-2.48,0)
const cork=group(scene)
ball(cork,0xff4724,0,.1,0,.12,.22,.12)
ball(cork,0xffffe5,0,.02,0,.13,.09,.13)
const ripple=mesh(cork,new T.RingGeometry(.92,1,32),0xd6fff7,0,.005,0,1,1,1)
ripple.rotation.x=-Math.PI/2
const thread=new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(),new T.Vector3()]),new T.LineBasicMaterial({color:0xfff9dd}))
thread.frustumCulled=false;scene.add(thread)
const catchModel=group(scene)
ball(catchModel,0x288884,0,0,0,.18,.25,.46)
ball(catchModel,0xffbc49,0,0,.48,.09,.24,.18)
ball(catchModel,0xffdc89,0,-.1,-.04,.175,.15,.34)
for(const side of [-1,1])ball(catchModel,dark,.115,.06,-.26,.05,.05,.05)
const shoal=[]
for(let i=0;i<15;i++){
 const g=group(scene,13+(i%4),.012,i*2.45-17)
 ball(g,i%3?0x37848c:0xe6a744,0,0,0,.105,.055,.32)
 ball(g,0x34878a,0,0,.31,.14,.03,.105)
 shoal.push(g)
}
for(const bank of [11.9,17.1])for(let i=0;i<43;i++){
 const z=i*.91-19
 if(Math.abs(z-2)<2||i%5===0)continue
 ball(scene,0x798c79,bank,.04,z,.18,.17,.28)
 const reed=box(scene,0x548342,bank,.25,z+.21,.07,.63,.07)
 reed.rotation.z=Math.sin(i)*.52
}
let fish=0,cast=null,cutting=null,guide=false
const bankSide=()=>Math.abs(pos.z-2)>2.1?(pos.x>=9.6&&pos.x<=11.8?1:pos.x>=17.2&&pos.x<=19.4?-1:0):0
function angleTo(x,z){
 const a=Math.atan2(x-pos.x,pos.z-z)+yaw
 return ['↑','↗','→','↘','↓','↙','←','↖'][(Math.round(a*4/Math.PI)%8+8)%8]
}
function endCast(msg){
 yaw=cast.yaw;pitch=cast.pitch;cast=null;note(msg);save()
}
function fishing(){
 if(cast){
  if(cast.caught)return
  if(time<cast.bite){endCast('Kéo quá sớm · C thử lại');return}
  if(time>cast.bite+2){endCast('Cá tuột rồi');return}
  cast.caught=time;fish++;spend(3);hunger=Math.min(100,hunger+2)
  note('+1 cá · Bán ở sạp xanh giá 4 xu');save();return
 }
 const side=bankSide()
 if(!side||atDoor()){
  guide=!guide
  note(guide?'Đi đến bờ sông, tránh lan can cầu':'Đã ẩn chỉ đường')
  return
 }
 if(pos.y>.04)return
 guide=false;opened=false;keys.clear()
 cast={side,yaw,pitch,start:time,bite:time+2.5+Math.random()*2}
 yaw=-side*1.08;pitch=.43;hero.rotation.y=-side*Math.PI/2
}
function toolsFrame(){
 for(const [i,g] of shoal.entries()){
  g.position.z=i*2.45-17+Math.sin(time*.53+i)*1.6
  g.rotation.y=Math.cos(time*.53+i)>0?Math.PI:0
 }
 axe.visible=!!cutting
 rod.visible=cork.visible=thread.visible=!!cast
 catchModel.visible=false
 body.rotation.x=0
 if(cutting){
  const age=time-cutting.start
  const a=Math.min(1,age/.73)
  hand.rotation.x=1.1+1.68*Math.sin(Math.PI*Math.min(1,a*1.6))
  body.rotation.x=-.26*a
  const tree=cutting.tree
  if(age>.46&&!tree.cut&&!cutting.sent){
   cutting.sent=true
   if(lan)lan.send('chop',forest.indexOf(tree))
   else{
   fell(tree,true);logs+=2;spend(6);hunger=Math.min(100,hunger+5)
   note('+2 gỗ · Sạp xanh thu mua gỗ');save()
   }
  }
  if(age>.76)cutting=null
 }
 if(!cast)return
 const a=time-cast.start,hooked=cast.caught!==undefined
 const reel=hooked?Math.min(1,(time-cast.caught)/.86):0
 if(reel>=1||(!hooked&&time>cast.bite+2)){
  endCast(hooked?'Đã cất cá vào túi':'Cá đã thoát · C thử lại')
  if(lan&&!hooked)lan.missedFish()
  return
 }
 hand.rotation.x=1.83+1.15*Math.max(0,1-a*2)+reel*.65
 const flight=Math.min(1,a/1.05)
 const x=14.5+cast.side*.55,z=pos.z+.32*cast.side
 cork.position.set(pos.x+(x-pos.x)*flight*(1-reel),.03+Math.sin(a*5)*.025+(1-flight)*1.6+Math.sin(flight*Math.PI)*1.65+reel*1.4,z)
 if(time>=cast.bite&&!hooked)cork.position.y+=.15*Math.sin(time*22)
 ripple.visible=flight===1&&!hooked
 ripple.scale.setScalar(.25+(a%1)*.53)
 if(hooked){
  catchModel.visible=true;catchModel.position.copy(cork.position)
  catchModel.position.y+=Math.sin(reel*Math.PI)*1.35
  catchModel.rotation.z=Math.sin(time*20)*.55
  catchModel.rotation.x=1.25
 }
 const p=tip.getWorldPosition(vector)
 const attr=thread.geometry.attributes.position
 attr.setXYZ(0,p.x,p.y,p.z)
 const end=hooked?catchModel.position:cork.position
 attr.setXYZ(1,end.x,end.y,end.z);attr.needsUpdate=true
}
function chop(){
 const t=nearby()
 if(!t){note('Đến gần một thân cây');return}
 if(pos.y>.04)return
 keys.clear();cutting={tree:t,start:time}
 hero.rotation.y=Math.atan2(pos.x-t.x,pos.z-t.z)

}
function trade(code){
 if(code==='Digit3'){
  if(!apples||!hunger){note('Cần có táo và đang đói');return}
  apples--;energy=Math.min(100,energy+15);hunger=Math.max(0,hunger-20);note('Đã ăn táo');return
 }
 if(!market()){note('Đến sạp xanh cạnh điểm xuất phát');return}
 if(code==='Digit4'){
  if(!fish){note('Chưa có cá · Bấm C để tìm sông');return}
  note('Bán cá · +'+fish*4+' xu');coins+=fish*4;fish=0;return
 }
 if(code==='Digit1'){
  if(!logs){note('Chưa có gỗ');return}
  note('Bán gỗ · +'+logs*2+' xu');coins+=logs*2;logs=0
 }else if(code==='Digit2'){
  if(coins<2){note('Không đủ xu');return}
  coins-=2;apples++;note('+1 táo')
 }
}
// Routes run along the village lanes. Each stop gives the resident time to act.
const villagers=[]
let talking=null,contract=0
function resident(name,job,color,hat,route){
 const rig=character(route[0][0],route[0][1],color,hat)
 rig.hero.scale.setScalar(.93)
 rig.hero.rotation.y=Math.PI
 villagers.push({...rig,name,job,route,index:0,wait:9,steps:0,cash:12,shifts:0,meals:0,met:false})
}
resident('Mai','Chủ sạp',0xb84545,0xffe2a4,[
 [1.45,8.55,'Mở sạp'],[2.2,9.6,'Bán hàng'],[1.2,6],[1.2,2],[4,2,'Nghỉ chân'],[4,-3],[6,-3,'Ăn trưa'],[4,-3],[1.2,2],[1.2,6],[2.2,9.6,'Bán hàng']
])
resident('An','Thợ xay',0x3654a7,0x7996bd,[
 [-1.35,6.4,'Nghỉ chân'],[-1.35,2],[-1.35,-8],[-4.2,-8.2,'Xay lúa'],[-1.35,-8],[-1.35,-3.5],[5.2,-3.5,'Ăn trưa'],[-1.35,-3.5],[-1.35,2]
])
resident('Lan','Nông dân',0x9570b9,0xe49e36,[
 [-5,2.5,'Nghỉ chân'],[-5,5.5,'Chăm lúa'],[-5,2.5],[.3,2.5],[.3,-2.45],[7.8,-2.45,'Ăn trưa'],[.3,-2.45],[.3,2.5]
])
function nearestPerson(){
 let best=null,range=2.55
 for(const v of villagers){
  const p=v.hero.position,d=Math.hypot(pos.x-p.x,pos.z-p.z)
  if(d<range){best=v;range=d}
 }
 return best
}
function advanceResident(v,dt){
 const p=v.hero.position
 const [x,z,action]=v.route[v.index]
 const d=Math.hypot(x-p.x,z-p.z)
 let swing=0,working=false
 if(v===talking){
  v.hero.rotation.y=Math.atan2(p.x-pos.x,p.z-pos.z)
  v.state='Trò chuyện'
 }else if(v.wait>0){
  v.wait=Math.max(0,v.wait-dt)
  v.state=action
  working=['Xay lúa','Chăm lúa','Bán hàng'].includes(action)
  if(!v.wait){
   if(working){v.cash+=3;v.shifts++}
   if(action==='Ăn trưa'&&v.cash>=3){v.cash-=3;v.meals++}
   v.index=(v.index+1)%v.route.length
  }
 }else if(d>.001){
  const f=Math.min(1,dt*1.65/d)
  v.hero.rotation.y=Math.atan2(p.x-x,p.z-z)
  p.x+=(x-p.x)*f;p.z+=(z-p.z)*f
  v.steps+=dt*8;swing=.56*Math.sin(v.steps);v.state='Đang đi'
 }else if(action)v.wait=action==='Nghỉ chân'?4:8
 else v.index=(v.index+1)%v.route.length
 for(const {k,arm,leg} of v.limbs){
  leg.rotation.x=k*swing
  arm.rotation.x=working?.84+.48*Math.sin(time*5+k):v.state==='Ăn trưa'?1.2:-k*swing
 }
 v.body.position.y=working?.06*Math.sin(time*5):Math.abs(swing)*.09
}
function speak(){
 talking=nearestPerson()
 if(!talking){note('Lại gần dân làng để nói chuyện');return}
 keys.clear();opened=false
 const v=talking
 const hi=v.met?'Gặp lại bạn rồi! ':'Chào bạn! '
 v.met=true
 const line=v===villagers[0]?
  (contract===2?'Cảm ơn bạn đã mang gỗ. Sạp của mình chắc chắn hơn rồi.':
   contract===0?'Mình cần 2 gỗ sửa sạp. Bạn giúp mình nhé? Mình trả 6 xu.':
   logs>=2?'Bạn mang đủ gỗ rồi. Giao cho mình nhé?':'Dùng F cạnh thân cây, rồi mang 2 gỗ về cho mình nhé.') :
  v===villagers[1]?(stage===3?'Đủ ba bó rồi, tới cối xay bấm E để bán lấy 6 xu.':'Mình xay lúa ở cối xay. Đi theo đường đất về phía cánh quạt nhé.') :
  (stage<3?'Ở ruộng có lúa chín. Tìm dấu vàng và bấm E để gặt từng bó.':'Gặt xong nhớ ghé quán mái đỏ ăn một bữa nhé!')
 $('dialog').textContent=v.name+' · '+v.job+'\n'+hi+line+'\n'+
  (v===villagers[0]&&contract<2?(contract===0?'Y  Nhận việc     ':logs>=2?'Y  Giao 2 gỗ     ':''):'')+'T / Esc  Đóng'
}
function dialogueKey(code){
 if(code==='KeyY'&&talking===villagers[0]){
  if(contract===0){contract=1;note('Đã nhận việc · Tìm 2 gỗ cho Mai')}
  else if(contract===1&&logs>=2){
   contract=2;logs-=2;coins+=6;talking.cash-=6;note('Đã sửa sạp · +6 xu')
  }else return
 }else if(!['KeyT','Escape'].includes(code))return
 talking=null;save()
}
function villageFrame(dt){
 for(const [i,v] of villagers.entries()){
  if(lan)lan.resident(v,i,dt)
  else advanceResident(v,dt)
  const p=v.hero.position,tag=$('person'+i)
  vector.copy(p);vector.y+=2.07;vector.project(cam)
  tag.hidden=!!talking||p.distanceTo(pos)>11||vector.z>1||vector.z< -1||Math.abs(vector.x)>.85||Math.abs(vector.y)>.78
  if(!tag.hidden){
   tag.style.left=(50+50*vector.x)+'%';tag.style.top=(50-50*vector.y)+'%'
   const caption=v.name+' · '+v.state
   if(tag.textContent!==caption)tag.textContent=caption
  }
 }
 const who=nearestPerson()
 $('dialog').hidden=!talking
 $('social').hidden=!!talking||(!who&&contract!==1)
 const social=(who?'T  Nói chuyện với '+who.name+'   ':'')+
   (contract===1?'Gỗ cho Mai '+Math.min(2,logs)+'/2 · '+Math.ceil(pos.distanceTo(villagers[0].hero.position))+' m':'')
 if($('social').textContent!==social)$('social').textContent=social
 if(talking){$('pack').hidden=true;$('prompt').hidden=true}
}
function remember(){
 return villagers.map(v=>({x:v.hero.position.x,z:v.hero.position.z,index:v.index,wait:v.wait,cash:v.cash,met:v.met,shifts:v.shifts,meals:v.meals}))
}
function recall(a){
 if([0,1,2].includes(a.contract))contract=a.contract
 for(const [i,v] of villagers.entries()){
  const s=a.people?.[i]
  if(!s||!v.route[s.index]||![s.index,s.cash,s.shifts,s.meals].every(n=>Number.isSafeInteger(n)&&n>=0)||
   ![s.x,s.z,s.wait].every(Number.isFinite)||s.wait<0||s.wait>10||!walk(s.x,s.z))continue
  v.hero.position.set(s.x,.03,s.z)
  for(const k of ['index','wait','cash','shifts','meals','met'])v[k]=s[k]
 }
}
// Reserved lots keep buildings clear of roads, crops and resident routes.
const lots=[
 {name:'Đồng lúa',x:-4.3,z:16,face:1},
 {name:'Đồi cối xay',x:-13,z:-8.6,face:1},
 {name:'Bờ sông',x:21.1,z:12.4,face:-1}
]
const roofs=[['Ngói đỏ',0xbc5038],['Xanh ngọc',0x247970],['Chàm',0x40528c]]
const priceWood=6
let home=null,plan=null,stored=0
const cabinWall={x:0,z:0,w:2.26,d:2.55,height:0}
walls.push(cabinWall)
const cabins=roofs.map(([,color])=>{
 const h=house(0,0,color,0,false)
 for(const k of [-1,1]){
  box(h,0x704027,k*1.6,.8,2.34,1.2,.32,.35)
  for(let i=-1;i<=1;i++){
   ball(h,0x55883d,k*1.6+i*.33,1.02,2.38,.22,.19,.18)
   ball(h,i?0xff8262:0xffda69,k*1.6+i*.33,1.17,2.42,.12,.12,.12)
  }
 }
 box(h,0xb58357,0,.06,2.52,1.62,.12,.95)
 box(h,0x8a4b28,1.59,.34,2.7,1,.64,.64)
 box(h,0xffbd54,1.59,.52,3.04,.22,.2,.08)
 ball(h,0xffdc70,0,2.45,2.29,.19,.23,.18)
 batchMeshes(h,()=>true)
 h.visible=false
 return h
})
function displayCabin(choice){
 cabins.forEach((h,i)=>{
  h.visible=choice?.roof===i
  if(!h.visible)return
  const lot=lots[choice.lot]
  h.position.set(lot.x,0,lot.z)
  h.rotation.y=lot.face*Math.PI/2
 })
}
function setHome(choice){
 wallVersion++
 home=choice
 displayCabin(choice)
 const lot=lots[choice.lot]
 Object.assign(cabinWall,{x:lot.x,z:lot.z,height:5})
}
function atDoor(){
 if(!home)return false
 const l=lots[home.lot]
 return Math.hypot(pos.x-l.x-l.face*3.45,pos.z-l.z)<1.8
}
function goHome(){
 const l=lots[home.lot]
 pos.set(l.x+l.face*3.55,.15,l.z)
 speedY=0;hero.rotation.y=yaw=l.face*Math.PI/2;pitch=.24
 keys.clear();guide=false;opened=false
 note('Nhà của bạn · '+l.name)
}
function buildKey(code){
 if(code==='Escape'||code==='KeyH'){
  plan=null;displayCabin(null);return
 }
 if(code==='KeyA'||code==='ArrowLeft')plan.lot=(plan.lot+2)%3
 if(code==='KeyD'||code==='ArrowRight')plan.lot=(plan.lot+1)%3
 if(code==='KeyW'||code==='ArrowUp')plan.roof=(plan.roof+1)%3
 if(code==='KeyS'||code==='ArrowDown')plan.roof=(plan.roof+2)%3
 displayCabin(plan)
 if(code!=='Enter'||logs<priceWood)return
 logs-=priceWood
 setHome(plan);plan=null
 goHome();save()
}
function homeHUD(){
 $('building').hidden=!plan
 $('porch').hidden=!!plan||!!talking||!atDoor()
 if(!lan&&!$('porch').hidden){
  const message='NHÀ CỦA BẠN　·　Kho '+stored+' gỗ　·　Túi '+logs+' gỗ\nE  Vào nhà　　 Z  Cất 1 gỗ　　 X  Lấy 1 gỗ'
  if($('porch').textContent!==message)$('porch').textContent=message
 }
 if(!plan)return
 const l=lots[plan.lot]
 cam.position.set(l.x+l.face*11.3,7.2,l.z+4.5*l.face)
 cam.lookAt(l.x,1.25,l.z)
 cam.updateMatrixWorld()
 for(const id of ['spot','prompt','pack','social','person0','person1','person2','toast'])$(id).hidden=true
 marker.visible=false
 const hint=logs<priceWood?'Thiếu '+(priceWood-logs)+' gỗ · Esc để đi chặt cây':'Enter  Xây và trừ 6 gỗ · Chọn một lần'
 const text='Lô '+(plan.lot+1)+'/3 · '+l.name+'　 /　Mái '+roofs[plan.roof][0]+'\nA D  Đổi đất　 W S  Đổi mái　 Esc  Hủy\n'+hint
 if($('building').textContent!==text)$('building').textContent=text
}
// Game time advances two village minutes per second of active play.
let minutes=480,energy=100,inside=false,style=0,layout=0
const nightSky=new T.Color(0x162442),daySky=new T.Color(0x9fdfff),sunset=new T.Color(0xffab73)
const warm=new T.Color(0xffab6c),noon=new T.Color(0xfff3d2)
const room=new T.Scene(),roomCam=new T.OrthographicCamera(-6,6,5,-5,.1,70)
room.background=new T.Color(0x263b40)
roomCam.position.set(3,11,14);roomCam.lookAt(0,1,0)
room.add(new T.HemisphereLight(0xfff2db,0xffd6b1,1.9))
const lamp=new T.DirectionalLight(0xffdcaa,1.85)
lamp.position.set(4,9,5);room.add(lamp)
const wallsIn=group(room)
box(wallsIn,wood,0,-.22,0,9.3,.4,7.25)
for(let i=0;i<14;i++)box(wallsIn,i%2?0xd99960:0xd28c53,0,0,i*.5-3.25,9,.09,.485)
box(wallsIn,cream,0,1.75,-3.5,9.2,3.5,.2)
for(const k of [-1,1]){
 box(wallsIn,cream,4.55*k,1.65,0,.18,3.3,7)
 box(wallsIn,wood,4.55*k,3.32,0,.24,.16,7.1)
 for(const z of [-3.45,3.4])box(wallsIn,wood,4.5*k,1.72,z,.25,3.45,.25)
 box(wallsIn,wood,1.38*k,1.98,-3.26,.12,1.92,.22)
}
box(wallsIn,wood,0,3.49,-3.48,9.3,.22,.28)
for(const y of [1.05,1.95,2.9])box(wallsIn,wood,0,y,-3.22,2.88,.1,.15)
box(wallsIn,wood,0,1.96,-3.23,.09,1.85,.15)
const pane=box(room,0x9fdfff,0,1.98,-3.33,2.72,1.85,.06)
pane.material=new T.MeshBasicMaterial()
box(wallsIn,wood,0,1,-3.1,3.24,.14,.52)
box(wallsIn,0x78462f,0,.075,3.18,1.94,.06,.57)
for(const x of [-3.55,3.55]){
 mesh(wallsIn,cylinder,0xb65439,x,.4,2.55,.34,.68,.34)
 for(let i=0;i<5;i++)ball(wallsIn,i%2?0x39856a:0x72a64c,x+.25*Math.cos(i*2),1+i*.11,2.55+.2*Math.sin(i*2),.29,.44,.3)
}
batchMeshes(wallsIn,()=>true)
const bed=group(room),desk=group(room)
box(bed,wood,0,.38,0,2,.62,3.42)
box(bed,wood,0,.86,-1.66,2.1,1.38,.16)
box(bed,0xfff0d7,0,.83,0,1.95,.35,3.25)
box(bed,0xfff9ef,0,1.08,-1.12,1.37,.21,.6)
const blanket=box(bed,0x337d86,0,1.015,.5,2,.17,2.23)
box(bed,cream,0,1.12,-.45,2,.06,.31)
box(desk,wood,0,1,0,2.18,.15,1.2)
for(const x of [-.9,.9])for(const z of [-.45,.45])box(desk,wood,x,.51,z,.13,1,.13)
mesh(desk,cylinder,0x54362b,.6,1.38,0,.08,.66,.08)
mesh(desk,cone,0xffbc54,.6,1.78,0,.47,.58,.47)
if(typeof connectVillage!=='function')for(let i=0;i<3;i++)box(desk,[0xa84832,0x46747c,0xffce78][i],-.5,1.125+i*.11,0,.56,.105,.73).rotation.y=i*.16
const rug=box(room,0x337d86,0,.068,.45,4.15,.036,3.42)
for(const x of [-1.82,1.82])box(room,cream,x,.092,.45,.085,.02,3.4)
for(const z of [-.99,1.89])box(room,cream,0,.092,z,3.67,.02,.085)
const themes=[['Biển ngọc',0x287c7b],['Đất nung',0xb84e31],['Hoa cà',0x766293]]
const fabric=new T.MeshLambertMaterial()
rug.material=blanket.material=fabric
for(const k of [-1,1])box(room,cream,1.58*k,2.04,-3.1,.42,2.14,.18).material=fabric
const guest=character(0,2.5,0x17827c,0xffc758)
room.add(guest.hero,guest.hero.userData.shade)
guest.hero.userData.shade.position.y=.13
const rp=guest.hero.position
function decorate(){
 fabric.color.setHex(themes[style][1])
 bed.position.set(layout?3:-3,0,-1.44)
 desk.position.set(layout?-3:3,0,-2.3)
}
decorate()
function freeRoom(x,z){
 if(Math.abs(x)>4.03||Math.abs(z)>3.13)return false
 if(Math.abs(x)>2.8&&z>1.8)return false
 if(Math.abs(x-bed.position.x)<1.34&&z<.64)return false
 return !(Math.abs(x-desk.position.x)<1.45&&Math.abs(z+2.3)<1)
}
const besideBed=()=>Math.hypot(rp.x-bed.position.x,rp.z+.45)<2.1
const nearTable=(x,z)=>Math.hypot(x-desk.position.x,z-desk.position.z)<2.1
function spend(amount){energy=Math.max(0,energy-amount)}
function startRoom(){
 keys.clear();inside=true;opened=false;guide=false;drag=false
 rp.set(0,.1,2.55);guest.hero.rotation.y=0;notice=0
}
function inKey(code){
 if(code==='Escape'||code==='KeyH'){inside=false;keys.clear();goHome()}
 else if(code==='KeyM'){style=(style+1)%themes.length;decorate()}
 else if(code==='KeyL'){
  layout=1-layout;decorate()
  if(!freeRoom(rp.x,rp.z))rp.set(0,.1,1.8)
 }else if(code==='KeyE'){
  if(besideBed()){
   minutes=(Math.floor(minutes/1440)+1)*1440+420
   energy=100;hunger=Math.min(100,hunger+12)
   note('Đã ngủ tới 07:00 · Hồi đầy năng lượng')
  }else note('Đi đến cạnh giường để ngủ')
 }else if(code==='Digit3')trade(code)
 save()
}
function clockFrame(dt){
 if(!plan&&!talking)minutes+=dt*2
 const hour=(minutes%1440)/60
 const light=T.MathUtils.smoothstep(hour,5,8)*(1-T.MathUtils.smoothstep(hour,17,20))
 const amber=4*light*(1-light)
 scene.background.copy(nightSky).lerp(daySky,light).lerp(sunset,.78*amber)
 scene.fog.color.copy(scene.background)
 ambient.intensity=.82+.83*light
 ambient.color.copy(nightSky).lerp(daySky,.52+.48*light)
 sun.intensity=.48+1.57*light
 sun.color.copy(noon).lerp(warm,amber)
 pane.material.color.copy(scene.background)
 const pad=n=>String(Math.floor(n)).padStart(2,'0')
 const text='Ngày '+(1+Math.floor(minutes/1440))+' · '+pad(hour)+':'+pad(minutes%60)+'　⚡ '+Math.ceil(energy)+'/100'
 if($('clock').textContent!==text)$('clock').textContent=text
}
function roomFrame(dt){
 const x=Number(keys.has('KeyD'))-Number(keys.has('KeyA'))
 const z=Number(keys.has('KeyS'))-Number(keys.has('KeyW'))
 if(x||z){
  guest.hero.rotation.y=Math.atan2(-x,-z)
  const d=3.7*dt/Math.hypot(x,z)
  if(freeRoom(rp.x+x*d,rp.z))rp.x+=x*d
  if(freeRoom(rp.x,rp.z+z*d))rp.z+=z*d
 }
 for(const {k,arm,leg} of guest.limbs){
  leg.rotation.x=(x||z)?k*Math.sin(time*9)*.52:0
  arm.rotation.x=-leg.rotation.x
 }
 guest.hero.userData.shade.position.set(rp.x,.13,rp.z)
 const aspect=innerWidth/innerHeight,half=Math.max(5.55,6.35/aspect)
 if(roomCam.top!==half||roomCam.right!==half*aspect){
  Object.assign(roomCam,{left:-half*aspect,right:half*aspect,top:half,bottom:-half})
  roomCam.updateProjectionMatrix()
 }
 const hint=lan&&lan.indoor(dt)
 const text=hint||(besideBed()?'E　Ngủ tới 07:00 ngày mai':'WASD　Đi tới giường bên '+(layout?'phải':'trái'))
 const info=text+'　·　Đói '+hunger+'%\nM　Đổi màu · '+themes[style][0]+'　　 L　Đổi bố trí　　 Esc　Ra ngoài'+(lan?'　 I　Hướng dẫn':'')
 if($('indoor').textContent!==info)$('indoor').textContent=info
 if(time>notice&&$('toast').textContent)$('toast').textContent=''
 if(time>saveTime){save();saveTime=time+3}
 renderer.render(room,roomCam)
}
function save(){
 if(lan)return
 const data=JSON.stringify({minutes,energy,inside,style,layout,rx:rp.x,rz:rp.z,home,stored,fish,contract,people:remember(),coins,hunger,food,stage,round,logs,apples,x:pos.x,z:pos.z,yaw,cut:forest.map(t=>t.cut)})
 if(data===lastSave)return
 try{localStorage.setItem(storeKey,data);lastSave=data;$('save').textContent='✓ Đã lưu'}
 catch{$('save').textContent='Không lưu được trên trình duyệt này'}
}
function restore(){
 try{
  const a=JSON.parse(localStorage.getItem(storeKey))
  if(!a)return
  if(![a.coins,a.hunger,a.food,a.stage,a.round,a.logs,a.apples].every(n=>Number.isSafeInteger(n)&&n>=0)||
    a.hunger>100||a.stage>4||!Number.isFinite(a.yaw)||!walk(a.x,a.z)||!Array.isArray(a.cut)||
    a.cut.length!==forest.length||a.cut.some(c=>typeof c!=='boolean'))return
  ;({coins,hunger,food,stage,round,logs,apples,yaw}=a)
  pos.set(a.x,.03,a.z);count=stage===4?0:stage
  crops.forEach((g,i)=>g.scale.y=i<stage?.17:1)
  forest.forEach((t,i)=>fell(t,a.cut[i]))
  fish=Number.isSafeInteger(a.fish)&&a.fish>=0?a.fish:0
  if(Number.isInteger(a.home?.lot)&&lots[a.home.lot]&&Number.isInteger(a.home.roof)&&roofs[a.home.roof]){
   setHome(a.home)
   stored=Number.isSafeInteger(a.stored)&&a.stored>=0?a.stored:0
   if(!walk(pos.x,pos.z))goHome()
  }
  if(Number.isFinite(a.minutes)&&a.minutes>=0)minutes=a.minutes
  if(Number.isFinite(a.energy)&&a.energy>=0&&a.energy<=100)energy=a.energy
  layout=a.layout===1?1:0
  style=Number.isInteger(a.style)&&themes[a.style]?a.style:0
  decorate()
  inside=false
  if(home&&a.inside===true){
   startRoom()
   if(Number.isFinite(a.rx)&&Number.isFinite(a.rz)&&freeRoom(a.rx,a.rz))rp.set(a.rx,.1,a.rz)
  }
  recall(a)
  note('Đã tiếp tục vụ '+(round+1))
 }catch{}
}
function reset(){pos.set(0,.03,9.6);speedY=0;yaw=0;pitch=.32;hero.rotation.y=0}
onkeydown=e=>{
 if(e.ctrlKey||e.altKey||e.metaKey)return
 if(lan&&lan.key(e))return
 if(e.code==='KeyG'&&!e.repeat){
  lite=!lite;slowSeconds=fastSeconds=0;resize()
  try{localStorage.setItem('village-lite',lite?'on':'off')}catch{}
  return
 }
 if(e.code==='Space')e.preventDefault()
 if(inside){
  if(['KeyW','KeyA','KeyS','KeyD'].includes(e.code))keys.add(e.code)
  else if(!e.repeat)inKey(e.code)
  return
 }
 if(talking){if(!e.repeat)dialogueKey(e.code);return}
 if(cutting)return
 if(cast&&e.code==='Escape'){endCast('Đã thu cần');return}
 if(e.code==='KeyC'){if(!e.repeat)fishing();return}
 if(cast)return
 if(plan){if(!e.repeat)buildKey(e.code);return}
 if(e.code==='KeyH'&&!e.repeat){
  if(home){goHome();save()}
  else{
   keys.clear();opened=false;guide=false;drag=false
   plan={lot:0,roof:0};displayCabin(plan)
  }
  return
 }
 if(atDoor()&&e.code==='KeyE'&&!e.repeat){startRoom();save();return}
 if(atDoor()&&!e.repeat&&['KeyZ','KeyX'].includes(e.code)){
  if(e.code==='KeyZ'&&logs>0){logs--;stored++}
  else if(e.code==='KeyX'&&stored>0){logs++;stored--}
  else note('Không còn gỗ để chuyển')
  save();return
 }
 if(e.code==='KeyT'){if(!e.repeat){speak();save()}return}
 keys.add(e.code)
 if(e.repeat)return
 if(e.code==='KeyB')opened=!opened
 if(e.code==='KeyF')chop()
 if(['Digit1','Digit2','Digit3','Digit4'].includes(e.code))trade(e.code)
 if(e.code==='KeyE')interact()
 if(e.code==='KeyR')reset()
 save()
 if(e.code==='Space'&&pos.y<=.031&&energy>=2){spend(2);speedY=6.2}
}
onkeyup=e=>keys.delete(e.code)
onblur=()=>{keys.clear();drag=false}
const canvas=renderer.domElement
canvas.onpointerdown=e=>{drag=true;canvas.setPointerCapture(e.pointerId)}
canvas.onlostpointercapture=canvas.onpointerup=()=>drag=false
canvas.onpointermove=e=>{
 if(drag&&!cast&&!plan&&!inside){yaw-=e.movementX*.006;pitch=T.MathUtils.clamp(pitch+e.movementY*.005,.12,1.1)}
}
canvas.onwheel=e=>zoom=T.MathUtils.clamp(zoom+e.deltaY*.004,3,10)
function clear(x,z,pad=.32,y=0){
 return !walls.some(b=>b.height>y&&Math.abs(x-b.x)<b.w+pad&&Math.abs(z-b.z)<b.d+pad)
}
function walk(x,z){
 return x>-21&&x<23&&Math.abs(z)<20&&(!(x>11.8&&x<17.2)||Math.abs(z-2)<1.45)&&clear(x,z)
}
const actors=[hero,...villagers.map(v=>v.hero)]
const vector=new T.Vector3(),aim=new T.Vector3(),offset=new T.Vector3()
const cameraCache={version:-1,aim:new T.Vector3(),offset:new T.Vector3()}
function cameraDistance(){
 const c=cameraCache
 if(c.version===wallVersion&&c.zoom===zoom&&c.aim.equals(aim)&&c.offset.equals(offset))return c.length
 c.version=wallVersion;c.zoom=zoom;c.aim.copy(aim);c.offset.copy(offset)
 c.length=zoom
 for(let d=.35;d<zoom;d+=.16){
  if(!clear(aim.x+offset.x*d,aim.z+offset.z*d,.2,aim.y+offset.y*d)){
   c.length=Math.max(.32,d-.18);break
  }
 }
 return c.length
}
function frame(dt){
 time+=dt;sails.rotation.z=time*.5
 clockFrame(dt)
 $('indoor').hidden=!inside
 if(inside){roomFrame(dt);return}
 const down=k=>Number(keys.has(k))
 yaw+=dt*1.8*(down('ArrowLeft')-down('ArrowRight'))
 const dx=down('KeyD')-down('KeyA'),dz=down('KeyS')-down('KeyW')+down('ArrowDown')-down('ArrowUp')
 const run=energy>0&&(down('ShiftLeft')||down('ShiftRight'))
 if(run&&(dx||dz))spend(dt*4)
 if(!dx&&!dz&&!cutting&&!cast&&!plan&&!talking&&energy<40)energy=Math.min(40,energy+dt*2)
 vector.set(dx,0,dz).normalize().applyAxisAngle(T.Object3D.DEFAULT_UP,yaw)
 if(dx||dz){
  hero.rotation.y=Math.atan2(-vector.x,-vector.z)
  vector.multiplyScalar((run?7:4)*dt)
  if(walk(pos.x+vector.x,pos.z))pos.x+=vector.x
  if(walk(pos.x,pos.z+vector.z))pos.z+=vector.z
  phase+=dt*(run?14:9)
 }
 speedY-=17*dt;pos.y+=speedY*dt
 if(pos.y<.03){pos.y=.03;speedY=0}
 const swing=pos.y>.04?.48:dx||dz?Math.sin(phase)*.63:0
 for(const {leg,arm,k} of limbs){
  leg.rotation.x=k*swing;arm.rotation.x=-k*swing
 }
 body.position.y=Math.abs(swing)*.11
 toolsFrame()
 aim.copy(pos);aim.y+=1.08
 offset.set(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch))
 const length=cameraDistance()
 hero.visible=length>1.15
 cam.position.copy(aim).addScaledVector(offset,length);cam.lookAt(aim);cam.updateMatrixWorld()
 const [x,z]=target(),meters=Math.ceil(distance())
 marker.position.set(x,1.45+Math.sin(time*3)*.12,z)
 vector.copy(marker.position);vector.y+=.35;vector.project(cam)
 const visible=vector.z<1&&vector.z>-1&&Math.abs(vector.x)<.84&&Math.abs(vector.y)<.78
 const angle=Math.atan2(x-pos.x,pos.z-z)+yaw
 const arrow=['↑','↗','→','↘','↓','↙','←','↖'][(Math.round(angle*4/Math.PI)%8+8)%8]
 const near=distance()<=1.8
 const set=(id,s)=>{if($(id).textContent!==s)$(id).textContent=s}
 set('task',stage<3?'Gặt ba bó lúa':stage===3?'Bán lúa ở cối xay':'Ăn cơm ở quán mái đỏ')
 set('bag',coins+' xu　·　Đói '+hunger+'%　·　Lúa '+count+'/3')
 set('hint','Vụ '+(round+1)+'　·　'+(near?'Đã đến nơi':arrow+'  '+meters+' m'))
 $('spot').hidden=near||!visible
 $('spot').style.left=(50+vector.x*50)+'%';$('spot').style.top=(50-vector.y*50)+'%'
 const action=lan?lan.action():label()
 set('spot',action+'　'+meters+' m')
 $('prompt').hidden=!near
 if(near)set('prompt','E　'+action)
 const t=!near&&nearby()
 if(!near&&t){$('prompt').hidden=false;set('prompt','F　Chặt cây · +2 gỗ')}
 const atMarket=market()
 if(atMarket){$('prompt').hidden=false;set('prompt',lan?lan.marketHint():'1　Bán gỗ　·　2　Mua táo')}
 $('pack').hidden=!opened&&!atMarket
 if(!lan&&!$('pack').hidden)
 set('pack',(market()?'SẠP ĐẦU LÀNG':'TÚI ĐỒ')+'\n'+logs+' gỗ　·　'+apples+' táo　·　'+count+' lúa　·　'+fish+' cá\n3　Ăn táo · giảm 20 đói\n'+(market()?'1　Bán hết gỗ · 2 xu/gỗ\n2　Mua táo · 2 xu\n4　Bán hết cá · 4 xu/con':'Sạp xanh bên phải điểm xuất phát'))
 villageFrame(dt)
 if(!talking){
  if((guide||bankSide()||cast)&&!atDoor()){
   $('prompt').hidden=false
   let msg='C　Thả câu'
   if(!bankSide()){
    const bx=pos.x>14.5?18:11,bz=pos.z>2?6:-2
    msg='Bờ sông '+angleTo(bx,bz)+' '+Math.ceil(Math.hypot(pos.x-bx,pos.z-bz))+' m · C ẩn'
   }
   if(cast){
    msg=cast.caught?'Đang thu cá…':time<cast.bite?'Chờ cá cắn…　Esc thu cần':'C　Kéo ngay!　'+(cast.bite+2-time).toFixed(1)+' s'
    $('spot').hidden=true
   }
   set('prompt',msg)
  }
  if(cutting){$('prompt').hidden=false;set('prompt','Đang chặt cây…')}
 }
 marker.visible=true;$('toast').hidden=false
 homeHUD()
 if(lan)lan.draw(dt,set)
 if(time>saveTime){save();saveTime=time+3}
 if(time>notice)set('toast','')
 for(const actor of actors){
  const shade=actor.userData.shade
  shade.visible=lite&&actor.visible
  shade.position.set(actor.position.x,actor.position.x>11.8&&actor.position.x<17.2?.13:.034,actor.position.z)
 }
 renderer.render(scene,cam)
}
let last=performance.now()
let frames=0,since=last
function loop(now){
 if(lite&&now-last<10&&frames>0){requestAnimationFrame(loop);return}
 frame(Math.min(.06,(now-last)/1000));last=now
 frames++
 if(now-since>=1000){
  const fps=Math.round(frames*1000/(now-since))
  $('fps').textContent=fps+' FPS'
  if(now-since<1500)tuneQuality(fps)
  since=now;frames=0
 }
 requestAnimationFrame(loop)
}
if(typeof connectVillage==='function')lan=connectVillage()
else restore()
if(typeof window!=='undefined')window.addEventListener('pagehide',save)
loop(last)
