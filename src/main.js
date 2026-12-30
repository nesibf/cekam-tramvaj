import * as THREE from 'three';
import './style.css';

const app = document.querySelector('#app');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9fc8d4);
scene.fog = new THREE.Fog(0x9fc8d4, 48, 180);

const camera = new THREE.PerspectiveCamera(62, innerWidth / innerHeight, .1, 350);
camera.position.set(0, 6.8, 12);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
app.prepend(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xeaf8ff, 0x56615b, 2.0));
const sun = new THREE.DirectionalLight(0xfff2d5, 2.3);
sun.position.set(-12, 24, 10); sun.castShadow = true; sun.shadow.mapSize.set(2048,2048); scene.add(sun);

const mat = (color, roughness=.85) => new THREE.MeshStandardMaterial({color, roughness});
const mats = {
  asphalt:mat(0x42494a), pavement:mat(0xb7b5a8), grass:mat(0x738e66),
  rail:mat(0x9ca8a8,.35), sleeper:mat(0x54483b), yellow:mat(0xffd447),
  red:mat(0xc94135), glass: new THREE.MeshStandardMaterial({color:0x9dc8d1,roughness:.25,metalness:.15}),
  dark:mat(0x1d292d), white:mat(0xe8e8df), green:mat(0x43815d)
};
const box=(w,h,d,material,x,y,z,parent=scene)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m};

box(200,.2,200,mats.grass,0,-.22,-55);
box(13,.18,220,mats.asphalt,0,-.08,-55);
box(3,.16,220,mats.pavement,-8,-.04,-55);
box(3,.16,220,mats.pavement,8,-.04,-55);
const sleepers=[];
const railSegments=[];
for(let x of [-.82,.82])for(let z=-160;z<60;z+=10)railSegments.push(box(.12,.12,10,mats.rail,x,.10,z));
for(let z=-160;z<50;z+=2.2)sleepers.push(box(2.2,.13,.25,mats.sleeper,0,.02,z));
const roadMarks=[];
for(let x of [-6.3,6.3])for(let z=-150;z<30;z+=13)roadMarks.push(box(.13,.03,5,mats.white,x,.025,z));
const sceneryMovers=[];
function building(x,z,w,h,d,color){
 const g=new THREE.Group();scene.add(g);g.position.z=z;sceneryMovers.push({mesh:g,startZ:z,threshold:30,loop:187});box(w,h,d,mat(color),x,h/2-.1,0,g);
 const cols=Math.max(2,Math.floor(w/1.5)), rows=Math.max(2,Math.floor(h/2.1));
 for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
   const wx=-w/2+(i+.5)*w/cols, wy=.8+j*1.65;
   box(.48,.78,.045,mat([0x8db4c1,0xd3b98a,0x536e79][(i+j)%3]),wx,wy,-d/2-.03,g);
 }
 box(w+.25,.25,d+.25,mat(0x343b3e),0,h-.02,0,g);
}
for(let z=-155;z<18;z+=17){building(-14,z,9,8+(Math.sin(z)*2+2),10,0xc3b49a);building(14,z+7,9,10+(Math.cos(z)*2+2),10,0x9aabb0)}
// Street trees and lamps
for(let z=-145;z<12;z+=15){for(let x of [-9.6,9.6]){
 const tree=new THREE.Group();tree.position.set(x,0,z);scene.add(tree);sceneryMovers.push({mesh:tree,startZ:z,threshold:20,loop:165});
 const trunk= new THREE.Mesh(new THREE.CylinderGeometry(.13,.2,2.2,7),mat(0x65503b));trunk.position.set(0,1,0);tree.add(trunk);
 const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(1.2,1),mat(0x47704d));crown.position.set(0,2.5,0);crown.castShadow=true;tree.add(crown);
}}
function makeTram(){
 const g=new THREE.Group();
 box(2.35,1.45,8.6,mats.red,0,1.18,0,g);
 box(2.28,.42,8.4,mats.white,0,.62,0,g);
 box(2.4,.22,8.7,mats.dark,0,.38,0,g);
 // front and rear glazing
 box(1.85,.75,.08,mats.glass,0,1.5,-4.34,g);
 box(1.85,.72,.08,mats.glass,0,1.5,4.34,g);
 for(let z=-3.2;z<=3.2;z+=1.6){
   box(.06,.8,.08,mats.dark,-1.19,1.48,z,g);box(.06,.8,.08,mats.dark,1.19,1.48,z,g);
   box(.06,.68,.06,mats.glass,-1.22,1.5,z,g);box(.06,.68,.06,mats.glass,1.22,1.5,z,g);
 }
 box(.35,.16,1.2,mats.dark,0,2.0,0,g); // roof equipment
 box(.16,.8,.16,mats.dark,0,2.42,0,g);
 for(let z of [-2.7,2.7])for(let x of [-1.12,1.12]){
  const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.28,.28,.18,16),mats.dark);wheel.rotation.z=Math.PI/2;wheel.position.set(x,.35,z);g.add(wheel);
 }
 const headL=mat(0xfff2ae);box(.28,.16,.08,headL,-.7,1.02,-4.39,g);box(.28,.16,.08,headL,.7,1.02,-4.39,g);
 return g;
}
const tram=makeTram();tram.position.set(0,0,3);

const cars=[];
const carColors=[0x2875a0,0xe2d9c4,0x333b42,0xc64d3e,0x47785b,0xd1a62e];
function makeCar(x,z){
 const g=new THREE.Group();scene.add(g);
 const c=mat(carColors[Math.floor(Math.random()*carColors.length)]);
 box(1.65,.65,3.1,c,0,.58,0,g);
 box(1.35,.55,1.55,mats.glass,0,1.12,-.15,g);
 box(.5,.13,.08,mats.white,-.48,.58,-1.57,g);box(.5,.13,.08,mats.white,.48,.58,-1.57,g);
 box(.48,.13,.08,mats.red,-.48,.58,1.57,g);box(.48,.13,.08,mats.red,.48,.58,1.57,g);
 for(let zz of [-1,1])for(let xx of [-.84,.84]){
  const wh=new THREE.Mesh(new THREE.CylinderGeometry(.27,.27,.15,12),mats.dark);wh.rotation.z=Math.PI/2;wh.position.set(xx,.32,zz);g.add(wh);
 }
 g.position.set(x,0,z);cars.push({mesh:g,active:true,vel:0});
}
function spawnCar(z){
 const lane=[-4.5,-3.3,3.3,4.5][Math.floor(Math.random()*4)];
 makeCar(lane,z);
}
for(let z=-22;z>-142;z-=12)spawnCar(z);

let running=false, free=false, time=60, score=0, hits=0, speed=0, bellCooldown=0, cameraMode=0, distance=0, spawnTimer=0;
let keys={gas:false,brake:false,left:false,right:false};
const $=s=>document.querySelector(s);
const bestEl=$('#best');bestEl.textContent=localStorage.getItem('tram-best')||'0';
function updateHud(){$('#score').textContent=score;$('#hits').textContent=hits;$('#time').textContent=free?'∞':`0:${String(Math.ceil(time)).padStart(2,'0')}`;$('#speed').textContent=Math.round(speed*13)}
function toast(msg){const t=$('#toast');t.textContent=msg;t.style.opacity=1;clearTimeout(toast.timer);toast.timer=setTimeout(()=>t.style.opacity=0,900)}
function reset(isFree=false){
 free=isFree;running=true;time=60;score=0;hits=0;speed=0;distance=0;spawnTimer=0;
 sceneryMovers.forEach(item=>item.mesh.position.z=item.startZ);
 railSegments.forEach((rail,i)=>rail.position.z=-160+(i%22)*10);
 sleepers.forEach((sleeper,i)=>sleeper.position.z=-160+i*2.2);
 roadMarks.forEach((mark,i)=>mark.position.z=-150+(i%14)*13);
 cars.forEach(c=>scene.remove(c.mesh));cars.length=0;
 for(let z=-22;z>-142;z-=12)spawnCar(z);
 $('#menu').classList.add('hidden');$('#end').classList.add('hidden');updateHud();
}
function finish(){running=false;$('#finalScore').textContent=score;$('#end').classList.remove('hidden');const old=Number(localStorage.getItem('tram-best')||0);if(score>old){localStorage.setItem('tram-best',score);bestEl.textContent=score}}
$('#start').onclick=()=>reset(false);$('#free').onclick=()=>reset(true);$('#again').onclick=()=>reset(false);$('#back').onclick=()=>{$('#end').classList.add('hidden');$('#menu').classList.remove('hidden')};
function ring(){if(!running||bellCooldown>0)return;bellCooldown=.45;toast('DING DING!');for(const c of cars){const p=c.mesh.position;if(c.active&&Math.abs(p.z-tram.position.z)<13&&Math.abs(p.x)<5.5){c.vel= -Math.max(1.3,speed*.8);c.mesh.rotation.y=(p.x<0?-.4:.4);c.bonus=true}}}
function steer(dir){if(!running)return;tram.userData.targetX=THREE.MathUtils.clamp((tram.userData.targetX||0)+dir*3.2,-3.1,3.1)}
function keyDown(e){
 if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' ','Space'].includes(e.key))e.preventDefault();
 if(e.repeat&&e.code==='Space')return;
 if(e.key==='w'||e.key==='ArrowUp')keys.gas=true;
 if(e.key==='s'||e.key==='ArrowDown')keys.brake=true;
 if(e.key==='a'||e.key==='ArrowLeft')keys.left=true;
 if(e.key==='d'||e.key==='ArrowRight')keys.right=true;
 if(e.code==='Space')ring();
 if(e.key.toLowerCase()==='c'){cameraMode=(cameraMode+1)%3;toast('KAMERA '+(cameraMode+1))}
}
function keyUp(e){if(e.key==='w'||e.key==='ArrowUp')keys.gas=false;if(e.key==='s'||e.key==='ArrowDown')keys.brake=false;if(e.key==='a'||e.key==='ArrowLeft')keys.left=false;if(e.key==='d'||e.key==='ArrowRight')keys.right=false}
addEventListener('keydown',keyDown);addEventListener('keyup',keyUp);
document.querySelectorAll('#mobile-controls button').forEach(b=>{
 const k=b.dataset.key;
 const down=e=>{e.preventDefault();if(k==='bell')ring();else if(k==='left')keys.left=true;else if(k==='right')keys.right=true;else keys[k]=true};
 const up=e=>{e.preventDefault();if(k==='left')keys.left=false;else if(k==='right')keys.right=false;else if(k!=='bell')keys[k]=false};
 b.addEventListener('pointerdown',down);b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up);b.addEventListener('pointerleave',up);
});
const clock=new THREE.Clock();
function animate(){
 requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04);
 if(running){
  if(keys.gas)speed=Math.min(7.8,speed+dt*3.1);else speed=Math.max(0,speed-dt*.9);
  if(keys.brake)speed=Math.max(0,speed-dt*8);
  if(keys.left)steer(-1);if(keys.right)steer(1);
  tram.position.x=THREE.MathUtils.damp(tram.position.x,tram.userData.targetX||0,4,dt);
  tram.rotation.z=THREE.MathUtils.damp(tram.rotation.z,keys.left?.07:keys.right?-.07:0,4,dt);
  distance+=speed*dt*2.8;
  // Advance the track details toward the tram and recycle them behind the camera.
  // Without this, the rails and sleepers stay fixed while only traffic moves.
  const trackStep=speed*dt*2.8;
  for(const item of sceneryMovers){item.mesh.position.z+=trackStep;if(item.mesh.position.z>item.threshold)item.mesh.position.z-=item.loop}
  for(const rail of railSegments){rail.position.z+=trackStep;if(rail.position.z>60)rail.position.z-=220}
  for(const sleeper of sleepers){sleeper.position.z+=trackStep;if(sleeper.position.z>50)sleeper.position.z-=211.2}
  for(const mark of roadMarks){mark.position.z+=trackStep;if(mark.position.z>30)mark.position.z-=182}
  // Move world toward player to create forward travel
  for(const c of cars){
   c.mesh.position.z+=speed*dt*2.8+c.vel*dt;
   c.vel=THREE.MathUtils.damp(c.vel,0,1.2,dt);
   if(c.active&&Math.abs(c.mesh.position.z-tram.position.z)<3.4&&Math.abs(c.mesh.position.x-tram.position.x)<2.05){
    c.active=false;c.vel=-speed*1.4;hits++;score+=c.bonus?200:100;toast(c.bonus?'BONUS ZVONO +200':'VOZILO +100');c.mesh.position.z+=1.5;
   }
   if(c.mesh.position.z>18){scene.remove(c.mesh);c.mesh.position.z=-140-Math.random()*20;c.mesh.position.x=[-4.5,-3.3,3.3,4.5][Math.floor(Math.random()*4)];c.active=true;c.bonus=false;c.vel=0}
  }
  spawnTimer+=dt;if(spawnTimer>3.4&&cars.length<16){spawnCar(-140-Math.random()*20);spawnTimer=0}
  if(!free){time-=dt;if(time<=0){time=0;updateHud();finish()}}
  bellCooldown=Math.max(0,bellCooldown-dt);updateHud();
 }
 const targetCam = cameraMode===0?new THREE.Vector3(0,7.5,13):cameraMode===1?new THREE.Vector3(0,3.5,8):new THREE.Vector3(0,11,4);
 camera.position.lerp(targetCam,.06);camera.lookAt(tram.position.x*.35,1,-7);
 renderer.render(scene,camera);
}
animate();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
