import fs from 'node:fs';
import assert from 'node:assert/strict';
import {GLTFLoader} from 'three-gallery/addons/loaders/GLTFLoader.js';
import {AnimationMixer} from 'three-gallery';
const b=fs.readFileSync(new URL('../assets/pump-motion.glb',import.meta.url));
const {scene,animations}=await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
const mover=new AnimationMixer(scene);animations.forEach(clip=>mover.clipAction(clip).play());
const targets={FanCover:-3.64,MotorFan:-3.11,Motor:-2.38,MotorEnd:-1.58,Coupling:-.81,Rotor:2.03,Seal:3.27,Cover:4.43};
assert.equal(animations.length,Object.keys(targets).length);
for(const [name,dx] of Object.entries(targets)){
 const o=scene.getObjectByName(name);assert(o);
 mover.setTime(1/24);assert(Math.abs(o.position.x)<.001);
 mover.setTime(55/24);assert(o.position.x/dx>0 && o.position.x/dx<1);
 mover.setTime(101/24);assert(Math.abs(o.position.x-dx)<.001);
 console.log(name, o.position.x.toFixed(2));
}
