'use strict'
// Coordinates are destinations, not scripted routes. Paths stay on walkable terrain.
const profiles=[
 {name:'Mai',trait:'Cởi mở',work:'Bán hàng',start:420,end:1170,bed:1260,limit:66,range:10,
  home:[7,13.5],shop:[2,9.5],cafe:[6,-3],spawn:[1.45,8.55],hunger:66},
 {name:'An',trait:'Chăm chỉ',work:'Xay lúa',start:480,end:1080,bed:1320,limit:72,range:6,
  home:[-9,-13.5],shop:[-4,-8],cafe:[5,-3.5],spawn:[-1.35,6.4],hunger:35},
 {name:'Lan',trait:'Dậy sớm',work:'Chăm lúa',start:360,end:1020,bed:1200,limit:60,range:8,
  home:[-12.5,6],shop:[-5,5.5],cafe:[8,-2.5],spawn:[-5,2.5],hunger:48}
]
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
function life(state,world){
 const crowd=state.residents??=profiles.map(p=>({
  x:p.spawn[0],z:p.spawn[1],angle:Math.PI,hunger:p.hunger,energy:92,cash:6,
  shifts:0,meals:0,worked:0,asked:-1,ask:null,until:0,mode:'',action:'Bắt đầu ngày',startAt:state.minutes+12
 }))
 const routes=new Map(),tiles=new Map()
 const key=(x,z)=>x*1000+z
 const open=(x,z)=>{
  const k=key(x,z)
  if(!tiles.has(k))tiles.set(k,world.walk(x/2,z/2))
  return tiles.get(k)
 }
 // Cache a breadth-first distance field for each destination.
 function field(x,z){
  const id=key(x,z)
  if(routes.has(id))return routes.get(id)
  if(routes.size>=20)routes.clear()
  const queue=[[x,z]],next=new Map([[id,null]])
  for(let i=0;i<queue.length;i++){
   const [a,b]=queue[i]
   for(const [u,v] of [[a+1,b],[a-1,b],[a,b+1],[a,b-1]]){
    const k=key(u,v)
    if(next.has(k)||!open(u,v))continue
    next.set(k,queue[i]);queue.push([u,v])
   }
  }
  routes.set(id,next)
  return next
 }
 const legs=[]
 function travel(r,i,target,dt){
  const x=Math.round(target[0]*2),z=Math.round(target[1]*2)
  let budget=dt*1.65
  while(budget>0){
   let leg=legs[i]
   if(!leg){
    const u=Math.round(r.x*2),v=Math.round(r.z*2)
    if(r.x!==u/2||r.z!==v/2)leg=[u,v]
    else if(x===u&&z===v)return true
    else leg=field(x,z).get(key(u,v))
    if(!leg){r.action='Chờ đường';return false}
    legs[i]=leg
   }
   const dx=leg[0]/2-r.x,dz=leg[1]/2-r.z,d=Math.hypot(dx,dz)
   r.angle=Math.atan2(-dx,-dz)
   if(d>budget){r.x+=dx*budget/d;r.z+=dz*budget/d;return false}
   r.x=leg[0]/2;r.z=leg[1]/2;legs[i]=null;budget-=d
  }
  return false
 }
 function update(dt,players=[],listeners=[]){
  const t=state.minutes,h=t%1440,day=Math.floor(t/1440),elapsed=dt*2
  return crowd.map((r,i)=>{
   const f=profiles[i],night=h<f.start||h>=f.bed
   const snapshot=()=>[r.x,r.z,r.angle,r.action,f.trait,r.moving]
   r.moving=false
   r.hunger=Math.min(100,r.hunger+elapsed*(night?.025:.095))
   if(r.ask!==null&&(!players[r.ask]?.apples||r.until<=t||night||r.hunger<f.limit))r.ask=null
   if(listeners[i]){
    const p=listeners[i]
    r.angle=Math.atan2(r.x-p.x,r.z-p.z);r.action='Trò chuyện'
    return snapshot()
   }
   if(!night&&t<r.startAt){r.action=i===0?'Mở sạp':'Chuẩn bị đi làm';return snapshot()}
   if(!night&&t<r.eatingUntil){r.action='Ăn cơm';return snapshot()}
   if(night)r.mode='sleep'
   else if(r.energy<18||(r.mode==='rest'&&r.energy<75))r.mode='rest'
   else if(r.hunger>=f.limit&&r.cash>=3){
    if(r.asked!==day&&h>=f.start+8){
     const eligible=players.map((p,k)=>({p,k})).filter(({p,k})=>p?.apples>0&&dist(r,p)<=f.range&&!crowd.some(a=>a.ask===k))
     eligible.sort((a,b)=>b.p.bonds[i].points-a.p.bonds[i].points||dist(r,a.p)-dist(r,b.p))
     if(eligible.length){
      r.ask=eligible[0].k;r.asked=day;r.until=t+45
     }
    }
    r.mode=r.ask===null?'eat':'ask'
   }else r.mode=h<f.end||r.cash<3?'work':'home'
   if(r.mode!=='ask')r.ask=null
   const mode=r.mode,p=players[r.ask]
   const target=mode==='work'?f.shop:mode==='eat'?f.cafe:mode==='ask'?[p.x,p.z]:f.home
   const close=mode==='ask'&&dist(r,p)<1.8
   r.action=mode==='work'?'Đi làm':mode==='eat'?'Đi ăn':mode==='ask'?'Tìm bạn xin táo':'Về nhà'
   if(!close&&!travel(r,i,target,dt)){r.moving=r.action!=='Chờ đường';return snapshot()}
   if(mode==='ask'){
    r.angle=Math.atan2(r.x-p.x,r.z-p.z);r.action='Xin một quả táo'
   }else if(mode==='work'){
    r.action=f.work;r.worked+=elapsed;r.energy=Math.max(0,r.energy-elapsed*.13)
    if(r.worked>=120){r.worked-=120;r.shifts++;r.cash+=3}
   }else if(mode==='eat'){
    r.cash-=3;r.meals++;r.hunger=Math.max(0,r.hunger-55);r.action='Ăn cơm';r.eatingUntil=t+12
   }else{
    r.action=night?'Ngủ':'Nghỉ tại nhà'
    r.energy=Math.min(100,r.energy+elapsed*.42)
   }
   return snapshot()
  })
 }
 return {update,resetPaths(){tiles.clear();routes.clear();legs.length=0}}
}
module.exports={life,profiles}
