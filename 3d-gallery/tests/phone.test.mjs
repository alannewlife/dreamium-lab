import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import * as T from 'three-gallery'
import { createPhone } from '../src/phone.js'

const getBox = object => new T.Box3().setFromObject(object)
const center = object => getBox(object).getCenter(new T.Vector3())

test('手机完全拉开时按上下及左右分层，前后也有间距', () => {
  const phone = createPhone(T)
  const { parts, root } = phone
  phone.setAngle(phone.explodedAngle)
  phone.apply(1)
  root.updateMatrixWorld(true)
  const a = center(parts.LeftScreen), b = center(parts.LeftMid)
  const c = center(parts.Battery), d = center(parts.RearCover)
  const e = center(parts.RightScreen), f = center(parts.Logic)
  assert.ok(a.y-b.y>2.75 && c.y-d.y>3)
  assert.ok(b.x-c.x>2.5 && f.x-e.x>2.5)
  assert.ok(a.z-d.z>2.4)
  assert.ok(getBox(parts.RearCover).min.y>-.14)
  assert.ok(getBox(parts.Camera).min.y>-.14)
})

test('手机从合拢到展开，以及拆解状态，都落在默认相机取景内', () => {
  const phone = createPhone(T)
  for (const [angle,p] of [[0,0],[132,0],[180,0],[45,.4],[172,1],[0,1]]) {
    phone.setAngle(angle);phone.apply(p)
    phone.root.updateMatrixWorld(true)
    for (const aspect of [.65,1.43,2.4]) {
      const width=Math.max(phone.width(p),phone.width(p)/phone.maxAspect*aspect)
      const height=width/aspect
      const camera=new T.OrthographicCamera(-width/2,width/2,height/2,-height/2,.05,230)
      const lift=phone.centerLift(p)
      camera.position.set(...phone.camera.position);camera.position.y+=lift
      const target=new T.Vector3(...phone.camera.target);target.y+=lift
      camera.lookAt(target);camera.updateMatrixWorld(true)
      const v=new T.Vector3()
      let max=0
      phone.root.traverseVisible(mesh=>{
        if(!mesh.isMesh)return
        const positions=mesh.geometry.getAttribute('position')
        for(let i=0;i<positions.count;i++){
          v.fromBufferAttribute(positions,i).applyMatrix4(mesh.matrixWorld).project(camera)
          max=Math.max(max,Math.abs(v.x),Math.abs(v.y))
        }
      })
      assert.ok(max<.985,`视角 ${angle}°、拆解 ${p}、画幅 ${aspect} 的边界 ${max}`)
    }
  }
})

test('新材质和拆解控制保留 Blender 导出节点对位', () => {
  const glb=fs.readFileSync(new URL('../assets/phone-blender.glb',import.meta.url))
  const json=JSON.parse(glb.subarray(20,20+glb.readUInt32LE(12)))
  const names=new Set(json.nodes.map(o=>o.name))
  const phone=createPhone(T)
  let i=0
  phone.root.traverse(()=>assert.ok(names.has('sync_'+i++)))
  assert.equal(i,[...names].filter(n=>n.startsWith('sync_')).length)
  phone.setAngle(180)
  assert.equal(phone.root.getObjectByName('ContinuousDisplay').visible,true)
  phone.apply(1)
  assert.equal(phone.root.getObjectByName('ContinuousDisplay').visible,false)
})
