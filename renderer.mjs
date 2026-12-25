import * as T from 'three'
import {stops} from './villa.mjs'
import {framing,sceneData} from './scene.mjs'
import light from './light.bin'

// Colours are authored in display space. Transparent glass is drawn last.
const vertexShader=`
 attribute float kind;
 attribute vec3 rgb;
 varying vec3 vP,vN,vC;
 varying float vKind;
 void main(){
   vKind=kind;
   vC=rgb;
   vP=(modelMatrix*vec4(position,1.)).xyz;
   vN=normal;
   gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);
 }`
const fragmentShader=`
 uniform float time;
 varying vec3 vP,vN,vC;
 varying float vKind;
 float hash(vec2 p){return fract(sin(dot(mod(p,100.),vec2(43.73,71.71)))*4387.521);}
 float noise(vec2 p){
   vec2 i=floor(p),s=fract(p);s=s*s*(3.-2.*s);
   return mix(mix(hash(i),hash(i+vec2(1.,0.)),s.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),s.x),s.y);
 }
 void main(){
   vec3 c=vC,n=normalize(vN),viewDir=normalize(cameraPosition-vP);
   vec2 uv=vec2(vP.x+vP.z,vP.y);
   if(abs(n.y)>.6)uv=vP.xz;
   float a=1.;
   float edge=1.-abs(dot(viewDir,n));
   if(vKind>.5&&vKind<1.5){
     float f=noise(uv*vec2(31.,1.3));
     c*=.92+.115*f+.041*sin(uv.x*201.+f*8.);
   }else if(vKind>1.5&&vKind<2.5){
     c*=.959+.028*noise(uv*24.)+.028*noise(uv*vec2(1.,8.));
   }else if(vKind>2.5&&vKind<3.5){
     vec2 q=uv*3.5;
     float f=noise(q+time*.37)+noise(q*1.5-time*.26);
     float lines=pow(1.-abs(sin(6.*f+q.y)),6.);
     c=mix(vec3(.032,.37,.38),vec3(.32,.79,.75),f*.43+lines*.24);
     if(n.y>.5)c+=vec3(.18,.15,.12)*pow(edge,1.4)+.19*lines;
     else c*=.55+.68*vP.y;
   }else if(vKind>4.5&&vKind<5.5){
     vec3 r=reflect(-viewDir,n);
     float shine=smoothstep(.78,.85,sin(6.*r.x+2.*r.y));
     c=mix(vec3(.44,.57,.58),vec3(1.,.97,.91),smoothstep(-.24,.21,r.y)+.12*shine);
     a=.095+.34*edge*edge+.04*shine;
   }else if(vKind>5.5){
     a=1.-smoothstep(5.,13.,length(vP.xz-vec2(1.,0.)));
   }
   c+=(hash(gl_FragCoord.xy)-.5)*.016;
   gl_FragColor=vec4(c,a);
 }`

export function setup(canvas,context){
 const renderer=new T.WebGLRenderer({canvas,context,alpha:true,antialias:true})
 const scene=new T.Scene(), camera=new T.PerspectiveCamera(30,1,.055,115)
 const time={value:0},doors=[]
 for(const b of sceneData(light)){
   const geo=new T.BufferGeometry()
   for(const [key,src] of [['position',b.pos],['normal',b.normal],['rgb',b.rgb],['kind',b.type]]){
     geo.setAttribute(key,new T.Float32BufferAttribute(src,key==='kind'?1:3))
   }
   geo.setIndex(b.indices)
   const material=new T.ShaderMaterial({uniforms:{time},vertexShader,fragmentShader,transparent:true,depthWrite:!b.glass})
   const mesh=new T.Mesh(geo,material)
   mesh.renderOrder=b.glass?2:b.group
   scene.add(mesh)
   if(b.group)doors.push([mesh,b.group===1?-1:1])
 }
 let w,h
 const mix=(a,b,t)=>a+(b-a)*t
 function render(progress,yaw,clock){
   if(w!==innerWidth||h!==innerHeight){
     w=innerWidth;h=innerHeight
     renderer.setPixelRatio(Math.min(devicePixelRatio,1.8,Math.sqrt(3300000/(w*h))))
     renderer.setSize(w,h,false)
   }
   const idx=Math.min(3,Math.floor(progress)),t=progress-idx
   const [a,b,c]=stops[idx], [d,e,f]=stops[idx+1]
   const eye=a.map((p,i)=>mix(p,d[i],t)), aim=b.map((p,i)=>mix(p,e[i],t))
   const bow=Math.sin(Math.PI*t)
   eye[2]+=[3.7,.92,3.28,4.4][idx]*bow
   eye[1]+=[.6,.13,.15,.43][idx]*bow
   eye[0]+=idx===3?2.52*bow:0
   const x=eye[0]-aim[0],z=eye[2]-aim[2]
   eye[0]=aim[0]+x*Math.cos(yaw)+z*Math.sin(yaw)
   eye[2]=aim[2]-x*Math.sin(yaw)+z*Math.cos(yaw)
   const open=T.MathUtils.smoothstep(progress,.035,.61)
   for(const [door,sign] of doors){
     door.scale.x=1-.943*open
     door.position.x=sign*4.84*(1-door.scale.x)
   }
   const portrait=w/h<.8
   const width=mix(c,f,t)*(portrait?mix(.79,.73,Math.min(progress,1)):1)
   framing(camera,eye,aim,width,w/h,portrait?Math.min(.154,107/h):0)
   time.value=clock
   renderer.render(scene,camera)
 }
 return render
}
