// Small software rasterizer for stills from the same indexed model as the tour.
import * as T from 'three'
import sharp from 'sharp'
import fs from 'node:fs'
import {sceneData,framing} from './scene.mjs'
import {stops} from './villa.mjs'
const data=sceneData(fs.readFileSync('light.bin'))
const w=2880,h=1800
for(let id=0;id<5;id++){
 const pixels=Buffer.alloc(w*h*3),depth=new Float32Array(w*h).fill(Infinity)
 const camera=new T.PerspectiveCamera(30,w/h,.08,110)
 framing(camera,...stops[id],w/h)
 const matrix=new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const l=1-Math.hypot((x/w-.46)*.46,(y/h-.36)*.43)
   const i=(x+y*w)*3
   pixels[i]=180+64*l;pixels[i+1]=163+71*l;pixels[i+2]=146+73*l
 }
 for(const {pos,indices,rgb,type,glass,group} of data){
   if(id&&group)continue
   const p=new T.Vector3(),screen=new Float32Array(pos.length)
   for(let j=0;j<pos.length;j+=3){
     p.fromArray(pos,j).applyMatrix4(matrix)
     screen[j]=(1+p.x)*w/2;screen[j+1]=(1-p.y)*h/2;screen[j+2]=p.z
   }
   for(let j=0;j<indices.length;j+=3){
     let a=indices[j]*3,b=indices[j+1]*3,c=indices[j+2]*3
     const ax=screen[a],ay=screen[a+1],bx=screen[b],by=screen[b+1],cx=screen[c],cy=screen[c+1]
     const det=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy)
     if(det>=-.00001||Math.max(screen[a+2],screen[b+2],screen[c+2])>1)continue
     const x0=Math.max(0,Math.ceil(Math.min(ax,bx,cx))), x1=Math.min(w-1,Math.max(ax,bx,cx))
     const y0=Math.max(0,Math.ceil(Math.min(ay,by,cy))), y1=Math.min(h-1,Math.max(ay,by,cy))
     const kind=type[a/3]
     for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
       const u=((by-cy)*(x-cx)+(cx-bx)*(y-cy))/det,v=((cy-ay)*(x-cx)+(ax-cx)*(y-cy))/det,q=1-u-v
       if(Math.min(u,v,q)<-.00001)continue
       const z=screen[a+2]*u+screen[b+2]*v+screen[c+2]*q,i=x+y*w
       if(depth[i]<z)continue
       depth[i]=z
       const wx=pos[a]*u+pos[b]*v+pos[c]*q,wz=pos[a+2]*u+pos[b+2]*v+pos[c+2]*q
       let alpha=glass?.136:kind===6?Math.max(0,1-Math.max(0,Math.hypot(wx-1,wz)-5)*.14):1
       const grain=kind===1?Math.sin(121*(wx+wz)+Math.sin(y*.008))*4:kind===3?12*Math.sin(wx*19+Math.sin(wz*23))+12*Math.sin(wz*53+wx*21):0
       for(let k=0;k<3;k++){
         const value=(rgb[a+k]*u+rgb[b+k]*v+rgb[c+k]*q)*255+grain
         pixels[i*3+k]=Math.min(255,Math.max(0,pixels[i*3+k]*(1-alpha)+value*alpha))
       }
     }
   }
 }
 await sharp(pixels,{raw:{width:w,height:h,channels:3}}).resize(1600).jpeg({quality:91}).toFile('view-'+id+'.jpg')

}
