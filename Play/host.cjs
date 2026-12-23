const http=require('node:http'),os=require('node:os'),fs=require('node:fs')
const {createRoom}=require('./room.cjs')
const port=Number(process.env.LANG_PORT||4780)
const local=process.argv.includes('--local')
const path=__dirname+'/../.studio/lan-'+port+'.json'
fs.mkdirSync(__dirname+'/../.studio',{recursive:true})
const backup=path+'.bak'
function load(file){
 const a=JSON.parse(fs.readFileSync(file,'utf8'))
 if(!Array.isArray(a?.players)||a.players.length!==2||!Array.isArray(a.cut)||
    !Number.isInteger(a.stage)||a.stage<0||a.stage>4||!Number.isFinite(a.minutes)||
    !Number.isSafeInteger(a.rev)||!a.players.every(p=>[p?.x,p?.z,p?.coins,p?.logs,p?.hunger].every(Number.isFinite)))
  throw Error('Du lieu phong khong hop le')
 return createRoom(a)
}
function openRoom(){
 if(!fs.existsSync(path)&&!fs.existsSync(backup))return createRoom()
 try{return load(path)}catch(err){
  if(!fs.existsSync(backup))throw err
  const restored=load(backup)
  if(fs.existsSync(path))fs.copyFileSync(path,path+'.damaged-'+Date.now(),fs.constants.COPYFILE_EXCL)
  console.warn('Da khoi phuc phong tu ban sao .bak')
  return restored
 }
}
const room=openRoom()
const ips=Object.values(os.networkInterfaces()).flat().filter(n=>n.family==='IPv4'&&!n.internal&&/^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(n.address)).map(n=>n.address)
let previous=''
function persist(){
 const data=JSON.stringify(room.state)
 if(data===previous)return
 for(const file of [path,backup]){
  fs.writeFileSync(file+'.tmp',data,{flush:true})
  fs.renameSync(file+'.tmp',file)
 }
 previous=data
}
const pages=new Map()
for(const file of ['game.js','coach.js','lan.js','rules.js','vendor/three.min.js','vendor/LICENSE']){
 pages.set('/'+file,fs.readFileSync(__dirname+'/'+file))
}
pages.set('/',fs.readFileSync(__dirname+'/index.html','utf8')
 .replace('<script src="game.js">','<script src="coach.js"></script><script src="lan.js"></script><script src="game.js">'))
const app=http.createServer(async(req,res)=>{
 res.setHeader('Cache-Control','no-store')
 res.setHeader('Referrer-Policy','no-referrer')
 try{
  if(!/^(127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(req.socket.remoteAddress))throw Error('Chỉ hỗ trợ mạng nội bộ')
  if(req.method==='GET'&&pages.has(req.url)){
   res.setHeader('Content-Type',req.url==='/'?'text/html; charset=utf-8':'text/javascript; charset=utf-8')
   return res.end(pages.get(req.url))
  }
  if(req.method!=='POST'||req.url!=='/sync'||req.headers['content-type']!=='application/json'||
    req.headers.origin!=='http://'+req.headers.host)throw Error('Yêu cầu không hợp lệ')
  let raw=''
  req.setEncoding('utf8')
  for await(const chunk of req){raw+=chunk;if(raw.length>2048)throw Error('Quá dài')}
  const input=JSON.parse(raw)
  if(input.ticket===room.tickets[0]&&req.socket.remoteAddress!=='127.0.0.1')throw Error('Chủ phòng cần mở trên máy chủ')
  const rev=room.state.rev
  const output=room.request(input)
  if(room.state.rev!==rev)persist()
  res.setHeader('Content-Type','application/json')
  res.end(JSON.stringify(output))
 }catch(e){res.statusCode=400;res.end(JSON.stringify({error:e.message}))}
})
app.on('error',err=>{
 console.error(err.code==='EADDRINUSE'?'Cong '+port+' dang duoc dung. Dong phong cu bang Ctrl+C roi mo lai.':err.message)
 process.exit(1)
})
app.listen(port,local?'127.0.0.1':'0.0.0.0',()=>{
 persist()
 const host='http://127.0.0.1:'+port+'/#'+room.tickets[0]
 console.log('Lang nho v1.2.1 - LAN')
 console.log('CHU PHONG  '+host)
 for(const ip of local?['127.0.0.1']:ips)console.log('MOI BAN    http://'+ip+':'+port+'/#'+room.tickets[1])
 if(!local&&!ips.length)console.log('Khong tim thay IP LAN. Kiem tra ket noi Wi-Fi.')
 console.log('Ctrl+C de luu va dung phong.')
 if(process.argv.includes('--open'))require('node:child_process').execFile('explorer.exe',[host],()=>{})
})
setInterval(()=>room.tick(.1),100)
setInterval(persist,5000)
process.on('SIGINT',()=>{persist();process.exit()})
