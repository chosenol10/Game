import fs from 'node:fs'
import {execFile} from 'node:child_process'
import {promisify} from 'node:util'
import {createHash} from 'node:crypto'
import {agent} from './agent.mjs'
const run=promisify(execFile)
const opts={timeout:30000,windowsHide:true}
const core='Game/Assets/Core/'
export const rule=core+'MealRule.cs'
const read=p=>fs.readFileSync(p,'utf8')
export const digest=s=>createHash('sha256').update(s).digest('hex')
const contract='Chỉ sửa giá mua tay Price 1..20 và mức giảm đói Relief 1..100. Đầu vào int coins, hunger, food. Giữ nguyên luật không được yêu cầu sửa. Chỉ dùng số nguyên không âm, so sánh, điều kiện ?:, &&, ||, ngoặc. Không dùng hàm.'
export function render(data){
  function expr(s){
    if(typeof s!=='string'||s.length>240||!s.trim()||
      s.replace(/\b(coins|hunger|food)\b|\b(0|[1-9]\d{0,3})\b|<=|>=|==|!=|&&|\|\||[()<>?: \t]/g,'')!=='')
      throw Error('Biểu thức ngoài phạm vi')
    return s.trim()
  }
  return 'namespace LifeSim\n{\n    public static class MealRule\n    {\n'+
    ['Price','Relief'].map(k=>'        public static int '+k+'(int coins, int hunger, int food) { return '+expr(data[k])+'; }').join('\n')+'\n    }\n}\n'
}
async function compile(folder,src,name){
  fs.mkdirSync(folder,{recursive:true})
  const files=fs.readdirSync(core).filter(f=>f.endsWith('.cs'))
  for(const f of files) fs.writeFileSync(folder+'/'+f,f==='MealRule.cs'?src:read(core+f))
  fs.copyFileSync('Tests/'+name+'.cs',folder+'/'+name+'.cs')
  const exe=folder+'/'+name+'.exe'
  await run(process.env.WINDIR+'/Microsoft.NET/Framework64/v4.0.30319/csc.exe',
    ['/nologo','/codepage:65001','/out:'+exe,...files.concat(name+'.cs').map(f=>(folder+'/'+f).replaceAll('/','\\'))],opts)
  return exe
}
const cached=new Map()
export async function play(src,history){
  if(typeof history!=='string'||!/^[bt]{0,240}$/.test(history)) throw Error('Tối đa 240 thao tác. Hãy đặt lại.')
  const key=digest(src+fs.readdirSync(core).filter(f=>f.endsWith('.cs')).map(f=>read(core+f)).join('')+read('Tests/Play.cs'))
  if(!cached.has(key)) cached.set(key,compile('.studio/play-'+key.slice(0,16),src,'Play').catch(e=>{cached.delete(key);throw e}))
  const result=await run(await cached.get(key),[history],opts)
  return result.stdout.trim().split(',')
}
const parse=s=>JSON.parse(s.trim().replace(/^```(?:json)?\s*/,'').replace(/\s*```$/,''))
export async function develop(j,path,step,ask=agent){
  j.base=read(rule)
  const request={goal:j.goal,current:j.base}
  const call=(role,t,c)=>step(role,()=>ask(role,contract+t,c,path+'/'+j.steps.length+'.txt'))
  const spec=await call('Director',' Viết tiêu chí nghiệm thu ngắn cho yêu cầu. Nếu ngoài phạm vi trả BLOCK ở dòng đầu.',request)
  if(spec.includes('BLOCK'))throw Error('Ngoài phạm vi lập trình luật bữa ăn.')
  const design=await call('Design',' Viết ví dụ số cụ thể, gồm ca biên và ca giữ nguyên.',{...request,spec})
  const arch=await call('Architect',' Chỉ ra điều kiện và thứ tự ưu tiên cho hai hàm.',{...request,spec,design})
  let feedback=''
  for(let i=0;i<2;i++){
    const raw=await call('Developer',' Chỉ trả JSON dạng {"Price":"coins < 5 ? 2 : 3","Relief":"50"} chứa hai biểu thức C# theo yêu cầu, không sao chép ví dụ nếu khác yêu cầu.',{...request,spec,design,arch,feedback})
    try{
      const src=render(parse(raw))
      if(src.replace(/\s/g,'')===j.base.replace(/\s/g,'')) throw Error('Không có thay đổi')
      const proof=await step('QA · C#',async()=>{
        try{
          const exe=await compile(path+'/attempt'+i,src,'Smoke')
          const {stdout}=await run(exe,[],opts)
          if(!stdout.startsWith('PASS 720 hours')) throw Error('Thiếu bằng chứng')
          return stdout.trim()+'\nĐã thử giao dịch và miền giá trị mẫu.'
        }catch(e){return 'FAIL '+String(e.stdout||e.stderr||e.message).slice(-700)}
      })
      if(proof.startsWith('FAIL')) throw Error(proof)
      const review=await call('QA',' So sánh đề xuất với yêu cầu và ví dụ bằng suy luận. Dòng đầu chỉ ghi PASS hoặc REVISE. Nêu lỗi cụ thể nếu sai.',{...request,spec,design,src,proof})
      if(!/^PASS(\r?\n|$)/.test(review)) throw Error(review)
      j.code=src
      j.result='Game/Assets/Core/MealRule.cs\n'+[j.base,src].map((v,k)=>v.split('\n').filter(l=>l.includes('return')).map(l=>(k?'+ ':'- ')+l.trim()).join('\n')).join('\n')+'\n'+proof
      return
    }catch(e){
      feedback=raw.slice(0,500)+'\n'+e.message
      await step('Trả lại Developer',()=>feedback)
    }
  }
  throw Error('Chưa đạt sau một lần sửa. '+feedback)
}
