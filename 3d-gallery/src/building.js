export function createBuilding(T) {
  const root=new T.Group(); root.name='参考图建筑';
  const g=(p,n)=>{const q=new T.Group();q.name=n;p.add(q);return q;};
  const site=g(root,'site'), west=g(root,'west'), east=g(root,'east'), middle=g(root,'middle'), roof=g(root,'roof');
  const shell=g(root,'shell'), lobby=g(root,'lobby'), offices=g(root,'offices'), meeting=g(root,'meeting'), lounge=g(root,'lounge');
  const restrooms=g(root,'restrooms'), pantry=g(root,'pantry'), focusPods=g(root,'focusPods'), service=g(root,'service');
  const floorParts=Array.from({length:7},()=>[]);
  const atFloor=(parent,i)=>{const q=g(parent,parent.name+'-level-'+(i+1));q.userData.floor=i;if(i===6){q.scale.y=.59;q.position.y=6.24*(1-q.scale.y);}floorParts[i].push(q);return q;};
  const floorNames=['1F · 接待与等候','2F · 开放办公 / 洗手间','3F · 工位 / 独立专注舱','4F · 共享会议 / 设备间','5F · 茶水间与餐叙','6F · 共享会议 / 洗手间','7F · 储物与后勤'];

  const mat=(c,r=.55,m=.12,extras={})=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,...extras});
  const facade=[mat('#919ba1',.53,.28),mat('#a5afb4',.61,.25),mat('#b8bfc2',.54,.23),mat('#838f96',.60,.22)];
  const edge=mat('#50606b',.48,.34), black=mat('#17282e',.45,.26), trim=mat('#6e8290',.4,.43);
  const glazing=[mat('#365c72',.25,.63),mat('#52758b',.32,.54),mat('#63869d',.29,.56),mat('#284a5e',.28,.55)];
  const warmGlass=mat('#776f63',.33,.23), slab=mat('#d7d6cb',.79,.02), ceiling=mat('#beb19b',.72,.05), wall=mat('#e1ddd0',.79,.02);
  const wood=mat('#ad7950',.62,.06), woodLight=mat('#c39162',.56,.07), white=mat('#d9e1de',.45,.04), ink=mat('#303f44',.55,.08), teal=mat('#317a79',.73,.02), amber=mat('#b87941',.72,.02);
  const blue=mat('#597480',.7,.02), screen=mat('#203e4f',.4,.14,{emissive:0x183040,emissiveIntensity:.25});
  const railing=mat('#73939d',.26,.31,{transparent:true,opacity:.52});
  const grass=mat('#4d7051',.91,.02), path=mat('#9ea59d',.83,.03), soil=mat('#2f443e',.89,.02), road=mat('#606e74',.89,.02), stripe=mat('#d4ac5e',.66,.03);
  const greens=[mat('#315847',.92,.02),mat('#477055',.92,.02),mat('#68825b',.92,.02)], stem=mat('#5f5244',.81,.02);
  const batches=new Map();
  const unit=new T.BoxGeometry(1,1,1);
  const ico=new T.IcosahedronGeometry(1,1);
  const dummy=new T.Object3D();
  function put(parent,material,x,y,z,w,h,d,ry=0,geom=unit){
    let m=batches.get(parent);if(!m){m=new Map();batches.set(parent,m);}
    const key=material.uuid+geom.uuid;
    if(!m.has(key))m.set(key,{material,geom,entries:[]});
    m.get(key).entries.push([x,y,z,w,h,d,ry]);
  }
  function finish(){
    for(const [p,map] of batches)for(const {material,geom,entries} of map.values()){
      const o=new T.InstancedMesh(geom,material,entries.length);
      for(let i=0;i<entries.length;i++){
        const [x,y,z,w,h,d,ry]=entries[i];
        dummy.position.set(x,y,z);dummy.rotation.set(0,ry,0);dummy.scale.set(w,h,d);dummy.updateMatrix();o.setMatrixAt(i,dummy.matrix);
      }
      o.instanceMatrix.needsUpdate=true;o.computeBoundingSphere();p.add(o);
    }
  }
  const FL=1.04, CX=-.12, L=-4.85, R=4.55, Z=2.08;
  west.position.set(L,0,Z);east.position.set(R,0,Z);
  const shade=(i,j,s=0)=>(i*13+j*7+i*j*3+s*5)&3;
  const panels=(p,start,w,h,z,cols,rows,s=0,glassFn=()=>0,y0=0)=>{
    const cw=w/cols,ch=h/rows;
    for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
      const glass=glassFn(i,j);
      const x=start+(i+.5)*cw,y=y0+(j+.5)*ch;
      if(glass!==0)put(p,glazing[shade(i,j,s)],x,y,z+.008,cw-.026,ch-.025,.045);
      else put(p,facade[shade(i,j,s)],x,y,z,cw-.021,ch-.019,.066);
    }
  };
  const widthL=4.23,widthR=3.66,hL=6.29,hR=6.97;
  // Left wing: shallow horizontal tablet cladding, elongated inset ribbon, taller grid at the inner corner.
  put(west,black,widthL/2,hL/2,-.12,widthL,hL,.11);
  panels(west,0,widthL,hL,.005,10,13,0,(i,j)=>((j<=9&&j>=1&&[1,3,5].includes(i)&&(j%2))||(i<8&&j===10))?1:0);
  put(west,edge,1.73,5.27,.06,3.47,.055,.34);
  put(west,facade[2],1.77,5.55,.23,3.55,.16,.58);
  put(west,facade[1],1.77,5.86,.10,3.55,.42,.21);
  for(let i=0;i<7;i++)put(west,black,i*.5+.37,5.19,.035,.033,.37,.08);
  // Right wing: tall recessed curtain strip with clad cheeks, continuous mullions and the facade sign.
  put(east,black,-widthR/2,hR/2,-.095,widthR,hR,.105);
  panels(east,-widthR,widthR,hR,.003,10,15,2,(i,j)=>i>=2&&i<=7&&j>=1&&j<=12?1:0);
  put(east,black,-widthR/2,.38,.061,2.18,.54,.06);
  for(const x of [-2.92,-.73])put(east,edge,x,3.36,.073,.089,5.47,.10);
  for(let i=0;i<7;i++)put(east,trim,-2.91+i*.36,3.36,.07,.036,5.4,.042);
  put(east,edge,-widthR/2,6.04,.064,2.35,.081,.14);
  // Back and side skin remain in place so the cutaway reads as a real section.
  function fixedSide(name,x,yaw,w,h,cols,rows,seed,glass){
    const p=g(shell,name); p.position.set(x,0,0);p.rotation.y=yaw;
    put(p,black,0,h/2,-.12,w,h,.11);
    panels(p,-w/2,w,h,0,cols,rows,seed,glass);
  }
  fixedSide('left return',L+.015,-Math.PI/2,4.18,hL,9,13,2,(i,j)=>i===4&&j%2&&j<11?1:0);
  fixedSide('right return',R-.016,Math.PI/2,4.18,hR,9,15,3,(i,j)=>i>=1&&i<=4&&j>=1&&j<=12?1:0);
  put(shell,facade[0],L+widthL/2,hL/2,-2.082,widthL,hL,.10);
  put(shell,facade[1],R-widthR/2,hR/2,-2.082,widthR,hR,.10);
  for(let j=0;j<13;j++){
    put(shell,edge,L+widthL/2,.43*j+.28,-2.138,widthL,.026,.027);
    put(shell,edge,R-widthR/2,.49*j+.28,-2.138,widthR,.026,.027);
  }
  // Balconies, lobby opening and railings set into the narrower middle bay.
  put(middle,wall,CX,3.20,-1.15,1.68,6.40,.12);
  for(let i=0;i<7;i++){
    const y=i*.91;
    if(i>0){
      put(middle,ceiling,CX,y,1.32,1.59,.14,1.11);
      put(middle,slab,CX,y+.075,1.85,1.59,.125,.095);
      if(i<=4){
        for(let j=0;j<13;j++)put(middle,edge,-.85+j*.12,y+.225,1.835,.017,.27,.024);
        put(middle,trim,CX,y+.36,1.835,1.63,.024,.037);
      }
    }
    if(i<7){
      const zz=i===0?1.322:(i>=4?1.30:.75);
      for(let j=0;j<4;j++){
        const xx=-.70+j*.39;
        put(middle,i===1||i>4?warmGlass:glazing[(i+j+1)%4],xx,y+.53,zz,.36,.59,.032);
        put(middle,edge,xx-.195,y+.53,zz+.015,.028,.66,.046);
      }
    }
  }
  put(middle,black,CX,.53,1.88,1.46,.88,.064);
  for(let j=0;j<4;j++)put(middle,glazing[j],-.66+j*.34,.52,1.918,.30,.75,.028);
  put(middle,trim,CX,.99,1.95,1.54,.07,.20);
  // Roof parapets and thin railing with translucent panels.
  for(const [x,w,y,which] of [[L+widthL/2,widthL,hL,0],[R-widthR/2,widthR,hR,1]]){
    put(roof,facade[2],x,y-.05,0,w+.08,.13,4.22);
    put(roof,path,x,y+.03,0,w-.22,.035,3.90);
    for(const z of [-1.93,1.94]){
      put(roof,trim,x,y+.11,z,w-.04,.049,.046);
      put(roof,trim,x,y+.38,z,w-.04,.026,.034);
      for(let i=0;i<8;i++){
        const xx=x-w/2+.14+i*(w-.28)/7;
        put(roof,trim,xx,y+.25,z,.023,.30,.031);
        if(i<7)put(roof,railing,xx+(w-.28)/14,y+.235,z,(w-.28)/7-.028,.23,.013);
      }
    }
    for(const xx of [x-w/2+.13,x+w/2-.13]){
      put(roof,trim,xx,y+.38,0,.031,.026,3.88);
      for(let i=0;i<8;i++)put(roof,trim,xx,y+.25,-1.92+i*.55,.025,.30,.032);
    }
    if(which){put(roof,facade[0],x+.17,y+.275,-.61,.79,.49,.80);put(roof,edge,x+.17,y+.53,-.61,.88,.04,.88);}
  }
  function desk(p,x,y,z,ry=0,color=teal){
    // Chairs and stations share their floor's material batches.
    const transform=(lx,lz)=>[x+lx*Math.cos(ry)+lz*Math.sin(ry),z-lx*Math.sin(ry)+lz*Math.cos(ry)];
    const box=(m,lx,ly,lz,w,h,d)=>{const [xx,zz]=transform(lx,lz);put(p,m,xx,y+ly,zz,w,h,d,ry);};
    box(woodLight,0,.29,0,.72,.055,.41);
    for(const seatX of [-.26,.26])for(const zz of [-.13,.13])box(ink,seatX,.15,zz,.034,.29,.035);
    box(screen,.07,.40,-.088,.23,.145,.030);box(ink,.07,.335,-.08,.03,.063,.04);box(white,-.095,.329,.06,.16,.012,.062);
    box(ink,0,.095,.35,.18,.055,.14);box(color,0,.16,.36,.23,.052,.22);box(color,0,.255,.45,.23,.19,.039);
  }
  function sofa(p,x,y,z,ry=0,color=teal){
    const at=(m,lx,ly,lz,w,h,d)=>put(p,m,x+lx*Math.cos(ry)+lz*Math.sin(ry),y+ly,z-lx*Math.sin(ry)+lz*Math.cos(ry),w,h,d,ry);
    at(ink,0,.07,0,.59,.092,.28);at(color,0,.145,0,.65,.125,.32);
    at(color,0,.25,-.13,.65,.23,.06);at(color,.29,.22,0,.069,.10,.30);at(color,-.29,.22,0,.069,.10,.30);
  }
  function table(p,x,y,z,w=1.05,d=.47){
    put(p,woodLight,x,y+.28,z,w,.067,d);
    for(const xx of [-1,1])for(const zz of [-1,1])put(p,ink,x+xx*(w/2-.10),y+.14,z+zz*(d/2-.067),.032,.27,.031);
  }
  function plant(p,x,y,z,s=.17){
    put(p,ink,x,y+s*.40,z,s*.66,s*.74,s*.66);
    put(p,greens[1],x,y+s*1.10,z,s*.64,s*.66,s*.64,0,ico);
  }

  const ceramic=mat('#f6f5eb',.30,.06), porcelainInner=mat('#c4d7d6',.30,.07), tile=mat('#c5d7d1',.65,.02), divider=mat('#638481',.65,.06), mirror=mat('#9ecece',.16,.89);
  const utilityPaint=mat('#586b77',.58,.12), graphite=mat('#263a44',.47,.16), bulb=mat('#d4fbee',.34,.03,{emissive:'#73baa1',emissiveIntensity:.9});
  const torus=new T.TorusGeometry(1,.19,8,20);torus.rotateX(Math.PI/2);
  const wcShell=new T.LatheGeometry([new T.Vector2(0,0),new T.Vector2(.49,0),new T.Vector2(.58,.29),new T.Vector2(.83,.54),new T.Vector2(1,.80),new T.Vector2(1,1),new T.Vector2(.76,1),new T.Vector2(.49,.64),new T.Vector2(0,.52)],20);
  const sinkShell=new T.LatheGeometry([new T.Vector2(0,0),new T.Vector2(.58,0),new T.Vector2(.99,.76),new T.Vector2(1,1),new T.Vector2(.83,1),new T.Vector2(.63,.42),new T.Vector2(0,.38)],20);
  const waterCup=new T.CylinderGeometry(1,1,1,14);
  function toilet(p,x,y,z){
    put(p,ceramic,x,y+.016,z+.036,.18,.035,.23);
    put(p,ceramic,x,y+.031,z+.065,.090,.155,.12,0,wcShell);
    put(p,ceramic,x,y+.185,z+.065,.084,.024,.112,0,torus);
    put(p,porcelainInner,x,y+.116,z+.050,.054,.012,.073,0,waterCup);
    put(p,ceramic,x,y+.226,z-.118,.194,.173,.093);
    put(p,white,x,y+.314,z-.118,.201,.017,.099);
    put(p,trim,x+.025,y+.324,z-.103,.044,.009,.034);
  }
  function restroom(p,x,y){
    put(p,tile,x,y+.01,.67,3.08,.024,2.30);
    put(p,wall,x,y+.411,-.54,3.08,.78,.053);
    put(p,wall,x+1.54,y+.42,.64,.059,.82,2.40);
    put(p,wall,x-1.52,y+.37,.18,.059,.72,1.43);
    // Three deep stalls, with the open leaf angles drawn individually in the cutaway.
    for(let j=0;j<4;j++){
      const xx=x-1.28+j*.67;
      put(p,divider,xx,y+.405,-.096,.037,.64,.82);
      put(p,trim,xx,y+.083,.276,.04,.17,.052);
    }
    for(let j=0;j<3;j++){
      const xx=x-.945+j*.67;
      put(p,divider,xx-.19,y+.397,.421,.344,.60,.035,j===1?1.03:-1.17);
      put(p,trim,xx-.17,y+.423,.54,.022,.045,.035);
      toilet(p,xx,y,-.10);
      put(p,white,xx+.25,y+.305,-.115,.047,.12,.038);
    }
    // Vanity, recessed ceramic basins, faucets, and three mirrors in the sink area.
    put(p,wood,x+.82,y+.21,1.05,1.21,.367,.36);
    put(p,ceramic,x+.82,y+.405,1.05,1.26,.055,.413);
    for(let j=0;j<3;j++){
      const xx=x+.41+j*.405;
      put(p,ceramic,xx,y+.425,1.052,.129,.046,.113,0,sinkShell);
      put(p,porcelainInner,xx,y+.45,1.052,.081,.009,.068,0,waterCup);
      put(p,trim,xx,y+.483,1.18,.027,.082,.029);put(p,trim,xx,y+.515,1.147,.028,.020,.084);
      put(p,mirror,xx,y+.600,1.245,.29,.256,.022);
    }
    put(p,ink,x-.35,y+.17,1.35,.157,.27,.156,0,waterCup);
    put(p,divider,x-1.18,y+.024,1.16,.40,.018,.26);
    for(let j=1;j<7;j++)put(p,white,x-1.53+j*.44,y+.025,.67,.012,.006,2.24);
  }
  function breakRoom(p,x,y){
    put(p,tile,x,y+.008,.58,3.27,.016,2.49);
    put(p,wall,x,y+.40,-.79,3.29,.72,.057);
    put(p,woodLight,x+.55,y+.21,-.44,1.99,.37,.49);
    put(p,white,x+.55,y+.411,-.44,2.03,.045,.53);
    put(p,utilityPaint,x+1.21,y+.612,-.61,.62,.22,.18);
    for(let i=0;i<5;i++)put(p,trim,x-.16+i*.34,y+.277,-.18,.12,.017,.02);
    put(p,ceramic,x+.07,y+.418,-.42,.174,.02,.128,0,sinkShell);
    put(p,trim,x+.07,y+.49,-.59,.03,.13,.034);
    put(p,graphite,x+.80,y+.511,-.40,.23,.18,.22);
    put(p,ceramic,x+.80,y+.473,-.24,.061,.073,.064,0,waterCup);
    put(p,utilityPaint,x-1.15,y+.388,-.54,.48,.74,.50);
    put(p,black,x-1.15,y+.413,-.286,.43,.026,.027);
    put(p,trim,x-.99,y+.55,-.267,.033,.105,.036);
    for(const xx of [x-.62,x+.74]){
      table(p,xx,y+.035,.69,.83,.46);
      for(const sign of [-1,1]){
        put(p,teal,xx,y+.172,.69+sign*.32,.193,.055,.22);
        put(p,ink,xx,y+.082,.69+sign*.32,.128,.12,.14);
        put(p,teal,xx,y+.275,.69+sign*.399,.193,.19,.031);
      }
    }
    plant(p,x+1.35,y+.057,1.33,.20);
  }
  function individualRooms(p,x,y){
    for(let j=0;j<3;j++){
      const xx=x+(j-1)*.98;
      put(p,teal,xx,y+.012,.71,.91,.027,1.22);
      put(p,wall,xx,y+.485,.04,.91,.91,.053);
      for(const sx of [-.425,.425]){
        put(p,woodLight,xx+sx,y+.36,.59,.047,.64,1.09);
        put(p,railing,xx+sx,y+.74,.59,.033,.29,1.04);
      }
      desk(p,xx,y+.03,.34,Math.PI,blue);
      put(p,screen,xx+.225,y+.692,.019,.055,.14,.048);
      put(p,white,xx,y+.84,.165,.66,.022,.03);
    }
  }
  function utilityRoom(p,x,y,storage){
    put(p,path,x,y+.01,.54,2.98,.021,2.45);
    put(p,wall,x,y+.415,-.69,3.0,.79,.079);
    put(p,wall,x+1.50,y+.43,.48,.063,.82,2.39);
    put(p,divider,x-1.46,y+.415,.06,.055,.79,1.52);
    for(let i=0;i<4;i++){
      const xx=x-1.07+i*.65;
      put(p,storage?wood:graphite,xx,y+.393,-.21,.46,.716,.60);
      for(let j=0;j<(storage?3:7);j++){
        const yy=y+.119+j*(storage?.219:.084);
        put(p,storage?woodLight:utilityPaint,xx,yy,.101,.405,storage?.179:.067,.035);
        if(storage)put(p,ink,xx,yy+.026,.125,.127,.025,.018);
        else{
          put(p,bulb,xx+.14,yy,.121,.024,.014,.014);
          put(p,j%2===0?trim:ink,xx-.09,yy,.124,.147,.018,.016);
        }
      }
    }
    put(p,woodLight,x+.71,y+.262,.83,.86,.069,.44);
    put(p,ink,x+.71,y+.136,.83,.75,.210,.36);
    for(let i=0;i<3;i++)put(p,storage?amber:screen,x+.46+i*.24,y+.329,.84,.177,.091,.202);
    put(p,white,x-.66,y+.42,1.46,1.03,.75,.052);
    put(p,trim,x-.35,y+.421,1.486,.026,.10,.022);
  }
  function level(i,group){
    const p=atFloor(group,i);

    const y=i*FL+.065;
    for(const [x,w,func] of [[L+widthL/2,widthL,'L'],[R-widthR/2,widthR,'R']]){
      if(i===6 && func==='L')continue;
      put(p,slab,x,y,0,w-.18,.15,4.04);
      put(p,edge,x,y-.028,2.01,w-.12,.10,.063);
      put(p,ceiling,x,y+.081,0,w-.35,.024,3.81);
      put(p,wall,x-.4,y+.44,-1.86,w-.80,.70,.072);
      for(const xx of [x-w/2+.19,x+w/2-.19])for(const z of [-1.71,1.70])put(p,slab,xx,y+.45,z,.096,.91,.10);
      for(const z of [-1.1,.07,1.17])put(p,white,x,y+.957,z,w*.60,.018,.032);
      const floorY=y+.103;
      if((i===1||i===5)&&func==='R'){restroom(atFloor(restrooms,i),x,floorY);continue;}
      if(i===4&&func==='L'){breakRoom(atFloor(pantry,i),x,floorY);continue;}
      if(i===2&&func==='L'){individualRooms(atFloor(focusPods,i),x,floorY);continue;}
      if((i===3&&func==='R')||(i===6&&func==='R')){utilityRoom(atFloor(service,i),x,floorY,i===6);continue;}
      if(i===0){
        if(func==='L'){
          put(p,wood,x-.75,y+.26,.68,.82,.31,.34);put(p,white,x-.75,y+.433,.68,.87,.042,.39);
          sofa(p,x+.61,y+.14,.74,Math.PI,blue);sofa(p,x+.61,y+.14,-.04,0,teal);
          table(p,x+.65,y+.13,.36,.49,.27);
          plant(p,x+1.47,y+.12,1.04,.23);
        }else{
          put(p,teal,x,y+.11,.55,2.18,.018,1.54);
          sofa(p,x-.51,y+.13,.09,0,blue);sofa(p,x+.52,y+.13,.09,0,blue);
          table(p,x+.04,y+.13,.61,.73,.35);
          put(p,woodLight,x+.92,y+.24,-1.03,.21,.24,.77);plant(p,x-1.10,y+.12,.95,.24);
        }
      }else if(i===3||i===5){
        table(p,x,y+.10,.39,1.66,.64);
        for(const xx of [-.53,0,.53])for(const sign of [-1,1]){
          put(p,teal,x+xx,y+.241,.39+sign*.47,.20,.055,.19);
          put(p,teal,x+xx,y+.311,.39+sign*.55,.20,.18,.032);
          put(p,ink,x+xx,y+.175,.39+sign*.47,.11,.065,.10);
        }
        put(p,screen,x-1.30,y+.56,.20,.035,.31,.69);
        put(p,wood,x+.64,y+.289,-1.30,1.08,.31,.29);
        plant(p,x+1.21,y+.12,1.46,.22);
      }else if(i===4||i===6){
        sofa(p,x-.63,y+.13,.79,Math.PI,amber);sofa(p,x+.30,y+.13,.37,Math.PI/2,teal);
        table(p,x-.45,y+.15,.37,.54,.30);
        put(p,wood,x+.70,y+.35,-.62,.31,.51,1.01);
        put(p,white,x+.70,y+.62,-.62,.35,.035,1.06);
        for(let j=0;j<4;j++)put(p,blue,x+.41,y+.25,-1.00+j*.23,.14,.07,.13);
        plant(p,x+1.15,y+.12,1.08,.25);
      }else{
        for(const xx of [-.99,-.03,.91])for(const z of [-.48,1.02])desk(p,x+xx,y+.09,z,z<0?Math.PI:0,i===2?blue:teal);
        put(p,white,x+.79,y+.29,-1.35,.75,.32,.32);
        plant(p,x-.92,y+.12,-1.44,.18);
      }
    }
  }
  [lobby,offices,offices,meeting,lounge,meeting,lounge].forEach((p,i)=>level(i,p));
  // Podium, roadway and low landscaping are intentionally stylized around the photograph's foreground.
  put(site,path,-.10,-.098,.08,11.25,.09,7.8);
  put(site,grass,-.12,-.032,2.64,10.9,.05,.92);
  put(site,road,-.12,-.034,3.57,10.93,.055,.65);
  put(site,stripe,-.12,.003,3.72,10.43,.012,.023);
  put(site,path,-.08,.008,2.62,2.02,.059,1.61);
  put(site,path,-.09,.087,2.19,1.73,.12,.50);
  for(let i=0;i<13;i++){
    const x=-4.83+i*.78;
    if(Math.abs(x-CX)<.89)continue;
    put(site,soil,x,.005,2.75,.62,.055,.46);
    const s=.23+(i%3)*.026;
    put(site,greens[i%3],x,s*.63,2.72,s*1.24,s*.74,s,0,ico);
    put(site,greens[(i+1)%3],x+.04,s*.85,2.73,s*.84,s*.62,s*.78,0,ico);
  }
  for(const [x,z,scale] of [[-5.18,1.20,1],[-4.71,2.46,.75],[4.82,.96,1],[4.47,2.67,.71]]){
    put(site,stem,x,.31*scale,z,.059,.54*scale,.055);
    for(const [dx,dy,dz,s,k] of [[0,.75,0,.35,0],[-.16,.67,.04,.22,1],[.14,.82,.06,.24,2],[-.03,1.03,-.02,.20,1]])
     put(site,greens[k],x+dx*scale,dy*scale,z+dz*scale,s*scale,s*scale,s*scale,0,ico);
  }
  if(typeof document!=='undefined'){
    const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=220;
    const c=canvas.getContext('2d');
    if(c){
      c.save();c.translate(103,103);c.lineWidth=8;c.strokeStyle='#2f414b';c.shadowColor='#e0e7e9';c.shadowOffsetY=-2;c.shadowBlur=1;
      for(const [rx,ry] of [[68,68],[45,68],[21,68],[68,41],[68,19]]){
        c.beginPath();c.ellipse(0,0,rx,ry,0,0,Math.PI*2);c.stroke();
      }
      c.strokeStyle='#a47880';c.lineWidth=10;c.beginPath();c.ellipse(-4,5,77,24,-.46,3.10,6.28);c.stroke();c.restore();
      c.font='600 114px Arial, sans-serif';c.strokeStyle='#b5c4cb';c.lineWidth=10;c.lineJoin='round';c.strokeText('transcosmos',208,139,777);c.fillStyle='#2a3c45';c.shadowColor='#152328';c.shadowOffsetX=1;c.shadowOffsetY=2;c.shadowBlur=1;c.fillText('transcosmos',208,139,777);
      const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;
      const sign=new T.Mesh(new T.PlaneGeometry(2.93,.58),new T.MeshBasicMaterial({map:tex,transparent:true,alphaTest:.08,depthWrite:false}));
      sign.name='transcosmos';sign.position.set(-widthR/2,6.54,.095);east.add(sign);
      const sideLogo=new T.Mesh(new T.PlaneGeometry(2.99,.64),sign.material);sideLogo.position.set(R+.07,6.55,.0);sideLogo.rotation.y=Math.PI/2;shell.add(sideLogo);
    }
  }
  finish();
  const ease=x=>x*x*(3-2*x);
  function apply(t){
    t=Math.max(0,Math.min(1,t));const p=ease(t);
    // Facades hinge like a physical cutaway model. More travel on the inset spine opens the atrium.
    west.rotation.y=-2.24*p; west.position.x=L-.67*p; west.position.z=Z-.14*p;
    east.rotation.y=2.31*p; east.position.x=R+.68*p; east.position.z=Z-.25*p;
    middle.position.z=-1.28*p; roof.position.y=1.02*p;
    // Small staggered shifts improve sightlines without implying an as-built floor plan.
    meeting.position.z=.34*p; lounge.position.z=.18*p;
  }

  const cladding=[west,east,middle,roof,shell,site];
  function setFloor(level){
    const requested=Number(level);
    const active=level!==null&&level!==undefined&&level!==''&&Number.isInteger(requested)&&requested>=0&&requested<floorParts.length;
    cladding.forEach(part=>part.visible=!active);
    floorParts.forEach((items,i)=>items.forEach(p=>p.visible=!active||i===requested));
    return active?requested:null;
  }
  function floorView(level){
    const i=Math.max(0,Math.min(6,Number(level)||0));const y=(i*FL)+.19;
    return {position:[12.5,y+14.0,17.6],target:[0,y,.2],width:14.3};
  }
  apply(0);
  return {root,parts:{west,east,middle,roof,lobby,offices,meeting,lounge,restrooms,pantry,focusPods,service},
    apply,setFloor,floorView,floorNames,width:p=>20+2.4*p,camera:{position:[10.9,8.9,20.9],target:[-.38,3.64,.53],width:20},cameraBack:{position:[-10.9,8.9,-20.9],target:[-.38,3.64,.53]},duration:4.3,
    labels:{
      west:['左翼立面','灰色格栅面板与窄窗，上部保留退台横檐。'],
      east:['右翼幕墙','较高塔体、蓝灰通高玻璃，以及楼顶标识。'],
      middle:['入口与连廊','从照片提取的竖向凹槽、入口和层叠栏杆。'],
      roof:['屋顶平台','平屋面、女儿墙及玻璃栏杆。'],
      lobby:['接待大厅','一层接待台和访客等候区，概念布置。'],
      offices:['开放办公','成组工位及支持空间，概念布置。'],
      meeting:['共享会议','可见会议桌和座椅，概念布置。'],
      lounge:['休闲交流','开放的交流角和沙发区，概念布置。'],
      restrooms:['洗手间','2F、6F：三个厕位与独立隔断，设三联盥洗台。概念布置。'],
      pantry:['茶水和餐叙','5F：冰箱、咖啡机、操作台、洗手盆和餐桌。概念布置。'],
      focusPods:['独立专注舱','3F：有隔断的单人工位与显示屏。概念布置。'],
      service:['设备与储物','4F 概念设备柜；7F 杂物柜与收纳工作台。非真实设施。']
    }};
}
