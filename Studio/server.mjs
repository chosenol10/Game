import {develop,rule,play,digest} from './code.mjs'
import http from 'node:http'
import fs from 'node:fs'
import {execFile} from 'node:child_process'
import {promisify} from 'node:util'
import {randomUUID,createHash} from 'node:crypto'
import {agent,plan} from './agent.mjs'
import {fingerprint as playVersion,roomFile,sandbox,simulate,propose} from './repair.mjs'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('../',import.meta.url)))
const run=promisify(execFile)
const dir='.studio', core='Game/Assets/Core/', config=core+'Balance.cs'
const read=f=>fs.readFileSync(f,'utf8')
const revision=j=>j.kind==='repair'?playVersion():version()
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
    if(j.kind==='repair'){
      const parent=jobs.find(q=>q.id===j.parent)
      const folder=path+'/trial'
      const original=JSON.parse(read(dir+'/'+parent.id+'/playtest.json'))
      if(j.hash!==playVersion())throw Error('Game đã đổi. Hãy chạy lại Playtester.')
      sandbox(folder)
      const target=folder+'/'+roomFile
      if(j.demo)fs.copyFileSync(dir+'/'+parent.id+'/demo/'+roomFile,target)
      if(playVersion(folder)!==original.hash)throw Error('Bản thử khác mã đã báo lỗi')
      const base=read(target)
      write(path+'/before.cjs',base)
      await step('Director',()=>parent.error+'\nPhiếu QA '+parent.id)
      await step('Developer',()=>{
        const fix=propose(base,original)
        write(target,fix.src)
        return roomFile+'\n'+fix.diff
      })
      await step('QA · Chơi lại bản sửa',async()=>{
        const tested=await simulate(folder)
        write(path+'/retest.json',JSON.stringify(tested))
        const failed=tested.cases.filter(c=>!c.ok)
        if(failed.length||tested.cases.length!==original.cases.length)
          throw Error('QA chưa đạt · '+failed.map(c=>c.error).join(' · '))
        j.candidate=playVersion(folder)
        return tested.cases.map(c=>c.name+' · đạt '+c.checks.length+' đối chiếu').join('\n')
      })
      if(j.hash!==playVersion())throw Error('Game vừa đổi. Hãy kiểm tra lại.')
      j.result=j.demo?'Diễn tập đạt. Bản sao đã sửa đúng. Game hiện tại giữ nguyên.':'QA đã kiểm tra lại. Xem thay đổi trước khi duyệt. Mở lại phòng LAN sau khi áp dụng.'
      j.status=j.demo?'passed':'review'
      save();pump();return
    }
    if(j.kind==='playtest'){
      j.hash=playVersion()
      const folder=j.demo?path+'/demo':'.'
      if(j.demo){
        sandbox(folder)
        const file=folder+'/'+roomFile
        const src=read(file)
        if(!src.includes('value=p.fish*4'))throw Error('Giá cá gốc đã thay đổi. Hãy chạy kiểm tra thật.')
        write(file,src.replace('value=p.fish*4','value=p.fish*1'))
      }
      const data=await simulate(folder)
      if(!data.cases?.length||j.hash!==playVersion())throw Error('Không có kết quả hoặc mã game vừa thay đổi. Hãy chạy lại.')
      data.hash=playVersion(folder)
      write(path+'/playtest.json',JSON.stringify(data))
      const failed=data.cases.filter(c=>!c.ok)
      j.steps=data.cases.map(c=>({
        role:'QA · '+c.name,end:new Date(),failed:!c.ok,
        text:[...c.checks.map(t=>(t.ok?'✓ ':'× ')+t.label+' · cần '+t.expected+' · thực tế '+t.actual),
         'Phút trong game '+c.gameMinute+' · '+c.trace.length+' bước · '+c.seconds+' giây mô phỏng',
         c.error&&[c.objective,c.error,c.message,'Các phím cuối '+c.trace.filter(t=>t.key!=='wait').slice(-10).map(t=>t.key).join(' → ')].join('\n')].filter(Boolean).join('\n')
      }))
      j.result=data.passed+'/'+data.cases.length+' kịch bản đạt · '+data.cases.reduce((n,c)=>n+c.checks.length,0)+' lần đối chiếu · mã '+data.hash.slice(0,10)
      j.status=failed.length?'failed':'passed'
      if(failed.length){
        j.error=failed.map(c=>c.name+' · '+c.error).join('\n')
        jobs.push({id:randomUUID(),parent:j.id,kind:'repair',demo:j.demo,hash:j.hash,
          goal:(j.demo?'Diễn tập · ':'')+'Developer · Xử lý lỗi Playtester',status:'queued',created:new Date(),steps:[]})
      }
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
      const demo=body.demo===true
      jobs.push({id:randomUUID(),kind,demo,goal:demo?'Diễn tập · Lỗi giá cá trên bản sao':'AI Playtester · Kiểm tra làng',status:'queued',created:new Date(),steps:[]})
      save();pump();return
    }else if(kind==='ai'||kind==='code'){
      if(typeof goal!=='string'||!goal.trim()||goal.length>900) throw Error('Cần yêu cầu từ 1 đến 900 ký tự')
    }else if(kind!=='balance'||!Number.isInteger(limit)||limit<1||limit>200) throw Error('Chọn số nguyên từ 1 đến 200')
    jobs.push({id:randomUUID(),kind,goal:kind!=='balance'?goal:'Thử ngưỡng kho '+limit,limit:kind==='balance'?limit:null,status:'queued',created:new Date(),steps:[]})
    save();pump();return
  }
  const j=jobs.find(x=>x.id===body.id)
  if(j?.kind==='repair'){
    const path=dir+'/'+j.id
    if(j.demo)throw Error('Không áp dụng phiếu diễn tập')
    if(body.action==='undo'&&j.status==='done'&&j.after===playVersion()){
      const original=read(path+'/before.cjs')
      if(digest(original)!==j.backup)throw Error('Bản sao đã đổi')
      write(roomFile,original);j.status='undone';j.undone=new Date();save();return
    }
    if(j.status!=='review')throw Error('Phiếu chưa sẵn sàng')
    if(body.action==='reject'){j.status='rejected';save();return}
    if(body.action!=='approve'||playVersion()!==j.hash||playVersion(path+'/trial')!==j.candidate||read(roomFile)!==read(path+'/before.cjs'))
      throw Error('Bản game hoặc bản sửa đã đổi. Hãy chạy lại Playtester.')
    j.backup=digest(read(roomFile))
    write(roomFile,read(path+'/trial/'+roomFile))
    j.after=playVersion();j.status='done';j.decided=new Date();save();return
  }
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
  for(const j of jobs) if(j.status==='review'&&j.hash!==revision(j)){
    j.status='blocked';j.error='Phiếu của bản mã trước. Đọc lại bàn giao hoặc chạy lại để duyệt.'
  }
  save()
  console.log('Studio http://'+host)
  if(process.argv.includes('--open')) run('explorer.exe',['http://'+host]).catch(()=>{})
})
