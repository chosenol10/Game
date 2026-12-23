const assert=require('node:assert/strict')
const fs=require('node:fs'),vm=require('node:vm')
const room=require('../Play/room.cjs').createRoom()
room.state.players[0].logs=7
room.state.players[0].fish=1
const THREE={...require('../Play/vendor/three.min.js')}
THREE.WebGLRenderer=class{
 shadowMap={};domElement={}
 setSize(){} setPixelRatio(){} render(){}
}
let panel,next
const nodes={}
const node=id=>nodes[id]??={style:{},blur(){},querySelector:node}
const ctx=vm.createContext({THREE,innerWidth:1280,innerHeight:720,devicePixelRatio:1,performance,
 document:{body:{append(){}},getElementById:node,querySelector:node,createElement:id=>id==='form'?panel=node(id):id==='section'?node(id):{style:{}}},
 location:{hash:'#'+room.tickets[0]},AbortSignal,setTimeout:f=>next=f,
 fetch:async(_,options)=>({ok:true,json:async()=>structuredClone(room.request(JSON.parse(options.body)))}),
 requestAnimationFrame(){},onresize:null,onkeydown:null,onkeyup:null,onblur:null})
const run=source=>vm.runInContext(source,ctx)
for(const f of ['rules','lan','game'])run(fs.readFileSync('Play/'+f+'.js','utf8'))
async function test(){
 panel.onsubmit({preventDefault(){}})
 await new Promise(resolve=>setImmediate(resolve))
 async function press(code){
  run('onkeydown({code:"'+code+'"});onkeyup({code:"'+code+'"})')
  await next()
  run('frame(1/60)')
 }
 await press('KeyI')
 assert.match(nodes.section.innerHTML,/Ngoài làng/)
 await press('KeyE')
 assert.equal(room.state.stage,0)
 await press('Escape')
 await press('KeyV')
 assert.match(nodes.section.innerHTML,/Ngư dân/)
 await press('Digit1')
 assert.equal(room.state.players[0].job.id,0)
 for(const x of [-3.55,-5.83]){
  Object.assign(room.state.players[0],{x,z:5.9})
  run('pos.set('+x+',.03,5.9)')
  await press('KeyE')
 }
 await press('KeyV')
 assert.match(nodes.section.innerHTML,/Nhận lương/)
 await press('Enter')
 assert.equal(room.state.players[0].coins,15)
 assert.equal(room.state.players[0].job,null)
 await press('KeyV');await press('Digit2');await press('KeyV');await press('KeyX')
 assert.equal(room.state.players[0].job,null)
 console.log('PASS RC6 board, harvesting, pay and cancellation')
 for(const key of ['KeyH','KeyD','KeyW','Enter'])await press(key)
 assert.ok(run('home.lot===1&&home.roof===1&&!plan&&logs===1'))
 await press('KeyH')
 assert.ok(run('atDoor()'))
 await press('KeyZ')
 assert.ok(run('stored===1&&logs===0'))
 await press('KeyX')
 assert.ok(run('stored===0&&logs===1'))
 assert.match(nodes.porch.textContent,/NHÀ CHUNG/)
 await press('KeyE')
 assert.ok(run('inside'))
 await press('KeyM');await press('KeyL')
 assert.ok(run('layout===1&&style===1'))
 assert.match(nodes.small.textContent,/v1\.0/)
 await press('KeyI')
 assert.match(nodes.section.innerHTML,/Trong nhà/)
 await press('Escape')
 assert.ok(run('inside'))
 run('rp.set(-3,.1,-.8);energy=30')
 await press('KeyK')
 assert.match(nodes.indoor.textContent,/Còn 2 phần/)
 assert.ok(run('fish===0&&logs===0&&desk.children.filter(c=>c.isGroup&&c.visible).length===2'))
 await press('KeyJ')
 // 55 initial + 16 from two harvests - 30 from dinner.
 assert.ok(run('energy===50&&hunger===41&&desk.children.filter(c=>c.isGroup&&c.visible).length===1'))
 console.log('PASS RC5 cooking, plates and dining after moving the table')
 run('rp.set(2.6,.1,1);energy=30')
 await press('KeyE')
 assert.ok(run('minutes>=1860&&energy===100'))
 await press('Escape')
 assert.ok(run('!inside&&atDoor()'))
 await press('KeyN')
 assert.match(nodes.section.innerHTML,/SỔ QUAN HỆ/)
 await press('KeyN')
 Object.assign(room.state.players[0],{x:2,z:9.6})
 run('pos.set(2,.03,9.6)')
 await press('Digit2');await press('KeyT')
 assert.match(nodes.dialog.textContent,/Mai · Chủ sạp.*♥♡♡♡♡/)
 await press('KeyP')
 assert.match(nodes.dialog.textContent,/Đã mở · Táo giá 1 xu/)
 await press('KeyT');await press('Digit2')
 assert.equal(room.state.players[0].coins,12)
 console.log('PASS RC7 notebook, Mai, gift and discounted apple')
 console.log('PASS enter, layout, theme, sleep, energy and exit')
 console.log('PASS LAN client preview, building, return home and storage')
}
test().catch(e=>{console.error(e);process.exitCode=1})
