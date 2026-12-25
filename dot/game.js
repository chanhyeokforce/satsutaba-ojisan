const $=s=>document.querySelector(s), canvas=$('canvas'), c=canvas.getContext('2d')
c.scale(2,2)
const gold='#ffe177', pink='#ff459a', ink='#240e31'
function box(x,y,w,h,color,r=0){
 c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
}
function oval(x,y,w,h,color){
 c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,7);c.fill()
}
function line(x,y,X,Y,color,w){
 c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=color;c.lineWidth=w;c.stroke()
}
function label(t,x,y,size,color='white',stroke=0){
 c.font='1000 '+size+'px "Arial Black",sans-serif';c.textAlign='center';c.textBaseline='middle'
 c.lineJoin='round';c.strokeStyle=ink;c.lineWidth=stroke
 if(stroke)c.strokeText(t,x,y)
 c.fillStyle=color;c.fillText(t,x,y)
}
function grad(y,h,...colors){
 let g=c.createLinearGradient(0,y,0,y+h)
 colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g
}
let state='ready',pull=0,pos=0,targetDistance=0,count=0,flash=0,particles=[],pointer,start,ac,on=true
let amount=0,run=null,time=0
const saveKey='ojisan300'
let data={best:0,money:0,last:[]}
try{data=JSON.parse(localStorage.getItem(saveKey))||data}catch{}
function beep(f,volume=.035,delay=0,length=.075){
 if(!on||!ac)return
 const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+delay
 o.frequency.setValueAtTime(f,t)
 o.frequency.exponentialRampToValueAtTime(f*1.35,t+length)
 g.gain.setValueAtTime(volume,t)
 g.gain.exponentialRampToValueAtTime(.001,t+length)
 o.connect(g).connect(ac.destination);o.start(t);o.stop(t+length)
}
$('#sound').onclick=e=>{on=!on;e.currentTarget.textContent=on?'🔊':'🔇'}
function corridor(){
 box(0,0,450,800,grad(0,800,'#100a28','#6e195d','#230f44','#09091f'))
 for(let s of [-1,1]){
  for(let a of [.24,.51,.93,1.12]){
   let x=225+s*520*a
   line(225,287,x,807,'#bd296f',13*a)
   line(225,287,x,807,gold,4*a)
  }
  for(let j=11;j>=0;j--){
   let k=1/(1.02+j-pos%1),x=225+s*215*k,w=34*k
   box(x-w/2,287-230*k,w,450*k,'#321338')
   box(x-w*.35,287-230*k,w*.7,440*k,grad(287-200*k,400*k,'#56124b','#b52472','#430e40'))
   line(x,287-170*k,x,287+160*k,pink,9*k)
   line(x,287-170*k,x,287+160*k,'#fff1bc',3*k)
   for(let y of [-185,170,198])box(x-w*.65,287+y*k,w*1.3,9*k,gold)
   line(225,287+220*k,x,287+220*k,'#f878ad44',2*k)
  }
  for(let y of [60,100,486,514]){
   c.shadowColor=pink;c.shadowBlur=18
   line(225,287,225+s*250,y,pink,7)
   line(225,287,225+s*250,y,'#fff5bc',2);c.shadowBlur=0
  }
 }
}
function lady(){
 if(pos<total-60)return
 const {k,y}=approach(pos)
 c.save();c.translate(225,y);c.scale(k,k)
 oval(0,0,25,38,'#512432');oval(0,-9,17,19,'#ffcfad')
 for(let s of [-1,1]){
  oval(s*7,-9,2,3,ink);oval(s*17,-2,3,4,gold)
  line(s*10,14,s*29,-1,'#ffd0af',6)
 }
 oval(-8,-25,17,8,'#813a39');oval(0,0,4,2,pink)
 box(-14,10,28,52,pink,10);label('♥',0,20,17,gold)
 label('♥',0,-49,24+2*Math.sin(performance.now()/220),pink,4);c.restore()
}
function bill(x,y,k,stack,z){
 const {color,name}=zones[z]
 const dark=['#235987','#703480','#237158','#991a39'][z]
 c.save();c.translate(x,y);c.scale(k,k)
 if(stack){
  // ガラス質感：面を半透明にし、奥に並ぶ面が透けて重なるようにする（手前ほど濃く、奥ほど透明に）
  const a=.27+.31*k, da=Math.min(1,a+.38)
  c.globalAlpha=Math.min(1,a+.5)
  box(-164,-204,328,408,ink,10)
  c.globalAlpha=a
  box(-156,-196,312,392,z===3?grad(-196,392,'#ffa209','#fff8bd','#ffb916'):color,6)
  box(-146,-186,292,372,dark,4)
  box(-138,-178,276,356,z===3?grad(-178,356,'#ffb916','#fff8bd','#ffa209'):color,3)
  // ガラスのツヤ：斜めに走る光の帯＋上から下への反射グラデーション
  c.save();c.beginPath();c.roundRect(-138,-178,276,356,3);c.clip()
  let sg=c.createLinearGradient(-160,-190,170,190)
  sg.addColorStop(0,'rgba(255,255,255,0)');sg.addColorStop(.32,'rgba(255,255,255,.13)')
  sg.addColorStop(.46,'rgba(255,255,255,.34)');sg.addColorStop(.58,'rgba(255,255,255,.13)')
  sg.addColorStop(.72,'rgba(255,255,255,.20)');sg.addColorStop(1,'rgba(255,255,255,0)')
  c.globalAlpha=1;c.fillStyle=sg;c.fillRect(-160,-200,330,400)
  let vg=c.createLinearGradient(0,-178,0,178)
  vg.addColorStop(0,'rgba(255,255,255,.20)');vg.addColorStop(.25,'rgba(255,255,255,0)');vg.addColorStop(1,'rgba(0,20,40,.14)')
  c.fillStyle=vg;c.fillRect(-138,-178,276,356)
  c.restore()
  // 中央の肖像オーバルと左右の¥オーバル（絵柄は透けても判別できる濃さを保つ）
  c.globalAlpha=da
  oval(0,-52,52,66,dark);oval(0,-52,44,58,color)
  label(z===3?'★':'¥',0,-51,44,dark)
  for(let s of [-1,1]){
   oval(s*102,-52,24,30,dark)
   label('¥',s*102,-51,26,color)
   oval(s*102,86,24,30,dark)
   label('¥',s*102,87,26,color)
  }
  // 束の帯（額面表示）
  box(-138,8,276,52,'#f7f2e4',3)
  box(-138,8,276,7,dark);box(-138,53,276,7,dark)
  label(name,0,35,34,ink)
  // ガラスの縁の光（輪郭のリムライト＋上端と左端のハイライト）。重なった面の輪郭が1枚ずつ読めるように
  c.globalAlpha=.6
  c.strokeStyle='rgba(220,245,255,.85)';c.lineWidth=3
  c.beginPath();c.roundRect(-156,-196,312,392,6);c.stroke()
  line(-156,-196,156,-196,'rgba(255,255,255,.85)',5)
  line(-156,-196,-156,196,'rgba(255,255,255,.5)',4)
  // 立っている束の底面（厚み）
  c.globalAlpha=da
  box(-156,164,312,32,dark,4)
  for(let i=171;i<192;i+=6)box(-152,i,304,2,color)
  if(z===3)for(let s of [-1,1]){label('✦',s*148,-188,34,'white',3);label('✦',s*148,148,30,'white',3)}
 }else{
  // 破片パーティクル用の小さな紙幣フェイス
  box(-62,-40,124,80,ink,5)
  box(-57,-35,114,70,color,3);box(-52,-30,104,60,dark,2)
  box(-47,-25,94,50,color,2)
  oval(0,0,17,21,dark);label(z===3?'★':'¥',0,1,19,color)
  for(let s of [-1,1])oval(s*36,0,9,12,dark)
 }
 c.restore()
}
function man(y,k){
 // 後ろ姿専用：顔は描かず、後頭部（髪）・耳・スーツの背中を見せる。頭は常に画面の奥（上）を向く
 c.save();c.translate(225,y);c.scale(k,k);c.lineCap='round'
 const fly=state==='fly'
 for(let s of [-1,1]){
  // 脚はカメラ側（下）へ流れる
  line(s*13,28,s*(fly?23:19),58,ink,19);oval(s*(fly?23:19),59,12,8,'#100d1c')
  // 腕：飛行中は頭の先（奥）へ真っ直ぐ伸ばす／待機中は下へ
  line(s*30,2,s*(fly?43:50),fly?-50:34,'#14142b',21)
  oval(s*(fly?44:51),fly?-57:40,10,11,'#ffad77')
 }
 // スーツの背中（中央の縫い目つき）
 oval(0,16,45,37,ink);oval(0,14,41,34,'#2e3857')
 line(0,-8,0,46,'#1b2138',3)
 // 首とワイシャツの襟（後ろから）
 box(-9,-12,18,12,'#ffad77',3)
 box(-16,-14,32,11,'white',3);box(-5,-14,10,14,'#dfe6f2',2)
 // 耳（横に張り出す）
 for(let s of [-1,1])oval(s*39,-32,9,13,'#ffad77')
 // 後頭部：髪で覆い、顔の要素は一切描かない
 oval(0,-36,43,38,ink);oval(0,-38,39,34,grad(-74,62,'#7a6752','#3a2b20'))
 oval(0,-56,21,11,'#8d7962')
 oval(0,-24,30,12,'#54432f')
 c.restore()
}
function sling(){
 let y=590+pull*130
 for(let s of [-1,1]){
 let x=225+s*127
 for(let [w,col] of [[40,ink],[32,'#aa531b'],[22,'#fba832'],[8,gold]]){
 line(x,564,x,625,col,w);line(x,625,225,745,col,w);line(225,745,225,810,col,w)
 }
 box(x-24,551,48,47,ink,10);box(x-19,555,38,36,'#e2305d',8)
 for(let i=0;i<3;i++)box(x-19,560+i*10,38,4,gold)
 line(x,576,225,y+20,ink,18);line(x,576,225,y+20,'#ec385f',9)
 }
 man(y,1)
 box(178,y+10,94,25,'#772c2b',9);box(182,y+13,86,4,'#ff9262')
 if(pointer==null){
 let d=5*Math.sin(performance.now()/180)
 for(let i of [-1,1])line(225+i*15,664+d,225,678+d,gold,7)
 box(41,697,368,64,ink,32);box(44,700,362,58,gold,29);box(47,703,356,52,grad(703,52,'#ff5389','#cb115c'),26)
 label('下に引いて、離して発射！',225,730,25,'white',3)
 }else{
 box(63,458,324,36,ink,16);box(67,462,316*pull,28,gold,12)
 label('POWER  '+Math.round(pull*100)+'%',225,478,21,'white',4)
 }
}
function draw(){
 c.lineCap='round';corridor();lady()
 drawCourse(run,pos,time)
 if(state==='ready'){
 box(0,0,450,215,grad(0,215,'#140721','#320d38','#33072800'))
 label('🏆 BEST  '+data.best+'束  '+yen(data.money),198,38,19,gold,4)
 c.save();c.translate(225,131);c.rotate(-.055);c.transform(1,0,-.13,1,0,0)
 for(let [t,y,size,col] of [['札束ブチ抜き！',-34,43,gold],['爆走おじさん',24,62,'white']]){
 label(t,0,y+6,size,'#ac124c',17);label(t,0,y,size,col,11)
 }
 c.restore();sling()
 }else{
 man(550+Math.max(0,1-pos)*(40+pull*130),.82)
 for(let p of particles){
 c.save();c.translate(p.x,p.y);c.rotate(p.v*p.life*.012)
 if(p.shard){
  // ガラスの破片：半透明の水色ポリゴン＋白い縁でキラッと光らせる
  c.globalAlpha=Math.max(0,p.life)
  c.beginPath();c.moveTo(0,-p.s);c.lineTo(p.s*.8,p.s*.6);c.lineTo(-p.s*.7,p.s*.5);c.closePath()
  c.fillStyle='rgba(185,238,255,.5)';c.fill()
  c.strokeStyle='rgba(255,255,255,.9)';c.lineWidth=2;c.stroke()
 }else bill(0,0,.16*p.life,false,p.zone)
 c.restore()
 }
 drawRooms(run,time)
 const zone=zones[run.faces[run.passed]?.zone]
 label(count+'束 ／ 全'+total+'束',225,87,34+flash*3,'white',8)
 label(yen(amount),225,148,52,gold,9)
 if(zone)label('1束 '+yen(zone.value),225,202,23,zone.color,6)
 }
}
function finish(){
 state='done'
 const stats=publish(run,count,amount)
 $('#miss').textContent='ミス '+stats.missed+'束'
 const best=count>data.best||amount>data.money, result=stats.arrived?'キャバ嬢に到着！':'あと'+(total-run.passed)+'束！'
 const rank=rankFor(amount)
 data.money=Math.max(amount,data.money)
 data.best=Math.max(count,data.best)
 let records=[null,null,...data.last,count].slice(-3)
 data.last=records.slice(1)
 try{localStorage.setItem(saveKey,JSON.stringify(data))}catch{}
 $('h1').textContent=result;$('strong').textContent=count
 $('#money').textContent=yen(amount)
 $('#rank').textContent=rank
 $('p').textContent=(best?'自己ベスト更新！':'自己ベスト')+' '+data.best+'束 ／ '+yen(data.money)
 $('#bars').innerHTML=records.map((v,i)=>'<div class="row">'+['2回前','1回前','今回'][i]+'<i><b style="width:'+(v||0)/total*100+'%"></b></i>'+(v??'—')+'束</div>').join('')
 let msg=document.title+'　1発で'+count+'束／全300束　'+yen(amount)+'　ミス'+stats.missed+'束　「'+rank+'」　'+result
 $('a').href='https://twitter.com/intent/tweet?text='+encodeURIComponent(msg)
 $('textarea').hidden=true;$('#copy').textContent='結果をコピー'
 $('#copy').onclick=async()=>{
 try{await navigator.clipboard.writeText(msg);$('#copy').textContent='コピー完了'}
 catch{let t=$('textarea');t.hidden=false;t.value=msg;t.select();if(document.execCommand('copy'))$('#copy').textContent='コピー完了'}
 }
 $('section').hidden=false
}
$('#retry').onclick=()=>{
 $('section').hidden=true;state='ready';run=null;time=amount=pos=count=pull=flash=0;particles=[]
}
canvas.onpointerdown=e=>{
 if(state!=='ready'||pointer!=null)return
 canvas.setPointerCapture(pointer=e.pointerId);start=e.clientY
 if(window.AudioContext){ac??=new AudioContext();ac.resume()}
}
canvas.onpointermove=e=>{
 if(pointer===e.pointerId)pull=Math.min(1,Math.max(0,(e.clientY-start)*800/canvas.clientHeight/130))
}
canvas.onpointerup=e=>{
 if(pointer!==e.pointerId)return
 canvas.onpointermove(e);pointer=null
 if(pull<.03){pull=0;return}
 run=createCourse()
 targetDistance=Math.round(total*pull);state='fly';beep(140)
}
canvas.onlostpointercapture=e=>{if(pointer===e.pointerId){pointer=null;pull=0}}
function step(dt){
 if(state==='stop'){time+=dt;return}
 if(state!=='fly')return
 time+=dt
 pos=Math.min(targetDistance,time*speed)
 if(pos===total)pos+=Math.min(1,(time-total/speed)*3)
 advance(run,pos,(zone,index,x)=>{
 amount+=zones[zone].value
 breakSound(zone,index)
 count++;flash=1
 for(let j=0;j<6;j++)particles.push({zone,x:225+x*.5,y:490,v:(Math.random()-.5)*1300,w:-Math.random()*720,life:1})
 for(let j=0;j<7;j++)particles.push({shard:1,x:225+x*.5+(Math.random()-.5)*170,y:430+Math.random()*120,v:(Math.random()-.5)*1700,w:-Math.random()*900-100,life:1,s:7+Math.random()*13})
 })
 flash=Math.max(0,flash-dt*9)
 particles=particles.filter(p=>{
 p.x+=dt*p.v;p.y+=dt*p.w;p.w+=dt*1400;p.life-=dt*1.8;return p.life>0
 })
 if(pos>=total+1||pos===targetDistance&&pos<total){
 state='stop';setTimeout(finish,550)
 }
}
let last=0
function frame(t){
 step(Math.min(.05,(t-last)/1000));last=t
 if(state!=='done')draw()
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
