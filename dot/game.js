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
let state='ready',pull=0,pos=0,count=0,flash=0,particles=[],pointer,start,ac,on=true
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
 if(pos<total-200)return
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
function bill(x,y,k,glass,z){
 const {color,value,name}=zones[z]
 const dark=['#235987','#703480','#237158','#991a39'][z]
 c.save();c.translate(x,y);c.scale(k,k)
 if(!glass)c.scale(.42,.42)
 c.globalAlpha=glass?.24+.38*k:1
 box(-165,-110,330,220,z===3?grad(-110,220,'#ffa209','#fff8bd','#ffb916'):color,6)
 c.globalAlpha=glass?Math.min(1,.35+.6*k):1
 c.strokeStyle=dark;c.lineWidth=5;c.strokeRect(-154,-99,308,198)
 // 透かし窓と架空の肖像
 oval(-86,0,41,51,'#ffffff78')
 oval(80,0,47,61,dark);oval(80,0,41,55,color)
 oval(80,-11,24,30,dark);oval(80,-6,19,24,color)
 box(60,-29,31,10,dark)
 for(const side of [-1,1])box(78+side*9,-10,5,6,dark)
 box(72,4,17,4,dark)
 oval(80,36,29,16,dark)
 if(glass){
  for(const side of [-1,1]){
   for(const row of [-1,1])label(String(value),side*99,row*80,z===3?21:25,dark)
   label('◆',0,side*80,21,dark)
  }
  label(name,-6,0,23,dark)
  const shine=c.createLinearGradient(-160,-90,160,90)
  ;[0,.08,.42,.06,.18,0].forEach((a,i)=>shine.addColorStop(i/5,'rgba(255,255,255,'+a+')'))
  c.fillStyle=shine;c.fillRect(-164,-109,328,218)
  c.strokeStyle='#dcf5ff';c.lineWidth=3
  c.beginPath();c.roundRect(-165,-110,330,220,6);c.stroke()
  line(-160,-110,160,-110,'white',5)
 }else{
  for(const side of [-1,1])for(const row of [-1,1])box(side*100-31,row*79-7,62,14,dark)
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
 label('🏆 BEST  '+data.best+'枚  '+yen(data.money),198,38,17,gold,4)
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
 label(count+'枚 ／ 全'+total.toLocaleString('ja-JP')+'枚',225,87,29+flash*2,'white',8)
 label(yen(amount),225,148,46,gold,9)
 if(zone)label('1枚 '+yen(zone.value),225,202,23,zone.color,6)
 }
}
function finish(){
 state='done'
 const stats=publish(run,count,amount)
 $('#miss').textContent='ミス '+stats.missed+'枚'
 const best=count>data.best||amount>data.money, result=stats.arrived?'キャバ嬢に到着！':'あと'+(total-run.passed)+'枚！'
 const rank=rankFor(amount)
 data.money=Math.max(amount,data.money)
 data.best=Math.max(count,data.best)
 let records=[null,null,...data.last,count].slice(-3)
 data.last=records.slice(1)
 try{localStorage.setItem(saveKey,JSON.stringify(data))}catch{}
 $('h1').textContent=result;$('strong').textContent=count
 $('#money').textContent=yen(amount)
 $('#rank').textContent=rank
 $('p').textContent=(best?'自己ベスト更新！':'自己ベスト')+' '+data.best+'枚 ／ '+yen(data.money)
 $('#bars').innerHTML=records.map((v,i)=>'<div class="row">'+['2回前','1回前','今回'][i]+'<i><b style="width:'+(v||0)/total*100+'%"></b></i>'+(v??'—')+'枚</div>').join('')
 let msg=document.title+'　1発で'+count+'枚／全10,000枚　'+yen(amount)+'　ミス'+stats.missed+'枚　「'+rank+'」　'+result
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
 run=createCourse(pull)
 state='fly';beep(140)
}
canvas.onlostpointercapture=e=>{if(pointer===e.pointerId){pointer=null;pull=0}}
function step(dt){
 if(state==='stop'){time+=dt;return}
 if(state!=='fly')return
 time+=dt
 pos=advance(run,time,(zone,index,x)=>{
  amount+=zones[zone].value
  count++;flash=1
  run.effect={zone,index,x}
 })
 emitBreak(run,time,particles)
 flash=Math.max(0,flash-dt*9)
 particles=particles.filter(p=>{
 p.x+=dt*p.v;p.y+=dt*p.w;p.w+=dt*1400;p.life-=dt*1.8;return p.life>0
 })
 if(pos>=total+1||run.energy<=0&&run.passed<total){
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
