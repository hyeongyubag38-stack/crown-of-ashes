import * as T from 'three';
export function enrichWorld(scene,mat,renderer){
let seed=8701;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
const boxGeo=new T.BoxGeometry(1,1,1),rockGeo=new T.IcosahedronGeometry(1,1);
function box(c,x,y,z,w,h,d,parent=scene){const o=new T.Mesh(boxGeo,mat(c));o.position.set(x,y,z);o.scale.set(w,h,d);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o}
function roof(x,z,w,d,y,h,c=0x524039){const sh=new T.Shape();sh.moveTo(-w/2,0);sh.lineTo(w/2,0);sh.lineTo(0,h);sh.closePath();const m=new T.Mesh(new T.ExtrudeGeometry(sh,{depth:d,bevelEnabled:false}),mat(c));m.position.set(x,y,z-d/2);m.castShadow=true;m.receiveShadow=true;scene.add(m);return m}
function arch(x,z){const g=new T.Group();g.position.set(x,0,z);scene.add(g);for(const side of [-1,1]){box(0x777975,side*2.15,2.5,0,1.2,5,2.1,g);box(0x98958b,side*2.15,5.05,0,1.45,.4,2.35,g);for(let j=0;j<3;j++)box(0x777975,side*2.15+(j-1)*.45,5.5,0,.3,.6,2.1,g)}box(0x777975,0,4.65,0,3.5,1.05,1.35,g);for(let j=0;j<7;j++)box(0x98958b,(j-3)*.62,5.4,0,.36,.55,1.55,g);return g}
arch(0,14);arch(0,-14);
for(const x of [-12,12])for(const z of [-12,12]){box(0x41352b,x,2.4,z,1.8,4.8,1.8);roof(x,z,2.5,2.5,4.8,1.6);const banner=new T.Mesh(new T.PlaneGeometry(.85,1.6),new T.MeshStandardMaterial({color:0x8c3c31,side:T.DoubleSide}));banner.position.set(x,3.6,z+1);scene.add(banner);box(0xbba06c,x,4.45,z+1,.95,.07,.07)}
// central keep with stepped buttresses and clerestory
box(0x777975,0,2.5,-10,5.8,5,3.7);roof(0,-10,6.5,4.2,5,2.6);
for(const side of [-1,1]){box(0x98958b,side*2.55,2.1,-8.05,.65,4.2,.65);box(0x777975,side*2.6,.5,-8.05,1.1,1,1.1)}
const glow=new T.MeshStandardMaterial({color:0xffb66a,emissive:0xff922f,emissiveIntensity:2});for(let j=-1;j<=1;j++){const o=box(0x777975,j*1.25,3.8,-8.1,.5,1.2,.08);o.material=glow}
// courtyard well, workshops, crates and ruined masonry
const well=new T.Mesh(new T.CylinderGeometry(1.1,1.25,.85,12,1,true),mat(0x777975));well.position.set(5,.45,-3);scene.add(well);const inside=new T.Mesh(new T.CircleGeometry(.95,24),new T.MeshStandardMaterial({color:0x183b39,roughness:.24}));inside.rotation.x=-Math.PI/2;inside.position.set(5,.35,-3);scene.add(inside);
for(let j=0;j<12;j++){const x=-6+rand()*3,z=2+rand()*3;box(0x41352b,x,.32,z,.62,.64,.62)}
for(let j=0;j<24;j++){const x=15+rand()*5,z=-18+rand()*5;const o=box(0x777975,x,.22,z,.7+rand(),.45,.6);o.rotation.y=rand()*6}
// pond is outside movement destinations; opaque animated ripples avoid transparency sorting
const waterGeo=new T.CircleGeometry(1,64);const waterMat=new T.ShaderMaterial({uniforms:{t:{value:0},night:{value:0}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;uniform float t;uniform float night;void main(){vec2 p=v*2.-1.;float r=length(p);float a=sin(p.x*38.+sin(p.y*17.+t*.5)*2.+t)+sin(p.y*55.+p.x*8.-t*.8);vec3 c=mix(vec3(.045,.12,.13),vec3(.19,.33,.32),smoothstep(-1.,2.,a));c*=1.-night*.55;c=mix(c,vec3(.12,.16,.11),smoothstep(.86,1.,r));gl_FragColor=vec4(c,1.);}'});const water=new T.Mesh(waterGeo,waterMat);water.rotation.x=-Math.PI/2;water.position.set(31,1.15,25);water.scale.set(10,7,1);scene.add(water);
for(let j=0;j<32;j++){const a=j/32*Math.PI*2;const o=new T.Mesh(rockGeo,mat(0x62645a));o.position.set(31+Math.cos(a)*10,1.15,25+Math.sin(a)*7);o.scale.set(.65+rand(),.4+rand()*.3,.65+rand());o.rotation.y=rand()*6;scene.add(o)}
// instanced scrub and ground stones
const inst=new T.InstancedMesh(rockGeo,mat(0x536047),380),dummy=new T.Object3D();for(let j=0;j<380;j++){let x=(rand()-.5)*110,z=(rand()-.5)*110;if(Math.abs(x)<17&&Math.abs(z)<17||Math.abs(x)<3||Math.abs(z)<3||Math.hypot(x-31,z-25)<12){dummy.scale.setScalar(0)}else dummy.scale.set(.15+rand()*.65,.08+rand()*.24,.2+rand()*.5);dummy.position.set(x,.12,z);dummy.rotation.set(0,rand()*6,0);dummy.updateMatrix();inst.setMatrixAt(j,dummy.matrix)}scene.add(inst);
// airborne ash, rendered in one draw call
const n=420,arr=new Float32Array(n*3);for(let j=0;j<n;j++){arr[j*3]=(rand()-.5)*85;arr[j*3+1]=rand()*13;arr[j*3+2]=(rand()-.5)*85}const pg=new T.BufferGeometry();pg.setAttribute('position',new T.BufferAttribute(arr,3));const ash=new T.Points(pg,new T.PointsMaterial({color:0xc5b99d,size:.075,transparent:true,opacity:.55,depthWrite:false}));scene.add(ash);
return {update(t,night,dt){waterMat.uniforms.t.value=t;waterMat.uniforms.night.value=night;for(let j=0;j<n;j++){arr[j*3]+=dt*.35;arr[j*3+1]-=dt*.15;if(arr[j*3+1]<0)arr[j*3+1]=13;if(arr[j*3]>43)arr[j*3]=-43}pg.attributes.position.needsUpdate=true;scene.fog.density=.009+night*.008;ash.rotation.y=t*.003},quality(q){ash.visible=q>=1;inst.visible=q>=.8;renderer.shadowMap.enabled=q>=.8}};
}
