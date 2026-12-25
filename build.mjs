import { build } from './villa.mjs'
import { build as bundle } from 'esbuild'
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
if(!process.argv.includes('--quick')){
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'sola-'))
 const {parts,blockers}=build()
 const vertices=[]
 for(const {g} of parts){
   const {normal,position}=g.attributes
   for(let i=0;i<position.array.length;i+=3)vertices.push(...position.array.subarray(i,i+3),...normal.array.subarray(i,i+3))
 }
 const bin=path.join(tmp,'bake')
 const cc=spawnSync('c++',['-O3','-std=c++17','-pthread','bake.cpp','-o',bin])
 if(cc.status!==0)throw Error(cc.stderr)
 const input=Buffer.concat([new Int32Array([blockers.length]),new Float32Array(blockers.flat()),new Int32Array([vertices.length/6]),new Float32Array(vertices)].map(a=>Buffer.from(a.buffer)))
 const result=spawnSync(bin,[],{input,maxBuffer:1e7})
 if(result.status!==0||result.stdout.length!==vertices.length/3)throw Error('Lighting bake failed')
 fs.writeFileSync('light.bin',result.stdout)
 console.log('Baked',vertices.length/6,'vertices')
 fs.rmSync(tmp,{recursive:true})
}
if(fs.existsSync('tour.mjs'))await bundle({entryPoints:['tour.mjs'],format:'iife',bundle:true,minify:true,outfile:'tour.js',loader:{'.bin':'binary'}})
