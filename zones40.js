import * as T from 'three';
import {zones as base,buildZone as oldBuild} from './zones36.js';
export const extra={
 forest:['고대의 숲',64,'약초 · 늑대 · 숲의 정령',0x354c34,'forest',1],
 mine:['검은철 광산 1층',48,'철광석 · 광산 거미',0x45434a,'mine',1],
 deep:['검은철 광산 2층',52,'수정 · 광산 수호자',0x353641,'mine',3],
 ruins:['왕국의 폐허',60,'언데드 · 황실 기록',0x514a43,'ruin',3],
 crypt:['왕실 지하묘지',44,'망령 기사 · 레이드',0x37383e,'ruin',5],
 snow:['북부 설원',65,'얼음 늑대 · 서리 광물',0x9baeb2,'snow',4],
 volcano:['잿빛 화산',56,'화염 정령 · 흑요석',0x482a24,'fire',6],
 dragon:['용의 둥지',48,'고대 화룡 · 레이드',0x382421,'fire',8],
 elf:['엘프의 성소',40,'엘프 상인 · 치유',0x426344,'forest',1],
 refugee:['남부 난민촌',44,'구호 · 보급품',0x685d43,'town',1],
 east:['동부 교역소',46,'무역 · 장비',0x71634d,'town',1],
 shrine:['성흔의 사원',36,'축복 · 치유',0x666875,'ruin',1],
 gate:['검은 왕좌 전초기지',58,'마왕군 · 최종 전투',0x333139,'ruin',9],
 arena:['수련장',40,'훈련용 골렘 · 전투 연습',0x6c604b,'town',1]
};
export const zones={...base,...Object.fromEntries(Object.entries(extra).map(([id,[name,size,desc]])=>[id,{name,size,desc}]))};
export const encounters={
 road:[['망령 정찰병',40,6,12,4,0x527c75,4]],
 forest:[['회색 늑대',38,7,12,5,0x818580,5],['숲의 정령',62,9,20,8,0x5b9e62,2]],
 mine:[['광산 거미',48,8,15,6,0x704b65,6]],
 deep:[['수정 골렘',110,13,35,16,0x728cae,4],['검은철 수호자',280,18,110,55,0x9187a5,1,true]],
 ruins:[['해골 병사',78,11,25,10,0xa7a69b,6],['몰락한 기사',125,15,40,18,0x626e85,2]],
 crypt:[['왕실 망령',115,15,40,15,0x6d97a2,5],['망령의 왕',420,22,180,90,0x8861a4,1,true]],
 snow:[['서리 늑대',102,14,32,12,0xc7dae0,5],['얼음 거인',250,20,95,45,0x8daebe,1,true]],
 volcano:[['화염 정령',145,18,48,22,0xc66c35,5],['용암 골렘',220,23,70,35,0x9b4c35,2]],
 dragon:[['화룡의 새끼',180,20,65,25,0xba6541,3],['고대 화룡 아그론',680,30,330,150,0xe28342,1,true]],
 gate:[['검은 왕좌 기사',220,23,80,30,0x526e75,5],['재의 집행자',900,35,500,250,0x8c587c,1,true]],
 arena:[['훈련 골렘',75,3,15,1,0x9c927a,3]]
};
const gathers={forest:['약초',0x78b65a,7],mine:['철광석',0x9b9c9e,7],deep:['마력수정',0x8aa5ef,6],ruins:['고대 파편',0xbaa77a,5],snow:['서리 광물',0x9edbf2,6],volcano:['흑요석',0xa35c4e,6],refugee:['식량',0xd2b46b,4]};
const townNPC={elf:['엘프 치유사 리엘','숲의 약초로 상처를 치료할 수 있어.'],refugee:['난민 대표 아론','식량과 약초가 우리에게 필요해.'],east:['교역상 카심','금화와 자원이 있다면 좋은 장비를 얻을 수 있지.'],shrine:['사제 세라','빛의 축복으로 상처를 회복하라.']};
export function buildZone(id,group){
 const isExtra=!!extra[id];let w=isExtra?{size:zones[id].size,obstacles:[],portals:[],npcs:[]}:oldBuild(id,group);w.enemies=[];w.resources=[];for(const n of w.npcs){if(n.name==='정찰병')n.lines=['북쪽 숲에서 망령 정찰병들이 발견되었다.','지도에서 고대의 숲을 선택해 조사하게.'];if(n.name==='대장장이 바르크')n.lines=['검은철은 평범한 철보다 단단하지.','광산에서 철광석을 채집하고 가방 메뉴를 열어 장비를 제작해 보게.'];if(n.name==='여관주인 마라')n.lines=['어서 오세요, 여행자.','가방 메뉴에서 휴식하거나 동료를 모집할 수 있어요.']}
 let seed=Array.from(id).reduce((a,c)=>a+c.charCodeAt(0),92);const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
 const mats=new Map(),geos=new Map();function m(c){if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.85}));return mats.get(c)}
 function shape(k){if(!geos.has(k))geos.set(k,k==='cone'?new T.ConeGeometry(1,1,7):k==='rock'?new T.IcosahedronGeometry(1,0):k==='cyl'?new T.CylinderGeometry(1,1,1,10):new T.BoxGeometry(1,1,1));return geos.get(k)}
 function obj(k,c,x,y,z,a,b,d,parent=group){const o=new T.Mesh(shape(k),m(c));o.position.set(x,y,z);o.scale.set(a,b,d);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o}
 function label(str,x,y,z,parent=group){const c=document.createElement('canvas');c.width=384;c.height=64;const ctx=c.getContext('2d');ctx.fillStyle='#111913e8';ctx.fillRect(0,0,384,64);ctx.fillStyle='#e6d2a4';ctx.font='26px sans-serif';ctx.textAlign='center';ctx.fillText(str,192,42);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const s=new T.Sprite(new T.SpriteMaterial({map:t,depthTest:false}));s.position.set(x,y,z);s.scale.set(6.4,1.1,1);parent.add(s)}
 if(isExtra){const [name,size,desc,color,theme]=extra[id];obj('box',color,0,-.15,0,size,.3,size);const half=size/2;
 for(let i=0;i<45;i++){const x=(rand()-.5)*(size-4),z=(rand()-.5)*(size-4);if(Math.abs(x)<8||Math.abs(z)<4)continue;const s=.7+rand()*1.4;if(theme==='forest'||theme==='snow'){obj('cyl',0x514534,x,s*.8,z,.25*s,1.6*s,.25*s);obj('cone',theme==='snow'?0xa7bec0:0x234a35,x,s*2.4,z,1.6*s,3.5*s,1.6*s)}else if(theme==='town'){if(i<14)obj('box',0x85765f,x,1.5,z,3,3,3)}else{obj('rock',theme==='fire'?0x5a3d37:0x66646b,x,s*.45,z,s,s*.9,s);if(theme==='fire'&&i%5===0){const o=obj('box',0xe26a24,x,.025,z,2.7,.05,2.5);o.material=new T.MeshBasicMaterial({color:0xb64b1d})}}}
 if(theme==='mine'||theme==='ruin'){for(let x=-half+2;x<half;x+=4){obj('box',0x67636a,x,2,-half+1,4,4,2);obj('box',0x67636a,x,2,half-1,4,4,2)}}
 if(townNPC[id]){const [name,line]=townNPC[id];w.npcs.push({name,x:0,z:0,lines:[line]});obj('cyl',0x9b815d,0,.8,0,.4,1.6,.4);obj('rock',0xd6bd97,0,1.75,0,.3,.33,.3);label(name,0,2.6,0)}
 }
 const list=encounters[id]||[];let i=0;
 for(const [name,hp,damage,xp,gold,color,count,boss] of list)for(let k=0;k<count;k++){const g=new T.Group();group.add(g);const x=(i%4-1.5)*7,z=-7-Math.floor(i/4)*5;g.position.set(x,0,z);i++;obj('cyl',color,0,.75,0,.48,1.5,.48,g);obj('rock',0xb9b3a1,0,1.65,0,.34,.4,.34,g);obj('box',color,.52,.9,0,.23,.85,.3,g);if(boss){g.scale.setScalar(2);obj('cone',0xd8b47e,0,2,0,.44,.6,.44,g)}const bar=obj('box',0xaf514c,0,2.15,0,1,.08,.08,g);label(name,0,2.65,0,g);w.enemies.push({key:id+':'+i,name,hp,max:hp,damage,xp,gold,boss:!!boss,g,bar,cd:0,wind:0,dead:false})}
 if(gathers[id]){const [name,color,count]=gathers[id];for(let i=0;i<count;i++){const x=(i%2?-1:1)*(8+Math.floor(i/2)*4),z=5-Math.floor(i/2)*4;const g=new T.Group();group.add(g);g.position.set(x,0,z);obj('rock',color,0,.55,0,.6,.85,.6,g);label(name,0,1.8,0,g);w.resources.push({key:id+':r'+i,name,x,z,g})}}
 return w;
}
