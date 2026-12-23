import fs from 'node:fs'
import {execFile} from 'node:child_process'
import {promisify} from 'node:util'
import {createHash} from 'node:crypto'
const run=promisify(execFile)
export const roomFile='Play/room.cjs'
const files=['Studio/playtester.cjs',roomFile,'Play/life.cjs','Play/world.cjs','Play/coach.js','Play/game.js','Play/lan.js','Play/rules.js','Play/vendor/three.min.js']
export const fingerprint=(dir='.')=>createHash('sha256').update(files.map(f=>fs.readFileSync(dir+'/'+f,'utf8')).join('\n')).digest('hex')
export function sandbox(folder){
 for(const file of files){
  const dest=folder+'/'+file
  fs.mkdirSync(dest.slice(0,dest.lastIndexOf('/')),{recursive:true})
  fs.copyFileSync(file,dest,fs.constants.COPYFILE_EXCL)
 }
}
export async function simulate(cwd='.'){
 const result=await run(process.execPath,['Studio/playtester.cjs'],{cwd,windowsHide:true,timeout:60000})
  .catch(e=>{if(e.code===1&&e.stdout?.trim().startsWith('{'))return e;throw e})
 const data=JSON.parse(result.stdout)
 if(!data.cases?.length||data.passed!==data.cases.filter(c=>c.ok).length)throw Error('Thiếu bằng chứng chạy thử')
 return data
}
// Numeric edits only. A failed gameplay check selects the corresponding price or wage.
const fixes=new Map([
 ['Ví sau bán cá',[/\bvalue=p\.fish\*(\d+)(?=;)/,4]],
 ['Ví sau bán gỗ',[/p\.coins\+=(\d+)(?=\*p\.logs;)/,2]],
 ['Ví sau lĩnh lương',[/name:'Nông dân'[^\n]*?pay:(\d+)(?=})/,5]],
 ['Lương chặt cây',[/name:'Tiều phu'[^\n]*?pay:(\d+)(?=})/,6]],
 ['Lương câu cá',[/name:'Ngư dân'[^\n]*?pay:(\d+)(?=})/,4]],
 ['Giá táo thường',[/const price=p\.bonds\[0\]\.points>=3\?\d+:(\d+)(?=\s*$)/m,2]],
 ['Ví sau ưu đãi',[/const price=p\.bonds\[0\]\.points>=3\?(\d+)(?=:)/,1]]
])
export function propose(src,report){
 const changes=[]
 for(const c of report.cases.filter(c=>!c.ok)){
  const failure=c.checks.find(t=>!t.ok)
  const rule=fixes.get(failure?.label)
  if(!rule)throw Error('Cần Developer kiểm tra thủ công · '+c.name+' · '+c.error)
  const [pattern,value]=rule
  const matches=[...src.matchAll(new RegExp(pattern,pattern.flags+'g'))]
  if(matches.length!==1||Number(matches[0][1])===value)throw Error('Chưa xác định được nguyên nhân · '+failure.label)
  const m=matches[0],index=m.index+m[0].length-m[1].length
  const line=src.slice(0,index).split('\n').length
  const before=src.split('\n')[line-1]
  src=src.slice(0,index)+value+src.slice(index+m[1].length)
  changes.push(failure.label+' · dòng '+line+'\n− '+before.trim()+'\n+ '+src.split('\n')[line-1].trim())
 }
 if(!changes.length)throw Error('Không có thay đổi')
 return {src,diff:changes.join('\n')}
}
