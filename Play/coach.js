'use strict'
// Rolling Beta(1,1) model for each action. No player identity or raw keys.
function createPlayCoach(){
 const labels={
  use:'E · Gặt, bán, ăn',chop:'F · Chặt cây',reel:'C · Kéo cá',chat:'T · Trò chuyện',
  gift:'P · Tặng quà',accept:'Y · Nhận việc',deliver:'Y · Giao gỗ',build:'Enter · Xây nhà',
  buy:'2 · Mua táo',sell:'1 · Bán gỗ',sellFish:'4 · Bán cá',buyLog:'5 · Mua gỗ',buyFish:'6 · Mua cá',eat:'3 · Ăn táo',
  cook:'K · Nấu cá',dine:'J · Ăn cá',sleep:'E · Ngủ',deposit:'Z · Cất gỗ',withdraw:'X · Lấy gỗ',
  claimJob:'Enter · Lĩnh lương'
 }
 const attempts=[]
 let enabled=true
 function advice(op,msg){
  if(op==='reel')return msg.includes('sớm')?'Chờ dòng “Kéo ngay!” rồi mới bấm C.':'Bấm C trong 2 giây sau khi thấy “Kéo ngay!”.'
  if(op==='use'&&msg.includes('dấu vàng'))return 'Theo mũi tên đến dấu vàng. Chờ hiện phím E rồi bấm.'
  if(op==='chat')return 'Bấm N tìm hướng tới dân làng. Đến gần rồi bấm T.'
  if(op==='chop')return 'Đứng sát một cây còn tán, chờ hiện F rồi chặt.'
  if(op==='gift'&&msg.includes('thêm'))return 'Mỗi người nhận một quà mỗi ngày. Đủ 5 tim thì không cần tặng nữa.'
  if(op==='eat')return 'Bấm B kiểm tra táo. Chỉ ăn khi đang đói.'
  if(msg.includes('Kiểm tra lại túi'))return op==='buy'?'Kiểm tra số xu và giá táo tại sạp.':'Bấm B kiểm tra số gỗ trước khi bán.'
  return msg
 }
 function review(){
  const stats=new Map()
  let ok=0
  for(const a of attempts){
   const row=stats.get(a.op)||{op:a.op,label:labels[a.op],n:0,miss:0}
   row.n++
   if(a.ok){ok++;row.recovered=row.miss>0}
   else{row.miss++;row.tip=a.tip;row.recovered=false}
   row.risk=(row.miss+1)/(row.n+2)
   stats.set(a.op,row)
  }
  const rows=[...stats.values()].sort((a,b)=>b.risk-a.risk||b.miss-a.miss)
  const focus=rows.find(r=>!r.recovered&&r.miss>=2)||rows.find(r=>!r.recovered&&r.miss)
  const latest=attempts.at(-1)
  return {ok,total:attempts.length,rows,focus,latest,enabled}
 }
 function record(op,result){
  if(!Object.hasOwn(labels,op)||!result||typeof result.ok!=='boolean')return
  const msg=result.msg||''
  if(/đồng bộ|vừa thay đổi|đã đi xa|hủy chờ|Chờ bạn cùng ngủ/i.test(msg))return
  const entry={op,ok:result.ok,tip:result.ok?'':advice(op,msg)}
  attempts.push(entry)
  if(attempts.length>30)attempts.shift()
  const prev=attempts.slice(0,-1).findLast(a=>a.op===op)
  if(!enabled||!prev||prev.ok)return
  return entry.ok?'Đã sửa được · '+labels[op]:'Gợi ý · '+entry.tip
 }
 function html(){
  const {ok,total,rows,focus,latest}=review()
  const rate=total?Math.round(100*ok/total):0
  const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
  const title=total?ok+'/'+total+' thành công · '+rate+'%':'Chưa có thao tác để đánh giá'
  let next='Thử đến dấu vàng để gặt bằng E hoặc lại gần một cây và bấm F.'
  if(total)next=focus?focus.label+' · '+escape(focus.tip):ok===total?'Các thao tác đã ghi đều thành công. Thử một ca mới bằng V.':'Bạn đã thực hiện đúng lại những thao tác từng bị lỗi.'
  const wins=list=>list.filter(a=>a.ok).length
  const trend=total<10?'':'<p>5 lượt trước · '+wins(attempts.slice(-10,-5))+'/5　→　5 lượt mới · '+wins(attempts.slice(-5))+'/5</p>'
  const table=rows.map(r=>'<div class="skill"><span>'+r.label+'</span><meter min="0" max="'+r.n+'" value="'+(r.n-r.miss)+'"></meter><b>'+(r.n-r.miss)+'/'+r.n+'</b></div>').join('')
  return '<small>HUẤN LUYỆN VIÊN　/　PHIÊN NÀY</small><h2>'+title+'</h2>'+trend+'<p class="practice">'+next+'</p>'+table+
   (latest?'<p>Gần nhất · '+labels[latest.op]+(latest.ok?' ✓':' · '+escape(latest.tip))+'</p>':'')+
   '<p>Tối đa 30 tương tác. Không tính di chuyển, mở bảng hay lỗi đồng bộ. Tải lại trang để bắt đầu phiên mới.</p>'+
   '<button data-code="KeyU">U　'+(enabled?'Tắt':'Bật')+' gợi ý khi chơi</button><button data-code="Escape">Q / Esc　Đóng</button>'
 }
 return {review,record,html,toggle(){enabled=!enabled}}
}
if(typeof module!=='undefined')module.exports=createPlayCoach
