import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import * as T from 'three'
import {sceneData,framing} from './scene.mjs'
import {stops} from './villa.mjs'

test('Lighting covers every vertex and all batch indices resolve',()=>{
 const batches=sceneData(fs.readFileSync('light.bin'))
 assert.equal(batches.length,6)
 for(const {pos,normal,type,rgb,indices} of batches){
   assert.equal(pos.length,normal.length)
   assert.equal(type.length*3,rgb.length)
   assert.equal(indices.length%3,0)
   assert.ok(indices.every(i=>i>=0&&i<type.length))
   assert.ok(rgb.every(Number.isFinite))
   assert.ok(pos.every(Number.isFinite))
 }
})
test('Each chapter has an in-frame focus point and fallback',()=>{
 for(const [i,stop] of stops.entries()){
   assert.ok(fs.statSync('view-'+i+'.jpg').size>5000)
   for(const ratio of [.46,1,1.6,2.2]){
     const cam=new T.PerspectiveCamera(45,ratio,.055,115)
     framing(cam,...stop,ratio,ratio<.8?.15:0)
     const focus=new T.Vector3(...stop[1]).project(cam)
     assert.ok(Math.abs(focus.x)<.01&&Math.abs(focus.y)<.4&&focus.z<1)
   }
 }
})
