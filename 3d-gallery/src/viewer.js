import * as T from 'three-gallery';
import { GLTFLoader } from 'three-gallery/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three-gallery/addons/controls/OrbitControls.js';
import { createPhone } from './phone.js';
import { createBuilding } from './building.js';
import { createBlenderPane } from './live_blender.js';

const $=s=>document.querySelector(s);
const stage=$('#stage'),status=$('#status'),poster=$('#poster'), reset=$('#reset'),parts=$('#parts'),desc=$('#description');
const play=$('#play'), scrub=$('#scrub'), percent=$('#percent'), back=$('#back'), finish=$('#finish'), fold=$('#fold'), degrees=$('#degrees'), startButton=$('#assembly'), endButton=$('#explosion');
const tabs=[...document.querySelectorAll('[data-scene]')];
const panes=$('.panes'), viewButtons=[...document.querySelectorAll('.views button')];
let viewMode=matchMedia('(max-width: 710px)').matches?'three':'compare',viewChanged=()=>{};
function setView(name){viewMode=name;panes.dataset.view=name;viewButtons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===name)));viewChanged();}
viewButtons.forEach(b=>b.onclick=()=>setView(b.dataset.view));setView(viewMode);
function poseCaption(name,p){return p<.005?modes[name].before:p>=.995?modes[name].after:Math.round(p*100)+'%';}
const presetBtns=[...document.querySelectorAll('[data-preset]')];
const resetBlender=$('#reset-blender'), floorSelect=$('#building-floor'), floorWrap=$('#floor-wrap');
const ui=[play,scrub,startButton,endButton,reset,resetBlender,back,finish,fold,floorSelect];
const modes={
 pump:{title:'工业泵',badge:'工业设备 / 离心泵',desc:'原 Blender 动画。电机、联轴器和泵头沿主轴向两端拆开。',play:'播放拆解',replay:'重播拆解',before:'装配',after:'完全拆开',slider:'拆解进度',hint:'点选零件查看说明',width:null},
 phone:{title:'iPhone Duo 外观研究',badge:'消费电子 / 双屏折叠',desc:'按 Apple 官网尺寸和外观自建；用横向整屏、抛光边框和双摄细节呈现。',play:'播放拆件',replay:'重播拆件',before:'装配',after:'完全拉开',slider:'拆件进度',hint:'点「完全拉开」，内屏、中框、主板和背壳分层排开；可点后摄看镀层与镜片。'},
 building:{title:'办公建筑',badge:'建筑 / transcosmos 办公楼外观参考',desc:'按照片重建银灰面板、退台和顶部标志，内部是示意设计。',play:'播放剖切',replay:'重播剖切',before:'完整外观',after:'看内部',slider:'剖切进度',hint:'切到内部，查看楼层布局'}
};
const pumpLabels={FanCover:['电机后端罩','保护内部风扇'],MotorFan:['电机风扇','为电机散热'],Motor:['电机','带动驱动轴旋转'],MotorEnd:['电机前端盖','位于电机与联轴器之间'],Coupling:['联轴器','连接电机和泵轴'],Body:['泵体','容纳叶轮并引导流体'],Rotor:['叶轮','将液体甩向外缘'],Seal:['密封垫','密封泵体与前盖的接合面'],Cover:['前盖','连接轴向进口']};
async function createPump(){
 const {scene:root,animations}=await new GLTFLoader().loadAsync(new URL('../assets/pump-motion.glb',import.meta.url).href);
 if(animations.length!==8) throw Error('Blender animation tracks missing');
 const mixer=new T.AnimationMixer(root);
 for(const clip of animations)mixer.clipAction(clip).play();
 const parts=Object.fromEntries(Object.keys(pumpLabels).map(n=>[n,root.getObjectByName(n)]));
 return {root,parts,labels:pumpLabels,apply:p=>mixer.setTime((1+100*p)/24),camera:{position:[9.1,6.4,13.6],target:[-.16,1.03,0],width:8},width:p=>8+5.65*p,duration:4.17};
}
const getKey=()=>Object.hasOwn(modes,location.hash.slice(1))?location.hash.slice(1):'pump';
function credit(key){
 const root=$('#credit');root.replaceChildren();root.classList.toggle('duo-credit',key==='phone');
 if(key==='pump'){const b=document.createElement('button');b.textContent='另看 Blender 离线渲染';b.onclick=()=>$('#poster-dialog').showModal();root.append(b);}
 if(key==='phone'){
  const specs=document.createElement('div');specs.className='duo-spec';specs.textContent='展开 164.6 × 117.8 mm · 厚 5.2 mm。模型与屏幕重建，内部为示意。';root.append(specs);
  for(const [label,href] of [['Apple 规格','https://www.apple.com/iphone-duo/specs/'],['Apple 官方 AR','https://www.apple.com/105/media/us/iphone-duo/2026/9305e4b9-72d9-4c05-9381-b572adadd5e5/ar/iPhone_Duo_e-sim_Star-White_Variant.usdz'],['互动参考','https://www.t5t6.com/s/iphone-duo-3d-ewjdzkmhv8/']]){
   const a=document.createElement('a');a.href=href;a.target='_blank';a.rel='noopener noreferrer';a.textContent=label;root.append(a);
  }
 }
 if(key==='building')root.textContent='可逐层查看。外观参考照片，内部布局为创作示意。';
}
function showMode(key){
 const md=modes[key];tabs.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.scene===key)));
 stage.dataset.scene=key;$('#badge').textContent='Three.js · 实时 3D';$('#scene-title').textContent=md.title;desc.textContent=md.desc;
 play.textContent=md.play;startButton.textContent=md.before;endButton.textContent=md.after;$('#scrub-label').textContent=md.slider;$('#detail').textContent=md.hint;
 $('#selected').textContent='';parts.replaceChildren();$('.phone-presets').hidden=key!=='phone';floorWrap.hidden=key!=='building';floorSelect.replaceChildren();credit(key);
}

function run(){
 const blender=createBlenderPane($('#render-canvas'));
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.13;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
 stage.append(renderer.domElement);
 const scene=new T.Scene();renderer.setClearColor(0x000000,0);
 const camera=new T.OrthographicCamera(-1,1,1,-1,.05,230),orbit=new OrbitControls(camera,renderer.domElement);
 orbit.enableDamping=true;orbit.dampingFactor=.14;orbit.minZoom=.6;orbit.maxZoom=3.2;
 const floor=new T.Mesh(new T.PlaneGeometry(230,230),new T.ShadowMaterial({opacity:.27}));floor.rotation.x=-Math.PI/2;floor.position.y=-.14;floor.receiveShadow=true;scene.add(floor);
 const room=new T.HemisphereLight('#e7efff','#887c79',1.86);scene.add(room);
 const key=new T.DirectionalLight('#fff1df',2.65);key.position.set(2,7,5);key.castShadow=true;key.shadow.mapSize.set(1024,1024);Object.assign(key.shadow.camera,{left:-16,right:16,bottom:-16,top:16,near:.1,far:80});key.shadow.bias=-.0003;key.shadow.normalBias=.022;
 scene.add(key,key.target);
 for(const [c,p,xyz] of [['#c9eaff',2.25,[-4,8,-5]],['#f0fbff',1.1,[7,4,-2]]]){
  const l=new T.DirectionalLight(c,p);l.position.set(...xyz);scene.add(l);
 }
 const env=new T.Scene();env.background=new T.Color('#677581');
 for(const [xyz,sz,c,intensity] of [[[1,6,4.3],[6,5],'#fff4e6',3.3],[[-2.7,6.5,-3.4],[5,4],'#b5d6ff',3.0],[[5.7,3.6,-1.7],[3,5],'#e5f3ff',1.35]]){
  const o=new T.Mesh(new T.PlaneGeometry(...sz),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(intensity),side:T.DoubleSide}));o.position.set(...xyz);o.lookAt(0,0,0);env.add(o);
 }
 const pmrem=new T.PMREMGenerator(renderer);scene.environment=pmrem.fromScene(env,.024,.1,30).texture;scene.environmentIntensity=.8;pmrem.dispose();

 let active=null,keyName=null,token=0,progress=0,foldValue=132,playing=false,last=0,reverse=false,dark=false,dirty=true,selected='',hitMeshes=[],lookup=new WeakMap(),lastPointer=null,floorIndex=null,fromBlender=false,leftReady=false,preset=null,phoneLift=0,returnAngle=null;
 const cache=new Map(),ray=new T.Raycaster(),pointer=new T.Vector2();
 const factories={pump:createPump,phone:()=>createPhone(T),building:()=>createBuilding(T)};

 function fit(){
  if(!active)return;
  const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;const ratio=w/h;
  const base=framingWidth(),wide=Math.max(base,base/(active.maxAspect??1.85)*ratio),tall=wide/ratio;
  Object.assign(camera,{left:-wide/2,right:wide/2,top:tall/2,bottom:-tall/2});
  camera.updateProjectionMatrix();dirty=true;
 }
 function framingWidth(){return preset?.width||(floorIndex!==null&&active.floorView?.(floorIndex)?.width)||(typeof active.width==='function'?active.width(progress):active.camera.width)||9;}
 function syncBlender(){if(active&&leftReady){blender.pose(progress,framingWidth(),floorIndex!==null?active.floorNames[floorIndex]:poseCaption(keyName,progress),active.maxAspect);}}
 function view(isBack=false){
  preset=null;presetBtns.forEach(b=>b.setAttribute('aria-pressed','false'));
  const cfg=(floorIndex!==null&&active.floorView?.(floorIndex))||active.camera;reverse=isBack;
  let loc=cfg.position, dest=cfg.target;
  if(reverse){
   if(active.cameraBack?.position){loc=active.cameraBack.position;dest=active.cameraBack.target??cfg.target;}
   else loc=[2*dest[0]-loc[0],loc[1],2*dest[2]-loc[2]];
  }
  camera.position.set(...loc);camera.position.y+=phoneLift;camera.zoom=1;orbit.target.set(...dest);orbit.target.y+=phoneLift;orbit.update();fit();back.textContent=reverse?'看正面':'看背面';stage.dataset.view=reverse?'back':'reset';blender.setView(camera,orbit.target);
 }
 new ResizeObserver(()=>{const w=stage.clientWidth,h=stage.clientHeight;if(w&&h){renderer.setSize(w,h,false);fit();}}).observe(stage);
 orbit.addEventListener('change',()=>{dirty=true;if(!fromBlender&&leftReady)blender.setView(camera,orbit.target);});orbit.addEventListener('start',()=>stage.dataset.view='moved');
 blender.onOrbit((cam,target)=>{fromBlender=true;camera.position.copy(cam.position);camera.quaternion.copy(cam.quaternion);camera.zoom=cam.zoom;orbit.target.copy(target);orbit.update();camera.updateProjectionMatrix();fromBlender=false;dirty=true;});
 blender.onPick(name=>{if(name)select(name);});
 function update(v){
  if(!active)return;
  progress=T.MathUtils.clamp(v,0,1);active.apply(progress);
  const lift=active.centerLift?.(progress)??0, shift=lift-phoneLift;phoneLift=lift;
  if(shift&&!preset){camera.position.y+=shift;orbit.target.y+=shift;orbit.update();}
  const n=Math.round(100*progress);scrub.value=n;percent.value=n+'%';stage.dataset.progress=n;
  // Blender keyframe probes: when verifying this page, observe the actual group positions.
  if(keyName==='pump'){stage.dataset.rear=active.parts.FanCover.position.x.toFixed(3);stage.dataset.rotor=active.parts.Rotor.position.x.toFixed(3);}
  fit();syncBlender();
 }
 function playback(v){playing=v;last=0;play.textContent=v?'暂停':(progress>=1?modes[keyName||'pump'].replay:modes[keyName||'pump'].play);play.setAttribute('aria-pressed',String(v));}
 viewChanged=()=>{for(const b of [play,back,finish,fold,reset,resetBlender])b.disabled=!active;dirty=true;};
 function setFold(v){
  if(!active||!active.fold)return;
  foldValue=+v;fold.value=foldValue;degrees.value=foldValue+'°';stage.dataset.angle=foldValue;active.fold(foldValue/180);dirty=true;syncBlender();
 }
 function select(name){
  if(!active)return;
  selected=selected===name?'':name;
  const copy=active.labels[selected];
  $('#selected').textContent=copy?.[0]||'';
  $('#detail').textContent=copy?.[1]||modes[keyName].hint;
  let button=null;for(const b of parts.children){const on=b.dataset.part===selected;b.setAttribute('aria-pressed',String(on));if(on)button=b;}
  if(button&&parts.clientWidth<parts.scrollWidth){const x=button.offsetLeft-parts.offsetLeft;if(x+button.offsetWidth>parts.scrollLeft+parts.clientWidth||x<parts.scrollLeft)parts.scrollLeft=x;}
  for(const o of hitMeshes){const bag=lookup.get(o);for(const q of bag.mats){if(q.m.emissive){q.m.emissive.copy(q.e);q.m.emissiveIntensity=q.i;if(bag.label===selected){q.m.emissive.lerp(new T.Color('#20b8a4'),.6);q.m.emissiveIntensity=Math.max(.62,q.i);}}}}
  if(selected&&keyName==='building'){const target=({lobby:[0],restrooms:[1,5],focusPods:[2],service:[3,6],pantry:[4],offices:[1,2,3,4,5],meeting:[2,3,5],lounge:[4,5,6]})[selected];if(target&&!target.includes(floorIndex))selectFloor(target[0]);if(!target&&floorIndex!==null)selectFloor(null);}
  stage.dataset.part=selected;blender.select(selected);dirty=true;
 }
 function prepParts(s){
  lookup=new WeakMap();hitMeshes=[];
  s.root.traverse(o=>{if(o.isMesh&&!o.userData?.noShadow){o.castShadow=true;o.receiveShadow=true;}});
  for(const [name,p] of Object.entries(s.parts)){
   if(!p)continue;
   p.traverse(o=>{if(!o.isMesh)return;
    if(!o.userData.galleryOriginal){const original=Array.isArray(o.material)?o.material:[o.material];o.material=Array.isArray(o.material)?original.map(m=>m.clone()):original[0].clone();o.userData.galleryOriginal=(Array.isArray(o.material)?o.material:[o.material]).map(m=>({m,e:m.emissive?.clone(),i:m.emissiveIntensity}));}
    hitMeshes.push(o);lookup.set(o,{label:name,mats:o.userData.galleryOriginal});
   });
   const label=s.labels[name];if(!label)continue;
   const b=document.createElement('button');b.dataset.part=name;b.textContent=label[0];b.setAttribute('aria-pressed','false');b.title=label[1];b.onclick=()=>select(name);parts.append(b);
  }
 }
 async function show(name){
  if(name===keyName&&active)return;
  const tag=++token;const old=active;playback(false);progress=0;selected='';dark=false;preset=null;phoneLift=0;returnAngle=null;keyName=name;active=null;floorIndex=null;leftReady=false;blender.clear();
  if(old)scene.remove(old.root);
  delete stage.dataset.rear;delete stage.dataset.rotor;delete stage.dataset.angle;delete stage.dataset.part;delete stage.dataset.finish;delete stage.dataset.floor;
  showMode(name);poster.hidden=name!=='pump';renderer.domElement.style.visibility='hidden';
  stage.dataset.state='loading';status.textContent='正在载入 3D 模型…';ui.forEach(b=>b.disabled=true);
  back.hidden=finish.hidden=$('#fold-wrap').hidden=name!=='phone';scrub.value=0;percent.value='0%';
  try{
   if(!cache.has(name)){cache.set(name,Promise.resolve().then(factories[name]).catch(e=>{cache.delete(name);throw e;}));}
   const candidate=await cache.get(name);if(tag!==token)return;
   active=candidate;scene.add(active.root);room.intensity=name==='phone'?1.42:1.94;scene.environmentIntensity=name==='phone'?1.04:.84;floor.visible=!active.noFloor;
   prepParts(active);if(active.floorNames){floorSelect.add(new Option('整栋建筑',''));active.floorNames.forEach((n,i)=>floorSelect.add(new Option(n,String(i))));}view(false);update(0);if(active.fold){setFold(foldValue);dark=false;active.setFinish?.('light');finish.textContent='夜空色';}
   back.hidden=name!=='phone';finish.hidden=!active.setFinish;$('#fold-wrap').hidden=!active.fold;ui.forEach(b=>b.disabled=false);viewChanged();
   renderer.domElement.style.visibility='';stage.dataset.state='ready';dirty=true;
   void blender.load(name,active).then(ok=>{if(!ok||tag!==token)return;leftReady=true;blender.setView(camera,orbit.target);syncBlender();blender.select(selected);blender.finish(dark);});
  }catch(error){if(tag!==token)return;status.textContent=name==='pump'?'模型未能加载，当前为 Blender 渲染图。':'模型暂未加载，请切换场景后重试。';stage.dataset.state='error';console.error(error);}
 }
 for(const b of tabs)b.onclick=()=>{history.replaceState(null,'','#'+b.dataset.scene);show(b.dataset.scene);};
 addEventListener('hashchange',()=>show(getKey()));
 $('.brand').onclick=e=>{e.preventDefault();history.replaceState(null,'','#pump');show('pump');};
 function beginSpread(){
  if(active?.explodedAngle!==undefined&&returnAngle===null){returnAngle=foldValue;setFold(active.explodedAngle);}
 }
 function returnAssembled(){
  update(0);if(returnAngle!==null){const old=returnAngle;returnAngle=null;setFold(old);}
 }
 play.onclick=()=>{if(preset)view(false);if(playing){playback(false);return;}if(floorIndex!==null)selectFloor(null);if(progress>=1)update(0);if(progress<=.01)beginSpread();playback(true);};
 scrub.oninput=()=>{if(preset)view(false);playback(false);const v=+scrub.value/100;if(v===0){returnAssembled();}else{if(progress===0)beginSpread();update(v);}playback(false);};
 function selectFloor(level){if(!active?.setFloor)return;playback(false);floorIndex=level;active.setFloor(level);floorSelect.value=level===null?'':String(level);stage.dataset.floor=level===null?'all':String(level+1);view(false);syncBlender();}
 floorSelect.onchange=()=>selectFloor(floorSelect.value===''?null:Number(floorSelect.value));
 startButton.onclick=()=>{if(preset)view(false);if(floorIndex!==null)selectFloor(null);returnAssembled();playback(false);};endButton.onclick=()=>{
  // 手机全拆是总览入口，不能继承滚轮、捏合或拖拽留下的近景。
  if(preset||keyName==='phone')view(false);
  if(floorIndex!==null)selectFloor(null);
  beginSpread();update(1);playback(false);
 };
 reset.onclick=resetBlender.onclick=()=>view(false);back.onclick=()=>view(!reverse);fold.oninput=()=>{returnAngle=null;setFold(fold.value);};
 for(const b of presetBtns)b.onclick=()=>{
  const next=active?.presets?.[b.dataset.preset];if(!next)return;
  playback(false);returnAngle=null;update(0);setFold(next.angle);
  preset=next;reverse=b.dataset.preset==='camera'||b.dataset.preset==='hinge';
  presetBtns.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
  camera.position.set(...next.position);camera.zoom=1;orbit.target.set(...next.target);orbit.update();fit();
  back.textContent=reverse?'看正面':'看背面';stage.dataset.view=b.dataset.preset;blender.setView(camera,orbit.target);syncBlender();
 };
 finish.onclick=()=>{dark=!dark;active.setFinish?.(dark?'dark':'light');finish.textContent=dark?'星光白':'夜空色';stage.dataset.finish=dark?'dark':'light';dirty=true;blender.finish(dark);};
 renderer.domElement.addEventListener('pointerdown',e=>{lastPointer=[e.clientX,e.clientY];});
 renderer.domElement.addEventListener('pointerup',e=>{
  if(!active||!lastPointer||Math.hypot(e.clientX-lastPointer[0],e.clientY-lastPointer[1])>6)return;
  const r=renderer.domElement.getBoundingClientRect();pointer.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);
  ray.setFromCamera(pointer,camera);const hit=ray.intersectObjects(hitMeshes,false).find(h=>{let o=h.object;while(o){if(!o.visible)return false;o=o.parent;}return true;});
  if(hit)select(lookup.get(hit.object).label);
 });
 renderer.setAnimationLoop(t=>{if(playing&&active){const dt=last?(t-last)/1000:0;last=t;update(progress+dt/(active.duration??3.4));if(progress>=1)playback(false);}orbit.update();if(dirty&&active&&viewMode!=='blender'){dirty=false;renderer.render(scene,camera);}if(leftReady&&viewMode!=='three')blender.tick();});
 show(getKey());
}
try{run();}catch(error){showMode('pump');status.textContent='此浏览器未能启用 3D。可以查看工业泵静态图。';stage.dataset.state='fallback';console.error(error);}
