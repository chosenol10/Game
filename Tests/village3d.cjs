// Headless scene and gameplay tests use the actual Three.js objects, minus GPU output.
const assert=require('node:assert/strict')
const fs=require('node:fs'),vm=require('node:vm')
const THREE=require('../Play/vendor/three.min.js')
THREE.WebGLRenderer=class{
 shadowMap={};domElement={}
 setSize(){} setPixelRatio(){} render(){}
}
const nodes={}
const ctx=vm.createContext({THREE,innerWidth:1280,innerHeight:720,devicePixelRatio:1,performance,
 document:{body:{append(){}},getElementById:id=>nodes[id]??={style:{}}},
 requestAnimationFrame(){},onresize:null,onkeydown:null,onkeyup:null,onblur:null})
const run=source=>vm.runInContext(source,ctx)
for(const f of ['rules','game']) run(fs.readFileSync('Play/'+f+'.js','utf8'))
function key(code,frames=1){
 run('onkeydown({code:"'+code+'",preventDefault(){}});for(let i=0;i<'+frames+';i++)frame(1/60);onkeyup({code:"'+code+'"})')
}
key('KeyE')
assert.equal(run('count'),0)
key('KeyW',55)
key('KeyA',53);key('KeyE')
key('KeyA',34);key('KeyE')
key('KeyA',34);key('KeyE')
assert.equal(run('count'),3)
key('KeyD',46);key('KeyW',213);key('KeyE')
assert.equal(run('coins'),16)
key('KeyS',77);key('KeyD',180);key('KeyE')
assert.equal(run('round'),1)
assert.equal(run('coins'),13)
assert.equal(run('hunger'),29)
assert.equal(run('walk(14,0)'),false)
assert.equal(run('walk(14,2)'),true)
assert.equal(run('walk(7,-7)'),false)
key('KeyR');key('Space',10)
assert.ok(run('pos.y')>.5)
console.log('PASS field gate, harvest, sale, lunch, next crop, bridge, collisions, jump')
