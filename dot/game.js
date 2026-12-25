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
let state='ready',pull=0,pos=0,targetCount=0,count=0,flash=0,particles=[],pointer,start,ac,on=true
let amount=0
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
  box(-107,-42,214,103,ink,9)
  box(-103,32,206,25,color,4)
  for(let i=37;i<56;i+=5)box(-101,i,202,2,dark)
 }
 box(-103,-38,206,76,color,4);box(-98,-33,196,66,dark,3)
 box(-94,-29,188,58,z===3?grad(-29,58,'#ffa209','#fff8bd','#ffb916'):color,3)
 for(let s of [-1,1]){
  oval(s*71,0,18,22,dark)
  if(stack)label(z===3?'★':'¥',s*71,1,26,color)
 }
 if(stack){
  box(-44,-38,88,95,dark)
  label(name,0,0,25,color)
  if(z===3)for(let s of [-1,1])label('✦',s*95,-34,32,'white',3)
 }
 c.restore()
}
function man(y,k){
 c.save();c.translate(225,y);c.scale(k,k);c.lineCap='round'
 for(let s of [-1,1]){
 line(s*13,30,s*19,60,ink,19);oval(s*19,61,12,8,'#100d1c')
 line(s*29,6,s*53,state==='fly'?-36:26,'#14142b',21)
 oval(s*54,state==='fly'?-42:31,10,11,'#ffad77')
 }
 oval(0,18,43,36,ink);oval(0,16,39,33,'#384365')
 line(0,4,0,44,'#1f2443',2)
 box(-23,-9,46,13,'white',4)
 for(let s of [-1,1])oval(s*38,-24,10,13,'#ffad77')
 oval(0,-31,44,38,ink);oval(0,-34,40,32,grad(-66,60,'#ffdfac','#ff925e'))
 oval(-12,-53,11,5,'#fff1c7')
 oval(0,-19,40,21,'#20192c');oval(0,-33,29,16,'#ffaf78')
 line(-6,-66,3,-75,ink,4);line(3,-75,11,-73,ink,4)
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
 for(let j=Math.min(count+12,total-1);j>=count;j--){
 let k=1/(1+(j-pos)*.58)
 bill(225,287+137*k,k,true,zoneAt(j))
 }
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
 c.save();c.translate(p.x,p.y);c.rotate(p.v*p.life*.012);bill(0,0,.16*p.life,false,p.zone);c.restore()
 }
 const zone=zones[zoneAt(Math.min(count,total-1))]
 label(count+'束 ／ 全'+total+'束',225,87,34+flash*3,'white',8)
 label(yen(amount),225,148,52,gold,9)
 label('1束 '+yen(zone.value),225,202,23,zone.color,6)
 }
}
function finish(){
 state='done'
 const best=count>data.best, result=count===total?'キャバ嬢に到着！':'あと'+(total-count)+'束！'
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
 let msg=document.title+'　1発で'+count+'束／全300束　'+yen(amount)+'　「'+rank+'」　'+result
 $('a').href='https://twitter.com/intent/tweet?text='+encodeURIComponent(msg)
 $('textarea').hidden=true;$('#copy').textContent='結果をコピー'
 $('#copy').onclick=async()=>{
 try{await navigator.clipboard.writeText(msg);$('#copy').textContent='コピー完了'}
 catch{let t=$('textarea');t.hidden=false;t.value=msg;t.select();if(document.execCommand('copy'))$('#copy').textContent='コピー完了'}
 }
 $('section').hidden=false
}
$('#retry').onclick=()=>{
 $('section').hidden=true;state='ready';amount=pos=count=pull=flash=0;particles=[]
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
 targetCount=Math.round(total*pull);state='fly';beep(140)
}
canvas.onlostpointercapture=e=>{if(pointer===e.pointerId){pointer=null;pull=0}}
function step(dt){
 if(state!=='fly')return
 // 残りの破壊力にかかわらず最低速度を保ち、最後の接近だけ減速する
 pos=count===total?Math.min(total+1,pos+dt*3):Math.min(targetCount,pos+dt*Math.max(25,(targetCount-count)*.19))
 while(pos>=count+1&&count<targetCount){
 const zone=zoneAt(count)
 amount+=zones[zone].value
 breakSound(zone,count)
 count++;flash=1
 for(let j=0;j<6;j++)particles.push({zone,x:225,y:490,v:(Math.random()-.5)*1300,w:-Math.random()*720,life:1})
 }
 flash=Math.max(0,flash-dt*9)
 particles=particles.filter(p=>{
 p.x+=dt*p.v;p.y+=dt*p.w;p.w+=dt*1400;p.life-=dt*1.8;return p.life>0
 })
 if(pos>=total+1||count===targetCount&&count<total){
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
