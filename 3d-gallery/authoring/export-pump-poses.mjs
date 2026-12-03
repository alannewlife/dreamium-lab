import fs from 'node:fs/promises';
import {GLTFLoader} from 'three-gallery/addons/loaders/GLTFLoader.js';import {GLTFExporter} from 'three-gallery/addons/exporters/GLTFExporter.js';import {AnimationMixer} from 'three-gallery';
globalThis.FileReader=class{async readAsArrayBuffer(blob){this.result=await blob.arrayBuffer();this.onloadend?.();}};
const b=await fs.readFile(new URL('../assets/pump-motion.glb',import.meta.url));const {scene,animations}=await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
const mixer=new AnimationMixer(scene);animations.forEach(c=>mixer.clipAction(c).play());
const out='.cache/gallery-intermediate';await fs.mkdir(out,{recursive:true});
for(const [pose,t,width] of [['assembled',1/24,8],['exploded',101/24,13.65]]){
 mixer.setTime(t);scene.updateMatrixWorld(true);
 const glb=await new GLTFExporter().parseAsync(scene,{binary:true,onlyVisible:true});await fs.writeFile(out+'/pump-'+pose+'.glb',Buffer.from(glb));
 await fs.writeFile(out+'/pump-'+pose+'.json',JSON.stringify({position:[9.1,6.4,13.6],target:[-.16,1.03,0],width}));
}
