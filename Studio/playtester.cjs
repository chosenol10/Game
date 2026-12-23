'use strict'
// Isolated client and authoritative room. Only keyboard events change the player.
const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path')
const {createRoom}=require('../Play/room.cjs')
const THREE={...require('../Play/vendor/three.min.js')}
THREE.WebGLRenderer=class{
 shadowMap={};domElement={}
 setSize(){} setPixelRatio(){} render(){}
}
const moves=[['KeyW',0,-1],['KeyA',-1,0],['KeyS',0,1],['KeyD',1,0]]
function route(walk,start,goal,radius){
 const queue=[{x:start.x,z:start.z}],seen=new Set()
 for(let i=0;i<queue.length&&i<15000;i++){
  const q=queue[i]
  if(Math.hypot(q.x-goal[0],q.z-goal[1])<=radius){
   const keys=[]
   for(let n=q;n.prev;n=n.prev)keys.push(n.key)
   return keys.reverse()
  }
  for(const [key,dx,dz] of moves){
   const x=q.x+dx*.4,z=q.z+dz*.4,id=Math.round(x*10)+','+Math.round(z*10)
   if(seen.has(id)||!walk(x,z)||!walk(q.x+dx*.2,q.z+dz*.2))continue
   seen.add(id);queue.push({x,z,key,prev:q})
  }
 }
 throw Error('Không tìm được đường tới '+goal.join(', '))
}
async function play(name,scenario){
 let now=100000,next,panel,error,objective='Vào làng'
 const nodes={},trace=[],checks=[]
 const node=id=>nodes[id]??={style:{},blur(){},querySelector:node}
 const room=createRoom(null,()=>now,()=>.25)
 const ctx=vm.createContext({THREE,innerWidth:1280,innerHeight:720,devicePixelRatio:1,performance,
  document:{body:{append(){}},getElementById:node,querySelector:node,createElement:id=>id==='form'?panel=node(id):{style:{}}},
  location:{hash:'#'+room.tickets[0]},AbortSignal,setTimeout:f=>next=f,
  fetch:async(_,options)=>{
   try{
    const snapshot=structuredClone(room.request(JSON.parse(options.body)))
    return {ok:true,json:async()=>snapshot}
   }catch(e){error=e;throw e}
  },
  requestAnimationFrame(){},onresize:null,onkeydown:null,onkeyup:null,onblur:null})
 const read=s=>vm.runInContext(s,ctx)
 const state=room.state,p=state.players[0]
 function check(label,actual,expected){
  const ok=actual===expected
  checks.push({label,actual,expected,ok})
  if(!ok)throw Error(label+' · Cần '+expected+', nhận '+actual)
 }
 async function step(key=''){
  if(trace.length>=800)throw Error('Vượt giới hạn 800 bước')
  if(key)ctx.onkeydown({code:key,preventDefault(){}})
  for(let i=0;i<2;i++){ctx.frame(.05);now+=50;room.tick(.05)}
  if(key)ctx.onkeyup({code:key})
  const run=next;next=null
  if(!run)throw Error('Mất kết nối máy chủ thử')
  await run()
  if(error)throw error
  trace.push({key:key||'wait',x:+p.x.toFixed(2),z:+p.z.toFixed(2),coins:p.coins,stage:state.stage})
 }
 async function go(goal,radius=1){
  objective='Đi tới '+goal.join(', ')
  for(let retry=0;retry<3;retry++){
   for(const key of route(ctx.walk,p,goal,radius))await step(key)
   if(Math.hypot(p.x-goal[0],p.z-goal[1])<=radius+.001)return
  }
  throw Error('Nhân vật bị kẹt')
 }
 try{
  for(const f of ['rules','coach','lan','game'])read(fs.readFileSync(path.join(__dirname,'../Play',f+'.js'),'utf8'))
  panel.onsubmit({preventDefault(){}})
  await new Promise(resolve=>setImmediate(resolve))
  if(error)throw error
  await step()
  await scenario({go,step,read,state,p,check,goal:s=>objective=s})
  check('Ví hiển thị khớp máy chủ',read('coins'),p.coins)
  check('Túi gỗ khớp máy chủ',read('logs'),p.logs)
  check('Túi cá khớp máy chủ',read('fish'),p.fish)
 }catch(e){error=e}
 return {name,ok:!error,objective,checks,trace,seconds:(now-100000)/1000,
  gameMinute:Math.floor(state.minutes),message:nodes.toast?.textContent||'',error:error?.message}
}
const scenarios=[
 ['Nông dân · trọn một vụ',async({go,step,read,state,p,check,goal})=>{
  await step('KeyV');await step('Digit1')
  check('Nhận ca gặt',p.job?.id,0)
  for(let i=0;i<5;i++){
   await go(read('target()'))
   goal(['Gặt bó 1','Gặt bó 2','Gặt bó 3','Bán lúa','Ăn cơm'][i])
   await step('KeyE')
   check('Tiến độ sau E lần '+(i+1),state.stage,(i+1)%5)
   if(i===1){
    await step('KeyV');await step('Enter')
    check('Ví sau lĩnh lương',p.coins,15)
   }
  }
  check('Vụ mới',state.round,1)
  check('Ví sau bán và ăn',p.coins,15)
 }],
 ['Tiều phu · chặt và bán gỗ',async({go,step,read,p,check,goal})=>{
  await step('KeyV');await step('Digit2')
  for(let i=1;i<=2;i++){
   const trees=read('forest.filter(t=>!t.cut).map(t=>[t.x,t.z])')
   const dist=t=>Math.hypot(p.x-t[0],p.z-t[1])
   trees.sort((a,b)=>dist(a)-dist(b))
   await go(trees[0],1.7);goal('Chặt cây '+i)
   await step('KeyF')
   for(let j=0;j<9;j++)await step()
   check('Gỗ trong túi',p.logs,2*i)
  }
  await step('KeyV');await step('Enter')
  check('Lương chặt cây',p.coins,16)
  await go([3.6,9.6],1.9);goal('Bán gỗ');await step('Digit1')
  check('Gỗ còn lại',p.logs,0);check('Ví sau bán gỗ',p.coins,24)
 }],
 ['Ngư dân · canh cá cắn và bán',async({go,step,read,p,check,goal})=>{
  await step('KeyV');await step('Digit3')
  await go([11,6],.6);goal('Đợi tín hiệu cá cắn')
  await step('KeyC')
  for(let j=0;j<60&&!read('$("prompt").textContent.includes("Kéo ngay")');j++)await step()
  check('Tín hiệu kéo',read('$("prompt").textContent.includes("Kéo ngay")'),true)
  await step('KeyC')
  for(let j=0;j<10;j++)await step()
  check('Cá trong túi',p.fish,1)
  await step('KeyV');await step('Enter')
  check('Lương câu cá',p.coins,14)
  await go([3.6,9.6],1.9);goal('Bán cá');await step('Digit4')
  check('Cá sau bán',p.fish,0);check('Ví sau bán cá',p.coins,18)
 }],
 ['Mai · quà và giá bạn bè',async({go,step,read,p,check,goal})=>{
  await go([2,9.6],.45)
  goal('Mua táo trước khi kết bạn');await step('Digit2')
  check('Giá táo thường',p.coins,8)
  goal('Tặng táo cho Mai');await step('KeyT')
  check('Đúng người',read('talking?.name'),'Mai')
  await step('KeyP')
  check('Tim của Mai',p.bonds[0].points,3)
  check('Táo đã tặng',p.apples,0)
  await step('KeyT');await step('Digit2')
  check('Ví sau ưu đãi',p.coins,7)
  goal('Thử tặng lần hai cùng ngày')
  await step('KeyT');await step('KeyP')
  check('Không trừ thêm táo',p.apples,1)
  check('Không nhận tim trùng',p.bonds[0].points,3)
 }],
 ['Mai · chủ động xin táo',async({go,step,read,state,p,check,goal})=>{
  goal('Mua táo rồi đứng cách xa sạp')
  await go([2,9.6],.45);await step('Digit2');await go([-2,9.6],.45)
  const mai=state.residents[0]
  goal('Đợi Mai tìm đến')
  for(let j=0;j<150&&!(mai.ask===0&&Math.hypot(p.x-mai.x,p.z-mai.z)<2);j++)await step()
  await step()
  check('Mai tìm đúng người',mai.ask,0)
  check('Gợi ý chia táo',read('$("social").textContent.includes("Chia 1 táo")'),true)
  const hunger=mai.hunger
  goal('Chia táo và kiểm tra trí nhớ')
  await step('KeyU')
  check('Đã chia táo',p.apples,0)
  check('Mai bớt đói',mai.hunger<hunger-40,true)
  await step('KeyU')
  check('Chỉ ghi nhớ một lần',p.bonds[0].helped,1)
  await step('KeyT')
  await step()
  check('Mai nhớ người giúp',read('$("dialog").textContent.includes("Cảm ơn quả táo")'),true)
 }],
 ['Sạp xanh · hết táo',async({go,step,read,state,p,check,goal})=>{
  goal('Mua hết táo ở sạp')
  await go([2,9.6],.45)
  for(let i=0;i<4;i++)await step('Digit2')
  await step()
  check('Kho hết táo',state.market.apples,0)
  check('Hiện kho trống',read('$("pack").textContent.includes("SẠP  0 gỗ · 0 táo")'),true)
  goal('Thử mua khi hết hàng')
  await step('Digit2')
  check('Không nhận thêm',p.apples,4)
  check('Không trừ thêm xu',p.coins,2)
 }]
]
async function run(){
 const cases=[]
 for(const [name,scenario] of scenarios)cases.push(await play(name,scenario))
 return {cases,passed:cases.filter(c=>c.ok).length}
}
module.exports={run,route}
if(require.main===module)run().then(report=>{
 console.log(JSON.stringify(report))
 if(report.passed!==report.cases.length)process.exitCode=1
})
