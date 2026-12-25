const zones=[
 {end:120,value:1000,name:'千円',color:'#a8edff',file:'bill1000.png'},
 {end:200,value:5000,name:'五千円',color:'#efb5ff',file:'bill5000.png'},
 {end:260,value:10000,name:'一万円',color:'#afffc0',file:'bill10000.png'},
 {end:300,value:1000000,name:'百万円',color:'#ffe177',file:'bill100man.png'}
]
const total=zones[zones.length-1].end
const zoneAt=index=>zones.findIndex(z=>index<z.end)
const yen=n=>n.toLocaleString('ja-JP')+'円'
const ranks=[
 [41120000,'唯一無二の男'],
 [21120000,'あと一歩の2番目の男'],
 [2120000,'表彰台の3番目の男'],
 [1120000,'指名待ちの5番目の男'],
 [520000,'常連席の10番目の男'],
 [120000,'ボトル棚の30番目の男'],
 [50000,'連絡先の100番目の男'],
 [0,'まだ何番目か聞けない男']
]
const rankFor=amount=>ranks.find(([min])=>amount>=min)[1]

function breakSound(zone,index){
 const f=[320,500,720,980][zone]+index%8*18
 beep(f)
 if(zone>=1)beep(f*1.5,.018)
 if(zone>=2)beep(f*2,.014,.018)
 if(zone===3)beep(f*3,.012,.038)
 if(zone && index===zones[zone-1].end){
  [1,1.25,1.5,2].forEach((ratio,i)=>beep(f*ratio,.07,i*.075,.22))
 }
}
function approach(pos){
 const left=total-pos
 return {
  k:Math.min(1,.18+.82*(60-left)/58)+Math.max(0,2-left)*.54,
  y:275+Math.max(0,1-left)*68
 }
}
