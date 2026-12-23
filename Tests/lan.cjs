const assert=require('node:assert/strict')
const {createRoom}=require('../Play/room.cjs')
const fs=require('node:fs'),{spawn}=require('node:child_process')
const room=createRoom()
const players=room.state.players
const access=room.tickets.map((ticket,i)=>{
 const {session}=room.request({ticket,join:true,name:'P'+i})
 return {ticket,session,seq:0}
})
function doIt(i,op,rev=room.state.rev,tree){
 const a=access[i]
 return room.request({...a,...players[i],cmd:{op,rev,tree,seq:++a.seq}}).result.ok
}
assert.throws(()=>room.request({ticket:'unknown',join:true}))
assert.throws(()=>room.request({ticket:room.tickets[0],join:true}))
assert.equal(doIt(0,'use'),false)
assert.ok(room.request({...access[0],x:-4,z:6,y:0,angle:0}).correct)
function place(x,z){for(const p of players)Object.assign(p,{x,z})}
const forest=require('../Play/world.cjs')().forest
const id=forest.findIndex(t=>t.x===-6&&t.z===12)
place(-5,12)
assert.ok(doIt(0,'chop',0,id))
assert.ok(!doIt(1,'chop',0,id))
assert.ok(!doIt(1,'chop',1,id))
assert.equal(players[0].logs,2)
place(2,9.6)
assert.ok(doIt(0,'sell'))
assert.equal(players[0].coins,14)
assert.ok(doIt(1,'buy'))
assert.ok(doIt(1,'eat'))
for(const [i,x] of [-3.55,-5.83,-8.11].entries()){
 place(x,5.9)
 const before=room.state.rev
 assert.ok(doIt(i%2,'use'))
 assert.ok(!doIt(1-i%2,'use',before))
}
place(-5,-8.3)
assert.ok(doIt(0,'use'))
assert.equal(room.state.food,1)
assert.equal(room.state.stage,4)
console.log('PASS distance, two slots, tree contention, market, shared harvest and sale')
function testSideJobs(){
 let now=Date.now()
 const r=createRoom(null,()=>now,()=>0)
 const [a,b]=r.state.players
 const send=r.tickets.map((ticket,i)=>{
  const {session}=r.request({join:true,ticket})
  let seq=0
  return (op,retry=false)=>{
   if(!retry)seq++
   return r.request({ticket,session,...r.state.players[i],cmd:{seq,op,rev:0}}).result.ok
  }
 })
 const [one,two]=send
 assert.ok(!one('cast')&&!one('reel'))
 for(const p of [a,b])Object.assign(p,{x:11,z:6})
 assert.ok(one('cast')&&!one('reel'))
 assert.ok(one('cast')&&two('cast'))
 now+=2800
 assert.ok(one('reel')&&one('reel',true)&&two('reel'))
 assert.equal(a.fish,1);assert.equal(b.fish,1)
 assert.ok(!one('reel')&&!one('sellFish'))
 one('cast');now+=5000
 assert.ok(!one('reel'))
 assert.ok(!one('accept'))
 for(const p of [a,b])Object.assign(p,{x:2,z:9.6})
 assert.ok(one('sellFish')&&!one('sellFish'))
 assert.equal(a.coins,14);assert.equal(b.coins,10)
 assert.ok(one('accept')&&two('accept'))
 assert.ok(!one('deliver'))
 a.logs=2;b.logs=2
 assert.ok(one('deliver')&&one('deliver',true)&&!one('deliver'))
 assert.ok(two('deliver'))
 assert.equal(a.coins,20);assert.equal(b.coins,16)
 assert.equal(a.logs+b.logs,0)
 const back=createRoom(JSON.parse(JSON.stringify(r.state)))
 assert.equal(back.state.players[0].contract,2)
 assert.equal(back.state.players[1].fish,1)
 const previous=JSON.parse(JSON.stringify(r.state))
 for(const p of previous.players){delete p.fish;delete p.contract}
 const migrated=createRoom(previous)
 assert.equal(migrated.state.players[0].coins,20)
 assert.equal(migrated.state.players[0].fish,0)
 assert.equal(migrated.state.players[0].contract,0)
 console.log('PASS two simultaneous catches, timing, resale, Mai, retries, RC1 migration')
}
testSideJobs()
function testCareers(){
 let now=10000
 const r=createRoom(null,()=>now,()=>0)
 const [a,b]=r.state.players
 const [one,two]=r.tickets.map((ticket,i)=>{
  const {session}=r.request({join:true,ticket})
  let seq=0
  return (op,params={},retry=false)=>r.request({ticket,session,...r.state.players[i],
   cmd:{op,seq:retry?seq:++seq,rev:r.state.rev,...params}}).result.ok
 })
 assert.ok(!one('takeJob',{job:8}))
 assert.ok(one('takeJob',{job:1})&&two('takeJob',{job:2}))
 assert.ok(!one('takeJob',{job:0})&&!two('claimJob',{count:1,pay:999}))
 const w=require('../Play/world.cjs')()
 const trees=w.forest.map((t,i)=>({x:t.x+1,z:t.z,tree:i})).filter(t=>w.walk(t.x,t.z))
 for(const t of trees.slice(0,2)){
  Object.assign(a,{x:t.x,z:t.z})
  assert.ok(one('chop',{tree:t.tree}))
  assert.ok(!one('chop',{tree:t.tree}))
 }
 assert.equal(a.job.count,2);assert.equal(b.job.count,0)
 assert.ok(!one('dropJob'))
 const restored=createRoom(JSON.parse(JSON.stringify(r.state)))
 assert.deepEqual(restored.state.players[0].job,{id:1,count:2})
 assert.ok(one('claimJob')&&one('claimJob',{},true)&&!one('claimJob'))
 assert.equal(a.coins,16);assert.equal(a.logs,4)
 assert.deepEqual(a.completed,[0,1,0])
 Object.assign(b,{x:11,z:6})
 assert.ok(two('cast')&&!two('reel')&&!two('claimJob'))
 assert.ok(two('cast'));now+=3000
 assert.ok(two('reel')&&two('claimJob'))
 assert.equal(b.coins,14);assert.equal(b.fish,1)
 assert.ok(two('takeJob',{job:2})&&!two('claimJob'))
 console.log('PASS individual jobs, invalid claim, duplicate payout, reload and new shifts')
}
testCareers()
function testFriendship(){
 const r=createRoom(),[a,b]=r.state.players
 const [one,two]=r.tickets.map((ticket,i)=>{
  const {session}=r.request({join:true,ticket})
  let seq=0
  return (op,npc,retry=false)=>r.request({ticket,session,...r.state.players[i],chat:npc,
   cmd:{op,npc,job:0,rev:r.state.rev,seq:retry?seq:++seq}})
 })
 assert.ok(!one('chat',2).result.ok)
 for(const p of [a,b])Object.assign(p,{x:2,z:9.6,apples:2})
 assert.ok(!one('gift',0).result.ok)
 one('chat',0);two('chat',0);r.tick(.1)
 assert.equal(one('chat',0).npc[0][3],'Trò chuyện')
 assert.ok(one('gift',0).result.ok&&one('gift',0,true).result.ok)
 assert.ok(!one('gift',0).result.ok)
 assert.equal(a.apples,1)
 assert.deepEqual([a.bonds[0].points,b.bonds[0].points],[3,1])
 one('buy');two('buy');r.tick(.1)
 assert.deepEqual([a.coins,b.coins],[9,8])
 r.state.minutes+=1440
 one('chat',0);one('gift',0)
 assert.equal(a.bonds[0].points,5)
 Object.assign(a,{x:-1.35,z:6.4,fish:1})
 one('chat',1);one('gift',1)
 Object.assign(a,{x:-5,z:2.5,logs:1})
 one('chat',2);one('gift',2)
 assert.deepEqual(a.bonds.map(v=>v.points),[5,3,3])
 one('takeJob')
 for(const x of [-3.55,-5.83,-8.11]){
  Object.assign(a,{x,z:5.9})
  assert.ok(one('use').result.ok)
 }
 one('claimJob')
 assert.equal(a.coins,15)
 Object.assign(a,{x:-5,z:-8.3});one('use')
 assert.deepEqual([a.coins,b.coins],[19,11])
 const saved=structuredClone(r.state)
 delete saved.players[1].bonds
 saved.players[1].contract=2
 const back=createRoom(saved)
 assert.deepEqual(back.state.players[0].bonds,a.bonds)
 assert.equal(back.state.players[1].bonds[0].points,1)
 console.log('PASS NPC attention, daily gifts, two friendships, perks, restart and migration')
}
testFriendship()
function testHouse(){
 const r=createRoom(),ps=r.state.players
 function client(i){
  const ticket=r.tickets[i],{session}=r.request({ticket,join:true})
  let seq=0
  return (op,rev=r.state.rev,lot=0)=>r.request({ticket,session,...ps[i],cmd:{seq:++seq,op,rev,lot,roof:2}}).result.ok
 }
 const a=client(0),b=client(1)
 assert.ok(!a('build'))
 ps[0].logs=7;ps[1].logs=6
 assert.ok(!a('build',0,-1))
 Object.assign(ps[1],{x:-4.3,z:16})
 assert.ok(!a('build'))
 Object.assign(ps[1],{x:1,z:9.6})
 assert.ok(a('build'))
 assert.ok(!b('build',0,1)&&!b('build'))
 assert.deepEqual(ps.map(p=>p.logs),[1,6])
 assert.ok(!a('deposit'))
 assert.ok(a('returnHome')&&b('returnHome'))
 assert.ok(a('deposit'))
 let now=1000
 const copy=createRoom(JSON.parse(JSON.stringify(r.state)),()=>now)
 assert.equal(copy.state.stored,1)
 assert.deepEqual(copy.state.home,{lot:0,roof:2})
 assert.ok(b('withdraw')&&!a('withdraw'))
 assert.equal(ps[1].logs,7)
 const ticket=copy.tickets[0],{session}=copy.request({ticket,join:true})
 now+=300
 const p=copy.state.players[0]
 assert.ok(copy.request({ticket,session,...p,x:p.x-1.2}).correct)
 console.log('PASS shared house, cost, occupied lot, storage and restart')
}
testHouse()
function testIndoor(){
 let now=1000
 const r=createRoom(null,()=>now),ps=r.state.players
 ps[0].logs=6
 const [a,b]=r.tickets.map((ticket,i)=>{
  const {session}=r.request({ticket,join:true})
  let seq=0
  return (op,rx=0,rz=1,rev=r.state.rev)=>r.request({ticket,session,...ps[i],rx,rz,ra:0,cmd:{op,lot:0,roof:1,rev,seq:++seq}})
 })
 assert.ok(!b('enter').result.ok)
 assert.ok(a('build').result.ok)
 assert.ok(!a('enter').result.ok)
 for(const f of [a,b]){
  assert.ok(f('returnHome').result.ok)
  assert.ok(f('enter').result.ok)
 }
 assert.ok(!a('sleep').result.ok)
 assert.ok(!a('deposit').result.ok)
 assert.equal(r.state.servings,0)
 assert.ok(!a('cook',3,-.8).result.ok)
 ps[0].fish=1;ps[0].logs=1
 assert.ok(!a('cook').result.ok)
 assert.ok(a('cook',3,-.8).result.ok)
 assert.deepEqual([ps[0].fish,ps[0].logs,r.state.servings],[0,0,2])
 assert.ok(!b('dine').result.ok)
 assert.ok(b('dine',3,-.8).result.ok)
 assert.equal(createRoom(structuredClone(r.state)).state.servings,1)
 const lastPlate=r.state.rev
 assert.ok(a('dine',3,-.8,lastPlate).result.ok)
 assert.ok(!b('dine',3,-.8,lastPlate).result.ok)
 assert.ok(!b('dine',3,-.8).result.ok)
 assert.deepEqual(ps.map(p=>p.hunger),[25,25])
 console.log('PASS shared cooking, distance, last serving and reload')
 assert.ok(a('color').result.ok)
 assert.ok(b('layout').result.ok)
 assert.ok(a('sleep',3,1).rooms[0].ready)
 assert.equal(r.state.minutes,480)
 assert.ok(!a('sleep',3,1).rooms[0].ready)
 assert.ok(a('sleep',3,1).rooms[0].ready)
 const rev=r.state.rev
 assert.ok(b('sleep',3,1).result.ok)
 assert.equal(r.state.minutes,1860)
 assert.deepEqual(ps.map(p=>p.hunger),[37,37])
 assert.ok(!a('sleep',3,1,rev).result.ok)
 assert.equal(r.state.nights,1)
 assert.ok(!b('exit').rooms[1])
 const saved=createRoom(structuredClone(r.state))
 assert.equal(saved.state.layout,1)
 assert.equal(saved.state.style,1)
 assert.equal(saved.state.minutes,1860)
 now+=7000
 assert.ok(a('sleep',3,1).result.ok)
 assert.equal(r.state.nights,2)
 console.log('PASS two-player sleep, cancel, stale request, offline guest, interior persistence')
}
testIndoor()
function testSeasons(){
 const r=createRoom()
 const clients=r.tickets.map(ticket=>({ticket,session:r.request({ticket,join:true}).session,seq:0}))
 for(let round=0;round<30;round++){
  const i=round%2,p=r.state.players[i],c=clients[i]
  function act(op,x,z){
   Object.assign(p,{x,z})
   const msg={...c,...p,cmd:{op,job:0,seq:++c.seq,rev:r.state.rev}}
   assert.ok(r.request(msg).result.ok)
   assert.ok(r.request(msg).result.ok)
  }
  act('takeJob',-3.55,5.9)
  for(const x of [-3.55,-5.83,-8.11])act('use',x,5.9)
  act('claimJob',-8.11,5.9)
  act('use',-5,-8.3)
  act('use',7,-3.15)
  assert.equal(r.state.round,round+1)
  assert.equal(r.state.stage,0)
  assert.equal(r.state.food,0)
  assert.equal(r.state.players.reduce((sum,q)=>sum+q.coins,0),20+8*(round+1))
 }
 assert.deepEqual(r.state.players.map(p=>p.coins),[130,130])
 console.log('PASS 30 alternating crops, replayed actions and exact balances')
}
testSeasons()
async function testHttp(){
 const port=String(20000+Math.floor(Math.random()*30000))
 const network=process.argv.includes('--network')
 const base='http://127.0.0.1:'+port
 const dir=fs.mkdtempSync('build/lan-')
 fs.cpSync('Play',dir+'/Play',{recursive:true})
 fs.mkdirSync(dir+'/.studio')
 place(7,-3.15)
 const file=dir+'/.studio/lan-'+port+'.json'
 fs.writeFileSync(file,JSON.stringify(room.state))
 const start=()=>spawn(process.execPath,network?['Play/host.cjs']:['Play/host.cjs','--local'],{cwd:dir,env:{...process.env,LANG_PORT:port},stdio:['ignore','pipe','inherit']})
 let child=start()
 let guestBase=base,guestId
 const post=async input=>{
  const origin=input.ticket===guestId?guestBase:base
  const res=await fetch(origin+'/sync',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},body:JSON.stringify(input)})
  return res.json()
 }
 try{
  const readTickets=()=>new Promise((resolve,reject)=>{
   let data=''
   const timer=setTimeout(()=>reject(Error('Startup timeout')),15000)
   child.stdout.on('data',b=>{
    data+=b
    const ids=[...data.matchAll(/#([0-9a-f]{32})/g)].map(m=>m[1])
    if(data.includes('Ctrl+C')){
     clearTimeout(timer)
     const addr=data.match(/MOI BAN +(http:\/\/[\d.:]+)/)
     if(!addr)return reject(Error('No private LAN address'))
     guestBase=addr[1];guestId=ids[1];resolve(ids.slice(0,2))
    }
   })
  })
  const tokens=await readTickets()
  assert.match(await(await fetch(guestBase)).text(),/coach\.js.*lan\.js/)
  assert.match(await(await fetch(guestBase+'/coach.js')).text(),/function createPlayCoach/)
  if(network)assert.notEqual(guestBase,base)
  assert.ok((await post({ticket:'bad'})).error)
  const clients=await Promise.all(tokens.map(async ticket=>({ticket,session:(await post({ticket,join:true})).session})))
  const rev=room.state.rev
  const buy=clients.map(c=>({...c,x:7,z:-3.15,y:0,angle:0,cmd:{op:'use',rev,seq:1}}))
  const before=players.reduce((n,p)=>n+p.coins,0)
  const results=await Promise.all(buy.map(post))
  assert.equal(results.filter(r=>r.result.ok).length,1)
  for(const msg of buy){
   const r=await post(msg)
   assert.equal(r.state.round,1)
   assert.equal(r.state.food,0)
   assert.equal(r.state.players.reduce((n,p)=>n+p.coins,0),before-3)
   assert.deepEqual(r.online,[true,true])
  }
  const again=await post({...clients[0],join:true})
  assert.equal(again.state.round,1)
  assert.equal(JSON.parse(fs.readFileSync(file)).round,1)
  const stopped=new Promise(resolve=>child.once('exit',resolve))
  child.kill();await stopped
  child=start()
  const fresh=await readTickets()
  assert.ok((await post({ticket:tokens[0],join:true})).error)
  const reloaded=await post({ticket:fresh[1],join:true})
  assert.equal(reloaded.state.round,1)
  assert.deepEqual(reloaded.state.players,again.state.players)
  const exited=new Promise(resolve=>child.once('exit',resolve))
  child.kill();await exited
  assert.equal(JSON.parse(fs.readFileSync(file+'.bak')).round,1)
  fs.writeFileSync(file,'{"stage":')
  child=start()
  const recovered=await readTickets()
  const restore=await post({ticket:recovered[0],join:true})
  assert.deepEqual(restore.state.players,again.state.players)
  assert.equal(restore.state.round,1)
  assert.ok(fs.readdirSync(dir+'/.studio').some(f=>f.includes('.damaged-')))
  console.log('PASS damaged save preserved and recovered from backup')
  console.log('PASS server restart, saved inventory and rotated invite links')
  console.log('PASS HTTP two clients, one last meal charged, replay, rejoin and disk save')
 }finally{child.kill()}
}
testHttp().catch(e=>{console.error(e);process.exitCode=1})
