import * as T from 'three';
import {applyModel,animateModel as animate} from './models43.js?v=4.3';
const SAVE='crown-of-ashes-4.0';
export const items={
 '낡은 검':{atk:0,kind:'weapon'},'철검':{atk:8,kind:'weapon',cost:{철광석:3,금화:15}},'수정검':{atk:19,kind:'weapon',cost:{철광석:3,마력수정:4,금화:45}},'서리의 검':{atk:32,kind:'weapon',cost:{'서리 광물':4,마력수정:3,금화:85}},'재의 왕검':{atk:50,kind:'weapon',cost:{흑요석:5,'고대 파편':4,금화:150}},
 '가죽 갑옷':{def:3,kind:'armor',cost:{금화:25}},'철갑옷':{def:7,kind:'armor',cost:{철광석:5,금화:40}},'수호자의 갑옷':{def:13,kind:'armor',cost:{마력수정:4,철광석:5,금화:80}},'화룡 갑옷':{def:20,kind:'armor',cost:{흑요석:5,'서리 광물':3,금화:140}}
};
const quests=[
 ['첫 인사','엘렌과 대화',s=>s.talked.includes('엘렌'),20,25],
 ['숲의 약초','약초 3개 채집',s=>(s.gather.약초||0)>=3,30,35],
 ['늑대의 위협','회색 늑대 5마리 처치',s=>(s.kills['회색 늑대']||0)>=5,35,50],
 ['검은철의 시작','철광석 5개 채집',s=>(s.gather.철광석||0)>=5,40,60],
 ['첫 번째 무기','철검 제작',s=>s.owned.includes('철검'),35,60],
 ['지하의 수호자','검은철 수호자 처치',s=>!!s.kills['검은철 수호자'],100,130],
 ['제국의 흔적','고대 파편 3개 채집',s=>(s.gather['고대 파편']||0)>=3,65,90],
 ['피난민의 친구','난민 대표 아론과 대화',s=>s.talked.includes('난민 대표 아론'),30,40],
 ['왕의 망령','망령의 왕 처치',s=>!!s.kills['망령의 왕'],140,180],
 ['얼음과 불','얼음 거인 처치 및 흑요석 3개 채집',s=>!!s.kills['얼음 거인']&&(s.gather.흑요석||0)>=3,160,200],
 ['용 사냥꾼','고대 화룡 아그론 처치',s=>!!s.kills['고대 화룡 아그론'],250,350],
 ['재의 집행','재의 집행자 처치',s=>!!s.kills['재의 집행자'],500,700]
];
const fresh=()=>({level:1,xp:0,hp:120,stamina:100,gold:50,bag:{물약:4,식량:2},owned:['낡은 검'],weapon:'낡은 검',armor:'',kills:{},gather:{},talked:[],claimed:[],companions:[],dead:{},nodes:{},visited:[],time:0,zone:'erden',tactic:'balanced'});
export function createRPG({hero,scene,log,zone,world,blocked,respawn,allowed}){
 let s=fresh();try{const old=JSON.parse(localStorage.getItem(SAVE));if(old&&old.level)s={...s,...old}}catch{}
 let attackCD=0,skillCD=0,dashCD=0,invuln=0,guard=false,fx=[],comp=[],compCD=0,saveTime=0,menu=false;
 const $=id=>document.getElementById(id),maxHP=()=>120+(s.level-1)*22,threshold=()=>60+s.level*40,atk=()=>18+s.level*4+(items[s.weapon]?.atk||0),def=()=>items[s.armor]?.def||0;
 const save=()=>{try{localStorage.setItem(SAVE,JSON.stringify(s))}catch{}};
 function xp(n){s.xp+=n;while(s.xp>=threshold()){s.xp-=threshold();s.level++;s.hp=maxHP();log('레벨 '+s.level+' 달성!')}save()}
 function add(name,n){if(name==='금화')s.gold+=n;else s.bag[name]=(s.bag[name]||0)+n}
 function pay(cost){if(!Object.entries(cost).every(([k,v])=>(k==='금화'?s.gold:s.bag[k]||0)>=v))return false;for(const [k,v] of Object.entries(cost)){if(k==='금화')s.gold-=v;else s.bag[k]-=v}return true}
 function flash(p,c,r=2,duration=.35){const m=new T.Mesh(new T.RingGeometry(.8,1,32),new T.MeshBasicMaterial({color:c,transparent:true,opacity:.9,side:T.DoubleSide,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.copy(p);m.position.y=.1;scene.add(m);fx.push({m,t:duration,total:duration,r})}
 function defeat(e){if(e.dead)return;e.dead=true;e.g.visible=false;if(!world().battle||world().battle==='raid')s.dead[e.key]=s.time;s.kills[e.name]=(s.kills[e.name]||0)+1;s.gold+=e.gold;xp(e.xp);if(e.boss){add('보스 증표',1);log(e.name+' 토벌! 증표 획득')}else if(Math.random()<.25)add('물약',1);log(e.name+' 처치 · 금화 +'+e.gold);save()}
 function hit(e,n){if(e.dead)return;e.hp-=n;e.bar.scale.x=Math.max(.01,e.hp/e.max);flash(e.g.position,0xeab780,1.2);if(e.hp<=0)defeat(e)}
 const active=e=>!e.dead&&e.g.visible;const nearby=(r)=>world().enemies.filter(e=>active(e)&&e.g.position.distanceTo(hero.position)<=r).sort((a,b)=>a.g.position.distanceTo(hero.position)-b.g.position.distanceTo(hero.position));
 function attack(skill=false){if(blocked()||menu||attackCD>0||skill&&skillCD>0)return;if(s.stamina<(skill?30:8))return;attackCD=skill?.8:.48;if(hero.userData.model)hero.userData.model.attack=.42;s.stamina-=skill?30:8;if(skill)skillCD=5;const es=nearby(skill?6:3.5);flash(hero.position,skill?0x9bdde9:0xe8c580,skill?6:3.5);if(es.length){const d=es[0].g.position.clone().sub(hero.position);hero.rotation.y=Math.atan2(d.x,d.z);for(const e of es.slice(0,skill?8:2))hit(e,atk()*(skill?2.1:1))}}
 function dodge(){if(blocked()||menu||dashCD>0||s.stamina<22)return;s.stamina-=22;dashCD=1.2;invuln=.55;const a=hero.rotation.y;for(let i=0;i<8;i++){const x=hero.position.x+Math.sin(a)*.48,z=hero.position.z+Math.cos(a)*.48;if(allowed(x,z))hero.position.set(x,0,z)}flash(hero.position,0xb0d1d9,2)}
 function potion(){if(blocked()||s.hp>=maxHP()||!s.bag.물약)return;s.bag.물약--;s.hp=Math.min(maxHP(),s.hp+65);log('회복 물약 사용');save();renderMenu()}
 function collect(n){if(blocked()||!n.g.visible)return;n.g.visible=false;s.nodes[n.key]=s.time;add(n.name,1);s.gather[n.name]=(s.gather[n.name]||0)+1;xp(4);log(n.name+' +1');save()}
 function talk(name){if(!s.talked.includes(name))s.talked.push(name);save()}
 function refreshParty(){for(const p of comp){scene.remove(p.g);p.g.traverse(o=>{o.geometry?.dispose();o.material?.dispose()})}comp=[];for(let i=0;i<s.companions.length;i++){const g=new T.Group();const m=new T.Mesh(new T.CapsuleGeometry(.33,.72,4,8),new T.MeshStandardMaterial({color:[0x829cb1,0xb2a5d8,0x92b47b][i]}));m.position.y=1;g.add(m);const h=new T.Mesh(new T.SphereGeometry(.25,10,8),new T.MeshStandardMaterial({color:0xd0b59a}));h.position.y=1.75;g.add(h);g.position.copy(hero.position);scene.add(g);applyModel(g,s.companions[i]==='엘렌'?'ellen':s.companions[i]==='미라'?'mira':'rohan');comp.push({g,name:s.companions[i]})}}
 function enter(id){for(const f of fx){scene.remove(f.m);f.m.geometry.dispose();f.m.material.dispose()}fx=[];guard=false;s.zone=id;if(!s.visited.includes(id))s.visited.push(id);for(const e of world().enemies){const t=s.dead[e.key];if((!world().battle||world().battle==='raid')&&t!==undefined&&(e.boss||s.time-t<75)){e.dead=true;e.g.visible=false}}for(const n of world().resources){const t=s.nodes[n.key];if(t!==undefined&&s.time-t<45)n.g.visible=false}refreshParty();save()}
 function update(dt){if(blocked()||menu)return;s.time+=dt;attackCD=Math.max(0,attackCD-dt);skillCD=Math.max(0,skillCD-dt);dashCD=Math.max(0,dashCD-dt);invuln=Math.max(0,invuln-dt);s.stamina=Math.min(100,s.stamina+dt*(guard?4:17));saveTime+=dt;if(saveTime>8){saveTime=0;save()}
 const w=world();
 function hurt(amount){if(invuln>0)return;let damage=Math.max(1,amount-def());if(s.tactic==='defense'&&s.companions.includes('엘렌'))damage*=.8;if(guard&&s.stamina>=8){damage*=.28;s.stamina-=8}s.hp-=damage;flash(hero.position,0xbf514c,1.5)}
 for(const e of w.enemies){if(!active(e))continue;const d=hero.position.clone().sub(e.g.position),r=d.length();e.cd-=dt;
 if(e.boss&&e.pattern){
 const phase=e.hp/e.max<.45?2:1;
 if(e.wind>0){e.wind-=dt;if(e.wind<=0){const dist=hero.position.distanceTo(e.target);if(e.kind==='ring'?dist>=e.radius*.5&&dist<=e.radius:dist<=e.radius)hurt(e.damage*(phase===2?1.35:1));e.cd=phase===2?1.15:1.85;e.warning=null}continue}
 if(r>4.5){d.normalize();e.g.position.addScaledVector(d,dt*(phase===2?3.1:2.1));e.g.rotation.y=Math.atan2(d.x,d.z)}
 if(e.cd<=0&&r<15){e.turn=(e.turn||0)+1;const types={deep:['self','aim'],crypt:['ring','aim'],snow:['self','ring'],dragon:['aim','self'],gate:['ring','aim','self']};e.kind=types[e.pattern][(e.turn-1)%types[e.pattern].length];e.radius=(e.kind==='self'?5:e.kind==='ring'?8:4)+(phase===2?1.5:0);e.target=(e.kind==='aim'?hero.position:e.g.position).clone();e.wind=phase===2?.8:1.15;
 const geom=e.kind==='ring'?new T.RingGeometry(e.radius*.5,e.radius,48):new T.CircleGeometry(e.radius,48);const m=new T.Mesh(geom,new T.MeshBasicMaterial({color:0xf05d35,transparent:true,opacity:.32,side:T.DoubleSide,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.copy(e.target);m.position.y=.09;scene.add(m);fx.push({m,t:e.wind,total:e.wind,r:0});if(phase===2&&!e.enraged){e.enraged=true;log(e.name+' 격노! 공격 속도 상승')} }
 continue}
 if(e.wind>0){e.wind-=dt;if(e.wind<=0){if(r<3.1)hurt(e.damage);e.cd=1.5}continue}
 if(w.battle==='siege'&&r>5){const q=w.goal.clone().sub(e.g.position),dist=q.length();if(dist>1.7)e.g.position.addScaledVector(q.normalize(),dt*2.5);else if(e.cd<=0){w.objective=Math.max(0,w.objective-e.damage);e.cd=1.5}continue}
 if(r<17&&r>2){d.normalize();e.g.position.addScaledVector(d,3.3*dt);e.g.rotation.y=Math.atan2(d.x,d.z)}else if(r<=2.4&&e.cd<=0){e.wind=.45;flash(e.g.position,0xc85a40,2.5,.45)}}
 if(w.battle==='siege'&&!w.complete){if(w.objective<=0){w.complete=true;log('성문 함락 · 방어 실패');respawn();return}if(!w.enemies.some(active)){if(w.stage<3){w.stage++;for(const e of w.enemies)if(e.wave===w.stage)e.g.visible=true;log('공성전 '+w.stage+'/3차 침공 시작')}else{w.complete=true;add('금화',100);xp(150);log('에르덴 방어 성공! 금화 100 · XP 150')}}}
 if(w.battle==='ambush'&&!w.complete&&!w.enemies.some(active)){w.complete=true;add('금화',20);log('기습 격퇴 · 지도에서 여행을 계속할 수 있다.');save()}
 compCD-=dt;for(let i=0;i<comp.length;i++){const p=comp[i];const enemy=nearby(12)[0];const spread=s.tactic==='spread'?5:s.tactic==='defense'?1.3:2;const target=(s.tactic==='attack'&&enemy&&p.name!=='미라'?enemy.g.position:hero.position).clone().add(new T.Vector3((i-1)*spread,0,s.tactic==='attack'?1.5:s.tactic==='spread'?4:3));p.g.position.lerp(target,Math.min(1,dt*5));if(compCD<=0){if(p.name==='미라')s.hp=Math.min(maxHP(),s.hp+(s.tactic==='defense'?18:12));else {const e=nearby(7)[0];if(e)hit(e,(p.name==='엘렌'?15:19)*(s.tactic==='attack'?1.35:s.tactic==='defense'?.8:1))}}}if(compCD<=0)compCD=1.8;
 for(const f of fx){f.t-=dt;f.m.scale.setScalar(1+(1-f.t/f.total)*f.r);f.m.material.opacity=Math.max(0,f.t/f.total)*(f.r===0?.4:1);if(f.t<=0){scene.remove(f.m);f.m.geometry.dispose();f.m.material.dispose()}}fx=fx.filter(f=>f.t>0);
 if(s.hp<=0){s.hp=maxHP();s.gold=Math.floor(s.gold*.85);log('전투불능 · 에르덴에서 회복 (금화 15% 손실)');respawn();save()}}
 function renderHUD(){const w=world(),boss=w.enemies.find(e=>e.boss&&!e.dead);$('battlehud').hidden=!w.battle;$('battlehud').textContent=w.battle==='siege'?'공성전 '+w.stage+'/3 · 성문 '+w.objective+'/160'+(w.complete?' · 방어 성공':''):w.battle==='ambush'?(w.complete?'기습 격퇴':'기습 · 남은 적 '+w.enemies.filter(active).length):boss?boss.name+' · '+Math.ceil(boss.hp)+'/'+boss.max+' HP · '+(boss.hp/boss.max<.45?'2페이즈':'1페이즈'):'보스 토벌 완료';$('rpgstats').textContent='Lv.'+s.level+' · HP '+Math.ceil(s.hp)+'/'+maxHP()+' · 기력 '+Math.floor(s.stamina)+' · 금화 '+s.gold;$('hpbar').style.width=Math.max(0,s.hp/maxHP()*100)+'%';$('stbar').style.width=s.stamina+'%';$('skill').textContent=skillCD>0?'스킬 '+skillCD.toFixed(1):'광역 Q';$('roll').textContent=dashCD>0?'회피 '+dashCD.toFixed(1):'회피';$('pot').textContent='물약 '+(s.bag.물약||0);$('rpgside').textContent='경험치 '+s.xp+'/'+threshold()+' · 공격 '+atk()+' · 방어 '+def()+' · '+s.weapon+' / '+(s.armor||'방어구 없음');}
 function renderMenu(){if(!menu)return;const p=$('panelbody');p.replaceChildren();const heading=t=>{const h=document.createElement('h3');h.textContent=t;p.append(h)};const line=t=>{const a=document.createElement('p');a.textContent=t;p.append(a)};const btn=(t,fn,disabled=false)=>{const b=document.createElement('button');b.textContent=t;b.disabled=disabled;b.onclick=()=>{fn();save();renderMenu()};p.append(b)};
 heading('가방 · 장비');line(Object.entries(s.bag).filter(([,n])=>n>0).map(([k,v])=>k+' '+v).join(' · '));line('금화 '+s.gold+' · '+s.weapon+' · '+(s.armor||'방어구 없음'));for(const k of s.owned)btn('장착: '+k,()=>{s[items[k].kind]=k},s[items[k].kind]===k);
 if(['forge','east'].includes(zone())){heading('제작 및 장비 구매');for(const [name,it] of Object.entries(items))if(it.cost&&!s.owned.includes(name))btn(name+' / '+Object.entries(it.cost).map(([k,v])=>k+' '+v).join(', '),()=>{if(pay(it.cost)){s.owned.push(name);log(name+' 제작/구매 완료')}else log('재료 부족')})}
 if(['erden','east','inn','shrine','elf'].includes(zone())){heading('상점과 휴식');btn('물약 구매 · 12금화',()=>{if(pay({금화:12}))add('물약',1)});btn('휴식 · 8금화',()=>{if(pay({금화:8})){s.hp=maxHP();s.stamina=100;log('휴식을 마쳤다')}});for(const [k,v] of Object.entries(s.bag))if(!['물약','식량','보스 증표'].includes(k)&&v>0)btn(k+' 판매 · 5금화',()=>{s.bag[k]--;s.gold+=5})}
 if(['inn','barracks'].includes(zone())){heading('동료 모집');for(const [name,cost] of [['엘렌',35],['미라',50],['로한',65]])btn(name+' 영입 · '+cost+'금화',()=>{if(pay({금화:cost})){s.companions.push(name);refreshParty();log(name+' 합류')}},s.companions.includes(name))}
 heading('퀘스트');for(let i=0;i<quests.length;i++){const [name,desc,done,g,x]=quests[i];line((s.claimed.includes(i)?'완료 · ':done(s)?'보상 가능 · ':'진행 중 · ')+name+' — '+desc);if(!s.claimed.includes(i)&&done(s))btn('보상 수령 '+g+'금화 / XP '+x,()=>{s.claimed.push(i);s.gold+=g;xp(x);log(name+' 완료')})}
 heading('기록');line('처치 '+Object.values(s.kills).reduce((a,b)=>a+b,0)+' · 방문 '+s.visited.length+' · 동료 '+(s.companions.join(', ')||'없음'));btn('저장',()=>log('게임 저장 완료'));btn('새 게임 (기록 삭제)',()=>{if(confirm('모든 4.0 기록을 삭제할까요?')){localStorage.removeItem(SAVE);location.reload()}})}
 function toggle(force){menu=typeof force==='boolean'?force:!menu;$('rpgpanel').classList.toggle('active',menu);if(menu)renderMenu()}
 return {s,enter,update,attack,dodge,potion,collect,talk,renderHUD,toggle,isMenu:()=>menu,animateParty:(dt,angle)=>{for(const p of comp)animate(p.g,dt,angle)},setGuard:v=>guard=v,setTactic:v=>{if(['balanced','attack','defense','spread'].includes(v)){s.tactic=v;save();log('파티 전술 변경: '+({balanced:'균형',attack:'공격',defense:'방어',spread:'산개'})[v])}},save};
}
