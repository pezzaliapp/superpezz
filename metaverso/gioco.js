// ================= base =================
const $=i=>document.getElementById(i),V3=THREE.Vector3,TAU=Math.PI*2;
const lin=h=>new THREE.Color(h).convertSRGBToLinear();
const MINT=0x4ff0c1,AMB=0xffcf5a;
const store={get(k,d){try{return JSON.parse(localStorage.getItem('spm.'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('spm.'+k,JSON.stringify(v))}catch{}}};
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
const F='Overpass, system-ui, sans-serif';
function label(txt,sub,col='#e8f5f0',w=4.4){const t=ctex(512,128,g=>{g.textAlign='center';g.fillStyle=col;let fs=52;do{g.font='800 '+fs+'px '+F;fs-=2}while(g.measureText(txt).width>488&&fs>24);g.shadowColor='#04120d';g.shadowBlur=8;g.fillText(txt,256,60);if(sub){g.fillStyle='#9fc9bb';g.font='600 29px '+F;g.fillText(sub,256,103)}});
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthWrite:false,fog:false,toneMapped:false}));s.scale.set(w,w/4,1);return s}
function merge(list){let n=0,ni=0;for(const g of list){n+=g.attributes.position.count;ni+=(g.index?g.index.count:g.attributes.position.count)}
  const P=new Float32Array(n*3),N=new Float32Array(n*3),C=new Float32Array(n*3),I=new Uint32Array(ni);let o=0,q=0;
  for(const g of list){const c=g.attributes.position.count;P.set(g.attributes.position.array,o*3);N.set(g.attributes.normal.array,o*3);if(g.attributes.color)C.set(g.attributes.color.array,o*3);else C.fill(1,o*3,(o+c)*3);
    if(g.index)for(let i=0;i<g.index.count;i++)I[q++]=g.index.getX(i)+o;else for(let i=0;i<c;i++)I[q++]=o+i;o+=c}
  const r=new THREE.BufferGeometry();r.setAttribute('position',new THREE.BufferAttribute(P,3));r.setAttribute('normal',new THREE.BufferAttribute(N,3));r.setAttribute('color',new THREE.BufferAttribute(C,3));r.setIndex(new THREE.BufferAttribute(I,1));return r}
function tint(g,f){const p=g.attributes.position,n=g.attributes.normal,c=new Float32Array(p.count*3),k=new THREE.Color();for(let i=0;i<p.count;i++){f(k,p.getX(i),p.getY(i),p.getZ(i),n.getY(i));c.set([k.r,k.g,k.b],i*3)}g.setAttribute('color',new THREE.BufferAttribute(c,3));return g}
const n3=(x,y,z)=>Math.sin(x*1.7+z*.9+1.3)*Math.sin(y*2.1+x*.7)*.5+Math.sin(z*2.3-y*1.1+2.1)*Math.sin(x*2.9+.5)*.3+Math.sin(x*5.1+y*4.3)*Math.sin(z*4.7+y*3.1)*.2;

// ================= audio =================
let ac,mg,mute=store.get('mute',false),step=0,nx=0;
function audio(){try{if(!ac){ac=new(window.AudioContext||webkitAudioContext)();mg=ac.createGain();mg.gain.value=mute?0:.45;mg.connect(ac.destination)}ac.resume()}catch{}}
function tone(f,t,d,type='sine',v=.12,to){const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g);g.connect(mg);o.start(t);o.stop(t+d+.02)}
const SF={jump:t=>tone(260,t,.22,'triangle',.2,620),dbl:t=>tone(420,t,.22,'triangle',.2,900),land:t=>tone(120,t,.1,'sine',.25,60),candy:t=>{tone(990,t,.1);tone(1480,t+.05,.16)},gem:t=>[523,659,784,1047,1319].forEach((f,i)=>tone(f,t+i*.06,.4,'sine',.14)),stomp:t=>tone(380,t,.18,'square',.1,90),hurt:t=>tone(330,t,.3,'sawtooth',.12,110),portal:t=>[262,392,523,784].forEach((f,i)=>tone(f,t+i*.08,.9,'sine',.12,f*1.5)),pad:t=>tone(180,t,.35,'triangle',.25,980),purr:t=>{for(let i=0;i<26;i++)tone(i%13<7?52:46,t+i*.045,.05,'triangle',.16)},win:t=>[523,659,784,1047,784,1047,1319].forEach((f,i)=>tone(f,t+i*.13,.35,'triangle',.16))};
const sfx=n=>{if(ac&&!mute)SF[n](ac.currentTime)};
const MU={hub:[[57,64,69,72],[53,60,65,69],[60,64,67,72],[55,62,67,71],.3],bosco:[[60,64,67,72],[57,60,64,69],[65,69,72,77],[67,71,74,79],.2],citta:[[57,60,64,69],[57,60,65,69],[53,57,60,65],[55,59,62,67],.17],luna:[[52,59,64,71],[48,55,64,67],[50,57,66,69],[47,54,62,66],.42],vulcano:[[50,57,62,65],[48,55,60,64],[46,53,58,62],[45,52,57,61],.19]},hz=m=>440*2**((m-69)/12);
function music(){if(!ac||mute||!W||state==='title'){nx=0;return}const M=MU[W.id];if(nx<ac.currentTime-.4)nx=ac.currentTime+.05;while(nx<ac.currentTime+.2){const b=M[(step>>4)%4],i=step%16;tone(hz(b[[0,2,1,3,2,1,3,2][i%8]]+(i>7?12:0)),nx,M[4]*2.6,'sine',.035);if(i%8===0)tone(hz(b[0]-12),nx,M[4]*7,'triangle',.09);if(W.id==='citta'&&i%4===2)tone(5200,nx,.03,'square',.007);step++;nx+=M[4]}}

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

// ================= pezzi dei mondi =================
function world(id,name){const s=new THREE.Scene();return{id,name,s,pr:[],gems:[],can:[],foes:[],pads:[],tick:[],g:22,start:[0,0,0],yaw:0,exp:1,rim:[.12,.34,.28]}}
const box=(w,x,z,sx,sz,top,h,o={})=>{const p={k:0,x,z,hx:sx/2,hz:sz/2,top,bot:top-h,...o};w.pr.push(p);return p},cyl=(w,x,z,r,top,h,o={})=>{const p={k:1,x,z,r,top,bot:top-h,...o};w.pr.push(p);return p};
function lights(w,sun,si,dir,sky,gnd,hi){const h=new THREE.HemisphereLight(lin(sky),lin(gnd),hi);w.s.add(h);const d=new THREE.DirectionalLight(lin(sun),si);d.castShadow=true;d.shadow.mapSize.set(touch?1024:2048,touch?1024:2048);const c=d.shadow.camera;c.left=c.bottom=-19;c.right=c.top=19;c.near=1;c.far=90;d.shadow.bias=-.0004;d.shadow.normalBias=.04;w.s.add(d,d.target);w.sun=d;w.sd=new V3(...dir).normalize()}
function dome(w,top,mid,bot,sunCol,sunDir){const m=new THREE.Mesh(new THREE.SphereGeometry(900,32,20),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,toneMapped:false,uniforms:{a:{value:lin(top)},b:{value:lin(mid)},c:{value:lin(bot)},s:{value:lin(sunCol)},d:{value:new V3(...sunDir).normalize()}},vertexShader:'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`uniform vec3 a,b,c,s,d;varying vec3 v;void main(){float h=v.y;vec3 k=h>0.?mix(b,a,pow(h,.6)):mix(b,c,min(1.,-h*2.5));float e=max(dot(normalize(v),d),0.);k+=s*(pow(e,900.)*3.+pow(e,40.)*.35+pow(e,6.)*.16);gl_FragColor=vec4(k,1.);
  #include <encodings_fragment>
}`}));m.renderOrder=-10;w.s.add(m);w.dome=m}
const GEMC={bosco:'#ffd84a',citta:'#4ff0c1',luna:'#c08cff',vulcano:'#ff6a3c'};
function gem(w,x,y,z){const c=new THREE.Color(GEMC[w.id]),g=new THREE.Group(),m=new THREE.Mesh(gemG,new THREE.MeshStandardMaterial({color:lin(GEMC[w.id]),emissive:lin(GEMC[w.id]),emissiveIntensity:.55,roughness:.08,metalness:.1,flatShading:true}));m.castShadow=true;g.add(m,spr(c,2.6,.55));const b=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,30,6,1,true),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.16,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));b.position.y=15;g.add(b);g.position.set(x,y+1.1,z);w.s.add(g);w.gems.push({g,m,y:y+1.1,got:false})}
const gemG=new THREE.OctahedronGeometry(.42,0);gemG.scale(1,1.35,1);
let candyG;{const a=tint(new THREE.SphereGeometry(.17,14,10),(k,x)=>k.copy(lin(Math.abs((x*9+9)%2)<1?'#ff3b7a':'#fff0f5'))),w1=tint(new THREE.ConeGeometry(.13,.18,10,1,true).rotateZ(Math.PI/2).translate(.23,0,0),k=>k.copy(lin('#ff3b7a'))),w2=tint(new THREE.ConeGeometry(.13,.18,10,1,true).rotateZ(-Math.PI/2).translate(-.23,0,0),k=>k.copy(lin('#ff3b7a')));candyG=merge([a,w1,w2])}
const candyM=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.18,side:THREE.DoubleSide,emissive:0x330010});
function candies(w,list){const m=new THREE.InstancedMesh(candyG,candyM,list.length);m.frustumCulled=false;w.s.add(m);w.canM=m;w.can=list.map(([x,y,z])=>({x,y:y+.75,z,got:0}))}
const arc=(a,b,n,h)=>Array.from({length:n},(_,i)=>{const t=(i+1)/(n+1);return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t+Math.sin(t*Math.PI)*h,a[2]+(b[2]-a[2])*t]});
// il pesce volante del video, in 3D
function fishMesh(tone){const c=(h)=>k=>k.copy(lin(h)),b=tint(new THREE.SphereGeometry(.42,22,16).scale(.72,.82,1.1),(k,x,y,z)=>k.copy(lin(y+z*.45<.03?'#f3fbff':tone)));const l=tint(new THREE.TorusGeometry(.13,.055,8,16).scale(1,.75,1).translate(0,-.05,.47),c('#ff3a28')),e=[-1,1].flatMap(s=>[tint(new THREE.SphereGeometry(.12,12,10).translate(.2*s,.17,.27),c('#ffffff')),tint(new THREE.SphereGeometry(.06,10,8).translate(.245*s,.18,.355),c('#0a0d14'))]);
  const fin=(p)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.computeVertexNormals();return tint(g,c(tone))};
  const g=new THREE.Group(),M=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.25,side:THREE.DoubleSide}),B=new THREE.Mesh(merge([b,l,...e,fin([0,.3,.1,0,.62,-.25,0,.25,-.3])]),M);B.castShadow=true;g.add(B);
  const t=new THREE.Mesh(fin([0,0,0,0,.34,-.42,0,.03,-.26,0,0,0,0,.03,-.26,0,-.3,-.42]),M);t.position.z=-.4;g.add(t);const f=[-1,1].map(s=>{const q=new THREE.Mesh(fin([0,0,.1,.5*s,.14,-.05,0,0,-.18]),M);q.position.set(.28*s,0,0);g.add(q);return q});return{g,t,f}}
function foe(w,x,y,z,ax,r,sp=1,tone='#2f86d8'){const m=fishMesh(tone);w.s.add(m.g);w.foes.push({...m,o:[x,y+.75,z],ax,r,sp,ph:x+z,dead:0,x,y,z})}
function portalRing(col,r=1.9){const g=new THREE.Group(),c=new THREE.Color(col);const ring=new THREE.Mesh(new THREE.TorusGeometry(r,.08,12,90),new THREE.MeshBasicMaterial({color:c,toneMapped:false}));ring.position.y=r+.3;const halo=new THREE.Mesh(new THREE.TorusGeometry(r,.34,12,90),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.15,blending:THREE.AdditiveBlending,depthWrite:false}));halo.position.y=r+.3;const pad=new THREE.Mesh(new THREE.RingGeometry(1.2,1.45,64),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.6,side:THREE.DoubleSide,depthWrite:false}));pad.rotation.x=-Math.PI/2;pad.position.set(0,.05,1.7);g.add(ring,halo,pad);return{g,ring,halo,pad,r}}
function swirl(c1,c2,r){const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,toneMapped:false,uniforms:{t:uT,a:{value:new THREE.Color(c1)},b:{value:new THREE.Color(c2)},o:{value:1}},vertexShader:'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float t,o;uniform vec3 a,b;varying vec2 v;void main(){float r=length(v),k=atan(v.y,v.x);float s=sin(k*3.+r*9.-t*2.2)*.5+.5,q=sin(k*5.-r*14.+t*3.1)*.5+.5;vec3 c=mix(a,b,s*.7+q*.3)+pow(1.-r,3.)*.55+smoothstep(.78,1.,r)*.35;gl_FragColor=vec4(c,(.62+.3*s)*smoothstep(1.,.95,r)*o);}'});const d=new THREE.Mesh(new THREE.CircleGeometry(r,64),m);d.position.y=r+.35;return d}
function exitPortal(w,x,y,z,ry){const p=portalRing(AMB);p.g.position.set(x,y,z);p.g.rotation.y=ry;const d=swirl('#0c6b55','#7dffe0',1.82);d.visible=false;p.g.add(d);const l=label('Portale chiuso','servono 5 cristalli','#ffcf5a',4);l.position.y=4.7;p.g.add(l);w.s.add(p.g);w.exit={...p,d,l,x,y,z,open:false}}
const DUST=(w,n,col,sz,R0=60,Y=22)=>{const p=new Float32Array(n*3);for(let i=0;i<n;i++)p.set([rr(-R0,R0),rr(-4,Y),rr(-R0*1.6,R0*.6)],i*3);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));const m=new THREE.Points(g,new THREE.PointsMaterial({map:glow,color:col,size:sz,transparent:true,opacity:.75,depthWrite:false,blending:THREE.AdditiveBlending}));w.s.add(m);w.tick.push(t=>{m.position.y=Math.sin(t*.4)*.8;m.position.x=Math.sin(t*.17)*1.5})};

// ---- vegetazione ----
function sway(m,k){m.onBeforeCompile=s=>{s.uniforms.uT=uT;s.vertexShader='uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 #ifdef USE_INSTANCING
 vec3 ip=instanceMatrix[3].xyz;
 #else
 vec3 ip=vec3(0.);
 #endif
 float sw=sin(uT*1.9+ip.x*.6+ip.z*.8+position.y*.7)*${k};transformed.x+=sw*position.y;transformed.z+=sw*.6*position.y;`);s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>',THREE.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0','1.0'))};return m}
let bladeG,treeG,trunkG,bushG,flowerG;const bladeM=sway(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.75,side:THREE.DoubleSide}),'.22'),leafM=sway(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.7,side:THREE.DoubleSide}),'.016'),barkM=new THREE.MeshStandardMaterial({color:lin('#7a4e2c'),roughness:.9});
function leafBall(out,cx,cy,cz,r,n,cols,sz=.2){const P=[],N=[],C=[],I=[],d=new V3(),a=new V3(),b=new V3(),q=new V3();for(let i=0;i<n;i++){const y=1-2*(i+.5)/n,ph=i*2.39996,s=Math.sqrt(1-y*y);d.set(Math.cos(ph)*s,y,Math.sin(ph)*s);const e=r*rr(.86,1.08);q.set(cx+d.x*e,cy+d.y*e,cz+d.z*e);a.set(rr(-1,1),rr(-1,1),rr(-1,1)).cross(d).normalize();b.crossVectors(d,a).addScaledVector(d,rr(-.5,.5)).normalize();const z=sz*rr(.7,1.35),k=lin(cols[Math.floor(rnd()*cols.length)]).multiplyScalar((.42+.62*(d.y*.5+.5))*rr(.8,1.2)),o=P.length/3;
  for(const[u,v]of[[-1,0],[0,.6],[1,0],[0,-.6]]){P.push(q.x+a.x*z*u+b.x*z*v,q.y+a.y*z*u+b.y*z*v,q.z+a.z*z*u+b.z*z*v);N.push(d.x,d.y,d.z);C.push(k.r,k.g,k.b)}I.push(o,o+1,o+2,o,o+2,o+3)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);out.push(g,tint(new THREE.IcosahedronGeometry(r*.87,2).translate(cx,cy,cz),(k,x,y,z,ny)=>k.copy(lin(cols[0])).multiplyScalar(.28+.3*(ny*.5+.5))))}
function plants(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-.04,0,0,.04,0,0,-.03,.2,.03,.03,.2,.03,0,.42,.12],3));g.setAttribute('normal',new THREE.Float32BufferAttribute([0,1,.2,0,1,.2,0,1,.2,0,1,.2,0,1,.2],3));g.setAttribute('color',new THREE.Float32BufferAttribute([.32,.4,.3,.32,.4,.3,.8,.85,.7,.8,.85,.7,1.3,1.3,1],3));g.setIndex([0,1,3,0,3,2,2,3,4]);bladeG=g;
  const G=['#3f8f2e','#5fae3a','#7cc548','#2f7a2c'];let o=[];for(const[a,b,c,r]of[[0,3.4,0,1.25],[-.95,2.9,.25,.85],[.95,3,.1,.9],[.15,4.35,0,.85],[.1,2.95,-.9,.85],[-.2,3,.95,.8]])leafBall(o,a,b,c,r,Math.round(340*r*r),G,.15);treeG=merge(o);o=[];for(const[a,b,c,r]of[[0,.45,0,.62],[.6,.35,.15,.45],[-.55,.32,.1,.42]])leafBall(o,a,b,c,r,Math.round(420*r*r),G,.105);bushG=merge(o);
  trunkG=new THREE.CylinderGeometry(.17,.3,2.9,10,4).translate(0,1.4,0);const p=trunkG.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i);p.setX(i,p.getX(i)+Math.sin(y*1.4)*.1)}trunkG.computeVertexNormals()}
const grassT=()=>ctex(256,256,(g,w,h)=>{g.fillStyle='#4d8f2d';g.fillRect(0,0,w,h);for(let i=0;i<2600;i++){g.fillStyle=['#5fa836','#3f7d27','#74bb42','#467f2a'][i%4];g.globalAlpha=.5;g.fillRect(rnd()*w,rnd()*h,2,3+rnd()*6)}},1);
let gT;
function island(w,x,z,r,top,kind='grass',o={}){cyl(w,x,z,r,top,kind==='grass'?1.2:1.4,o);const H=kind==='grass'?r*1.05+2:r*.9+2,g=new THREE.CylinderGeometry(r,r*.1,H,56,14,true).translate(0,-H/2,0),p=g.attributes.position;for(let i=0;i<p.count;i++){const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i),k=Math.min(1,-Y/1.2),e=1+n3(X*.5+x,Y*.6,Z*.5+z)*.32*k;p.setX(i,X*e);p.setZ(i,Z*e);p.setY(i,Y+n3(X*.8,Y,Z*.8+x)*.5*k)}g.computeVertexNormals();
  tint(g,(k,X,Y,Z)=>{const v=n3(X*1.6+x,Y*1.8,Z*1.6)*.5+.5;if(kind==='grass'){k.copy(lin('#7a4a28')).lerp(lin('#b07a4a'),v);if(Y>-.35-v*.35)k.copy(lin('#4f9130')).multiplyScalar(.8+.4*v)}else if(kind==='lava'){k.copy(lin('#2b2530')).lerp(lin('#6a5a62'),v*.8);const q=Math.max(0,-Y/H-.35)*1.5;k.lerp(lin('#ff5a14'),Math.min(1,q*q*(.5+v)))}else k.copy(lin('#6f7488')).lerp(lin('#b9bfd2'),v*.8);if(kind!=='lava')k.multiplyScalar(1+Y/(H*1.7))});
  const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.92,flatShading:kind!=='grass'}));m.position.set(x,top,z);m.castShadow=m.receiveShadow=true;w.s.add(m);
  const cg=new THREE.CircleGeometry(r*1.004,56);cg.rotateX(-Math.PI/2);const uv=cg.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*r/2,uv.getY(i)*r/2);
  const c=new THREE.Mesh(cg,kind==='lava'?new THREE.MeshStandardMaterial({map:bT.a,emissiveMap:bT.e,emissive:0xffffff,emissiveIntensity:1.1,roughness:.9}):new THREE.MeshStandardMaterial({map:kind==='grass'?gT:mT,roughness:.95}));c.position.set(x,top+.005,z);c.receiveShadow=true;w.s.add(c);if(kind==='grass'){(w.isl??=[]).push([x,z,r,top])}return m}
let mT,bT;
function grass(w,avoid=[]){const D=touch?11:18,M=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),col=new THREE.Color();const L=[];for(const[x,z,r,top]of w.isl){const n=Math.round(r*r*Math.PI*D);for(let i=0;i<n;i++){const a=rnd()*TAU,d=Math.sqrt(rnd())*r*.995;L.push([x+Math.cos(a)*d,top-.02,z+Math.sin(a)*d,d/r])}}
  const m=new THREE.InstancedMesh(bladeG,bladeM,L.length);L.forEach(([x,y,z,k],i)=>{e.set(rr(-.25,.25),rnd()*TAU,rr(-.25,.25));q.setFromEuler(e);const s=rr(.45,.95)*(k>.93?1.35:1);M.compose(new V3(x,y,z),q,new V3(1.15,s,1));m.setMatrixAt(i,M);col.copy(lin(['#5da334','#6fb53c','#4f962e','#84c24a'][i%4]));m.setColorAt(i,col)});m.receiveShadow=true;m.frustumCulled=false;w.s.add(m);
  const F=[];for(const[x,z,r,top]of w.isl)for(let i=0;i<r*2.2;i++){const a=rnd()*TAU,d=Math.sqrt(rnd())*r*.93;F.push([x+Math.cos(a)*d,top,z+Math.sin(a)*d])}
  const fg=tint(new THREE.CircleGeometry(.13,6).rotateX(-1.1).translate(0,.4,0),k=>k.setRGB(1,1,1)),fm=new THREE.InstancedMesh(fg,sway(new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:.6}),'.2'),F.length);F.forEach(([x,y,z],i)=>{M.makeRotationY(rnd()*TAU);M.setPosition(x,y,z);fm.setMatrixAt(i,M);fm.setColorAt(i,lin(['#ffffff','#ffd84a','#ff7ab0','#b98cff'][i%4]))});fm.frustumCulled=false;w.s.add(fm)}
function flora(w,trees,bushes){const M=new THREE.Matrix4(),q=new THREE.Quaternion(),Y=new V3(0,1,0);const put=(geo,mat,L)=>{const m=new THREE.InstancedMesh(geo,mat,L.length);L.forEach(([x,y,z,s],i)=>{q.setFromAxisAngle(Y,(x*7+z*3)%6);M.compose(new V3(x,y,z),q,new V3(s,s,s));m.setMatrixAt(i,M)});m.castShadow=m.receiveShadow=true;m.frustumCulled=false;w.s.add(m)};put(treeG,leafM,trees);put(trunkG,barkM,trees);put(bushG,leafM,bushes);for(const[x,y,z,s]of trees)cyl(w,x,z,.32*s,y+2.6*s,2.6*s,{tree:1})}
const brickT=(a,b,m)=>ctex(256,256,(g)=>{g.fillStyle=m;g.fillRect(0,0,256,256);for(let r=0;r<8;r++)for(let k=-1;k<4;k++){const x=k*64+(r%2?32:0);g.fillStyle=rnd()<.5?a:b;g.globalAlpha=rr(.8,1);g.beginPath();g.roundRect(x+2,r*32+2,60,28,5);g.fill();g.globalAlpha=.25;g.fillStyle='#fff';g.fillRect(x+6,r*32+4,50,3)}g.globalAlpha=1},1);
function bx(w,m,x,y,z,sx,sy,sz,uv=.5){const g=new THREE.BoxGeometry(sx,sy,sz),u=g.attributes.uv,n=g.attributes.normal;for(let i=0;i<u.count;i++){const X=Math.abs(n.getX(i)),Yy=Math.abs(n.getY(i));u.setXY(i,u.getX(i)*(X>.5?sz:sx)*uv,u.getY(i)*(Yy>.5?sz:sy)*uv)}const k=new THREE.Mesh(g,m);k.position.set(x,y+sy/2,z);k.castShadow=k.receiveShadow=true;w.s.add(k);return k}
function movr(w,mesh,p,a,b,sp){w.tick.push((t,dt)=>{const k=.5-.5*Math.cos(t*sp),x=a[0]+(b[0]-a[0])*k,y=a[1]+(b[1]-a[1])*k,z=a[2]+(b[2]-a[2])*k;p.dx=x-p.x;p.dy=y-p.top;p.dz=z-p.z;p.x=x;p.z=z;p.bot+=p.dy;p.top=y;mesh.position.set(x,y,z)})}
function hexPlat(w,x,z,top,s=1.5,col=MINT){const g=new THREE.Group(),b=new THREE.Mesh(new THREE.CylinderGeometry(s,s*.82,.32,6).translate(0,-.17,0),new THREE.MeshStandardMaterial({color:0x0b1a16,emissive:col,emissiveIntensity:.16,roughness:.3,metalness:.5}));b.castShadow=b.receiveShadow=true;const l=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.CylinderGeometry(s,s,.02,6)),new THREE.LineBasicMaterial({color:col,toneMapped:false}));const u=spr(col,s*3.4,.3);u.position.y=-.5;g.add(b,l,u);g.position.set(x,top,z);w.s.add(g);return{g,p:cyl(w,x,z,s*.95,top,.35)}}
function pad(w,x,y,z,v){const g=new THREE.Mesh(new THREE.CylinderGeometry(.85,1,.22,28),new THREE.MeshStandardMaterial({color:0x2a0f1c,emissive:0xff3b7a,emissiveIntensity:.7,roughness:.3}));g.position.set(x,y+.11,z);w.s.add(g);const s=spr(0xff5a8a,3.2,.5);s.position.set(x,y+.5,z);w.s.add(s);w.pads.push({x,y,z,v,g})}

// ================= la piazza =================
let hub,city,tickCity;
function mkHub(){const w=world('hub','La piazza');const S=w.s;S.background=new THREE.Color(0x120c1b);S.fog=new THREE.Fog(0x120c1b,30,80);w.exp=1.05;w.flat=true;w.start=[0,0,9];w.yaw=0;
  lights(w,'#e6fff6',1.5,[-.5,1,.65],'#dcfff5','#3a4a48',.8);w.pr.push({k:1,x:0,z:0,r:40,top:0,bot:-1});
  const hex=ctex(256,222,(g,W,H)=>{g.strokeStyle='rgba(79,240,193,.5)';g.lineWidth=3;const r=64,hh=Math.sqrt(3)*r/2;const hx=(x,y)=>{g.beginPath();for(let i=0;i<6;i++){const a=Math.PI/3*i;g.lineTo(x+r*Math.cos(a),y+r*Math.sin(a))}g.closePath();g.stroke()};for(let c=-1;c<3;c++)for(let q=-1;q<3;q++)hx(c*1.5*r+32,q*2*hh+(c%2?hh:0)+hh/2)});hex.wrapS=hex.wrapT=THREE.RepeatWrapping;hex.repeat.set(30,30);
  const fade=ctex(256,256,g=>{const r=g.createRadialGradient(128,128,0,128,128,128);r.addColorStop(0,'#fff');r.addColorStop(.55,'#bbb');r.addColorStop(1,'#000');g.fillStyle=r;g.fillRect(0,0,256,256)});fade.encoding=THREE.LinearEncoding;
  const glass=new THREE.Mesh(new THREE.CircleGeometry(80,64),new THREE.MeshBasicMaterial({color:0x06120f,transparent:true,opacity:.42,alphaMap:fade,depthWrite:false}));glass.rotation.x=-Math.PI/2;glass.position.y=-.03;glass.renderOrder=1;const fl=new THREE.Mesh(new THREE.CircleGeometry(80,64),new THREE.MeshBasicMaterial({map:hex,transparent:true,depthWrite:false}));fl.rotation.x=-Math.PI/2;fl.renderOrder=2;const sh=new THREE.Mesh(new THREE.CircleGeometry(40,48),new THREE.ShadowMaterial({opacity:.5}));sh.rotation.x=-Math.PI/2;sh.position.y=.012;sh.receiveShadow=true;sh.renderOrder=3;S.add(glass,fl,sh);
  mkCity(S);w.tick.push(tickCity);
  const word=ctex(1024,256,g=>{g.textAlign='center';g.fillStyle='#4ff0c1';g.shadowColor='#4ff0c1';g.shadowBlur=24;g.font='800 146px '+F;g.fillText('SUPERPEZZ',512,165);g.shadowBlur=0;g.fillStyle='#9fc9bb';g.font='600 42px '+F;g.fillText('MetaVerso · scopri nuovi mondi',512,230)});const wm=new THREE.Mesh(new THREE.PlaneGeometry(12,3),new THREE.MeshBasicMaterial({map:word,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false}));wm.rotation.x=-Math.PI/2;wm.position.set(0,.03,4.6);wm.renderOrder=4;S.add(wm);
  const rad=[0,1,2].map(()=>{const m=new THREE.Mesh(new THREE.RingGeometry(.985,1,96),new THREE.MeshBasicMaterial({color:MINT,transparent:true,opacity:.5,side:THREE.DoubleSide,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.y=.03;S.add(m);return m});w.tick.push(t=>rad.forEach((m,i)=>{const k=((t*.12+i/3)%1);m.scale.setScalar(2+k*20);m.material.opacity=.45*(1-k)}));
  w.doors=[];const D=[{id:'bosco',n:'Bosco del Castello',d:'Isole d\'erba sospese, alberi e un castello da raggiungere.',c:['#1f7a35','#ffe27a']},{id:'citta',n:'Città di Luce',d:'Salta fra i tetti dei grattacieli, sopra il traffico della notte.',c:['#20105a','#ff5ac8']},{id:'luna',n:'Luna',d:'Gravità leggera: i salti sono lunghissimi e la Terra ti guarda.',c:['#1a2452','#cfe0ff']},{id:'vulcano',n:'Isola del Vulcano',d:'Lastre che crollano, palle di fuoco e un mare di lava.',c:['#5a0f08','#ffb03a']},{n:'PezzaliHub 3D',d:'La piazza originale con tutte le app.',url:'https://www.alessandropezzali.it/hub3d/',c:['#063a2e','#4ff0c1']},{id:'hockey',sp:1,n:'Hockey su ghiaccio',d:'Una pista in montagna sotto l\'aurora, contro i pesci. In porta c\'è Mimi.',c:['#1c4f9e','#e8f6ff']},{id:'basket',sp:1,n:'Basket sui tetti',d:'Un minuto per fare più canestri possibile, sopra la città.',c:['#7a1f0a','#ffb04a']},{id:'tennis',sp:1,n:'Tennis sulle nuvole',d:'Terra rossa su un\'isola nel cielo. Mimi fa l\'arbitro.',c:['#1f7a5c','#e4ff5a']}];
  [4,0,1,2,3,5,6,7].forEach((i,k)=>{const d=D[i],a=-1.72+k*.4914,r=18.5,x=Math.sin(a)*r,z=-Math.cos(a)*r+2,big=i===4?1.7:2.4;const p=portalRing(d.sp?AMB:MINT,big);p.g.position.set(x,0,z);p.g.lookAt(0,0,4);p.g.add(swirl(d.c[0],d.c[1],big-.08));const l=label(d.n,d.url?'Portale esterno':d.sp?'Sport':'',d.sp?'#ffcf5a':'#ffffff',i===4?4:5.2);l.position.y=big*2+1.35;p.g.add(l);S.add(p.g);w.doors.push({...d,...p,x,z,l})});
  // piedistallo con i quattro sigilli
  const ped=new THREE.Mesh(new THREE.CylinderGeometry(1.5,1.7,.35,6),new THREE.MeshStandardMaterial({color:0x0b1a16,emissive:MINT,emissiveIntensity:.12,roughness:.3,metalness:.6}));ped.position.y=.17;ped.castShadow=ped.receiveShadow=true;S.add(ped);cyl(w,0,0,1.5,.35,.35);w.seals=['bosco','citta','luna','vulcano'].map((id,i)=>{const a=i/4*TAU+Math.PI/2,m=new THREE.Mesh(gemG,new THREE.MeshStandardMaterial({color:lin(GEMC[id]),emissive:lin(GEMC[id]),roughness:.1,flatShading:true,transparent:true}));const s=spr(GEMC[id],2.4,.5);m.add(s);S.add(m);w.tick.push(t=>{const on=!!done[id];m.position.set(Math.cos(a+t*.5)*.85,1.5+Math.sin(t*1.6+i)*.12,-Math.sin(a+t*.5)*.85);m.rotation.y=t;m.material.opacity=on?1:.22;m.material.emissiveIntensity=on?.7:.05;s.visible=on});return m});
  // Mimi, la guida
  mimi(w,-3.4,3.2);
  DUST(w,260,MINT,.22,34,13);return w}
function mkCity(S){
// Città notturna di PezzaliHub 3D (stile CITY FLIGHT di ATMOSPHERA), riusata dal progetto hub3d
const CP=40,CROAD=9,CN=13,CLZ=2*CN*CP,CY=-250,cT={value:0};
city=new THREE.Group();city.position.y=CY;city.visible=false;S.add(city);
const crng=(()=>{let a=20261201;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}})();
// suolo: strade con lampioni, lotti scuri
const ctile=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#0b0a10';g.fillRect(0,0,w,h);const r=Math.round(512*CROAD/CP/2);
  g.fillStyle='#231d26';g.fillRect(0,0,w,r);g.fillRect(0,h-r,w,r);g.fillRect(0,0,r,h);g.fillRect(w-r,0,r,h);
  g.fillStyle='rgba(255,196,120,.9)';for(let k=6;k<512;k+=22){[[k,r-6],[k,h-r+6],[r-6,k],[w-r+6,k]].forEach(([x,y])=>{g.beginPath();g.arc(x,y,2.6,0,7);g.fill()})}
  g.fillStyle='rgba(255,180,90,.10)';g.fillRect(0,0,w,r*.5);g.fillRect(0,0,r*.5,h)});
ctile.wrapS=ctile.wrapT=THREE.RepeatWrapping;ctile.repeat.set(2*CN,4*CN);
const cground=new THREE.Mesh(new THREE.PlaneGeometry(2*CN*CP,4*CN*CP),new THREE.MeshBasicMaterial({map:ctile,fog:false}));
cground.rotation.x=-Math.PI/2;cground.position.z=-CN*CP;city.add(cground);
// edifici (un solo InstancedMesh, ripetuto due volte per lo scorrimento senza fine)
const cglow=canvasTex(128,128,(g)=>{const gr=g.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.35,'rgba(255,255,255,.35)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,128,128)});
const bl=[];
for(let i=-CN;i<CN;i++)for(let j=-CN;j<CN;j++){
  const x0=i*CP+CROAD/2,z0=j*CP+CROAD/2,L=CP-CROAD,cx=(i+.5)*CP,cz=(j+.5)*CP,rr=Math.hypot(cx,cz);
  const core=Math.exp(-((rr/330)**2)),u=crng(),lots=u<.3?[[0,0,1,1]]:u<.65?(crng()<.5?[[0,0,.5,1],[.5,0,.5,1]]:[[0,0,1,.5],[0,.5,1,.5]]):[[0,0,.5,.5],[.5,0,.5,.5],[0,.5,.5,.5],[.5,.5,.5,.5]];
  for(const[a,b,w,d]of lots){const bw=L*w-2.2,bd=L*d-2.2;if(bw<4||bd<4)continue;
    let h=8+crng()*16+core*crng()**1.6*82;if(crng()<.02+core*.05)h=Math.min(105,h+40+crng()*35);
    bl.push({x:x0+L*(a+w/2),z:z0+L*(b+d/2),w:bw,d:bd,h,seed:crng(),lit:.18+crng()*.5,sty:crng()})}}
const bgeo=new THREE.BoxGeometry(1,1,1);bgeo.translate(0,.5,0);
const bMat=new THREE.ShaderMaterial({fog:false,extensions:{derivatives:true},uniforms:{t:cT},
 vertexShader:`attribute vec4 aB;varying vec3 vL;varying vec3 vN;varying vec4 vB;varying float vD;
 void main(){vec4 lp=instanceMatrix*vec4(position,1.);vL=lp.xyz;vN=normalize(mat3(instanceMatrix)*normal);vB=aB;
  vec4 wp=modelMatrix*lp;vD=distance(wp.xyz,cameraPosition);gl_Position=projectionMatrix*viewMatrix*wp;}`,
 fragmentShader:`varying vec3 vL;varying vec3 vN;varying vec4 vB;varying float vD;
 float hh(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 vec3 room(float h){if(h<.42)return vec3(1.,.7,.4);if(h<.64)return vec3(1.,.86,.66);if(h<.8)return vec3(.75,.86,1.);if(h<.88)return vec3(.5,.66,1.);if(h<.93)return vec3(.45,.95,.85);if(h<.97)return vec3(1.,.42,.62);return vec3(.65,1.,.5);}
 void main(){vec3 n=normalize(vN);vec3 c;
  if(n.y>.5){c=vec3(.03,.027,.04)+vec3(.012)*hh(floor(vL.xz*.25));}
  else{bool sx=abs(n.x)>abs(n.z);vec2 fc=sx?vec2(vL.z,vL.y):vec2(vL.x,vL.y);float face=sx?(n.x>0.?1.:2.):(n.z>0.?3.:4.);
   vec2 cell=vB.z<.5?vec2(1.5,1.25):vec2(2.2,1.45);vec2 g=fc/cell;vec2 id=floor(g),f=fract(g);
   float m=step(.16,f.x)*step(f.x,.84)*step(.2,f.y)*step(f.y,.78);
   float r=hh(id+vec2(vB.x*97.+face*13.,face*7.));float lit=step(r,vB.y);vec3 rc=room(hh(id*1.7+vB.x*31.));
   vec3 near=vec3(.02,.018,.03)+m*(lit*rc*2.3+(1.-lit)*vec3(.02,.024,.035));
   vec3 far=vec3(.02,.018,.03)+vec3(1.,.74,.48)*vB.y*.34;
   float blend=smoothstep(.35,.8,length(fwidth(g)));c=mix(near,far,blend);
   c*=.75+.25*smoothstep(0.,40.,vL.y);}
  vec3 haze=vec3(.13,.085,.19);c=mix(c,haze,smoothstep(420.,1100.,vD)*.9);
  gl_FragColor=vec4(c,1.);
 }`});
const aB=new Float32Array(bl.length*4);bl.forEach((b,k)=>aB.set([b.seed,b.lit,b.sty,0],k*4));
bgeo.setAttribute('aB',new THREE.InstancedBufferAttribute(aB,4));
const mtx=new THREE.Matrix4();
function cityCopy(dz){const g=new THREE.Group();g.position.z=dz;
  const im=new THREE.InstancedMesh(bgeo,bMat,bl.length);bl.forEach((b,k)=>{mtx.makeScale(b.w,b.h,b.d);mtx.setPosition(b.x,0,b.z);im.setMatrixAt(k,mtx)});
  im.frustumCulled=false;g.add(im);
  // guglie luminose sulle torri più alte
  bl.slice().sort((a,b)=>b.h-a.h).slice(0,6).forEach(b=>{const sp=new THREE.Mesh(new THREE.BoxGeometry(1,30,1),new THREE.MeshBasicMaterial({color:0xffffff,fog:false}));sp.position.set(b.x,b.h+15,b.z);g.add(sp);
    for(let k=0;k<3;k++){const gl=new THREE.Sprite(new THREE.SpriteMaterial({map:cglow,color:0xdfe8ff,transparent:true,opacity:.32,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));gl.scale.set(22-k*5,22-k*5,1);gl.position.set(b.x,b.h+8+k*10,b.z);g.add(gl)}});
  g.add(cars.clone());return g}
// traffico: luci di auto lungo i viali (bianche in un senso, rosse nell'altro)
const NC=1400,cpos=new Float32Array(NC*3),cdat=new Float32Array(NC*2);
for(let k=0;k<NC;k++){const vx=crng()<.62;const lane=crng()<.5?1:-1;const road=(Math.floor(crng()*2*CN)-CN)*CP;
  const along=(crng()*2-1)*CN*CP;cpos.set(vx?[road+lane*2.2,.6,along]:[along,.6,road+lane*2.2],k*3);cdat.set([vx?1:0,lane*(6+crng()*6)],k*2)}
const cgeo=new THREE.BufferGeometry();cgeo.setAttribute('position',new THREE.BufferAttribute(cpos,3));cgeo.setAttribute('aC',new THREE.BufferAttribute(cdat,2));
const cars=new THREE.Points(cgeo,new THREE.ShaderMaterial({fog:false,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{t:cT,L:{value:CLZ}},
 vertexShader:`attribute vec2 aC;uniform float t,L;varying vec3 vc;
 void main(){vec3 p=position;float s=aC.y*t;if(aC.x>.5)p.z=mod(p.z+s+L*.5,L)-L*.5;else p.x=mod(p.x+s+L*.5,L)-L*.5;
  vc=aC.y>0.?vec3(1.,.93,.8):vec3(1.,.25,.15);vec4 mv=modelViewMatrix*vec4(p,1.);gl_PointSize=clamp(1400./-mv.z,2.,7.);gl_Position=projectionMatrix*mv;}`,
 fragmentShader:`varying vec3 vc;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vc,smoothstep(.5,.1,d));}`}));
cars.frustumCulled=false;
const cityA=cityCopy(0),cityB=cityCopy(-CLZ);city.add(cityA,cityB);

city.visible=true;tickCity=s=>{cT.value=s;const off=reduce?0:(s*7)%CLZ;cityA.position.z=off;cityB.position.z=off-CLZ;cground.position.z=-CN*CP+(off%CP)}}

// ================= mondo 1: bosco =================
function mkBosco(){const w=world('bosco','Bosco del Castello'),S=w.s;gT??=grassT();w.exp=.92;w.tint='#ffffff';S.fog=new THREE.Fog(lin('#a9d8f5'),45,190);dome(w,'#1766c8','#8fd0f7','#d9f1ff','#fff0c0',[-.45,.62,-.65]);lights(w,'#ffeecb',2.25,[-.5,.95,.35],'#bfe0ff','#5f7a3a',.85);w.start=[0,0,5];
  for(const a of[[0,0,9,0],[4,-17.5,5,1],[-6,-28,5.5,2.2],[8.5,-37,6.5,1.4],[0,-51,8,2.8],[20,-49,4.6,4.6],[0,-74,11.5,3.4]])island(w,...a);
  grass(w);const t=(i,a,d,s=1)=>{const q=w.isl[i];return[q[0]+Math.cos(a)*d,q[3],q[1]+Math.sin(a)*d,s]};
  flora(w,[t(0,2.6,7,1),t(0,.4,7,1.1),t(0,3.6,7.2,.9),t(0,1.9,7.4,.95),t(1,.2,3.8,.8),t(2,3.4,4.3,1),t(2,1.4,4.4,.75),t(3,.3,5.2,1.05),t(3,1.5,5.2,.85),t(4,3.3,6.3,1.1),t(4,2.5,6.3,.9),t(4,.9,6.4,.8),t(5,.6,3.4,.75),t(6,2.6,9.6,1.15),t(6,3.6,9.8,1),t(6,.5,9.8,1.15),t(6,-.5,9.6,1)],[t(0,3.1,7.6,1.1),t(0,.9,7.7,1),t(0,4.4,7.8,.8),t(1,2.8,4,.9),t(2,2.4,4.7,1),t(3,.9,5.6,1),t(3,3.6,5.6,.8),t(4,.3,7,1),t(4,3.9,7,1.1),t(5,2.2,3.8,.8),t(6,3.1,10.4,1.3),t(6,0,10.4,1.3),t(6,1.2,10.4,1)]);
  // blocchi di mattoni
  const B=new THREE.MeshStandardMaterial({map:brickT('#c25a32','#a94824','#4a2214'),roughness:.8});const blk=(x,y,z,s=1.5)=>{bx(w,B,x,y,z,s,s,s,.7);box(w,x,z,s,s,y+s,s)};blk(10,1.4,-37.5);blk(11.5,1.4,-37.5);blk(11.5,2.9,-37.5);blk(-3,3.4,-68);blk(-4.5,3.4,-68);blk(-4.5,4.9,-68);
  // zattera di legno
  const wd=new THREE.MeshStandardMaterial({map:ctex(128,128,g=>{for(let i=0;i<4;i++){g.fillStyle=['#b27b43','#a16c38','#c18a50','#95632f'][i];g.fillRect(0,i*32,128,32);g.fillStyle='#5a3718';g.fillRect(0,i*32,128,3)}}),roughness:.85}),raft=new THREE.Mesh(new THREE.BoxGeometry(3,.35,3).translate(0,-.18,0),wd);raft.castShadow=raft.receiveShadow=true;S.add(raft);movr(w,raft,box(w,9,-51,3,3,3,.35),[9.8,2.9,-51],[13.7,4.4,-49.5],.8);
  // castello
  const st=new THREE.MeshStandardMaterial({map:brickT('#8b90a3','#767b90','#3a3d4c'),roughness:.88}),cz=-80,y0=3.4;const wall=(x,z,sx,sy,sz,cr)=>{bx(w,st,x,y0,z,sx,sy,sz,.36);box(w,x,z,sx,sz,y0+sy,sy);if(cr)for(let i=0;i<cr;i++){const u=-sx/2+sx*(i+.5)/cr;for(const s of[-1,1])if(i%2===0)bx(w,st,x+u,y0+sy,z+s*(sz/2-.2),sx/cr*.98,.6,.4,.36)}};
  wall(0,cz,7,7.5,3.4,7);wall(-5,cz+.4,3,5.2,3,5);wall(5,cz+.4,3,5.2,3,5);for(const s of[-1,1]){const c=new THREE.Mesh(new THREE.ConeGeometry(1.9,2.6,24),new THREE.MeshStandardMaterial({color:lin('#d0402a'),roughness:.55}));c.position.set(5*s,y0+7.1,cz+.4);c.castShadow=true;S.add(c)}
  for(const[x,y]of[[-1.9,5],[1.9,5],[0,5.6],[-5,3.4],[5,3.4]]){const m=new THREE.Mesh(new THREE.PlaneGeometry(.6,1.1),new THREE.MeshBasicMaterial({color:0xffc860}));m.position.set(x,y0+y,cz+(Math.abs(x)>3?1.92:1.72));S.add(m);const s=spr(0xffb040,2.4,.4);s.position.copy(m.position).z+=.2;S.add(s)}
  const pole=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,4),new THREE.MeshStandardMaterial({color:0xdddddd,metalness:.8,roughness:.25}));pole.position.set(0,y0+9.5,cz);S.add(pole);const fg=new THREE.PlaneGeometry(2.2,1.3,14,4).translate(1.1,0,0),fm=new THREE.Mesh(fg,new THREE.MeshStandardMaterial({map:ctex(256,150,g=>{g.fillStyle='#e8431f';g.fillRect(0,0,256,150);g.fillStyle='#fff';g.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,r=i%2?22:52;g.lineTo(120+Math.cos(a)*r,75+Math.sin(a)*r)}g.fill()}),side:THREE.DoubleSide,roughness:.7}));fm.position.set(.05,y0+10.7,cz);S.add(fm);w.tick.push(t=>{const p=fg.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i);p.setZ(i,Math.sin(x*3-t*6)*.14*x)}p.needsUpdate=true});
  exitPortal(w,0,y0,-77.2,0);
  gem(w,-5.6,0,-3.4);gem(w,-6,2.2,-28);gem(w,11.5,4.4,-37.5);gem(w,20,4.6,-49);gem(w,-4.5,6.4,-68);
  candies(w,[...arc([0,0,1],[4,1,-15],5,1),...arc([2,1,-20],[-4,2.2,-26],5,1.5),...arc([-3,2.2,-30],[6,1.4,-35],5,1.4),...arc([6,1.4,-40],[1,2.8,-48],5,1.3),...arc([0,2.8,-54],[0,3.4,-66],6,1.4),[4,3.4,-70],[5.5,3.4,-71.5],[7,3.4,-73]]);
  foe(w,1,0,-4,'x',4,1);foe(w,-6,2.2,-26.5,'x',3,1.2);foe(w,7,1.4,-34.5,'x',4,1.1);foe(w,0,2.8,-51,'x',5,1.3);foe(w,0,3.4,-71.5,'x',6,1.2);
  // nuvole e montagne lontane
  for(let i=0;i<20;i++){const m=new THREE.Sprite(new THREE.SpriteMaterial({map:TX['cloud'+i%3],transparent:true,depthWrite:false,fog:false,opacity:.95,toneMapped:false})),a=i/20*TAU,r=rr(170,330),s=rr(50,100);m.scale.set(s,s*.52,1);m.position.set(Math.cos(a)*r,rr(-46,95),Math.sin(a)*r-35);m.renderOrder=-5;S.add(m);w.tick.push(t=>{m.position.x=Math.cos(a+t*.0022)*r;m.position.z=Math.sin(a+t*.0022)*r-35})}
  const mt=TX.far.clone();mt.needsUpdate=true;mt.wrapS=THREE.RepeatWrapping;mt.repeat.x=4;const mm=new THREE.Mesh(new THREE.CylinderGeometry(460,460,330,64,1,true),new THREE.MeshBasicMaterial({map:mt,side:THREE.BackSide,transparent:true,depthWrite:false,fog:false,toneMapped:false,color:0xdcecff}));mm.position.set(0,14,-35);mm.renderOrder=-8;S.add(mm);
  // mare di nuvole
  const sea=new THREE.Mesh(new THREE.CircleGeometry(700,48),new THREE.ShaderMaterial({transparent:true,depthWrite:false,fog:false,toneMapped:false,uniforms:{t:uT},vertexShader:'varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`uniform float t;varying vec2 p;float h(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5);}float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}void main(){vec2 q=p*.022+t*.02;float f=n(q)*.5+n(q*2.1)*.27+n(q*4.3)*.15+n(q*8.7)*.08;float a=smoothstep(.3,.62,f);vec3 c=mix(vec3(.62,.8,.95),vec3(1.),smoothstep(.4,.75,f));gl_FragColor=vec4(c,mix(a,1.,smoothstep(150.,420.,length(p)))*.96*(1.-smoothstep(560.,700.,length(p))));}`}));sea.rotation.x=-Math.PI/2;sea.position.set(0,-34,-35);sea.renderOrder=-4;S.add(sea);
  DUST(w,120,0xfff2b0,.2,30,12);return w}

// ================= mondo 2: città =================
function mkCitta(){const w=world('citta','Città di Luce'),S=w.s;w.exp=1.08;w.tint='#ece2ff';S.background=new THREE.Color(0x160d24);S.fog=new THREE.Fog(0x1c102c,40,170);lights(w,'#dbe4ff',1.4,[.5,1,.4],'#cfc4ff','#6a3a66',.72);w.start=[0,0,4];w.useCity=true;w.tick.push(t=>tickCity(t));
  const win=(sd,tone)=>ctex(256,512,(g)=>{g.fillStyle='#0d0b16';g.fillRect(0,0,256,512);for(let y=0;y<32;y++)for(let x=0;x<12;x++){const l=rnd();g.fillStyle=l<.42?(l<.3?tone:'#8fc6ff'):'#161424';g.globalAlpha=l<.42?rr(.5,1):1;g.fillRect(x*21.3+4,y*16+4,14,9)}g.globalAlpha=1});
  const WT=['#ffc98a','#ffe3b8','#7dffe0'].map(win.bind(0,0)).length?[win(0,'#ffc98a'),win(1,'#ffe0b0'),win(2,'#86f5dc')]:0;
  const roofT=ctex(256,256,g=>{g.fillStyle='#1b1a29';g.fillRect(0,0,256,256);g.strokeStyle='#2e2c44';g.lineWidth=3;for(let i=0;i<=4;i++){g.strokeRect(i*64,0,64,256);g.strokeRect(0,i*64,256,64)}for(let i=0;i<500;i++){g.fillStyle='#ffffff08';g.fillRect(rnd()*256,rnd()*256,3,3)}});
  const NE=[0x4ff0c1,0xff5ac8,0x5ab8ff,0xffcf5a];let ni=0;
  const tower=(x,z,sx,sz,top,sign)=>{const h=46,side=WT[ni%3].clone();side.needsUpdate=true;side.wrapS=side.wrapT=THREE.RepeatWrapping;side.repeat.set(1.5,2.5);const sm=new THREE.MeshStandardMaterial({color:0x222033,emissiveMap:side,emissive:0xffffff,emissiveIntensity:1.05,roughness:.35,metalness:.4}),rm=new THREE.MeshStandardMaterial({map:roofT,roughness:.45,metalness:.35}),m=new THREE.Mesh(new THREE.BoxGeometry(sx,h,sz),[sm,sm,rm,rm,sm,sm]);m.position.set(x,top-h/2,z);m.receiveShadow=true;S.add(m);box(w,x,z,sx,sz,top,h);
    const c=NE[ni++%4];for(const[ox,oz,a,b]of[[0,sz/2,sx,.09],[0,-sz/2,sx,.09],[sx/2,0,.09,sz],[-sx/2,0,.09,sz]]){const e=new THREE.Mesh(new THREE.BoxGeometry(a+.09,.09,b),new THREE.MeshBasicMaterial({color:c,toneMapped:false}));e.position.set(x+ox,top-.02,z+oz);S.add(e)}const u=spr(c,Math.max(sx,sz)*1.9,.13);u.position.set(x,top+.2,z);S.add(u);
    if(sign){const t=ctex(512,128,g=>{g.fillStyle='#0a0914e8';g.fillRect(0,0,512,128);const q='#'+c.toString(16).padStart(6,'0');g.strokeStyle=q;g.lineWidth=8;g.strokeRect(8,8,496,112);g.textAlign='center';g.fillStyle=q;g.shadowColor=q;g.shadowBlur=22;g.font='800 62px '+F;g.fillText(sign,256,86)}),p=new THREE.Mesh(new THREE.PlaneGeometry(Math.min(sx*.92,6.4),Math.min(sx*.92,6.4)/4),new THREE.MeshBasicMaterial({map:t,toneMapped:false,side:THREE.DoubleSide}));p.position.set(x,top+2.1,z-sz/2+.25);S.add(p);for(const s of[-1,1])bx(w,rm,x+s*1.6,top,z-sz/2+.2,.12,1.4,.12)}};
  tower(0,0,12,12,0,'SUPERPEZZ');tower(-3,-15.5,8,8,1.4,'NEXUM');tower(8,-24,8,7,3,'NOWCAST');tower(-8,-29,6,8,4.6);tower(3,-39,9,8,2.6,'OFFICINA 3D');tower(18,-39,6,6,6.6);tower(-4,-54,8,8,4.4,'AGORÀ');tower(0,-76,16,14,9,'PEZZALIHUB');
  // tetti: scatole e impianti
  const mt=new THREE.MeshStandardMaterial({color:0x3a3a52,roughness:.4,metalness:.6});const crate=(x,y,z,s,h=s)=>{bx(w,mt,x,y,z,s,h,s);box(w,x,z,s,s,y+h,h)};crate(-4,0,-3.6,1.6);crate(4.4,0,-3.4,1.4);crate(9.8,3,-25.6,1.5);crate(9.8,4.5,-25.6,1.5);crate(-6,1.4,-17.8,1.2);crate(5.8,2.6,-41,1.6);crate(-5.6,9,-79,1.8);crate(5.6,9,-79,1.8);
  let h=hexPlat(w,1.5,-33,3.6);h=hexPlat(w,-3,-34.5,4);h=hexPlat(w,10,-39,4,1.5,0x5ab8ff);movr(w,h.g,h.p,[9.4,3.2,-39],[13.4,6.4,-39],.9);h=hexPlat(w,1,-47,3.6,1.5,0xff5ac8);h=hexPlat(w,-1,-60.5,6,1.5);movr(w,h.g,h.p,[-3,5,-60.5],[1,7.4,-65.2],.75);pad(w,-6.4,4.4,-56.6,17);
  gem(w,-4,1.6,-3.6);gem(w,-8,4.6,-30);gem(w,9.8,6,-25.6);gem(w,18,6.6,-39);gem(w,-6.4,10.4,-56.6);
  candies(w,[...arc([0,0,-3],[-3,1.4,-13],4,1.6),...arc([-1,1.4,-17],[7,3,-22],5,1.6),...arc([6,3,-26],[-6,4.6,-28],6,2),...arc([-6,4.6,-31],[2,2.6,-37],4,1),...arc([3,2.6,-42],[-3,4.4,-51],5,1.5),...arc([-3,4.4,-57],[0,9,-70],6,2),[-3,9,-73],[0,9,-73],[3,9,-73]]);
  foe(w,-3,1.4,-14.5,'x',2.8,1.2,'#8a4fff');foe(w,7,3,-22.5,'x',2.8,1.3,'#8a4fff');foe(w,3,2.6,-37.5,'x',3.2,1.4,'#8a4fff');foe(w,-4,4.4,-52.5,'x',2.8,1.3,'#8a4fff');foe(w,0,9,-74,'x',5,1.5,'#8a4fff');
  exitPortal(w,0,9,-80,0);DUST(w,220,0xff9ad8,.2,34,18);
  // auto volanti
  for(let i=0;i<14;i++){const g=new THREE.Group(),b=new THREE.Mesh(new THREE.CapsuleGeometry(.4,1.6,4,10).rotateX(Math.PI/2).scale(1.1,.55,1),new THREE.MeshStandardMaterial({color:0x26243a,metalness:.7,roughness:.25})),a=spr(0xffffff,2.2,.8),c=spr(0xff3b4a,2,.8);a.position.z=1.3;c.position.z=-1.3;g.add(b,a,c);S.add(g);const x=rr(-34,34)+(i%2?14:-14),y=rr(-14,16),sp=rr(9,18)*(i%2?1:-1),o=rr(0,200);g.rotation.y=sp>0?0:Math.PI;w.tick.push(t=>g.position.set(x,y,((o+t*sp)%200+200)%200-140))}
  return w}

// ================= mondo 3: Luna =================
function mkLuna(){const w=world('luna','Luna'),S=w.s;w.g=8.2;w.exp=1.02;w.tint='#f4f6ff';S.background=new THREE.Color(0x03040b);lights(w,'#fff6e8',1.75,[.6,.85,.35],'#93a9ff','#30344c',.5);w.start=[0,0,5];
  mT??=ctex(256,256,g=>{g.fillStyle='#b7bccb';g.fillRect(0,0,256,256);for(let i=0;i<900;i++){g.globalAlpha=.25;g.fillStyle=i%2?'#8d93a6':'#dfe3ee';g.beginPath();g.arc(rnd()*256,rnd()*256,rnd()*4+.5,0,7);g.fill()}for(let i=0;i<13;i++){const x=rnd()*256,y=rnd()*256,r=rnd()*17+5;g.globalAlpha=.5;g.fillStyle='#7d8498';g.beginPath();g.arc(x,y,r,0,7);g.fill();g.globalAlpha=.6;g.strokeStyle='#e8ecf6';g.lineWidth=2;g.beginPath();g.arc(x,y,r,.6,3.6);g.stroke()}g.globalAlpha=1},1);
  const st=new Float32Array(2600*3);for(let i=0;i<2600;i++){const y=rr(-1,1),a=rnd()*TAU,r=Math.sqrt(1-y*y);st.set([Math.cos(a)*r*800,y*800,Math.sin(a)*r*800],i*3)}const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.BufferAttribute(st,3));S.add(new THREE.Points(sg,new THREE.PointsMaterial({color:0xffffff,size:1.7,sizeAttenuation:false,fog:false})));
  const E=new THREE.Mesh(new THREE.SphereGeometry(105,64,40),new THREE.ShaderMaterial({fog:false,toneMapped:false,uniforms:{m:{value:TX.terra},d:{value:new V3(.6,.45,.62).normalize()}},vertexShader:'varying vec2 u;varying vec3 n,v;void main(){u=uv;n=normalize(mat3(modelMatrix)*normal);vec4 p=modelMatrix*vec4(position,1.);v=normalize(cameraPosition-p.xyz);gl_Position=projectionMatrix*viewMatrix*p;}',fragmentShader:`uniform sampler2D m;uniform vec3 d;varying vec2 u;varying vec3 n,v;void main(){float l=smoothstep(-.12,.7,dot(n,d));vec3 c=texture2D(m,u).rgb*(.02+1.45*l);float f=pow(1.-max(dot(n,v),0.),3.);c+=vec3(.25,.55,1.)*f*l*1.1;gl_FragColor=vec4(c,1.);
  #include <encodings_fragment>
}`}));E.position.set(-60,95,-330);E.rotation.set(.35,-1.9,.25);S.add(E);w.tick.push(t=>E.rotation.y=-1.9+t*.012);const eg=spr(0x4f9cff,330,.42);eg.position.set(-60,95,-345);S.add(eg);
  for(const a of[[0,0,9,0],[-5,-22,5,2.5],[10,-32,5,5],[-7,-44,5.5,4],[9,-56,4.5,8],[-14,-60,4,10],[0,-82,11,7]])island(w,...a,'moon');
  // rocce
  const rk=new THREE.MeshStandardMaterial({color:lin('#8f95a8'),roughness:.95,flatShading:true});const rock=(x,y,z,s)=>{const g=new THREE.IcosahedronGeometry(s,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const k=1+n3(p.getX(i)*2+x,p.getY(i)*2,p.getZ(i)*2)*.35;p.setXYZ(i,p.getX(i)*k,p.getY(i)*k*.8,p.getZ(i)*k)}g.computeVertexNormals();const m=new THREE.Mesh(g,rk);m.position.set(x,y+s*.35,z);m.castShadow=m.receiveShadow=true;S.add(m);cyl(w,x,z,s*.75,y+s*1.05,s*1.05)};
  rock(-5.5,0,3,1.3);rock(6,0,-2,1.7);rock(-6.4,0,-3.4,.9);rock(-7.4,2.5,-23.5,1);rock(12.6,5,-33.6,1.1);rock(-9.5,4,-46,1.3);rock(7.5,7,-79,1.8);rock(-7.6,7,-81,2);
  // cristalli decorativi
  for(let i=0;i<34;i++){const q=[[0,0,9,0],[-5,-22,5,2.5],[10,-32,5,5],[-7,-44,5.5,4],[9,-56,4.5,8],[-14,-60,4,10],[0,-82,11,7]][i%7],a=rnd()*TAU,d=q[2]*rr(.82,.95),c=i%3?0x9a6cff:0x4fc8ff,m=new THREE.Mesh(new THREE.ConeGeometry(rr(.1,.24),rr(.7,1.9),5),new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:.5,roughness:.1,flatShading:true}));m.position.set(q[0]+Math.cos(a)*d,q[3]+.35,q[1]+Math.sin(a)*d);m.rotation.set(rr(-.4,.4),0,rr(-.4,.4));S.add(m);if(i%3===0){const s=spr(c,2.4,.3);s.position.copy(m.position);S.add(s)}}
  // cupola abitata
  const dm=new THREE.Mesh(new THREE.SphereGeometry(3.1,32,16,0,TAU,0,Math.PI/2),new THREE.MeshPhysicalMaterial({color:0x9fd8ff,transparent:true,opacity:.24,roughness:.05,metalness:.1,side:THREE.DoubleSide}));dm.position.set(0,7,-88);S.add(dm);const gr=new THREE.LineSegments(new THREE.WireframeGeometry(new THREE.SphereGeometry(3.12,12,6,0,TAU,0,Math.PI/2)),new THREE.LineBasicMaterial({color:0x7fd0ff,transparent:true,opacity:.5}));gr.position.copy(dm.position);S.add(gr);const tr=new THREE.Mesh(treeG,leafM);tr.scale.setScalar(.52);tr.position.copy(dm.position);const tk=new THREE.Mesh(trunkG,barkM);tk.scale.setScalar(.52);tk.position.copy(dm.position);const dl=new THREE.PointLight(0xffe2a8,1.6,12);dl.position.set(0,9.4,-87);S.add(tr,tk,dl);cyl(w,0,-88,3.1,10.1,3.1);
  let h=hexPlat(w,2,-14,1.6,1.4,0x8fb4ff);h=hexPlat(w,0,-52,6.6,1.5,0x8fb4ff);h=hexPlat(w,-1.5,-58.5,9,1.7,0x8fb4ff);h=hexPlat(w,-2,-66,9,1.5,0x8fb4ff);movr(w,h.g,h.p,[-6,9.4,-64],[0,7.6,-69],.6);
  gem(w,6,1.8,-2);gem(w,10,5,-32);gem(w,-9.5,5.3,-46);gem(w,-14,10,-60);gem(w,-7.6,9.1,-81);
  candies(w,[...arc([0,0,-7],[-4,2.5,-19],5,3),...arc([-3,2.5,-24],[8,5,-30],5,3),...arc([8,5,-35],[-4,4,-42],6,3),...arc([-5,4,-46],[7,8,-55],6,3),...arc([6,8,-57],[-11,10,-60],6,3.4),...arc([-10,10,-62],[0,7,-74],6,2)]);
  foe(w,-5,2.5,-21,'x',3,.8,'#d0467a');foe(w,10,5,-34,'x',3,.9,'#d0467a');foe(w,-6,4,-42,'x',3.4,1,'#d0467a');foe(w,0,7,-77,'x',6,1,'#d0467a');
  exitPortal(w,4.6,7,-86,-.45);DUST(w,140,0x9fb8ff,.18,34,20);return w}

// ================= mondo 4: vulcano =================
const LAVA=`float h(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5);}float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}float fb(vec2 q){return n(q)*.5+n(q*2.1+3.)*.27+n(q*4.3+7.)*.15+n(q*8.7)*.08;}
vec3 lava(float k){return mix(mix(vec3(.07,.02,.025),vec3(.86,.13,.02),smoothstep(.34,.62,k)),vec3(1.,.72,.2),smoothstep(.68,1.,k));}`;
// basalto con crepe luminose (celle ripetibili)
function basaltT(){const N=256,pt=Array.from({length:15},()=>[rnd()*N,rnd()*N,rr(.75,1.15)]),A=ctex(N,N,g=>{g.fillStyle='#4a4048';g.fillRect(0,0,N,N)},1),E=ctex(N,N,g=>{g.fillStyle='#000';g.fillRect(0,0,N,N)},1),ga=A.image.getContext('2d'),ge=E.image.getContext('2d'),a=ga.getImageData(0,0,N,N),e=ge.getImageData(0,0,N,N);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){let b=1e9,bx=0,by=0,c=1,w=1e9;const wr=v=>v-N*Math.round(v/N);for(const p of pt){const dx=wr(p[0]-x),dy=wr(p[1]-y),d=dx*dx+dy*dy;if(d<b){b=d;bx=dx;by=dy;c=p[2]}}for(const p of pt){const dx=wr(p[0]-x),dy=wr(p[1]-y),l=Math.hypot(dx-bx,dy-by);if(l>.01)w=Math.min(w,(dx*dx+dy*dy-b)/(2*l))}const o=(y*N+x)*4,s=c*(.86+rnd()*.2)*Math.min(1,.4+w*.07),k=Math.max(0,1-w/3.2);a.data[o]=70*s;a.data[o+1]=61*s;a.data[o+2]=70*s;e.data[o]=255*k;e.data[o+1]=110*k*k;e.data[o+2]=22*k*k*k}
  ga.putImageData(a,0,0);ge.putImageData(e,0,0);return{a:A,e:E}}
// lastra che trema, crolla e poi ricresce
function crumble(w,x,z,top){const g=new THREE.Group(),m=new THREE.Mesh(new THREE.CylinderGeometry(1.35,1.05,.75,6).translate(0,-.375,0),new THREE.MeshStandardMaterial({map:bT.a,emissiveMap:bT.e,emissive:0xffffff,emissiveIntensity:1.4,roughness:.85}));m.castShadow=m.receiveShadow=true;const u=spr(0xff6a1e,4,.32);u.position.y=-.9;g.add(m,u);g.position.set(x,top,z);w.s.add(g);const p=cyl(w,x,z,1.3,top,.75,{tree:1});let s=0,k=0;
  w.tick.push((t,dt)=>{k+=dt;if(s===0){if(state==='play'&&P.on&&P.gp===p){s=1;k=0}}
    else if(s===1){g.position.x=x+Math.sin(t*61)*.05;g.position.z=z+Math.cos(t*53)*.05;m.material.emissiveIntensity=1.4+k*3;if(k>.9){s=2;k=0;p.top=p.bot=-2e9;burst(x,top,z,['#ff8a2a','#5a4a50'],10,3)}}
    else if(s===2){g.position.y=top-11*k*k;g.rotation.z=k*.7;if(k>2.4){s=3;k=0;g.position.set(x,top,z);g.rotation.z=0;m.material.emissiveIntensity=1.4}}
    else if(s===3){g.scale.setScalar(Math.min(1,.05+k*2.4));if(k>.4){s=0;g.scale.setScalar(1);p.top=top;p.bot=top-.75}}})}
// palla di fuoco che salta fuori dalla lava
function fireball(w,x,z,peak,per,ph){const g=new THREE.Group(),m=new THREE.Mesh(new THREE.IcosahedronGeometry(.42,1),new THREE.MeshBasicMaterial({color:0xffb43a,toneMapped:false}));g.add(m,spr(0xff5a14,3.2,.8));const tr=[1,2,3].map(i=>{const s=spr(0xff7a1e,1.9-i*.4,.55-i*.12);w.s.add(s);return s});w.s.add(g);const y0=w.lava-1.5,H=peak-y0;
  w.tick.push(t=>{const at=q=>{const k=((q/per+ph)%1+1)%1/.62;return k<1?y0+H*4*k*(1-k):y0-3},y=at(t);g.position.set(x,y,z);m.rotation.set(t*4,t*3,0);tr.forEach((s,i)=>s.position.set(x,at(t-.05*(i+1)),z));if(state==='play'&&W===w&&Math.hypot(P.p.x-x,P.p.z-z)<.8&&y>P.p.y-.3&&y<P.p.y+2)hurt(x+.01,z)})}
function mkVulcano(){const w=world('vulcano','Isola del Vulcano'),S=w.s,LY=-11;w.lava=LY;w.exp=1.05;w.tint='#fff0e4';bT??=basaltT();S.fog=new THREE.Fog(lin('#5a2018'),45,210);dome(w,'#170b1c','#8a2f1c','#d9581c','#ff8a3a',[.12,.16,-1]);lights(w,'#ffd9b0',2,[-.45,.95,.5],'#c9a0b8','#ff6a2a',.85);w.start=[0,0,5];
  // mare di lava
  const sea=new THREE.Mesh(new THREE.CircleGeometry(760,64),new THREE.ShaderMaterial({fog:false,toneMapped:false,uniforms:{t:uT},vertexShader:'varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`uniform float t;varying vec2 p;${LAVA}void main(){vec2 q=p*.07;float a=fb(q+vec2(t*.03,-t*.02)),f=fb(q*1.3+a*1.6+t*.025);float k=1.-abs(f*2.-1.)*1.7;k=k*.85+.16*sin(t*.7+a*9.)*k;vec3 c=lava(k);c=mix(c,vec3(.62,.17,.06),smoothstep(90.,420.,length(p))*.9);gl_FragColor=vec4(c,1.);}`}));sea.rotation.x=-Math.PI/2;sea.position.set(0,LY,-45);sea.renderOrder=-6;S.add(sea);
  // il vulcano
  const vg=new THREE.CylinderGeometry(17,150,150,96,40,true),vp=vg.attributes.position;for(let i=0;i<vp.count;i++){const y=vp.getY(i)/150+.5,x=vp.getX(i),z=vp.getZ(i),a=Math.atan2(z,x),r=(17+133*Math.pow(1-y,1.75))*(1+n3(Math.cos(a)*3,y*5,Math.sin(a)*3)*.16);vp.setX(i,Math.cos(a)*r);vp.setZ(i,Math.sin(a)*r);vp.setY(i,vp.getY(i)+n3(Math.cos(a)*4,1,Math.sin(a)*4)*7*y)}vg.computeVertexNormals();
  const VX=-34,VZ=-290,vol=new THREE.Mesh(vg,new THREE.ShaderMaterial({fog:false,toneMapped:false,side:THREE.DoubleSide,uniforms:{t:uT},vertexShader:'varying vec3 p,n;void main(){p=position;n=normalize(normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`uniform float t;varying vec3 p,n;${LAVA.replace('float n(vec2','float N(vec2').replace(/\bn\(q/g,'N(q')}void main(){float y=p.y/150.+.5,a=atan(p.z,p.x);vec3 c=mix(vec3(.13,.065,.085),vec3(.27,.13,.12),fb(p.xy*.06+p.z*.04))*(.55+.7*max(dot(normalize(n),normalize(vec3(-.5,.6,.6))),0.));
   float w=fb(vec2(a*3.,y*3.))*.9,r=abs(sin(a*4.5+w*3.+y*1.6));float riv=smoothstep(.13*(.4+y),0.,r)*smoothstep(.12,.45,y);c=mix(c,lava(.55+.35*fb(vec2(a*14.,y*16.+t*.5))),riv);c+=vec3(1.,.32,.06)*(smoothstep(.8,1.02,y)*.75+smoothstep(.3,0.,r)*.12*y);c=mix(c,vec3(.56,.19,.1),.34+.4*smoothstep(.45,0.,y));gl_FragColor=vec4(c,1.);}`}));vol.scale.set(.62,.42,.62);vol.position.set(VX,LY+30,VZ);vol.renderOrder=-7;S.add(vol);
  const cy=LY+61,gl=spr(0xff6a1e,95,.8);gl.position.set(VX,cy,VZ+20);gl.renderOrder=-6;S.add(gl);w.tick.push(t=>gl.material.opacity=.65+Math.sin(t*2.3)*.1+Math.sin(t*5.1)*.05);
  // fumo e lapilli
  for(let i=0;i<13;i++){const m=new THREE.Sprite(new THREE.SpriteMaterial({map:TX['cloud'+i%3],color:i%3?0x4a2a30:0x7a3526,transparent:true,depthWrite:false,fog:false,toneMapped:false}));m.renderOrder=-8;S.add(m);w.tick.push(t=>{const k=(t*.022+i/13)%1,s=26+k*85;m.scale.set(s,s*.62,1);m.position.set(VX-k*k*90+Math.sin(i*2.4)*7,cy+4+k*62,VZ-6);m.material.opacity=.85*Math.min(1,k*7)*(1-k)})}
  {const n=260,v=new Float32Array(n*3),p=new Float32Array(n*3),o=new Float32Array(n);for(let i=0;i<n;i++){const a=rnd()*TAU,s=rr(3,20);v.set([Math.cos(a)*s,rr(26,52),Math.sin(a)*s],i*3);o[i]=rnd()}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('v',new THREE.BufferAttribute(v,3));g.setAttribute('o',new THREE.BufferAttribute(o,1));const m=new THREE.Points(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false,uniforms:{t:uT},vertexShader:'attribute vec3 v;attribute float o;uniform float t;varying float k;void main(){k=fract(t*.17+o);float s=k*5.9;vec3 p=v*s-vec3(0.,9.*s*s,0.);vec4 q=modelViewMatrix*vec4(p,1.);gl_PointSize=(1.-k*.6)*1500./-q.z;gl_Position=projectionMatrix*q;}',fragmentShader:'varying float k;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(mix(vec3(1.,.8,.3),vec3(1.,.2,.03),k),smoothstep(.5,.1,d)*(1.-k));}'}));m.frustumCulled=false;m.scale.setScalar(.55);m.position.set(VX,cy-2,VZ+4);S.add(m)}
  // isole
  const IS=[[0,0,9,0],[-5,-17,4.5,1.2],[11,-30,5,3.2],[4,-43,5.5,5.6],[-12,-56,5,4.4],[-4,-72,5,6],[6,-92,11,7.5]];for(const a of IS)island(w,...a,'lava');
  // colonne di basalto: scenografia e appoggi
  const cm=new THREE.MeshStandardMaterial({color:lin('#4c434d'),roughness:.85,flatShading:true}),col=(x,z,r,y,top)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,top-y+.6,6).rotateY(x+z),cm);m.position.set(x,(top+y-.6)/2,z);m.castShadow=m.receiveShadow=true;S.add(m);const e=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.CylinderGeometry(r*1.005,r*1.005,.02,6).rotateY(x+z)),new THREE.LineBasicMaterial({color:0xff7a2a,toneMapped:false}));e.position.set(x,top+.01,z);S.add(e);cyl(w,x,z,r*.95,top,top-y+.6)};
  col(-6,-3.4,1.25,0,1.7);col(-7.3,-2.1,.8,0,.9);col(6.6,-2.6,1,0,2.4);col(7.3,-1,.75,0,1.4);col(16.6,-33,1.6,-6,8.6);col(-15.3,-58,1.2,4.4,6.3);col(-15.6,-55.9,.8,4.4,5.4);col(13.2,-94,1.3,7.5,9.4);col(14.2,-91.8,.8,7.5,8.6);col(-2.4,-93,1.1,7.5,9.6);
  // parete con cascata di lava dietro il portale
  for(const[dx,dz,r,h]of[[-5.4,-8,1.3,5],[-4.1,-9.6,1.4,7.5],[-2.6,-10.3,1.4,9.5],[2.6,-10.3,1.4,9],[4.1,-9.6,1.4,7],[5.4,-8,1.3,4.4],[0,-11.4,2,10.5]])col(6+dx,-92+dz,r,2,7.5+h);
  const fall=new THREE.Mesh(new THREE.PlaneGeometry(3.4,10.2),new THREE.ShaderMaterial({fog:false,toneMapped:false,uniforms:{t:uT},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`uniform float t;varying vec2 v;${LAVA}void main(){float k=fb(vec2(v.x*7.,v.y*5.+t*1.1))*.7+fb(vec2(v.x*16.,v.y*7.+t*1.9))*.5;gl_FragColor=vec4(lava(k+.12*(1.-abs(v.x-.5)*2.)),1.);}`}));fall.position.set(6,12.6,-101.25);S.add(fall);const fg=spr(0xff6a1e,13,.45);fg.position.set(6,10,-100.6);S.add(fg);
  // scogli lontani
  for(let i=0;i<26;i++){const a=rnd()*TAU,d=rr(42,130),x=Math.cos(a)*d,z=-45+Math.sin(a)*d*1.2;if(Math.abs(x)<24&&z>-112&&z<18)continue;const H=rr(8,30),m=new THREE.Mesh(new THREE.CylinderGeometry(rr(1.5,3),rr(3.5,7),H,6),cm);m.position.set(x,LY+H/2-1,z);m.rotation.y=a;S.add(m);const s=spr(0xff5a14,16,.35);s.position.set(x,LY+1.5,z);S.add(s)}
  // percorso
  crumble(w,0,-22,2);crumble(w,4.5,-25.5,2.6);crumble(w,-12,-64,5);crumble(w,-9,-67,5.5);
  let h=hexPlat(w,-2.4,-48.2,5.2,1.6,0xff8a3a);movr(w,h.g,h.p,[-2.4,5.2,-48.2],[-6.6,4.8,-51.5],.9);hexPlat(w,-.3,-79.2,6.8,1.5,0xff8a3a);pad(w,13,3.2,-31.2,17);
  fireball(w,2.2,-23.8,5.6,3.4,0);fireball(w,-2.6,-10.6,3.6,3.8,.4);fireball(w,-10.6,-65.6,8.4,3.2,.2);fireball(w,1.2,-81,10,3.6,.55);
  gem(w,-6,1.7,-3.4);gem(w,16.6,8.6,-33);gem(w,7.6,5.6,-45.6);gem(w,-15.3,6.3,-58);gem(w,13.2,9.4,-94);
  candies(w,[...arc([0,0,0],[-4.4,1.2,-14.5],5,1.4),...arc([-3,1.2,-19.5],[8,3.2,-27.5],6,1),...arc([13,4,-31.2],[16.4,8.6,-33],3,2),...arc([10,3.2,-33],[5,5.6,-39.5],4,1.8),...arc([0,5.6,-46],[-9,4.4,-53],5,.8),...arc([-12,4.4,-59],[-6,6,-69.5],6,.9),...arc([-2.6,6,-75],[2.5,7.5,-84.5],5,1.2),[3,7.5,-88],[6,7.5,-88],[9,7.5,-88]]);
  const RS='#e0481e';foe(w,2,0,-4.5,'x',4,1,RS);foe(w,11,3.2,-28,'x',3,1.2,RS);foe(w,4,5.6,-42,'x',3.6,1.2,RS);foe(w,-4,6,-72,'x',3,1.3,RS);foe(w,6,7.5,-90.5,'x',6,1.4,RS);
  exitPortal(w,6,7.5,-97.6,0);
  // braci che salgono
  {const n=touch?200:360,p=new Float32Array(n*3);for(let i=0;i<n;i++)p.set([rr(-38,42),rnd()*40,rr(-120,20)],i*3);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));const m=new THREE.Points(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false,uniforms:{t:uT},vertexShader:'uniform float t;varying float k;void main(){vec3 p=position;p.y=mod(p.y+t*(1.2+fract(p.x)*1.6),40.);k=p.y/40.;p.x+=sin(t*.9+position.z)*.9;p.y-=11.;vec4 q=modelViewMatrix*vec4(p,1.);gl_PointSize=clamp(110./-q.z,1.5,9.);gl_Position=projectionMatrix*q;}',fragmentShader:'varying float k;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(1.,.55-.35*k,.12,smoothstep(.5,.1,d)*(1.-k));}'}));m.frustumCulled=false;S.add(m)}
  return w}

// ================= stato e partita =================
const TX={},MK={hub:mkHub,bosco:mkBosco,citta:mkCitta,luna:mkLuna,vulcano:mkVulcano},WS={};let W=null,state='load',done=store.get('done',{}),tot=store.get('candy',0),P,hearts=3,T0=0,time=0,yaw=0,pit=.32,cur=[0,0,0],zoom=1;
const parts=[];const pG=new THREE.SphereGeometry(.09,6,5);
function burst(x,y,z,cols,n,v=4){for(let i=0;i<n;i++){let p=parts.find(q=>q.t<=0);if(!p){if(parts.length>110)return;p={m:new THREE.Mesh(pG,new THREE.MeshBasicMaterial({transparent:true,toneMapped:false,depthWrite:false})),t:0};parts.push(p)}W.s.add(p.m);p.m.material.color.set(cols[i%cols.length]);p.m.position.set(x,y,z);const a=Math.random()*TAU,u=Math.random()*1.4-.3;p.v=[Math.cos(a)*v*Math.random(),u*v,Math.sin(a)*v*Math.random()];p.t=p.T=.5+Math.random()*.4;p.g=n<5?1:7;p.s=n<5?1.5:1}}
function go(id,first){$('fade').classList.add('on');if(!first)sfx('portal');state='trans';setTimeout(()=>{enter(id);$('fade').classList.remove('on');state=first?'title':'play'},first?0:420)}
function enter(id){card(null);MS.go=null;MS.aj=null;W=WS[id]??=dress(MK[id]());CINE.intro=id==='hub'||reduce||WS[id].seen?0:1;W.seen=1;document.body.classList.toggle('cine',CINE.intro>0);if(W.useCity||id==='hub'){W.s.add(city);city.position.set(0,W.useCity?-150:-250,0)}W.s.add(P.g);for(const p of parts)p.t=0;
  if(id!=='hub')for(const g of W.gems)if(!g.got)g.g.visible=true;hearts=3;P.p.set(...W.start);P.v.set(0,0,0);P.safe=[...W.start];P.ry=Math.PI;yaw=W.yaw;pit=.3;P.inv=0;P.on=true;P.air=0;camPos=null;time=0;hud();
  if(id!=='hub')toast(W.name,'Trova i 5 cristalli e apri il portale');if($('title').hidden)hint()}
function toast(a,b){$('ta').textContent=a;$('tb').textContent=b||'';const t=$('toast');t.classList.remove('on');void t.offsetWidth;t.classList.add('on')}
function hud(){const h=W.id==='hub';$('hp').hidden=$('gm').hidden=$('home').hidden=h;$('hp').textContent='♥'.repeat(hearts)+'♡'.repeat(3-hearts);const n=W.gems.filter(g=>g.got).length;$('gn').textContent=n+'/5';$('gem').style.background=GEMC[W.id]||'';$('cn').textContent=tot;$('sub').textContent=h?(Object.keys(done).length===1?'1 mondo su 4 scoperto':Object.keys(done).length+' mondi su 4 scoperti'):W.name}
let camPos=null;const camT=new V3(),tv=new V3(),tv2=new V3();
const K={},joy={x:0,y:0};let jb=0,jh=0;
function ground(x,z,y,rad){let best=-1e9,bp=null;for(const p of W.pr){let d;if(p.k===0)d=Math.abs(x-p.x)<p.hx+rad&&Math.abs(z-p.z)<p.hz+rad;else d=(x-p.x)**2+(z-p.z)**2<(p.r+rad)**2;if(d&&p.top<=y+.42&&p.top>best){best=p.top;bp=p}}return[best,bp]}
function walls(){const r=.36;for(const p of W.pr){if(P.p.y+.42>=p.top||P.p.y+1.75<=p.bot)continue;const dx=P.p.x-p.x,dz=P.p.z-p.z;if(p.k===0){const ox=p.hx+r-Math.abs(dx),oz=p.hz+r-Math.abs(dz);if(ox>0&&oz>0){if(ox<oz)P.p.x+=ox*Math.sign(dx);else P.p.z+=oz*Math.sign(dz)}}else{const d=Math.hypot(dx,dz),o=p.r+r-d;if(o>0){if(W.id==='hub'&&p.r>20)continue;P.p.x+=dx/(d||1)*o;P.p.z+=dz/(d||1)*o}}}}
function hurt(fx,fz){if(P.inv>0)return;hearts--;sfx('hurt');P.inv=1.6;const d=Math.hypot(P.p.x-fx,P.p.z-fz)||1;P.v.set((P.p.x-fx)/d*7,6,(P.p.z-fz)/d*7);P.kb=.35;if(hearts<=0)respawn(true);hud()}
function respawn(full){MS.aj=null;jb=0;jh=0;$('fade').classList.add('on');setTimeout(()=>$('fade').classList.remove('on'),260);if(full){hearts=3;P.p.set(...W.start);P.safe=[...W.start];toast('Riprova!','I cristalli trovati restano tuoi')}else P.p.set(...P.safe);P.p.y+=.6;P.v.set(0,0,0);P.inv=1.4;camPos=null;hud()}
function step_(dt){time+=dt;P.inv-=dt;P.kb-=dt;jb-=dt;for(const f of W.tick)f(time,dt);
  // piattaforma mobile sotto i piedi
  if(P.on&&P.gp&&P.gp.dx!==undefined){P.p.x+=P.gp.dx;P.p.z+=P.gp.dz;P.p.y+=P.gp.dy}
  mouseStep();let ix=(K.r?1:0)-(K.l?1:0)+joy.x+MS.jx,iz=(K.d?1:0)-(K.u?1:0)+joy.y+MS.jy;const m=Math.hypot(ix,iz);if(m>1){ix/=m;iz/=m}const mag=Math.min(1,m);
  const s=Math.sin(yaw),c=Math.cos(yaw),wx=ix*c+iz*s,wz=-ix*s+iz*c,MX=6.6,ac_=P.on?46:24;
  if(!(P.kb>0)){const ex=wx*MX-P.v.x,ez=wz*MX-P.v.z,e=Math.hypot(ex,ez),k=Math.min(1,ac_*dt/(e||1));P.v.x+=ex*k;P.v.z+=ez*k}
  if(mag>.12){const a=Math.atan2(wx,wz);let d=a-P.ry;d=Math.atan2(Math.sin(d),Math.cos(d));P.ry+=d*Math.min(1,dt*13);P.turn=d;if(!cdrag&&state==='play'){const b=Math.abs(ix);yaw-=ix*dt*1.15*b}}
  P.coy=P.on?.12:P.coy-dt;
  if(jb>0){const jv=Math.sqrt(2*W.g*(W.id==='luna'?2.6:2.05));if(P.coy>0){P.v.y=jv;P.on=false;P.coy=0;P.dj=1;jb=0;P.sv=3;sfx('jump');burst(P.p.x,P.p.y+.1,P.p.z,['#fff'],4,1.5)}else if(P.dj){P.dj=0;P.v.y=jv*.88;jb=0;P.sv=3;P.spin=1;sfx('dbl');burst(P.p.x,P.p.y+.2,P.p.z,['#4ff0c1','#fff'],9,3)}}
  if(!jh&&P.v.y>0&&!P.fl)P.v.y-=W.g*1.1*dt;P.v.y=Math.max(-22,P.v.y-W.g*dt);
  const py=P.p.y;P.p.x+=P.v.x*dt;P.p.z+=P.v.z*dt;walls();P.p.y+=P.v.y*dt;
  if(W.id==='hub'){const d=Math.hypot(P.p.x,P.p.z);if(d>24){P.p.x*=24/d;P.p.z*=24/d}}
  // testa contro il soffitto
  if(P.v.y>0)for(const p of W.pr)if(P.p.y+1.75>p.bot&&py+1.75<=p.bot+.05&&(p.k===0?Math.abs(P.p.x-p.x)<p.hx+.2&&Math.abs(P.p.z-p.z)<p.hz+.2:(P.p.x-p.x)**2+(P.p.z-p.z)**2<(p.r+.2)**2)){P.v.y=0;P.p.y=p.bot-1.76}
  const was=P.on,[gy,gp]=ground(P.p.x,P.p.z,Math.max(py,P.p.y),.2);P.gy=gy;
  if(P.v.y<=0&&P.p.y<=gy+(was?.28:0)){if(!was){P.sv=Math.max(-3.4,P.v.y*.28);if(P.v.y<-5){sfx('land');burst(P.p.x,gy+.1,P.p.z,['#fff','#dfeee8'],6,2)}}P.p.y=gy;P.v.y=0;P.on=true;P.dj=1;P.fl=0;P.gp=gp;P.air=0;if(gp&&gp.dx===undefined&&!gp.tree&&was){const[a]=ground(P.p.x,P.p.z,P.p.y,-1.1);if(a===gy)P.safe=[P.p.x,P.p.y,P.p.z]}}else{P.on=false;P.gp=null;P.air+=dt}
  if(P.p.y<(W.lava??Math.min(-14,P.safe[1]-18))){if(W.lava)burst(P.p.x,W.lava+.3,P.p.z,['#ff7a1e','#ffd24a'],24,7);hearts--;sfx('hurt');respawn(hearts<=0)}
  for(const q of W.pads)if(P.v.y<=0&&Math.hypot(P.p.x-q.x,P.p.z-q.z)<1&&Math.abs(P.p.y-q.y)<.4){P.v.y=q.v;P.on=false;P.fl=1;P.dj=1;P.sv=4;sfx('pad');burst(q.x,q.y+.3,q.z,['#ff5a8a','#fff'],14,5)}
  // raccolta
  for(const q of W.can)if(!q.got&&Math.abs(q.x-P.p.x)<.85&&Math.abs(q.z-P.p.z)<.85&&q.y>P.p.y-.4&&q.y<P.p.y+2.3){q.got=1;tot++;store.set('candy',tot);sfx('candy');burst(q.x,q.y,q.z,['#ff5a8a','#fff'],5,2.5);$('cn').textContent=tot}
  for(const q of W.gems)if(!q.got&&Math.hypot(q.g.position.x-P.p.x,q.g.position.z-P.p.z)<1.15&&q.y>P.p.y-.6&&q.y<P.p.y+2.8){q.got=true;q.g.visible=false;sfx('gem');burst(q.g.position.x,q.y,q.g.position.z,[GEMC[W.id],'#fff'],26,6);const n=W.gems.filter(g=>g.got).length;hud();if(n===5){W.exit.open=true;openExit();toast('Portale aperto!','Segui la freccia dorata')}else toast('Cristallo '+n+' di 5','')}
  for(const f of W.foes){if(f.dead){f.dead+=dt;f.g.position.y-=dt*7*f.dead;f.g.rotation.z+=dt*9;f.g.scale.setScalar(Math.max(.01,1-f.dead));if(f.dead>1)f.g.visible=false;continue}
    const a=time*f.sp+f.ph,k=Math.sin(a)*f.r,d=Math.cos(a);f.x=f.o[0]+(f.ax==='x'?k:0);f.z=f.o[2]+(f.ax==='z'?k:0);f.y=f.o[1]+Math.sin(time*2.6+f.ph)*.28;f.g.position.set(f.x,f.y,f.z);f.g.rotation.y=f.ax==='x'?(d>0?1:-1)*Math.PI/2:(d>0?0:Math.PI);f.t.rotation.y=Math.sin(time*13+f.ph)*.55;f.f.forEach((q,i)=>q.rotation.z=Math.sin(time*11)*.6*(i?1:-1));
    if(Math.hypot(f.x-P.p.x,f.z-P.p.z)<.85&&P.p.y<f.y+.55&&P.p.y+1.7>f.y-.4){if(P.v.y<-.5&&P.p.y>f.y-.35){f.dead=.01;P.v.y=Math.sqrt(2*W.g*1.6);P.dj=1;P.fl=1;P.sv=3;tot+=5;store.set('candy',tot);sfx('stomp');burst(f.x,f.y,f.z,['#5ab8ff','#fff'],16,5);hud()}else hurt(f.x,f.z)}}
  if(W.exit&&W.exit.open&&Math.hypot(P.p.x-W.exit.x,P.p.z-W.exit.z)<1.3&&Math.abs(P.p.y-W.exit.y)<2){finish()}
  if(W.doors){let near=null;for(const d of W.doors){const D=Math.hypot(P.p.x-d.x,P.p.z-d.z);if(D<4.6&&(!near||D<near.D))near={d,D};if(D<1.25&&d.id){go(d.id);break}}card(near&&near.d)}
}
function openExit(){const e=W.exit;e.d.visible=true;for(const m of[e.ring,e.halo,e.pad])m.material.color.set(MINT);e.l.material.map=label('Torna alla piazza','mondo completato','#ffffff').material.map;e.l.material.needsUpdate=true}
function finish(){const id=W.id,first=!done[id];done[id]=1;store.set('done',done);sfx('win');go('hub');setTimeout(()=>{const n=Object.keys(done).length;toast(n===4?'Quattro mondi scoperti!':'Mondo completato!',n===4?'Hai acceso tutti i sigilli della piazza':first?'Un sigillo si è acceso al centro della piazza':'');P.win=3.2;for(let i=0;i<5;i++)setTimeout(()=>W.id==='hub'&&burst(rr(-4,4),rr(3,6),rr(0,6),['#4ff0c1','#ffcf5a','#ff5a8a','#fff'],20,7),i*350)},700)}
let shown;function card(d){if(d===shown)return;shown=d;$('card').classList.toggle('on',!!d);if(!d)return;$('ct').textContent=d.soon?'In arrivo':d.url?'Portale esterno':d.sp?'Sport':done[d.id]?'Già scoperto':'Mondo da scoprire';$('ch').textContent=d.n;$('cp').textContent=d.soon?'Questo mondo non è ancora aperto.':d.d;$('ca').hidden=!d.url;if(d.url)$('ca').href=d.url;$('cb').hidden=!d.id;$('cb').textContent=d.sp?'Gioca':'Entra nel mondo';$('cb').onclick=()=>state==='play'&&go(d.id)}
function view(dt){
  const sp=Math.hypot(P.v.x,P.v.z);P.g.position.copy(P.p);P.win-=dt;P.spin=Math.max(0,(P.spin||0)-dt*2.4);P.root.rotation.z=0;P.root.position.set(0,0,0);if(P.spin){const a=P.spin*TAU*P.face;P.root.rotation.z=a;P.root.position.set(Math.sin(a)*1.05,1.05-Math.cos(a)*1.05,0)}
  P.g.visible=!(P.inv>0&&P.inv<1.5&&Math.floor(time*14)%2);
  // telecamera
  const port=cam.aspect<1,D=(port?7.6:6.6)*zoom;if(state==='title'){const a=Math.sin(time*.12)*.16;cam.position.set(Math.sin(a)*15,port?3.4:3,Math.cos(a)*15);cam.lookAt(0,port?1.6:2.2,-4)}
  else if(W.sport)sportCam(dt);
  else{const ty=P.p.y+1.35;
    // ripresa d'ingresso: la telecamera arriva dall'alto; appena ti muovi si affretta
    let D2=D,y2=yaw,p2=pit;if(CINE.intro>0){CINE.intro=Math.max(0,CINE.intro-dt*(sp>.5?1.4:.3));if(CINE.intro<.12)document.body.classList.remove('cine');const k=CINE.intro*CINE.intro*(3-2*CINE.intro);D2=D*(1+k*2.1);y2=yaw+k*.95;p2=pit+k*.3}
    tv.set(P.p.x+Math.sin(y2)*Math.cos(p2)*D2,ty+Math.sin(p2)*D2+.35,P.p.z+Math.cos(y2)*Math.cos(p2)*D2);if(!camPos){camPos=tv.clone();camT.set(P.p.x,ty,P.p.z)}else{camPos.lerp(tv,1-Math.exp(-dt*9));tv2.set(P.p.x,ty,P.p.z);camT.lerp(tv2,1-Math.exp(-dt*12))}cam.position.copy(camPos);cam.lookAt(camT)}
  P.fo=W.sport?eqPose():null;P.want=W.sport&&W.sport.face?W.sport.face():null;P.anim(W.sport?sportPose(sp):P.win>0&&sp<.5?'win':P.on?(sp>.5?'run':'idle'):P.v.y>1?'up':'down',sp,dt,time);if(W.sport)eqStep(dt);P.m.color.set(W.tint||'#ffffff');if(state==='title')P.g.visible=false;
  if(W.dome)W.dome.position.copy(cam.position);W.sun.target.position.copy(P.p);W.sun.position.copy(P.p).addScaledVector(W.sd,40);
  // cristalli, caramelle, particelle
  for(const q of W.gems)if(!q.got){q.m.rotation.y=time*1.6;q.g.position.y=q.y+Math.sin(time*2+q.y)*.12}
  if(W.canM){W.can.forEach((q,i)=>{M4.makeRotationY(time*2+i*.5);if(q.got)M4.makeScale(0,0,0);M4.setPosition(q.x,q.y+Math.sin(time*3+i*.6)*.08,q.z);W.canM.setMatrixAt(i,M4)});W.canM.instanceMatrix.needsUpdate=true}
  for(const p of parts)if(p.t>0){p.t-=dt;p.v[1]-=p.g*dt;p.m.position.x+=p.v[0]*dt;p.m.position.y+=p.v[1]*dt;p.m.position.z+=p.v[2]*dt;const k=Math.max(0,p.t/p.T);p.m.scale.setScalar(p.s*(.4+k));p.m.material.opacity=k;p.m.visible=p.t>0}
  if(W.sport)W.sport.draw(dt);
  // ombra a contatto e freccia
  blob.visible=P.gy>-1e8&&state!=='title';if(blob.parent!==W.s)W.s.add(blob,arrow);blob.position.set(P.p.x,(P.gy??0)+.045,P.p.z);const bh=Math.max(0,P.p.y-(P.gy??0));blob.scale.setScalar(Math.max(.35,1-bh*.09));blob.material.opacity=.5*Math.max(.35,1-bh*.08);
  let tg=null;if(W.id!=='hub'&&!W.sport&&state==='play'){if(W.exit.open)tg=[W.exit.x,W.exit.z];else{let b=1e9;for(const q of W.gems)if(!q.got){const d=Math.hypot(q.g.position.x-P.p.x,q.g.position.z-P.p.z)+Math.abs(q.y-P.p.y)*.5;if(d<b){b=d;tg=[q.g.position.x,q.g.position.z]}}}}
  arrow.visible=!!tg;if(tg){const a=Math.atan2(tg[0]-P.p.x,tg[1]-P.p.z);arrow.position.set(P.p.x+Math.sin(a)*1.25,P.p.y+.12,P.p.z+Math.cos(a)*1.25);arrow.rotation.y=a}
}
const M4=new THREE.Matrix4(),blob=new THREE.Mesh(new THREE.CircleGeometry(.62,24).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0,transparent:true,opacity:.5,alphaMap:(()=>{const t=ctex(64,64,g=>{const r=g.createRadialGradient(32,32,4,32,32,32);r.addColorStop(0,'#fff');r.addColorStop(1,'#000');g.fillStyle=r;g.fillRect(0,0,64,64)});t.encoding=THREE.LinearEncoding;return t})(),depthWrite:false}));blob.renderOrder=6;
const arrow=new THREE.Mesh((()=>{const s=new THREE.Shape();s.moveTo(0,.42);s.lineTo(.26,-.1);s.lineTo(0,.02);s.lineTo(-.26,-.1);return new THREE.ShapeGeometry(s).rotateX(Math.PI/2)})(),new THREE.MeshBasicMaterial({color:0xffcf5a,side:THREE.DoubleSide,transparent:true,opacity:.9,toneMapped:false,depthTest:false}));arrow.renderOrder=7;

// ================= comandi =================
const KM={KeyW:'u',ArrowUp:'u',KeyS:'d',ArrowDown:'d',KeyA:'l',ArrowLeft:'l',KeyD:'r',ArrowRight:'r'};const jump=()=>{jb=.14;jh=1};
addEventListener('keydown',e=>{if(e.code==='Enter'&&state==='title')play();const k=KM[e.code];if(k){K[k]=1;MS.on=false;if(state!=='menu'&&state!=='fine')e.preventDefault()}if(e.code==='Space'&&state!=='menu'&&state!=='fine'){e.preventDefault();if(state==='title')play();else if(!e.repeat)jump()}if(e.code==='KeyM')$('snd').click()});addEventListener('keyup',e=>{const k=KM[e.code];if(k)K[k]=0;if(e.code==='Space')jh=0});addEventListener('blur',()=>{for(const k in K)K[k]=0;jh=0});
const jE=$('joy'),kn=$('knob');const jm=e=>{const r=jE.getBoundingClientRect(),h=r.width/2;let x=e.clientX-r.left-h,y=e.clientY-r.top-h;const d=Math.hypot(x,y),m=h*.8;if(d>m){x*=m/d;y*=m/d}joy.x=x/m;joy.y=y/m;kn.style.transform=`translate(${x}px,${y}px)`},je=()=>{joy.x=joy.y=0;kn.style.transform=''};
jE.addEventListener('pointerdown',e=>{e.preventDefault();jE.setPointerCapture(e.pointerId);jm(e)});jE.addEventListener('pointermove',e=>{if(jE.hasPointerCapture(e.pointerId))jm(e)});jE.addEventListener('pointerup',je);jE.addEventListener('pointercancel',je);
$('jump').addEventListener('pointerdown',e=>{e.preventDefault();$('jump').setPointerCapture(e.pointerId);jump()});for(const n of['pointerup','pointercancel'])$('jump').addEventListener(n,()=>jh=0);
let cdrag=null,pin=null;const cpt=new Map(),pMax=()=>W&&W.sport?1.38:1.1,pMin=()=>W&&W.sport?.1:-.05;
cv.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')return;cpt.set(e.pointerId,[e.clientX,e.clientY]);if(cpt.size===2){const[p,q]=[...cpt.values()];pin={d:Math.hypot(p[0]-q[0],p[1]-q[1])||1,z:zoom};cdrag=null}else{cdrag={id:e.pointerId,x:e.clientX,y:e.clientY,a:yaw,b:pit};if(W&&W.sport)viewFree()}try{cv.setPointerCapture(e.pointerId)}catch{}});
cv.addEventListener('pointermove',e=>{if(cpt.has(e.pointerId))cpt.set(e.pointerId,[e.clientX,e.clientY]);if(pin&&cpt.size>1){const[p,q]=[...cpt.values()];zoom=Math.max(.6,Math.min(1.8,pin.z*pin.d/(Math.hypot(p[0]-q[0],p[1]-q[1])||1)))}else if(cdrag&&cdrag.id===e.pointerId){yaw=cdrag.a-(e.clientX-cdrag.x)*.0062;pit=Math.max(pMin(),Math.min(pMax(),cdrag.b+(e.clientY-cdrag.y)*.0045))}});
for(const n of['pointerup','pointercancel'])cv.addEventListener(n,e=>{cpt.delete(e.pointerId);if(cpt.size<2)pin=null;cdrag=null});
cv.addEventListener('wheel',e=>{e.preventDefault();if(Math.abs(e.deltaX)>Math.abs(e.deltaY))yaw+=e.deltaX*.004;else zoom=Math.max(.6,Math.min(1.8,zoom*Math.exp(e.deltaY*.001)))},{passive:false});addEventListener('contextmenu',e=>e.preventDefault());addEventListener('touchstart',()=>document.body.classList.add('touch'),{passive:true,once:true});
function play(){audio();$('title').hidden=true;$('bust').hidden=true;document.body.classList.add('playing');state='play';camPos=null;yaw=0;pit=.3;hud();toast('Benvenuto nella piazza',document.body.classList.contains('touch')?'Entra in un portale per scoprire un mondo':'Clicca un portale per entrare');hint()}
$('go').onclick=play;$('home').onclick=()=>state==='play'&&go('hub');$('snd').onclick=()=>{mute=!mute;store.set('mute',mute);audio();if(mg)mg.gain.value=mute?0:.45;$('snd').setAttribute('aria-pressed',mute);$('wav').style.display=mute?'none':''};$('wav').style.display=mute?'none':'';

// ================= mouse =================
// Tieni premuto: corre verso il puntatore e salta da solo i vuoti. Clic breve: salta. Tasto destro: salta mentre corri.
// Nella piazza un clic porta al punto o al portale scelto.
const MS={x:0,y:0,down:false,t:0,run:false,jx:0,jy:0,go:null,aj:null,rot:null},mv=new V3();
function hint(){const h=$('hint');h.textContent=W&&W.id!=='hub'?'Tieni premuto il mouse per correre · clic per saltare · due clic: doppio salto':'Clicca un portale o un punto della piazza';h.classList.remove('on');void h.offsetWidth;h.classList.add('on')}
function doorAt(x,y){if(!W.doors)return null;for(const d of W.doors){mv.set(d.x,d.r+.3,d.z).project(cam);if(mv.z>1)continue;const X=(mv.x+1)/2*innerWidth,Y=(1-mv.y)/2*innerHeight,D=Math.hypot(cam.position.x-d.x,cam.position.y-d.r,cam.position.z-d.z),q=(d.r+.3)/D/Math.tan(cam.fov*Math.PI/360)*innerHeight/2;if(Math.hypot(x-X,y-Y)<q)return d}return null}
// punto indicato dal mouse, all'altezza dei piedi
function aim(){mv.set(MS.x/innerWidth*2-1,1-MS.y/innerHeight*2,.5).unproject(cam).sub(cam.position).normalize();if(mv.y<-.04){const k=(P.p.y-cam.position.y)/mv.y;if(k>0)return[cam.position.x+mv.x*k,cam.position.z+mv.z*k]}const l=Math.hypot(mv.x,mv.z)||1;return[P.p.x+mv.x/l*40,P.p.z+mv.z/l*40]}
const steer=(x,z)=>{const dx=x-P.p.x,dz=z-P.p.z,d=Math.hypot(dx,dz)||1e-6,k=Math.min(1,d/.8),s=Math.sin(yaw),c=Math.cos(yaw);MS.jx=(dx*c-dz*s)/d*k;MS.jy=(dx*s+dz*c)/d*k;return d};
// cerco dove atterrare lungo la direzione, con un po' di tolleranza ai lati
function landing(ux,uz,from,reach,up,step){const Y=P.p.y;for(let s=from;s<reach;s+=.35)for(const o of[0,.12,-.12,.24,-.24,.36,-.36]){const X=P.p.x+(ux*Math.cos(o)-uz*Math.sin(o))*s,Z=P.p.z+(uz*Math.cos(o)+ux*Math.sin(o))*s,[t,p]=ground(X,Z,Y+up,-.25);if(p&&p!==P.gp&&t>Y-9&&(!step||t>Y+.42)){const cx=p.x-X,cz=p.z-Z,l=Math.hypot(cx,cz)||1,m=Math.min(l,.75);return{p,s,x:X+cx/l*m-p.x,z:Z+cz/l*m-p.z}}}return null}
// cadendo cosi' mancherei l'appoggio?
function miss(){if(P.gy<P.p.y-9)return true;const t=(P.v.y+Math.sqrt(P.v.y*P.v.y+2*W.g*Math.max(0,P.p.y-P.gy)))/W.g+.03;return ground(P.p.x+P.v.x*t,P.p.z+P.v.z*t,P.p.y,.1)[0]<P.gy-2.5}
function mouseStep(){MS.jx=MS.jy=0;if(W.sport){if(MS.on&&!(K.u||K.d||K.l||K.r||joy.x||joy.y)){const[x,z]=aim();if(steer(x,z)<.35)MS.jx=MS.jy=0}return}if(K.u||K.d||K.l||K.r||joy.x||joy.y){MS.go=null;MS.aj=null;return}
  if(MS.down&&!MS.run&&performance.now()-MS.t>150){MS.run=true;MS.go=null}
  if(MS.go){const q=MS.go,d=steer(q.x,q.z);if(d<q.stop){MS.go=null;MS.jx=MS.jy=0}return}
  // in volo verso l'appoggio scelto
  if(MS.aj&&!P.on){const a=MS.aj,x=a.p.x+a.x,z=a.p.z+a.z;jh=1;const d=steer(x,z);if(P.dj&&P.v.y<.5&&!P.fl){const h=P.p.y-a.p.top,q=P.v.y*P.v.y+2*W.g*h,tf=h<0||q<0?0:(P.v.y+Math.sqrt(q))/W.g;if(jb<=0&&d-.6>tf*6.2&&(h<-.7||d<3))jb=.14}return}
  if(MS.aj&&P.on){MS.aj=null;jh=0}
  if(!MS.run)return;const[tx,tz]=aim(),d=steer(tx,tz);if(d<.35){MS.jx=MS.jy=0;return}const ux=(tx-P.p.x)/d,uz=(tz-P.p.z)/d;if(W.flat||d<.75)return;
  // gia' in volo sopra il vuoto: salto di recupero
  if(!P.on){if(P.dj&&!P.fl&&P.v.y<0&&P.coy<=0&&miss()){const a=landing(ux,uz,.6,W.g<12?9:6.4,1.2);if(a){MS.aj=a;jb=.14;jh=1}}return}
  const Y=P.p.y,here=ground(P.p.x+ux*.75,P.p.z+uz*.75,Y,.05)[0];
  const step=W.pr.some(p=>p.top>Y+.42&&p.top<Y+2.9&&p.bot<Y+1.7&&!(p.tree&&p.r<.6)&&(p.k===0?Math.abs(P.p.x+ux*.8-p.x)<p.hx+.3&&Math.abs(P.p.z+uz*.8-p.z)<p.hz+.3:Math.hypot(P.p.x+ux*.8-p.x,P.p.z+uz*.8-p.z)<p.r+.3));
  if(here>Y-2.5&&!step)return;
  const lip=ground(P.p.x+ux*.3,P.p.z+uz*.3,Y,.05)[0]<Y-2.5,a=landing(ux,uz,step?.8:1.3,W.g<12?13:10.6,2.4,step);if(a){if(!step&&!lip&&a.s>4.5)return;MS.aj=a;jb=.14;jh=1;return}
  if(!step)MS.jx=MS.jy=0} // nessun appoggio: si ferma sul bordo e aspetta
const tap=()=>{jump();setTimeout(()=>{if(!MS.aj)jh=0},260)};
cv.addEventListener('mousedown',e=>{if(state!=='play')return;e.preventDefault();window.focus();MS.x=e.clientX;MS.y=e.clientY;if(W.sport){if(e.button===2||e.ctrlKey){viewFree();MS.on=false;MS.rot={x:e.clientX,y:e.clientY,a:yaw,b:pit}}else if(!document.body.classList.contains('touch')){MS.on=true;jump()}return}if(e.button===2||e.ctrlKey){tap();MS.rot={x:e.clientX,y:e.clientY,a:yaw,b:pit};return}if(e.button===0){MS.down=true;MS.run=false;MS.t=performance.now()}});
addEventListener('mousemove',e=>{MS.on=!document.body.classList.contains('touch')&&!(W&&W.sport&&e.buttons===2);MS.x=e.clientX;MS.y=e.clientY;if(MS.rot&&e.buttons===2){yaw=MS.rot.a-(e.clientX-MS.rot.x)*.0062;pit=Math.max(pMin(),Math.min(pMax(),MS.rot.b+(e.clientY-MS.rot.y)*.0045))}if(state==='play'&&!W.sport)cv.style.cursor=doorAt(e.clientX,e.clientY)?'pointer':'crosshair'});
addEventListener('mouseup',e=>{if(W&&W.sport){if(MS.on)jh=0;return}if(e.button===2){MS.rot=null;return}if(!MS.down)return;const brief=!MS.run;MS.down=MS.run=false;if(!brief||state!=='play')return;
  if(W.flat){const d=doorAt(e.clientX,e.clientY);if(d)MS.go={x:d.x,z:d.z,stop:d.id?.3:3.2};else{const[x,z]=aim(),l=Math.hypot(x,z),k=l>22?22/l:1;MS.go={x:x*k,z:z*k,stop:.35}}}else tap()});
addEventListener('blur',()=>{MS.down=MS.run=false;MS.rot=null;MS.go=null});

// ================= avvio =================
let last=0,acc=0,slow=0,fr=0;const DT=1/90;
function frame(t){requestAnimationFrame(frame);const d=Math.min(.05,(t-last)/1000||.016);last=t;if(window.__stop||!W)return;uT.value+=d;if(state==='play'){acc+=d;while(acc>=DT&&state==='play'){step_(DT);acc-=DT}}else if(state!=='load'){time+=d;for(const f of W.tick)f(time,d)}view(d);music();R.toneMappingExposure=W.exp;render();
  // se il telefono fatica, abbasso la risoluzione da solo
  if(state==='play'){fr++;slow+=d;if(fr===90){if(slow/90>1/38){if(M3&&M3.G.parent===W.s&&M3.pelo.instanceCount>6)M3.pelo.instanceCount-=3;else if(PR>1.15)PR=Math.max(1.15,PR*.82);else if(CINE.q>0)CINE.q--;else PR=Math.max(.85,PR*.82);size()}fr=0;slow=0}}}
async function boot(){let k=0;const N=11,tick=()=>$('ld').textContent='Caricamento '+Math.round(++k/N*100)+'%',tl=new THREE.TextureLoader(),tx=(n,u)=>tl.loadAsync(u).then(t=>{t.encoding=THREE.sRGBEncoding;t.anisotropy=4;TX[n]=t;tick()});
  await Promise.all([tx('hero','hero.webp'),tx('schiena','schiena.webp'),tx('heroR','hero_r.webp?v=2'),tx('schienaR','schiena_r.webp'),tx('muso','mimi_muso.webp'),tx('occhio','mimi_occhio.webp'),tx('terra','terra.jpg'),tx('cloud0','cloud0_day.webp'),tx('cloud1','cloud1_day.webp'),tx('cloud2','cloud2_day.webp'),tx('far','far_day.webp')]);TX.hero.rows=TX.hero.image.height/352;for(const t of[TX.heroR,TX.schienaR])t.encoding=THREE.LinearEncoding;for(const t of[TX.hero,TX.schiena,TX.heroR,TX.schienaR]){t.generateMipmaps=false;t.minFilter=THREE.LinearFilter;t.needsUpdate=true}
  try{await Promise.race([Promise.all([document.fonts.load('800 40px Overpass'),document.fonts.load('600 40px Overpass')]),new Promise(r=>setTimeout(r,1500))])}catch{}
  plants();P=makePezz();Object.assign(P,{p:new V3(0,0,9),v:new V3(),ry:0,on:true,coy:0,dj:1,inv:0,kb:0,win:0,gy:0,air:0});go('hub',true);$('ld').hidden=true;$('bust').classList.add('on');$('go').hidden=false;requestAnimationFrame(frame)}
// l'avvio e' in fondo a sport.js
