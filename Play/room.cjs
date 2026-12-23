const {randomBytes}=require('node:crypto')
const {life,profiles}=require('./life.cjs')
const token=()=>randomBytes(16).toString('hex')
const jobs=[
 {name:'Nông dân',task:'Gặt 2 bó lúa',hint:'E gần dấu vàng ở ruộng. Có thể làm qua nhiều vụ.',target:2,pay:5},
 {name:'Tiều phu',task:'Chặt 2 cây',hint:'F sát cây. Cây mọc lại vào vụ mới.',target:2,pay:6},
 {name:'Ngư dân',task:'Câu 1 cá',hint:'C bên bờ sông, bấm C lần nữa khi cá cắn.',target:1,pay:4}
]
function credit(p,id){
 if(p.job?.id===id&&p.job.count<jobs[id].target)p.job.count++
}
function player(i){
 return {name:i?'Khách':'Chủ làng',x:i?1:-1,z:9.6,y:.03,angle:0,coins:10,logs:0,apples:0,hunger:55}
}
function createRoom(old,clock=Date.now,random=Math.random){
 const world=require('./world.cjs')()
 const state=old||{stage:0,round:0,food:0,minutes:480,cut:[],players:[player(0),player(1)],rev:0,event:'Cùng gặt 3 bó lúa'}
 for(const p of state.players){
  p.fish??=0
  p.contract??=0
  p.job??=null
  p.completed??=[0,0,0]
  p.bonds??=[0,1,2].map(i=>({points:i===0&&p.contract===2?1:0,chat:-1,gift:-1}))
 }
 state.style??=0
 state.layout??=0
 state.nights??=0
 state.servings??=0
 const stock=state.market??={apples:4,logs:0,fish:0}
 function advance(minutes){
  const before=Math.floor((state.minutes-420)/1440)
  state.minutes+=minutes
  if(Math.floor((state.minutes-420)/1440)>before)stock.apples=4
 }
 world.arrange(state.layout)
 state.stored??=0
 if(state.home)world.setHome(state.home)
 const tickets=[token(),token()]
 const sessions=[null,null]
 const brain=life(state,world)
 let npc=brain.update(0)
 function tick(dt){
  if(sessions.some(s=>s&&clock()-s.seen<6000)){
   advance(dt*2)
   const listeners=npc.map((_,i)=>{
    const k=sessions.findIndex(s=>s&&s.chat===i&&clock()-s.seen<1500)
    return state.players[k]
   })
   const outside=sessions.map((s,k)=>s&&!s.room&&clock()-s.seen<6000?state.players[k]:null)
   npc=brain.update(dt,outside,listeners)
  }
 }
 function trade(p,cmd,s,now){
  const near=([x,z],radius)=>Math.hypot(x-p.x,z-p.z)<=radius
  const fail=msg=>({ok:false,msg})
  const done=(msg,energy=0)=>{state.rev++;state.event=p.name+' · '+msg;return {ok:true,msg,energy}}
  if(cmd.op==='enter'&&state.home&&!s.room){
   const l=world.lots[state.home.lot]
   if(!near([l.x+l.face*3.45,l.z],1.8))return fail('Đến cửa nhà chung')
   s.cast=null
   s.room={x:p===state.players[0]?-.6:.6,z:2.55,angle:0}
   return {ok:true,msg:'Vào nhà chung'}
  }
  if(s.room){
   if(cmd.op==='exit'){
    s.room=null
    return {ok:true,msg:'Ra sân'}
   }
   if(cmd.rev!==state.rev)return fail('Phòng vừa thay đổi. Thử lại nhé.')
   if(cmd.op==='cook'||cmd.op==='dine'){
    if(!world.nearTable(s.room.x,s.room.z))return fail('Đến gần bàn có đèn')
    if(cmd.op==='cook'){
     if(state.servings)return fail('Ăn hết phần trên bàn trước nhé')
     if(p.fish<1||p.logs<1)return fail('Cần 1 cá và 1 gỗ trong túi')
     p.fish--;p.logs--;state.servings=2
     return done('Nấu xong 2 phần cá')
    }
    if(!state.servings)return fail('Bàn chưa có món ăn')
    if(!p.hunger)return fail('Bạn đã no')
    state.servings--
    p.hunger=Math.max(0,p.hunger-30)
    return done('Ăn cá · còn '+state.servings+' phần',20)
   }
   if(cmd.op==='color'){
    state.style=(state.style+1)%world.themes.length
    return done('Đổi màu phòng')
   }
   if(cmd.op==='layout'){
    state.layout=1-state.layout
    world.arrange(state.layout)
    for(const a of sessions)if(a?.room){
     a.room.ready=false
     if(!world.freeRoom(a.room.x,a.room.z))Object.assign(a.room,{x:0,z:1.8})
    }
    return done('Đổi bố trí')
   }
   if(cmd.op==='sleep'&&world.nearBed(s.room.x,s.room.z)){
    s.room.ready=!s.room.ready
    if(!s.room.ready)return {ok:true,msg:'Đã hủy chờ ngủ'}
    const awake=sessions.filter(a=>a&&now-a.seen<6000)
    if(!awake.every(a=>a.room?.ready))return {ok:true,msg:'Chờ bạn cùng ngủ · E hủy'}
    for(const a of awake){
     a.room.ready=false
     const q=state.players[sessions.indexOf(a)]
     q.hunger=Math.min(100,q.hunger+12)
    }
    const morning=(Math.floor(state.minutes/1440)+1)*1440+420
    while(state.minutes<morning){
     const delta=Math.min(1,morning-state.minutes)
     advance(delta)
     npc=brain.update(delta/2)
    }
    state.nights++
    return done('Cả nhà thức dậy lúc 07:00')
   }
   return fail('Đến cạnh giường để ngủ')
  }
  if(cmd.op==='help'){
   const i=cmd.npc,r=state.residents[i]
   if(!Number.isInteger(i)||!r||r.ask!==state.players.indexOf(p)||r.until<=state.minutes||!near(npc[i],3))
    return fail('Hãy lại gần người đang nhờ bạn')
   if(!p.apples)return fail('Bạn không còn táo')
   const b=p.bonds[i]
   p.apples--;r.ask=null;r.hunger=Math.max(0,r.hunger-42);r.meals++
   b.helped=(b.helped||0)+1;b.lastHelp=Math.floor(state.minutes/1440)
   b.points=Math.min(5,b.points+1)
   return done(profiles[i].name+' cảm ơn bạn · '+b.points+'/5 ♥')
  }
  if(cmd.op==='chat'||cmd.op==='gift'){
   const i=cmd.npc
   if(!Number.isInteger(i)||!npc[i]||!near(npc[i],3))return fail('Hãy tới gần người muốn gặp')
   const b=p.bonds[i],day=Math.floor(state.minutes/1440)
   const name=['Mai','An','Lan'][i]
   if(cmd.op==='chat'){
    s.chat=i
    if(b.chat===day)return {ok:true,msg:'Trò chuyện với '+name}
    b.chat=day;b.points=Math.min(5,b.points+1)
    return done('Chào '+name+' · '+b.points+'/5 ♥')
   }
   if(s.chat!==i)return fail('Hãy trò chuyện trước khi tặng')
   if(b.gift===day||b.points>=5)return fail('Không cần tặng thêm')
   const item=['apples','fish','logs'][i]
   if(p[item]<1)return fail('Túi chưa có món quà này')
   p[item]--;b.gift=day;b.points=Math.min(5,b.points+2)
   return done('Tặng quà cho '+name+' · '+b.points+'/5 ♥')
  }
  if(cmd.op==='takeJob'){
   if(p.job||!Number.isInteger(cmd.job)||!jobs[cmd.job])return fail('Không thể nhận ca này')
   p.job={id:cmd.job,count:0}
   return done('Nhận ca · '+jobs[cmd.job].name)
  }
  if(cmd.op==='claimJob'||cmd.op==='dropJob'){
   if(!p.job)return fail('Chưa nhận ca')
   const {id,count}=p.job,job=jobs[id]
   if(cmd.op==='dropJob'){
    if(count>=job.target)return fail('Ca đã xong, hãy nhận lương')
    p.job=null
    return done('Đã bỏ ca')
   }
   if(count<job.target)return fail('Chưa hoàn thành ca')
   const pay=job.pay+Number(id===0&&p.bonds[2].points>=3)
   p.coins+=pay;p.completed[id]++;p.job=null
   return done(job.name+' · Nhận '+pay+' xu')
  }
  const bank=Math.abs(p.z-2)>2.1&&((p.x>=9.6&&p.x<=11.8)||(p.x>=17.2&&p.x<=19.4))
  if(cmd.op==='cast'){
   if(!bank||p.y>.05)return fail('Đứng sát bờ và tránh cầu')
   const delay=2500+Math.floor(random()*2000)
   s.cast={x:p.x,z:p.z,bite:now+delay}
   return {ok:true,msg:'Đã thả câu',delay}
  }
  if(cmd.op==='reel'){
   const c=s.cast
   s.cast=null
   if(!c||!bank||!near([c.x,c.z],.45))return fail('Hãy thả câu tại đây trước')
   if(now<c.bite)return fail('Kéo quá sớm')
   if(now>c.bite+2000)return fail('Cá đã thoát')
   credit(p,2)
   p.fish++;p.hunger=Math.min(100,p.hunger+2)
   return done('Bắt được 1 cá',-3)
  }
  if(cmd.op==='accept'||cmd.op==='deliver'){
   if(!near(npc[0],3))return fail('Mai đã đi xa. Hãy tới gần hơn')
   if(cmd.op==='accept'&&p.contract===0){
    p.contract=1;return done('Nhận việc giao gỗ')
   }
   if(cmd.op==='deliver'&&p.contract===1&&p.logs>=2){
    p.logs-=2;p.coins+=6;p.contract=2
    p.bonds[0].points=Math.min(5,p.bonds[0].points+1)
    return done('Giao 2 gỗ cho Mai · +6 xu')
   }
   return fail('Kiểm tra nhiệm vụ và số gỗ')
  }
  if(cmd.op==='sellFish'){
   if(!near([3.6,9.6],2.5)||!p.fish)return fail('Mang cá đến sạp xanh')
   stock.fish+=p.fish
   const value=p.fish*4;p.fish=0;p.coins+=value
   return done('Bán cá · +'+value+' xu')
  }
  if(cmd.op==='returnHome'&&state.home){
   const l=world.lots[state.home.lot]
   p.x=l.x+l.face*3.55;p.z=l.z;p.y=.03
   return {ok:true,msg:'Nhà chung · '+l.name}
  }
  if(cmd.rev!==state.rev)return fail('Làng vừa thay đổi. Thử lại nhé.')
  if(cmd.op==='build'){
   const {lot,roof}=cmd
   if(state.home||p.logs<world.priceWood)return fail('Đã có nhà hoặc thiếu gỗ')
   if(!Number.isInteger(lot)||!world.lots[lot]||!Number.isInteger(roof)||!world.roofs[roof])return fail('Lựa chọn không hợp lệ')
   const l=world.lots[lot],b=world.cabinWall
   if(state.residents.some(q=>Math.abs(q.x-l.x)<b.w+.6&&Math.abs(q.z-l.z)<b.d+.6))return fail('Chờ dân làng đi khỏi lô đất')
   if(state.players.some(q=>Math.abs(q.x-l.x)<b.w+.32&&Math.abs(q.z-l.z)<b.d+.32))return fail('Có người trên lô đất. Hãy chọn lô khác.')
   p.logs-=world.priceWood
   state.home={lot,roof}
   world.setHome(state.home)
   brain.resetPaths()
   return done('Đã xây nhà chung · H về nhà')
  }
  if(state.home&&(cmd.op==='deposit'||cmd.op==='withdraw')){
   const l=world.lots[state.home.lot]
   if(!near([l.x+l.face*3.45,l.z],1.8))return fail('Đến cửa nhà chung')
   const n=cmd.op==='deposit'?1:-1
   if(p.logs<n||state.stored+n<0)return fail('Không còn gỗ để chuyển')
   p.logs-=n;state.stored+=n
   return done(n>0?'Cất 1 gỗ':'Lấy 1 gỗ')
  }
  if(cmd.op==='use'){
   const i=state.stage
   if(!near(world.goals[i],1.85))return fail('Hãy tới gần dấu vàng')
   if(i<3){
    credit(p,0)
    state.stage++
    p.hunger=Math.min(100,p.hunger+8)
    return done('Gặt bó '+state.stage+'/3',-4)
   }
   if(i===3){
    for(const person of state.players)person.coins+=person.bonds[1].points>=3?4:3
    state.food=1;state.stage=4
    return done('Bán lúa · 3 xu mỗi người, bạn của An thêm 1 xu')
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
   credit(p,1)
   state.cut.push(cmd.tree);p.logs+=2;p.hunger=Math.min(100,p.hunger+5)
   return done('Chặt cây · +2 gỗ',-6)
  }
  if(cmd.op==='eat'&&p.apples&&p.hunger){
   p.apples--;p.hunger=Math.max(0,p.hunger-20);return done('Ăn táo',15)
  }
  if(!near([3.6,9.6],2.5))return fail('Hãy tới sạp xanh')
  if(cmd.op==='sell'&&p.logs){stock.logs+=p.logs;p.coins+=2*p.logs;p.logs=0;return done('Bán gỗ')}
  const price=p.bonds[0].points>=3?1:2
  const goods={
   buy:['apples','táo',price],buyLog:['logs','gỗ',3],buyFish:['fish','cá',5]
  }
  if(Object.hasOwn(goods,cmd.op)){
   const [key,name,cost]=goods[cmd.op]
   if(!stock[key])return fail('Hết '+name+(key==='apples'?' · Nhập lại lúc 7h':' · Chờ người bán vào sạp'))
   if(p.coins<cost)return fail('Cần '+cost+' xu để mua '+name)
   stock[key]--;p[key]++;p.coins-=cost
   return done('Mua '+name+' · −'+cost+' xu')
  }
  return fail('Kiểm tra lại túi đồ')
 }
 function request(body){
  const i=tickets.indexOf(body.ticket)
  if(i<0)throw Error('Liên kết phòng không đúng hoặc đã hết hạn')
  const now=clock(),p=state.players[i]
  let s=sessions[i]
  if(body.join){
   if(s&&s.id!==body.session&&now-s.seen<6000)throw Error('Chỗ này đang được dùng. Đóng tab cũ và chờ 6 giây.')
   if(!s||s.id!==body.session)s=sessions[i]={id:token(),seq:0,seen:now,budget:0}
   s.cast=null;s.room=null
   const name=String(body.name||'').trim().slice(0,18)
   if(name)p.name=name
  }else if(!s||body.session!==s.id)throw Error('Vui lòng vào lại phòng')
  let correct=false
  if(now-s.seen>=6000&&s.room)s.room.ready=false
  if(!body.join&&s.room){
   const r=s.room,{rx,rz,ra}=body
   if([rx,rz,ra].every(Number.isFinite)&&world.freeRoom(rx,rz)){
    Object.assign(r,{x:rx,z:rz,angle:ra})
    if(!world.nearBed(rx,rz))r.ready=false
   }else correct=true
  }else if(!body.join){
   const {x,z,y,angle}=body
   s.budget=Math.min(2,s.budget+(now-s.seen)*.008)
   const d=Math.hypot(x-p.x,z-p.z)
   if(body.reset){p.x=i?1:-1;p.z=9.6;correct=true}
   else if([x,z,y,angle].every(Number.isFinite)&&d<=s.budget+.04&&world.walk(x,z)){
    s.budget=Math.max(0,s.budget-d)
    Object.assign(p,{x,z,y:Math.min(1.4,Math.max(.03,y)),angle})
   }else correct=true
  }
  if(s.cast&&(body.reset||Math.hypot(p.x-s.cast.x,p.z-s.cast.z)>.45||now>s.cast.bite+2000))s.cast=null
  if(body.join||s.room||s.chat!==body.chat||!npc[s.chat]||Math.hypot(p.x-npc[s.chat][0],p.z-npc[s.chat][1])>3)s.chat=null
  s.seen=now
  if(!body.join&&!correct&&body.cmd&&Number.isSafeInteger(body.cmd.seq)&&body.cmd.seq===s.seq+1){
   s.seq++;s.result=trade(p,body.cmd,s,now)
  }
  if(correct&&body.cmd&&body.cmd.seq===s.seq+1){
   s.seq++;s.result={ok:false,msg:'Vị trí vừa đồng bộ. Vui lòng thử lại.'}
  }
  return {state,npc,i,jobs:body.join?jobs:undefined,rooms:sessions.map(a=>a?.room||null),bite:s.cast?s.cast.bite-now:null,session:s.id,correct,seq:s.seq,result:s.result,
   online:sessions.map(a=>!!a&&now-a.seen<6000)}
 }
 return {state,tickets,request,tick}
}
module.exports={createRoom}
