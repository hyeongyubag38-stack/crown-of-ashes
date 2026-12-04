import * as T from 'three';
export function createCampaign(scene,mat,log){
 const state={population:36,morale:65,foodPolicy:'balanced',chapter:0,buildings:[],relations:{'잿빛 맹세':35,'성흔 교단':0,'철혈 동맹':-5,'검은 왕좌':-60},evidence:[],visited:new Set(),ending:'',nextWorld:18,decision:'',stance:'truth'};
 const regions=[{name:'에르덴 변경',x:0,z:5},{name:'북부 검은 영토',x:-27,z:-14},{name:'서부 왕국 폐허',x:-36,z:9},{name:'동부 도시국가',x:37,z:-4},{name:'남부 피난지대',x:25,z:10},{name:'중앙 금지구역',x:0,z:-39}];
 const geo=new T.BoxGeometry(1,1,1);
 function block(x,y,z,w,h,d,c){const m=new T.Mesh(geo,mat(c));m.position.set(x,y,z);m.scale.set(w,h,d);m.castShadow=true;m.receiveShadow=true;scene.add(m);return m}
 function structure(x,z,kind){if(kind==='ruin'){for(let j=0;j<5;j++){block(x+j*1.1,1+(j%2)*.5,z,.8,2+j%2,1,0x777975)}return}block(x,1.1,z,3,2.2,2.6,0x777061);const sh=new T.Shape();sh.moveTo(-1.8,0);sh.lineTo(1.8,0);sh.lineTo(0,1.6);sh.closePath();const roof=new T.Mesh(new T.ExtrudeGeometry(sh,{depth:3,bevelEnabled:false}),mat(0x524039));roof.position.set(x,2.2,z-1.5);roof.castShadow=true;scene.add(roof);block(x,.65,z+1.34,.65,1.3,.1,0x41352b)}
 structure(-36,9,'ruin');structure(37,-4,'house');structure(40,-8,'house');structure(25,10,'house');structure(0,-39,'ruin');
 for(const r of regions){const c=document.createElement('canvas');c.width=512;c.height=96;const ctx=c.getContext('2d');ctx.fillStyle='#191d19dd';ctx.fillRect(0,0,512,96);ctx.font='bold 34px sans-serif';ctx.textAlign='center';ctx.fillStyle='#e4cda1';ctx.fillText(r.name,256,59);const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;const sprite=new T.Sprite(new T.SpriteMaterial({map:tex,depthTest:false}));sprite.position.set(r.x,5,r.z);sprite.scale.set(7,1.3,1);scene.add(sprite)}
 const projects=[['치료소',-6,-4,24],['작업장',7,-4,32],['식량 저장고',-7,4,36],['감시 초소',10,3,42]];
 function develop(ore){const p=projects[state.buildings.length];if(!p||ore<p[3])return 0;structure(p[1],p[2],'house');state.buildings.push(p[0]);state.morale=Math.min(100,state.morale+5);log('주민들이 '+p[0]+'를 완공했다.');return p[3]}
 const evidence=['황실 문장이 새겨진 검은 깃발','인류 보존 계획 제7차 집행 기록','성흔 교단의 봉인된 증언','철혈 동맹의 비밀 거래 장부','난민이 보관한 황제의 서명','제1차 계약의 원본 일부'];
 function visit(i){const r=regions[i];if(!r||state.visited.has(i))return;state.visited.add(i);state.evidence.push(evidence[i]);state.chapter=state.evidence.length;log(r.name+'에서 '+evidence[i]+'을(를) 발견했다.');if(i===2)state.relations['성흔 교단']+=25;if(i===3)state.relations['철혈 동맹']+=25;if(i===4){state.population+=12;state.morale+=8;log('남부 난민들이 에르덴에 합류했다.')}if(i===5)state.relations['검은 왕좌']+=20}
 function world(t,food){if(t<state.nextWorld)return;state.nextWorld=t+22;const poor=food<30;state.morale=Math.max(0,Math.min(100,state.morale+(poor?-7:2)));if(poor){state.population=Math.max(5,state.population-2);log('식량 부족으로 주민 두 명이 도시를 떠났다.')}else{state.population+=2;state.relations['잿빛 맹세']=Math.min(100,state.relations['잿빛 맹세']+3)}}
 function finish(){const s=state.stance;state.ending=s==='mercy'?'공존의 첫 계약':s==='order'?'새로운 왕국':s==='power'?'재의 왕좌':'왕관 없는 새벽';log('최종 선택 — '+state.ending+'. '+(s==='mercy'?'검은 왕좌와 휴전 협상을 시작했다.':s==='order'?'인간 왕국의 재건을 선언했다.':s==='power'?'계약을 권력의 수단으로 봉인했다.':'제1차 계약의 기록을 대륙에 공개했다.'));return state.ending}
 return {state,regions,develop,visit,world,finish};
}
