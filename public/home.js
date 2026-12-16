(function(){
function go(){
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
/* scroll reveal */
if(!reduce&&'IntersectionObserver' in window){
 document.documentElement.classList.add('anim');
 const io=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}},{threshold:.2});
 document.querySelectorAll('.rv').forEach(el=>io.observe(el));
}

/* line-drawn 3D butterflies in the hero */
const cv=document.getElementById('bf'),hero=document.getElementById('top');
if(window.THREE&&cv){try{
 const T=THREE,r=new T.WebGLRenderer({canvas:cv,alpha:true,antialias:true});
 r.setPixelRatio(Math.min(devicePixelRatio,2));
 const sc=new T.Scene(),cam=new T.PerspectiveCamera(35,1,.1,100);cam.position.z=16;
 const V=(x,y)=>new T.Vector3(x,y,0);
 const loop=(pts)=>new T.CatmullRomCurve3(pts.map(p=>V(p[0],p[1])),true,'centripetal');
 const open=(pts)=>new T.CatmullRomCurve3(pts.map(p=>V(p[0],p[1])),false,'centripetal');
 const up=loop([[0,.05],[.35,.6],[.95,1.15],[1.5,1.05],[1.6,.6],[1.25,.18],[.55,-.02]]);
 const lo=loop([[0,-.05],[.6,-.18],[1.05,-.6],[.85,-1.05],[.4,-.95],[.12,-.45]]);
 const vein=open([[.12,.12],[.7,.5],[1.25,.72]]);
 const ant=open([[0,.35],[.12,.8],[.36,1.05]]);
 const tube=(c,closed,rad)=>new T.TubeGeometry(c,closed?140:40,rad,6,closed);
 const G={up:tube(up,1,.021),lo:tube(lo,1,.021),vein:tube(vein,0,.014),ant:tube(ant,0,.016),
  body:new T.CapsuleGeometry?new T.CapsuleGeometry(.05,.9,4,8):new T.CylinderGeometry(.05,.05,1,8)};
 const mat=new T.MeshBasicMaterial({color:0x3bb8ff});
 const make=()=>{const b=new T.Group(),wing=()=>{const w=new T.Group();
   for(const k of ['up','lo','vein'])w.add(new T.Mesh(G[k],mat));return w};
  const R=wing(),L=wing();L.scale.x=-1;
  const a1=new T.Mesh(G.ant,mat),a2=new T.Mesh(G.ant,mat);a2.scale.x=-1;
  const body=new T.Mesh(G.body,mat);body.position.y=-.15;
  b.add(R,L,a1,a2,body);b.userData={R,L};return b};
 const wide=hero.clientWidth>=760;
 const spec=wide?[{x:-7,y:1.4,z:0,s:.8,sp:.32,p:0},{x:6.3,y:-1.2,z:-1,s:.75,sp:.27,p:2},{x:4.6,y:3,z:-4,s:.55,sp:.38,p:4}]
                 :[{x:1.7,y:4.2,z:-1,s:.45,sp:.3,p:1}];
 const flies=spec.map(o=>{const b=make();b.scale.setScalar(o.s);b.userData.o=o;sc.add(b);return b});
 const size=()=>{const W=hero.clientWidth,H=hero.clientHeight;r.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix()};
 const ro=new ResizeObserver(size);ro.observe(hero);size();
 let mx=0,my=0,vis=true,raf=0;const t0=performance.now();
 addEventListener('pointermove',e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5},{passive:true});
 const draw=t=>{const sy=scrollY;
  for(const b of flies){const o=b.userData.o,q=t*o.sp+o.p;
   const x=o.x+Math.sin(q)*1.2,y=o.y+Math.sin(q*1.7)*.5+sy*.007,vx=Math.cos(q)*1.2,vy=Math.cos(q*1.7)*.85;
   b.position.set(x,y,o.z);
   b.rotation.set(-.55,Math.sin(q)*.4,Math.atan2(vx,vy)*-.25);
   const f=Math.sin(t*5.5+o.p)*.9+.25;b.userData.R.rotation.y=-f;b.userData.L.rotation.y=f;}
  cam.position.x+=(mx*.8-cam.position.x)*.04;cam.position.y+=(-my*.6-cam.position.y)*.04;cam.lookAt(0,0,0);
  r.render(sc,cam)};
 const run=()=>{cancelAnimationFrame(raf);const f=()=>{if(!vis)return;draw((performance.now()-t0)/1000);raf=requestAnimationFrame(f)};f()};
 new IntersectionObserver(es=>{vis=es[0].isIntersecting;if(vis&&!reduce)run()}).observe(hero);
 if(reduce)draw(0);
}catch(e){cv.remove()}}else if(cv)cv.remove();
}
if(window.THREE)go();else{var s=document.createElement('script');s.src='/three.min.js';s.onload=go;s.onerror=function(){var c=document.getElementById('bf');if(c)c.remove()};document.head.appendChild(s)}
})();
