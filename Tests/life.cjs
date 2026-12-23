const assert=require('node:assert/strict')
const {createRoom}=require('../Play/room.cjs')
for(const accept of [true,false]){
 const room=createRoom(null,()=>0)
 const ids=room.tickets.map(ticket=>({ticket,session:room.request({ticket,join:true}).session}))
 const {players,residents}=room.state
 players.forEach(p=>p.apples=2)
 players[0].bonds[0].points=2
 const help=(i,seq)=>room.request({...players[i],...ids[i],cmd:{op:'help',npc:0,seq}}).result.ok
 for(let i=0;i<100;i++)room.tick(.1)
 assert.equal(residents[0].ask,0)
 if(accept){
  assert.equal(help(1,1),false)
  assert.equal(help(0,1),true)
  help(0,1)
  assert.equal(help(0,2),false)
  assert.deepEqual(players.map(p=>p.apples),[1,2])
  const saved=createRoom(JSON.parse(JSON.stringify(room.state)))
  assert.deepEqual(saved.state.players.map(p=>p.bonds[0].helped||0),[1,0])
  const before=saved.state.minutes
  saved.tick(.5)
  assert.equal(saved.state.minutes,before)
  continue
 }
 for(let i=0;i<100;i++)room.tick(.5)
 assert.equal(residents[0].ask,null)
 assert.ok(residents[0].meals)
 players.forEach(p=>p.apples=0)
 for(const r of residents){r.cash=0;r.hunger=95}
 const slept=new Set()
 for(let i=0;i<43200;i++){
  room.tick(.5)
  for(const r of residents){
   if(r.action==='Ngủ')slept.add(r)
   assert.notEqual(r.action,'Chờ đường')
   assert.ok(r.energy>=0&&r.energy<=100&&r.hunger>=0&&r.hunger<=100&&r.cash>=0)
  }
 }
 assert.equal(slept.size,3)
 for(const r of residents)assert.ok(r.shifts>=30&&r.meals>=30)
}
console.log('PASS NPC help, replay, persistence, timeout and 30 days')
