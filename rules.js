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
   faces.push({zone:valueIndex,phase:random(0,2*Math.PI),omega:random(4,8),amp:random(130,275)})
  }
 }
 const gates=[1800,4700,7200].map((at,low)=>({at,low,phase:random(0,2*Math.PI)}))
 // 発射ごとに対数正規分布から勢いの倍率を一度だけ引く。
 const normal=Math.sqrt(-2*Math.log(1-Math.random()))*Math.cos(random(0,2*Math.PI))
 const energy=2450*power**1.2*Math.exp(.55*normal)
 return {faces,gates,rooms:[],passed:0,slides:[],energy,last:0,next:interval(0,energy)}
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
function interval(index,energy){
 // 加速は最大毎秒1800枚。残り60ヒット分から通過間隔を二次的に延ばす。
 return 1/Math.min(1800,5+.74*index)+.035*Math.max(0,1-energy/60)**2
}
function advance(run,elapsed,hit){
 while(run.passed<total && run.energy>0 && run.next<=elapsed){
  const index=run.passed++,face=run.faces[index],time=run.next
  const x=offset(face,time)
  if(Math.abs(x)<175){
   run.energy--
   hit(face.zone,index,x)
  }else if(time>elapsed-.24){
   if(run.slides.length>=4)run.slides.shift()
   run.slides.push({x,time,zone:face.zone})
  }
  const gate=run.gates[run.rooms.length]
  if(gate && gate.at===run.passed)enterRoom(run,gate,time)
  run.last=time
  run.next=time+interval(run.passed,run.energy)
 }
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
function drawRooms(run,time){
 const gate=run.gates[run.rooms.length]
 if(gate && gate.at-run.passed<900){
  const k=1-.48*(gate.at-run.passed)/900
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
