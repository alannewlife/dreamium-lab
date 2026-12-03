import fs from 'node:fs/promises';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
import * as T from 'three-gallery';
import {GLTFExporter} from 'three-gallery/addons/exporters/GLTFExporter.js';
import {mergeGeometries} from 'three-gallery/addons/utils/BufferGeometryUtils.js';
import {createPhone} from '../src/phone.js';
import {createBuilding} from '../src/building.js';
const require=createRequire(import.meta.url);
try{
 const {createCanvas}=require('@napi-rs/canvas');
 globalThis.HTMLCanvasElement=createCanvas(1,1).constructor;
 globalThis.document={createElement(name){
  if(name!=='canvas')throw Error('Unsupported element: '+name);
  const canvas=createCanvas(1,1);
  Object.defineProperty(canvas,'data',{value:undefined});
  Object.defineProperty(canvas,'toBlob',{value:(cb,type)=>canvas.encode(type==='image/jpeg'?'jpeg':type==='image/webp'?'webp':'png').then(bytes=>cb(new Blob([bytes],{type})))});
  return canvas;
 }};
}catch(e){console.warn('Canvas not available:',e.message);}
globalThis.FileReader=class{async readAsArrayBuffer(blob){try{this.result=await blob.arrayBuffer();this.onloadend?.();}catch(e){this.onerror?.(e);}}};
function expandInstances(root){
 const nodes=[];root.traverse(o=>{if(o.isInstancedMesh)nodes.push(o)});
 const mat=new T.Matrix4();
 for(const o of nodes){
   const gs=[];for(let i=0;i<o.count;i++){o.getMatrixAt(i,mat);gs.push(o.geometry.clone().applyMatrix4(mat));}
   const geo=mergeGeometries(gs,false);gs.forEach(g=>g.dispose());if(!geo)throw Error('Unmerged '+o.name);
   const m=new T.Mesh(geo,o.material);m.name=o.name;m.position.copy(o.position);m.quaternion.copy(o.quaternion);m.scale.copy(o.scale);m.visible=o.visible;o.parent.add(m);o.removeFromParent();
 }
 return nodes.length;
}
const out=resolve(process.argv[2]||'.cache/gallery-intermediate');await fs.mkdir(out,{recursive:true});
for(const [name,create] of [['phone',createPhone],['building',createBuilding]]){
 const o=create(T);const merged=expandInstances(o.root);
 const scene=new T.Scene();scene.name=name;scene.add(o.root);
 for(const [pose,p] of [['assembled',0],['exploded',1]]){
  if(name==='phone')o.setAngle(132);
  o.apply(p);scene.updateMatrixWorld(true);
  const width=typeof o.width==='function'?o.width(p):o.camera.width;const cam={...o.camera,width};
  const glb=Buffer.from(await new GLTFExporter().parseAsync(scene,{binary:true,onlyVisible:true,maxTextureSize:1024,trs:false}));
  const json=JSON.parse(glb.subarray(20,20+glb.readUInt32LE(12)).toString());if(!json.meshes?.length)throw Error('Invalid GLB');
  if(globalThis.document&&!json.images?.length)throw Error(name+' canvas textures missing');
  await fs.writeFile(resolve(out,name+'-'+pose+'.glb'),glb);await fs.writeFile(resolve(out,name+'-'+pose+'.json'),JSON.stringify(cam));
  console.log(name,pose,json.meshes.length,merged,json.images?.length||0,glb.length,width);
 }
}
