/* Live robot arm: two-link inverse kinematics, gripper and parts. three.js r134 */
window.KelvaneRobot=(cv,calm)=>{
const T=THREE,R=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true});R.outputEncoding=T.sRGBEncoding;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=.74;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
const S=new T.Scene(),C=new T.PerspectiveCamera(30,1,.1,80);
/* studio light, built from glowing panels */
const E=new T.Scene();E.background=new T.Color(0x3a2a22);const pan=(c,i,x,y,z,w,h)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),side:2}));m.position.set(x,y,z);m.lookAt(0,1,0);E.add(m)};pan(0xffffff,9,-6,7,5,6,4);pan(0xffffff,5,7,3,5,2,7);pan(0xff7a45,4,0,3,-8,12,4);pan(0xffffff,3,0,9,0,9,3);
const pm=new T.PMREMGenerator(R);S.environment=pm.fromScene(E,.03).texture;
const sun=new T.DirectionalLight(0xfff1e2,2.6);sun.position.set(-5,9,6);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-8,right:8,top:8,bottom:-4});sun.shadow.radius=5;sun.shadow.bias=-.0005;S.add(sun);
const floor=new T.Mesh(new T.PlaneGeometry(80,80),new T.ShadowMaterial({opacity:.34,color:0x5a1500}));floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;S.add(floor);
const std=(c,m,r)=>new T.MeshStandardMaterial({color:c,metalness:m,roughness:r});
const MAT={paint:new T.MeshPhysicalMaterial({color:0xf4f1ec,roughness:.34,clearcoat:.7}),dk:std(0x0d0e10,.2,.5),al:std(0xc9cacc,1,.26),bk:std(0x0b0b0c,0,.5),stl:std(0x8d8f92,1,.32),part:std(0xd2d3d6,1,.2)};
const J={};let held=null,grip=0,key={x:0,y:0},auto=!0,raf,on=true,a={y:.4,s:0,e:0},tgt=new T.Vector3(2.4,2.6,1.6);
/* bench parts */
const parts=[];const mk=(x,z,o)=>{const g=new T.Group(),b=new T.Mesh(new T.CylinderGeometry(.3,.3,.42,48),MAT.part),r=new T.Mesh(new T.CylinderGeometry(.304,.304,.09,48),std(o?0x141312:0xff3300,0,.5)),t=new T.Mesh(new T.CylinderGeometry(.12,.12,.1,32),MAT.bk);t.position.y=.25;g.add(b,r,t);g.position.set(x,.21,z);g.traverse(m=>m.castShadow=m.receiveShadow=true);S.add(g);parts.push(g)};
mk(3.1,1.3);mk(2.1,2.5,1);mk(3.7,.1);mk(.6,3.1);
const L1=Math.hypot(.75,2.1),L2=Math.hypot(2.5,.5),A1=Math.atan2(2.1,-.75),A2=Math.atan2(.5,2.5),TOOL=1.55;
const buf=Uint8Array.from(atob(ROBOT),c=>c.charCodeAt(0)).buffer;let ready=false;
new T.GLTFLoader().parse(buf,'',g=>{if(!on)return;S.add(g.scene);g.scene.updateMatrixWorld(true);g.scene.traverse(o=>{if(o.name.startsWith('J_'))J[o.name.slice(2)]=o;if(o.isMesh){o.castShadow=o.receiveShadow=true;const n=o.material.name;o.material=MAT[n]||MAT.dk;if(/^held/.test(o.name)||/^held/.test(o.parent.name))o.visible=false}});
 J.turret.attach(J.upper);J.upper.attach(J.fore);J.fore.attach(J.wrist);ready=true;draw()});
const size=()=>{const w=cv.clientWidth,h=cv.clientHeight;if(!w)return;R.setPixelRatio(Math.min(devicePixelRatio,2));R.setSize(w,h,false);C.aspect=w/h;const tall=w/h<.9;C.position.set(tall?1:-1.2,tall?6:5.2,tall?25:16.5);C.fov=30;C.lookAt(tall?.6:-1.9,tall?.2:2.05,0);C.updateProjectionMatrix();draw()};
const ray=new T.Raycaster(),pl=new T.Plane(new T.Vector3(0,0,1),-1.5),gp=new T.Plane(new T.Vector3(0,1,0),-.25),v=new T.Vector3(),n2=new T.Vector2();
const at=e=>{const b=cv.getBoundingClientRect();n2.set((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2);ray.setFromCamera(n2,C);auto=false;
 /* low on screen: reach for the floor, higher up: move in the air */
 if(ray.ray.intersectPlane(gp,v)&&v.z>-.6&&Math.hypot(v.x,v.z)<5.2){tgt.set(v.x,.42,v.z)}else if(ray.ray.intersectPlane(pl,v))tgt.set(T.MathUtils.clamp(v.x,-5,5),T.MathUtils.clamp(v.y,.5,4.6),1.5)};
const tip=new T.Vector3();const tipAt=()=>{J.wrist.updateWorldMatrix(true,false);return tip.set(.96,-1.28,0).applyMatrix4(J.wrist.matrixWorld)};
const act=()=>{if(!ready)return;if(held){held.position.y=.21;const r=Math.hypot(held.position.x,held.position.z);if(r<1.5){held.position.x*=1.6/r;held.position.z*=1.6/r}held=null;return}const t=tipAt();let b=1.1;for(const p of parts){const d=Math.hypot(p.position.x-t.x,p.position.z-t.z);if(d<b){b=d;held=p}}};
const move=e=>at(e),down=e=>{at(e);clearTimeout(tm);tm=setTimeout(act,calm?0:430)};let tm;
const kd=e=>{const s=.35,k=e.key;if(k===' '||k==='Enter'){e.preventDefault();auto=false;act()}else if(k.startsWith('Arrow')){e.preventDefault();auto=false;tgt.x=T.MathUtils.clamp(tgt.x+(k==='ArrowRight'?s:k==='ArrowLeft'?-s:0),-4.4,4.4);if(e.altKey)tgt.y=T.MathUtils.clamp(tgt.y+(k==='ArrowUp'?s:k==='ArrowDown'?-s:0),.42,4.4);else{tgt.z=T.MathUtils.clamp(tgt.z+(k==='ArrowDown'?s:k==='ArrowUp'?-s:0),.2,4);tgt.y=.42}}};
cv.addEventListener('pointermove',move);cv.addEventListener('pointerdown',down);cv.addEventListener('keydown',kd);
const near=(x,y,k)=>x+(y-x)*k,deg=x=>Math.round(x*180/Math.PI)+'°',O=i=>document.getElementById('a'+i);
function solve(k){const r=Math.max(1.15,Math.hypot(tgt.x,tgt.z)),yaw=Math.atan2(-tgt.z,tgt.x);let dy=tgt.y+TOOL-1.55,d=Math.min(L1+L2-.04,Math.max(.7,Math.hypot(r,dy)));const b=Math.atan2(dy,r),t1=b+Math.acos(T.MathUtils.clamp((L1*L1+d*d-L2*L2)/(2*L1*d),-1,1)),ex=L1*Math.cos(t1),ey=L1*Math.sin(t1),wx=d*Math.cos(b),wy=d*Math.sin(b),t2=Math.atan2(wy-ey,wx-ex);
 a.y=near(a.y,yaw,k);a.s=near(a.s,t1-A1,k);a.e=near(a.e,t2-A2,k);J.turret.rotation.y=a.y;J.upper.rotation.z=a.s;J.fore.rotation.z=a.e-a.s;J.wrist.rotation.z=-.646-a.e;
 if(O(0)){O(0).textContent=deg(-a.y);O(1).textContent=deg(a.s+A1);O(2).textContent=deg(a.e-a.s);O(3).textContent=held?'closed':'open'}
 if(held){const t=tipAt();held.position.set(t.x,Math.max(.21,t.y),t.z)}}
function draw(k=1){if(ready){S.updateMatrixWorld(true);solve(k)}R.render(S,C)}
let seen=true;const io=new IntersectionObserver(([e])=>seen=e.isIntersecting);io.observe(cv);const t0=performance.now();
const loop=()=>{if(!on)return;raf=requestAnimationFrame(loop);if(!seen||document.hidden||!ready)return;if(auto&&!calm){const t=(performance.now()-t0)/1000;tgt.set(1.9+Math.sin(t*.7)*1.6,2.1+Math.sin(t*1.1)*1.2,1.7+Math.cos(t*.5)*.9)}draw(calm?1:.085)};
const ro=new ResizeObserver(size);ro.observe(cv);size();loop();
return()=>{on=false;cancelAnimationFrame(raf);io.disconnect();ro.disconnect();cv.removeEventListener('pointermove',move);cv.removeEventListener('pointerdown',down);cv.removeEventListener('keydown',kd);clearTimeout(tm);pm.dispose();S.traverse(o=>{o.geometry?.dispose()});R.dispose()}};
