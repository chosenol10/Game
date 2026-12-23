const assert=require('node:assert/strict')
const {createRoom}=require('../Play/room.cjs')
const old=JSON.parse(JSON.stringify(createRoom().state))
delete old.market
const room=createRoom(old,()=>0)
const {players,market}=room.state
assert.deepEqual(market,{apples:4,logs:0,fish:0})
const [a,b]=players
const clients=room.tickets.map((ticket,i)=>{
 const p=players[i]
 p.x=2
 const {session}=room.request({ticket,join:true})
 let seq=0
 return (op,rev=room.state.rev,repeat=false)=>room.request({...p,ticket,session,cmd:{op,rev,seq:repeat?seq:++seq}}).result.ok
})
const [host,guest]=clients
for(let i=0;i<3;i++)assert.ok(host('buy'))
const rev=room.state.rev
assert.ok(guest('buy',rev))
guest('buy',rev,true)
assert.ok(!host('buy',rev)&&!host('buy'))
assert.deepEqual([a.coins,b.coins,a.apples,b.apples,market.apples],[4,8,3,1,0])
a.logs=2;a.fish=1
assert.ok(host('sell')&&host('sellFish'))
assert.deepEqual([market.logs,market.fish,a.coins],[2,1,12])
assert.ok(guest('buyLog')&&guest('buyFish'))
assert.ok(!guest('buyLog')&&!host('buyFish'))
assert.deepEqual([b.logs,b.fish,b.coins],[1,1,0])
const restored=createRoom(JSON.parse(JSON.stringify(room.state)))
assert.deepEqual(restored.state.market,{logs:1,fish:0,apples:0})
room.state.minutes=1440+419
room.tick(.5)
assert.deepEqual(market,{logs:1,fish:0,apples:4})
assert.ok(host('buy'))
room.tick(.5)
assert.equal(market.apples,3)
console.log('PASS market migration, two buyers, replay, resale, funds, reload and 7am supply')
