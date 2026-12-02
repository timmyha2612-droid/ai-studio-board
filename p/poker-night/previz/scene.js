// Poker Night: the back room set, the four characters as legless stand-in markers, chips and cards.
// ai-studio previz scene module: build(ctx) builds the sets into ctx.G[<scene key>] and returns stage(s, t, f),
// which poses every mover for timeline frame f (24 fps). Every pose is a pure function of f.
export function build({ THREE, G }) {
const sc=G.room;const fill=new THREE.DirectionalLight(0xfff1dd,0.35);fill.position.set(1.5,2.5,2);sc.add(fill);
const mats=[];const M=(c,o={})=>{const m=new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.8},o));m.userData.c=c;mats.push(m);return m};
const box=(w,h,d,m)=>{const g=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);g.castShadow=g.receiveShadow=true;return g};
const cyl=(rt,rb,h,m,s=20)=>{const g=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,s),m);g.castShadow=g.receiveShadow=true;return g};
// room
sc.add(new THREE.HemisphereLight(0xc9d6ce,0x2a2622,0.75));
const floor=box(8,0.02,8,M(0x2a2420));floor.position.y=-0.01;sc.add(floor);
const wall=box(8,4,0.1,M(0x1a1714));wall.position.set(0,2,-2.6);sc.add(wall);
const wall2=wall.clone();wall2.position.z=2.6;sc.add(wall2);
// table
const felt=box(1.7,0.04,1.25,M(0x1f5a3f));felt.position.y=0.74;sc.add(felt);
const rail=M(0x5a1f1a);
[[0,0.79,0.66,1.84,0.08,0.12],[0,0.79,-0.66,1.84,0.08,0.12],[0.89,0.79,0,0.12,0.08,1.44],[-0.89,0.79,0,0.12,0.08,1.44]].forEach(a=>{const b=box(a[3],a[4],a[5],rail);b.position.set(a[0],a[1],a[2]);sc.add(b)});
const leg=cyl(0.06,0.08,0.72,M(0x2b1d14));leg.position.y=0.36;sc.add(leg);
// lamp
const shade=cyl(0.08,0.32,0.22,M(0x2c2a26,{side:THREE.DoubleSide}),24);shade.position.set(0,1.78,0);sc.add(shade);
const bulb=new THREE.Mesh(new THREE.SphereGeometry(0.05,12,12),new THREE.MeshBasicMaterial({color:0xffd08a}));bulb.position.set(0,1.68,0);sc.add(bulb);
const spot=new THREE.SpotLight(0xffc27a,30,6,0.95,0.5,1.2);spot.position.set(0,1.7,0);spot.target.position.set(0,0.7,0);spot.castShadow=true;spot.shadow.mapSize.set(1024,1024);sc.add(spot,spot.target);
const bounce=new THREE.PointLight(0x5fae7d,1.2,1.6);bounce.position.set(0,0.85,0);sc.add(bounce);
// ashtray and glasses
const ash=cyl(0.07,0.06,0.03,M(0x9aa3a8,{roughness:.2,metalness:.2}));ash.position.set(0.42,0.775,-0.38);sc.add(ash);
[[-0.5,0.4],[0.55,0.32],[-0.4,-0.45]].forEach(p=>{const g=cyl(0.035,0.03,0.09,M(0xb8792e,{roughness:.2,transparent:true,opacity:.75}));g.position.set(p[0],0.805,p[1]);sc.add(g)});
// characters: legless markers
function person(color,trim){const g=new THREE.Group();const body=cyl(0.17,0.22,0.62,M(color));body.position.y=0.95;g.add(body);
 const head=new THREE.Mesh(new THREE.SphereGeometry(0.1,20,16),M(0xc9a58a));head.position.y=1.36;head.castShadow=true;g.add(head);g.userData.head=head;
 const nose=box(0.03,0.03,0.05,M(0xb08870));nose.position.set(0,0,0.1);head.add(nose);
 const band=cyl(0.175,0.175,0.06,M(trim));band.position.y=1.1;g.add(band);
 const chair=box(0.46,0.9,0.08,M(0x3a2a1e));chair.position.set(0,0.75,-0.26);g.add(chair);
 const armL=box(0.07,0.07,0.34,M(color)),armR=armL.clone();armL.position.set(-0.17,0.86,0.2);armR.position.set(0.17,0.86,0.2);g.add(armL,armR);g.userData.armL=armL;g.userData.armR=armR;
 sc.add(g);return g}
const jester=person(0x5c6b2e,0xc59a2b);jester.position.set(0,0,0.92);jester.rotation.y=Math.PI;
const hood1=new THREE.Mesh(new THREE.ConeGeometry(0.05,0.2,12),M(0x8a4a25)),hood2=hood1.clone();hood1.position.set(-0.08,0.12,0);hood1.rotation.z=0.5;hood2.position.set(0.08,0.12,0);hood2.rotation.z=-0.5;jester.userData.head.add(hood1,hood2);
const king=person(0x8e1d1d,0xd4b23a);king.position.set(0,0,-0.92);
const crown=cyl(0.09,0.08,0.07,M(0xd4b23a,{metalness:.5,roughness:.3}));crown.position.y=0.11;king.userData.head.add(crown);
const sword=box(0.03,0.75,0.015,M(0xb9c0c4,{metalness:.6,roughness:.3}));sword.position.set(0.26,1.45,-0.1);king.add(sword);
const cigar=box(0.012,0.012,0.09,M(0x5a3a22));cigar.position.set(0.03,-0.04,0.12);king.userData.head.add(cigar);
const queen=person(0x1a1a1f,0xd4b23a);queen.position.set(-0.98,0,0);queen.rotation.y=Math.PI/2;
const qc=crown.clone();queen.userData.head.add(qc);
king.userData.head.remove(crown);sc.add(crown);crown.name='King\'s crown';   // the crown is posed in world space: it changes heads at the end
const sceptre=cyl(0.012,0.012,0.6,M(0xd4b23a,{metalness:.5}));sceptre.position.set(0.25,1.15,0.05);queen.add(sceptre);
const jack=person(0x1e4f9e,0xb3271f);jack.position.set(0.98,0,0);jack.rotation.y=-Math.PI/2;
jester.name='Jester';king.name='King';queen.name='Queen';jack.name='Jack';   // names show in the camera-take tracking list
const cap=cyl(0.12,0.12,0.03,M(0xb3271f));cap.position.y=0.09;jack.userData.head.add(cap);
const arrow=cyl(0.008,0.008,0.7,M(0x8a6a3a));arrow.position.set(0.25,1.18,0.05);jack.add(arrow);
// chips: the Jester's four stacks, the King's three stacks, the pot
const chipCols=[0xe8dfc8,0xb3271f,0x1e4f9e,0x111111];const stacks=[];
for(let i=0;i<4;i++){const s=cyl(0.03,0.03,0.12+0.03*(i%2),M(chipCols[i]),16);stacks.push(s);sc.add(s)}
const kStacks=[];for(let i=0;i<3;i++){const s=cyl(0.03,0.03,0.13+0.02*i,M(chipCols[(i+1)%4]),16);kStacks.push(s);sc.add(s)}
const pot=[];for(let i=0;i<5;i++){const s=cyl(0.03,0.03,0.06+0.02*(i%3),M(chipCols[(i+1)%4]),16);s.position.set(-0.12+0.06*i,0.79,(i%2)*0.05-0.03);pot.push(s);sc.add(s)}
// cards
const backM=M(0x5a1f1a),kingM=M(0xd8d0bd),jokerM=M(0xd7e0c6);
const card=(m)=>{const c=box(0.063,0.002,0.088,m);sc.add(c);return c};
const kingCards=[0,1,2,3].map(()=>card(kingM));kingCards.forEach(c=>{const p=box(0.03,0.003,0.045,M(0x8e1d1d));c.add(p)});
pot.forEach(c=>{c.name='Pot'});kingCards.forEach(c=>{c.name='King\'s cards'});
const jokers=[0,1,2,3].map(()=>card(jokerM));jokers.forEach(c=>{const p=box(0.03,0.003,0.045,M(0x5c6b2e));c.add(p)});
const fan=[0,1,2,3].map(()=>{const c=box(0.063,0.088,0.002,backM);sc.add(c);return c});
// the Jack's and the Queen's hands (face down in front of them until they fold)
const jackCards=[0,1].map(()=>card(backM)), queenCards=[0,1].map(()=>card(backM));
// smoke
const smoke=[];for(let i=0;i<14;i++){const s=new THREE.Mesh(new THREE.SphereGeometry(0.012,8,8),new THREE.MeshBasicMaterial({color:0xcfcfcf,transparent:true,opacity:.35}));sc.add(s);smoke.push(s)}
const ease=x=>x<0?0:x>1?1:x*x*(3-2*x);
const V3=(x,y,z)=>new THREE.Vector3(x,y,z);
const dust=[];for(let i=0;i<40;i++){const d=new THREE.Mesh(new THREE.SphereGeometry(0.004,6,6),new THREE.MeshBasicMaterial({color:0xffe2b0,transparent:true,opacity:.4}));sc.add(d);dust.push(d)}
const lerp=(a,b,k)=>a+(b-a)*k;
// ONE TAKE (Tim, 3 Dec 2026: "make sure it has conflict and resolution"). Beats in seconds:
// 0.3 Jester shoves all in | 3.6 the King calls (his chips in) | 5.0 the Jack folds, 5.6 the Queen folds |
// 8.6 the King lays four Kings, smirks | 9.4 he reaches for the pot | 10.3 the Jester's hand lands on the pot (11.0 silence) |
// 11.6 the Jester flicks his cards: four jokers, the fourth skids in at 13.3 | 13.6 the King's hand pulls back |
// 15.2 the Jack's jaw drops | 15.5 the Jester rakes it all in | 17.4 he takes the King's crown and puts it on his own head (19.0)
function pose(t){
 const push=ease((t-0.3)/0.8), call=ease((t-3.6)/0.8), rake=ease((t-15.5)/1.4);
 // the Jester's stacks: in front of him, shoved to the centre, raked back
 stacks.forEach((s,i)=>{const x=-0.15+0.1*i, h=s.geometry.parameters.height;const zc=0.08+0.03*i;
  s.position.set(lerp(lerp(x,x*0.6,push),x,rake),0.77+h/2,lerp(lerp(0.5,zc,push),0.5,rake))});
 // the King's stacks: in front of him, pushed in when he calls, raked to the Jester
 kStacks.forEach((s,i)=>{const x=-0.1+0.1*i, h=s.geometry.parameters.height;const z0=-0.5, zc=-0.12;
  s.position.set(lerp(x,x*0.6,call)*(1-rake)+(0.25+0.07*i)*rake,0.77+h/2,lerp(lerp(z0,zc,call),0.45,rake))});
 pot.forEach((s,i)=>{s.position.x=lerp(-0.12+0.06*i,-0.3+0.06*i,rake);s.position.z=lerp((i%2)*0.05-0.03,0.42,rake)});
 // the Jester's arms: shove (0.3), hand on the pot (10.3 to 13.6), rake (15.5), reach for the crown (17.4)
 const reach=Math.max(push*(1-ease((t-1.3)/0.6)), ease((t-10.1)/0.3)*(1-ease((t-13.4)/0.4)), ease((t-15.3)/0.3)*(1-ease((t-16.8)/0.4)));
 const crownReach=ease((t-17.3)/0.4)*(1-ease((t-18.4)/0.5));
 jester.userData.armR.position.z=0.2+0.3*Math.max(reach,crownReach);jester.userData.armL.position.z=0.2+0.3*reach;
 jester.userData.armR.position.y=0.86+0.25*crownReach;
 jester.position.z=0.92-0.1*reach-0.12*crownReach;
 // his cards: fanned at his chest, flicked across at 11.6, gone
 const fl=ease((t-11.6)/0.45);
 fan.forEach((c,i)=>{const chestZ=0.7,chestY=1.02;const z=lerp(chestZ,0.25,fl),y=lerp(chestY,0.95,fl)+Math.sin(fl*Math.PI)*0.18;
  c.visible=t<12.05;c.position.set(-0.05+0.033*i,y,z);c.rotation.set(-0.2-fl*1.2,0,(i-1.5)*0.18*(1-fl))});
 // the Jack folds at 5.0, the Queen at 5.6: their two cards slide face down to the middle
 const jf=ease((t-5.0)/0.4), qf=ease((t-5.6)/0.4);
 jackCards.forEach((c,i)=>{c.position.set(lerp(0.62,0.12,jf)+0.02*i,0.765+0.002*i,lerp(-0.02+0.05*i,-0.3+0.04*i,jf));c.rotation.y=lerp(0,0.6+0.3*i,jf)});
 queenCards.forEach((c,i)=>{c.position.set(lerp(-0.62,-0.12,qf)-0.02*i,0.765+0.002*i,lerp(-0.02+0.05*i,-0.32+0.05*i,qf));c.rotation.y=lerp(0,-0.5-0.3*i,qf)});
 // the King's four Kings land at 8.6, near his edge
 const kl=ease((t-8.6)/0.35);
 kingCards.forEach((c,i)=>{c.visible=t>=8.55;c.position.set(-0.11+0.075*i,0.765,lerp(-0.7,-0.25,kl));c.rotation.y=(i-1.5)*0.12});
 // the jokers: three by 13.0, the fourth skids in at 13.3; raked with the pot
 jokers.forEach((c,i)=>{const sk=i===3?ease((t-13.0)/0.3):1;c.visible=t>=12.05&&(i<3||t>=13.0)&&t<17.0;c.position.set(-0.11+0.075*i+(1-sk)*0.25,0.765,lerp(0.22,0.6,rake))});
 // the King: calls (leans in), smirks back, reaches for the pot (9.4), is stopped, pulls back (13.6), sits frozen
 const kReach=ease((t-9.4)/0.7)*(1-ease((t-13.6)/0.6));
 king.userData.armR.position.z=0.2+0.3*Math.max(call*(1-ease((t-4.6)/0.5)),kReach);king.userData.armL.position.z=0.2+0.3*call*(1-ease((t-4.6)/0.5));
 king.position.z=-0.92+0.08*kReach-0.06*ease((t-8.9)/0.5)*(1-ease((t-9.4)/0.3));
 // the crown: on the King's head, then lifted across and set on the Jester's hood (17.4 to 19.0)
 const cm=ease((t-17.6)/1.2);const kp=[0,1.36+0.11,king.position.z],jp=[0,1.36+0.2,jester.position.z];
 crown.position.set(0,lerp(kp[1],jp[1],cm)+Math.sin(cm*Math.PI)*0.25,lerp(kp[2],jp[2],cm));crown.rotation.y=cm*Math.PI;
 // RHYTHM (Tim, 3 Dec 2026, firm rule): the motion never stops. After every action the others react, so the movement passes
 // from one character to the next; everyone breathes and shifts; the room keeps moving (lamp sway, flicker, haze, dust, smoke).
 // Look schedules: [time s, what the head turns to]. A glance takes about 0.35 s.
 const JH=()=>V3(0,1.36,jester.position.z), KH=()=>V3(0,1.36,king.position.z), QH=V3(-0.98,1.36,0), CH=V3(0.98,1.36,0),
   POT=V3(0,0.78,0.02), JST=V3(0,0.8,0.42), KC=V3(0,0.77,-0.25), JK=V3(0,0.77,0.25), HAND=V3(0,0.86,0.12), RAKE=V3(0,0.8,0.38),
   CR=()=>crown.position.clone(), QC=V3(-0.45,0.77,0.02), JC=V3(0.45,0.77,0.02);
 const LOOK={
  king:  [[0,JH],[1.0,JST],[1.8,JH],[3.3,POT],[4.5,JH],[5.0,JC],[5.6,QC],[6.1,JH],[7.4,POT],[8.4,KC],[8.9,JH],[9.4,POT],[10.35,HAND],[10.9,JH],[11.75,JK],[13.5,JH],[14.6,JK],[15.6,RAKE],[17.4,CR],[19.1,JH]],
  queen: [[0,POT],[0.5,JST],[1.5,KH],[2.6,JH],[3.2,JH],[3.8,POT],[4.6,KH],[5.6,QC],[6.0,KH],[7.0,JH],[8.6,KC],[9.5,KH],[10.35,HAND],[11.0,JH],[11.75,JK],[13.6,KH],[14.4,JH],[15.6,RAKE],[17.4,CR],[19.0,KH]],
  jack:  [[0,JH],[0.6,JST],[1.6,KH],[2.4,JH],[3.0,KH],[3.7,POT],[4.6,KH],[4.95,JC],[5.4,JH],[6.2,KH],[7.6,QH],[8.6,KC],[9.4,KH],[10.35,HAND],[11.0,JH],[11.75,JK],[13.4,JH],[14.2,KH],[15.6,RAKE],[17.4,CR],[19.0,JH]],
  jester:[[0,KH],[0.3,POT],[1.3,KH],[6.6,KC],[7.0,KH],[8.6,KC],[9.0,KH],[10.2,HAND],[10.8,KH],[15.5,RAKE],[16.9,KH],[17.4,CR],[18.6,KH]] };
 const lookAt=(who,list)=>{let i=0;while(i<list.length-1&&t>=list[i+1][0])i++;const get=x=>typeof x==='function'?x():x;
  const cur=get(list[i][1]), prev=get(list[Math.max(0,i-1)][1]), k=i?ease((t-list[i][0])/0.35):1;
  const tg=prev.clone().lerp(cur,k);const h=who.userData.head;who.updateMatrixWorld(true);h.lookAt(tg);
  h.rotateZ(0.04*Math.sin(t*1.7+who.position.x*3));h.rotateX(0.025*Math.sin(t*2.3+who.position.z*5));};   // never fully still
 lookAt(king,LOOK.king);lookAt(queen,LOOK.queen);lookAt(jack,LOOK.jack);lookAt(jester,LOOK.jester);
 jester.userData.head.scale.y=(t>7.1&&t<7.25)?0.96:1;   // the one blink
 jack.userData.head.scale.y=1-0.06*ease((t-15.2)/0.4);     // the Jack's jaw drops
 // breathing and shifting in the chairs: small, never in sync
 [[king,0],[queen,1.3],[jack,2.1],[jester,0.7]].forEach(([p,ph])=>{const b=p.children[0];b.scale.y=1+0.012*Math.sin(t*2.1+ph);
  p.rotation.z=0.012*Math.sin(t*0.6+ph*2)+(p===jack?0.03*Math.sin(t*3.1)*(t>13.4&&t<15?1:0):0);});
 // the room: the lamp sways (kicked when the Jester's hand slams the pot at 10.3), the bulb flickers, dust drifts in the cone
 const kick=t>10.3?0.05*Math.exp(-(t-10.3)*1.2)*Math.sin((t-10.3)*5.5):0, sway=0.012*Math.sin(t*1.25)+kick;
 shade.position.x=sway*0.6;shade.rotation.z=-sway;bulb.position.x=sway*0.75;spot.position.x=sway*0.75;
 const flk=1+0.05*Math.sin(t*23)+0.03*Math.sin(t*37+1)+(Math.sin(t*3.3)>0.97?-0.25:0);spot.intensity=30*flk;const bv=0.85+0.15*flk;bulb.material.color.setRGB(bv,0.82*bv,0.54*bv);
 dust.forEach((d,i)=>{const ph=(t*0.04+i*0.137)%1, r=0.05+0.3*((i*0.61)%1), a=i*2.4+t*0.15;d.position.set(Math.cos(a)*r+sway*0.5,1.65-ph*0.85,Math.sin(a)*r);d.material.opacity=0.5*Math.sin(ph*Math.PI);});
 // smoke rising from the cigar and the ashtray
 smoke.forEach((s,i)=>{const ph=((t*0.25+i/smoke.length)%1);const src=i%2?[0.42,0.8,-0.38]:[0.03,1.32,king.position.z+0.12];s.position.set(src[0]+Math.sin(ph*6+i)*0.03,src[1]+ph*0.5,src[2]+0.02*Math.cos(i));s.material.opacity=0.35*(1-ph)});
}

  return (s, t, f) => pose(f / 24);
}
