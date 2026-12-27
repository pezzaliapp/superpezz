// ================= sport: hockey, basket, tennis =================
// Si gioca con lo stesso motore dei mondi. Asse x = lunghezza del campo, SuperPezz attacca verso +x.
// In orizzontale la telecamera sta di lato, in verticale alle spalle.
Object.assign(LOOK,{
  hockey:{th:.86,bl:.3,ray:0,hi:[1.02,1.02,1.02],lo:[.94,1,1.08],sat:1.12,con:1.08,env:.6,hemi:.75},
  basket:{th:.62,bl:.5,ray:0,hi:[1.04,1,1],lo:[.96,.98,1.07],sat:1.12,con:1.07,env:.7,hemi:.8,sky:['#1a1440','#5a2a6a','#c0602a'],spots:[['#ff9a4a',.6],['#4ff0c1',2.4],['#5ab8ff',4.2]]},
  tennis:{th:.88,bl:.24,ray:.25,rc:[1,.9,.66],hi:[1.05,1.01,.95],lo:[.96,1,1.05],sat:1.1,con:1.08,env:.5,hemi:.62}});
Object.assign(MU,{hockey:[[52,59,64,67],[48,55,60,64],[55,62,67,71],[50,57,62,66],.17],basket:[[45,52,57,60],[45,52,57,60],[50,57,60,65],[52,56,59,64],.18],tennis:[[60,64,67,72],[65,69,72,77],[62,65,69,74],[67,71,74,79],.21]});
Object.assign(SF,{hit:t=>{tone(520,t,.07,'square',.12,240);tone(170,t,.12,'triangle',.25,80)},puck:t=>{tone(1500,t,.04,'square',.09,500);tone(220,t,.08,'triangle',.22,90)},wall:t=>tone(190,t,.09,'triangle',.22,70),dash:t=>tone(300,t,.2,'sawtooth',.07,900),rim:t=>{tone(880,t,.16,'triangle',.14);tone(1330,t,.12,'sine',.07)},swish:t=>{for(let i=0;i<5;i++)tone(2600-i*320,t+i*.025,.06,'sawtooth',.025)},dribble:t=>tone(120,t,.09,'sine',.2,55),goal:t=>[392,523,659,784,1047].forEach((f,i)=>tone(f,t+i*.09,.32,'square',.07)),bad:t=>[330,277,233].forEach((f,i)=>tone(f,t+i*.14,.24,'triangle',.16)),whistle:t=>{for(let i=0;i<7;i++)tone(i%2?2300:2120,t+i*.045,.05,'square',.035)}});
const rec=store.get('sport',{}),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),R1=(a,b)=>a+(b-a)*Math.random(),port=()=>cam.aspect<1;

// ---- pezzi condivisi ----
const std=(c,o={})=>new THREE.MeshStandardMaterial({color:lin(c),roughness:.6,...o});
function add(w,geo,m,x=0,y=0,z=0,sh=true){const k=new THREE.Mesh(geo,m);k.position.set(x,y,z);k.castShadow=sh;k.receiveShadow=true;w.s.add(k);return k}
const box3=(a,b,c)=>new THREE.BoxGeometry(a,b,c);
// pubblico di pesci colorati che esulta
let fanG;function crowd(w,seats){
  if(!fanG){const W1=k=>k.setRGB(1,1,1),B=k=>k.setRGB(.02,.02,.03),L=k=>k.setRGB(1,.3,.25),fin=p=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.computeVertexNormals();return tint(g,k=>k.setRGB(.8,.8,.8))};
    fanG=merge([tint(new THREE.SphereGeometry(.34,12,9).scale(.85,1,1),W1),tint(new THREE.TorusGeometry(.1,.045,6,10).scale(1,.75,1).translate(0,-.06,.33),L),...[-1,1].flatMap(s=>[tint(new THREE.SphereGeometry(.1,8,6).translate(.14*s,.13,.25),W1),tint(new THREE.SphereGeometry(.052,6,5).translate(.15*s,.14,.33),B)]),fin([0,.25,.1,0,.55,-.2,0,.2,-.25]),fin([.28,0,0,.6,.2,0,.28,-.14,0]),fin([-.28,0,0,-.28,-.14,0,-.6,.2,0])])}
  const m=new THREE.InstancedMesh(fanG,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.4,side:THREE.DoubleSide}),seats.length),C=['#ff7a4a','#ffd24a','#4fc3ff','#ff6aa8','#6be08a','#b48cff','#ffffff'].map(lin);
  seats.forEach((s,i)=>{m.setColorAt(i,C[Math.floor(rnd()*7)]);s.p=rnd()*TAU;s.k=rr(.85,1.2)});m.frustumCulled=false;(w.sg||w.s).add(m);w.cheer??=0;const own=!w.cd;w.cd=true;const sg=w.sg;const M=new THREE.Matrix4(),q=new THREE.Quaternion(),Y=new V3(0,1,0),a=new V3(),b=new V3();let n=0;
  w.tick.push((t,dt)=>{if(own)w.cheer=Math.max(0,w.cheer-(dt||0)*.45);if(n++%2||sg&&!sg.visible)return;seats.forEach((s,i)=>{const h=Math.abs(Math.sin(t*(2.2+w.cheer*7)+s.p))*(.05+w.cheer*.55);q.setFromAxisAngle(Y,s.r+Math.sin(t*1.3+s.p)*.15);M.compose(a.set(s.x,s.y+.36+h,s.z),q,b.setScalar(s.k));m.setMatrixAt(i,M)});m.instanceMatrix.needsUpdate=true})}
// tribune intorno al campo; quella fra la telecamera e il campo sparisce, cosi' si vede da ogni lato
function side(w,ax,sg,lim,fn){const g=new THREE.Group();w.s.add(g);const add0=w.s;w.sg=g;w.s=g;fn();w.s=add0;w.sg=null;w.tick.push(()=>{g.visible=(ax?cam.position.x:cam.position.z)*sg<lim||state==='title'})}
function stands(w,z0,x0,x1,rows,mat,xe,xs){const Z=Math.abs(z0);
  for(const k of[-1,1])side(w,0,k,Z-1.6,()=>{const S=[];for(let r=0;r<rows;r++){const y=.5+r*.62,z=k*(Z+r*1.05);add(w,box3(x1-x0,.62+r*.62,1.05).translate(0,(.62+r*.62)/2,0),mat,(x0+x1)/2,-.12,z,false);for(let x=x0+.6;x<x1-.4;x+=.98)if(rnd()<.86)S.push({x:x+rr(-.12,.12),y,z,r:k<0?0:Math.PI})}crowd(w,S)});
  for(const[k,X0]of[[1,xe],[-1,xs]])if(X0)side(w,1,k,X0-2,()=>{const S=[];for(let r=0;r<rows;r++){const y=.5+r*.62,X=k*(X0+r*1.05);add(w,box3(1.05,.62+r*.62,11).translate(0,(.62+r*.62)/2,0),mat,X,-.12,0,false);for(let q=-4.9;q<5.2;q+=.98)if(rnd()<.86)S.push({x:X,y,z:q,r:-k*Math.PI/2})}crowd(w,S)})}
function board(w,txt,col,x,y,z,wd,ry=0){const t=ctex(512,128,g=>{g.fillStyle='#081018';g.fillRect(0,0,512,128);g.strokeStyle=col;g.lineWidth=7;g.strokeRect(7,7,498,114);g.textAlign='center';g.fillStyle=col;g.shadowColor=col;g.shadowBlur=16;let f=64;do g.font='800 '+f--+'px '+F;while(g.measureText(txt).width>450);g.fillText(txt,256,86)}),p=new THREE.Mesh(new THREE.PlaneGeometry(wd,wd/4),new THREE.MeshBasicMaterial({map:t,toneMapped:false,side:THREE.DoubleSide}));p.position.set(x,y,z);p.rotation.y=ry;w.s.add(p);return p}
function flood(w,x,z,h=9,c=0xeaf4ff){add(w,new THREE.CylinderGeometry(.12,.18,h,10).translate(0,h/2,0),std('#5a6274',{metalness:.7,roughness:.35}),x,0,z);const p=add(w,box3(2,1.1,.25),std('#20242e'),x,h,z);p.lookAt(0,0,0);for(const a of[-.55,.55])for(const b of[-.25,.25]){const l=new THREE.Mesh(new THREE.CircleGeometry(.22,16),new THREE.MeshBasicMaterial({color:c,toneMapped:false}));l.position.set(a,b,.14);p.add(l)}const s=spr(c,6,.5);s.position.set(x*.985,h,z*.985);w.s.add(s)}
function clouds(w,n,y0,y1,col=0xffffff){for(let i=0;i<n;i++){const m=new THREE.Sprite(new THREE.SpriteMaterial({map:TX['cloud'+i%3],transparent:true,depthWrite:false,fog:false,opacity:.94,toneMapped:false,color:col})),a=i/n*TAU+rr(0,.2),r=rr(150,300),s=rr(45,95);m.scale.set(s,s*.52,1);m.renderOrder=-5;w.s.add(m);const y=rr(y0,y1);w.tick.push(t=>m.position.set(Math.cos(a+t*.002)*r,y,Math.sin(a+t*.002)*r))}}
function peaks(w,y,col){const mt=TX.far.clone();mt.needsUpdate=true;mt.wrapS=THREE.RepeatWrapping;mt.repeat.x=4;const m=new THREE.Mesh(new THREE.CylinderGeometry(420,420,300,64,1,true),new THREE.MeshBasicMaterial({map:mt,side:THREE.BackSide,transparent:true,depthWrite:false,fog:false,toneMapped:false,color:col}));m.position.y=y;m.renderOrder=-8;w.s.add(m)}

// ---- attrezzi ----
const wood=()=>std('#c98f4e',{roughness:.5});
function stick(col='#1d2330'){const g=new THREE.Group(),a=new THREE.Mesh(box3(.055,1.25,.055).translate(0,-.5,0),wood());a.rotation.z=.5;const b=new THREE.Mesh(box3(.46,.13,.06),std(col));b.position.set(.68,-.95,0);const c=new THREE.Mesh(box3(.07,.24,.07),std('#f2f2f2'));c.rotation.z=.5;c.position.set(-.03,.06,0);g.add(a,b,c);g.traverse(o=>o.castShadow=true);return g}
function racket(col='#e8431f'){const g=new THREE.Group(),r=new THREE.Mesh(new THREE.TorusGeometry(.27,.028,8,28).scale(.84,1,1).translate(0,.66,0),std(col,{roughness:.25})),h=new THREE.Mesh(new THREE.CylinderGeometry(.028,.034,.42,8).translate(0,.2,0),std('#14161c')),n=new THREE.Mesh(new THREE.CircleGeometry(.26,24).scale(.84,1,1).translate(0,.66,0),new THREE.MeshBasicMaterial({transparent:true,side:THREE.DoubleSide,depthWrite:false,opacity:.85,map:ctex(64,64,q=>{q.strokeStyle='#fff';q.lineWidth=1.6;for(let i=4;i<64;i+=8){q.beginPath();q.moveTo(i,0);q.lineTo(i,64);q.moveTo(0,i);q.lineTo(64,i);q.stroke()}})}));n.renderOrder=6;g.add(r,h,n);r.castShadow=h.castShadow=true;return g}
// posizione del pugno in ogni fotogramma (0-1, da sinistra e dall'alto): di profilo e di schiena
const HF=[[.53,.66],[.58,.6],[.59,.59],[.57,.6],[.59,.68],[.66,.67],[.73,.57],[.74,.52],[.75,.52],[.74,.55],[.71,.62],[.62,.67],[.67,.235],[.67,.235],[.67,.235],[.67,.235]],HI=[.7,.745],
 HB=[[.75,.66],[.735,.69],[.72,.7],[.72,.7],[.74,.685],[.755,.655],[.8,.58],[.79,.54],[.79,.52],[.8,.515],[.81,.54],[.8,.58],[.84,.33],[.74,.73]];
// mazza di SuperPezz: il manico va sempre dal pugno alla paletta sul ghiaccio
function heroStick(){const g=new THREE.Group(),sh=new THREE.Mesh(new THREE.CylinderGeometry(.03,.034,1,10).translate(0,-.5,0),wood()),tp=new THREE.Mesh(new THREE.CylinderGeometry(.038,.038,.2,10),std('#f2f2f2')),b=new THREE.Mesh(box3(.4,.12,.05).translate(.17,0,0),std('#c8202a'));g.add(sh,tp,b);g.traverse(o=>o.castShadow=true);return Object.assign(g,{sh,tp,b})}
let EQ={},eqOn=null,swing=0;const h0=new V3(),h1=new V3(),hd_=new V3(),DOWN=new V3(0,-1,0);
function setEq(n){for(const k in EQ)EQ[k].visible=k===n;eqOn=n;swing=0;P.fo=null}
function mkEq(){const r=racket();r.children.forEach(c=>c.position.y-=.1);EQ={stick:heroStick(),racket:r};for(const k in EQ){EQ[k].visible=false;P.g.add(EQ[k])}}
// durante il colpo il braccio si stende davvero, con i fotogrammi della corsa
function eqPose(){if(!eqOn)return null;if(W.sport.ts>0||W.sport.alto>0)return 12;if(!P.on)return null;if(swing>0)return[8,8,7,6,5][Math.min(4,Math.floor(swing*5))];return W.id==='hockey'&&W.sport.arm?5:null}
function hand(o){const[u,v]=P.hb?HB[P.hf]:HF[P.hf]||HI,q=P.q,x=(u-.5)*1.77*q.scale.x,y=((1-v)*2.36-.045)*q.scale.y,r=q.rotation.z;const X=x*Math.cos(r)-y*Math.sin(r),b=q.rotation.y,z=-.03;return o.set(X*Math.cos(b)+z*Math.sin(b),x*Math.sin(r)+y*Math.cos(r)+q.position.y,-X*Math.sin(b)+z*Math.cos(b))}
function eqStep(dt){if(!eqOn)return;swing=Math.max(0,swing-dt*3.2);const f=P.hb?1:P.face,e=EQ[eqOn],sx=P.q.scale.x;hand(h0);
  if(eqOn==='racket'){const up=P.hb?P.hf===12:P.hf>11&&P.hf<16,k=1-swing;e.position.copy(h0);e.scale.x=sx;
    // caricamento all'indietro, poi colpo in avanti
    const a=swing>0?(k<.25?.55-k*1.2:.25-Math.min(1,(k-.25)*2.6)*(up?1.9:1.75)):up?.05:-.62;e.rotation.z=(e.a=(e.a??a)+(a-(e.a??a))*Math.min(1,dt*30))*f}
  else{const G=W.sport.bot(),a=P.g.rotation.y,c=Math.cos(a),s=Math.sin(a);
    if(swing>0){const k=1-swing,t=Math.min(1,k*2.4);h1.set((-.55+t*1.6)*f,.42-Math.sin(t*Math.PI)*.36+Math.max(0,k-.45)*.9,.12)}
    else if(W.sport.arm)h1.set(-(.35+sp0.ch*.4)*f,.2+sp0.ch*.55,.1);
    else if(G.own===P){const x=G.pu.x-P.p.x,z=G.pu.z-P.p.z;h1.set((x*c-z*s)*.84,.07,(x*s+z*c)*.84);h1.x-=.17*f}
    else h1.set(h0.x+.42*f,.07,P.hb?-.3:.12);
    (e.t??=h1.clone()).lerp(h1,Math.min(1,dt*26));hd_.copy(e.t).sub(h0);const l=hd_.length()||1;hd_.divideScalar(l);
    e.sh.quaternion.setFromUnitVectors(DOWN,hd_);e.sh.position.copy(h0).addScaledVector(hd_,-.24);e.sh.scale.y=l+.24;e.tp.quaternion.copy(e.sh.quaternion);e.tp.position.copy(h0).addScaledVector(hd_,-.16);
    e.b.position.copy(e.t);e.b.scale.x=f;e.b.rotation.z=swing>0||W.sport.arm?.25*f:0}}
let sp0={own:null,ch:0};
// pesce sportivo
function player(w,tone,s,tool){const f=fishMesh(tone);f.g.scale.setScalar(s);w.s.add(f.g);const o={...f,x:0,z:0,y:0,vx:0,vz:0,ry:0,s,sw:0,tool:null};if(tool){o.tool=tool;tool.scale.setScalar((tool.k||1.05)/s);tool.position.set(.44,.11,.02);f.f[1].add(tool)}return o}
function swim(f,t,dt,y,face){const sp=Math.hypot(f.vx,f.vz);if(face===undefined)face=sp>.6?Math.atan2(f.vx,f.vz):f.ry;let d=face-f.ry;d=Math.atan2(Math.sin(d),Math.cos(d));f.ry+=d*Math.min(1,dt*9);f.g.position.set(f.x,y+Math.sin(t*3+f.s)*.05,f.z);f.g.rotation.set(sp*.02,f.ry,0);f.t.rotation.y=Math.sin(t*(7+sp*1.6))*.55;f.f.forEach((q,i)=>q.rotation.z=f.tool&&i?-.12+Math.sin(t*5)*.07:Math.sin(t*9)*.5*(i?1:-1));f.sw=Math.max(0,f.sw-dt*3.2)}
const toward=(f,x,z,mx,ac,dt)=>{const dx=x-f.x,dz=z-f.z,d=Math.hypot(dx,dz)||1e-6,k=Math.min(1,d/.9),ex=dx/d*mx*k-f.vx,ez=dz/d*mx*k-f.vz,e=Math.hypot(ex,ez)||1e-6,q=Math.min(1,ac*dt/e);f.vx+=ex*q;f.vz+=ez*q;f.x+=f.vx*dt;f.z+=f.vz*dt;return d};
function blobAt(w){const m=new THREE.Mesh(blob.geometry,blob.material.clone());m.renderOrder=6;w.s.add(m);return(x,z,y,s=1,g=.03)=>{const k=Math.max(.3,1-Math.max(0,y)*.1);m.position.set(x,g,z);m.scale.setScalar(s*k);m.material.opacity=.55*k}}
const cheer=(w,k=1)=>{w.cheer=Math.min(1.2,(w.cheer||0)+k)};
function confetti(x,y,z){for(let i=0;i<3;i++)setTimeout(()=>W&&W.sport&&burst(x+R1(-1.5,1.5),y+R1(0,1.5),z+R1(-1,1),['#4ff0c1','#ffcf5a','#ff5a8a','#5ab8ff','#fff'],16,6),i*180)}
// movimento di SuperPezz: k accelerazione, mx velocità massima, fr attrito senza comandi
function drive(dt,wx,wz,mag,mx,k,fr){const ex=wx*mx-P.v.x,ez=wz*mx-P.v.z,e=Math.hypot(ex,ez)||1e-6,q=Math.min(1,(mag>.1?k:fr)*dt/e);P.v.x+=ex*q;P.v.z+=ez*q;P.p.x+=P.v.x*dt;P.p.z+=P.v.z*dt}
function base(w){w.sport.t0=0;P.gy=0;P.on=true;P.air=0;P.v.set(0,0,0);P.back=false;P.bk=0;P.win=0;P.inv=0;P.kb=0;P.spin=0;jb=0;jh=0;camPos=null}
const sc=(a,b,t)=>{$('sc').innerHTML='';for(const[x,c]of[[a,'me'],[b,'op'],[t,'tm']])if(x!==undefined){const s=document.createElement('span');s.className=c;s.textContent=x;$('sc').append(s)}};
const mmss=t=>{t=Math.max(0,Math.ceil(t));return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')};
// fine partita
function result(win,title_,text,candy){const w=W;state='fine';jh=0;sfx(win?'win':'bad');if(candy){tot+=candy;store.set('candy',tot)}store.set('sport',rec);hud();setTimeout(()=>{if(W!==w||state!=='fine')return;$('rt').textContent=title_;$('rp').textContent=text+(candy?'\nHai vinto '+candy+' caramelle.':'');$('res').hidden=false;$('again').focus({preventScroll:true})},win?1100:700);if(win){P.win=6;cheer(w,1.2);confetti(P.p.x,2,P.p.z)}}

// ================= HOCKEY =================
function mkHockey(){const w=world('hockey','Hockey su ghiaccio'),S=w.s;w.exp=1;w.flat=true;w.tint='#f4f8ff';const HX=15,HZ=7.5,CR=3,GX=12.4,GW=1.35;
  S.fog=new THREE.Fog(lin('#16264d'),60,240);dome(w,'#050b24','#1c3a78','#3a5a94','#7fa8ff',[-.5,.35,-.7]);lights(w,'#dfeaff',1.02,[-.35,1,.45],'#8fb0f0','#44609a',.62);
  peaks(w,26,0x7f9fe0);
  // aurora
  const au=new THREE.Mesh(new THREE.CylinderGeometry(380,380,190,64,1,true,Math.PI*.55,Math.PI*.9),new THREE.ShaderMaterial({side:THREE.DoubleSide,transparent:true,depthWrite:false,fog:false,toneMapped:false,blending:THREE.AdditiveBlending,uniforms:{t:uT},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float t;varying vec2 u;void main(){float x=u.x*22.,w=sin(x+t*.22)*.5+sin(x*2.3-t*.31)*.3+sin(x*5.1+t*.5)*.12;float b=smoothstep(.12+w*.12,.3+w*.12,u.y)*pow(1.-u.y,2.2);float r=.55+.45*sin(x*7.+w*6.+t*.8);vec3 c=mix(vec3(.15,1.,.6),vec3(.55,.25,1.),smoothstep(.3,.85,u.y));gl_FragColor=vec4(c,b*r*.95*smoothstep(0.,.12,u.x)*smoothstep(1.,.88,u.x));}'}));au.position.y=125;au.renderOrder=-7;S.add(au);
  const st=new Float32Array(1100*3);for(let i=0;i<1100;i++){const y=rr(.1,1),a=rnd()*TAU,r=Math.sqrt(1-y*y);st.set([Math.cos(a)*r*700,y*700,Math.sin(a)*r*700],i*3)}const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.BufferAttribute(st,3));const sm=new THREE.Points(sg,new THREE.PointsMaterial({color:0xffffff,size:1.6,sizeAttenuation:false,fog:false,transparent:true,opacity:.8}));sm.renderOrder=-9;S.add(sm);
  // neve intorno e pini
  const sn=add(w,new THREE.CircleGeometry(130,64).rotateX(-Math.PI/2),std('#a9c0e6',{roughness:.95}),0,-.14,0,false);
  const pine=merge([0,1,2,3].flatMap(i=>[tint(new THREE.ConeGeometry(1.5-i*.33,1.7,9).translate(0,1.5+i*.95,0),(k,x,y,z,ny)=>k.copy(lin('#1f4f42')).multiplyScalar(.9+rnd()*.3)),tint(new THREE.ConeGeometry(1.2-i*.3,.75,9).translate(0,2.06+i*.95,0),k=>k.copy(lin('#eaf3ff')))]).concat(tint(new THREE.CylinderGeometry(.18,.22,1.2,7).translate(0,.4,0),k=>k.copy(lin('#5a3a22')))));
  {const L=[];for(let i=0;i<90;i++){const a=rr(0,TAU),r=rr(27,75),x=Math.cos(a)*r,z=Math.sin(a)*r;if(z>8&&Math.abs(x)<30||x<-15&&Math.abs(z)<20)continue;L.push([x,z,rr(.9,2)])}const m=new THREE.InstancedMesh(pine,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85}),L.length),M=new THREE.Matrix4();L.forEach(([x,z,s],i)=>{M.makeScale(s,s,s);M.setPosition(x,-.2,z);m.setMatrixAt(i,M)});m.castShadow=true;m.frustumCulled=false;S.add(m)}
  // ghiaccio con le linee
  const rrect=(o)=>{const s=new THREE.Shape(),x=HX+o,z=HZ+o,r=CR+o;s.moveTo(-x+r,-z);s.lineTo(x-r,-z);s.absarc(x-r,-z+r,r,-Math.PI/2,0);s.lineTo(x,z-r);s.absarc(x-r,z-r,r,0,Math.PI/2);s.lineTo(-x+r,z);s.absarc(-x+r,z-r,r,Math.PI/2,Math.PI);s.lineTo(-x,-z+r);s.absarc(-x+r,-z+r,r,Math.PI,Math.PI*1.5);return s};
  const ig=new THREE.ShapeGeometry(rrect(.05),14).rotateX(-Math.PI/2),uv=ig.attributes.uv,ip=ig.attributes.position;for(let i=0;i<uv.count;i++)uv.setXY(i,ip.getX(i)/(2*HX)+.5,.5-ip.getZ(i)/(2*HZ));
  const it=ctex(2048,1024,(g,W1,H1)=>{const k=W1/(2*HX),X=x=>(x+HX)*k,Z=z=>(z+HZ)*k;g.fillStyle='#c3dcf2';g.fillRect(0,0,W1,H1);for(let i=0;i<520;i++){g.strokeStyle=i%2?'rgba(255,255,255,.5)':'rgba(120,165,205,.22)';g.lineWidth=.6+rnd()*1.3;g.beginPath();const x=rnd()*W1,y=rnd()*H1,a=rnd()*7;g.moveTo(x,y);g.quadraticCurveTo(x+Math.cos(a)*70,y+Math.sin(a)*70,x+Math.cos(a+.7)*150,y+Math.sin(a+.7)*150);g.stroke()}
    g.lineWidth=20;g.strokeStyle='#d8242f';g.beginPath();g.moveTo(X(0),0);g.lineTo(X(0),H1);g.stroke();g.strokeStyle='#1f58c8';for(const x of[-4.6,4.6]){g.beginPath();g.moveTo(X(x),0);g.lineTo(X(x),H1);g.stroke()}g.lineWidth=6;g.strokeStyle='#d8242f';for(const x of[-GX,GX]){g.beginPath();g.moveTo(X(x),0);g.lineTo(X(x),H1);g.stroke();g.fillStyle='rgba(80,160,255,.45)';g.beginPath();g.arc(X(x),Z(0),2*k,x<0?-Math.PI/2:Math.PI/2,x<0?Math.PI/2:-Math.PI/2);g.fill();g.stroke()}
    g.strokeStyle='#1f58c8';g.beginPath();g.arc(X(0),Z(0),2.3*k,0,7);g.stroke();g.strokeStyle='#d8242f';for(const x of[-8.6,8.6])for(const z of[-4,4]){g.beginPath();g.arc(X(x),Z(z),1.6*k,0,7);g.stroke();g.fillStyle='#d8242f';g.beginPath();g.arc(X(x),Z(z),.22*k,0,7);g.fill()}
    g.save();g.translate(X(0),Z(0));g.textAlign='center';g.fillStyle='#14305e';g.font='800 70px '+F;g.fillText('SUPERPEZZ',0,24);g.restore()});it.anisotropy=8;
  const ice=new THREE.Mesh(ig,new THREE.MeshStandardMaterial({map:it,roughness:.16,metalness:.05}));ice.onBeforeCompile=undefined;ice.position.y=.004;ice.receiveShadow=true;S.add(ice);ice.material.onBeforeCompile=s=>{};
  // balaustre (basse davanti, con vetro solo in fondo)
  const pts=rrect(0).getPoints(16),bv=[],bi=[],bc=[];pts.concat([pts[0]]).forEach((p,i,a)=>{const l=[[0,'#ffcf2a'],[.16,'#ffcf2a'],[.17,'#f6f9fd'],[.92,'#f6f9fd'],[.93,'#1f58c8'],[1.02,'#1f58c8']];l.forEach(([y,c])=>{bv.push(p.x,y,p.y);const k=lin(c);bc.push(k.r,k.g,k.b)});if(i)for(let j=0;j<5;j++){const o=(i-1)*6+j;bi.push(o,o+1,o+6,o+1,o+7,o+6)}});const bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.Float32BufferAttribute(bv,3));bg.setAttribute('color',new THREE.Float32BufferAttribute(bc,3));bg.setIndex(bi);bg.computeVertexNormals();
  const nearB=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.35,side:THREE.DoubleSide});const bm=new THREE.Mesh(bg,nearB);bm.receiveShadow=true;S.add(bm);w.near=bm;
  const gl=new THREE.MeshPhysicalMaterial({color:0xbfe4ff,transparent:true,opacity:.13,roughness:.04,side:THREE.DoubleSide,depthWrite:false});for(let x=-10.5;x<=10.5;x+=3){const m=new THREE.Mesh(box3(2.94,1.5,.04),gl);m.position.set(x,1.78,-HZ);S.add(m)}
  ['NEXUM','NOWCAST','PEZZALIHUB','OFFICINA 3D','AGORÀ'].forEach((n,i)=>board(w,n,['#ff5ac8','#5ab8ff','#4ff0c1','#ffcf5a','#ff8a5a'][i],-10+i*5,.55,-HZ+.05,3));
  stands(w,-9.3,-13,13,4,std('#2c3a5e',{roughness:.8}),17,17);for(const[x,z]of[[-15,-15],[0,-16.5],[15,-15],[24,-9]])flood(w,x,z,10);
  // porte
  const red=std('#e0222c',{roughness:.3,metalness:.2}),nt=ctex(64,64,g=>{g.strokeStyle='#fff';g.lineWidth=3;g.strokeRect(0,0,64,64)},1);
  const net=x=>{const s=Math.sign(x),g=new THREE.Group();for(const z of[-GW,GW]){const p=new THREE.Mesh(new THREE.CylinderGeometry(.065,.065,1.45,12).translate(0,.72,0),red);p.position.z=z;p.castShadow=true;g.add(p)}const b=new THREE.Mesh(new THREE.CylinderGeometry(.065,.065,GW*2+.13,12).rotateX(Math.PI/2),red);b.position.y=1.45;b.castShadow=true;g.add(b);const mm=(a,c)=>{const t=nt.clone();t.needsUpdate=true;t.repeat.set(a*5,c*5);return new THREE.MeshBasicMaterial({map:t,transparent:true,opacity:.75,side:THREE.DoubleSide,depthWrite:false})};const k=new THREE.Mesh(new THREE.PlaneGeometry(GW*2,1.62),mm(2.7,1.6));k.rotation.set(0,Math.PI/2,0);k.position.set(s*.75,.7,0);g.add(k);const tp=new THREE.Mesh(new THREE.PlaneGeometry(GW*2,.8),mm(2.7,.8));tp.rotation.set(-Math.PI/2,0,Math.PI/2);tp.position.set(s*.38,1.44,0);g.add(tp);for(const z of[-GW,GW]){const q=new THREE.Mesh(new THREE.PlaneGeometry(.75,1.44),mm(.75,1.44));q.position.set(s*.38,.72,z);g.add(q)}g.position.x=x;S.add(g);return g};net(-GX);net(GX);
  // giocatori
  const fo=player(w,'#d0467a',1.75,(()=>{const s=stick('#14305e'),g=new THREE.Group();s.rotation.y=-Math.PI/2;g.add(s);g.k=1.22;return g})()),gk=player(w,'#7a4fff',1.9),sf=blobAt(w),sg2=blobAt(w),sp=blobAt(w),sm2=blobAt(w);
  const mm=new THREE.Mesh(new THREE.PlaneGeometry(1.5*457/700,1.5).translate(0,.75,0),new THREE.MeshBasicMaterial({map:TX.mimi,transparent:true,alphaTest:.35,toneMapped:false,fog:false,side:THREE.DoubleSide}));TX.mimi.repeat.set(.5,1);mm.castShadow=true;mm.renderOrder=5;S.add(mm);
  const pk=add(w,new THREE.CylinderGeometry(.2,.2,.1,20),std('#0b0c10',{roughness:.4})),pg=spr(0x4ff0c1,1.5,.5);S.add(pg);const aim2=new THREE.Mesh(new THREE.PlaneGeometry(1,.16).rotateX(-Math.PI/2).translate(.5,0,0),new THREE.MeshBasicMaterial({color:0xffcf2a,transparent:true,opacity:.85,depthWrite:false,toneMapped:false}));aim2.renderOrder=4;S.add(aim2);
  // riflesso sul ghiaccio
  const rf=new THREE.Mesh(P.q.geometry,P.m.clone());rf.material.opacity=.2;rf.material.alphaTest=.02;rf.material.depthTest=false;rf.material.depthWrite=false;rf.renderOrder=2;S.add(rf);
  // neve che cade
  const N=touch?260:520,sv=new Float32Array(N*3);for(let i=0;i<N;i++)sv.set([rr(-26,26),rr(0,16),rr(-18,16)],i*3);const fg=new THREE.BufferGeometry();fg.setAttribute('position',new THREE.BufferAttribute(sv,3));const fl=new THREE.Points(fg,new THREE.PointsMaterial({map:glow,size:.16,color:0xffffff,transparent:true,opacity:.85,depthWrite:false}));fl.frustumCulled=false;S.add(fl);w.tick.push((t,dt)=>{for(let i=0;i<N;i++){sv[i*3+1]-=(dt||0)*(1+(i%5)*.22);sv[i*3]+=Math.sin(t*.7+i)*(dt||0)*.35;if(sv[i*3+1]<0)sv[i*3+1]=16}fg.attributes.position.needsUpdate=true});

  const G=w.sport={btn:'Tira',eq:'stick',help:'Tieni premuto e rilascia per tirare; senza disco fa lo scatto',intro:['Hockey su ghiaccio','Vince chi arriva a 5 gol. In porta c\'è Mimi!']};
  let me,op,tm,pu,own,cool,wait,dash,dcd,face,mz,steal,gold;
  const face0=k=>{P.p.set(-3.2,0,0);P.v.set(0,0,0);Object.assign(fo,{x:3.4,z:0,vx:0,vz:0,ry:-Math.PI/2});pu={x:0,z:0,vx:0,vz:0};own=null;cool=0;wait=k;dash=dcd=0;face=[1,0];steal=0;jh=0};
  G.reset=()=>{base(w);me=op=0;tm=100;mz=0;gold=false;Object.assign(gk,{x:GX-.75,z:0,vx:0,vz:0,ry:-Math.PI/2});face0(1.5);sfx('whistle')};
  G.score=()=>sc(me,op,gold?'gol d\'oro':mmss(tm));
  const goal=m=>{m?me++:op++;hud();sfx(m?'goal':'bad');if(m)cheer(w);shakeK=.35;toast(m?'GOOOL!':'Gol dei pesci',me+' a '+op);burst(m?GX:-GX,1,pu.z,m?['#4ff0c1','#ffcf5a','#fff']:['#d0467a','#fff'],24,7);if(m)P.win=1.2;own=null;pu.vx*=.1;pu.vz*=.1;
    if(me>=5||op>=5||gold)return end();wait=1.9;G.after=()=>face0(.9)};
  const end=()=>{const v=me>op;if(v)rec.hockey=(rec.hockey||0)+1;result(v,v?'Vittoria!':'Hanno vinto i pesci','Risultato '+me+' a '+op+(v&&rec.hockey>1?'\nPartite vinte: '+rec.hockey:''),v?20+(me-op)*3:3)};
  const wallR=(o,r,e)=>{let hit=false;const ix=HX-CR,iz=HZ-CR,cx=clamp(o.x,-ix,ix),cz=clamp(o.z,-iz,iz),dx=o.x-cx,dz=o.z-cz,d=Math.hypot(dx,dz),m=CR-r;if(d>m){const nx=dx/d,nz=dz/d;o.x=cx+nx*m;o.z=cz+nz*m;const v=o.vx*nx+o.vz*nz;if(v>0){o.vx-=(1+e)*v*nx;o.vz-=(1+e)*v*nz;hit=v>2.5}}return hit};
  const shoot=(o,tx,tz,v)=>{const dx=tx-pu.x,dz=tz-pu.z,d=Math.hypot(dx,dz)||1;pu.vx=dx/d*v;pu.vz=dz/d*v;own=null;cool=.32;G.last=o;sfx('puck');burst(pu.x,.15,pu.z,['#fff','#cfe8ff'],8,3)};
  G.step=(dt,wx,wz,mag)=>{
    if(wait>0){wait-=dt;P.v.multiplyScalar(.96);if(wait<=0&&G.after){G.after();G.after=null}}else{tm-=dt;if(Math.ceil(tm)!==Math.ceil(tm+dt))G.score();if(tm<=0&&!gold){if(me!==op)return end();gold=true;tm=1e9;toast('Gol d\'oro!','Il prossimo gol vince');G.score()}}
    const live=wait<=0||!G.after;if(wait>0&&!G.after){wx=wz=mag=0}
    // SuperPezz
    if(mag>.15){const k=Math.min(1,dt*11);face[0]+=(wx/mag-face[0])*k;face[1]+=(wz/mag-face[1])*k;const l=Math.hypot(...face)||1;face[0]/=l;face[1]/=l}
    dash-=dt;dcd-=dt;drive(dt,wx,wz,mag,dash>0?12.5:own===P?7.5:8.2,dash>0?70:19,5.5);
    {const o={x:P.p.x,z:P.p.z,vx:P.v.x,vz:P.v.z};wallR(o,.45,.1);P.p.x=o.x;P.p.z=o.z;P.v.x=o.vx;P.v.z=o.vz}
    if(own===P){if(jb>0){sp0.ch=0;jb=0;G.arm=true}if(G.arm&&jh)sp0.ch=Math.min(1,sp0.ch+dt*1.5);if(G.arm&&!jh){G.arm=false;swing=1;const back=face[0]<-.35&&P.p.x>-GX+4;if(back)shoot(P,pu.x+face[0]*9,pu.z+face[1]*9,13);else shoot(P,GX+.2,clamp((Math.abs(wz)>.25?Math.sign(wz)*1.02:-Math.sign(gk.z||1)*.7),-1.1,1.1),14+sp0.ch*13);sp0.ch=0}}
    else{G.arm=false;if(jb>0&&dcd<=0&&live&&wait<=0){jb=0;dash=.24;dcd=.95;sfx('dash');burst(P.p.x,.2,P.p.z,['#fff','#cfe8ff'],7,3);const l=mag>.2?[wx/mag,wz/mag]:face;P.v.x=l[0]*12;P.v.z=l[1]*12}}
    // pesce attaccante
    const lv=1+Math.min(.22,me*.045);if(wait<=0){let tx,tz,sp_=6.8*lv;if(own===fo){tx=-GX+1.8;tz=Math.sin(time*1.9)*3.4;const dp=Math.hypot(P.p.x-fo.x,P.p.z-fo.z);if(dp<2.4)tz=fo.z+Math.sign(fo.z-P.p.z||1)*2.5;sp_=5.9*lv;if(fo.x<-6.2||(fo.x<-2&&Math.random()<dt*.35)){fo.sw=1;shoot(fo,-GX-.2,R1(-1.5,1.5),R1(12.5,17)*lv)}}
      else if(own===P){tx=pu.x+.35;tz=pu.z;sp_=6.5*lv}else{tx=pu.x+pu.vx*.28;tz=pu.z+pu.vz*.28}toward(fo,tx,tz,sp_,15,dt)}else toward(fo,fo.x,fo.z,.1,14,dt);
    wallR(fo,.5,.1);{const dx=fo.x-P.p.x,dz=fo.z-P.p.z,d=Math.hypot(dx,dz);if(d<1.05){const q=(1.05-d)/2,l=d||1;fo.x+=dx/l*q;fo.z+=dz/l*q;P.p.x-=dx/l*q;P.p.z-=dz/l*q;if(dash>0){fo.vx=dx/l*9;fo.vz=dz/l*9;if(own===fo){own=null;cool=.12;pu.vx=dx/l*3;pu.vz=dz/l*3+R1(-2,2)}dash=0;shakeK=.15;sfx('wall');burst((fo.x+P.p.x)/2,.9,(fo.z+P.p.z)/2,['#fff','#ffcf5a'],9,4)}}}
    // portieri
    const op1=dt*(3+me*.16);gk.z+=clamp(clamp(pu.z*(pu.x>0?.8:.3)+(pu.vx>6?pu.vz*.1:0),-1.05,1.05)-gk.z,-op1,op1);const mi=dt*3.5;mz+=clamp(clamp(pu.z*(pu.x<0?.85:.3),-1.05,1.05)-mz,-mi,mi);
    // disco
    cool-=dt;steal-=dt;
    if(own){const o=own===P?{x:P.p.x,z:P.p.z,a:face}:{x:fo.x,z:fo.z,a:[Math.sin(fo.ry),Math.cos(fo.ry)]},k=1-Math.exp(-dt*22),wob=Math.sin(time*9)*.13;const nx=o.x+o.a[0]*1-o.a[1]*wob,nz=o.z+o.a[1]*1+o.a[0]*wob;pu.x+=(nx-pu.x)*k;pu.z+=(nz-pu.z)*k;pu.vx=own===P?P.v.x:fo.vx;pu.vz=own===P?P.v.z:fo.vz;wallR(pu,.25,0);
      if(own===P&&steal<=0&&Math.hypot(fo.x-pu.x,fo.z-pu.z)<.72){steal=1.25;if(Math.random()<.42*lv){own=null;cool=.26;pu.vx=R1(-6,-1);pu.vz=R1(-4,4);fo.sw=1;sfx('puck')}}
      else if(own===fo&&steal<=0&&Math.hypot(P.p.x-pu.x,P.p.z-pu.z)<.85){steal=.9;own=P;cool=.2;sfx('puck')}}
    else{const ox=pu.x;pu.x+=pu.vx*dt;pu.z+=pu.vz*dt;const f=Math.exp(-dt*.42);pu.vx*=f;pu.vz*=f;
      for(const s of[1,-1]){const g=s*GX,kx=s*(GX-.75),kz=s>0?gk.z:mz;
        if((ox-kx)*s<=0&&(pu.x-kx)*s>0&&Math.abs(pu.z-kz)<.66){pu.x=kx-s*.12;const v=Math.hypot(pu.vx,pu.vz);pu.vx=-s*v*.42;pu.vz=(pu.z-kz)*7+R1(-2,2);sfx('wall');cool=.08;if(v>9){cheer(w,.4);toast(s>0?'Parata del pesce':'Mimi para!','')}burst(pu.x,.6,pu.z,['#fff'],8,3);if(s>0)gk.sw=1}
        if(!G.after&&(ox-g)*s<=0&&(pu.x-g)*s>0){if(Math.abs(pu.z)<GW-.05){goal(s>0);return}else if(Math.abs(pu.z)<GW+.22){pu.x=g-s*.05;pu.vx*=-.6;sfx('rim')}}
        else if((ox-g)*s>0&&(pu.x-g)*s<=0&&Math.abs(pu.z)<GW+.1&&!G.after){pu.x=ox;pu.vx*=-.4}
        if(G.after&&Math.abs(pu.x)>GX+.55&&Math.abs(pu.z)<GW){pu.vx*=.2;pu.x=Math.sign(pu.x)*(GX+.55)}}
      if(wallR(pu,.2,.72))sfx('wall');
      if(cool<=0&&!G.after&&wait<=0){const a=Math.hypot(P.p.x-pu.x,P.p.z-pu.z),b=Math.hypot(fo.x-pu.x,fo.z-pu.z);if(Math.min(a,b)<1.12){own=a<=b?P:fo;steal=.45;sfx('puck');jb=0}}}
    sp0.own=own};
  G.fb=()=>[clamp(P.p.x*.8+pu.x*.2,-11,8.5),clamp(P.p.z*.75+pu.z*.2,-4.6,4.6)];G.fs=()=>[clamp(P.p.x*.5+pu.x*.5,-7.5,7.5),clamp((P.p.z+pu.z)*.22,-1.5,1.5)];G.cam=[15,.37,12.4,.56];G.look=1.5;
  G.draw=dt=>{swim(fo,time,dt,1.02,own===fo||wait>0?undefined:Math.atan2(pu.x-fo.x,pu.z-fo.z));fo.tool.rotation.y=Math.sin(fo.sw*Math.PI)*1.3;gk.vx=gk.vz=0;swim(gk,time*1.2,dt,.95,Math.atan2(pu.x-gk.x,pu.z-gk.z));gk.g.position.y+=Math.sin(gk.sw*Math.PI)*.3;
    const a=Math.atan2(cam.position.x+GX-.75,cam.position.z-mz);mm.position.set(-GX+.75,Math.abs(Math.sin(time*5))*.05,mz);mm.rotation.y=a;TX.mimi.offset.x=time%3.7<.15?.5:0;
    pk.position.set(pu.x,.06,pu.z);pg.position.set(pu.x,.12,pu.z);pg.material.color.set(own===fo?0xff5a8a:0x4ff0c1);sf(fo.x,fo.z,.4,1.15);sg2(gk.x,gk.z,.3,1.2);sp(pu.x,pu.z,0,.42);sm2(-GX+.75,mz,0,.9);
    aim2.visible=own===P&&!!G.arm;if(aim2.visible){aim2.position.set(pu.x,.03,pu.z);const tz=Math.abs(joyW[1])>.25?Math.sign(joyW[1])*1.02:-Math.sign(gk.z||1)*.7;aim2.rotation.y=-Math.atan2(tz-pu.z,GX-pu.x);aim2.scale.x=1.2+sp0.ch*4.5;aim2.material.color.setHSL(.14-.14*sp0.ch,1,.55)}
    const ga=P.g.rotation.y;rf.material.map=P.m.map;rf.position.set(P.p.x,-.02,P.p.z);rf.rotation.y=ga+P.q.rotation.y;rf.scale.set(P.q.scale.x,-P.q.scale.y*.85,1);rf.visible=P.g.visible};
  G.face=()=>Math.atan2(face[0],face[1]);
  G.bot=()=>({pu,own,fo,gk,me,op,tm,wait});
  return w}

// ================= BASKET =================
function mkBasket(){const w=world('basket','Basket sui tetti'),S=w.s;w.exp=1.06;w.flat=true;w.useCity=true;w.tint='#fff3ea';S.background=new THREE.Color(0x160d24);S.fog=new THREE.Fog(0x1c102c,45,180);lights(w,'#ffe6cf',1.75,[-.4,1,.45],'#cfc4ff','#6a3a66',.75);w.tick.push(t=>tickCity(t));
  const X0=-10,X1=9.4,ZZ=6.6,HX=7.2,HY=3.35,RR=.48,BX=HX+RR+.22;
  const ft=ctex(1536,1024,(g,a,b)=>{const k=a/24,X=x=>(x+12)*k,Z=z=>(z+8)*k;g.fillStyle='#2a2140';g.fillRect(0,0,a,b);g.fillStyle='#c4572c';g.fillRect(X(X0),Z(-ZZ),(X1-X0)*k,ZZ*2*k);for(let i=0;i<5200;i++){g.fillStyle=i%2?'rgba(255,190,140,.08)':'rgba(60,10,10,.1)';g.fillRect(X(X0)+rnd()*(X1-X0)*k,Z(-ZZ)+rnd()*ZZ*2*k,3,3)}g.fillStyle='#3a2a78';g.fillRect(X(3.4),Z(-1.9),(X1-3.4)*k,3.8*k);g.strokeStyle='#fff7ea';g.lineWidth=6;g.strokeRect(X(X0),Z(-ZZ),(X1-X0)*k,ZZ*2*k);g.strokeRect(X(3.4),Z(-1.9),(X1-3.4)*k,3.8*k);g.beginPath();g.arc(X(3.4),Z(0),1.9*k,Math.PI/2,Math.PI*1.5);g.stroke();g.beginPath();g.moveTo(X(X1),Z(-5.9));g.lineTo(X(HX),Z(-5.9));g.arc(X(HX),Z(0),5.9*k,-Math.PI/2,Math.PI/2,true);g.lineTo(X(X1),Z(5.9));g.stroke();g.save();g.translate(X(-5.6),Z(0));g.textAlign='center';g.fillStyle='rgba(255,247,234,.92)';g.font='800 100px '+F;g.fillText('SUPERPEZZ',0,34);g.restore()});ft.anisotropy=8;
  const wt=ctex(256,512,g=>{g.fillStyle='#0d0b16';g.fillRect(0,0,256,512);for(let y=0;y<32;y++)for(let x=0;x<12;x++){const l=rnd();g.fillStyle=l<.42?(l<.3?'#ffc98a':'#8fc6ff'):'#161424';g.fillRect(x*21.3+4,y*16+4,14,9)}},1);wt.repeat.set(2,2);
  const sd=new THREE.MeshStandardMaterial({color:0x222033,emissiveMap:wt,emissive:0xffffff,emissiveIntensity:1,roughness:.35,metalness:.4}),rm=new THREE.MeshStandardMaterial({map:ft,roughness:.62});const bd=new THREE.Mesh(box3(24,44,16).translate(0,-22,0),[sd,sd,rm,rm,sd,sd]);bd.receiveShadow=true;S.add(bd);
  for(const[x,z,a,b]of[[0,8,24,.1],[0,-8,24,.1],[12,0,.1,16],[-12,0,.1,16]]){const e=new THREE.Mesh(box3(a,.1,b),new THREE.MeshBasicMaterial({color:0x4ff0c1,toneMapped:false}));e.position.set(x,.03,z);S.add(e)}
  // grattacieli vicini
  for(let i=0;i<15;i++){const a=i/15*TAU,r=rr(38,62),x=Math.cos(a)*r,z=Math.sin(a)*r-6;if(z>18&&Math.abs(x)<26||x<-22&&Math.abs(z)<18)continue;const h=rr(6,24),k=rr(8,14),t=wt.clone();t.needsUpdate=true;t.repeat.set(2,3);const m=new THREE.Mesh(box3(k,h+60,k),new THREE.MeshStandardMaterial({color:0x1c1a2b,emissiveMap:t,emissive:0xffffff,emissiveIntensity:.8,roughness:.4}));m.position.set(x,h/2-30,z);S.add(m);if(i%3===0)board(w,['PEZZALIHUB','NEXUM','NOWCAST','AGORÀ','OFFICINA 3D'][i/3%5],['#4ff0c1','#ff5ac8','#5ab8ff','#ffcf5a','#ff8a5a'][i/3%5],x*.86,h*.62+3,z*.86+.0,11,Math.atan2(-x,-z))}
  // canestro
  const wh=std('#f4f6fb',{roughness:.3}),mt=std('#3a4052',{metalness:.7,roughness:.35});const pole=[add(w,new THREE.CylinderGeometry(.14,.18,4.6,14).translate(0,2.3,0),mt,10.4,0,0),add(w,box3(2.3,.16,.16),mt,9.3,4.1,0),add(w,box3(.7,1.1,.9).translate(0,.55,0),std('#e8431f'),10.4,0,0)];
  const bt=ctex(256,176,g=>{g.fillStyle='#f7fbff';g.fillRect(0,0,256,176);g.strokeStyle='#e8431f';g.lineWidth=11;g.strokeRect(6,6,244,164);g.strokeRect(88,76,80,62)}),bb=new THREE.Mesh(box3(.09,1.7,2.5),[new THREE.MeshStandardMaterial({color:0xffffff,roughness:.3}),new THREE.MeshStandardMaterial({map:bt,roughness:.25}),wh,wh,wh,wh]);bb.position.set(BX+.05,HY+.62,0);bb.castShadow=true;S.add(bb);
  const rim=add(w,new THREE.TorusGeometry(RR,.035,10,36).rotateX(Math.PI/2),std('#ff5a1e',{roughness:.3,metalness:.3,emissive:0x661a00}),HX,HY,0);add(w,box3(.22,.05,.16),std('#ff5a1e'),HX+RR+.1,HY,0);
  const nV=[],nI=[],NR=6,NS=16;for(let r=0;r<=NR;r++)for(let s=0;s<NS;s++){const a=(s+(r%2)*.5)/NS*TAU,q=RR*(1-.42*Math.pow(r/NR,.7));nV.push(Math.cos(a)*q,-r*.1,Math.sin(a)*q);if(r<NR){const o=r*NS+s,d=(r+1)*NS;nI.push(o,d+s,o,r%2?d+(s+1)%NS:d+(s+NS-1)%NS)}}const ng=new THREE.BufferGeometry();ng.setAttribute('position',new THREE.Float32BufferAttribute(nV,3));ng.setIndex(nI);const nm=new THREE.LineSegments(ng,new THREE.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.9}));nm.position.set(HX,HY,0);S.add(nm);
  for(const k of[-1,1]){const m=new THREE.Mesh(box3(14.4,40,3.4).translate(0,-20.2,0),sd);m.position.set(-1,0,k*9.7);S.add(m)}
  stands(w,-8.6+.0,-8,6,3,std('#33284e',{roughness:.8}));for(const[x,z]of[[-11,-9],[9.5,-9.4],[14,5]])flood(w,x,z,8.5,0xffe2c0);DUST(w,150,0xffb080,.17,26,14);
  const fo=player(w,'#2f86d8',1.85),sf=blobAt(w),sb=blobAt(w);
  const bx=ctex(256,128,g=>{g.fillStyle='#e8762a';g.fillRect(0,0,256,128);for(let i=0;i<1500;i++){g.fillStyle='rgba(120,40,0,.16)';g.fillRect(rnd()*256,rnd()*128,2,2)}g.strokeStyle='#2a1208';g.lineWidth=5;g.beginPath();g.moveTo(0,64);g.lineTo(256,64);for(const x of[0,64,128,192,256]){g.moveTo(x,0);g.lineTo(x,128)}g.stroke()}),BR=.25,bm=add(w,new THREE.SphereGeometry(BR,24,18),new THREE.MeshStandardMaterial({map:bx,roughness:.7})),fire=spr(0xff7a1e,2.4,.8);S.add(fire);
  // barra di tiro accanto al personaggio
  const mc=ctex(48,256,()=>{}),ms=new THREE.Sprite(new THREE.SpriteMaterial({map:mc,transparent:true,depthTest:false,depthWrite:false,fog:false,toneMapped:false}));ms.scale.set(.36,1.92,1);ms.renderOrder=20;S.add(ms);
  const G=w.sport={btn:'Tira',eq:null,help:'Tieni premuto e rilascia sul verde, lontano dal pesce',intro:['Basket sui tetti','60 secondi: rilascia sul verde!']};
  let pts,tm,b,has,ch,up,str,wait,air,scored,nt_,fj,fz,made,shots,loose,lastD;
  const zone=()=>{const d=Math.hypot(HX-P.p.x,P.p.z);return{d,c:clamp(.36+d*.043,.4,.9),h:d>5.9?.062:.085}};
  G.reset=()=>{base(w);pts=0;tm=60;str=0;made=shots=0;P.p.set(-1,0,0);Object.assign(fo,{x:3,z:0,vx:0,vz:0,ry:-Math.PI/2});b={x:0,y:1,z:0,vx:0,vy:0,vz:0};has=true;ch=0;up=1;wait=1.2;air=false;scored=false;nt_=0;fj=0;loose=0;G.arm=false;sfx('whistle')};
  G.score=()=>sc(pts+' punti',undefined,mmss(tm));
  const end=()=>{const best=rec.basket||0,md=pts>=30?'Medaglia d\'oro':pts>=20?'Medaglia d\'argento':pts>=10?'Medaglia di bronzo':'Tempo scaduto';if(pts>best)rec.basket=pts;result(pts>=10,md,pts+' punti, '+made+' canestri su '+shots+(pts>best&&best?'\nNuovo record!':best?'\nRecord: '+Math.max(best,pts):''),Math.round(pts*.8)+2)};
  G.step=(dt,wx,wz,mag)=>{if(wait>0){wait-=dt;wx=wz=mag=0}else{tm-=dt;if(Math.ceil(tm)!==Math.ceil(tm+dt)){G.score();if(tm<=5&&tm>0)sfx('dribble')}if(tm<=0&&(!air||tm<-3))return end()}
    const g=20;if(G.arm){wx*=.25;wz*=.25}drive(dt,wx,wz,mag,has?6.4:7.4,38,30);P.p.x=clamp(P.p.x,X0-.6,X1-1.2);P.p.z=clamp(P.p.z,-ZZ-.4,ZZ+.4);
    if(!P.on){P.v.y-=g*dt;P.p.y+=P.v.y*dt;P.air+=dt;if(P.p.y<=0){P.p.y=0;P.v.y=0;P.on=true;P.air=0;P.sv=-1.8}}
    // difensore
    const dx=HX-P.p.x,dz=-P.p.z,dl=Math.hypot(dx,dz)||1,lv=1+Math.min(.35,pts*.011);if(wait<=0){if(has){const k=G.arm?1:Math.min(1.7,dl*.4);toward(fo,P.p.x+dx/dl*k,P.p.z+dz/dl*k,4.1*lv,13,dt)}else toward(fo,3.6,Math.sin(time)*1.5,3.4,12,dt)}
    fj=Math.max(0,fj-dt*1.7);const fd=Math.hypot(fo.x-P.p.x,fo.z-P.p.z);if(fd<.85){const l=fd||1,q=.85-fd;fo.x+=(fo.x-P.p.x)/l*q;fo.z+=(fo.z-P.p.z)/l*q}
    if(has){
      if(jb>0&&P.on&&wait<=0&&tm>0){jb=0;G.arm=true;ch=0;up=1}
      if(G.arm){ch+=dt*1.12*up;if(ch>=1){ch=1;up=-1}if(ch<=0&&up<0){ch=0;up=1}
        if(!jh){G.arm=false;has=false;air=true;scored=false;loose=0;shots++;const z=zone(),e=ch-z.c,ok=Math.abs(e)<z.h;lastD=z.d;P.v.y=6.4;P.on=false;P.air=0;P.sv=3;P.face=Math.abs(HX-P.p.x)>.3?1:P.face;
          b.x=P.p.x+.35;b.y=2.25;b.z=P.p.z;const blk=fd<1.5&&Math.random()<.7;const T=.62+z.d*.062,er=ok?0:Math.sign(e)*(Math.abs(e)-z.h)*1.15+Math.sign(e)*.035,sd=ok?0:R1(-.05,.05);b.vx=(HX-b.x)/T*(1+er);b.vz=(0-b.z)/T*(1+er)+sd*z.d;b.vy=(HY-b.y+.5*g*T*T)/T*(1+er*.35);
          if(blk){fj=1;b.vx=R1(-5,-2);b.vz=R1(-4,4);b.vy=R1(2,5);sfx('stomp');toast('Stoppata!','Allontanati prima di tirare');str=0;air=false;burst(b.x,b.y,b.z,['#5ab8ff','#fff'],12,4)}else{if(fd<2.6)fj=.8;sfx('jump');if(ok)toast('Perfetto!','')}}}
      if(has){const ph=(time*(mag>.2?3.1:2.3))%1,H_=P.hd,fx=Math.sin(H_),fz=Math.cos(H_),kf=G.arm?.3:.5,kr=G.arm?.22:.5;b.x=P.p.x+fx*kf-fz*kr;b.z=P.p.z+fz*kf+fx*kr;if(G.arm)b.y=1.75+ch*.45;else{b.y=BR+Math.abs(Math.cos(ph*Math.PI))*.85;const lo=ph>.45&&ph<.55;if(lo&&!G.lo)sfx('dribble');G.lo=lo}b.vx=b.vy=b.vz=0}}
    else{loose+=dt;const N=3,h=dt/N;for(let i=0;i<N;i++){const py=b.y;b.vy-=g*h;b.x+=b.vx*h;b.y+=b.vy*h;b.z+=b.vz*h;
        // tabellone
        if(b.x+BR>BX&&b.x<BX+.35&&Math.abs(b.z)<1.25+BR*.6&&b.y>HY-.25&&b.y<HY+1.5&&b.vx>0){b.x=BX-BR;b.vx*=-.62;sfx('wall')}
        // ferro
        const rx=b.x-HX,rl=Math.hypot(rx,b.z)||1e-6,qx=rx/rl*RR,qz=b.z/rl*RR,ex=rx-qx,ey=b.y-HY,ez=b.z-qz,d=Math.hypot(ex,ey,ez);if(d<BR+.03&&d>1e-5){const nx=ex/d,ny=ey/d,nz=ez/d,v=b.vx*nx+b.vy*ny+b.vz*nz,q=BR+.03-d;b.x+=nx*q;b.y+=ny*q;b.z+=nz*q;if(v<0){b.vx-=1.55*v*nx;b.vy-=1.55*v*ny;b.vz-=1.55*v*nz;if(v<-1.5)sfx('rim')}}
        if(!scored&&air&&py>=HY-.05&&b.y<HY-.05&&rl<RR-.06){scored=true;str++;made++;let v=lastD>5.9?3:2;if(str>=3)v++;pts+=v;nt_=1;b.vx*=.25;b.vz*=.25;hud();sfx('swish');sfx('goal');cheer(w,.9);shakeK=.12;toast(str>=3?'In fiamme! +'+v:v===3?'Tripla! +3':'Canestro! +2',str>=3?str+' di fila':'');burst(HX,HY-.3,0,str>=3?['#ff7a1e','#ffd24a','#fff']:['#4ff0c1','#ffcf5a','#fff'],22,5)}
        if(b.y<BR){b.y=BR;if(b.vy<0){if(b.vy<-2)sfx('dribble');b.vy*=-.66;b.vx*=.8;b.vz*=.8}if(air&&!scored){str=0;hud()}air=false}}
      // il pallone torna da solo se si allontana
      if(!air&&loose>.7){const ex=P.p.x-b.x,ez=P.p.z-b.z,d=Math.hypot(ex,ez)||1,k=Math.min(1,dt*5);b.vx+=(ex/d*8-b.vx)*k;b.vz+=(ez/d*8-b.vz)*k}
      if(b.y<-3||Math.abs(b.x)>14||Math.abs(b.z)>11){b.x=P.p.x;b.y=2.5;b.z=P.p.z;b.vx=b.vz=0;air=false}
      if(!air&&P.on&&loose>.35&&Math.hypot(P.p.x-b.x,P.p.z-b.z)<1.05&&b.y<2.4){has=true;jb=0;G.arm=false}}
    nt_=Math.max(0,nt_-dt*2)};
  G.fb=G.fs=()=>[clamp(P.p.x*.6+HX*.32,-5,5.6),P.p.z*.25];G.cam=[12.4,.3,9.8,.34];G.look=1.9;
  G.cut=()=>{const k=cam.position.x>BX+.3;for(const m of bb.material){if(m.transparent!==k){m.transparent=k;m.opacity=k?.28:1;m.depthWrite=!k;m.needsUpdate=true}}pole.forEach(m=>m.visible=!k)};
  const g2=mc.image.getContext('2d');
  G.draw=dt=>{swim(fo,time,dt,1.12+Math.sin(Math.min(1,fj)*Math.PI)*1.35,Math.atan2(P.p.x-fo.x,P.p.z-fo.z));bm.position.set(b.x,b.y,b.z);bm.rotation.x+=dt*(has?3:7);bm.rotation.y+=dt*2;sb(b.x,b.z,b.y,.5);sf(fo.x,fo.z,.5,1.2);fire.visible=str>=2;if(fire.visible){fire.position.copy(bm.position);fire.scale.setScalar(2+Math.sin(time*20)*.4)}
    nm.scale.set(1+nt_*.12*Math.sin(nt_*18),1+Math.sin(nt_*Math.PI)*.45,1);
    ms.visible=G.arm;if(G.arm){const z=zone(),Y=v=>248-v*240;g2.clearRect(0,0,48,256);g2.fillStyle='rgba(8,14,26,.85)';g2.beginPath();g2.roundRect(4,2,40,252,18);g2.fill();g2.fillStyle='#2fe07a';g2.fillRect(9,Y(z.c+z.h),30,z.h*480);g2.fillStyle='#b8ffd4';g2.fillRect(9,Y(z.c+z.h*.35),30,z.h*168);g2.fillStyle='#fff';g2.beginPath();g2.roundRect(3,Y(ch)-5,42,10,5);g2.fill();mc.needsUpdate=true;const a=P.g.rotation.y;ms.position.set(P.p.x-Math.cos(a)*1.05,P.p.y+1.35,P.p.z+Math.sin(a)*1.05)}};
  G.face=()=>!G.arm&&P.on&&Math.hypot(P.v.x,P.v.z)>.7?Math.atan2(P.v.x,P.v.z):Math.atan2(HX-P.p.x,-P.p.z);
  G.bot=()=>({pts,tm,has,ch,zone:zone(),fo,air,arm:G.arm,wait});
  return w}

// ================= TENNIS =================
function mkTennis(){const w=world('tennis','Tennis sulle nuvole'),S=w.s;gT??=grassT();w.exp=.94;w.flat=true;w.tint='#ffffff';S.fog=new THREE.Fog(lin('#a9d8f5'),60,240);dome(w,'#1766c8','#8fd0f7','#e6f6ff','#fff0c0',[-.45,.62,-.65]);lights(w,'#ffeecb',2.2,[-.45,.95,.4],'#bfe0ff','#7a6a3a',.85);
  const CX=10.2,CZ=4.3,NH=1;island(w,0,0,23,-.04);w.isl=[[0,-13.5,5.5,-.04],[-10,-14,5.5,-.04],[10,-14,5.5,-.04],[19,-4,4.5,-.04],[19,5,4.5,-.04],[-19,-6,4,-.04],[4,15,5.5,-.04],[-7,15,5.5,-.04],[13,13.5,5,-.04]];grass(w);
  flora(w,[[-14,-.04,-15.5,1.15],[-9,-.04,-18,1.3],[-3,-.04,-19.5,1.2],[4,-.04,-19,1.35],[10,-.04,-18,1.15],[15.5,-.04,-14.5,1.25],[20.5,-.04,-6,1.1],[21,-.04,2,1.2],[-19,-.04,-10,1]],[[-12,-.04,-12.5,1.2],[-17,-.04,-12,1.1],[13,-.04,-12.8,1.2],[18.4,-.04,-9.6,1.2],[19.5,-.04,-2,1],[18.5,-.04,7,1.1]]);
  const FL=[];S.traverse(o=>{if(o.isInstancedMesh&&(o.geometry===treeG||o.geometry===trunkG||o.geometry===bushG)){const L=[],m=new THREE.Matrix4();for(let i=0;i<o.count;i++){o.getMatrixAt(i,m);L.push([m.clone(),m.elements[12],m.elements[14],1])}FL.push([o,L])}});
  const cutT=()=>{const x=cam.position.x,z=cam.position.z,l=Math.hypot(x,z)||1;for(const[o,L]of FL){let ch=false;L.forEach((q,i)=>{const t=(q[1]*x+q[2]*z)/l,lt=Math.abs(q[1]*z-q[2]*x)/l,k=t>7&&lt<15&&t<l+9?0:1;if(k!==q[3]){q[3]=k;ch=true;const m=q[0].clone();if(!k)m.scale(new V3(0,0,0));o.setMatrixAt(i,m)}});if(ch)o.instanceMatrix.needsUpdate=true}};
  clouds(w,18,-34,80);peaks(w,16,0xdcecff);
  const tt=ctex(1536,900,(g,a,b)=>{const k=a/30,X=x=>(x+15)*k,Z=z=>(z+8.79)*k;g.fillStyle='#2f7a5c';g.fillRect(0,0,a,b);g.fillStyle='#c8683c';g.fillRect(X(-CX-2.6),Z(-CZ-2.2),(CX+2.6)*2*k,(CZ+2.2)*2*k);for(let i=0;i<9000;i++){g.fillStyle=i%2?'rgba(255,200,150,.1)':'rgba(90,25,5,.1)';g.fillRect(rnd()*a,rnd()*b,3,2)}g.strokeStyle='#fffaf0';g.lineWidth=6;const L=(x,z,x2,z2)=>{g.beginPath();g.moveTo(X(x),Z(z));g.lineTo(X(x2),Z(z2));g.stroke()};g.strokeRect(X(-CX),Z(-CZ),CX*2*k,CZ*2*k);L(-CX,-CZ+.65,CX,-CZ+.65);L(-CX,CZ-.65,CX,CZ-.65);L(-5.5,-CZ+.65,-5.5,CZ-.65);L(5.5,-CZ+.65,5.5,CZ-.65);L(-5.5,0,5.5,0)});tt.anisotropy=8;
  const cg=new THREE.Mesh(new THREE.PlaneGeometry(30,17.58).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({map:tt,roughness:.92}));cg.position.y=.02;cg.receiveShadow=true;S.add(cg);
  // rete
  const nt=ctex(64,64,g=>{g.strokeStyle='rgba(15,20,30,.95)';g.lineWidth=4;g.strokeRect(0,0,64,64)},1);nt.repeat.set(70,8);const nb=new THREE.Mesh(new THREE.PlaneGeometry(CZ*2+1.2,NH),new THREE.MeshBasicMaterial({map:nt,transparent:true,side:THREE.DoubleSide}));nb.rotation.y=Math.PI/2;nb.position.y=NH/2;S.add(nb);add(w,box3(.05,.1,CZ*2+1.2),std('#ffffff'),0,NH,0);for(const s of[-1,1])add(w,new THREE.CylinderGeometry(.06,.07,1.12,12).translate(0,.56,0),std('#1f4f3c'),0,0,s*(CZ+.6));
  ['PEZZALIHUB','NEXUM','NOWCAST','AGORÀ'].forEach((n,i)=>board(w,n,['#4ff0c1','#ff5ac8','#5ab8ff','#ffcf5a'][i],-9+i*6,.62,-8.2,4.4));stands(w,-9.6,-11,11,3,std('#3b6f5c',{roughness:.85}));
  // seggiolone con Mimi arbitra
  const um=std('#f4f4f4');for(const[a,b]of[[-.4,-.4],[.4,-.4],[-.4,.4],[.4,.4]])add(w,box3(.08,2,.08).translate(0,1,0),um,a,0,-CZ-1.6+b);add(w,box3(1,.1,1),std('#e8431f'),0,2,-CZ-1.6);const mm=new THREE.Mesh(new THREE.PlaneGeometry(1.3*457/700,1.3).translate(0,.65,0),new THREE.MeshBasicMaterial({map:TX.mimi,transparent:true,alphaTest:.35,toneMapped:false,fog:false,side:THREE.DoubleSide}));TX.mimi.repeat.set(.5,1);mm.position.set(0,2.04,-CZ-1.6);mm.castShadow=true;S.add(mm);
  const fo=player(w,'#ff8a2a',1.75,(()=>{const g=new THREE.Group(),r=racket('#2f6fe0');r.children.forEach(c=>c.position.y-=.08);r.rotation.y=Math.PI/2;g.add(r);g.k=1.5;return g})()),sf=blobAt(w),sb=blobAt(w);
  const bm=add(w,new THREE.SphereGeometry(.13,18,14),std('#d8ff3a',{roughness:.7,emissive:0x3a4a00})),bg2=spr(0xe4ff5a,.9,.5);S.add(bg2);const mark=new THREE.Mesh(new THREE.RingGeometry(.42,.56,36).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0xfff06a,transparent:true,opacity:.9,depthWrite:false,toneMapped:false}));mark.renderOrder=4;S.add(mark);
  const G=w.sport={btn:'Colpisci',eq:'racket',help:'Vai sul cerchio giallo e colpisci quando diventa verde',intro:['Tennis sulle nuvole','Vince chi arriva a 2 game']};
  const g=13;G.cut=cutT;let a,o,ga,go_,srv,b,last,bn,wait,phase,hold,rally,plan;
  const nm=['0','15','30','40'];
  G.reset=()=>{base(w);a=o=ga=go_=0;srv=0;start(1.3);sfx('whistle')};
  G.score=()=>{const t=a>=3&&o>=3?(a===o?'40 pari':a>o?'vantaggio tuo':'vantaggio pesce'):nm[Math.min(3,a)]+' - '+nm[Math.min(3,o)];sc(ga,go_,t)};
  let lato=1;const start=k=>{lato=(a+o)%2?-1:1;G.ts=0;const m=srv===0;P.p.set(m?-CX-.4:-CX-.1,0,lato*(m?1.1:2.5));P.v.set(0,0,0);P.hd=Math.PI/2;Object.assign(fo,{x:m?CX-.1:CX+.4,z:-lato*(m?2.5:1.1),vx:0,vz:0});b={x:0,y:1.2,z:0,vx:0,vy:0,vz:0};phase='serve';wait=k;hold=0;bn=0;rally=0;last=null;G.lk=0;jb=0;hud()};
  // traiettoria che cade nel punto scelto passando sopra la rete
  const send=(by,tx,tz,T)=>{for(let i=0;i<14;i++){const vy=(.13-b.y+.5*g*T*T)/T,vx=(tx-b.x)/T,tn=-b.x/vx,yn=b.y+vy*tn-.5*g*tn*tn;if(tn<0||tn>T||yn>NH+.28){b.vy=vy;b.vx=vx;b.vz=(tz-b.z)/T;break}T+=.06;b.vy=vy;b.vx=vx;b.vz=(tz-b.z)/T}last=by;bn=0;rally++;sfx('hit');burst(b.x,b.y,b.z,['#fff','#e4ff5a'],7,3)};
  const land=()=>{const t=(b.vy+Math.sqrt(Math.max(0,b.vy*b.vy+2*g*(b.y-.13))))/g;return[b.x+b.vx*t,b.z+b.vz*t,t]};
  const point=m=>{if(phase==='end')return;phase='end';m?a++:o++;if(m){cheer(w,.8);P.win=1.3}sfx(m?'goal':'bad');let t=m?'Punto tuo!':'Punto del pesce',s='';if(a>=4&&a-o>=2){ga++;a=o=0;srv^=1;t='Game SuperPezz!';s=ga+' a '+go_}else if(o>=4&&o-a>=2){go_++;a=o=0;srv^=1;t='Game al pesce';s=ga+' a '+go_}else if(rally>7)s=rally+' colpi!';toast(t,s);hud();if(ga>=2||go_>=2){const v=ga>=2;if(v)rec.tennis=(rec.tennis||0)+1;return result(v,v?'Game, set, partita!':'Ha vinto il pesce','Risultato '+ga+' a '+go_+(v&&rec.tennis>1?'\nPartite vinte: '+rec.tennis:''),v?25+(2-go_)*5:4)}wait=1.7};
  G.step=(dt,wx,wz,mag)=>{if(phase==='end'){wait-=dt;if(wait<=0)return start(.5)}
    if(phase==='serve'){wx=0;if(srv===0&&G.ts>0)wz=0}drive(dt,wx,wz,mag,7.4,48,40);P.p.x=clamp(P.p.x,-CX-3.2,-.9);P.p.z=clamp(P.p.z,-CZ-2.2,CZ+2.2);if(phase==='serve'&&srv===0)P.p.z=lato*clamp(P.p.z*lato,.35,CZ-.8);if(!P.on){P.v.y-=20*dt;P.p.y+=P.v.y*dt;P.air+=dt;if(P.p.y<=0){P.p.y=0;P.v.y=0;P.on=true}}
    if(jb>0){G.lk=.3;jb=0}G.lk-=dt;G.alto=Math.max(0,(G.alto||0)-dt);
    if(phase==='serve'){wait-=dt;hold+=dt;if(srv===0){if(G.ts>0){G.ts-=dt;const k=1-Math.max(0,G.ts)/.55;b.x=P.p.x+.35;b.z=P.p.z+.12*k-.3*(1-k);b.y=1.35+Math.sin(Math.min(1,k*.62)*Math.PI/2*1.15)*1.75;
      if(G.ts<=0){swing=1;G.alto=.4;P.v.y=3.4;P.on=false;P.air=0;phase='play';send(P,R1(3.6,5),-lato*clamp(2-lato*joyW[1]*1.4+R1(-.35,.35),.4,3.4),.62)}}
      else{b.x=P.p.x+.4;b.z=P.p.z-.42;b.y=.2+Math.abs(Math.cos(hold*3.2))*.95;if(wait<=0&&(G.lk>0||hold>6)){G.lk=0;G.ts=.55;P.v.set(0,0,0);sfx('dribble')}}}else{b.x=fo.x-.6;b.z=fo.z;b.y=1.3+Math.abs(Math.sin(hold*2.6))*.7;if(wait<=0&&hold>1.7){fo.sw=1;phase='play';send(fo,R1(-5.3,-4),lato*R1(.7,3.2),.95)}}if(phase==='serve')return}
    // pallina
    const px=b.x;b.vy-=g*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;
    if(px*b.x<0&&b.y<NH+.05&&Math.abs(b.z)<CZ+.6){b.x=px;b.vx*=-.12;b.vz*=.3;sfx('wall')}
    if(b.y<.13&&b.vy<0){b.y=.13;b.vy*=-.76;b.vx*=.8;b.vz*=.8;sfx('dribble');burst(b.x,.1,b.z,['#e8a07a'],4,1.4);if(phase==='play'){const mine=b.x<0,out=Math.abs(b.x)>CX+.12||Math.abs(b.z)>CZ+.12;bn++;if(bn===1){if(last===P){if(mine||out){if(out&&!mine)toast('Fuori!','');return point(false)}}else if(!mine||out)return point(true)}else return point(last===P)}}
    if(phase!=='play')return;
    // colpo di SuperPezz
    if(last!==P&&G.lk>0&&Math.hypot(b.x-P.p.x,b.z-P.p.z)<1.95&&b.y<3){G.lk=0;swing=1;P.face=1;const sm=b.y>1.9;if(sm){P.v.y=5;P.on=false;P.air=0;P.sv=3}const tz=Math.abs(wz)>.2?clamp(wz*3.7,-3.7,3.7):clamp(-fo.z*.6+R1(-.8,.8),-3,3),tx=wx<-.4?4:wx>.4?9.2:7.6;send(P,tx+R1(-.4,.4),tz+R1(-.2,.2),sm?.62:.92+(7+tx*-.0)*.01);shakeK=sm?.18:.06;if(sm)toast('Schiacciata!','')}
    // pesce
    const lv=1+Math.min(.25,(ga*2+go_*0+a*.25)*.05);if(last===P){if(!plan||plan.k!==rally){const[lx,lz,lt]=land(),vx=b.vx*.8;plan={k:rally,x:clamp(lx+vx*.5,1.5,CX+2.6),z:lz+b.vz*.8*.5,e:Math.random()}}toward(fo,plan.x,plan.z,5.2*lv,16,dt);
      if(b.x>0&&(bn>=1||b.x>fo.x-.3)&&Math.hypot(b.x-fo.x,b.z-fo.z)<1.35&&b.y<2.9&&b.x>1){fo.sw=1;const bad=plan.e<.13+Math.min(.17,rally*.014);send(fo,bad?(Math.random()<.5?-CX-R1(1,2.4):-7):R1(-8,-5),bad?R1(-5.4,5.4):-Math.sign(P.p.z||1)*R1(-1.2,3.3),R1(1.08,1.28)/lv**.5)}}
    else toward(fo,CX-1.2,clamp(b.z*.25,-1.5,1.5),4.6,14,dt);fo.x=clamp(fo.x,1,CX+3);
    if(Math.abs(b.x)>24||Math.abs(b.z)>14||b.y<-1){point(bn>=1?last===P:last!==P)}};
  G.fb=()=>[clamp(P.p.x*.35-2.2,-6.5,-2),P.p.z*.35];G.fs=()=>[P.p.x*.1+.6,.3];G.cam=[15.6,.44,14.2,.46];G.look=1;
  G.draw=dt=>{swim(fo,time,dt,1.12,Math.atan2(b.x-fo.x,b.z-fo.z)*1);fo.tool.rotation.x=.75+(fo.sw>.7?-(1-fo.sw)*3.6:-Math.sin(fo.sw/.7*Math.PI/2)*1.08+Math.sin(fo.sw/.7*Math.PI)*1.3);bm.position.set(b.x,b.y,b.z);bg2.position.copy(bm.position);sb(b.x,b.z,b.y,.34,.05);sf(fo.x,fo.z,.5,1.15,.05);mm.rotation.y=Math.atan2(cam.position.x,cam.position.z+CZ+1.6);TX.mimi.offset.x=time%3.1<.15?.5:0;
    mark.visible=phase==='play'&&last===fo;if(mark.visible){let x,z;if(bn===0){const[lx,lz]=land();x=lx+b.vx*.8*.34;z=lz+b.vz*.8*.34}else{x=b.x+b.vx*.2;z=b.z+b.vz*.2}mark.position.set(Math.min(x,-1),.05,z);mark.scale.setScalar(1.25+Math.sin(time*9)*.12);const n=Math.hypot(b.x-P.p.x,b.z-P.p.z)<1.95;mark.material.color.set(n?0x4ff0c1:0xfff06a)}};
  G.face=()=>swing>0||phase==='serve'?Math.PI/2:Math.atan2(6+Math.max(0,P.v.x)*.6,P.v.z*.75);
  G.bot=()=>({b,last,bn,phase,srv,ga,go_,a,o,fo,mark:mark.visible?[mark.position.x,mark.position.z]:null,wait});
  return w}

// ================= aggancio al motore =================
let shakeK=0;const joyW=[0,0];Object.assign(MK,{hockey:mkHockey,basket:mkBasket,tennis:mkTennis});
const sportStep=dt=>{time+=dt;P.win-=0;jb-=dt;for(const f of W.tick)f(time,dt);mouseStep();let ix=(K.r?1:0)-(K.l?1:0)+joy.x+MS.jx,iz=(K.d?1:0)-(K.u?1:0)+joy.y+MS.jy;const m=Math.hypot(ix,iz);if(m>1){ix/=m;iz/=m}const s=Math.sin(yaw),c=Math.cos(yaw),wx=ix*c+iz*s,wz=-ix*s+iz*c;joyW[0]=wx;joyW[1]=wz;W.sport.step(dt,wx,wz,Math.min(1,m))};
{const st=step_,en=enter,hd=hud,hn=hint;
  step_=dt=>W.sport?sportStep(dt):st(dt);
  hud=()=>{hd();const s=W.sport;$('sc').hidden=!s;document.body.classList.toggle('sport',!!s);if(s){$('hp').hidden=$('gm').hidden=true;s.score()}$('jump').textContent=s?s.btn:'Salta'};
  hint=()=>{hn();if(W&&W.sport){const h=$('hint');h.textContent=W.sport.help+'. V cambia visuale, tasto destro la gira'}};
  enter=id=>{$('res').hidden=true;$('menu').hidden=true;const w=WS[id]??=dress(MK[id]());w.seen=1;if(w.sport){W=w;w.yaw=VW[Math.max(0,vi)][1];w.sport.reset()}en(id);if(w.sport){w.sport.reset();viewSet(vi<0?0:vi,true);toast(...w.sport.intro);setEq(w.sport.eq);if(document.body.classList.contains('touch')&&!rec['v'+id]){rec['v'+id]=1;store.set('sport',rec);setTimeout(()=>W===w&&state==='play'&&!$('toast').matches('.on:hover')&&toast('Come si gioca',w.sport.help+'. Trascina il dito sul campo per girare la vista'),2300)}}else setEq(null);hud()}}
// telecamera degli sport, chiamata da view(): inquadrature pronte piu' rotazione libera
const VW=[['Alle spalle',-Math.PI/2,.4],['Tre quarti',-Math.PI/2+.75,.42],['Di lato',0,.42],['Dall\'alto',-Math.PI/2,1.3],['Di fronte',Math.PI/2,.42]];let vi=store.get('vista',0),vgo=0;
const vname=n=>$('vt').textContent=n;
function viewFree(){vgo=0;vname('Libera');vi=-1}
function viewSet(i,now){vi=(i+VW.length)%VW.length;store.set('vista',vi);vname(VW[vi][0]);zoom=1;if(now){yaw=VW[vi][1];pit=VW[vi][2];vgo=0;camPos=null}else vgo=1.4}
$('vw').onclick=()=>{if(state!=='play'||!W.sport)return;viewSet(vi+1);if(document.body.classList.contains('touch'))toast(VW[vi][0],'')};
addEventListener('keydown',e=>{if(state==='play'&&W.sport&&e.code==='KeyV')viewSet(vi+1)});const QE={q:0,e:0};for(const[n,v]of[['keydown',1],['keyup',0]])addEventListener(n,e=>{if(e.code==='KeyQ')QE.q=v;if(e.code==='KeyE')QE.e=v});
const mix=(a,b,k)=>a+(b-a)*k,turn=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
function sportCam(dt){const G=W.sport,p=port();if(QE.q||QE.e){if(vi>=0)viewFree();yaw+=(QE.e-QE.q)*dt*1.8}
  if(vgo>0){vgo-=dt;const k=1-Math.exp(-dt*6),v=VW[vi];yaw+=turn(yaw,v[1])*k;pit+=(v[2]-pit)*k}
  const sy=Math.sin(yaw),cy=Math.cos(yaw),lat=cy*cy,bk=clamp(-sy*1.35,0,1),B=G.fb(),S=G.fs(),tp=clamp((pit-.75)/.5,0,1),bx=mix(B[0]+1.6,P.p.x+3.4,p?Math.min(1,lat*1.7):.8),fx=mix(mix(S[0],bx,bk),0,tp*.6)-(p?tp*2.2:0),fz=mix(mix(S[1],B[1],bk),0,tp*.6),D=mix(G.cam[2]*(p?1:.8),p?G.cam[0]*1.95:G.cam[0],lat)*(1+tp*(p?.75:.42)+Math.max(0,sy)*(1-lat)*(1-tp)*.3)*zoom,ly=(G.look??.9)*(1-tp);
  tv2.set(fx,ly,fz);tv.set(fx+sy*Math.cos(pit)*D,ly+Math.sin(pit)*D,fz+cy*Math.cos(pit)*D);if(!camPos){camPos=tv.clone();camT.copy(tv2)}else{const f=cdrag||vgo>0||MS.rot||QE.q||QE.e?16:4.5;camPos.lerp(tv,1-Math.exp(-dt*f));camT.lerp(tv2,1-Math.exp(-dt*(f+1)))}
  shakeK=Math.max(0,shakeK-dt);cam.position.copy(camPos);if(!reduce&&shakeK>0){cam.position.x+=Math.sin(time*71)*shakeK*.4;cam.position.y+=Math.sin(time*83)*shakeK*.4}cam.lookAt(camT);if(G.cut)G.cut()}
const sportPose=sp=>P.win>0?'win':!P.on?(P.v.y>1?'up':'down'):W.id==='hockey'?(sp>.8&&Math.hypot(...joyW)>.12?'run':'idle'):W.sport.arm?'idle':sp>.5?'run':'idle';
// menu dei giochi
const GAMES=[['hockey','Hockey su ghiaccio'],['basket','Basket sui tetti'],['tennis','Tennis sulle nuvole'],['bosco','Bosco del Castello'],['citta','Città di Luce'],['luna','Luna'],['vulcano','Isola del Vulcano'],['hub','La piazza']];
let mprev='play';function menu(on){if(on&&state!=='play'&&state!=='fine')return;if(on)mprev=state;$('menu').hidden=!on;if(on){for(const k in K)K[k]=0;jh=0;MS.down=MS.run=false;$('res').hidden=true;state='menu';$('mg').replaceChildren(...GAMES.map(([id,n])=>{const b=document.createElement('button'),t=document.createElement('b'),s=document.createElement('small');b.className='g '+id;t.textContent=n;s.textContent=id==='basket'?(rec.basket?'Record '+rec.basket:'Sport'):rec[id]?'Vinte '+rec[id]:id==='hockey'||id==='tennis'?'Sport':id==='hub'?'Portali e Mimi':done[id]?'Completato':'Mondo';b.append(t,s);b.onclick=()=>{$('menu').hidden=true;go(id)};return b}))}else{state=mprev;if(mprev==='fine')$('res').hidden=false}}
$('mn').onclick=()=>menu($('menu').hidden);for(const id of['mn','vw'])$(id).addEventListener('touchend',e=>{if(!e.cancelable)return;const t=e.changedTouches[0],b=$(id),u=document.elementFromPoint(t.clientX,t.clientY);e.preventDefault();if(u&&b.contains(u))b.click()},{passive:false});$('mx').onclick=()=>menu(false);addEventListener('keydown',e=>{if(e.code==='Escape'&&(state==='menu'||state==='play'))menu(state!=='menu')});
$('again').onclick=()=>{$('res').hidden=true;go(W.id)};$('back').onclick=()=>{$('res').hidden=true;go('hub')};$('home').onclick=()=>(state==='play'||state==='fine')&&go('hub');
boot().then(()=>mkEq()).catch(e=>{console.error(e);$('ld').textContent='Non riesco a caricare il gioco. Ricarica la pagina.'});
