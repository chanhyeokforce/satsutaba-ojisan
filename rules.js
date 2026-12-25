const zones=[
 {end:4000,value:1000,name:'千円',color:'#a8edff',file:'bill1000.png'},
 {end:6500,value:5000,name:'五千円',color:'#efb5ff',file:'bill5000.png'},
 {end:8500,value:10000,name:'一万円',color:'#afffc0',file:'bill10000.png'},
 {end:10000,value:1000000,name:'百万円',color:'#ffe177',file:'bill100man.png'}
]
const total=zones[zones.length-1].end
const yen=n=>n.toLocaleString('ja-JP')+'円'
const ranks=[
 [900000000,'唯一無二の男'],
 [200000000,'あと一歩の2番目の男'],
 [17500000,'表彰台の3番目の男'],
 [9000000,'指名待ちの5番目の男'],
 [4500000,'常連席の10番目の男'],
 [3100000,'ボトル棚の30番目の男'],
 [2100000,'連絡先の100番目の男'],
 [0,'まだ何番目か聞けない男']
]
const rankFor=amount=>ranks.find(([min])=>amount>=min)[1]

function breakSound(zone,index){
 const f=[320,500,720,980][zone]+index%8*18
 beep(f)
 if(zone>=1)beep(f*1.5,.018)
 if(zone>=2)beep(f*2,.014,.018)
 if(zone===3)beep(f*3,.012,.038)
}
// 連続ヒットは最新の一枚にまとめる。停止間際は再び大きな破片を出す。
function emitBreak(run,time,particles){
 if(!run.effect || time<(run.nextEffect??0))return
 const {zone,index,x}=run.effect
 run.effect=null
 run.nextEffect=time+.065
 breakSound(zone,index)
 const fast=run.next-run.last<.025
 const papers=fast?2:5,shards=fast?4:7
 if(particles.length+papers+shards>60)return
 for(let j=0;j<papers;j++)particles.push({zone,x:225+x*.5,y:490,v:(Math.random()-.5)*1300,w:-Math.random()*720,life:1})
 for(let j=0;j<shards;j++)particles.push({shard:1,x:225+x*.5+(Math.random()-.5)*170,y:430+Math.random()*120,v:(Math.random()-.5)*1700,w:-Math.random()*900-100,life:1,s:7+Math.random()*13})
}
function approach(pos){
 const left=total-pos
 return {
  k:Math.min(1,.18+.82*(200-left)/198)+Math.max(0,2-left)*.54,
  y:275+Math.max(0,1-left)*68
 }
}

const roomLength=350
const random=(lo,hi)=>lo+(hi-lo)*Math.random()
function createCourse(power){
 const faces=[]
 const phase=random(0,2*Math.PI),period=random(3200,4400)
 const wobble=random(0,2*Math.PI)
 for(const [zone,{end}] of zones.entries()){
  const limit=zone===3?end:end+Math.floor(random(-333,334))
  while(faces.length<limit){
   const r=Math.random()
   const valueIndex=[
    r<.03?2:r<.15?1:0,
    r<.12?0:r<.25?2:1,
    r<.04?0:r<.17?1:2,
    r<.03?0:r<.08?1:r<.18?2:3
   ][zone]
   const i=faces.length
   faces.push({zone:valueIndex,lane:158*Math.sin(phase+i*2*Math.PI/period),
    phase:wobble+i*.006,room:null})
  }
 }
 const gates=[1800,4700,7200].map((at,low)=>({at,low}))
 const energy=10550*power**1.2
 return {faces,gates,rooms:[],choice:null,passed:0,slides:[],energy,last:0,next:interval(0,energy),
  steer:0,steerTarget:0,clock:0}
}
function offset(face,time){
 const base=face.lane+14*Math.sin(face.phase+2*time)
 if(!face.room)return base
 const {weight,high,u}=face.room
 // 両端で通常レーンに滑らかに接続する。
 const inner=high
  ? .72*face.lane+65*Math.sin(2*Math.PI*u+face.phase)+22*Math.sin(face.phase+4*time)
  : .85*face.lane+6*Math.sin(face.phase+time)
 return base+(inner-base)*weight
}
function chooseRoom(run,high){
 const gate=run.choice
 if(!gate)return
 const zone=gate.low+Number(high)
 run.rooms.push(zones[zone].value)
 for(let j=0;j<roomLength;j++){
  const face=run.faces[gate.at+j],u=j/roomLength
  face.zone=zone
  face.room={high,u,weight:Math.sin(Math.PI*u)**2}
 }
 run.choice=null
}
function interval(index,energy){
 return 1/Math.min(1000,5+.74*index)+.035*Math.max(0,1-energy/60)**2
}
const clampSteer=x=>Math.max(-180,Math.min(180,x))
function steerToTime(run,t){
 const limit=275*(t-run.clock)
 run.steer+=Math.max(-limit,Math.min(limit,run.steerTarget-run.steer))
 run.clock=t
}
function advance(run,elapsed,hit){
 if(run.choice)return run.passed
 while(run.passed<total && run.energy>0 && run.next<=elapsed){
  const index=run.passed++,face=run.faces[index],time=run.next
  steerToTime(run,time)
  const x=offset(face,time)
  if(Math.abs(x-run.steer)<=62){
   run.energy-=1
   hit(face.zone,index,x)
  }else{
   run.energy-=4
   if(time>elapsed-.24){
    if(run.slides.length>=4)run.slides.shift()
    run.slides.push({x,time,zone:face.zone})
   }
  }
  run.last=time
  run.next=time+interval(run.passed,run.energy)
  const gate=run.gates[run.rooms.length]
  if(run.energy>0 && gate?.at===run.passed){
   run.choice=gate
   return run.passed
  }
 }
 steerToTime(run,elapsed)
 if(run.passed===total)return total+Math.min(1,(elapsed-run.last)*3)
 if(run.energy<=0)return run.passed
 return run.passed+(elapsed-run.last)/(run.next-run.last)
}
let latestResult
Object.defineProperty(window,'__ojisanRun',{get:()=>latestResult})
function publish(run,broken,amount){
 latestResult=Object.freeze({rooms:Object.freeze([...run.rooms]),missed:run.passed-broken,
  passed:run.passed,broken,amount,arrived:run.passed===total})
 return latestResult
}

// 両版の描画座標は 450 × 800。
function drawCourse(run,pos,time){
 const passed=run?.passed??0
 const gate=run?.gates[run.rooms.length]
 for(let j=Math.min(passed+12,(gate?.at??total)-1);j>=passed;j--){
  const face=run?.faces[j]
  const k=1/(1+(j+1-pos)*.38)
  bill(225+(face?offset(face,time)*k:0),287+64*k,k,true,face?.zone??0)
 }
 if(!run)return
 run.slides=run.slides.filter(s=>time-s.time<.24)
 for(const s of run.slides){
  const t=(time-s.time)/.24,side=Math.sign(s.x)
  const x=225+s.x+side*260*t
  bill(x,351+290*t,1+t*.45,true,s.zone)
  label('MISS',225+side*166,372+230*t,20,'#ff95cc',5)
 }
}
function door(zone,x,k){
 c.save();c.translate(x,331);c.scale(k,k)
 const color=zones[zone].color
 box(-88,-85,176,170,ink,14)
 box(-84,-81,168,162,color,11)
 box(-78,-75,156,156,grad(-75,156,'#522061','#100521'),8)
 label(zones[zone].name+'の部屋',0,-32,21,color,3)
 label(zone===0?'◆':'✦',0,18,28,color)
 box(-71,65,142,5,color)
 c.restore()
}
function nextCenter(r){
 const face=r?.faces[r.passed]
 return face?offset(face,r.clock):null
}
Object.defineProperty(window,'__ojisanLive',{get(){
 const gate=run?.choice
 return {state,passed:run?.passed??0,broken:count,amount,steer:run?.steer??0,
  steerTarget:run?.steerTarget??0,nextFaceCenter:nextCenter(run),
  choice:gate?{low:zones[gate.low].value,high:zones[gate.low+1].value}:null,
  arrived:run?.passed===total}
}})
function drawFlight(){
 if(state==='choice'){
  box(0,0,450,800,'#10051ad9')
  label('部屋をタップして選択',225,191,27,'white',5)
  const low=run.choice.low
  door(low,125,1)
  door(low+1,325,1)
  label('ゆるやか',125,450,20,zones[low].color)
  label('激しく動く',325,450,20,zones[low+1].color)
 }else if(state==='fly'){
  // 透視縮小しない目印で判定位置と少し先の流れを示す。
  const end=Math.min(total,run.gates[run.rooms.length]?.at??total)
  for(let j=4;j>=0;j--){
   const i=run.passed+j*50
   if(i>=end)continue
   const x=225+offset(run.faces[i],time)
   if(j)oval(x,460-j*15,5-j*.6,5-j*.6,'#fff')
   else label('▼',x,460,24,gold,5)
  }
  if(time<3)label('ドラッグで左右移動',225,695,21,'white',5)
 }
 label(yen(amount),225,103,44,gold,9)
}
function resumeRoom(high){
 chooseRoom(run,high)
 state='fly'
 last=performance.now()
}
function pointX(e){
 const rect=canvas.getBoundingClientRect()
 return (e.clientX-rect.left)*450/rect.width
}
function bindControls(){
 canvas.onpointerdown=e=>{
  if(state==='choice'){
   const x=pointX(e),rect=canvas.getBoundingClientRect()
   const y=(e.clientY-rect.top)*800/rect.height
   if(Math.abs(y-331)<=85&&Math.abs(x-(x<225?125:325))<=88)resumeRoom(x>225)
   return
  }
  if(pointer!=null||!['ready','fly'].includes(state))return
  canvas.setPointerCapture(pointer=e.pointerId)
  if(state==='fly'){run.steerTarget=clampSteer(pointX(e)-225);return}
  start=e.clientY
  if(window.AudioContext){ac??=new AudioContext();ac.resume()}
 }
 canvas.onpointermove=e=>{
  if(state==='fly'&&(pointer===e.pointerId||e.pointerType==='mouse')){
   run.steerTarget=clampSteer(pointX(e)-225)
  }else if(state==='ready'&&pointer===e.pointerId){
   pull=Math.min(1,Math.max(0,(e.clientY-start)*800/canvas.clientHeight/130))
  }
 }
 canvas.onpointerup=e=>{
  if(pointer!==e.pointerId)return
  if(state!=='ready'){pointer=null;return}
  canvas.onpointermove(e);pointer=null
  if(pull<.03){pull=0;return}
  run=createCourse(pull)
  state='fly';beep(140)
 }
 canvas.onlostpointercapture=e=>{
  if(pointer===e.pointerId){pointer=null;if(state==='ready')pull=0}
 }
 window.addEventListener('keydown',e=>{
  const dir=e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0
  if(state==='choice'&&(dir||['1','2'].includes(e.key))){
   e.preventDefault()
   if(!e.repeat)resumeRoom(dir===1||e.key==='2')
  }else if(state==='fly'&&dir){
   e.preventDefault()
   run.steerTarget=clampSteer(run.steerTarget+dir*16)
  }
 })
}
