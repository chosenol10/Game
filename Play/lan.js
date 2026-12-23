'use strict'
function connectVillage(){
 const version='v1.2.1'
 let stock={apples:0,logs:0,fish:0}
 const coach=createPlayCoach()
 let coachOpen=false
 function showCoach(){
  keys.clear();drag=false;socialOpen=false;coachOpen=true
  board.innerHTML=coach.html();board.hidden=false
 }
 function miss(op,msg){
  note(coach.record(op,{ok:false,msg})||msg)
 }
 function missedFish(){
  if(connected&&!cmd)miss('reel','Cá đã thoát')
 }
 document.title='Làng nhỏ · '+version+' · LAN'
 let servings=0
 const plates=[-.73,-.09].map(x=>{
  const plate=group(desk,x,1.12,.08)
  mesh(plate,cylinder,0xcee8e5,0,0,0,.30,.065,.29)
  ball(plate,0xd97836,0,.085,0,.20,.075,.12)
  ball(plate,0x639e45,.09,.10,.13,.09,.05,.055)
  ball(plate,0xffc642,-.13,.1,-.12,.07,.055,.06)
  batchMeshes(plate,()=>true)
  plate.visible=false
  return plate
 })
 const ticket=location.hash.slice(1)
 const slot='village-room-'+ticket
 const peer=character(0,9.6,0xa63d48,0xe59342)
 actors.push(peer.hero)
 const tag=document.createElement('div')
 tag.className='person'
 document.body.append(tag)
 const badge=document.createElement('div')
 badge.id='lanStatus'
 badge.style.cssText='position:fixed;bottom:92px;left:12px;background:#14372eea;color:white;border-radius:12px;padding:8px 13px;max-width:42%;font-size:13px;pointer-events:none'
 document.body.append(badge)
 badge.style.whiteSpace='pre-line'
 const board=document.createElement('section')
 board.id='jobs'
 board.hidden=true
 board.style.cssText='position:fixed;z-index:7;left:50%;top:50%;transform:translate(-50%,-50%);width:min(440px,84vw);max-height:78vh;overflow:auto;padding:24px;border:1px solid #d2b780;border-radius:22px;background:#12392ffb;color:#fff5da;box-shadow:0 16px 50px #092d2566;line-height:1.6'
 document.body.append(board)
 let jobs=[],job=null,completed=[]
 let bonds=[],socialOpen=false,first=false,lastMap=0
 let helpOpen=false
 function help(){
  keys.clear();drag=false;socialOpen=false;helpOpen=true
  const outside='<b>Đi lại</b>　WASD đi · Shift chạy · Space nhảy · R về làng · Kéo chuột xoay · Cuộn để thu phóng<br><br><b>Kiếm xu</b>　V nhận ca và lĩnh lương · E gặt, bán lúa hoặc ăn · F chặt cây · C thả và kéo câu<br><br><b>Sạp xanh</b>　B xem túi · 1 bán gỗ · 2 mua táo · 3 ăn táo · 4 bán cá · 5 mua gỗ · 6 mua cá · 7h nhập đủ 4 táo<br><br><b>Dân làng</b>　N xem quan hệ · T trò chuyện · P tặng quà · Y nhận việc hoặc giao gỗ cho Mai<br><br><b>Nhà chung</b>　H xây với 6 gỗ hoặc về nhà · Z cất và X lấy gỗ tại cửa · E vào nhà'
  const indoors='<b>Trang trí</b>　M đổi màu · L đổi vị trí bàn và giường<br><br><b>Bàn có đèn</b>　K nấu 2 phần với 1 cá và 1 gỗ · J ăn một phần<br><br><b>Giường</b>　E đồng ý ngủ hoặc hủy chờ. Mọi người đang online cần đồng ý.<br><br>Esc ra sân sau khi đóng hướng dẫn.'
  board.innerHTML='<small>LÀNG NHỎ　/　'+version+'</small><h2>'+(inside?'Trong nhà':'Ngoài làng')+'</h2><p>'+(inside?indoors:outside)+'</p><p>G đổi đồ họa. Chế độ Nhẹ tự điều chỉnh độ phân giải theo FPS.</p><small>Phòng LAN vẫn chạy khi đọc.</small><button data-code="Escape">I / Esc　Đóng hướng dẫn</button>'
  board.hidden=false
 }
 const gifts=['táo','cá','gỗ']
 const perks=['Táo giá 1 xu','Bán lúa thêm 1 xu','Ca nông dân thêm 1 xu']
 const hearts=i=>'♥'.repeat(bonds[i].points)+'♡'.repeat(5-bonds[i].points)
 let people=[],seat=-1
 const requestIndex=()=>people.findIndex(r=>r.ask===seat)
 function lifeInfo(i){
  const r=people[i]
  return extras[i][4]+' · '+r.action+' · '+r.cash+' xu\nĐói '+Math.round(r.hunger)+'% · Sức '+Math.round(r.energy)+'% · '+r.shifts+' ca · '+r.meals+' bữa'+(bonds[i].helped?' · Bạn giúp '+bonds[i].helped+' lần':'')
 }
 function offer(i){
  const r=people[i],d=Math.hypot(pos.x-r.x,pos.z-r.z)
  return villagers[i].name+' · Mình đói quá, bạn cho mình một quả táo nhé?\n'+(d<2.7?'U  Chia 1 táo':'Lại gần · '+angleTo(r.x,r.z)+' '+Math.ceil(d)+' m')+' · Còn '+Math.max(1,Math.ceil((r.until-minutes)/2))+' giây'
 }
 function showFriends(){
  socialOpen=true;keys.clear();opened=false;lastMap=time
  board.innerHTML='<small>LÀNG NHỎ　/　SỔ QUAN HỆ</small><h2>Người trong làng</h2>'+
   villagers.map((v,i)=>{
    const p=v.hero.position
    return '<p><b style="color:#ffce88">'+v.name+'　'+hearts(i)+'</b>　<span id="friend'+i+'">'+angleTo(p.x,p.z)+' '+Math.ceil(pos.distanceTo(p))+' m</span><br><span style="white-space:pre-line" id="life'+i+'">'+lifeInfo(i)+'</span><br>'+v.job+' · Thích '+gifts[i]+' · '+(bonds[i].points>=3?'Đã mở':'3 ♥')+' · '+perks[i]+'</p>'
   }).join('')+'T trò chuyện +1 ♥ · P tặng quà +2 ♥<br>Mỗi cách tăng điểm một lần mỗi ngày.<button data-code="Escape">N / Esc　Đóng</button>'
  board.hidden=false
 }
 function conversation(){
  const i=villagers.indexOf(talking),b=bonds[i]
  const day=Math.floor(minutes/1440),gifted=b.gift===day
  const greeting=b.helped?'Cảm ơn quả táo bạn cho mình '+(b.lastHelp===day?'hôm nay':'hôm trước')+'! ':first?'Chào bạn mới! ':b.points>=3?'Mừng bạn ghé chơi! ':'Lại gặp bạn rồi! '
  let line
  if(i===0)line=contract===2?'Nhờ bạn sửa sạp mà mình bán hàng yên tâm hơn rồi.':contract===1?'Bạn mang đủ hai khúc gỗ chưa?':'Mình cần 2 gỗ sửa sạp. Mình trả 6 xu nhé?'
  if(i===1)line=stage===3?'Lúa đủ rồi! Ghé cối xay bán nhé.':completed[2]?'Nghe nói bạn câu cá giỏi. Mình thích cá lắm!':'Cối xay nằm ở cuối đường đất, ngay dưới cánh quạt.'
  if(i===2)line=completed[0]?'Mình nhớ bạn đã làm '+completed[0]+' ca ở ruộng. Cảm ơn bạn!':stage<3?'Lúa chín rồi. Bấm V nhận ca trước khi gặt nhé!':'Ăn cơm ở quán mái đỏ để bắt đầu vụ mới nhé.'
  const gift=b.points>=5?'Đã thân thiết':gifted?'Đã nhận quà hôm nay':'P  Tặng 1 '+gifts[i]+' · Có '+[apples,fish,logs][i]
  const quest=i===0&&contract<2?(contract?'Y  Giao 2 gỗ　':'Y  Nhận việc　'):''
  return talking.name+' · '+talking.job+'　'+hearts(i)+'\n'+(requestIndex()===i?offer(i):greeting+line)+'\n'+(b.points>=3?'Đã mở':'3 ♥')+' · '+perks[i]+'\n'+gift+'　'+quest+'T / Esc  Đóng'
 }
 function showJobs(){
  socialOpen=false
  keys.clear();opened=false
  const offers=jobs.map((j,i)=>({...j,pay:j.pay+Number(i===0&&bonds[2].points>=3)}))
  const rows=offers.map((j,i)=>`<button type="button" data-code="Digit${i+1}"><b>${i+1}　${j.name} · +${j.pay} xu</b><br>${j.task} · Đã xong ${completed[i]} ca</button>`).join('')
  const j=offers[job?.id]
  const active=j?`<h2>${j.name} · ${job.count}/${j.target}</h2><p>${j.task} · ${j.pay} xu</p><p>${j.hint}</p>`+
   (job.count>=j.target?'<button data-code="Enter">Enter　Nhận lương</button>':'<button data-code="KeyX">X　Bỏ ca và xóa tiến độ ca này</button>'):rows
  board.innerHTML='<small>LÀNG NHỎ　/　VIỆC LÀM</small>'+(j?'':'<h2>Chọn ca làm</h2>')+active+'<button data-code="Escape">Esc　Về làng chơi tiếp</button>'
  board.hidden=false
 }
 board.onclick=e=>{
  const code=e.target.closest('button')?.dataset.code
  if(code)key({code})
 }
 const panel=document.createElement('form')
 panel.style.cssText='position:fixed;inset:0;display:grid;place-items:center;background:#102f2cb8;z-index:8'
 panel.innerHTML='<div style="background:#163c32;padding:28px;border-radius:22px;width:min(88vw,390px)"><small>LÀNG NHỎ / LAN · 2 NGƯỜI</small><h2>Chung một vụ mùa</h2><p>Gặt 3 bó lúa cùng nhau. Bán tại cối xay, mỗi người nhận 3 xu. Quán chỉ có một phần cơm mỗi vụ.</p><input aria-label="Tên" maxlength="18" placeholder="Tên người chơi" style="width:100%;padding:12px;border-radius:8px;border:none"><button style="margin-top:12px;padding:12px;width:100%;background:#ffdb7e;color:#173730;border:none;border-radius:10px;font-weight:bold;cursor:pointer">Vào làng</button><p role="alert"></p></div>'
 panel.querySelector('small').textContent='LÀNG NHỎ / '+version+' · LAN 2 NGƯỜI'
 document.body.append(panel)
 const input=panel.querySelector('input'),error=panel.querySelector('p[role]')
 const button=panel.querySelector('button')
 document.querySelector('footer').textContent='Q Đánh giá　 I Hướng dẫn　 WASD Đi　 E Tương tác　 V Việc làm　 N Quan hệ　 H Nhà　 G Đồ họa'
 const sessionKey=()=>{try{return sessionStorage.getItem(slot)}catch{return null}}
 let session=sessionKey(),live=false,cmd=null,seq=0,revision=-1,resetting=false,ready=false
 let other=null,extras=[],connected=false,latest=0,nowName=''
 let partner=null,waiting=false,nights=null
 const seen=new Set()
 peer.hero.visible=peer.hero.userData.shade.visible=false
 function apply(d,joining){
  const a=d.state,p=a.players[d.i]
  if(joining||d.correct){
   pos.set(p.x,.03,p.z);speedY=0
   if(joining)hero.rotation.y=p.angle
  }
  const me=d.rooms[d.i]
  const wasTogether=inside&&partner
  partner=d.online[1-d.i]?d.rooms[1-d.i]:null
  if(me&&partner&&!wasTogether)peer.hero.position.set(partner.x,.1,partner.z)
  waiting=!!me?.ready
  const entering=me&&!inside
  if(entering){startRoom();room.add(peer.hero,peer.hero.userData.shade)}
  if(!me&&inside){inside=false;keys.clear();scene.add(peer.hero,peer.hero.userData.shade)}
  if(me&&(entering||d.correct||layout!==a.layout))rp.set(me.x,.1,me.z)
  if(nights!==null&&a.nights!==nights&&inside)energy=100
  nights=a.nights
  if(joining){jobs=d.jobs;board.hidden=true;helpOpen=false;coachOpen=false;talking=null}
  if(revision!==a.rev||joining){
   job=p.job;completed=p.completed
   bonds=p.bonds
   if(style!==a.style||layout!==a.layout){style=a.style;layout=a.layout;decorate()}
   revision=a.rev
   stored=a.stored
   servings=a.servings
   plates.forEach((plate,i)=>plate.visible=i<servings)
   if(a.home&&!home){plan=null;setHome(a.home);keys.clear()}
   stock=a.market
   stage=a.stage;round=a.round;food=a.food;count=Math.min(stage,3)
   crops.forEach((c,i)=>c.scale.y=i<stage?.17:1)
   for(const i of seen)if(!a.cut.includes(i)){fell(forest[i],false);seen.delete(i)}
   for(const i of a.cut)if(!seen.has(i)){seen.add(i);fell(forest[i],true)}
   coins=p.coins;logs=p.logs;fish=p.fish;contract=p.contract;apples=p.apples;hunger=p.hunger
  }
  minutes=a.minutes
  extras=d.npc
  people=a.residents;seat=d.i
  other=d.online[1-d.i]?a.players[1-d.i]:null
  if(!inside&&other&&(!peer.hero.visible||peer.hero.position.distanceTo(other)>4))peer.hero.position.set(other.x,other.y,other.z)
  nowName=other?other.name:'Chờ bạn vào'
  const status=version+' · LAN '+(other?'2':'1')+'/2 · '+nowName+' · '+(!inside&&partner?.ready?'Đang chờ ngủ · H về nhà':a.event)
  const task=jobs[job?.id]
  const work=task?task.name+' '+job.count+'/'+task.target+(job.count>=task.target?' · V nhận lương':' · V xem ca'):'V  Việc làm'
  const label=inside?status+'\nQ Đánh giá':status+'\n'+work+' · N Quan hệ'
  if(badge.textContent!==label)badge.textContent=label
  if(cmd&&d.seq>=cmd.seq){
   const result=d.result||{ok:false,msg:'Không thể đồng bộ'}
   const feedback=coach.record(cmd.op,result)
   if(cmd.op==='chat'&&!result.ok)talking=null
   if(cmd.op==='returnHome'&&result.ok)goHome()
   if(cmd.op==='build'&&!result.ok&&plan)buildKey('Escape')
   if(result.ok)energy=Math.max(0,Math.min(100,energy+(result.energy||0)))
   if(cmd.op==='reel'&&result.ok&&cast)cast.caught=time
   if(['cast','reel'].includes(cmd.op)&&!result.ok&&cast)endCast(result.msg)
   else note(result.msg)
   if(feedback)note(feedback)
   cmd=null
  }
  if(cast&&!cast.caught&&!cmd){
   if(d.bite===null){endCast('Cá đã thoát');missedFish()}
   else cast.bite=time+d.bite/1000
  }
  seq=d.seq;resetting=false;connected=true;latest=performance.now()
 }
 async function sync(join=false){
  try{
   const r=await fetch('/sync',{method:'POST',headers:{'Content-Type':'application/json'},signal:AbortSignal.timeout(3500),
    body:JSON.stringify({ticket,session,join,chat:villagers.indexOf(talking),name:input.value,rx:rp.x,rz:rp.z,ra:guest.hero.rotation.y,x:pos.x,z:pos.z,y:pos.y,angle:hero.rotation.y,cmd,reset:resetting})})
   const d=await r.json()
   if(!r.ok){
    live=false;ready=false;connected=false;cmd=null;keys.clear();board.hidden=true;panel.style.display='grid';error.textContent=d.error;button.disabled=false
    return
   }
   if(join){
    session=d.session;try{sessionStorage.setItem(slot,session)}catch{}
    panel.style.display='none';input.blur();live=ready=true;keys.clear()
   }
   apply(d,join)
  }catch{
   connected=false;keys.clear()
   badge.textContent='Mất kết nối · Đang thử lại…'
   if(join){error.textContent='Không kết nối được máy chủ.';button.disabled=false}
  }
  if(live)setTimeout(()=>sync(),connected?85:900)
 }
 panel.onsubmit=e=>{e.preventDefault();button.disabled=true;sync(true)}
 if(!ticket)error.textContent='Hãy mở đúng liên kết trong cửa sổ chủ phòng.'
 function send(op,tree){
  if(connected&&!cmd)cmd={op,tree,rev:revision,seq:seq+1}
 }
 function key(e){
  if(!ready||!connected||!live)return true
  if(coachOpen){
   if(!e.repeat&&['KeyQ','Escape'].includes(e.code)){coachOpen=false;board.hidden=true}
   if(!e.repeat&&e.code==='KeyU'){coach.toggle();showCoach()}
   return true
  }
  if(e.code==='KeyQ'&&board.hidden&&!e.repeat){
   if(talking||plan||cast||cutting||cmd)note('Kết thúc thao tác rồi bấm Q')
   else showCoach()
   return true
  }
  if(helpOpen){
   if(!e.repeat&&['KeyI','Escape'].includes(e.code)){helpOpen=false;board.hidden=true}
   return true
  }
  if(e.code==='KeyI'&&board.hidden&&!talking&&!plan&&!cast&&!cutting){
   if(!e.repeat&&!cmd)help()
   return true
  }
  if(!board.hidden){
   if(e.repeat||cmd)return true
   if(socialOpen){
    if(['KeyN','Escape'].includes(e.code))board.hidden=true
    return true
   }
   const id=['Digit1','Digit2','Digit3'].indexOf(e.code)
   if(!job&&id>=0){send('takeJob');cmd.job=id}
   else if(job&&e.code==='Enter'&&job.count>=jobs[job.id].target)send('claimJob')
   else if(job&&e.code==='KeyX'&&job.count<jobs[job.id].target)send('dropJob')
   else if(!['Escape','KeyV'].includes(e.code))return true
   board.hidden=true
   return true
  }
  if(inside){
   const op={Escape:'exit',KeyH:'exit',KeyM:'color',KeyL:'layout',KeyE:'sleep',KeyK:'cook',KeyJ:'dine'}[e.code]
   if(op&&!e.repeat)send(op)
   return !['KeyW','KeyA','KeyS','KeyD','KeyG'].includes(e.code)
  }
  if(plan){
   if(!e.repeat&&!cmd){
    if(e.code==='Enter'){
     if(logs>=priceWood){send('build');Object.assign(cmd,plan)}
     else miss('build','Chặt đủ 6 gỗ rồi bấm H để xây nhà.')
    }else buildKey(e.code)
   }
   return true
  }
  if(e.code==='KeyU'&&!cutting&&!cast){
   const i=requestIndex()
   if(!cmd&&!e.repeat&&i>=0&&(!talking||talking===villagers[i])){send('help');cmd.npc=i}
   else if(!e.repeat)note('Chờ dân làng nhờ giúp khi bạn có táo')
   return true
  }
  if(talking){
   if(e.code==='KeyP'){
    if(!e.repeat&&!cmd){send('gift');cmd.npc=villagers.indexOf(talking)}
    return true
   }
   if(e.code==='KeyY'&&talking===villagers[0]){
    if(!e.repeat&&!cmd&&contract<2){send(contract?'deliver':'accept');talking=null}
    return true
   }
   return false
  }
  if(cutting)return false
  if(e.code==='KeyF'&&!cast&&!nearby()){
   if(!e.repeat)miss('chop','Đến gần một thân cây')
   return true
  }
  if(cast){
   if(e.code==='KeyC'){
    if(!e.repeat&&!cmd&&!cast.caught)send('reel')
    return true
   }
   return false
  }
  if(e.code==='KeyN'){
   if(!e.repeat&&!cmd)showFriends()
   return true
  }
  if(e.code==='KeyT'){
   if(!e.repeat&&!cmd){
    speak()
    if(talking){
     const i=villagers.indexOf(talking)
     first=bonds[i].chat<0
     send('chat');cmd.npc=i
    }else miss('chat','Lại gần dân làng để nói chuyện')
   }
   return true
  }
  if(e.code==='KeyV'){
   if(!e.repeat&&!cmd)showJobs()
   return true
  }
  if(e.code==='KeyC'){
   if(e.repeat||cmd)return true
   fishing()
   if(cast){cast.bite=Infinity;send('cast')}
   return true
  }
  if(e.code==='KeyH'){
   if(!home)return !!cmd
   if(!e.repeat)send('returnHome')
   return true
  }
  if(atDoor()&&['KeyE','KeyZ','KeyX'].includes(e.code)){
   if(!e.repeat){
    if(e.code==='KeyE')send('enter')
    else send(e.code==='KeyZ'?'deposit':'withdraw')
   }
   return true
  }
  if(e.code==='KeyR'){if(!e.repeat)resetting=true;return true}
  if(e.code==='KeyE'){if(!e.repeat)send('use');return true}
  const op={Digit1:'sell',Digit2:'buy',Digit3:'eat',Digit4:'sellFish',Digit5:'buyLog',Digit6:'buyFish'}[e.code]
  if(op){if(!e.repeat)send(op);return true}
  return false
 }
 function indoor(dt){
  const h=peer.hero
  h.visible=h.userData.shade.visible=!!partner&&connected
  if(h.visible){
   const k=1-Math.exp(-18*dt)
   h.position.x+=(partner.x-h.position.x)*k
   h.position.z+=(partner.z-h.position.z)*k
   h.position.y=.1;h.rotation.y=partner.angle
   h.userData.shade.position.set(h.position.x,.13,h.position.z)
  }
  if(nearTable(rp.x,rp.z))return servings?'J  Ăn cá · Còn '+servings+' phần':'K  Nấu 2 phần · Cần 1 cá + 1 gỗ · Túi '+fish+' cá, '+logs+' gỗ'
  if(waiting)return 'Đang chờ bạn ngủ · E hủy'
  if(partner?.ready)return 'Bạn đang chờ · E cạnh giường để ngủ'
  return besideBed()?'E  Ngủ tới 07:00 ngày mai':'WASD · Giường '+(layout?'phải':'trái')+' · Bàn '+(layout?'trái':'phải')+(servings?' còn '+servings+' phần':' để nấu cá')
 }
 function draw(dt,set){
  if(socialOpen&&!board.hidden&&time-lastMap>.35){
   lastMap=time
   villagers.forEach((v,i)=>{
    const p=v.hero.position
    set('friend'+i,angleTo(p.x,p.z)+' '+Math.ceil(pos.distanceTo(p))+' m')
    set('life'+i,lifeInfo(i))
   })
  }
  const active=connected&&performance.now()-latest<3000
  peer.hero.visible=peer.hero.userData.shade.visible=active&&!!other&&!partner
  tag.hidden=true
  if(peer.hero.visible){
   const v=peer.hero.position,walking=Math.hypot(other.x-v.x,other.z-v.z)>.04
   v.lerp(other,1-Math.exp(-16*dt));peer.hero.rotation.y=other.angle
   for(const {leg,arm,k} of peer.limbs){leg.rotation.x=walking?k*Math.sin(time*10)*.6:0;arm.rotation.x=-leg.rotation.x}
   vector.copy(v);vector.y+=2.22;vector.project(cam)
   if(Math.abs(vector.x)<.95&&Math.abs(vector.y)<.95&&Math.abs(vector.z)<1){
    tag.hidden=false;tag.textContent=nowName
    tag.style.left=(50+50*vector.x)+'%';tag.style.top=(50-50*vector.y)+'%'
   }
  }
  if(!ready)$('social').hidden=true
  set('save',active?'LAN · Máy chủ lưu':'LAN · Chưa kết nối')
  if(plan){$('prompt').hidden=true;return}
  if(talking){$('social').hidden=true;set('dialog',conversation());return}
  const asked=requestIndex()
  if(ready&&asked>=0&&!cast&&!cutting&&board.hidden){
   $('social').hidden=false;set('social',offer(asked))
  }
  if(ready&&!cast&&!cutting&&!opened&&board.hidden&&time>notice){
   const v=nearestPerson(),i=villagers.indexOf(v)
   if(v&&bonds[i].points>=3&&v!==lastFriend){
    lastFriend=v
    note(v.name+' · '+[hunger>60?'Đói rồi à? Táo của bạn chỉ 1 xu thôi!':'Ghé sạp mình nhé!',stage===3?'Mang lúa qua đây, mình trả thêm 1 xu!':'Hẹn bạn ở cối xay!',job?.id===0?'Mình để dành tiền công thêm cho bạn rồi!':'Vào ca gặt cùng mình nhé!'][i])
   }
   if(!v)lastFriend=null
  }
  if(!$('porch').hidden)set('porch','NHÀ CHUNG · Kho '+stored+' gỗ · Túi '+logs+' gỗ\nE  Vào nhà　 Z  Cất 1 gỗ　　 X  Lấy 1 gỗ')
  if($('pack').hidden===false)set('pack','TÚI  '+logs+' gỗ · '+apples+' táo · '+fish+' cá · Lúa '+count+'/3\nSẠP  '+stock.logs+' gỗ · '+stock.apples+' táo · '+stock.fish+' cá\n1 Bán hết gỗ 2 xu/cây · 4 Bán hết cá 4 xu/con\n2 Mua táo '+(bonds[0]?.points>=3?1:2)+' xu · 3 Ăn táo\n5 Mua gỗ 3 xu · 6 Mua cá 5 xu')
 }
 let lastFriend=null
 function resident(v,i,dt){
  const p=extras[i]
  if(!p){v.state='Chờ vào làng';return}
  v.hero.position.lerp({x:p[0],y:.03,z:p[1]},1-Math.exp(-16*dt))
  v.hero.rotation.y=p[2];v.state=p[3]||'Nghỉ'
  for(const {leg,arm,k} of v.limbs){
   leg.rotation.x=p[5]?k*Math.sin(time*8)*.55:0
   arm.rotation.x=v.state==='Ăn cơm'?1.25:v.state==='Xin một quả táo'?1.1+.2*Math.sin(time*6):['Bán hàng','Xay lúa','Chăm lúa'].includes(v.state)?.8+.4*Math.sin(time*5+k):-leg.rotation.x
  }
 }
 function action(){
  return stage<3?'Gặt lúa':stage===3?'Bán lúa · bạn +'+(bonds[1]?.points>=3?4:3)+' xu':'Mua phần cuối · 3 xu'
 }
 const marketHint=()=>stock.apples?'Sạp xanh · 2 Táo　5 Gỗ　6 Cá':'Hết táo · Nhập lại lúc 7h'
 return {indoor,key,draw,resident,send,action,marketHint,missedFish}
}
