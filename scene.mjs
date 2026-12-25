import * as T from 'three'
import {build} from './villa.mjs'

// A frame timestamp can precede performance.now() in the same callback.
export function interpolate(from,to,elapsed,duration){
 if(duration<=0||elapsed>=duration)return to
 if(elapsed<=0)return from
 const t=elapsed/duration
 const value=from+(to-from)*(t*t*t*(10+t*(-15+6*t)))
 return Math.min(Math.max(from,to),Math.max(Math.min(from,to),value))
}

// Merge architectural elements into batches by moving part and transparency.
export function sceneData(light){
 const {parts}=build(),batches=new Map(),sun=new T.Vector3(-.72,.76,1).normalize()
 let offset=0
 for(const {g,group,c,kind} of parts){
   const key=group*10+(kind===5?5:0)
   if(!batches.has(key))batches.set(key,{group,glass:kind===5,pos:[],normal:[],rgb:[],type:[],indices:[]})
   const b=batches.get(key),start=b.type.length
   const {position,normal}=g.attributes
   const color=[0,2,4].map(i=>parseInt(c.slice(i,i+2),16)/255)
   for(let i=0;i<position.count;i++){
     const n=new T.Vector3().fromBufferAttribute(normal,i)
     const ao=light[offset++]/255, visibility=light[offset++]/255
     const a=(.19+.74*ao)*(.85+.15*n.y)
     const direct=Math.max(0,n.dot(sun))*visibility*.45
     const y=position.getY(i),z=position.getZ(i),x=position.getX(i)
     const glow=z<-1.4&&x>0&&y<2?Math.exp(-Math.abs(y-1.99)*3.4-Math.abs(z+2.19)*2)*.53:0
     const sh=[a+direct*1.04+glow,a+direct*.95+glow*.69,a+direct*.86+glow*.31]
     b.pos.push(x,y,z); b.normal.push(n.x,n.y,n.z);b.type.push(kind)
     for(let k=0;k<3;k++) b.rgb.push(kind===4||kind===5?color[k]:Math.min(1,color[k]*sh[k]))
   }
   for(let i=0;i<(g.index?.count||position.count);i++)b.indices.push(start+(g.index?g.index.getX(i):i))
 }
 if(offset!==light.length)throw Error('Model and lighting versions differ')
 return [...batches.values()].sort((a,b)=>Number(a.glass)-Number(b.glass))
}
export function framing(camera,eye,look,width,aspect,portrait=0){
 camera.position.fromArray(eye)
 camera.aspect=aspect
 const at=new T.Vector3(...look)
 const distance=camera.position.distanceTo(at)
 const height=width/Math.min(1.92,aspect)
 camera.fov=2*Math.atan(height/(2*distance))*180/Math.PI
 camera.lookAt(at)
 camera.setViewOffset(1000,1000,0,portrait*1000,1000,1000)
 camera.aspect=aspect
 camera.updateProjectionMatrix()
 camera.updateMatrixWorld()
}
