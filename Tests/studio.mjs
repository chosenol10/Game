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
const cwd=fs.mkdtempSync('build/studio-')
for(const f of ['Studio','Game/Assets/Core','Tests/Smoke.cs']) fs.cpSync(f,cwd+'/'+f,{recursive:true})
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
 const req={action:'new',kind:'balance',limit:50}
 await api(req,400,'https://invalid.example')
 await api({...req,limit:0},400)
 const initial=(await api()).current
 await api({...req,limit:initial===50?40:50})
 await api({...req,limit:45})
 await api({...req,limit:55})
 const [a,b,c]=await finish()
 assert.equal(a.status,'review',a.error)
 assert.equal((await api()).current,initial)
 assert.equal((await api({action:'reject',id:b.id})).current,initial)
 assert.equal((await api({action:'approve',id:a.id})).current,a.limit)
 await api({action:'approve',id:a.id},400)
 await api({action:'approve',id:c.id},400)
 p.kill();await once(p,'exit')
 p=await start()
 assert.deepEqual((await api()).jobs.map(j=>j.status),['done','rejected','review'])
 console.log('PASS routing, QA revision, blocked, local pipeline, approval, stale edits, restart')
}finally{p.kill()}
