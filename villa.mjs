import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

// Metres. Front faces +Z. Groups 1 and 2 are sliding glass panels.
export function build(){
 const parts=[], blockers=[]
 let group=0, seed=772
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 const stone='eee4d3', trim='302b27', timber='92593b', oak='bd895e', sand='d5c2a8', linen='fff2de', clay='a95432', brass='ce9b59', light='fff1bc'
 function put(g,x,y,z,c,ry=0,rx=0,rz=0,kind=0,proxy=false){
   g.rotateX(rx).rotateZ(rz).rotateY(ry).translate(x,y,z)
   parts.push({g,group,c,kind})
   if(proxy && !group && kind!==4 && kind!==6){
     g.computeBoundingBox()
     const b=g.boundingBox
     blockers.push([...b.min.toArray(),...b.max.toArray()])
   }
 }
 function box(x,y,z,w,h,d,c,r=0,ry=0,rx=0,rz=0,kind=-1){
   const div=s=>s<.18?1:Math.min(110,Math.ceil(s/(s>13?.4:.14)))
   const g=r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d,div(w),div(h),div(d))
   if(kind<0)kind=c===timber||c===oak?1:c===light?4:c===stone?2:0
   put(g,x,y,z,c,ry,rx,rz,kind,(w*h+w*d+h*d>.065)&&!rx&&!rz&&!ry)
 }
 function tube(x,y,z,r,h,c,r2=r,rx=0,rz=0){
   put(new T.CylinderGeometry(r,r2,h,r>.1?24:10),x,y,z,c,0,rx,rz,c===light?4:0,r>.17)
 }
 function ball(x,y,z,w,h,d,c,ry=0,rz=0){
   const n=w<.09?6:16
   put(new T.SphereGeometry(1,n,n/2+1).scale(w,h,d),x,y,z,c,ry,0,rz,c===light?4:0)
 }
 function plant(x,y,z,s){
   tube(x,y+.25*s,z,.32*s,.50*s,'ad9074',.23*s)
   tube(x,y+.51*s,z,.29*s,.02*s,trim)
   tube(x,y+1.07*s,z,.028*s,1.2*s,'613c25',.055*s,0,.07)
   for(let i=0;i<12;i++){
     const a=i*2.4, p=.17+rand()*.33, h=1.32+rand()*.84
     const bx=x+s*p*Math.cos(a), bz=z+s*p*Math.sin(a)
     const path=new T.LineCurve3(new T.Vector3(x-.024*s,y+s*(.75+rand()*.34),z),new T.Vector3(bx,y+h*s,bz))
     put(new T.TubeGeometry(path,1,.014*s,5),0,0,0,'63402b')
     for(let j=0;j<18;j++)ball(bx+s*(rand()-.5)*.56,y+s*(h+(rand()-.46)*.48),bz+s*(rand()-.5)*.55,.043*s,.135*s,.025*s,['626432','a3a557','444b25','7d8448'][j%4],rand()*6,rand()*2.6-1.3)
   }
 }
 function curtain(x,y,z,n){
   for(let i=0;i<n;i++)tube(x+i*.081,y+1.54,z+.038*Math.sin(i*1.46),.056,3.07,i%3?'d1bca4':'c5ad94',.067)
 }
 function vase(x,y,z,s,c=stone){
   ball(x,y+.16*s,z,.15*s,.18*s,.15*s,c)
   tube(x,y+.335*s,z,.064*s,.135*s,c,.081*s)
   tube(x,y+.404*s,z,.051*s,.004*s,trim)
 }
 // Travertine slabs and recessed roof line
 box(1.85,-.85,.35,14.3,.38,6.35,trim)
 box(2,-.345,.55,15.5,.65,7.85,stone)
 box(-.12,-.04,0,10.7,.08,6.85,'e7d7c3')
 box(-.1,3.24,0,10.92,.32,6.99,stone)
 box(-.16,6.62,-.16,10.8,.32,6.74,stone)
 box(-.17,6.82,-.18,10.38,.1,6.34,trim)
 box(-.17,6.93,-.18,10.61,.16,6.54,stone)
 box(-.17,7.02,-.18,10.63,.035,6.56,'c3ae97')
 for(const y of [0,3.4]){
   box(0,y+1.54,-3.09,10.5,3.09,.26,stone)
   box(-5.18,y+1.54,-.28,.25,3.09,6.01,stone)
   box(5.05,y+1.54,-2.19,.3,3.09,2,stone)
   box(-5.05,y+1.54,3.1,.45,3.09,.54,stone)
   box(4.98,y+1.54,2.86,.22,3.09,.24,trim)
   box(-.06,y+3.059,.03,10.03,.042,5.89,oak)
   for(let i=0;i<8;i++){
     tube(-4.2+i*1.2,y+3.027,2.44,.059,.024,trim)
     tube(-4.2+i*1.2,y+3.009,2.44,.044,.015,light)
   }
   for(let i=0;i<19;i++)box(-5.37,y+1.54,-2.82+i*.214,.19,3.08,.101,timber)
   box(-5.345,y+1.54,2.07,.12,3.09,2.27,stone)
   for(const z of [-1.2,1.01,2.91])box(5,y+1.54,z,.052,3.08,.052,trim)
   curtain(-4.79,y,2.62,9)
   for(const a of [-1,1]){
     box(.02,y+1.54+a*1.49,3,9.99,.056,.09,trim)
     group=a<0?1:2
     for(let j=0;j<3;j++)box(a*j*2.425,y+1.54,3.01,.048,3.06,.062,trim)
     box(a*2.42,y+1.54,3,4.84,3.04,.014,'b0d1d4',0,0,0,0,5)
     group=0
   }
 }
 for(let i=0;i<3;i++)box(-.5,-.15-i*.285,3.9+i*.51,5.7,.19,1.35,stone)
 plant(-4.38,-.02,3.6,1.39)
 plant(4.28,0,3.62,.72)
 
 for(let j=0;j<19;j++)box(-4.45+j*.127,1.53,-2.87,.072,3.06,.13,timber)
 // Salon
 box(-2.14,.019,.22,4.92,.038,4.35,'c5ad91')
 for(let i=0;i<3;i++){
   const x=-3.58+i*1.24
   box(x,.19,-1.08,1.24,.28,1.35,'bfa588',.085)
   box(x,.425,-1,1.23,.27,1.11,linen,.113)
   box(x,.746,-1.55,1.24,.75,.33,sand,.13,0,-.12)
   box(x-.07,.791,-1.27,1.13,.55,.28,linen,.128,0,-.26)
 }
 for(const x of [-4.27,-.81])box(x,.47,-1.08,.3,.72,1.31,linen,.09)
 box(-3.6,.269,.153,1.32,.48,1.28,linen,.105)
 for(let i=0;i<3;i++)box(i===2?-1.22:-3.85+i*.41,.819,-.981,.54,.58,.21,i===1?clay:'886b4e',.088,.15,.03,i*.2-.25)
 tube(-1.67,.173,.737,.57,.27,timber)
 tube(-1.67,.35,.737,.76,.12,stone)
 box(-1.734,.448,.81,.52,.068,.35,trim,0,.22)
 box(-1.7,.509,.81,.41,.054,.34,stone,0,.25)
 vase(-1.34,.414,.64,.74,clay)
 tube(-.55,.818,-2.13,.023,1.63,brass)
 tube(-.55,.05,-2.13,.23,.09,trim)
 tube(-.55,1.81,-2.13,.24,.47,light,.4)
 box(-1.62,1.87,-2.9,1.99,1.7,.09,trim)
 box(-1.62,1.87,-2.84,1.91,1.62,.044,'eed3ad')
 ball(-1.41,2.02,-2.81,.507,.507,.009,clay)
 box(-1.92,1.41,-2.791,.61,.71,.019,'62402d')
 // Kitchen
 box(2.65,1.53,-2.61,4.56,3.05,.67,timber)
 for(let i=0;i<6;i++){
   const x=.762+i*.747
   box(x,.476,-2.19,.735,.927,.165,timber)
   box(x,2.52,-2.16,.735,1.012,.24,timber)
 }
 box(2.62,1.486,-2.259,4.48,1.094,.092,stone)
 box(2.62,.985,-2.13,4.58,.085,.698,stone)
 box(2.62,1.996,-2.071,4.48,.025,.025,light)
 box(4.47,1.51,-2.032,.88,3.02,.32,timber)
 for(let i=0;i<2;i++){
   box(4.47,1.15+i*.661,-1.853,.82,.627,.054,trim)
   box(4.47,1.342+i*.661,-1.799,.692,.034,.054,brass)
 }
 for(let i=0;i<3;i++)vase(1.08+i*.325,1.03,-2,.77+i*.251,i===0?trim:oak)
 box(2.87,1.042,-2.015,1.15,.025,.38,trim)
 box(2.46,.46,-.02,3.25,.916,1.15,trim)
 for(let j=0;j<47;j++)box(.917+j*.067,.49,.57,.044,.91,.048,timber)
 box(2.46,.971,0,3.51,.126,1.425,stone)
 for(const x of [.77,4.15])box(x,.491,0,.122,.974,1.411,stone)
 box(1.81,1.039,-.22,.67,.014,.41,trim)
 tube(1.8,1.225,-.47,.023,.41,brass)
 tube(1.8,1.415,-.36,.023,.25,brass,.023,Math.PI/2)
 for(let j=0;j<3;j++){
   const x=1.42+1.02*j
   tube(x,.689,1.04,.247,.11,oak)
   for(let k=0;k<4;k++)tube(x+Math.cos(k*1.57)*.174,.344,1.04+Math.sin(k*1.57)*.174,.021,.65,trim)
   tube(x,2.71,0,.011,.71,trim)
   tube(x,2.334,0,.051,.137,brass)
   ball(x,2.163,0,.166,.166,.166,light)
 }
 vase(3.61,1.04,.21,1.18,trim)
 // Suite with oak headboard, folded blanket and linen curtains
 box(.14,4.93,-2.66,5.07,3.06,.53,timber)
 for(let i=0;i<49;i++)box(-2.313+i*.102,4.931,-2.36,.065,3,.077,oak)
 box(.14,4.63,-2.31,4.9,.04,.05,light)
 box(0,3.43,.24,4.71,.061,4.93,'c6b099')
 box(0,3.649,-.38,3.24,.32,3.52,timber,.057)
 box(0,4.166,-2.05,3.26,1.39,.277,sand,.085)
 box(0,3.92,-.26,3.07,.312,3.26,linen,.131)
 box(0,4.099,.356,3.23,.323,2.13,linen,.142)
 box(0,4.231,.992,3.28,.164,.816,'a3704c',.07)
 for(const a of [-1,1]){
   box(a*.741,4.319,-1.515,1.36,.772,.473,linen,.195,0,-.33)
   box(a*.627,4.284,-1.131,1.21,.511,.438,sand,.181,0,-.4)
   box(a*2.051,3.876,-1.794,.706,.307,.722,oak)
   tube(a*2.051,5.855,-1.794,.012,1.18,brass)
   ball(a*2.051,5.124,-1.794,.195,.195,.195,light)
   curtain(a<0?-3.91:3.43,3.4,2.461,15)
 }
 plant(3.61,3.4,-.694,1.07)
 for(let j=0;j<5;j++)box(-4.014,4.93,-2.35+j*.806,1.93,3.056,.791,timber)
 // Pool terrace, teak sun loungers and glass infinity edge
 for(let j=0;j<36;j++)box(5.34+j*.123,-.004,-1.944,.116,.054,2.836,oak)
 for(let j=0;j<32;j++)box(5.34+j*.14,.006,3.91,.134,.052,1.043,oak)
 for(let i=0;i<2;i++){
   const x=6.246+i*1.52
   for(const dz of [-2.85,-1.01])box(x,.09,dz,.91,.16,.131,trim)
   box(x,.239,-1.93,1.133,.176,2.551,timber,.043)
   box(x,.399,-1.49,1.105,.185,1.724,linen,.078)
   box(x,.749,-2.629,1.11,.194,1.18,linen,.076,0,.71)
   box(x,.955,-2.631,.681,.211,.333,sand,.079,0,.71)
 }
 plant(9.04,.011,-2.481,.97)
 box(7.734,.114,1.42,4.19,.272,3.718,'328782')
 box(7.734,.407,1.42,4.2,.42,3.712,'1e8b89',0,0,0,0,3)
 for(const z of [-.484,3.324])box(7.67,.313,z,4.29,.654,.117,stone)
 box(5.597,.313,1.42,.146,.654,3.8,stone)
 box(9.86,.294,1.42,.063,.637,3.8,'76bcb7',0,0,0,0,5)
 for(let i=0;i<3;i++)box(5.26,.09+.164*i,1.667,.83-i*.22,.182,2.48,stone)
 box(2,-1.065,0,45,.05,42,'cfc3b7',0,0,0,0,6)
 return {parts,blockers}
}

// Camera positions, focus points and horizontal framing in metres.
export const stops=[
 [[-14,8.5,23.7],[-.21,2.56,.23],26.55],
 [[-1.15,1.72,5.49],[-2.01,1.22,-.36],8.07],
 [[.89,1.74,4.74],[2.61,1.39,-.66],7.22],
 [[2.07,5.32,6.62],[-.11,4.72,-.4],9.5],
 [[14.72,3.31,5.16],[7.49,.89,.471],11.12]
]
