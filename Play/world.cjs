// Run the bundled village once without a GPU to share collision geometry and NPC routes.
const vm=require('node:vm')
const fs=require('node:fs')
const THREE={...require('./vendor/three.min.js')}
THREE.WebGLRenderer=class{
 shadowMap={};domElement={}
 setSize(){} setPixelRatio(){} render(){}
}
module.exports=function world(){
 const context=vm.createContext({THREE,performance,innerWidth:1280,innerHeight:720,devicePixelRatio:1,
  document:{body:{append(){}},getElementById:()=>({style:{}})},
  requestAnimationFrame(){},onresize:null,onkeydown:null,onkeyup:null,onblur:null})
 for(const f of ['rules','game'])vm.runInContext(fs.readFileSync(__dirname+'/'+f+'.js','utf8'),context)
 return vm.runInContext(`({freeRoom,nearTable,themes,arrange(n){layout=n;decorate()},nearBed(x,z){rp.set(x,.1,z);return besideBed()},lots,roofs,priceWood,setHome,cabinWall,walk,forest,goals,meal,advance(dt,listeners=[]){
   time+=dt
   for(const [i,v] of villagers.entries()){
    const q=listeners[i]
    if(!q){advanceResident(v,dt);continue}
    const p=v.hero.position
    v.hero.rotation.y=Math.atan2(p.x-q.x,p.z-q.z)
    v.state='Trò chuyện'
   }
   return villagers.map(v=>[v.hero.position.x,v.hero.position.z,v.hero.rotation.y,v.state])
 }})`,context)
}
