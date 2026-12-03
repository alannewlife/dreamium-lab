import * as T from 'three-gallery';
import { GLTFLoader } from 'three-gallery/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three-gallery/addons/controls/OrbitControls.js';
const assets={phone:new URL('../assets/phone-blender.glb',import.meta.url).href,building:new URL('../assets/building-blender.glb',import.meta.url).href};
export function createBlenderPane(host){
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance'});
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.35));renderer.toneMapping=T.AgXToneMapping;renderer.toneMappingExposure=1.29;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
 host.appendChild(renderer.domElement);
 const scene=new T.Scene();renderer.setClearColor(0x000000,0);
 const camera=new T.OrthographicCamera(-1,1,1,-1,.05,230);
 const orbit=new OrbitControls(camera,renderer.domElement);orbit.enableDamping=true;orbit.dampingFactor=.14;orbit.minZoom=.6;orbit.maxZoom=3.2;orbit.enabled=true;
 const floor=new T.Mesh(new T.PlaneGeometry(230,230),new T.ShadowMaterial({opacity:.24}));floor.rotation.x=-Math.PI/2;floor.position.y=-.14;floor.receiveShadow=true;scene.add(floor);
 const ambient=new T.HemisphereLight('#edf3ff','#686064',2.05);scene.add(ambient);
 const light=new T.DirectionalLight('#ffead8',2.65);light.position.set(-3,8,6);light.castShadow=true;light.shadow.mapSize.set(1024,1024);Object.assign(light.shadow.camera,{left:-16,right:16,bottom:-16,top:16,near:.1,far:80});light.shadow.bias=-.00022;light.shadow.normalBias=.018;scene.add(light,light.target);
 for(const [c,p,xyz] of [['#c3dbff',2.7,[-4,8,-5]],['#e6faf8',1.1,[7,4,-2]]]){const l=new T.DirectionalLight(c,p);l.position.set(...xyz);scene.add(l);}
 const env=new T.Scene();env.background=new T.Color('#6f7b8a');
 for(const [xyz,sz,c,pow] of [[[-2,7,5],[7,5],'#ffeddf',3.2],[[-3,8,-5],[5,4],'#b6d2ff',2.8],[[7,5,-3],[3,5],'#e9fffb',1.5]]){
  const o=new T.Mesh(new T.PlaneGeometry(...sz),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(pow),side:T.DoubleSide}));o.position.set(...xyz);o.lookAt(0,0,0);env.add(o);
 }
 const pmrem=new T.PMREMGenerator(renderer);scene.environment=pmrem.fromScene(env,.024,.1,40).texture;scene.environmentIntensity=.83;pmrem.dispose();
 const loaded=new Map();let model=null,anim=null,pairs=[],byPart=new Map(),hitMeshes=[],serial=0,dirty=true,src=null,fitWidth=8,fitAspect=1.85,inSync=false,lastW=0,lastH=0;const meshToPart=new WeakMap(), format=host.parentElement;
 const renderPose=document.querySelector('#render-pose'),status=document.querySelector('#render-status');
 let onOrbit=()=>{},onPick=()=>{},lastPointer=null;
 const ray=new T.Raycaster(),pointer=new T.Vector2();
 function fit(){const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;const r=w/h,x=Math.max(fitWidth,fitWidth/fitAspect*r);Object.assign(camera,{left:-x/2,right:x/2,top:x/r/2,bottom:-x/r/2});camera.updateProjectionMatrix();if(lastW!==w||lastH!==h){renderer.setSize(w,h,false);lastW=w;lastH=h;}dirty=true;}
 new ResizeObserver(fit).observe(host);
 let driving=false;
 orbit.addEventListener('start',()=>driving=true);orbit.addEventListener('change',()=>{dirty=true;if(driving&&!inSync)onOrbit(camera,orbit.target);});orbit.addEventListener('end',()=>{driving=false;});
 renderer.domElement.addEventListener('pointerdown',e=>{lastPointer=[e.clientX,e.clientY];});
 renderer.domElement.addEventListener('pointerup',e=>{
  if(!lastPointer||Math.hypot(e.clientX-lastPointer[0],e.clientY-lastPointer[1])>6)return;const r=renderer.domElement.getBoundingClientRect();
  pointer.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);ray.setFromCamera(pointer,camera);
  const hit=ray.intersectObjects(hitMeshes,false).find(h=>{let o=h.object;while(o){if(!o.visible)return false;o=o.parent;}return true;});if(hit)onPick(meshToPart.get(hit.object));
 });
 function setView(other,target){inSync=true;camera.position.copy(other.position);camera.quaternion.copy(other.quaternion);camera.zoom=other.zoom;orbit.target.copy(target);orbit.update();camera.updateProjectionMatrix();inSync=false;dirty=true;}
 function collect(name,root){
  if(!root)return;const items=[];
  root.traverse(o=>{if(!o.isMesh)return;meshToPart.set(o,name);hitMeshes.push(o);const slots=(Array.isArray(o.material)?o.material:[o.material]).map(m=>{const x=m.clone();return {m:x,e:x.emissive?.clone(),i:x.emissiveIntensity};});o.material=Array.isArray(o.material)?slots.map(x=>x.m):slots[0].m;items.push(...slots);});
  byPart.set(name,items);
 }
 async function load(key,source){
  const ticket=++serial;src=source;if(model)scene.remove(model);model=null;anim=null;pairs=[];byPart=new Map();hitMeshes=[];
  format.dataset.state='loading';status.textContent='正在载入 Blender 模型…';floor.visible=!source.noFloor;
  try{
   if(!loaded.has(key))loaded.set(key,new GLTFLoader().loadAsync(assets[key]??new URL('../assets/pump-motion.glb',import.meta.url).href).catch(e=>{loaded.delete(key);throw e;}));
   const result=await loaded.get(key);if(ticket!==serial)return false;
   model=result.scene;scene.add(model);
   model.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;if(o.material?.isMeshBasicMaterial)o.castShadow=false;}});
   if(key==='pump'){
    for(const part of Object.keys(source.parts))collect(part,model.getObjectByName(part));
    anim=new T.AnimationMixer(model);for(const clip of result.animations)anim.clipAction(clip).play();
   }else{
    const path=new WeakMap();let i=0;source.root.traverse(o=>{const id='sync_'+i++;const target=model.getObjectByName(id);if(target){
     pairs.push([o,target]);path.set(o,target);
     // 玻璃、屏幕和镀层在两边更新；左侧保留 Blender 导出的网格及场景光照。
     if(key==='phone'&&o.isMesh&&target.isMesh&&o.material?.name?.match(/^(phone-|duo-screen)/)){
      const m=o.material.clone();
      if(m.isMeshPhysicalMaterial)m.roughness=Math.min(1,m.roughness+.018);
      target.material=m;
     }
    }});
    if(pairs.length!==i)throw Error('Blender scene mapping incomplete: '+pairs.length+'/'+i);
    for(const [part,group] of Object.entries(source.parts))collect(part,path.get(group));
   }
   ambient.intensity=key==='phone'?1.43:2.0;scene.environmentIntensity=key==='phone'?1.05:.86;
   format.dataset.state='ready';dirty=true;fit();return true;
  }catch(error){if(ticket===serial){format.dataset.state='error';status.textContent='Blender 模型暂未载入';console.error(error);}return false;}
 }
 function pose(p,w,caption,aspect=1.85){
  if(!model)return;fitWidth=w;fitAspect=aspect;renderPose.textContent=caption;
  if(anim)anim.setTime((1+100*p)/24);
  else for(const [from,to] of pairs){to.position.copy(from.position);to.quaternion.copy(from.quaternion);to.scale.copy(from.scale);to.visible=from.visible;}
  format.dataset.progress=Math.round(p*100);
  camera.updateProjectionMatrix();fit();dirty=true;
 }
 function select(part){
  for(const [name,slots] of byPart)for(const x of slots){if(x.e){x.m.emissive.copy(x.e);x.m.emissiveIntensity=x.i;if(name===part){x.m.emissive.lerp(new T.Color('#20b8a4'),.6);x.m.emissiveIntensity=Math.max(.62,x.i);}}}
  dirty=true;
 }
 function finish(night){if(!model)return;model.traverse(o=>{const list=Array.isArray(o.material)?o.material:[o.material];for(const m of list){if(m?.name.startsWith('phone-finish'))m.color.set(night?'#444f62':'#dce1e8');if(m?.name.startsWith('phone-shell'))m.color.set(night?'#273445':'#e6e2da');if(m?.name.startsWith('duo-screen'))m.color.set(night?'#92a9cb':'#ffffff');}});dirty=true;}
 function tick(){if(!model||!host.clientWidth)return;orbit.update();if(dirty){dirty=false;renderer.render(scene,camera);}}
 function clear(){++serial;if(model)scene.remove(model);model=null;format.dataset.state='loading';status.textContent='正在载入 Blender 模型…';}
 return {load,pose,setView,select,tick,finish,clear,onOrbit:f=>onOrbit=f,onPick:f=>onPick=f};
}
