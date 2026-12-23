import {develop,rule,play,digest} from './code.mjs'
import http from 'node:http'
import fs from 'node:fs'
import {execFile} from 'node:child_process'
import {promisify} from 'node:util'
import {randomUUID,createHash} from 'node:crypto'
import {agent,plan} from './agent.mjs'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('../',import.meta.url)))
const run=promisify(execFile)
const dir='.studio', core='Game/Assets/Core/', config=core+'Balance.cs'
const read=f=>fs.readFileSync(f,'utf8')
const playVersion=()=>createHash('sha256').update(['Studio/playtester.cjs','Play/room.cjs','Play/world.cjs','Play/coach.js','Play/game.js','Play/lan.js','Play/rules.js','Play/vendor/three.min.js'].map(read).join('\n')).digest('hex')
const version=()=>createHash('sha256').update(['Tests/Smoke.cs',...fs.readdirSync(core).filter(x=>x.endsWith('.cs')).sort().map(x=>core+x)].map(read).join('\n')).digest('hex')
const source=n=>'namespace LifeSim { public static class Balance { public const int StockLimit = '+n+'; } }\n'
function write(f,s){
  fs.writeFileSync(f+'.tmp',s)
  fs.renameSync(f+'.tmp',f)
}
fs.mkdirSync(dir,{recursive:true})
const db=dir+'/jobs.json'
const jobs=fs.existsSync(db)?JSON.parse(read(db)):[]
const save=()=>write(db,JSON.stringify(jobs,null,2))
const port=Number(process.env.STUDIO_PORT||4731)
const host='127.0.0.1:'+port
const current=()=>Number(read(config).match(/StockLimit = (\d+)/)[1])
async function check(path,n){
  fs.mkdirSync(path,{recursive:true})
  fs.writeFileSync(path+'/Balance.cs',source(n))
  const exe=path+'/check.exe'
  const opts={windowsHide:true,timeout:30000}
  const files=fs.readdirSync(core).filter(x=>x.endsWith('.cs')&&x!=='Balance.cs').map(x=>core+x)
  await run(process.env.WINDIR+'/Microsoft.NET/Framework64/v4.0.30319/csc.exe',
    ['/nologo','/codepage:65001','/out:'+exe,...[...files,path+'/Balance.cs','Tests/Smoke.cs'].map(x=>x.replaceAll('/','\\'))],opts)
  const {stdout}=await run(exe,[],opts)
  if(!stdout.startsWith('PASS 720 hours')) throw Error('Không có bằng chứng kiểm thử')
  return stdout.trim()
}
async function execute(j){
  const path=dir+'/'+j.id
  const step=async(role,fn)=>{
    const s={role,start:new Date(),text:''}
    j.steps.push(s);save()
    s.text=await fn()
    s.end=new Date();save()
    return s.text
  }
  try{
    fs.mkdirSync(path)
    if(j.kind==='playtest'){
      j.hash=playVersion()
      const report=await run(process.execPath,['Studio/playtester.cjs'],{windowsHide:true,timeout:60000})
        .catch(e=>{if(e.code===1&&e.stdout?.trim().startsWith('{'))return e;throw e})
      const data=JSON.parse(report.stdout)
      if(!data.cases?.length||j.hash!==playVersion())throw Error('Không có kết quả hoặc mã game vừa thay đổi. Hãy chạy lại.')
      data.hash=j.hash
      write(path+'/playtest.json',JSON.stringify(data))
      const failed=data.cases.filter(c=>!c.ok)
      j.steps=data.cases.map(c=>({
        role:'QA · '+c.name,end:new Date(),failed:!c.ok,
        text:[...c.checks.map(t=>(t.ok?'✓ ':'× ')+t.label+' · cần '+t.expected+' · thực tế '+t.actual),
         'Phút trong game '+c.gameMinute+' · '+c.trace.length+' bước · '+c.seconds+' giây mô phỏng',
         c.error&&[c.objective,c.error,c.message,'Các phím cuối '+c.trace.filter(t=>t.key!=='wait').slice(-10).map(t=>t.key).join(' → ')].join('\n')].filter(Boolean).join('\n')
      }))
      j.result=data.passed+'/'+data.cases.length+' kịch bản đạt · '+data.cases.reduce((n,c)=>n+c.checks.length,0)+' lần đối chiếu · mã '+j.hash.slice(0,10)
      j.status=failed.length?'failed':'passed'
      if(failed.length)j.error=failed.map(c=>c.name+' · '+c.error).join('\n')
      save();pump();return
    }
    j.hash=version()
    if(j.kind==='code'){
      await develop(j,path,step)
    }else if(j.kind==='ai'){
      j.result=await plan(j.goal,(role,t,c)=>step(role,()=>agent(role,t,c,path+'/'+j.steps.length+'.txt')))
    }else{
      j.before=current()
      await step('Director',()=> 'So sánh hai lần chạy 30 ngày với cùng 10 cư dân. Giữ tổng tiền 600 xu, kho hợp lệ, không ai đói hoặc mệt tới 100.')
      const a=await step('QA · hiện tại',()=>check(path+'/base',j.before))
      await step('Developer',()=>source(j.limit))
      const b=await step('QA · đề xuất',()=>check(path+'/next',j.limit))
      j.result='Ngưỡng giảm sản xuất '+j.before+' → '+j.limit+' phần.\nHiện tại • '+a+'\nĐề xuất • '+b+'\nĐạt kiểm tra an toàn. Bạn quyết định có đổi ngưỡng hay không.'
    }
    if(j.hash!==version()) throw Error('Mã đã đổi trong lúc chạy. Hãy thử lại.')
    j.status='review'
  }catch(e){
    j.status='blocked'
    j.error=String(e.stderr||e.stdout||e.message).slice(-700)
  }
  save()
  pump()
}
function pump(){
  if(jobs.some(j=>j.status==='running')) return
  const j=jobs.find(x=>x.status==='queued')
  if(j){j.status='running';execute(j)}
}
function act(body){
  if(body.action==='new'){
    const {kind,goal,limit}=body
    if(kind==='playtest'){
      if(jobs.some(x=>x.kind===kind&&['queued','running'].includes(x.status)))throw Error('Đã có lượt chơi thử trong hàng đợi')
      jobs.push({id:randomUUID(),kind,goal:'AI Playtester · Kiểm tra làng',status:'queued',created:new Date(),steps:[]})
      save();pump();return
    }else if(kind==='ai'||kind==='code'){
      if(typeof goal!=='string'||!goal.trim()||goal.length>900) throw Error('Cần yêu cầu từ 1 đến 900 ký tự')
    }else if(kind!=='balance'||!Number.isInteger(limit)||limit<1||limit>200) throw Error('Chọn số nguyên từ 1 đến 200')
    jobs.push({id:randomUUID(),kind,goal:kind!=='balance'?goal:'Thử ngưỡng kho '+limit,limit:kind==='balance'?limit:null,status:'queued',created:new Date(),steps:[]})
    save();pump();return
  }
  const j=jobs.find(x=>x.id===body.id)
  if(body.action==='undo'){
    if(!j||j.status!=='done'||!j.after||j.after!==version()||!['balance','code'].includes(j.kind))
      throw Error('Mã đã đổi hoặc phiếu chưa áp dụng. Không thể hoàn tác an toàn.')
    if(j.kind==='code') write(rule,j.base)
    else write(config,source(j.before))
    j.status='undone';j.undone=new Date();save();return
  }
  if(!j||j.status!=='review') throw Error('Phiếu chưa sẵn sàng hoặc đã xử lý')
  if(body.action==='reject') j.status='rejected'
  else if(body.action==='approve'){
    if(j.hash!==version()) throw Error('Mã đã thay đổi. Hãy chạy lại trước khi duyệt.')
    if(j.kind==='code'){
      write(rule,j.code)
    }else if(j.kind==='balance'){
      if(read(config).trim()!==source(j.before).trim()) throw Error('Balance.cs đã được sửa thủ công')
      write(config,source(j.limit))
    }else write(dir+'/'+j.id+'/approved.md','# '+j.goal+'\n\n'+j.result)
    if(j.kind!=='ai')j.after=version()
    j.status='done'
  }else throw Error('Thao tác không hợp lệ')
  j.decided=new Date();save()
}
const server=http.createServer(async(req,res)=>{
  res.setHeader('Cache-Control','no-store')
  res.setHeader('Content-Type','application/json; charset=utf-8')
  try{
    if(req.headers.host!==host) throw Error('Host')
    if(req.method==='GET'&&req.url==='/'){
      res.setHeader('Content-Type','text/html; charset=utf-8')
      return res.end(read('Studio/index.html'))
    }
    const match=/^\/playtest\/([a-f0-9-]{36})$/.exec(req.url)
    if(req.method==='GET'&&match&&jobs.some(j=>j.kind==='playtest'&&j.id===match[1]&&['passed','failed'].includes(j.status))){
      return res.end(read(dir+'/'+match[1]+'/playtest.json'))
    }
    if(req.url!=='/jobs') throw Error('URL')
    if(req.method==='POST'){
      if(req.headers.origin!=='http://'+host||req.headers['content-type']!=='application/json') throw Error('Origin')
      let data=''
      req.setEncoding('utf8')
      for await(const part of req){data+=part;if(data.length>8000)throw Error('Quá dài')}
      const body=JSON.parse(data)
      if(body.action==='play'){
        const j=jobs.find(x=>x.id===body.id)
        if(body.id&&(!j||j.kind!=='code'||j.status!=='review'||j.hash!==version())) throw Error('Bản thử đã cũ')
        const src=j?j.code:read(rule)
        return res.end(JSON.stringify({state:await play(src,body.history)}))
      }
      act(body)
    }else if(req.method!=='GET') throw Error('Method')
    res.end(JSON.stringify({jobs,current:current()}))
  }catch(e){res.statusCode=400;res.end(JSON.stringify({error:e.message}))}
})
server.listen(port,'127.0.0.1',()=>{
  for(const j of jobs) if(['running','queued'].includes(j.status)){
    j.status='blocked';j.error='Phiên trước bị ngắt. Hãy chạy lại.'
  }
  for(const j of jobs) if(j.status==='review'&&j.hash!==version()){
    j.status='blocked';j.error='Phiếu của bản mã trước. Đọc lại bàn giao hoặc chạy lại để duyệt.'
  }
  save()
  console.log('Studio http://'+host)
  if(process.argv.includes('--open')) run('explorer.exe',['http://'+host]).catch(()=>{})
})
