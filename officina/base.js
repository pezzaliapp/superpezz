// ================= base =================
const $=i=>document.getElementById(i),V3=THREE.Vector3,TAU=Math.PI*2;
const lin=h=>new THREE.Color(h).convertSRGBToLinear();
const MINT=0x4ff0c1,AMB=0xffcf5a;
const store={get(k,d){try{return JSON.parse(localStorage.getItem('spo.'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('spo.'+k,JSON.stringify(v))}catch{}}};
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches,touch=matchMedia('(pointer:coarse)').matches;
if(touch)document.body.classList.add('touch');
const R=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
R.outputEncoding=THREE.sRGBEncoding;R.toneMapping=THREE.ACESFilmicToneMapping;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
$('stage').prepend(R.domElement);const cv=R.domElement;
const cam=new THREE.PerspectiveCamera(58,1,.1,2200);
let PR=Math.min(devicePixelRatio||1,touch?1.6:2);
function size(){const w=innerWidth,h=innerHeight;R.setPixelRatio(PR);R.setSize(w,h);cam.aspect=w/h;cam.fov=w<h?68:56;cam.updateProjectionMatrix()}addEventListener('resize',size);size();
let seed=7;const rnd=()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},rr=(a,b)=>a+(b-a)*rnd();
const uT={value:0};
function ctex(w,h,fn,rep){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep,rep)}return t}
const canvasTex=ctex;
const glow=ctex(128,128,g=>{const r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.3,'rgba(255,255,255,.35)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,128,128)});
const spr=(col,s,o=.6)=>{const m=new THREE.Sprite(new THREE.SpriteMaterial({map:glow,color:col,transparent:true,opacity:o,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));m.scale.set(s,s,1);return m};
const F='"Lilita One", system-ui, sans-serif';
function label(txt,sub,col='#e8f5f0',w=4.4){const t=ctex(512,128,g=>{g.textAlign='center';g.fillStyle=col;let fs=52;do{g.font='400 '+fs+'px '+F;fs-=2}while(g.measureText(txt).width>488&&fs>24);g.shadowColor='#04120d';g.shadowBlur=8;g.fillText(txt,256,60);if(sub){g.fillStyle='#9fc9bb';g.font='400 29px '+F;g.fillText(sub,256,103)}});
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthWrite:false,fog:false,toneMapped:false}));s.scale.set(w,w/4,1);return s}
function merge(list){let n=0,ni=0;for(const g of list){n+=g.attributes.position.count;ni+=(g.index?g.index.count:g.attributes.position.count)}
  const P=new Float32Array(n*3),N=new Float32Array(n*3),C=new Float32Array(n*3),I=new Uint32Array(ni);let o=0,q=0;
  for(const g of list){const c=g.attributes.position.count;P.set(g.attributes.position.array,o*3);N.set(g.attributes.normal.array,o*3);if(g.attributes.color)C.set(g.attributes.color.array,o*3);else C.fill(1,o*3,(o+c)*3);
    if(g.index)for(let i=0;i<g.index.count;i++)I[q++]=g.index.getX(i)+o;else for(let i=0;i<c;i++)I[q++]=o+i;o+=c}
  const r=new THREE.BufferGeometry();r.setAttribute('position',new THREE.BufferAttribute(P,3));r.setAttribute('normal',new THREE.BufferAttribute(N,3));r.setAttribute('color',new THREE.BufferAttribute(C,3));r.setIndex(new THREE.BufferAttribute(I,1));return r}
function tint(g,f){const p=g.attributes.position,n=g.attributes.normal,c=new Float32Array(p.count*3),k=new THREE.Color();for(let i=0;i<p.count;i++){f(k,p.getX(i),p.getY(i),p.getZ(i),n.getY(i));c.set([k.r,k.g,k.b],i*3)}g.setAttribute('color',new THREE.BufferAttribute(c,3));return g}
const n3=(x,y,z)=>Math.sin(x*1.7+z*.9+1.3)*Math.sin(y*2.1+x*.7)*.5+Math.sin(z*2.3-y*1.1+2.1)*Math.sin(x*2.9+.5)*.3+Math.sin(x*5.1+y*4.3)*Math.sin(z*4.7+y*3.1)*.2;

// ================= SuperPezz =================
// Il personaggio del video: fotogrammi originali in alta definizione, con il volume ricavato dalla sua sagoma
// (hero_r.webp e schiena_r.webp). Il corpo ha una direzione propria: girandogli intorno si vede di fronte, di lato e di schiena.
// 0-11 corsa, 12-15 salto, 16-27 fermo
// schiena.webp (7 colonne): 0-11 corsa, 12 salto, 13 fermo; si usa quando corre verso il fondo
const RIM={value:new THREE.Color()};
function makePezz(){
  const map=TX.hero,bmap=TX.schiena,g=new THREE.Group(),root=new THREE.Group(),H=2.36,Wd=H*.75;map.repeat.set(1/8,1/map.rows);bmap.repeat.set(1/7,1/2);
  const m=new THREE.MeshBasicMaterial({map,transparent:true,alphaTest:.3,toneMapped:false,fog:false,side:THREE.DoubleSide}),q=new THREE.Mesh(new THREE.PlaneGeometry(Wd,H,96,128).translate(0,H/2-.045,0),m);q.castShadow=true;q.renderOrder=5;root.add(q);g.add(root);
  const RU={rM:{value:TX.heroR},rL:{value:new V3(0,0,1)},rS:{value:1}},PX=149,RK=80/PX;
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,RU);
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform sampler2D rM;').replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed.z+=texture2D(rM,vUv).r*'+RK.toFixed(4)+';');
    s.vertexShader=s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n{vec4 q=projectionMatrix*vec4(mvPosition.xyz*(1.-min(.3,.3*-mvPosition.z)/max(.5,-mvPosition.z)),1.);gl_Position.z=q.z/q.w*gl_Position.w;}');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D rM;uniform vec3 rL;uniform float rS;').replace('#include <color_fragment>',`#include <color_fragment>
      {vec2 e=vec2(${(3/2112).toFixed(6)},${(3/1408).toFixed(6)});if(rS<0.)e=vec2(${(3/1848).toFixed(6)},${(3/704).toFixed(6)});
      vec3 n=normalize(vec3(texture2D(rM,vUv-vec2(e.x,0.)).g-texture2D(rM,vUv+vec2(e.x,0.)).g,texture2D(rM,vUv-vec2(0.,e.y)).g-texture2D(rM,vUv+vec2(0.,e.y)).g,6./80.*1.6));
      diffuseColor.rgb*=clamp(1.+.34*(dot(n,rL)-rL.z*.82),.7,1.22);}`)};
  const P={g,root,q,m,hd:0,want:null,sB:false,ph:0,sq:0,sv:0,face:1,fx:1,lean:0,back:false,bk:0,still:0};
  const set=f=>map.offset.set((f%8)/8,1-(Math.floor(f/8)+1)/map.rows);
  const setB=f=>bmap.offset.set((f%7)/7,1-(Math.floor(f/7)+1)/2);
  P.anim=(st,sp,dt,t)=>{let f,up=0,ln=0;
    // direzione del corpo: quella chiesta dal gioco, altrimenti quella di corsa; da fermo nei mondi si gira a guardarti
    const a=Math.atan2(cam.position.x-P.p.x,cam.position.z-P.p.z),wr=x=>Math.atan2(Math.sin(x),Math.cos(x));P.still=sp>.7?0:P.still+dt;
    let w=P.want;if(st==='win')w=a+.75*P.face;else if(w==null)w=sp>.7&&!(P.kb>0)?Math.atan2(P.v.x,P.v.z):P.still>.9?a+.8*P.face:P.hd;
    P.hd+=wr(w-P.hd)*Math.min(1,dt*(st==='win'?9:13));let th=wr(P.hd-a);
    if(Math.abs(th)>.12&&Math.abs(th)<3.0)P.face=Math.sign(th);P.fx+=(P.face-P.fx)*Math.min(1,dt*20);
    const ab=Math.abs(th);P.back=P.back?ab>1.78:ab>2.02;P.bk=P.back?Math.min(1,P.bk+dt*10):Math.max(0,P.bk-dt*10);const B=P.bk>.5;
    if(st==='run'){P.ph+=dt*(8+sp*2.4);f=Math.floor(P.ph)%12;ln=-.05*Math.min(1,sp/6.6)}
    else if(st==='up'){f=P.air<.05?12:13;ln=-.04}else if(st==='down')f=P.v.y>-3?14:15;
    else if(st==='win'){f=14;up=Math.abs(Math.sin(t*5))*.45}
    else f=16+Math.floor(t*9)%12;
    if(P.fo!=null&&st!=='win')f=P.fo;P.hb=B;P.hf=B?(f<12?f:f<16?12:13):f;if(B){setB(P.hf);ln=0}else set(f);const mp=B?bmap:map;if(m.map!==mp)m.map=mp;RU.rM.value=B?TX.schienaR:TX.heroR;RU.rS.value=B?-1:1;P.lean+=(ln-P.lean)*Math.min(1,dt*10);P.sv+=(-P.sq*240-P.sv*16)*dt;P.sq+=P.sv*dt;const y=Math.max(.7,1+P.sq*.8);
    g.rotation.y=a;const tw=Math.max(.15,Math.abs(P.bk*2-1)),s=B?tw:(Math.abs(P.fx)<.12?.12*P.face:P.fx)*tw;q.scale.set(s/Math.sqrt(y),y,1);q.rotation.z=P.lean*P.face;q.position.y=up;
    // la figura ruota davvero di quanto il corpo si scosta dalla posa disegnata (tre quarti di fronte, oppure di schiena)
    const R0=B?wr(th-Math.PI):th*P.face<0?0:th-P.face*.9,rt=B?Math.max(-.62,Math.min(.62,R0)):P.face*Math.max(-.4,Math.min(.64,R0*P.face));P.rt=(P.rt||0)+(rt-(P.rt||0))*Math.min(1,dt*14);q.rotation.y=P.rt;
    if(W&&W.sd){const L=RU.rL.value.copy(W.sd).normalize(),b=a+P.rt,c=Math.cos(b),s_=Math.sin(b),x=L.x*c-L.z*s_,z=L.x*s_+L.z*c;L.set(x*Math.sign(s||1),L.y,Math.max(.15,z))}};
  return P}

