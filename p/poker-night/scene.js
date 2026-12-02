/* Poker Night board scene: the set, the movers and the shot list.
   Shared by the board (index.html) and the phone camera (phonecam.html).
   Every pose is a pure function of time t in seconds. */
window.BoardScene=function(){
const SHOTS=[
 {id:"S010",t0:0,t1:1.5,size:"MS, low over the felt",move:"static",why:"Hook: the Jester shoves all in, eyes on the King, cards at his chest.",cam:{p:[0.18,1.02,-1.05],l:[0,0.98,0.78],f:34}},
 {id:"S020",t0:1.5,t1:3,size:"MCU, long lens",move:"static",why:"The King exhales smoke, staring the Jester down. Jester's hood soft in the foreground.",cam:{p:[0.16,1.2,1.55],l:[0,1.3,-0.8],f:20}},
 {id:"S030",t0:3,t1:4.5,size:"MCU, long lens",move:"static",why:"The Queen's eyes slide from the pot to the Jester.",cam:{p:[0.9,1.2,0.75],l:[-0.82,1.3,0],f:20}},
 {id:"S040",t0:4.5,t1:6,size:"MCU, long lens",move:"static",why:"The Jack swallows and glances at the King.",cam:{p:[-0.9,1.2,0.75],l:[0.82,1.3,0],f:20}},
 {id:"S050",t0:6,t1:8.5,size:"MS to MCU",move:"slow push-in",why:"The only push-in: the Jester, dead still, blinks once.",cam:{p:[0.15,1.08,-1.15],l:[0,1.05,0.8],f:30},cam2:{p:[0.1,1.12,-0.55],l:[0,1.12,0.8],f:26}},
 {id:"S060",t0:8.5,t1:10,size:"Insert, top-down",move:"static",why:"The King's four Kings land in a fan and lie still.",cam:{p:[0,2.05,-0.22],l:[0,0.76,-0.22],f:24,top:true}},
 {id:"S070",t0:10,t1:11.5,size:"MCU, long lens",move:"static",why:"The King sits back, smirking. Sound cuts out at 11.0.",cam:{p:[0.16,1.2,1.55],l:[0,1.3,-0.86],f:20}},
 {id:"S080",t0:11.5,t1:13,size:"MCU",move:"static",why:"Silence. The Jester flicks his cards toward the King and out of frame, backs only.",cam:{p:[0.1,1.12,-0.55],l:[0,1.12,0.8],f:26}},
 {id:"S090",t0:13,t1:14.5,size:"Insert, top-down",move:"static",why:"Four jokers on the felt; the fourth skids in at 13.3, then all still.",cam:{p:[0,2.05,0.22],l:[0,0.76,0.22],f:24,top:true}},
 {id:"S100",t0:14.5,t1:17,size:"MS, OTS of the Jester",move:"static, locked off",why:"The royals frozen. Only the Jack's jaw drops.",cam:{p:[0.12,1.38,1.55],l:[0,1.05,-0.45],f:32}},
 {id:"S110",t0:17,t1:19.5,size:"MS, low over the felt",move:"static",why:"He rakes the pot and jokers back, fans the cards at his chest: loops to frame one.",cam:{p:[0.18,1.02,-1.05],l:[0,0.98,0.78],f:34}}
];
const T=19.5;
const sc=new THREE.Scene();sc.background=new THREE.Color(0x101214);sc.fog=new THREE.Fog(0x101214,4,9);const fill=new THREE.DirectionalLight(0xfff1dd,0.35);fill.position.set(1.5,2.5,2);sc.add(fill);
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
const spot=new THREE.SpotLight(0xffc27a,5.5,6,0.95,0.5,1);spot.position.set(0,1.7,0);spot.target.position.set(0,0.7,0);spot.castShadow=true;spot.shadow.mapSize.set(1024,1024);sc.add(spot,spot.target);
const bounce=new THREE.PointLight(0x5fae7d,0.35,1.6);bounce.position.set(0,0.85,0);sc.add(bounce);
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
const sceptre=cyl(0.012,0.012,0.6,M(0xd4b23a,{metalness:.5}));sceptre.position.set(0.25,1.15,0.05);queen.add(sceptre);
const jack=person(0x1e4f9e,0xb3271f);jack.position.set(0.98,0,0);jack.rotation.y=-Math.PI/2;
const cap=cyl(0.12,0.12,0.03,M(0xb3271f));cap.position.y=0.09;jack.userData.head.add(cap);
const arrow=cyl(0.008,0.008,0.7,M(0x8a6a3a));arrow.position.set(0.25,1.18,0.05);jack.add(arrow);
// chips
const chipCols=[0xe8dfc8,0xb3271f,0x1e4f9e,0x111111];const stacks=[];
for(let i=0;i<4;i++){const s=cyl(0.03,0.03,0.12+0.03*(i%2),M(chipCols[i]),16);stacks.push(s);sc.add(s)}
const pot=[];for(let i=0;i<5;i++){const s=cyl(0.03,0.03,0.06+0.02*(i%3),M(chipCols[(i+1)%4]),16);s.position.set(-0.12+0.06*i,0.79,(i%2)*0.05-0.03);pot.push(s);sc.add(s)}
// cards
const backM=M(0x5a1f1a),kingM=M(0xd8d0bd),jokerM=M(0xd7e0c6);
const card=(m)=>{const c=box(0.063,0.002,0.088,m);sc.add(c);return c};
const kingCards=[0,1,2,3].map(()=>card(kingM));const kingPip=kingCards.map(c=>{const p=box(0.03,0.003,0.045,M(0x8e1d1d));c.add(p);return p});
const jokers=[0,1,2,3].map(()=>card(jokerM));jokers.forEach(c=>{const p=box(0.03,0.003,0.045,M(0x5c6b2e));c.add(p)});
const fan=[0,1,2,3].map(()=>{const c=box(0.063,0.088,0.002,backM);sc.add(c);return c});
// smoke
const smoke=[];for(let i=0;i<14;i++){const s=new THREE.Mesh(new THREE.SphereGeometry(0.012,8,8),new THREE.MeshBasicMaterial({color:0xcfcfcf,transparent:true,opacity:.35}));sc.add(s);smoke.push(s)}
const ease=x=>x<0?0:x>1?1:x*x*(3-2*x);
const lerp=(a,b,k)=>a+(b-a)*k;
function pose(t){
 // jester stacks: in front of him (z .5) then pushed to centre, raked back at the end
 const push=ease((t-0.3)/0.8), rake=ease((t-17.6)/1.4);
 const out=push*(1-rake);
 stacks.forEach((s,i)=>{const x=-0.15+0.1*i;s.position.set(lerp(x,x*0.6,out),0.79+s.geometry.parameters.height/2-0.03,lerp(0.5,0.08+0.03*i,out))});
 pot.forEach((s,i)=>{s.position.z=lerp((i%2)*0.05-0.03,0.42,rake)});
 // jester arms: shove forward, then rake back
 const reach=Math.max(push*(1-ease((t-1.3)/0.6)),ease((t-17.2)/0.4)*(1-ease((t-18.9)/0.5)));
 jester.userData.armR.position.z=0.2+0.3*reach;jester.userData.armL.position.z=0.2+0.3*reach;
 jester.position.z=0.92-0.1*reach;
 // fan of cards at his chest; flicked out at ~11.7; back at chest by the end
 const fl=ease((t-11.6)/0.45);const back=ease((t-18.6)/0.7);
 fan.forEach((c,i)=>{const chestZ=0.7,chestY=1.02;const z=lerp(chestZ,-0.9,fl),y=lerp(chestY,0.95,fl)+Math.sin(fl*Math.PI)*0.18;
  const vis=t<11.6||t>18.6;c.visible=vis||fl<1&&t<12.2;c.position.set(-0.05+0.033*i,vis&&back>0&&t>18.6?lerp(0.8,chestY,back):y,t>18.6?chestZ:z);c.rotation.set(-0.2-fl*1.2,0,(i-1.5)*0.18*(1-fl))});
 // king's hand of four Kings, fanned near his edge; lands at 8.6
 const kl=ease((t-8.6)/0.35);
 kingCards.forEach((c,i)=>{c.visible=t>=8.55;c.position.set(-0.11+0.075*i,0.765,lerp(-0.7,-0.25,kl));c.rotation.y=(i-1.5)*0.12})
 // jokers: three by 13.0, fourth skids in at 13.3; raked back at the end
 jokers.forEach((c,i)=>{c.visible=t>=12.05&&t<19.1;const sk=i===3?ease((t-13.0)/0.3):1;c.position.set(-0.11+0.075*i+(1-sk)*0.25,0.765,lerp(0.22,0.6,rake));c.visible=c.visible&&(i<3||t>=13.0)});
 // heads and small acting
 const kh=king.userData.head;kh.rotation.x=0;king.position.z=-0.92-0.08*ease((t-10.1)/0.8);
 queen.userData.head.rotation.y=t>3.2&&t<4.5?-0.35*ease((t-3.2)/0.6):t>=4.5?-0.35:0;
 jack.userData.head.rotation.y=t>4.9&&t<6?0.4*ease((t-4.9)/0.5):t>=6?0.4:0;
 jack.userData.head.rotation.x=t>15?-0.15*ease((t-15.2)/0.8):0;
 jester.userData.head.scale.y=(t>7.1&&t<7.25)?0.96:1;
 // smoke rising from the cigar and ashtray
 smoke.forEach((s,i)=>{const ph=((t*0.25+i/smoke.length)%1);const src=i%2?[0.42,0.8,-0.38]:[0.03,1.32,-0.8];s.position.set(src[0]+Math.sin(ph*6+i)*0.03,src[1]+ph*0.5,src[2]+0.02*Math.cos(i));s.material.opacity=0.35*(1-ph)});
}
function shotAt(t){return SHOTS.find(s=>t>=s.t0&&t<s.t1)||SHOTS[SHOTS.length-1]}
return {key:"poker-night",title:"Poker Night",SHOTS,T,scene:sc,pose,shotAt,mats,spot,ease,lerp};
};
