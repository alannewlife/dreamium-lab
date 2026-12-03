import fs from 'node:fs/promises';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
import * as T from 'three-gallery';
import {GLTFExporter} from 'three-gallery/addons/exporters/GLTFExporter.js';
import {mergeGeometries} from 'three-gallery/addons/utils/BufferGeometryUtils.js';
import {createPhone} from '../src/phone.js';
import {createBuilding} from '../src/building.js';
const require=createRequire(import.meta.url);
const {createCanvas}=require('@napi-rs/canvas');
globalThis.HTMLCanvasElement=createCanvas(1,1).constructor;
globalThis.document={createElement(name){
 if(name!=='canvas')throw Error('Unsupported element: '+name);
 const canvas=createCanvas(1,1);
 Object.defineProperty(canvas,'data',{value:undefined});
 Object.defineProperty(canvas,'toBlob',{value:(cb,type)=>canvas.encode(type==='image/jpeg'?'jpeg':type==='image/webp'?'webp':'png').then(bytes=>cb(new Blob([bytes],{type})))});
 return canvas;
}};
globalThis.FileReader=class{async readAsArrayBuffer(blob){try{this.result=await blob.arrayBuffer();this.onloadend?.();}catch(e){this.onerror?.(e);}}};
function unfold(root){
 const nodes=[];root.traverse(o=>{if(o.isInstancedMesh)nodes.push(o)});
 const mat=new T.Matrix4();
 for(const o of nodes){
  const gs=[];for(let i=0;i<o.count;i++){o.getMatrixAt(i,mat);gs.push(o.geometry.clone().applyMatrix4(mat));}
  const geo=mergeGeometries(gs,false);gs.forEach(g=>g.dispose());if(!geo)throw Error('Unmerged '+o.name);
  const m=new T.Mesh(geo,o.material);m.name=o.name;m.position.copy(o.position);m.quaternion.copy(o.quaternion);m.scale.copy(o.scale);
  o.parent.add(m);o.removeFromParent();
 }
}
const out=resolve(process.argv[2]||'.cache/gallery-intermediate');await fs.mkdir(out,{recursive:true});
for(const [name,create] of [['phone',createPhone],['building',createBuilding]]){
 if(process.argv[3]&&process.argv[3]!==name)continue;
 const source=create(T); if(name==='phone')source.setAngle(132);source.apply(0);
 let i=0;source.root.traverse(o=>{o.name='sync_'+i++;o.visible=true;});
 unfold(source.root);
 const scene=new T.Scene();scene.add(source.root);scene.updateMatrixWorld(true);
 const arr=await new GLTFExporter().parseAsync(scene,{binary:true,onlyVisible:false,maxTextureSize:1024,trs:true});
 await fs.writeFile(resolve(out,name+'-bridge.glb'),Buffer.from(arr));console.log(name,i,arr.byteLength);
}
