import * as THREE from 'three';
import './style.css';

const root = document.querySelector('#game');
const scene = new THREE.Scene();
scene.background = new THREE.Color('#f7d99f');
scene.fog = new THREE.FogExp2('#f5d59b', 0.0018);
const camera = new THREE.PerspectiveCamera(57, innerWidth / innerHeight, .1, 900);
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.8));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
root.appendChild(renderer.domElement);

const hemi = new THREE.HemisphereLight(0xfff2d5, 0xb7783d, 2.05); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffe2a1, 3.3); sun.position.set(-45, 70, -5); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.camera.left = -48; sun.shadow.camera.right = 48; sun.shadow.camera.top = 45; sun.shadow.camera.bottom = -35; sun.shadow.bias = -.0004; scene.add(sun);
const fill = new THREE.DirectionalLight(0xfff1d1, .9); fill.position.set(50, 25, 75); scene.add(fill);

const mat = (color, roughness = .9, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness, ...extra });
const sandMat = mat('#db9d4e', 1, { vertexColors: true });
const duneMat = mat('#d6994b', 1);
const darkSandMat = mat('#bb7840', 1);
const cream = mat('#f7d6a0', .85);
const boardMat = mat('#b84f2d', .52);
const boardTop = mat('#f6c76d', .62);
const clothMat = mat('#f0e4c8', .95);
const palmLeafMat = mat('#426b4d', .9);
const waterMat = new THREE.MeshStandardMaterial({ color: '#49a69b', roughness: .26, metalness: .12, transparent: true, opacity: .9 });
const groundY = (x, z) => -z * .052 + Math.sin(z * .027 + x * .04) * .52 + Math.sin(x * .085 + z * .037) * .26 + Math.sin(z * .009) * 1.25 + Math.pow(x / 105, 2) * 2.2;

// A long, subtly rippled downhill face.
{
  const nx = 125, nz = 360, x0 = -130, x1 = 130, z0 = -85, z1 = 535;
  const positions = [], colors = [], indices = [];
  const c1 = new THREE.Color('#e9b966'), c2 = new THREE.Color('#d8994f'), c3 = new THREE.Color('#f0c777');
  for (let iz = 0; iz <= nz; iz++) {
    const z = z0 + (z1 - z0) * iz / nz;
    for (let ix = 0; ix <= nx; ix++) {
      const x = x0 + (x1 - x0) * ix / nx;
      let y = groundY(x, z);
      y += Math.sin(x * .021 + z * .016) * .5 + Math.cos(x * .033 - z * .01) * .22;
      positions.push(x, y, z);
      const shade = .5 + .5 * Math.sin(z * .035 + x * .012);
      const col = c1.clone().lerp(c2, Math.max(0, Math.min(.72, .34 + shade * .23)));
      if (Math.sin(z * .013 + x * .026) > .72) col.lerp(c3, .26);
      colors.push(col.r, col.g, col.b);
      if (ix < nx && iz < nz) { const a = iz * (nx + 1) + ix, b = a + nx + 1; indices.push(a, b, a + 1, b, b + 1, a + 1); }
    }
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3)); geo.setIndex(indices); geo.computeVertexNormals();
  const terrain = new THREE.Mesh(geo, sandMat); terrain.receiveShadow = true; scene.add(terrain);
}

// Wind-carved distant dune shoulders frame the ride.
function duneRidge(x, z, sx, sz, height, color) {
  const geo = new THREE.SphereGeometry(1, 28, 18); geo.scale(sx, height, sz);
  const mesh = new THREE.Mesh(geo, mat(color, 1)); mesh.position.set(x, groundY(x, z) + height * .08, z); mesh.receiveShadow = true; scene.add(mesh); return mesh;
}
duneRidge(-72, 62, 45, 86, 18, '#d59a52'); duneRidge(76, 94, 55, 105, 21, '#d49a55');
duneRidge(-113, 180, 50, 100, 22, '#c98a49'); duneRidge(117, 210, 47, 95, 18, '#d8a65e');
duneRidge(-48, 330, 82, 70, 11, '#e2b66d'); duneRidge(57, 350, 76, 75, 13, '#d8a65e');

// Four sharply readable limestone silhouettes on the far horizon.
function pyramid(x, z, size, shade = '#c8995e') {
  const baseY = groundY(x, z) + 1;
  const h = size * 1.03;
  const vertices = [x-size,baseY,z-size*.74, x+size,baseY,z-size*.74, x+size,baseY,z+size*.74, x-size,baseY,z+size*.74, x,baseY+h,z];
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(vertices,3));
  g.setIndex([0,1,4, 1,2,4, 2,3,4, 3,0,4, 0,3,2, 0,2,1]); g.computeVertexNormals();
  const m = new THREE.Mesh(g, [mat(shade,1), mat('#e5bd82',1), mat('#b98751',1), mat('#d5aa72',1), mat('#b98855',1), mat('#dab27d',1)]);
  m.material = [mat('#c59961',1),mat('#e2bc83',1),mat('#bf8e56',1),mat('#d2a76f',1),mat('#b98855',1),mat('#c99962',1)];
  m.position.y = 0; m.castShadow = true; scene.add(m);
  // a small sunlit cap gives the landmark an unmistakable edge
  const cap = new THREE.Mesh(new THREE.ConeGeometry(size*.10, size*.13, 4), mat('#f0d09a',1)); cap.position.set(x, baseY+h-size*.035, z); cap.rotation.y = Math.PI/4; scene.add(cap);
}
pyramid(-58, 251, 27, '#c99b62'); pyramid(42, 278, 38, '#c99b62'); pyramid(97, 256, 22, '#d1a56e'); pyramid(-112, 278, 18, '#d7ad77');

// Small windswept rocks and ochre clumps along the margins.
for (let i=0;i<62;i++) {
  const z = 18 + i*5.1 + Math.sin(i*9)*5;
  const side = i%2 ? 1 : -1, x = side*(12 + (i*17%35));
  const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(.28 + (i%4)*.12, 0), i%3 ? mat('#bd8248',1) : mat('#cf9852',1));
  rock.position.set(x,groundY(x,z)+.12,z); rock.scale.set(1.2,.62,.85); rock.rotation.set(i*.3,i, i*.17); scene.add(rock);
}

// Start already in motion: gates are the obvious breadcrumb trail down the face.
const gateCenters = [0,2.4,-1.8,3.1,-2.6,1.5,-3.2,2.3,-1.2,0.8];
const gates = [];
const gateColors = ['#d66037','#2d8f89'];
function makeGate(z, center, index) {
  const group = new THREE.Group(); scene.add(group); group.position.set(center, groundY(center,z), z);
  const color = mat(gateColors[index%2], .72), wood = mat('#86552f',.88), flagMat = mat(gateColors[index%2],.72,{side:THREE.DoubleSide});
  for (const side of [-1,1]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(.095,.14,2.55,10), wood); post.position.set(side*4,1.28,0); post.castShadow=true; group.add(post);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(.105,.105,.25,10), color); band.position.set(side*4,2.02,0); group.add(band);
    const pennant = new THREE.Mesh(new THREE.BufferGeometry(),flagMat);
    const pts = side < 0 ? [-4,2.48,0,-2.85,2.27,0,-4,2.02,0] : [4,2.48,0,2.85,2.27,0,4,2.02,0];
    pennant.geometry.setAttribute('position',new THREE.Float32BufferAttribute(pts,3)); pennant.geometry.setIndex([0,1,2]); pennant.geometry.computeVertexNormals(); group.add(pennant);
  }
  const ribbon = new THREE.Mesh(new THREE.BoxGeometry(7.95,.12,.12), color); ribbon.position.set(0,2.37,0); ribbon.castShadow=true; group.add(ribbon);
  const number = new THREE.Mesh(new THREE.TorusGeometry(.19,.035,6,18), mat('#fff0d1',.8)); number.position.set(0,1.92,.09); group.add(number);
  gates.push({ group, z, x:center, passed:false });
}
for(let i=0;i<10;i++) makeGate(24+i*23,gateCenters[i],i);

// Oasis finish basin, palms and a bright finish arch.
function palm(x,z,scale=1) {
  const y=groundY(x,z); const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.16*scale,.28*scale,4.8*scale,8),mat('#8b5935',1)); trunk.position.set(x,y+2.4*scale,z); trunk.rotation.z=-.08; trunk.castShadow=true; scene.add(trunk);
  const top=new THREE.Vector3(x-.3*scale,y+4.65*scale,z);
  for(let j=0;j<9;j++){
    const a=j*Math.PI*2/9, len=(2.1+(j%3)*.22)*scale;
    const leaf=new THREE.Mesh(new THREE.ConeGeometry(.23*scale,len,5),palmLeafMat); leaf.position.set(top.x+Math.cos(a)*len*.48,top.y-.32*scale,top.z+Math.sin(a)*len*.48); leaf.rotation.z=-Math.PI/2+Math.cos(a)*.42; leaf.rotation.x=Math.sin(a)*.43; leaf.rotation.y=-a; leaf.castShadow=true; scene.add(leaf);
  }
}
const oasisZ=263, oasisY=groundY(0,oasisZ);
const pool=new THREE.Mesh(new THREE.CircleGeometry(7,48),waterMat); pool.rotation.x=-Math.PI/2; pool.position.set(0,oasisY+.16,oasisZ+7); scene.add(pool);
const poolRim=new THREE.Mesh(new THREE.TorusGeometry(7,.35,8,52),mat('#edc277',.8)); poolRim.rotation.x=Math.PI/2; poolRim.position.set(0,oasisY+.18,oasisZ+7); scene.add(poolRim);
palm(-10,oasisZ-1,1.15); palm(10,oasisZ+2,1.08); palm(-7,oasisZ+12,.88); palm(8,oasisZ+14,.92);
for(let i=0;i<5;i++){
  const c=new THREE.Mesh(new THREE.CylinderGeometry(.09,.12,3,8),mat('#885937',.9)); c.position.set(-5+i*2.5,groundY(-5+i*2.5,oasisZ)+1.5,oasisZ); scene.add(c);
}
const finish = new THREE.Group(); finish.position.set(0,groundY(0,oasisZ),oasisZ); scene.add(finish);
const finishGold=mat('#f3d18c',.7), finishRed=mat('#c45d37',.7);
for(const x of [-5,5]){ const p=new THREE.Mesh(new THREE.CylinderGeometry(.14,.18,3.8,10),finishGold);p.position.set(x,1.9,0);p.castShadow=true;finish.add(p); }
const finTop=new THREE.Mesh(new THREE.BoxGeometry(10.2,.2,.22),finishGold);finTop.position.set(0,3.8,0);finish.add(finTop);
const finCloth=new THREE.Mesh(new THREE.BoxGeometry(4.8,1.1,.1),finishRed);finCloth.position.set(0,3.12,.1);finish.add(finCloth);
const signCanvas=document.createElement('canvas');signCanvas.width=512;signCanvas.height=128;const signCtx=signCanvas.getContext('2d');signCtx.fillStyle='#f8ecd0';signCtx.fillRect(0,0,512,128);signCtx.fillStyle='#835531';signCtx.font='700 58px Arial';signCtx.textAlign='center';signCtx.textBaseline='middle';signCtx.fillText('OASIS',256,64);const signTexture=new THREE.CanvasTexture(signCanvas);signTexture.colorSpace=THREE.SRGBColorSpace;
const oasisLabel = new THREE.Mesh(new THREE.BoxGeometry(2.2,.46,.12),new THREE.MeshStandardMaterial({color:'#ffffff',map:signTexture,roughness:.8}));oasisLabel.position.set(0,3.12,.17);finish.add(oasisLabel);

// Sandboarder, kept low and readable against the sand.
const rider = new THREE.Group(); scene.add(rider);
const boardGeo = new THREE.BufferGeometry();
const boardPts=[-1.2,.08,-.34, 1.2,.08,-.34, 1.35,.08,0, 1.2,.08,.34, -1.2,.08,.34, -1.35,.08,0];
boardGeo.setAttribute('position',new THREE.Float32BufferAttribute(boardPts,3));boardGeo.setIndex([0,1,2,0,2,3,0,3,4,0,4,5]);boardGeo.computeVertexNormals();
const board=new THREE.Mesh(boardGeo,boardMat);board.position.y=.12;board.castShadow=true;rider.add(board);
const stripe=new THREE.Mesh(new THREE.BoxGeometry(1.75,.045,.045),boardTop);stripe.position.set(0,.2,0);rider.add(stripe);
const bodyMat=mat('#bf5935',.85), pantsMat=mat('#604633',.95), skinMat=mat('#a96c43',.95), scarfMat=mat('#f1d7a4',.9);
const sphere=(r,m,pos,scale=[1,1,1])=>{const o=new THREE.Mesh(new THREE.SphereGeometry(r,12,9),m);o.position.set(...pos);o.scale.set(...scale);o.castShadow=true;rider.add(o);return o;};
sphere(.28,pantsMat,[-.2,.62,-.03],[1.25,.7,.75]); sphere(.27,pantsMat,[.22,.62,.03],[1.2,.7,.75]);
sphere(.37,bodyMat,[0,1.13,.02],[.75,1.1,.7]);sphere(.25,skinMat,[0,1.76,.08],[.9,1,.88]);
const hood=new THREE.Mesh(new THREE.SphereGeometry(.265,12,9),scarfMat);hood.position.set(0,1.83,-.035);hood.scale.set(.95,.56,1);hood.castShadow=true;rider.add(hood);
const armL=sphere(.13,bodyMat,[-.47,1.25,.05],[.7,2.1,.7]);armL.rotation.z=-.48; const armR=sphere(.13,bodyMat,[.47,1.25,.05],[.7,2.1,.7]);armR.rotation.z=.48;
const dustMat=new THREE.MeshBasicMaterial({color:'#f1d1a0',transparent:true,opacity:.35,depthWrite:false});
const dust=[];for(let i=0;i<12;i++){const p=new THREE.Mesh(new THREE.SphereGeometry(.18+Math.random()*.2,7,6),dustMat.clone());p.visible=false;scene.add(p);dust.push(p);}

const totalTime=75; let timeLeft=totalTime, elapsed=0, gateCount=0, running=true, finished=false;
let px=0, vx=0, speed=9.5, steer=0, targetSteer=0, lastToast=0;
const toast=document.querySelector('#toast');
const toastMsg=(msg)=>{toast.textContent=msg;toast.classList.add('show');lastToast=performance.now();};
const count=document.querySelector('#gate-count'), timerEl=document.querySelector('#timer'), fillEl=document.querySelector('#timer-fill');
const dots=document.querySelector('#gate-dots'); for(let i=0;i<10;i++)dots.appendChild(document.createElement('i'));
function reset(){timeLeft=totalTime;elapsed=0;gateCount=0;px=0;vx=0;speed=9.5;running=true;finished=false;gates.forEach(g=>{g.passed=false;g.group.visible=true});count.textContent='00';[...dots.children].forEach(d=>d.classList.remove('done'));toast.classList.remove('show');}
document.querySelector('#reset').addEventListener('click',reset);
const keys=new Set();window.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','a','d','A','D'].includes(e.key)){e.preventDefault();keys.add(e.key.toLowerCase());}});window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
let dragging=false,lastPointer=0;renderer.domElement.addEventListener('pointerdown',e=>{dragging=true;lastPointer=e.clientX;renderer.domElement.setPointerCapture(e.pointerId)});renderer.domElement.addEventListener('pointerup',()=>dragging=false);renderer.domElement.addEventListener('pointermove',e=>{if(dragging){targetSteer=THREE.MathUtils.clamp(targetSteer+(e.clientX-lastPointer)/innerWidth*3,-1,1);lastPointer=e.clientX;}});
const bindTouch=(id,val)=>{const el=document.querySelector(id);el.addEventListener('pointerdown',e=>{e.preventDefault();targetSteer=val});el.addEventListener('pointerup',()=>targetSteer=0);el.addEventListener('pointerleave',()=>targetSteer=0)};bindTouch('#left-touch',-1);bindTouch('#right-touch',1);

const clock=new THREE.Clock();
const lookTarget=new THREE.Vector3();
function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04); if(running){elapsed+=dt;timeLeft=Math.max(0,timeLeft-dt);speed=Math.min(16.5,speed+dt*.16);
  const keyLeft=keys.has('a')||keys.has('arrowleft'), keyRight=keys.has('d')||keys.has('arrowright');
  let input=(keyRight?1:0)-(keyLeft?1:0); if(input===0 && !dragging) input=targetSteer;
  steer=THREE.MathUtils.damp(steer,input,5.6,dt); vx=THREE.MathUtils.damp(vx,steer*8.2,2.7,dt); px=THREE.MathUtils.clamp(px+vx*dt,-10.5,10.5);
  const z=speed*elapsed; const py=groundY(px,z);
  rider.position.set(px,py, z); rider.rotation.y=THREE.MathUtils.damp(rider.rotation.y,-steer*.15,6,dt);rider.rotation.z=THREE.MathUtils.damp(rider.rotation.z,-steer*.15,5,dt);rider.rotation.x=Math.sin(elapsed*8)*.025;
  for(const g of gates){if(!g.passed && z>g.z){g.passed=true;g.group.visible=false;if(Math.abs(px-g.x)<4.05){gateCount++;count.textContent=String(gateCount).padStart(2,'0');dots.children[gateCount-1]?.classList.add('done');if(gateCount===10)toastMsg('All gates found — the oasis is yours.');}else toastMsg('Gate missed — carve back through the line.');}}
  const camX=px*.48, camY=py+5.5, camZ=z-10.8; camera.position.x=THREE.MathUtils.damp(camera.position.x,camX,3.4,dt);camera.position.y=THREE.MathUtils.damp(camera.position.y,camY,3.4,dt);camera.position.z=THREE.MathUtils.damp(camera.position.z,camZ,4,dt);
  lookTarget.set(px*.3,py+1.25,z+15);camera.lookAt(lookTarget);
  for(let i=0;i<dust.length;i++){const p=dust[i];const phase=(elapsed*1.7+i/dust.length)%1;p.visible=phase<.72;p.position.set(px+(i%2?-.4:.4)+Math.sin(elapsed*2+i)*.35,py+.18+phase*1.2,z-1.2-phase*3);p.scale.setScalar(.45+phase*.8);p.material.opacity=(1-phase)*.28;}
  if(z>oasisZ-1 && !finished){finished=true;if(gateCount===10){running=false;toastMsg('Oasis reached. Beautiful ride!');}else toastMsg('Oasis ahead — find every gate first.');}
  if(timeLeft<=0){running=false;if(gateCount===10)toastMsg('Time! Reset and ride again.');else toastMsg('Time ran out — reset for another run.');}
  timerEl.innerHTML=`${String(Math.floor(timeLeft/60)).padStart(2,'0')}:${String(Math.floor(timeLeft%60)).padStart(2,'0')}<span class="seconds-unit">.${Math.floor((timeLeft%1)*10)}</span>`;fillEl.style.transform=`scaleX(${timeLeft/totalTime})`;
 }else if(performance.now()-lastToast>3400 && !finished){toast.classList.remove('show');}
 camera.aspect=innerWidth/innerHeight;renderer.render(scene,camera);
}

// Camera starts close enough to the board that the run is already underway.
camera.position.set(0,5.5,-10.8);camera.lookAt(0,1.2,15);rider.position.set(0,groundY(0,0),0);
animate();
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.8));});
