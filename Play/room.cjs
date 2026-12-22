const {randomBytes}=require('node:crypto')
const token=()=>randomBytes(16).toString('hex')
function player(i){
 return {name:i?'Khách':'Chủ làng',x:i?1:-1,z:9.6,y:.03,angle:0,coins:10,logs:0,apples:0,hunger:55}
}
function createRoom(old){
 const world=require('./world.cjs')()
 const state=old||{stage:0,round:0,food:0,minutes:480,cut:[],players:[player(0),player(1)],rev:0,event:'Cùng gặt 3 bó lúa'}
 const tickets=[token(),token()]
 const sessions=[null,null]
 let npc=world.advance(0)
 function tick(dt){
  if(sessions.some(s=>s&&Date.now()-s.seen<6000)){
   state.minutes+=dt*2
   npc=world.advance(dt)
  }
 }
 function trade(p,cmd){
  const near=([x,z],radius)=>Math.hypot(x-p.x,z-p.z)<=radius
  const fail=msg=>({ok:false,msg})
  const done=(msg,energy=0)=>{state.rev++;state.event=p.name+' · '+msg;return {ok:true,msg,energy}}
  if(cmd.rev!==state.rev)return fail('Làng vừa thay đổi. Thử lại nhé.')
  if(cmd.op==='use'){
   const i=state.stage
   if(!near(world.goals[i],1.85))return fail('Hãy tới gần dấu vàng')
   if(i<3){
    state.stage++
    p.hunger=Math.min(100,p.hunger+8)
    return done('Gặt bó '+state.stage+'/3',-4)
   }
   if(i===3){
    for(const person of state.players)person.coins+=3
    state.food=1;state.stage=4
    return done('Bán lúa · mỗi người +3 xu')
   }
   const [cost,relief]=world.meal(p.coins,p.hunger,state.food)
   if(!state.food||p.coins<cost)return fail('Hết cơm hoặc thiếu xu')
   p.coins-=cost;p.hunger=Math.max(0,p.hunger-relief)
   state.food=0;state.stage=0;state.round++;state.cut=[]
   return done('Ăn phần cuối · vụ mới bắt đầu',25)
  }
  if(cmd.op==='chop'){
   const t=Number.isInteger(cmd.tree)&&world.forest[cmd.tree]
   if(!t||state.cut.includes(cmd.tree)||!near([t.x,t.z],2.15))return fail('Không thể chặt cây này')
   state.cut.push(cmd.tree);p.logs+=2;p.hunger=Math.min(100,p.hunger+5)
   return done('Chặt cây · +2 gỗ',-6)
  }
  if(cmd.op==='eat'&&p.apples&&p.hunger){
   p.apples--;p.hunger=Math.max(0,p.hunger-20);return done('Ăn táo',15)
  }
  if(!near([3.6,9.6],2.5))return fail('Hãy tới sạp xanh')
  if(cmd.op==='sell'&&p.logs){p.coins+=2*p.logs;p.logs=0;return done('Bán gỗ')}
  if(cmd.op==='buy'&&p.coins>=2){p.coins-=2;p.apples++;return done('Mua táo')}
  return fail('Kiểm tra lại túi đồ')
 }
 function request(body){
  const i=tickets.indexOf(body.ticket)
  if(i<0)throw Error('Liên kết phòng không đúng hoặc đã hết hạn')
  const now=Date.now(),p=state.players[i]
  let s=sessions[i]
  if(body.join){
   if(s&&s.id!==body.session&&now-s.seen<6000)throw Error('Chỗ này đang được dùng. Đóng tab cũ và chờ 6 giây.')
   if(!s||s.id!==body.session)s=sessions[i]={id:token(),seq:0,seen:now,budget:0}
   const name=String(body.name||'').trim().slice(0,18)
   if(name)p.name=name
  }else if(!s||body.session!==s.id)throw Error('Vui lòng vào lại phòng')
  let correct=false
  if(!body.join){
   const {x,z,y,angle}=body
   s.budget=Math.min(2,s.budget+(now-s.seen)*.008)
   const d=Math.hypot(x-p.x,z-p.z)
   if(body.reset){p.x=i?1:-1;p.z=9.6;correct=true}
   else if([x,z,y,angle].every(Number.isFinite)&&d<=s.budget+.04&&world.walk(x,z)){
    s.budget=Math.max(0,s.budget-d)
    Object.assign(p,{x,z,y:Math.min(1.4,Math.max(.03,y)),angle})
   }else correct=true
  }
  s.seen=now
  if(!body.join&&!correct&&body.cmd&&Number.isSafeInteger(body.cmd.seq)&&body.cmd.seq===s.seq+1){
   s.seq++;s.result=trade(p,body.cmd)
  }
  if(correct&&body.cmd&&body.cmd.seq===s.seq+1){
   s.seq++;s.result={ok:false,msg:'Vị trí vừa đồng bộ. Vui lòng thử lại.'}
  }
  return {state,npc,i,session:s.id,correct,seq:s.seq,result:s.result,
   online:sessions.map(a=>!!a&&now-a.seen<6000)}
 }
 return {state,tickets,request,tick}
}
module.exports={createRoom}
