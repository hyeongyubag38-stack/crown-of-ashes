import * as T from 'three';
export const zones={erden:{name:'에르덴 중앙 광장',size:64,desc:'잿빛 맹세의 마지막 거점'},inn:{name:'잿빛 여관',size:32,desc:'여행자와 소문이 모이는 곳'},forge:{name:'검은철 대장간',size:30,desc:'불꽃과 망치의 작업장'},barracks:{name:'성채 병영',size:38,desc:'엘렌의 수비대'},archive:{name:'황실 기록고',size:30,desc:'봉인된 제국의 과거'},road:{name:'북부 변경길',size:44,desc:'성채 너머의 정찰 거점'}};
export function buildZone(id,group){
const z=zones[id], obstacles=[],portals=[],npcs=[];let seed=42;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
const materials=new Map(),geos=new Map();
function material(c){if(!materials.has(c))materials.set(c,new T.MeshStandardMaterial({color:c,roughness:.88}));return materials.get(c)}
function geom(k){if(!geos.has(k))geos.set(k,k==='box'?new T.BoxGeometry(1,1,1):k==='tree'?new T.ConeGeometry(1,1,8):new T.CylinderGeometry(1,1,1,12));return geos.get(k)}
function mesh(k,c,x,y,z,w,h,d){const m=new T.Mesh(geom(k),material(c));m.position.set(x,y,z);m.scale.set(w,h,d);m.castShadow=true;m.receiveShadow=true;group.add(m);return m}
function box(c,x,y,z,w,h,d,solid=false){if(solid)obstacles.push({x,z,w,d});return mesh('box',c,x,y,z,w,h,d)}
function label(text,x,y,z){const c=document.createElement('canvas');c.width=512;c.height=96;const ctx=c.getContext('2d');ctx.fillStyle='#111916e8';ctx.fillRect(0,0,512,96);ctx.strokeStyle='#b79a65';ctx.strokeRect(2,2,508,92);ctx.font='bold 35px sans-serif';ctx.fillStyle='#f2dfb1';ctx.textAlign='center';ctx.fillText(text,256,60);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const s=new T.Sprite(new T.SpriteMaterial({map:t,depthTest:false}));s.position.set(x,y,z);s.scale.set(9,1.7,1);group.add(s)}
function portal(name,to,x,z,spawn){portals.push({name,to,x,z,spawn});const ring=new T.Mesh(new T.RingGeometry(1.4,1.65,32),new T.MeshBasicMaterial({color:0xe1bf77,side:T.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.set(x,.08,z);group.add(ring);label(name,x,2.8,z)}
function npc(name,x,z,lines){npcs.push({name,x,z,lines});const g=new T.Group();g.position.set(x,0,z);group.add(g);const b=new T.Mesh(geom('box'),material(0x8e7960));b.position.y=.85;b.scale.set(.65,1,.45);g.add(b);const head=new T.Mesh(new T.SphereGeometry(.26,10,8),material(0xc2a68b));head.position.y=1.55;g.add(head);label(name,x,2.5,z)}
function house(x,z,w,d,h,c=0x736b58){box(c,x,h/2,z,w,h,d,true);const sh=new T.Shape();sh.moveTo(-w*.56,0);sh.lineTo(w*.56,0);sh.lineTo(0,w*.38);sh.closePath();const roof=new T.Mesh(new T.ExtrudeGeometry(sh,{depth:d+.6,bevelEnabled:false}),material(0x4a3934));roof.position.set(x,h,z-d/2-.3);roof.castShadow=true;group.add(roof);for(const a of [-1,1]){box(0x40362c,x+a*(w/2-.2),h/2,z+d/2+.06,.2,h,.15);const win=box(0xe6aa61,x+a*w*.29,h*.65,z+d/2+.08,.7,.9,.12);win.material=new T.MeshStandardMaterial({color:0xffb86b,emissive:0xe98c38,emissiveIntensity:1.7});box(0x40362c,x+a*w*.29,h*.65,z+d/2+.16,.07,.95,.07)}box(0x302920,x,1.05,z+d/2+.1,1.15,2.1,.18)}
box(id==='erden'?0x4a503e:id==='road'?0x3d493b:0x625446,0,-.13,0,z.size,.25,z.size);
if(id==='erden'){
 box(0x82745b,0,.02,0,45,.06,45);
 for(let i=-28;i<=28;i+=7){box(0x77796c,i,1.8,-30,7,3.6,2,true);box(0x77796c,i,1.8,30,7,3.6,2,true)}
 for(const x of [-27,27])for(const zz of [-18,0,18])house(x,zz,8,9,5);
 mesh('cyl',0x81786a,0,.5,-5,2.6,1,2.6);mesh('cyl',0x386761,0,1.02,-5,2.1,.06,2.1);obstacles.push({x:0,z:-5,w:5,d:5});mesh('cyl',0x979080,0,1.8,-5,.35,2.7,.35);
 for(const x of [-12,12])for(const zz of [-12,12]){box(0x594531,x,.75,zz,3,1.5,2,true);box(0x8c6545,x,2.5,zz,3.8,.22,3.1);for(const dx of [-1.4,1.4])box(0x45372b,x+dx,1.3,zz,.15,2.6,.15)}
 npc('엘렌',4,5,['마왕이 승리한 지 27년. 이곳은 아직 살아 있다.','지도에서 여관이나 대장간을 선택하게. 기록고에는 제국의 비밀이 잠들어 있어.']);
 npc('상인 헤르만',-7,5,['먼 길을 걸을 필요는 없지. 지도를 펼쳐 목적지를 선택하게.','언젠가 이 도시를 되살릴 수 있겠지.']);
 npc('난민 소녀',-10,-7,['광장의 분수는 예전에도 이렇게 빛났대요.','북쪽에서 온 사람들을 도와주실 건가요?']);
 for(const x of [-19,19])for(const zz of [-19,19]){mesh('cyl',0x5a4831,x,.9,zz,.3,1.8,.3);mesh('tree',0x324d35,x,3.2,zz,2.1,4.8,2.1)}
}else if(id==='road'){
 box(0x81725b,0,.02,0,9,.05,42);for(let i=0;i<35;i++){const x=(rnd()-.5)*40,zz=(rnd()-.5)*40;if(Math.abs(x)<8)continue;mesh('cyl',0x514331,x,1,zz,.3,2,.3);mesh('tree',0x284331,x,4,zz,2.6,6,2.6)}portal('에르덴 귀환','erden',0,17,{x:0,z:3});npc('정찰병',3,0,['북쪽 숲은 아직 봉쇄되어 있다.','다음 원정 준비가 끝나면 길을 열겠다.']);
}else{
 const half=z.size/2;for(const x of [-half+1,half-1])box(0x81786a,x,2,0,1,4,z.size,true);box(0x81786a,0,2,-half+1,z.size,4,1,true);for(const x of [-half/2-1,half/2+1])box(0x81786a,x,2,half-1,half-2,4,1,true);
 const entries={inn:['여관주인 마라',['어서 오세요, 여행자.','검은 깃발을 든 병사들이 북쪽에서 나타났다는 소문이 있어요.']],forge:['대장장이 바르크',['검은철은 평범한 철보다 단단하지.','광산이 열리면 직접 광석을 가져오게.']],barracks:['지휘관 로한',['수비대는 성문을 지킨다.','엘렌의 명령이라면 언제든 원정에 합류하겠어.']],archive:['기록관 이리스',['황실의 기록은 모두 진실인 것은 아니에요.','인류 보존 계획 제7차 집행… 이 문구를 기억하세요.']]};
 const e=entries[id];npc(e[0],0,-6,e[1]);box(0x45372b,0,.65,-9,6,1.3,2,true);
 for(let i=0;i<4;i++){const x=i%2?-9:9,zz=-6+Math.floor(i/2)*8;box(0x594531,x,.65,zz,3,1.3,2,true);if(id==='archive')for(let j=0;j<5;j++)box(0x8e6550,x-1+j*.5,1.5,zz,.35,.5,.6)}
 if(id==='forge'){const fire=box(0xe29444,-8,1,-6,1.7,1.5,1.7);fire.material=new T.MeshBasicMaterial({color:0xff8c35});const l=new T.PointLight(0xff9a49,60,18);l.position.set(-8,3,-6);group.add(l)}
 const exits={inn:{x:0,z:3},forge:{x:0,z:3},barracks:{x:0,z:3},archive:{x:0,z:3}};portal('밖으로 나가기','erden',0,half-4,exits[id]);
}
return {obstacles,portals,npcs,size:z.size};
}
