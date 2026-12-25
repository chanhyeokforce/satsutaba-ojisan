const zones=[
 {end:120,value:1000,name:'千円',color:'#a8edff',file:'bill1000.png'},
 {end:200,value:5000,name:'五千円',color:'#efb5ff',file:'bill5000.png'},
 {end:260,value:10000,name:'一万円',color:'#afffc0',file:'bill10000.png'},
 {end:300,value:1000000,name:'百万円',color:'#ffe177',file:'bill100man.png'}
]
const total=zones[zones.length-1].end
const yen=n=>n.toLocaleString('ja-JP')+'円'
const ranks=[
 [54000000,'唯一無二の男'],
 [45000000,'あと一歩の2番目の男'],
 [30000000,'表彰台の3番目の男'],
 [15000000,'指名待ちの5番目の男'],
 [1000000,'常連席の10番目の男'],
 [300000,'ボトル棚の30番目の男'],
 [80000,'連絡先の100番目の男'],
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
function approach(pos){
 const left=total-pos
 return {
  k:Math.min(1,.18+.82*(60-left)/58)+Math.max(0,2-left)*.54,
  y:275+Math.max(0,1-left)*68
 }
}

const speed=32, roomLength=35
const random=(lo,hi)=>lo+(hi-lo)*Math.random()
function createCourse(){
 const faces=[]
 for(const [zone,{end}] of zones.entries()){
  const limit=zone===3?end:end+Math.floor(random(-10,11))
  while(faces.length<limit){
   const r=Math.random()
   const valueIndex=[
    r<.03?2:r<.15?1:0,
    r<.12?0:r<.25?2:1,
    r<.04?0:r<.17?1:2,
    r<.03?0:r<.08?1:r<.18?2:3
   ][zone]
   faces.push({zone:valueIndex,phase:random(0,2*Math.PI),omega:random(4,8),amp:random(130,275)})
  }
 }
 const gates=[55,140,215].map((at,low)=>({at,low,phase:random(0,2*Math.PI)}))
 return {faces,gates,rooms:[],passed:0,slides:[]}
}
const offset=(face,time)=>face.amp*Math.sin(face.phase+face.omega*time)
const gateShift=(gate,time)=>95*Math.sin(gate.phase+time*6)
function enterRoom(run,gate,time){
 const shift=gateShift(gate,time)
 const high=shift<0
 const zone=gate.low+Number(high)
 run.rooms.push(zones[zone].value)
 run.entry={time,zone,shift,other:high?gate.low:gate.low+1}
 for(const face of run.faces.slice(gate.at,gate.at+roomLength)){
  face.zone=zone
  face.amp=high?random(200,290):random(130,211)
  face.omega=high?random(8,12):random(2,5)
 }
}
// フレームの途中で通過した面も、到達した瞬間の位置で判定する。
function advance(run,distance,hit){
 while(run.passed<total && run.passed+1<=distance){
  const index=run.passed++,face=run.faces[index],time=run.passed/speed
  const x=offset(face,time)
  if(Math.abs(x)<175)hit(face.zone,index,x)
  else run.slides.push({x,time,zone:face.zone})
  const gate=run.gates[run.rooms.length]
  if(gate && gate.at===run.passed)enterRoom(run,gate,time)
 }
}
let latestResult
Object.defineProperty(window,'__ojisanRun',{get:()=>latestResult})
function publish(run,broken,amount){
 latestResult=Object.freeze({rooms:Object.freeze([...run.rooms]),missed:run.passed-broken,
  broken,amount,arrived:run.passed===total})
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
function drawRooms(run,time){
 const gate=run.gates[run.rooms.length]
 if(gate && gate.at/speed-time<1.1){
  const k=1-.43*(gate.at/speed-time)
  const center=225+gateShift(gate,time)*k
  door(gate.low,center-92*k,k)
  door(gate.low+1,center+92*k,k)
  label('▼',225,244,23,gold,5)
 }
 const entry=run.entry
 if(!entry)return
 const age=time-entry.time
 if(age<.34){
  const side=entry.other>entry.zone?1:-1
  door(entry.other,225+entry.shift+side*(92+820*age),1+age)
 }
 if(age<.93){
  box(62,238,326,48,ink,18)
  label(zones[entry.zone].name+'の部屋に突入！',225,263,25,zones[entry.zone].color,3)
 }
}
