import * as T from 'three';
import {zones as base,buildZone as oldBuild} from './zones40.js?v=4.0.1';
const raids={deep:'검은철 수호자의 전당',crypt:'망령왕의 왕좌',snow:'얼음 거인의 성소',dragon:'아그론의 둥지',gate:'재의 집행자 왕좌'};
export const zones={...base,...Object.fromEntries(Object.entries(raids).map(([k,name])=>['raid_'+k,{name,size:46,desc:'독립 보스 전장 · 공격 범위를 피하며 싸우세요'}])),siege:{name:'에르덴 공성전',size:54,desc:'세 차례 침공으로부터 성문을 지켜라'},ambush:{name:'여행 중 기습',size:36,desc:'매복한 적을 물리치고 여행을 계속하라'}};
export function isBattle(id){return id.startsWith('raid_')||id==='siege'||id==='ambush'}
function shape(group,geo,color,x,y,z,scale=[1,1,1]){const m=new T.Mesh(geo,new T.MeshStandardMaterial({color,roughness:.83}));m.position.set(x,y,z);m.scale.set(...scale);m.castShadow=true;m.receiveShadow=true;group.add(m);return m}
function box(g,c,x,y,z,a,b,d){return shape(g,new T.BoxGeometry(1,1,1),c,x,y,z,[a,b,d])}
function text(g,str,x,z){const c=document.createElement('canvas');c.width=512;c.height=96;const ctx=c.getContext('2d');ctx.fillStyle='#171915e8';ctx.fillRect(0,0,512,96);ctx.strokeStyle='#b99c66';ctx.strokeRect(2,2,508,92);ctx.font='bold 32px sans-serif';ctx.fillStyle='#f0dfbf';ctx.textAlign='center';ctx.fillText(str,256,60);const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;const s=new T.Sprite(new T.SpriteMaterial({map:tex,depthTest:false}));s.position.set(x,3,z);s.scale.set(8,1.5,1);g.add(s)}
function portal(w,g,name,to,x,z,spawn={x:0,z:8}){w.portals.push({name,to,x,z,spawn});const ring=new T.Mesh(new T.RingGeometry(1.45,1.7,40),new T.MeshBasicMaterial({color:0xdbb776,side:T.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.set(x,.08,z);g.add(ring);text(g,name,x,z)}
function arena(g,size,color,theme){box(g,color,0,-.15,0,size,.3,size);const circle=new T.Mesh(new T.RingGeometry(size*.37,size*.38,64),new T.MeshBasicMaterial({color:0x9c8d73,side:T.DoubleSide}));circle.rotation.x=-Math.PI/2;circle.position.y=.03;g.add(circle);for(let i=0;i<12;i++){const a=i*Math.PI/6,x=Math.cos(a)*size*.45,z=Math.sin(a)*size*.45;box(g,0x77736c,x,2,z,1.4,4,1.4);shape(g,new T.ConeGeometry(1,1,6),theme==='fire'?0xa95b39:0x9b917e,x,4.6,z,[1.2,1.2,1.2])}}
function foe(g,key,name,hp,damage,x,z,wave=1){const a=new T.Group();g.add(a);a.position.set(x,0,z);shape(a,new T.CapsuleGeometry(.4,.75,4,8),0x526f66,0,1,0);shape(a,new T.IcosahedronGeometry(.31,0),0xabaea4,0,1.9,0);box(a,0x9d9b8c,.5,.9,.3,.1,.12,1.1);const bar=box(a,0xb95448,0,2.3,0,1,.07,.08);return {key,name,hp,max:hp,damage,xp:12,gold:4,boss:false,g:a,bar,cd:0,wind:0,dead:false,wave}}
export function buildZone(id,g){
 if(id.startsWith('raid_')){const source=id.slice(5);const hidden=new T.Group();const original=oldBuild(source,hidden);const boss=original.enemies.find(e=>e.boss);const colors={deep:0x41434e,crypt:0x46414b,snow:0x8eaaaf,dragon:0x4e3029,gate:0x373039};arena(g,46,colors[source],source==='dragon'?'fire':'stone');if(boss){g.add(boss.g);boss.g.position.set(0,0,-8);boss.pattern=source;boss.cd=1.5;boss.home=boss.g.position.clone()}
 // Dispose unused meshes, but preserve the boss's shared geometry/material references.
 const keep=new Set();boss?.g.traverse(o=>{if(o.geometry)keep.add(o.geometry);for(const m of [].concat(o.material||[])){keep.add(m);if(m.map)keep.add(m.map)}});
 const unused=new Set();hidden.traverse(o=>{if(o.geometry)unused.add(o.geometry);for(const m of [].concat(o.material||[])){unused.add(m);if(m.map)unused.add(m.map)}});for(const a of unused)if(!keep.has(a))a.dispose?.();
 const w={size:46,obstacles:[],portals:[],npcs:[],resources:[],enemies:boss?[boss]:[],battle:'raid'};portal(w,g,'전장 나가기',source,0,19);return w}
 if(id==='siege'||id==='ambush'){
 const size=zones[id].size,w={size,obstacles:[],portals:[],npcs:[],resources:[],enemies:[],battle:id,stage:1,objective:160,complete:false};
 if(id==='siege'){box(g,0x575b4b,0,-.15,0,size,.3,size);for(let x=-24;x<=24;x+=4)if(Math.abs(x)>4){box(g,0x777970,x,2,16,4,4,2);w.obstacles.push({x,z:16,w:4,d:2})}for(const x of [-5,5])box(g,0x8e8976,x,3,16,2,6,3);box(g,0x796448,0,2,17,5,4,.7);w.goal=new T.Vector3(0,0,13);text(g,'에르덴 성문',0,17);
 for(let wave=1;wave<=3;wave++)for(let i=0;i<4+wave*2;i++){const e=foe(g,'siege:'+wave+':'+i,'공성 망령',45+wave*20,7+wave*3,(i%5-2)*5,-17-Math.floor(i/5)*4,wave);e.g.visible=wave===1;w.enemies.push(e)}
 }else{arena(g,size,0x514b3b,'stone');for(let i=0;i<5;i++)w.enemies.push(foe(g,'ambush:'+i,'매복한 약탈자',55,9,(i-2)*4,-7));}
 portal(w,g,id==='siege'?'광장으로 귀환':'변경길로 철수',id==='siege'?'erden':'road',0,size/2-3,{x:0,z:id==='siege'?3:8});return w}
 const w=oldBuild(id,g);if(raids[id]){for(const e of w.enemies)if(e.boss)e.g.visible=false;w.enemies=w.enemies.filter(e=>!e.boss);portal(w,g,'보스 전장 입장','raid_'+id,0,-w.size/2+6,{x:0,z:13});}
 return w;
}
