import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9bc4dd);
scene.fog = new THREE.Fog(0x9bc4dd, 45, 180);
const camera = new THREE.PerspectiveCamera(65, innerWidth/innerHeight, .1, 400);
const renderer = new THREE.WebGLRenderer({antialias:true, powerPreference:'high-performance'});
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
document.body.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xd9edff, 0x52604a, 2.0));
const sun = new THREE.DirectionalLight(0xfff0d6, 2.5);
sun.position.set(-35,65,25); sun.castShadow=true; sun.shadow.mapSize.set(1024,1024);
sun.shadow.camera.left=-70; sun.shadow.camera.right=70; sun.shadow.camera.top=70; sun.shadow.camera.bottom=-70;
scene.add(sun);

const mat=(c)=>new THREE.MeshStandardMaterial({color:c,roughness:.88});
const ground=new THREE.Mesh(new THREE.PlaneGeometry(260,260),mat(0x647b56));
ground.rotation.x=-Math.PI/2; ground.receiveShadow=true; scene.add(ground);

// Roads and sidewalks
function road(x,z,w,d){
 const m=new THREE.Mesh(new THREE.BoxGeometry(w,.08,d),mat(0x30363a)); m.position.set(x,.05,z); m.receiveShadow=true; scene.add(m);
}
road(0,0,18,240); road(0,0,240,18);
for(let i=-110;i<=110;i+=10){
 const dash=new THREE.Mesh(new THREE.BoxGeometry(.22,.025,3.2),mat(0xe9dfad)); dash.position.set(0,.11,i); scene.add(dash);
 const dash2=new THREE.Mesh(new THREE.BoxGeometry(3.2,.025,.22),mat(0xe9dfad)); dash2.position.set(i,.11,0); scene.add(dash2);
}
const sidewalkMat=mat(0x9b9b91);
for(let i=-110;i<=110;i+=20){
 for(const s of [-1,1]){
  const b=new THREE.Mesh(new THREE.BoxGeometry(1.8, .16, 12),sidewalkMat); b.position.set(s*11,.08,i); b.receiveShadow=true; scene.add(b);
  const b2=new THREE.Mesh(new THREE.BoxGeometry(12,.16,1.8),sidewalkMat); b2.position.set(i,.08,s*11); b2.receiveShadow=true; scene.add(b2);
 }
}
// City blocks with varied building forms, windows
const buildingMats=[0x9b9a91,0x777f86,0xb2a18b,0x727d70,0x8d8d99].map(mat);
for(let x=-90;x<=90;x+=20){
 for(let z=-90;z<=90;z+=20){
  if(Math.abs(x)<18 || Math.abs(z)<18) continue;
  const h=8+Math.random()*22, w=9+Math.random()*5, d=9+Math.random()*5;
  const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),buildingMats[Math.floor(Math.random()*buildingMats.length)]);
  b.position.set(x,h/2,z); b.castShadow=true; b.receiveShadow=true; scene.add(b);
  const roof=new THREE.Mesh(new THREE.BoxGeometry(w+.15,.25,d+.15),mat(0x4c555a)); roof.position.set(x,h+.1,z); scene.add(roof);
  // simple facade window bands
  for(let y=2;y<h-1;y+=3.2){
   for(let side=-1;side<=1;side+=2){
    const win=new THREE.Mesh(new THREE.BoxGeometry(.9,1.25,.07),new THREE.MeshStandardMaterial({color:0x6c9eb0,metalness:.25,roughness:.25}));
    win.position.set(x+side*(w/2+.04),y,z); scene.add(win);
   }
  }
 }
}
// Trees
for(let i=0;i<50;i++){
 const x=(Math.random()-.5)*210, z=(Math.random()-.5)*210;
 if(Math.abs(x)<15 || Math.abs(z)<15) continue;
 const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.22,.32,2.2,7),mat(0x59402a)); trunk.position.set(x,1.1,z); trunk.castShadow=true; scene.add(trunk);
 const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(1.5+Math.random(),1),mat(0x315c3a)); crown.position.set(x,3,z); crown.castShadow=true; scene.add(crown);
}
// Player model loads as animated humanoid; fallback if network/model unavailable
const player=new THREE.Group(); scene.add(player);
let mixer=null, actions={}, activeAction=null, modelReady=false;
const loader=new GLTFLoader();
loader.load('https://threejs.org/examples/models/gltf/Soldier.glb', gltf=>{
 const model=gltf.scene; model.scale.setScalar(1.15); model.position.y=0;
 model.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});
 player.add(model); mixer=new THREE.AnimationMixer(model);
 for(const clip of gltf.animations) actions[clip.name]=mixer.clipAction(clip);
 const idle=actions['Idle']; if(idle){idle.play();activeAction=idle;}
 modelReady=true; document.getElementById('loading').style.display='none';
}, undefined, err=>{
 document.getElementById('loading').style.display='none';
 document.getElementById('error').textContent='Character model could not load. Check internet and reload.';
 // visible fallback humanoid
 const body=new THREE.Mesh(new THREE.CapsuleGeometry(.42,.9,4,8),mat(0x315b86)); body.position.y=1.05; body.castShadow=true; player.add(body);
 const head=new THREE.Mesh(new THREE.SphereGeometry(.28,12,12),mat(0xc89b78)); head.position.y=1.85; player.add(head);
});
function play(name){const a=actions[name]; if(!a||a===activeAction)return; a.reset().play(); if(activeAction)a.crossFadeTo(a,.2,true); activeAction=a;}
player.position.set(0,0,6);

const car=new THREE.Group(); scene.add(car); car.position.set(4,0,3);
const carBody=new THREE.Mesh(new THREE.BoxGeometry(2.2,.65,4),mat(0x9d2424)); carBody.position.y=.75; carBody.castShadow=true; car.add(carBody);
const cabin=new THREE.Mesh(new THREE.BoxGeometry(1.75,.7,1.9),new THREE.MeshStandardMaterial({color:0x263b49,metalness:.25,roughness:.3})); cabin.position.set(0,1.35,-.25); car.add(cabin);
for(const x of [-.9,.9])for(const z of [-1.25,1.25]){const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.38,.38,.25,16),mat(0x151515));wheel.rotation.z=Math.PI/2;wheel.position.set(x,.42,z);car.add(wheel);}
let driving=false, carSpeed=0;
const keys={}; addEventListener('keydown',e=>keys[e.key.toLowerCase()]=true); addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);

let joy={x:0,y:0}, sprint=false;
const stick=document.getElementById('stick'), knob=document.getElementById('knob');
let pointer=null;
stick.addEventListener('pointerdown',e=>{pointer=e.pointerId;stick.setPointerCapture(pointer);moveJoy(e);});
stick.addEventListener('pointermove',e=>{if(pointer===e.pointerId)moveJoy(e);});
function moveJoy(e){const r=stick.getBoundingClientRect(), dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2),len=Math.hypot(dx,dy),k=Math.min(1,50/(len||1));joy.x=dx*k/50;joy.y=dy*k/50;knob.style.transform=`translate(${joy.x*34}px,${joy.y*34}px)`;}
function resetJoy(){pointer=null;joy={x:0,y:0};knob.style.transform='translate(0,0)';}
stick.addEventListener('pointerup',resetJoy);stick.addEventListener('pointercancel',resetJoy);
document.getElementById('run').onpointerdown=()=>sprint=true;document.getElementById('run').onpointerup=()=>sprint=false;
document.getElementById('jump').onclick=()=>{if(!driving){player.position.y=.7;setTimeout(()=>player.position.y=0,380);}};
document.getElementById('car').onclick=()=>{if(player.position.distanceTo(car.position)<5 || driving){driving=!driving;document.getElementById('car').textContent=driving?'EXIT CAR':'ENTER CAR';document.getElementById('hint').textContent=driving?'Driving mode':'Explore the city';}};
document.getElementById('night').onclick=()=>{const night=scene.background.getHex()===0x9bc4dd;scene.background.set(night?0x101b32:0x9bc4dd);scene.fog.color.copy(scene.background);sun.intensity=night?.35:2.5;};
addEventListener('keydown',e=>{if(e.key.toLowerCase()==='e'){const d=player.position.distanceTo(car.position);if(d<4)driving=!driving;}});
const clockEl=document.getElementById('clock');
let last=performance.now(), elapsed=0;
const camTarget=new THREE.Vector3();
function animate(now){
 requestAnimationFrame(animate);const dt=Math.min((now-last)/1000,.04);last=now;
 if(mixer)mixer.update(dt);
 const forward=(keys.w||keys.arrowup?-1:0)+(keys.s||keys.arrowdown?1:0)-joy.y;
 const turn=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0)+joy.x;
 if(driving){
  car.rotation.y+=turn*dt*1.8;carSpeed+=(forward!==0?forward*dt*13:0);carSpeed*=.985;carSpeed=THREE.MathUtils.clamp(carSpeed,-8,18);
  car.translateZ(carSpeed*dt);player.position.copy(car.position);
 }else{
  if(Math.abs(forward)+Math.abs(turn)>.08){
   player.rotation.y=Math.atan2(turn,-forward);
   const speed=sprint?7:3.5;player.translateZ(-Math.sign(forward||1)*speed*dt*Math.min(1,Math.abs(forward)));
   player.position.x+=turn*speed*dt*.65;
   play(sprint?'Run':'Walk');
  }else play('Idle');
 }
 elapsed+=dt;if(elapsed>1){clockEl.textContent='08:'+String(Math.floor(now/1000)%60).padStart(2,'0');elapsed=0;}
 const target=driving?car.position:player.position;
 const behind=new THREE.Vector3(Math.sin((player.rotation.y||0))*7,4.3,Math.cos((player.rotation.y||0))*7);
 camTarget.set(target.x+behind.x,target.y+behind.y+1,target.z+behind.z);
 camera.position.lerp(camTarget,.09);camera.lookAt(target.x,target.y+1.2,target.z);
 renderer.render(scene,camera);
}
requestAnimationFrame(animate);
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
