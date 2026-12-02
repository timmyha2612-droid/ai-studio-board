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
// the Jester's chair stays behind when he is shuffled away: move it out of his group into the room
{const ch=jester.children[3];jester.remove(ch);ch.position.set(0,0.75,0.92+0.26);sc.add(ch);}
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
// the deck (two halves for the riffle), a spray of cards for the shuffle, and the card the Jester ends up in
const deckM=M(0x5a1f1a);const deckA=box(0.063,0.016,0.088,deckM),deckB=box(0.063,0.016,0.088,deckM);sc.add(deckA,deckB);deckA.name=deckB.name='Deck';
const spray=[0,1,2,3,4,5,6,7].map(()=>card(backM));
const jcard=box(0.07,0.002,0.097,M(0xece4cf));const jfig=new THREE.Group();
{const b=cyl(0.008,0.011,0.03,M(0x5c6b2e),10);b.rotation.x=Math.PI/2;b.position.set(0,0.002,0.004);const h=new THREE.Mesh(new THREE.SphereGeometry(0.006,8,8),M(0xc9a58a));h.position.set(0,0.002,-0.016);jfig.add(b,h);}
jcard.add(jfig);sc.add(jcard);jcard.name='The Jester card';
// the Jack's and the Queen's hands (face down in front of them until they fold)
const jackCards=[0,1].map(()=>card(backM)), queenCards=[0,1].map(()=>card(backM));
// smoke
const smoke=[];for(let i=0;i<14;i++){const s=new THREE.Mesh(new THREE.SphereGeometry(0.012,8,8),new THREE.MeshBasicMaterial({color:0xcfcfcf,transparent:true,opacity:.35}));sc.add(s);smoke.push(s)}
const ease=x=>x<0?0:x>1?1:x*x*(3-2*x);
const V3=(x,y,z)=>new THREE.Vector3(x,y,z);
const dust=[];for(let i=0;i<40;i++){const d=new THREE.Mesh(new THREE.SphereGeometry(0.004,6,6),new THREE.MeshBasicMaterial({color:0xffe2b0,transparent:true,opacity:.4}));sc.add(d);dust.push(d)}
const lerp=(a,b,k)=>a+(b-a)*k;
// ONE TAKE (Tim, 3 Dec 2026). Conflict and resolution, pushed hard. Beats in seconds:
// 0.3 the Jester shoves all in | 3.6 the King calls | 5.0 the Jack folds, 5.6 the Queen folds | 8.6 the King lays four Kings,
// smirks | 9.4 he reaches for the pot | 10.3 the Jester's hand lands on the pot (11.0 silence) | 11.6 the Jester flicks his cards:
// four jokers, the fourth skids in at 13.3 | 13.6 the King's smirk dies | 14.0 he slams the table and half stands | 14.5 he grabs
// the deck | 15.0 to 16.3 he riffle-shuffles: the Jester flattens like paper, spins out of his chair and is sucked into the deck |
// 16.6 he squares it and sits | 16.9 he deals one card face up to the Jester's seat: the Jester, trapped in it, pounding on the
// paper | 17.6 he drags the whole pot to himself | 18.6 he smiles, evil, into the lens.
function pose(t){
 const push=ease((t-0.3)/0.8), call=ease((t-3.6)/0.8), take=ease((t-17.6)/0.9);
 const KPOT=[0,-0.42];
 stacks.forEach((s,i)=>{const x=-0.15+0.1*i, h=s.geometry.parameters.height, zc=0.08+0.03*i;
  s.position.set(lerp(lerp(x,x*0.6,push),-0.2+0.1*i,take),0.77+h/2,lerp(lerp(0.5,zc,push),KPOT[1]+0.05*(i%2),take))});
 kStacks.forEach((s,i)=>{const x=-0.1+0.1*i, h=s.geometry.parameters.height;
  s.position.set(lerp(lerp(x,x*0.6,call),0.18+0.07*i,take),0.77+h/2,lerp(lerp(-0.5,-0.12,call),KPOT[1],take))});
 pot.forEach((s,i)=>{s.position.x=lerp(-0.12+0.06*i,-0.36+0.06*i,take);s.position.z=lerp((i%2)*0.05-0.03,KPOT[1]-0.08,take)});
 // the King
 const kReach=ease((t-9.4)/0.7)*(1-ease((t-13.6)/0.4));
 const slam=ease((t-13.95)/0.12)*(1-ease((t-14.25)/0.3)), rise=ease((t-14.05)/0.4)*(1-ease((t-16.6)/0.5));
 const hold=ease((t-14.5)/0.4)*(1-ease((t-16.6)/0.3)), deal=ease((t-16.85)/0.2)*(1-ease((t-17.25)/0.25));
 king.position.y=0.16*rise; king.position.z=-0.92+0.08*kReach+0.08*rise-0.06*ease((t-8.9)/0.5)*(1-ease((t-9.4)/0.3));
 const fwd=Math.max(call*(1-ease((t-4.6)/0.5)),kReach,take*(1-ease((t-18.5)/0.3)),0.5*hold,deal,0.6*slam);
 king.userData.armR.position.z=0.2+0.3*fwd; king.userData.armL.position.z=0.2+0.3*Math.max(call*(1-ease((t-4.6)/0.5)),0.5*hold,0.6*slam,take*(1-ease((t-18.5)/0.3)));
 king.userData.armR.position.y=0.86+0.07*slam+0.16*hold; king.userData.armL.position.y=0.86+0.16*hold;
 crown.position.set(0,1.47+king.position.y,king.position.z);crown.rotation.y=0;
 // the deck: on the King's right, lifted to his chest (14.5), split and riffled (15.0 to 16.0), bridged and squared (16.3), set down (16.6)
 const DK0=V3(0.3,0.778,-0.5), DKH=V3(0,1.08+king.position.y,king.position.z+0.36);
 const dp=DK0.clone().lerp(DKH,hold);
 const split=ease((t-15.0)/0.3)*(1-ease((t-15.9)/0.4)), riff=t>15.3&&t<16.0?Math.sin((t-15.3)*40):0;
 deckA.position.set(dp.x-0.05*split,dp.y+0.016*(1-split),dp.z);deckB.position.set(dp.x+0.05*split,dp.y,dp.z);
 deckA.rotation.set(0,0,0.45*split+0.05*riff*split);deckB.rotation.set(0,0,-0.45*split-0.05*riff*split);
 spray.forEach((c,i)=>{const ph=((t-15.3)*3+i/8)%1;const on=t>15.3&&t<16.05;c.visible=on;c.position.set(dp.x+lerp(-0.05,0.05,ph)*(i%2?1:-1),dp.y+0.02+Math.sin(ph*Math.PI)*0.06,dp.z);c.rotation.set(0.3*Math.sin(i),i,ph*3)});
 // the Jester: hand on the pot from 10.3; at 15.0 he flattens like paper, spins out of his chair and is sucked into the deck (16.1)
 const reach=Math.max(push*(1-ease((t-1.3)/0.6)), ease((t-10.1)/0.3)*(1-ease((t-14.9)/0.3)));
 jester.userData.armR.position.z=0.2+0.3*reach;jester.userData.armL.position.z=0.2+0.3*push*(1-ease((t-1.3)/0.6));
 const flat=ease((t-15.0)/0.35), fly=ease((t-15.35)/0.75);
 const sc2=lerp(1,0.07,fly);
 const seat=V3(0,0,0.92-0.1*reach), into=V3(dp.x,dp.y-0.95*sc2,dp.z);
 const jpos=seat.clone().lerp(into,fly);jpos.y+=Math.sin(fly*Math.PI)*0.35;
 jester.position.copy(jpos);jester.scale.set(sc2,sc2,lerp(1,0.04,flat)*sc2);
 jester.rotation.set(0,Math.PI+fly*Math.PI*4,0.1*flat*Math.sin(t*20)*(1-fly));jester.visible=t<16.1;
 // his cards: fanned at his chest, flicked across at 11.6
 const fl=ease((t-11.6)/0.45);
 fan.forEach((c,i)=>{const z=lerp(0.7,0.25,fl),y=lerp(1.02,0.95,fl)+Math.sin(fl*Math.PI)*0.18;c.visible=t<12.05;c.position.set(-0.05+0.033*i,y,z);c.rotation.set(-0.2-fl*1.2,0,(i-1.5)*0.18*(1-fl))});
 // the Jester card: dealt face up at 16.9, slides to his empty seat; he pounds on the paper from inside (hops at 17.7, 18.1, 18.5, 19.0)
 const sl=ease((t-16.95)/0.45);jcard.visible=t>=16.9;
 const pound=[17.7,18.1,18.5,19.0].reduce((a,p)=>a+Math.max(0,1-Math.abs(t-p)/0.08),0);
 jcard.position.set(lerp(DK0.x,0,sl),0.768+0.006*pound,lerp(DK0.z,0.42,sl));jcard.rotation.set(0.05*pound,lerp(0.8,Math.PI,sl),0.04*pound*Math.sin(t*50));
 jfig.rotation.z=0.4*pound;
 // folds
 const jf=ease((t-5.0)/0.4), qf=ease((t-5.6)/0.4);
 jackCards.forEach((c,i)=>{c.position.set(lerp(0.62,0.12,jf)+0.02*i,0.765+0.002*i,lerp(-0.02+0.05*i,-0.3+0.04*i,jf));c.rotation.y=lerp(0,0.6+0.3*i,jf)});
 queenCards.forEach((c,i)=>{c.position.set(lerp(-0.62,-0.12,qf)-0.02*i,0.765+0.002*i,lerp(-0.02+0.05*i,-0.32+0.05*i,qf));c.rotation.y=lerp(0,-0.5-0.3*i,qf)});
 const kl=ease((t-8.6)/0.35), hop=slam*0.04;
 kingCards.forEach((c,i)=>{c.visible=t>=8.55;c.position.set(-0.11+0.075*i,0.765+hop,lerp(lerp(-0.7,-0.25,kl),KPOT[1]+0.1,take));c.rotation.y=(i-1.5)*0.12});
 jokers.forEach((c,i)=>{const sk=i===3?ease((t-13.0)/0.3):1;c.visible=t>=12.05&&(i<3||t>=13.0);c.position.set(-0.11+0.075*i+(1-sk)*0.25,0.765+hop,lerp(0.22,KPOT[1]+0.16,take))});
 // RHYTHM (Tim, 3 Dec 2026, firm rule): the motion never stops; every action gets a reaction, everyone breathes, the room moves.
 const JH=()=>V3(jester.position.x,jester.position.y+1.36*jester.scale.y,jester.position.z), KH=()=>V3(0,1.36+king.position.y,king.position.z), QH=V3(-0.98,1.36,0), CH=V3(0.98,1.36,0),
   POT=V3(0,0.78,0.02), JST=V3(0,0.8,0.42), KC=V3(0,0.77,-0.25), JK=V3(0,0.77,0.25), HAND=V3(0,0.86,0.12),
   QC=V3(-0.45,0.77,0.02), JC=V3(0.45,0.77,0.02), DECK=()=>deckA.position.clone(), CARD=()=>jcard.position.clone(), SEAT=V3(0,1.3,1.6);
 const LOOK={
  king:  [[0,JH],[1.0,JST],[1.8,JH],[3.3,POT],[4.5,JH],[5.0,JC],[5.6,QC],[6.1,JH],[7.4,POT],[8.4,KC],[8.9,JH],[9.4,POT],[10.35,HAND],[10.9,JH],[11.75,JK],[13.5,JH],[14.0,JK],[14.3,JH],[14.5,DECK],[15.0,JH],[15.6,DECK],[16.6,DECK],[17.0,CARD],[17.6,POT],[18.6,SEAT]],
  queen: [[0,POT],[0.5,JST],[1.5,KH],[2.6,JH],[3.8,POT],[4.6,KH],[5.6,QC],[6.0,KH],[7.0,JH],[8.6,KC],[9.5,KH],[10.35,HAND],[11.0,JH],[11.75,JK],[13.6,KH],[14.6,DECK],[15.1,JH],[16.1,DECK],[17.0,CARD],[18.0,KH]],
  jack:  [[0,JH],[0.6,JST],[1.6,KH],[2.4,JH],[3.0,KH],[3.7,POT],[4.6,KH],[4.95,JC],[5.4,JH],[6.2,KH],[7.6,QH],[8.6,KC],[9.4,KH],[10.35,HAND],[11.0,JH],[11.75,JK],[13.4,KH],[14.7,DECK],[15.1,JH],[16.1,DECK],[17.0,CARD],[18.3,POT],[18.9,KH]],
  jester:[[0,KH],[0.3,POT],[1.3,KH],[6.6,KC],[7.0,KH],[8.6,KC],[9.0,KH],[10.2,HAND],[10.8,KH],[14.0,KH],[14.6,DECK],[15.0,KH]] };
 const lookAt=(who,list)=>{let i=0;while(i<list.length-1&&t>=list[i+1][0])i++;const get=x=>typeof x==='function'?x():x;
  const cur=get(list[i][1]), prev=get(list[Math.max(0,i-1)][1]), k=i?ease((t-list[i][0])/0.35):1;
  const tg=prev.clone().lerp(cur,k);const h=who.userData.head;who.updateMatrixWorld(true);h.lookAt(tg);
  h.rotateZ(0.04*Math.sin(t*1.7+who.position.x*3));h.rotateX(0.025*Math.sin(t*2.3+who.position.z*5));};
 lookAt(king,LOOK.king);lookAt(queen,LOOK.queen);lookAt(jack,LOOK.jack);if(t<15.0)lookAt(jester,LOOK.jester);
 // the King's face: fury (shaking) at the slam and through the shuffle, then the evil smile (slow tilt, chin down)
 const kh=king.userData.head;kh.rotateZ(t>14&&t<16.3?0.05*Math.sin(t*30)*(1-ease((t-15.9)/0.4)):0);
 const smile=ease((t-18.5)/0.6);kh.rotateZ(0.22*smile);kh.rotateX(0.12*smile);
 jester.userData.head.scale.y=(t>7.1&&t<7.25)?0.96:1;
 jack.userData.head.scale.y=1-0.06*ease((t-15.4)/0.4);
 // breathing and shifting; the Queen and the Jack recoil from the King's slam and again as the Jester is sucked away
 const recoil=ease((t-14.0)/0.2)*(1-ease((t-14.8)/0.6))+ease((t-15.3)/0.3)*(1-ease((t-16.6)/0.8));
 [[king,0],[queen,1.3],[jack,2.1],[jester,0.7]].forEach(([p,ph])=>{if(p===jester&&t>=15)return;const b=p.children[0];b.scale.y=1+0.012*Math.sin(t*2.1+ph);
  p.rotation.z=0.012*Math.sin(t*0.6+ph*2)+(p===queen?-0.08*recoil:0)+(p===jack?0.08*recoil:0);});
 queen.position.x=-0.98-0.06*recoil;jack.position.x=0.98+0.06*recoil;
 // the room: the lamp sways, kicked at the hand on the pot (10.3), hard at the slam (14.0), and pulled toward the deck as the Jester is sucked in
 const k1=t>10.3?0.05*Math.exp(-(t-10.3)*1.2)*Math.sin((t-10.3)*5.5):0, k2=t>14.0?0.11*Math.exp(-(t-14.0)*0.8)*Math.sin((t-14.0)*5.2):0, k3=t>15.4?0.04*Math.exp(-(t-15.4)*1.0)*Math.sin((t-15.4)*6):0;
 const sway=0.012*Math.sin(t*1.25)+k1+k2+k3;
 shade.position.x=sway*0.6;shade.rotation.z=-sway;bulb.position.x=sway*0.75;spot.position.x=sway*0.75;
 const flk=1+0.05*Math.sin(t*23)+0.03*Math.sin(t*37+1)+(Math.sin(t*3.3)>0.97?-0.25:0)+(t>14&&t<14.25?-0.5:0)+(t>15.9&&t<16.15?-0.6:0);spot.intensity=30*flk;const bv=0.85+0.15*flk;bulb.material.color.setRGB(bv,0.82*bv,0.54*bv);
 dust.forEach((d,i)=>{const ph=(t*0.04+i*0.137)%1, r=0.05+0.3*((i*0.61)%1), a=i*2.4+t*0.15;const suck=t>15.3&&t<16.1?ease((t-15.3)/0.8):0;
  d.position.set(lerp(Math.cos(a)*r+sway*0.5,dp.x,suck*0.6),lerp(1.65-ph*0.85,dp.y,suck*0.6),lerp(Math.sin(a)*r,dp.z,suck*0.6));d.material.opacity=0.5*Math.sin(ph*Math.PI);});
 smoke.forEach((s,i)=>{const ph=((t*0.25+i/smoke.length)%1);const src=i%2?[0.42,0.8,-0.38]:[0.03,1.32+king.position.y,king.position.z+0.12];s.position.set(src[0]+Math.sin(ph*6+i)*0.03,src[1]+ph*0.5,src[2]+0.02*Math.cos(i));s.material.opacity=0.35*(1-ph)});
}

  return (s, t, f) => pose(f / 24);
}
