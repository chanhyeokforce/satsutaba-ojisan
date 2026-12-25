const $=s=>document.querySelector(s), canvas=$('canvas'), c=canvas.getContext('2d')
c.scale(2,2)
const img=n=>{let i=new Image();i.src='assets/'+n;return i}
const bgImg=img('bg.jpg'), manImg=img('man.png'), ladyImg=img('lady.png'), bills=zones.map(z=>img(z.file))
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
const saveKey='ojisan300j'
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
 box(0,0,450,800,'#160a26')
 let z=1+(state==='fly'?pos%1:0)*.055+Math.min(pos,total)/total*.07
 let W=665*z,H=W*16/9
 c.drawImage(bgImg,225-W/2,287-.552*H,W,H)
}
function lady(){
 if(pos<total-60)return
 const {k,y}=approach(pos)
 let h=148*k, w=h*447/1150
 c.drawImage(ladyImg,225-w/2,y-h*.6,w,h)
 label('♥',225,y-h*.6-14*k,24+2*Math.sin(performance.now()/220),pink,4)
}
function bill(x,y,k,stack,z){
 const billImg=bills[z]
 if(!billImg.naturalWidth)return
 let w=350*k,h=w*billImg.naturalHeight/billImg.naturalWidth
 if(!stack){c.drawImage(billImg,x-w/2,y-h/2,w,h);return}
 // ガラス質感：写真の札束の壁を半透明化し、奥に並ぶ面が透けて重なるようにする（手前ほど濃く、奥ほど透明に）
 c.save();c.globalAlpha=.32+.34*k
 c.drawImage(billImg,x-w/2,y-h/2,w,h)
 c.restore()
 // ツヤ：斜めに走る光の帯＋反射グラデーションを面の範囲に重ねる
 c.save();c.beginPath();c.rect(x-w/2,y-h/2,w,h);c.clip()
 let sg=c.createLinearGradient(x-w/2,y-h/2,x+w/2,y+h/2)
 sg.addColorStop(0,'rgba(255,255,255,0)');sg.addColorStop(.34,'rgba(255,255,255,.10)')
 sg.addColorStop(.47,'rgba(255,255,255,.30)');sg.addColorStop(.59,'rgba(255,255,255,.10)')
 sg.addColorStop(.74,'rgba(255,255,255,.16)');sg.addColorStop(1,'rgba(255,255,255,0)')
 c.fillStyle=sg;c.fillRect(x-w/2,y-h/2,w,h)
 let vg=c.createLinearGradient(0,y-h/2,0,y+h/2)
 vg.addColorStop(0,'rgba(255,255,255,.16)');vg.addColorStop(.3,'rgba(255,255,255,0)');vg.addColorStop(1,'rgba(0,10,30,.18)')
 c.fillStyle=vg;c.fillRect(x-w/2,y-h/2,w,h)
 c.restore()
 // ガラスの縁の光
 c.strokeStyle='rgba(160,225,255,.30)';c.lineWidth=7;c.strokeRect(x-w/2,y-h/2,w,h)
 c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=3;c.strokeRect(x-w/2,y-h/2,w,h)
}
function man(y,k){
 let w=118*k,h=w*1807/579
 c.drawImage(manImg,225-w/2,y-h/2,w,h)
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
