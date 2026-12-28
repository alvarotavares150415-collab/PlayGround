import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const el=s=>document.querySelector(s), game=el('#game');
const scene=new THREE.Scene(); scene.background=new THREE.Color(0x77b9dc); scene.fog=new THREE.Fog(0x77b9dc,70,220);
const camera=new THREE.PerspectiveCamera(60,innerWidth/innerHeight,.1,500);
const renderer=new THREE.WebGLRenderer({antialias:true}); renderer.setSize(innerWidth,innerHeight); renderer.setPixelRatio(Math.min(devicePixelRatio,2)); renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap; game.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xbbe0ff,0x506040,2)); const sun=new THREE.DirectionalLight(0xffe7b0,2.8); sun.position.set(-60,90,30); sun.castShadow=true; sun.shadow.mapSize.set(2048,2048); sun.shadow.camera.left=sun.shadow.camera.bottom=-100; sun.shadow.camera.right=sun.shadow.camera.top=100; sun.shadow.bias=-.0002; scene.add(sun);
const mat=(c)=>new THREE.MeshStandardMaterial({color:c,roughness:.78});
const ground=new THREE.Mesh(new THREE.PlaneGeometry(260,260),mat(0x9b9d78)); ground.rotation.x=-Math.PI/2; ground.receiveShadow=true; scene.add(ground);
// roads and blocks
for(let i=-100;i<=100;i+=40){
 let r=new THREE.Mesh(new THREE.PlaneGeometry(260,14),mat(0x393e43));r.rotation.x=-Math.PI/2;r.position.set(0,i,.01);r.receiveShadow=true;scene.add(r);
 r=new THREE.Mesh(new THREE.PlaneGeometry(14,260),mat(0x393e43));r.rotation.x=-Math.PI/2;r.position.set(i,0,.01);r.receiveShadow=true;scene.add(r);
 for(let j=-120;j<=120;j+=12){let stripe=new THREE.Mesh(new THREE.PlaneGeometry(.25,5),mat(0xf1cf63));stripe.rotation.x=-Math.PI/2;stripe.position.set(i,j,.025);scene.add(stripe)}
}
function building(x,z,w,d,h,color){const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(color));b.position.set(x,h/2,z);b.castShadow=b.receiveShadow=true;scene.add(b);const roof=new THREE.Mesh(new THREE.BoxGeometry(w*.65,.25,d*.65),mat(0x3b4149));roof.position.set(x,h+.12,z);roof.castShadow=true;scene.add(roof);return b}
const colors=[0xc7b39a,0x879b91,0xb48b72,0x748f9c,0xd3caad];
for(let bx=-100;bx<=100;bx+=40)for(let bz=-100;bz<=100;bz+=40){building(bx+(Math.random()*3-1.5),bz+(Math.random()*3-1.5),18+Math.random()*4,18+Math.random()*4,12+Math.random()*24,colors[Math.floor(Math.random()*colors.length)])}
// palms and street details
for(let i=-80;i<=80;i+=40)for(let side of[-1,1])for(let along of[-1,1]){const x=i+side*9,z=i+along*9;let trunk=new THREE.Mesh(new THREE.CylinderGeometry(.35,.55,5,7),mat(0x705139));trunk.position.set(x,2.5,z);trunk.castShadow=true;scene.add(trunk);for(let k=0;k<7;k++){let leaf=new THREE.Mesh(new THREE.ConeGeometry(.7,4,5),mat(0x3c7d48));leaf.position.set(x+Math.cos(k/7*Math.PI*2)*1.8,5.4,z+Math.sin(k/7*Math.PI*2)*1.8);leaf.rotation.z=Math.PI/2.8;leaf.rotation.y=k/7*Math.PI*2;scene.add(leaf)}}
// player
const player=new THREE.Group();const body=new THREE.Mesh(new THREE.CapsuleGeometry(.7,1.7,5,8),mat(0x1d5bc7));body.position.y=1.8;body.castShadow=true;player.add(body);const head=new THREE.Mesh(new THREE.SphereGeometry(.48,12,8),mat(0xb9805d));head.position.y=3.45;head.castShadow=true;player.add(head);player.position.set(0,0,0);scene.add(player);
function car(color,x,z){const g=new THREE.Group();const base=new THREE.Mesh(new THREE.BoxGeometry(3.8,1.1,7),mat(color));base.position.y=.95;base.castShadow=true;g.add(base);const cabin=new THREE.Mesh(new THREE.BoxGeometry(3.2,.9,3.5),mat(color));cabin.position.set(0,1.75,-.4);cabin.castShadow=true;g.add(cabin);for(let sx of[-1.9,1.9])for(let sz of[-2.2,2.2]){let w=new THREE.Mesh(new THREE.CylinderGeometry(.75,.75,.55,12),mat(0x17191c));w.rotation.z=Math.PI/2;w.position.set(sx,.75,sz);w.castShadow=true;g.add(w)}g.position.set(x,0,z);scene.add(g);return g}
const playerCar=car(0xf2c438,-3.5,-4); playerCar.visible=true;
const taxis=[];for(let i=0;i<8;i++)taxis.push(car(i%2?0xe14d40:0xe9e7da,-100+i*25,(i%2?-40:40)));
// collectible mission ring
const ring=new THREE.Mesh(new THREE.TorusGeometry(3,.35,8,24),new THREE.MeshBasicMaterial({color:0xffcf38}));ring.rotation.x=Math.PI/2;ring.position.set(-3.5,1,-4);scene.add(ring);
const keys={},touch={},keyMap={arrowup:'w',arrowdown:'s',arrowleft:'a',arrowright:'d'};addEventListener('keydown',e=>{const key=e.key.toLowerCase(),mapped=keyMap[key]||key;if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(key))e.preventDefault();keys[mapped]=true;if(key==='e'&&!e.repeat)enterCar()});addEventListener('keyup',e=>keys[keyMap[e.key.toLowerCase()]||e.key.toLowerCase()]=false);
for(const [id,key] of [['left','a'],['right','d'],['up','w'],['down','s']]){const elx=el('#'+id);elx?.addEventListener('pointerdown',()=>touch[key]=true);elx?.addEventListener('pointerup',()=>touch[key]=false);elx?.addEventListener('pointerleave',()=>touch[key]=false)}el('#action')?.addEventListener('pointerdown',()=>enterCar());
let carMode=false,heading=0,speed=0,cash=250,health=100,mission=0,wanted=0;
function enterCar(){if(carMode){carMode=false;player.visible=true;player.position.copy(playerCar.position);player.position.x+=4;playerCar.visible=false;speed=0}else if(player.position.distanceTo(playerCar.position)<7){carMode=true;player.visible=false;playerCar.visible=true;mission=1;ring.visible=false;toast('Você entrou no carro!');el('#missiontext').textContent='Leve o carro até o porto';ring.position.set(78,1,-78);ring.visible=true}else{toast('Chegue perto do carro amarelo para entrar')}}
el('#startbtn').addEventListener('click',()=>{el('#loading').style.display='none';el('#hud').style.display='block';toast('Aproxime-se do carro amarelo e aperte E')});
renderer.domElement.addEventListener('dblclick',enterCar);addEventListener('click',e=>{});
function toast(t){const x=el('#toast');x.textContent=t;x.style.display='block';clearTimeout(x.t);x.t=setTimeout(()=>x.style.display='none',2200)}
function updatePlayer(dt){let dx=(keys.d||touch.d?1:0)-(keys.a||touch.a?1:0),dz=(keys.s||touch.s?1:0)-(keys.w||touch.w?1:0);if(dx||dz){const len=Math.hypot(dx,dz);dx/=len;dz/=len;player.position.x+=dx*8*dt;player.position.z+=dz*8*dt;player.rotation.y=Math.atan2(dx,dz)}}
function updateCar(dt){let acc=keys.w||touch.w?1:keys.s||touch.s?-1:0;let steer=(keys.d||touch.d?1:0)-(keys.a||touch.a?1:0);speed+=acc*18*dt;speed*=Math.pow(.96,dt*60);speed=Math.max(-8,Math.min(26,speed));heading+=steer*dt*(.8+Math.abs(speed)*.025)*Math.sign(speed||1);playerCar.rotation.y=heading;playerCar.position.x+=Math.sin(heading)*speed*dt;playerCar.position.z+=Math.cos(heading)*speed*dt;el('#speednum').textContent=Math.round(Math.abs(speed)*5)}
let time=0;function animate(){requestAnimationFrame(animate);const dt=Math.min(.033,(performance.now()-time)/1000||.016);time=performance.now();if(carMode)updateCar(dt);else updatePlayer(dt);
const target=carMode?playerCar.position:player.position;if(!carMode&&target.distanceTo(playerCar.position)<7&&mission===0)ring.visible=true;else if(!carMode)ring.visible=true;
if(carMode&&mission===1&&target.distanceTo(ring.position)<6){mission=2;ring.visible=false;cash+=500;el('#cash').textContent=cash;el('#missiontext').textContent='Missão concluída!';toast('ENTREGA FEITA  +$500');wanted=1}
ring.rotation.z+=.02;
const behind=new THREE.Vector3(Math.sin(heading)*-10,7,Math.cos(heading)*-10);const desired=carMode?playerCar.position.clone().add(behind):target.clone().add(new THREE.Vector3(0,5,12));camera.position.lerp(desired,1-Math.pow(.001,dt));camera.lookAt(target.x,target.y+(carMode?1:2),target.z);
// taxis drift
for(let i=0;i<taxis.length;i++){taxis[i].position.x+=Math.sin(time*.0005+i)*dt*1.2;if(taxis[i].position.x>125)taxis[i].position.x=-125;}
el('#wanted').textContent='★'.repeat(wanted);renderer.render(scene,camera)}
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
animate();
