import {interpolate} from './scene.mjs'
import {setup} from './renderer.mjs'
const $=s=>document.querySelector(s)
const stage=$('#stage'),still=$('#still'),canvas=$('canvas'),plan=$('dialog'),play=$('#play')
const rooms=[
 ['Villa Sola','Mallorca, Spain','Two floors of warm oak and pale stone open onto a private pool terrace.'],
 ['Living room','Ground floor','Glass panels slide aside to connect the low linen sofa and stone table to the terrace.'],
 ['Kitchen','Ground floor','Three pendant lights trace the edge of a stone island with a fluted oak base.'],
 ['Primary suite','Upper floor','Full-height curtains frame the bed. A fine line of light runs across the oak headboard.'],
 ['Pool terrace','Outdoors','The teak deck steps down to a glass pool edge that catches the afternoon light.']
]
const motion=matchMedia('(prefers-reduced-motion: reduce)')
let target=0,progress=0,start=0,began=0,duration=0,playing=false,advance=0,render
let yaw=0,angle=0,last=0,dirty=true,drag
function autoplay(on){
 playing=on
 advance=performance.now()+4500
 $('#play span').textContent=on?'Pause tour':'Play tour'
 $('#play path').setAttribute('d',on?'M5 4h3v12H5zm7 0h3v12h-3z':'M6 4l10 6-10 6z')
}
function go(id,automatic=false){
 if(plan.open)plan.close()
 if(!automatic)autoplay(false)
 target=Math.max(0,Math.min(4,id))
 const [name,level,story]=rooms[target]
 $('#level').textContent=level
 $('h1').textContent=name
 $('#story').textContent=story
 $('#num').textContent='0'+(target+1)
 $('.line i').style.width=(target+1)*20+'%'
 stage.setAttribute('aria-label',name+' — '+story)
 for(const button of document.querySelectorAll('[data-view]')){
   if(Number(button.dataset.view)===target)button.setAttribute('aria-current','true')
   else button.removeAttribute('aria-current')
 }
 if(!motion.matches)$('article').animate([{opacity:.65,translate:'0 10px'},{opacity:1,translate:'0 0'}],{duration:460,easing:'ease-out'})
 if(!render)showStill()
 angle=0;start=progress;began=performance.now()
 duration=motion.matches?0:Math.min(4100,1650*Math.abs(start-target)**.75)
 advance=began+duration+3350
 dirty=true
}
function showStill(){
 still.src='view-'+target+'.jpg'
 if(!motion.matches)still.animate([{opacity:.5},{opacity:1}],{duration:480})
}
function fallback(){
 render=null
 stage.classList.remove('live')
 $('#drag').textContent='Swipe to browse'
 showStill()
}
function frame(now){
 const dt=Math.min(60,now-last)
 last=now
 if(playing&&now>=advance){
   if(target===4)autoplay(false)
   else go(target+1,true)
 }
 const prev=progress
 progress=interpolate(start,target,now-began,motion.matches?0:duration)
 const change=Math.abs(angle-yaw)>.0001
 yaw=(!change||motion.matches)?angle:yaw+(angle-yaw)*(1-Math.exp(-dt/105))
 if(render&&(dirty||change||prev!==progress||(!motion.matches&&progress>3))){
   render(progress,yaw,motion.matches?0:now*.001)
   dirty=false
 }
 requestAnimationFrame(frame)
}
for(const el of document.querySelectorAll('[data-view]'))el.onclick=()=>go(Number(el.dataset.view))
$('#back').onclick=()=>go(target===0?4:target-1)
$('#next').onclick=()=>go((target+1)%5)
$('#plan').onclick=()=>{autoplay(false);plan.showModal()}
$('#close').onclick=()=>plan.close()
plan.onclick=e=>{
 const r=plan.getBoundingClientRect()
 if(e.target===plan&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))plan.close()
}
play.onclick=()=>{
 if(!playing&&target===4)go(0)
 autoplay(!playing)
}
addEventListener('keydown',e=>{
 if(plan.open||e.metaKey||e.ctrlKey||e.altKey)return
 const jumps={ArrowDown:target+1,ArrowRight:target+1,ArrowUp:target-1,ArrowLeft:target-1,Home:0,End:4,PageDown:target+1,PageUp:target-1}
 if(Object.hasOwn(jumps,e.key)){e.preventDefault();go(jumps[e.key])}
})
let accumulated=0,wheelTime=-1000,lastStep=-1000
addEventListener('wheel',e=>{
 if(plan.open||e.ctrlKey||Math.abs(e.deltaY)<Math.abs(e.deltaX))return
 const now=performance.now()
 if(now-wheelTime>180)accumulated=0
 wheelTime=now
 if(now-lastStep<850)return
 accumulated+=e.deltaY*(e.deltaMode?24:1)
 if(Math.abs(accumulated)>38){
   const id=target+Math.sign(accumulated)
   if(id>=0&&id<=4)go(id)
   accumulated=0;lastStep=now
 }
},{passive:true})
stage.onpointerdown=e=>{
 if(!e.isPrimary)return
 autoplay(false)
 stage.setPointerCapture(e.pointerId)
 drag={x:e.clientX,y:e.clientY,a:angle}
}
stage.onpointermove=e=>{
 if(!drag||!e.isPrimary||!render)return
 const dx=e.clientX-drag.x
 if(Math.abs(dx)>Math.abs(e.clientY-drag.y)){
   const limit=target===0?1.42:.33
   angle=Math.max(-limit,Math.min(limit,drag.a-dx/innerWidth*2.51))
   dirty=true
 }
}
stage.onpointerup=e=>{
 if(!drag||!e.isPrimary)return
 const dx=drag.x-e.clientX,dy=drag.y-e.clientY
 if(Math.abs(dy)>36&&Math.abs(dy)>Math.abs(dx))go(target+Math.sign(dy))
 else if(!render&&Math.abs(dx)>38)go(target+Math.sign(dx))
 drag=null
}
stage.onpointercancel=()=>{drag=null}
addEventListener('resize',()=>{dirty=true})
motion.onchange=()=>{autoplay(false);dirty=true}
document.addEventListener('visibilitychange',()=>{if(document.hidden)autoplay(false)})
canvas.addEventListener('webglcontextlost',fallback)
requestAnimationFrame(frame)
try{
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:true})
 if(!gl)fallback()
 else {
   render=setup(canvas,gl)
   yaw=motion.matches?0:-.19
   render(0,yaw,0)
   stage.classList.add('live')
 }
}catch(err){console.warn('Using stills',err);fallback()}
