import test from 'node:test'
import assert from 'node:assert/strict'
import {decodeFolderLayout,fromFolderRatio,nearestFolderPoint,toFolderRatio} from './folder-layout.js'

test('restores free placement proportionally after resizing; clamps both axes',()=>{
 const saved=toFolderRatio({x:350,y:125},{x:700,y:250})
 assert.deepEqual(fromFolderRatio(saved,{x:500,y:220}),{x:250,y:110})
 assert.deepEqual(toFolderRatio({x:-30,y:500},{x:0,y:250}),{x:0,y:1})
})
test('rejects malformed placement data without affecting the defaults',()=>{
 assert.deepEqual([...decodeFolderLayout('{"gps":{"x":-1,"y":3},"bad":{"x":"1","y":1}}')],[['gps',{x:0,y:1}]])
 assert.equal(decodeFolderLayout('{broken').size,0)
})
test('keeps a folder inside its desktop without covering another folder',()=>{
 const fixed=[{x:40,y:20,width:25,height:30}]
 const size={width:20,height:30}
 assert.deepEqual(nearestFolderPoint({x:45,y:45},{x:70,y:70},size,fixed),{x:45,y:51})
 assert.deepEqual(nearestFolderPoint({x:200,y:200},{x:70,y:70},size,fixed),{x:70,y:70})
 assert.equal(nearestFolderPoint({x:0,y:0},{x:0,y:0},size,[{x:0,y:0,...size}]),null)
})
