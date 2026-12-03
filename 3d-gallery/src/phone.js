export function createPhone(T){
 const root=new T.Group(), left=new T.Group(), right=new T.Group(), hinge=new T.Group();
 root.add(left,right,hinge);
 const mm=3.76/117.8, h=117.8*mm, w=(164.6*mm-.062)/2, cy=1.99, frameDepth=5.2*mm;
 const part=(p,n)=>{const g=new T.Group();g.name=n;p.add(g);return g};
 const parts={Hinge:hinge};
 const mat=(c,m=.57,r=.32)=>new T.MeshStandardMaterial({color:c,metalness:m,roughness:r});
 const coated=(name,color,metalness,roughness,clearcoat,extra={})=>new T.MeshPhysicalMaterial({name,color,metalness,roughness,clearcoat,clearcoatRoughness:.11,...extra});
 const finish=coated('phone-finish','#dce1e8',.91,.203,.32),
  pearl=coated('phone-shell','#e6e2da',.25,.36,.42),
  dark=mat('#282b31',.51,.38),carbon=mat('#1b2029',.14,.52),gasket=mat('#06070a',.03,.37),
  lens=coated('phone-optics','#202536',.25,.095,1,{iridescence:.32,iridescenceIOR:1.45,iridescenceThicknessRange:[180,380]}),
  glass=coated('phone-camera-glass','#101512',.1,.13,.95,{specularIntensity:1}),
  board=coated('phone-board','#183d37',.36,.41,.26),
  steel=coated('phone-machined','#b3bdce',.83,.26,.27,{anisotropy:.42,anisotropyRotation:.45}),
  gold=mat('#c59e61',.70,.39),blue=coated('phone-optical-glint','#5a786f',.43,.125,.59);
 const plane=(width,height,r)=>{
  const x=-width/2,y=-height/2,xx=-x,yy=-y,s=new T.Shape();
  s.moveTo(x+r,y);s.lineTo(xx-r,y);s.quadraticCurveTo(xx,y,xx,y+r);s.lineTo(xx,yy-r);s.quadraticCurveTo(xx,yy,xx-r,yy);s.lineTo(x+r,yy);s.quadraticCurveTo(x,yy,x,yy-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s;
 };
 function mesh(p,g,m,x,y,z){const o=new T.Mesh(g,m);o.position.set(x,y,z);p.add(o);return o;}
 function rect(p,ww,hh,dd,rr,m,x=0,y=0,z=0){
  const b=Math.min(.027,dd*.18),g=new T.ExtrudeGeometry(plane(ww-2*b,hh-2*b,rr),{depth:dd-2*b,steps:1,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:3,curveSegments:9});
  g.translate(0,0,-(dd-2*b)/2);return mesh(p,g,m,x,y,z);
 }
 function box(p,ww,hh,dd,m,x,y,z){return mesh(p,new T.BoxGeometry(ww,hh,dd),m,x,y,z);}
 function circle(p,r,d,m,x,y,z,n=40){const o=mesh(p,new T.CylinderGeometry(r,r,d,n),m,x,y,z);o.rotation.x=Math.PI/2;return o;}
 const flag=(ctx,color,x,y,r)=>{ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();};
 function wallpaper(outer=false){
  if(typeof document==='undefined')return null;
  const c=document.createElement('canvas');c.width=outer?620:1400;c.height=1000;const a=c.getContext('2d');if(!a)return null;const W=c.width,H=c.height;
  const sky=a.createLinearGradient(0,0,0,H*.70);sky.addColorStop(0,'#5d879f');sky.addColorStop(.56,'#adc1c6');sky.addColorStop(1,'#f1cba4');a.fillStyle=sky;a.fillRect(0,0,W,H);
  const sun=a.createRadialGradient(W*.72,H*.46,1,W*.72,H*.46,W*.25);sun.addColorStop(0,'rgba(252,226,181,.42)');sun.addColorStop(1,'rgba(252,226,181,0)');a.fillStyle=sun;a.fillRect(0,0,W,H);
  for(let layer=0;layer<6;layer++){
   const colors=[['#b0a499','#d1af8a'],['#8b8074','#a69077'],['#756963','#91806d'],['#af977c','#c8a782'],['#c1a385','#dec3a3'],['#ae8c6c','#d4ae87']][layer];
   const base=H*(.52+layer*.067), amp=(layer<3?47:28)*(1+layer*.02), gr=a.createLinearGradient(0,base-60,0,H);
   gr.addColorStop(0,colors[0]);gr.addColorStop(1,colors[1]);a.beginPath();
   for(let x=0;x<=W;x+=4){const q=x/W, wave=Math.sin(q*7.3+layer*.93)+.43*Math.sin(q*(layer<3?28:14)+layer*1.14)+.15*Math.sin(q*52+layer*2.1);const texture=layer<3?Math.sin(q*119+layer)*1.6+Math.sin(q*273+layer*4)*.88:Math.sin(q*163+layer)*.38;const y=base+amp*wave+x*.015+texture;x?a.lineTo(x,y):a.moveTo(x,y);}
   a.lineTo(W,H);a.lineTo(0,H);a.closePath();a.fillStyle=gr;a.fill();
  }
  // 固定随机种子加一点砂粒；同一张图切成左右两半，展开时纹理能接上。
  let seed=1821;
  const grain=a.getImageData(0,0,W,H),d=grain.data;
  for(let i=0;i<d.length;i+=4){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const n=((seed>>>27)-15)*.28;
   d[i]+=n;d[i+1]+=n;d[i+2]+=n;}
  a.putImageData(grain,0,0);
  a.textAlign='center';a.fillStyle='rgba(255,250,238,.93)';a.font='550 '+(outer?'32':'31')+'px sans-serif';a.fillText('星期三 · 9月9日',W/2,H*.136);
  a.font='700 '+(outer?'134':'148')+'px sans-serif';a.fillText('9:41',W/2,H*.325);
  for(const x of [W*.12,W*.88])flag(a,'rgba(20,26,30,.34)',x,H*.905,outer?27:26);
  a.fillStyle='rgba(255,255,255,.88)';a.fillRect(W*.40,H*.976,W*.20,6);return c;
 }
 const wide=wallpaper(),outside=wallpaper(true);
 function makeTexture(source,section){
  if(!source)return null;
  if(section!==null){const c=document.createElement('canvas');c.width=source.width/2;c.height=source.height;const a=c.getContext('2d');a.drawImage(source,section*c.width,0,c.width,c.height,0,0,c.width,c.height);source=c;}
  const t=new T.CanvasTexture(source);t.colorSpace=T.SRGBColorSpace;return t;
 }
 const texL=makeTexture(wide,0),texR=makeTexture(wide,1),texO=makeTexture(outside,null),texWide=makeTexture(wide,null);
 function display(p,ww,hh,x,z,tex,flip=false){
  rect(p,ww+.032,hh+.032,.038,.128,gasket,x,cy,z+(flip?.024:-.024));
  const g=new T.ShapeGeometry(plane(ww,hh,.115),12),a=g.attributes.uv,v=g.attributes.position;for(let i=0;i<a.count;i++)a.setXY(i,v.getX(i)/ww+.5,v.getY(i)/hh+.5);
  const m=new T.MeshBasicMaterial({name:'duo-screen',map:tex,color:tex?'#ffffff':'#61748c',side:T.FrontSide});const o=mesh(p,g,m,x,cy,z);o.userData.noShadow=true;if(flip)o.rotation.y=Math.PI;return o;
 }
 const groups=[],splitScreens=[];
 for(let j=0;j<2;j++){
  const flip=j===1,s=flip?1:-1,p=flip?right:left,cx=s*(w/2+.018);
  const screen=part(p,flip?'RightScreen':'LeftScreen'),shell=part(p,flip?'Camera':'RearCover'),hardware=part(p,flip?'Logic':'Battery'),side=part(p,flip?'RightMid':'LeftMid');
  parts[screen.name]=screen;parts[shell.name]=shell;parts[hardware.name]=hardware;parts[side.name]=side;
  rect(side,w,h,frameDepth,.173,finish,cx,cy,0);rect(side,w-.070,h-.070,frameDepth+.004,.144,carbon,cx,cy,.008);
  const edgeX=cx+s*(w/2-.008);for(const [idx,y] of [2.94,2.57,2.10].entries())if(!flip||idx<2)rect(side,.048,idx===0?.26:.33,.064,.020,steel,edgeX,y,.014);
  const top=rect(side,.31,.054,.075,.023,steel,cx+s*.57,cy+h/2-.001,0);
  rect(side,.29,.066,.075,.024,gasket,cx,cy-h/2+.052,-.002);
  for(let i=0;i<6;i++)circle(side,.021,.016,gasket,cx-.62+i*.095,.21,-.075,10);
  splitScreens.push(display(screen,w-.052,h-.083,cx,.103,flip?texR:texL));
  if(flip)circle(screen,.034,.011,gasket,cx+w*.375,cy+1.69,.114,28);
  rect(shell,w-.025,h-.025,.059,.159,pearl,cx,cy,-.103);
  if(flip){
   const x=cx+w*.196,y=cy+h*.344;
   rect(shell,1.38,.62,.069,.260,pearl,x,y,-.158);rect(shell,1.31,.55,.029,.240,finish,x,y,-.196);rect(shell,1.285,.524,.021,.225,pearl,x,y,-.213);
   for(const xx of [x+.41,x+.016]){circle(shell,.176,.062,finish,xx,y,-.237);circle(shell,.144,.052,gasket,xx,y,-.263);circle(shell,.121,.036,glass,xx,y,-.290);circle(shell,.072,.012,lens,xx,y,-.31);circle(shell,.021,.009,blue,xx-.024,y+.020,-.322).scale.setScalar(.66);}
   circle(shell,.053,.016,steel,x-.43,y+.077,-.231);circle(shell,.037,.020,pearl,x-.43,y+.077,-.241);circle(shell,.019,.012,gasket,x-.44,y-.080,-.232);
  }else{
   display(shell,w-.094,h-.091,cx,-.159,texO,true);rect(shell,.21,.071,.021,.033,gasket,cx-w*.365,cy+1.66,-.173);
  }
  rect(hardware,w-.35,3.29,.063,.082,steel,cx,cy,.108);
  if(flip){
   rect(hardware,w-.40,1.50,.056,.069,board,cx,cy+.66,.156);
   for(let i=0;i<5;i++)for(let k=0;k<2;k++)rect(hardware,.20,.16,.039,.027,i%2?dark:steel,cx-.44+k*.83,cy+.12+i*.26,.192);
   rect(hardware,.46,.55,.058,.035,dark,cx,cy+.57,.203);
   for(let i=0;i<8;i++){box(hardware,.045,.013,.021,gold,cx-.17+i*.048,cy+.29,.244);box(hardware,.045,.013,.021,gold,cx-.17+i*.048,cy+.85,.244);}
   rect(hardware,w-.43,1.12,.055,.075,carbon,cx,cy-.78,.168);rect(hardware,.83,.13,.031,.023,gold,cx,cy-.094,.203);
   for(const xx of [cx-.49,cx+.49])for(const yy of [cy-1.28,cy+1.33])circle(hardware,.046,.015,steel,xx,yy,.207,12);
  }else{
   rect(hardware,w-.48,2.43,.09,.12,carbon,cx,cy-.16,.156);rect(hardware,w-.57,2.29,.016,.092,board,cx,cy-.16,.205);
   for(let i=0;i<3;i++)box(hardware,.82,.012,.009,steel,cx,cy-.01-i*.13,.218);
   rect(hardware,.49,.18,.033,.026,gold,cx,cy+1.17,.177);rect(hardware,1.14,.19,.023,.028,steel,cx,cy+1.35,.169);
  }
  groups.push({s,cx,screen,shell,hardware,side});
 }
 mesh(hinge,new T.CylinderGeometry(.086,.086,3.70,36),finish,0,cy,.003);
 for(let i=0;i<6;i++)mesh(hinge,new T.CylinderGeometry(.091,.091,.044,32),i%2?steel:dark,0,.28+i*.677,.003);
 const seam=rect(root,.048,3.654,.015,.019,gasket,0,cy,.101);
 const fullScreen=part(root,'ContinuousDisplay');display(fullScreen,2*w-.019,h-.083,0,.106,texWide);
 let angle=132,progress=0;
 function displayState(){
  const continuous=angle>=178.5&&progress<.018;
  fullScreen.visible=continuous;splitScreens.forEach(o=>o.visible=!continuous);seam.visible=angle>157&&!continuous&&progress<.035;
 }
 function setAngle(deg){
  angle=T.MathUtils.clamp(Number(deg),0,180);const v=(180-angle)*Math.PI/360;
  left.rotation.y=v;right.rotation.y=-v;const g=.012+.118*Math.sin(v);left.position.x=-g;right.position.x=g;
  apply(progress);
 }
 const smooth=(a,b,t)=>{const p=T.MathUtils.clamp((t-a)/(b-a),0,1);return p*p*(3-2*p);};
 const pivot=new T.Vector3(),shift=new T.Vector3(),held=new T.Vector3(),panelQ=new T.Quaternion();
 function place(node,cx,parent,dx,dy,dz,ry=0,rz=0){
  // 绕部件中心翻转，且沿展台坐标排列，不会随折叠角度挤回中轴。
  node.rotation.set(0,ry,rz,'YXZ');pivot.set(cx,cy,0);
  held.copy(pivot).applyQuaternion(node.quaternion);
  panelQ.copy(parent.quaternion).invert();
  shift.set(dx,dy,dz).applyQuaternion(panelQ);
  node.position.copy(shift).add(pivot).sub(held);
 }
 function apply(value){
  const q=T.MathUtils.clamp(Number(value),0,1);progress=q;
  const overall=smooth(0,1,q), screenE=smooth(0,.86,q), bodyE=smooth(.08,.91,q), shellE=smooth(.025,1,q), innerE=smooth(.17,1,q);
  root.position.y=.88*overall;
  for(const {s,cx,screen,shell,hardware,side} of groups){
   const parent=screen.parent;
   place(screen,cx,parent,s*.10*screenE,3.28*screenE,1.40*screenE,s*.08*screenE,-s*.065*screenE);
   place(side,cx,parent,s*.23*bodyE,-.14*bodyE,.10*bodyE,0,s*.035*bodyE);
   place(hardware,cx,parent,s*3.64*innerE,2.94*innerE,.24*innerE,0,-s*.048*innerE);
   place(shell,cx,parent,s*3.38*shellE,-.65*shellE,-1.38*shellE,s*2.86*shellE,s*.045*shellE);
   hardware.visible=q>.045;
  }
  hinge.position.set(0,.8*overall,-1.37*overall);hinge.rotation.y=.14*overall;displayState();
 }
 function setFinish(mode){
  const night=mode==='dark';root.traverse(o=>{const m=o.material;if(m?.name==='phone-finish')m.color.set(night?'#444f62':'#dce1e8');if(m?.name==='phone-shell')m.color.set(night?'#273445':'#e6e2da');if(m?.name==='duo-screen')m.color.set(night?'#92a9cb':'#ffffff');});
 }
 const labels={Hinge:['中央铰链','两半机身绕同一根轴开合'],LeftScreen:['内屏左半部','展开后与右半部组成主显示区域'],RightScreen:['内屏右半部','演示内屏随铰链角度变化'],LeftMid:['左中框','承载外屏、按键和电池'],RightMid:['右中框','承载双摄、主板和内屏'],RearCover:['外屏总成','手机合起时也能查看内容'],Camera:['背板与双摄','切到背面可看镜组和闪光灯'],Battery:['电池','机身内部布局为示意'],Logic:['主板','示意展示芯片及连接器']};
 setAngle(angle);apply(0);
 return {root,parts,labels,apply,setAngle,sourceDimensions:{openWidth:164.6,closedWidth:84.1,height:117.8,depth:5.2},fold:n=>setAngle(n*180),setFinish,camera:{position:[2.95,3.76,11],target:[0,1.98,.28],width:6.5},cameraBack:{position:[3.20,3.75,-11],target:[0,1.98,.2],width:6.5},width:p=>6.5+8.9*smooth(0,1,p),maxAspect:1.43,centerLift:p=>2.02*smooth(0,1,p),explodedAngle:172,duration:4.1,
  presets:{camera:{position:[3.8,4.8,-7.1],target:[1.72,3.19,.15],width:2.2,angle:156},side:{position:[-8.5,3.82,4.90],target:[-2.03,2.22,.8],width:3.4,angle:125},hinge:{position:[1.0,8.80,-5.1],target:[0,3.36,.25],width:3.75,angle:98}}};
}
