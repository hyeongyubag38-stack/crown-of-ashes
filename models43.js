import * as T from 'three';
import {decorate as oldDecorate,animate as oldAnimate,isSharedArtTexture} from './art42.js?v=4.2';
export {isSharedArtTexture};
const mats={};
function material(key,color,metal=.1,rough=.65){if(!mats[key])mats[key]=new T.MeshStandardMaterial({color,metalness:metal,roughness:rough});return mats[key]}
const metal=()=>material('steel',0x7a8690,.75,.35),edge=()=>material('edge',0xc8c4b4,.8,.3),gold=()=>material('gold',0xb08a45,.65,.38),dark=()=>material('dark',0x252b30,.25,.85),leather=()=>material('leather',0x49352a,.05,.9),cloth=()=>material('cloth',0x632e2e,.05,.93),bone=()=>material('bone',0xb9a48a,.05,.77),red=()=>material('red',0x8f3b21,.15,.65);
const glow=(c)=>{const k='glow'+c;if(!mats[k])mats[k]=new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:2.2,roughness:.35});return mats[k]};
function mesh(g,geo,mat,x=0,y=0,z=0,sx=1,sy=1,sz=1){const m=new T.Mesh(geo,mat.clone());m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=true;m.receiveShadow=true;g.add(m);return m}
function sphere(g,mat,x,y,z,a,b,c){return mesh(g,new T.SphereGeometry(1,20,12),mat,x,y,z,a,b,c)}
function box(g,mat,x,y,z,a,b,c){return mesh(g,new T.BoxGeometry(1,1,1),mat,x,y,z,a,b,c)}
function lathe(g,mat,points,x=0,y=0,z=0,sx=1,sz=1){return mesh(g,new T.LatheGeometry(points.map(p=>new T.Vector2(...p)),24),mat,x,y,z,sx,1,sz)}
function rod(g,mat,a,b,r1,r2=r1){const p=new T.Vector3(...a),q=new T.Vector3(...b),d=q.clone().sub(p);const m=mesh(g,new T.CylinderGeometry(r2,r1,d.length(),10),mat,...p.clone().add(q).multiplyScalar(.5).toArray());m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return m}
function plate(g,mat,points,depth,x=0,y=0,z=0){const s=new T.Shape();points.forEach((p,i)=>i?s.lineTo(...p):s.moveTo(...p));s.closePath();return mesh(g,new T.ExtrudeGeometry(s,{depth,bevelEnabled:true,bevelThickness:.015,bevelSize:.015,bevelSegments:1,steps:1}),mat,x,y,z)}
function joint(g,x,y,z){const a=new T.Group();a.position.set(x,y,z);g.add(a);return a}
function cape(g,mat){const positions=[],indices=[];for(let y=0;y<=12;y++)for(let x=0;x<=12;x++){const u=x/12*2-1,v=y/12;positions.push(u*(.32+.26*v),1.63-v*1.2,-.21-.22*v+.055*Math.cos(u*12)*v)}for(let y=0;y<12;y++)for(let x=0;x<12;x++){const i=y*13+x;indices.push(i,i+13,i+1,i+1,i+13,i+14)}const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setIndex(indices);geo.computeVertexNormals();const m=mesh(g,geo,mat);m.material.side=T.DoubleSide;return m}
function knight(g,type){
 const boss=type==='boss',pal=type==='ellen'?material('blue',0x344b64,.05,.85):type==='rohan'?material('green',0x465b35,.05,.9):type==='mira'?material('violet',0x625175,.05,.9):cloth();
 const trim=boss?red():gold(),iron=boss?material('blackiron',0x38373c,.7,.4):metal(),root=joint(g,0,0,0);
 const cloak=cape(root,pal);
 lathe(root,leather(),[[0,.84],[.25,.84],[.29,1.03],[.30,1.29],[.34,1.52],[.24,1.67],[0,1.67]],0,0,0,1,.7);
 lathe(root,iron,[[.23,1.03],[.30,1.12],[.36,1.45],[.31,1.58],[.20,1.65]],0,0,0,1,.76);
 const chest=plate(root,iron,[[-.29,.23],[-.2,.36],[0,.39],[.2,.36],[.29,.23],[.18,-.02],[0,-.10],[-.18,-.02]],.06,0,1.22,.22);
 for(const x of [-1,1]){rod(root,edge(),[x*.04,1.58,.30],[x*.24,1.45,.30],.018);rod(root,trim,[0,1.48,.32],[x*.15,1.33,.31],.016);for(let i=0;i<3;i++)sphere(root,trim,x*.21,1.32+i*.08,.29,.026,.026,.026)}
 for(let i=0;i<4;i++)lathe(root,iron,[[.24+i*.012,1.01+i*.065],[.29+i*.012,1.055+i*.065],[.27+i*.012,1.07+i*.065]],0,0,0,1,.72);
 lathe(root,leather(),[[.29,.99],[.29,1.07]],0,0,0,1,.8);box(root,trim,0,1.035,.25,.12,.095,.045);
 for(const x of [-.22,.22]){plate(root,iron,[[-.12,.1],[.12,.1],[.15,-.21],[0,-.29],[-.15,-.21]],.025,x,1.0,.18);for(let i=0;i<2;i++)sphere(root,trim,x+(i-.5)*.13,.99,.23,.018,.018,.018)}
 const head=joint(root,0,1.72,0);
 if(type==='mira'||type==='rohan'){sphere(head,bone(),0,.14,0,.19,.25,.18);sphere(head,pal,0,.22,-.035,.23,.27,.22);sphere(head,bone(),0,.11,.12,.15,.18,.08);for(const x of [-.06,.06])sphere(head,dark(),x,.15,.191,.018,.011,.01)}
 else{lathe(head,iron,[[0,-.03],[.18,-.03],[.22,.09],[.22,.22],[.17,.33],[.10,.39],[0,.42]],0,0,0,1,.94);plate(head,dark(),[[-.18,.05],[-.21,.15],[.21,.15],[.18,.05],[0,-.04]],.035,0,.02,.19);box(head,edge(),0,.12,.237,.032,.25,.025);for(const x of [-.10,.10])box(head,boss?glow(0xff7030):dark(),x,.16,.244,.12,.028,.02);rod(head,edge(),[0,.37,.02],[0,.22,.21],.025);if(boss)for(const x of [-1,1])rod(head,trim,[x*.16,.27,0],[x*.35,.52,-.05],.09,.008)}
 const arms=[],legs=[];
 for(const s of [-1,1]){const a=joint(root,s*.37,1.51,0);arms.push(a);sphere(a,iron,0,0,0,.24,.20,.22);for(let k=0;k<3;k++)sphere(a,k===0?trim:iron,s*.045,-.07-k*.065,0,.21-k*.018,.09,.20);rod(a,leather(),[0,-.05,0],[0,-.35,0],.10);sphere(a,edge(),0,-.34,0,.115,.11,.12);rod(a,iron,[0,-.37,0],[0,-.61,0],.11,.085);sphere(a,dark(),0,-.65,0,.09,.115,.085);
 const l=joint(root,s*.15,.93,0);legs.push(l);rod(l,iron,[0,0,0],[0,-.32,0],.14,.12);sphere(l,edge(),0,-.33,.035,.125,.13,.135);rod(l,iron,[0,-.38,0],[0,-.73,0],.105,.085);box(l,dark(),0,-.81,.075,.20,.15,.31);for(let k=0;k<3;k++)box(l,iron,0,-.74,.12+k*.035,.18,.06,.04)}
 const weapon=joint(arms[1],0,-.66,0);if(type==='mira'){rod(weapon,leather(),[0,-.8,0],[0,.9,0],.033);sphere(weapon,glow(0x8de5de),0,.96,0,.10,.14,.10)}else{rod(weapon,leather(),[0,-.13,0],[0,.16,0],.045);sphere(weapon,trim,0,-.14,0,.065,.055,.06);box(weapon,trim,0,.16,0,.34,.055,.075);plate(weapon,edge(),[[-.075,.18],[.075,.18],[.067,1.03],[0,1.21],[-.067,1.03]],.025);rod(weapon,metal(),[0,.22,.04],[0,1.05,.04],.016)}
 weapon.rotation.x=Math.PI*.45;
 if(type==='ellen'||boss){const sh=joint(arms[0],0,-.34,.16);plate(sh,iron,[[-.23,.28],[0,.35],[.23,.28],[.22,-.09],[0,-.36],[-.22,-.09]],.055);for(const a of [[-.2,.24],[.2,.24],[0,-.31]])sphere(sh,trim,a[0],a[1],.07,.033,.033,.033);rod(sh,trim,[0,-.24,.075],[0,.25,.075],.027);rod(sh,trim,[-.16,.08,.075],[.16,.08,.075],.025)}
 return {root,arms,legs,cloak,weapon};
}
function dragon(g){const root=joint(g,0,0,0),hide=material('dragon',0x663b31,.15,.8),scale=material('scales',0x9a5c3f,.25,.63),mem=material('membrane',0x75352b,.05,.85),horn=bone();
 sphere(root,hide,0,.76,0,.47,.55,.83);sphere(root,scale,0,.85,.35,.40,.40,.52);
 for(let i=0;i<7;i++){const z=-.45+i*.15;mesh(root,new T.ConeGeometry(.1,.25,5),horn,0,1.26-Math.abs(z)*.16,z)}
 let p=[0,.68,-.65];for(let i=0;i<9;i++){const q=[Math.sin(i*.4)*.3,.55-i*.045,-.82-i*.16];rod(root,scale,p,q,.17*(1-i/11),.15*(1-i/11));p=q}
 rod(root,hide,[0,.9,.52],[0,1.45,.86],.25,.20);sphere(root,scale,0,1.5,1,.27,.25,.34);sphere(root,hide,0,1.39,1.25,.22,.12,.28);for(const s of [-1,1]){sphere(root,glow(0xffb52e),s*.19,1.58,1.13,.055,.04,.04);rod(root,horn,[s*.17,1.68,.94],[s*.31,1.91,.67],.085,.006);for(let i=0;i<3;i++)rod(root,horn,[s*(.12+i*.035),1.37,1.35-i*.08],[s*(.12+i*.035),1.30,1.35-i*.08],.024,.003)}
 const legs=[],wings=[];for(const s of [-1,1]){for(const z of [-.42,.42]){const l=joint(root,s*.35,.7,z);legs.push(l);rod(l,hide,[0,0,0],[s*.23,-.28,.08],.15,.12);rod(l,scale,[s*.23,-.28,.08],[s*.24,-.62,.18],.10,.07);for(let i=0;i<3;i++)rod(l,horn,[s*.24+(i-1)*.07,-.61,.18],[s*.24+(i-1)*.07,-.65,.34],.035,.004)}
 const w=joint(root,s*.30,1.03,-.13);wings.push(w);const pts=[[0,0,0],[s*.75,.55,-.1],[s*1.65,.38,-.32],[s*1.25,.05,-.6],[s*.85,-.04,-.84],[s*.46,-.05,-.65]];for(let i=1;i<pts.length;i++)rod(w,scale,pts[0],pts[i],.045,.014);const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pts.flat(),3));geo.setIndex([0,1,2,0,2,3,0,3,4,0,4,5]);geo.computeVertexNormals();const m=mesh(w,geo,mem);m.material.side=T.DoubleSide}
 return {root,legs,arms:[],wings};
}
function golem(g){const root=joint(g,0,0,0),rock=material('rock',0x676675,.1,.9),crystal=glow(0x7c9aff),legs=[],arms=[];const chunk=(p,x,y,z,a,b,c)=>mesh(p,new T.DodecahedronGeometry(1,0),rock,x,y,z,a,b,c);chunk(root,0,1.25,0,.5,.65,.35);chunk(root,0,1.92,0,.30,.31,.28);for(const s of [-1,1]){sphere(root,crystal,s*.12,1.97,.245,.055,.055,.045);const a=joint(root,s*.49,1.48,0);arms.push(a);chunk(a,0,-.09,0,.31,.35,.30);chunk(a,s*.06,-.49,0,.26,.34,.24);const l=joint(root,s*.24,.88,0);legs.push(l);chunk(l,0,-.25,0,.22,.31,.24);chunk(l,0,-.67,.08,.25,.22,.32);for(let i=0;i<3;i++)mesh(a,new T.OctahedronGeometry(.16),crystal,s*.17,-.1-i*.16,.22,.65,1.4,.65)}mesh(root,new T.OctahedronGeometry(.23),crystal,0,1.36,.34,.8,1.2,.6);return {root,arms,legs}}
export function applyModel(g,type,keep=[]){if(g.userData.model)return;for(const c of g.children)if(!keep.includes(c)&&(!c.isSprite||c===g.userData.art?.sprite))c.visible=false;const data=type==='dragon'?dragon(g):type==='golem'?golem(g):knight(g,type);g.userData.model={...data,last:g.position.clone(),t:0,type};}
export function animateModel(g,dt,angle){const a=g.userData.model;if(!a){oldAnimate(g,dt,angle);return}const moved=g.position.distanceToSquared(a.last)>.00003;a.last.copy(g.position);a.t+=dt*(moved?10:2);const swing=moved?Math.sin(a.t)*.48:0;for(let i=0;i<a.legs.length;i++)a.legs[i].rotation.x=swing*(i%2?1:-1);for(let i=0;i<a.arms.length;i++)a.arms[i].rotation.x=-swing*(i%2?1:-1);a.root.position.y=moved?Math.abs(Math.sin(a.t))*.035:Math.sin(a.t)*.012;if(a.cloak)a.cloak.rotation.x=moved?-.10+Math.sin(a.t)*.04:0;if(a.wings)for(let i=0;i<a.wings.length;i++)a.wings[i].rotation.z=Math.sin(a.t*.6)*.18*(i?1:-1);}
export function decorate(w,g,id){oldDecorate(w,g,id);for(const e of w.enemies){if(e.boss)applyModel(e.g,/화룡/.test(e.name)?'dragon':/수호자|거인/.test(e.name)?'golem':'boss',[e.bar]);else if(/기사|해골|망령|골렘/.test(e.name))applyModel(e.g,/골렘/.test(e.name)?'golem':'boss',[e.bar])}for(const n of w.npcs){if(n.name==='엘렌'){const o=g.children.find(o=>o.isGroup&&Math.abs(o.position.x-n.x)<.01&&Math.abs(o.position.z-n.z)<.01);if(o)applyModel(o,'ellen')}}}
