import * as THREE from 'three';

const mount=document.querySelector('#game');
const scene=new THREE.Scene();
scene.background=new THREE.Color(0x9bb5c2);
scene.fog=new THREE.Fog(0x9bb5c2,95,230);
const camera=new THREE.PerspectiveCamera(62,innerWidth/innerHeight,.1,500);
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));
renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace;
mount.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xdcecff,0x5a3825,2.0));
const sun=new THREE.DirectionalLight(0xffe2bb,2.4);sun.position.set(-45,75,35);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);scene.add(sun);
const mat=(c,rough=.85,metal=0)=>new THREE.MeshStandardMaterial({color:c,roughness:rough,metalness:metal});
const grass=mat(0x42513a), clay=mat(0x78472d), infieldMat=mat(0x55513a), tireMat=mat(0x111214), glassMat=new THREE.MeshStandardMaterial({color:0x18313c,metalness:.25,roughness:.25});
const ground=new THREE.Mesh(new THREE.PlaneGeometry(400,400),grass);ground.rotation.x=-Math.PI/2;ground.position.y=-.42;ground.receiveShadow=true;scene.add(ground);

const rx=48,rz=29,ix=29,iz=12,seg=180;
const trackGeo=new THREE.BufferGeometry(),positions=[],colors=[],indices=[];
const colorDry=new THREE.Color(0x815034),colorWet=new THREE.Color(0x4b3025);
for(let i=0;i<=seg;i++){
 const a=i/seg*Math.PI*2;
 positions.push(Math.cos(a)*rx,0,Math.sin(a)*rz,Math.cos(a)*ix,0,Math.sin(a)*iz);
 colors.push(colorDry.r,colorDry.g,colorDry.b,colorDry.r,colorDry.g,colorDry.b);
 if(i<seg){let n=i*2;indices.push(n,n+2,n+1,n+1,n+2,n+3);}
}
trackGeo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
trackGeo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));trackGeo.setIndex(indices);trackGeo.computeVertexNormals();
const trackMat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,side:THREE.DoubleSide});
const track=new THREE.Mesh(trackGeo,trackMat);track.receiveShadow=true;scene.add(track);
const infield=new THREE.Mesh(new THREE.CylinderGeometry(iz,iz,0.35,64),infieldMat);infield.scale.x=ix/iz;infield.position.y=-.25;scene.add(infield);
// Inner/outer berms and simple outside fence
function ring(radiusX,radiusZ,tube,color,y=0){
 const pts=[];for(let i=0;i<=160;i++){let a=i/160*Math.PI*2;pts.push(new THREE.Vector3(Math.cos(a)*radiusX,y,Math.sin(a)*radiusZ));}
 const curve=new THREE.CatmullRomCurve3(pts);const mesh=new THREE.Mesh(new THREE.TubeGeometry(curve,220,tube,6,false),mat(color));mesh.castShadow=true;scene.add(mesh);
}
ring(48,29,.8,0x65402a,.35);ring(29,12,.65,0x8e6942,.22);
for(let i=0;i<100;i++){
 const a=i/100*Math.PI*2,x=Math.cos(a)*55,z=Math.sin(a)*36;
 const post=new THREE.Mesh(new THREE.BoxGeometry(.22,2.8,.22),mat(0x45494a));post.position.set(x,1,z);scene.add(post);
}
for(let i=0;i<24;i++){
 const a=i/24*Math.PI*2;
 const stand=new THREE.Mesh(new THREE.BoxGeometry(5,1.4,1.5),mat(i%2?0x5b6267:0x424a50));
 stand.position.set(Math.cos(a)*67,.4,Math.sin(a)*48);stand.lookAt(0,0,0);scene.add(stand);
}

function updatePlayer(dt){
  const p=profiles[division]||profiles['Dirt Street Stock'];
  const gas=input.gas?1:0;
  const stop=input.brake?1:0;
  const steering=(input.right?1:0)-(input.left?1:0);
  const top=mode==='TRACK PREPARATION'?12:p.top;

  if(activeVehicle.userData.vx===undefined){
    activeVehicle.userData.vx=0;
    activeVehicle.userData.vz=0;
  }

  let vx=activeVehicle.userData.vx;
  let vz=activeVehicle.userData.vz;

  const grip=THREE.MathUtils.lerp(.58,1.05,moisture);

  const forwardX=Math.sin(activeVehicle.rotation.y);
  const forwardZ=Math.cos(activeVehicle.rotation.y);

  vx+=forwardX*gas*p.power*dt;
  vz+=forwardZ*gas*p.power*dt;

  const sideX=Math.cos(activeVehicle.rotation.y);
  const sideZ=-Math.sin(activeVehicle.rotation.y);

  let forwardSpeed=vx*forwardX+vz*forwardZ;
  let sideSpeed=vx*sideX+vz*sideZ;

  if(stop){
    forwardSpeed*=Math.max(0,1-3.5*dt);
    sideSpeed*=Math.max(0,1-1.5*dt);
  }

  forwardSpeed*=Math.max(0,1-.12*dt);
  sideSpeed*=Math.max(0,1-grip*1.8*dt);

  const steerPower=.45+Math.min(Math.abs(forwardSpeed)/top,1)*1.2;
  activeVehicle.rotation.y-=steering*steerPower*dt*
    (forwardSpeed>=0?1:-1);

  const newForwardX=Math.sin(activeVehicle.rotation.y);
  const newForwardZ=Math.cos(activeVehicle.rotation.y);
  const newSideX=Math.cos(activeVehicle.rotation.y);
  const newSideZ=-Math.sin(activeVehicle.rotation.y);

  vx=newForwardX*forwardSpeed+newSideX*sideSpeed;
  vz=newForwardZ*forwardSpeed+newSideZ*sideSpeed;

  const totalSpeed=Math.hypot(vx,vz);
  if(totalSpeed>top){
    vx*=top/totalSpeed;
    vz*=top/totalSpeed;
  }

  activeVehicle.userData.vx=vx;
  activeVehicle.userData.vz=vz;

  activeVehicle.position.x+=vx*dt;
  activeVehicle.position.z+=vz*dt;

  speed=vx*newForwardX+vz*newForwardZ;
  throttle=gas;

  const nx=activeVehicle.position.x/38.5;
  const nz=activeVehicle.position.z/22;
  const norm=Math.sqrt(nx*nx+nz*nz);

  if(norm>1.18){
    activeVehicle.position.x*=.985;
    activeVehicle.position.z*=.985;
    activeVehicle.userData.vx*=.8;
    activeVehicle.userData.vz*=.8;
  }

  activeVehicle.position.y=0;

  activeVehicle.userData.wheels.forEach(w=>{
    w.rotation.x+=speed*dt*1.6;
  });

  if(mode!=='TRACK PREPARATION'){
    const ang=Math.atan2(
      activeVehicle.position.z/22,
      activeVehicle.position.x/38.5
    );

    if(lastAngle>2.5&&ang<-.1)lap++;
    lastAngle=ang;

    if(lap>8){
      lap=1;
      if(mode==='CAREER'){
        careerWins++;
        localStorage.setItem('sdrWins',careerWins);
        notify('Feature complete! Career wins: '+careerWins);
      }
    }
  }

  document.querySelector('#speed').textContent=
    Math.round(Math.abs(speed)*2.1);
  document.querySelector('#rpm').textContent=
    Math.round(p.base+Math.abs(speed)/top*p.rpm);
  document.querySelector('#lap').textContent=
    mode==='TRACK PREPARATION'?'PREP':lap+' / 8';
}
;
}
const player=makeCar(0xd13a23,false);player.position.set(0,0,-20);
const aiColors=[0xf0c232,0x2874b9,0xe7e7e7,0x34a66a,0xa94ab5,0xd36b26];
const ais=aiColors.map((c,i)=>{let o=makeCar(c);o.userData.ai=true;o.userData.angle=(i/6)*Math.PI*2;o.userData.speed=8+Math.random()*2;o.position.set(Math.cos(o.userData.angle)*38,0,Math.sin(o.userData.angle)*22);return o;});
const waterTruck=makeCar(0x246db2,true);waterTruck.visible=false;waterTruck.position.set(0,0,-20);
let mode='menu',activeVehicle=player,division='Dirt Street Stock',venue='Magnolia Motor Speedway',cameraMode='CHASE',waterOn=false;
let speed=0,steer=0,throttle=0,brake=0,lap=1,lapAngle=0,lastAngle=0,careerWins=Number(localStorage.getItem('sdrWins')||0);
let moisture=.63,wateredPatches=[],raceTime=0;
const profiles={
 'Dirt Street Stock':{power:15,top:31,rpm:5200,base:850,tone:68},
 'Modified':{power:20,top:37,rpm:6900,base:950,tone:82},
 'Factory Stock':{power:14,top:29,rpm:4900,base:800,tone:61},
 'Super Late Model':{power:25,top:43,rpm:7800,base:1050,tone:95}
};
function notify(s){const t=document.querySelector('#toast');t.textContent=s;t.style.display='block';clearTimeout(notify.timer);notify.timer=setTimeout(()=>t.style.display='none',2100);}
function start(which){
 mode=which;division=document.querySelector('#division').value;venue=document.querySelector('#venue').value;
 document.querySelector('#menu').style.display='none';document.querySelector('#controls').style.display='block';document.querySelector('#extra').style.display='flex';document.querySelector('#hud').style.display='flex';
 document.querySelector('#modeLabel').textContent=which.toUpperCase();document.querySelector('#trackLabel').textContent=venue.toUpperCase();
 player.visible=which!=='TRACK PREPARATION';waterTruck.visible=which==='TRACK PREPARATION';activeVehicle=which==='TRACK PREPARATION'?waterTruck:player;
 activeVehicle.position.set(0,0,-20);activeVehicle.rotation.y=0;speed=0;lap=1;lapAngle=0;
 ais.forEach(a=>a.visible=which!=='TRACK PREPARATION');
 document.querySelector('#water').style.display=which==='TRACK PREPARATION'?'block':'none';
 notify(which==='TRACK PREPARATION'?'Drive the water truck over dry sections.':'Green flag! Get racing.');
}
document.querySelector('#career').onclick=()=>{start('CAREER');notify('Career started. Wins saved on this device: '+careerWins);};
document.querySelector('#quick').onclick=()=>start('QUICK RACE');
document.querySelector('#prep').onclick=()=>start('TRACK PREPARATION');
document.querySelector('#resume').onclick=()=>start(mode==='menu'?'QUICK RACE':mode);
document.querySelector('#back').onclick=()=>{mode='menu';document.querySelector('#menu').style.display='flex';document.querySelector('#controls').style.display='none';document.querySelector('#extra').style.display='none';document.querySelector('#hud').style.display='none';};
document.querySelector('#camera').onclick=()=>{cameraMode=cameraMode==='CHASE'?'COCKPIT':'CHASE';document.querySelector('#camera').textContent='CAMERA: '+cameraMode;};
document.querySelector('#water').onclick=()=>{waterOn=!waterOn;document.querySelector('#water').textContent='WATER: '+(waterOn?'ON':'OFF');notify(waterOn?'Water spray enabled':'Water spray disabled');};

const input={left:false,right:false,gas:false,brake:false};
document.querySelectorAll('[data-control]').forEach(el=>{
 const key=el.dataset.control;
 const on=e=>{e.preventDefault();input[key]=true;el.classList.add('active');};
 const off=e=>{e.preventDefault();input[key]=false;el.classList.remove('active');};
 el.addEventListener('pointerdown',on);el.addEventListener('pointerup',off);el.addEventListener('pointercancel',off);el.addEventListener('pointerleave',off);
});
addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='a')input.left=true;if(e.key==='ArrowRight'||e.key==='d')input.right=true;if(e.key==='ArrowUp'||e.key==='w')input.gas=true;if(e.key==='ArrowDown'||e.key==='s')input.brake=true;});
addEventListener('keyup',e=>{if(e.key==='ArrowLeft'||e.key==='a')input.left=false;if(e.key==='ArrowRight'||e.key==='d')input.right=false;if(e.key==='ArrowUp'||e.key==='w')input.gas=false;if(e.key==='ArrowDown'||e.key==='s')input.brake=false;});

let audioCtx,osc,gain;
function initAudio(){if(audioCtx)return;audioCtx=new (window.AudioContext||window.webkitAudioContext)();osc=audioCtx.createOscillator();gain=audioCtx.createGain();osc.type='sawtooth';gain.gain.value=0;osc.connect(gain);gain.connect(audioCtx.destination);osc.start();}
function updateAudio(){
 if(!audioCtx)return;const p=profiles[division]||profiles['Dirt Street Stock'];
 osc.frequency.setTargetAtTime(p.tone+Math.max(0,speed)*p.tone*.9,audioCtx.currentTime,.08);
 gain.gain.setTargetAtTime(mode==='menu'?0:(.012+throttle*.025),audioCtx.currentTime,.1);
}
document.addEventListener('pointerdown',()=>{initAudio();if(audioCtx.state==='suspended')audioCtx.resume();},{once:true});

function surfaceAt(x,z){
 const a=Math.atan2(z/22,x/38);
 const idx=((Math.round((a/(Math.PI*2)+1)*seg))%seg)*2;
 return trackGeo.attributes.color.getX(idx);
}
function updateSurface(dt){
 // gradual drying, plus local wet spots from the water truck's pass
 moisture=Math.max(.12,moisture-dt*.0017);
 if(mode==='TRACK PREPARATION'&&waterOn){
  wateredPatches.push({x:waterTruck.position.x,z:waterTruck.position.z,life:22});
  if(wateredPatches.length>80)wateredPatches.shift();
 }
 wateredPatches=wateredPatches.filter(p=>{p.life-=dt;return p.life>0;});
 const attr=trackGeo.attributes.color;
 for(let i=0;i<=seg;i++){
  const a=i/seg*Math.PI*2,x=Math.cos(a)*38.5,z=Math.sin(a)*22;
  let wet=moisture;
  for(const p of wateredPatches){const d=Math.hypot(x-p.x,z-p.z);if(d<12)wet=Math.max(wet,(1-d/12)*.95);}
  const groove=(Math.sin(a*8+raceTime*.12)+1)*.025;
  const c=colorDry.clone().lerp(colorWet,THREE.MathUtils.clamp(wet+groove,0,1));
  attr.setXYZ(i*2,c.r,c.g,c.b);attr.setXYZ(i*2+1,c.r,c.g,c.b);
 }
 attr.needsUpdate=true;
 document.querySelector('#surface').textContent=moisture>.65?'TACKY':moisture>.35?'MOIST':'SLICK';
}

function updatePlayer(dt){
  const p=profiles[division]||profiles['Dirt Street Stock'];
  const gas=input.gas?1:0;
  const stop=input.brake?1:0;
  const steering=(input.right?1:0)-(input.left?1:0);
  const top=mode==='TRACK PREPARATION'?12:p.top;

  if(activeVehicle.userData.vx===undefined){
    activeVehicle.userData.vx=0;
    activeVehicle.userData.vz=0;
  }

  let vx=activeVehicle.userData.vx;
  let vz=activeVehicle.userData.vz;

  const grip=THREE.MathUtils.lerp(.58,1.05,moisture);

  const forwardX=Math.sin(activeVehicle.rotation.y);
  const forwardZ=Math.cos(activeVehicle.rotation.y);

  vx+=forwardX*gas*p.power*dt;
  vz+=forwardZ*gas*p.power*dt;

  const sideX=Math.cos(activeVehicle.rotation.y);
  const sideZ=-Math.sin(activeVehicle.rotation.y);

  let forwardSpeed=vx*forwardX+vz*forwardZ;
  let sideSpeed=vx*sideX+vz*sideZ;

  if(stop){
    forwardSpeed*=Math.max(0,1-3.5*dt);
    sideSpeed*=Math.max(0,1-1.5*dt);
  }

  forwardSpeed*=Math.max(0,1-.12*dt);
  sideSpeed*=Math.max(0,1-grip*1.8*dt);

  const steerPower=.45+Math.min(Math.abs(forwardSpeed)/top,1)*1.2;
  activeVehicle.rotation.y-=steering*steerPower*dt*
    (forwardSpeed>=0?1:-1);

  const newForwardX=Math.sin(activeVehicle.rotation.y);
  const newForwardZ=Math.cos(activeVehicle.rotation.y);
  const newSideX=Math.cos(activeVehicle.rotation.y);
  const newSideZ=-Math.sin(activeVehicle.rotation.y);

  vx=newForwardX*forwardSpeed+newSideX*sideSpeed;
  vz=newForwardZ*forwardSpeed+newSideZ*sideSpeed;

  const totalSpeed=Math.hypot(vx,vz);
  if(totalSpeed>top){
    vx*=top/totalSpeed;
    vz*=top/totalSpeed;
  }

  activeVehicle.userData.vx=vx;
  activeVehicle.userData.vz=vz;

  activeVehicle.position.x+=vx*dt;
  activeVehicle.position.z+=vz*dt;

  speed=vx*newForwardX+vz*newForwardZ;
  throttle=gas;

  const nx=activeVehicle.position.x/38.5;
  const nz=activeVehicle.position.z/22;
  const norm=Math.sqrt(nx*nx+nz*nz);

  if(norm>1.18){
    activeVehicle.position.x*=.985;
    activeVehicle.position.z*=.985;
    activeVehicle.userData.vx*=.8;
    activeVehicle.userData.vz*=.8;
  }

  activeVehicle.position.y=0;

  activeVehicle.userData.wheels.forEach(w=>{
    w.rotation.x+=speed*dt*1.6;
  });

  if(mode!=='TRACK PREPARATION'){
    const ang=Math.atan2(
      activeVehicle.position.z/22,
      activeVehicle.position.x/38.5
    );

    if(lastAngle>2.5&&ang<-.1)lap++;
    lastAngle=ang;

    if(lap>8){
      lap=1;
      if(mode==='CAREER'){
        careerWins++;
        localStorage.setItem('sdrWins',careerWins);
        notify('Feature complete! Career wins: '+careerWins);
      }
    }
  }

  document.querySelector('#speed').textContent=
    Math.round(Math.abs(speed)*2.1);
  document.querySelector('#rpm').textContent=
    Math.round(p.base+Math.abs(speed)/top*p.rpm);
  document.querySelector('#lap').textContent=
    mode==='TRACK PREPARATION'?'PREP':lap+' / 8';
}

}
function updateAI(dt){
 if(mode==='TRACK PREPARATION'||mode==='menu')return;
 ais.forEach((a,i)=>{
  a.userData.angle+=dt*a.userData.speed/28;
  const an=a.userData.angle;
  a.position.set(Math.cos(an)*38.5,0,Math.sin(an)*22);
  a.rotation.y=-Math.atan2(Math.cos(an)*22,Math.sin(an)*38.5);
  a.userData.wheels.forEach(w=>w.rotation.x+=dt*8);
 });
}
function updateCamera(dt){
 const v=activeVehicle;
 if(cameraMode==='COCKPIT'){
  const offset=new THREE.Vector3(0,1.7,.15).applyAxisAngle(new THREE.Vector3(0,1,0),v.rotation.y);
  camera.position.lerp(v.position.clone().add(offset),dt*7);
  const dir=new THREE.Vector3(Math.sin(v.rotation.y),-.02,Math.cos(v.rotation.y));
  camera.lookAt(camera.position.clone().add(dir.multiplyScalar(24)));
 }else{
  const back=new THREE.Vector3(0,5,-10).applyAxisAngle(new THREE.Vector3(0,1,0),v.rotation.y);
  camera.position.lerp(v.position.clone().add(back),dt*4.5);
  camera.lookAt(v.position.clone().add(new THREE.Vector3(0,1,0)));
 }
}
let prev=performance.now();
function animate(now){
 requestAnimationFrame(animate);
 const dt=Math.min((now-prev)/1000,.04);prev=now;raceTime+=dt;
 if(mode!=='menu'){updatePlayer(dt);updateAI(dt);updateSurface(dt);updateCamera(dt);updateAudio();}
 else {camera.position.lerp(new THREE.Vector3(0,66,82),.015);camera.lookAt(0,0,0);}
 renderer.render(scene,camera);
}
requestAnimationFrame(animate);
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));});
if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));  
function updatePlayer(dt) {
  const p = profiles[division] || profiles['Dirt Street Stock'];

  if (activeVehicle.userData.vx === undefined) {
    activeVehicle.userData.vx = 0;
    activeVehicle.userData.vz = 0;
  }

  let vx = activeVehicle.userData.vx;
  let vz = activeVehicle.userData.vz;

  const gas = input.gas ? 1 : 0;
  const stop = input.brake ? 1 : 0;
  const steering = (input.right ? 1 : 0) - (input.left ? 1 : 0);

  const grip = THREE.MathUtils.lerp(0.55, 1.15, moisture);
  const forwardX = Math.sin(activeVehicle.rotation.y);
  const forwardZ = Math.cos(activeVehicle.rotation.y);

  // Acceleration and braking
  vx += forwardX * gas * p.power * dt;
  vz += forwardZ * gas * p.power * dt;

  vx *= Math.max(0, 1 - stop * 2.5 * dt);
  vz *= Math.max(0, 1 - stop * 2.5 * dt);

  // Steering response
  const currentSpeed = Math.hypot(vx, vz);
  const top = mode === 'TRACK PREPARATION' ? 12 : p.top;

  activeVehicle.rotation.y -= steering *
    (0.25 + Math.min(currentSpeed / top, 1) * 1.1) *
    grip * dt;

  // Dirt-track sliding
  const sideX = Math.cos(activeVehicle.rotation.y);
  const sideZ = -Math.sin(activeVehicle.rotation.y);

  const forwardSpeed = vx * forwardX + vz * forwardZ;
  const sidewaysSpeed = vx * sideX + vz * sideZ;

  const slideGrip = 1 - (0.12 + grip * 0.28);

  vx = forwardX * forwardSpeed + sideX * sidewaysSpeed * slideGrip;
  vz = forwardZ * forwardSpeed + sideZ * sidewaysSpeed * slideGrip;

  // Rolling resistance
  vx *= Math.max(0, 1 - 0.18 * dt);
  vz *= Math.max(0, 1 - 0.18 * dt);

  // Limit speed
  const newSpeed = Math.hypot(vx, vz);
  if (newSpeed > top) {
    vx *= top / newSpeed;
    vz *= top / newSpeed;
  }

  activeVehicle.userData.vx = vx;
  activeVehicle.userData.vz = vz;

  activeVehicle.position.x += vx * dt;
  activeVehicle.position.z += vz * dt;

  speed = vx * forwardX + vz * forwardZ;

  // Keep the car near the racing surface
  const nx = activeVehicle.position.x / 38.5;
  const nz = activeVehicle.position.z / 22;
  const norm = Math.sqrt(nx * nx + nz * nz);

  if (norm > 1.18) {
    activeVehicle.position.x *= 0.985;
    activeVehicle.position.z *= 0.985;
    vx *= 0.8;
    vz *= 0.8;
    activeVehicle.userData.vx = vx;
    activeVehicle.userData.vz = vz;
  }

  activeVehicle.position.y = 0;

  activeVehicle.userData.wheels.forEach(w => {
    w.rotation.x += speed * dt * 1.6;
  });

  if (mode !== 'TRACK PREPARATION') {
    const angle = Math.atan2(
      activeVehicle.position.z / 22,
      activeVehicle.position.x / 38.5
    );

    if (lastAngle > 2.5 && angle < -0.1) lap++;
    lastAngle = angle;

    if (lap > 8) {
      lap = 1;
      if (mode === 'CAREER') {
        careerWins++;
        localStorage.setItem('sdrWins', careerWins);
        notify('Feature complete! Career wins: ' + careerWins);
      }
    }
  }

  document.querySelector('#speed').textContent =
    Math.round(Math.abs(speed) * 2.1);

  document.querySelector('#rpm').textContent =
    Math.round(p.base + Math.abs(speed) / top * p.rpm);

  document.querySelector('#lap').textContent =
    mode === 'TRACK PREPARATION' ? 'PREP' : lap + ' / 8';
}

