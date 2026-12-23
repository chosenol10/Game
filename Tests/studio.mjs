import {develop,render} from '../Studio/code.mjs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {plan} from '../Studio/agent.mjs'
import {setTimeout as wait} from 'node:timers/promises'

let calls=[]
const answers=['Design\nScope','Draft','REVISE\nFix','Fixed','PASS\nOK']
assert.match(await plan('test',async(role,t,c)=>{
  calls.push(role)
  if(calls.length===4) assert.equal(c.qa,answers[2])
  return answers[calls.length-1]
}),/Fixed/)
assert.deepEqual(calls,['Director','Design','QA','Design','QA'])
await assert.rejects(plan('test',async r=>r==='Director'?'Design':'REVISE'),/QA/)
fs.mkdirSync('build',{recursive:true})
const cwd=fs.mkdtempSync('build/studio-')
for(const f of ['Studio','Play','Game/Assets/Core','Tests/Smoke.cs','Tests/Play.cs']) fs.cpSync(f,cwd+'/'+f,{recursive:true})
assert.throws(()=>render({Price:'File.Read()',Relief:'40'}))
const j={id:'candidate',kind:'code',steps:[],goal:'discount',status:'review'}
const answersCode=['scope','cases','rules','{"Price":"3 ?","Relief":"50"}','{"Price":"coins < 5 ? 2 : 3","Relief":"50"}','PASS']
const root=process.cwd()
fs.writeFileSync(cwd+'/Game/Assets/Core/MealRule.cs',render({Price:'3',Relief:'50'}))
process.chdir(cwd)
try{await develop(j,'draft',async(role,fn)=>{
 const text=await fn()
 j.steps.push({role,text})
 return text
},async()=>answersCode.shift())}finally{process.chdir(root)}
assert.ok(j.steps.some(s=>s.text.startsWith('FAIL')&&s.text.includes('CS')))
const core=cwd+'/Game/Assets/Core/'
j.hash=createHash('sha256').update([cwd+'/Tests/Smoke.cs',...fs.readdirSync(core).filter(f=>f.endsWith('.cs')).sort().map(f=>core+f)].map(f=>fs.readFileSync(f,'utf8')).join('\n')).digest('hex')
fs.mkdirSync(cwd+'/.studio')
fs.writeFileSync(cwd+'/.studio/jobs.json',JSON.stringify([j]))
const origin='http://127.0.0.1:4749'
const start=async()=>{
 const p=spawn(process.execPath,['Studio/server.mjs'],{cwd,env:{...process.env,STUDIO_PORT:'4749'},stdio:['ignore','pipe','inherit']})
 await once(p.stdout,'data')
 return p
}
async function api(body,status=200,from=origin){
 const r=await fetch(origin+'/jobs',body?{method:'POST',headers:{origin:from,'Content-Type':'application/json'},body:JSON.stringify(body)}:{})
 assert.equal(r.status,status)
 return r.json()
}
async function finish(){
 for(let i=0;i<200;i++){
  const {jobs}=await api()
  if(!jobs.some(j=>['queued','running'].includes(j.status)))return jobs
  await wait(100)
 }
 throw Error('timeout')
}
let p=await start()
try{
 const html=await (await fetch(origin)).text()
 new Function(html.split('<script>')[1].split('</script>')[0])
 const play=async(history,id)=>(await api({action:'play',history,id})).state
 assert.deepEqual(await play('bb'),['0','4','0','18','506','2','3','ok'])
 assert.equal((await play('bbb',j.id))[1],'2')
 await api({action:'approve',id:j.id})
 assert.equal((await play('bbb'))[1],'2')
 await api({action:'undo',id:j.id})
 assert.equal((await play('bbb'))[1],'1')
 await api({action:'undo',id:j.id},400)
 console.log('PASS C# compile repair, preview, approve, rollback')
 const req={action:'new',kind:'balance',limit:50}
 await api(req,400,'https://invalid.example')
 await api({...req,limit:0},400)
 const initial=(await api()).current
 await api({...req,limit:initial===50?40:50})
 await api({...req,limit:45})
 await api({...req,limit:55})
 const [,a,b,c]=await finish()
 assert.equal(a.status,'review',a.error)
 assert.equal((await api()).current,initial)
 assert.equal((await api({action:'reject',id:b.id})).current,initial)
 assert.equal((await api({action:'approve',id:a.id})).current,a.limit)
 await api({action:'approve',id:a.id},400)
 await api({action:'approve',id:c.id},400)
 p.kill();await once(p,'exit')
 p=await start()
 assert.deepEqual((await api()).jobs.map(j=>j.status),['undone','done','rejected','blocked'])
 console.log('PASS routing, QA revision, blocked, local pipeline, approval, stale edits, restart')
 const qa={action:'new',kind:'playtest'}
 await api(qa)
 const success=(await finish()).at(-1)
 assert.equal(success.status,'passed',success.error)
 assert.equal(success.steps.length,5)
 const trace=await (await fetch(origin+'/playtest/'+success.id)).json()
 assert.equal(trace.passed,5)
 assert.ok(trace.cases.every(c=>c.trace.some(t=>/^Key[WASD]$/.test(t.key))))
 await api({action:'approve',id:success.id},400)
 const file=cwd+'/Play/room.cjs'
 const baseline=fs.readFileSync(file,'utf8')
 await api({...qa,demo:true})
 const demo=(await finish()).at(-1)
 assert.equal(demo.status,'passed',demo.error)
 await api({action:'approve',id:demo.id},400)
 assert.equal(fs.readFileSync(file,'utf8'),baseline)
 const broken=baseline.replace('value=p.fish*4','value=p.fish*1')
 fs.writeFileSync(file,broken)
 await api(qa)
 const [fail,fix]=(await finish()).slice(-2)
 assert.equal(fail.status,'failed')
 assert.match(fail.error,/Ví sau bán cá · Cần 18, nhận 15/)
 assert.equal(fail.steps.filter(s=>s.failed).length,1)
 assert.notEqual(success.hash,fail.hash)
 assert.equal(fix.status,'review',fix.error)
 assert.equal(fix.parent,fail.id)
 assert.equal(fs.readFileSync(file,'utf8'),broken)
 fs.writeFileSync(file,broken+'\n')
 await api({action:'approve',id:fix.id},400)
 fs.writeFileSync(file,broken)
 await api({action:'approve',id:fix.id})
 assert.equal(fs.readFileSync(file,'utf8'),baseline)
 await api({action:'undo',id:fix.id})
 assert.equal(fs.readFileSync(file,'utf8'),broken)
 await api(qa)
 const reject=(await finish()).at(-1)
 await api({action:'reject',id:reject.id})
 await api({action:'approve',id:reject.id},400)
 assert.equal(fs.readFileSync(file,'utf8'),broken)
 console.log('PASS demo isolation, repair, retest, stale check, approval, undo, rejection')
 const twoErrors=broken.replace("target:1,pay:4","target:1,pay:1")
 fs.writeFileSync(file,twoErrors)
 await api(qa)
 const incomplete=(await finish()).at(-1)
 assert.equal(incomplete.status,'blocked')
 assert.match(incomplete.error,/QA chưa đạt/)
 await api({action:'approve',id:incomplete.id},400)
 assert.equal(fs.readFileSync(file,'utf8'),twoErrors)
 fs.writeFileSync(file,baseline.replace('p.logs+=2','p.logs+=1'))
 await api(qa)
 const manual=(await finish()).at(-1)
 assert.equal(manual.status,'blocked')
 assert.match(manual.error,/thủ công/)
 console.log('PASS incomplete repair and unsupported failure stay blocked')
 assert.ok(!fs.readdirSync(cwd+'/.studio').some(f=>f.startsWith('lan-')))
 console.log('PASS Playtester QA, route logs and isolated fish-price regression')
}finally{p.kill()}
