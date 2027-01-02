// ================= livelli 2 e 3: il piazzale e la sala collaudo =================
LOOK.piazzale={th:.93,bl:.16,ray:0,hi:[1.03,1.01,.97],lo:[.97,1,1.04],sat:1.1,con:1.05,env:.7,hemi:1,sky:['#5b9be0','#ffe2b8','#7a7266'],spots:[['#ffe2b0',.5],['#bcd4ff',2.4],['#ffd08a',4.3]]};
LOOK.collaudo={th:.9,bl:.2,ray:0,hi:[1.01,1.01,1.01],lo:[.96,1,1.05],sat:1.08,con:1.06,env:.6,hemi:1,sky:['#5a6c88','#8fa0b8','#3a3f48'],spots:[['#ffffff',.5],['#bcd4ff',2.4],['#ffe6c0',4.3]]};
// un oggetto sta tra SuperPezz e la telecamera?
const davanti=(x,z,r)=>{const c=cam.position,dx=P.p.x-c.x,dz=P.p.z-c.z,l=dx*dx+dz*dz||1,u=cl(((x-c.x)*dx+(z-c.z)*dz)/l,0,.8);return Math.hypot(c.x+dx*u-x,c.z+dz*u-z)<r};
const dolce=k=>{k=cl(k,0,1);return k*k*(3-2*k)};
// attrezzi comuni per costruire un livello
function cantiere(id,o){const S=new THREE.Scene(),p=pezzi(),w={id,s:S,pr:[],tick:[],g:22,exp:1,cose:[],bul:[],olio:[],jets:[],leve:[],gom:[],luce:1,luceT:1,tint:'#ffffff',eq:{a:0,v:0,n:0},eqp:[0,0],H:o.H||12};
  S.background=new THREE.Color(o.cielo);S.fog=new THREE.Fog(lin(o.nebbia),o.f0||50,o.f1||150);
  const he=new THREE.HemisphereLight(lin(o.h1),lin(o.h2),o.hi),d=new THREE.DirectionalLight(lin(o.sole),o.si);d.castShadow=true;d.shadow.mapSize.set(touch?1024:2048,touch?1024:2048);{const c=d.shadow.camera;c.left=c.bottom=-16;c.right=c.top=16;c.near=1;c.far=70}d.shadow.bias=-.0004;d.shadow.normalBias=.04;S.add(he,d,d.target);w.sun=d;w.he=he;w.sd=new V3(...o.dir).normalize();
  const k={S,w,p};
  k.mat=(fn,col,ro=.9,rx=1,rz=1)=>{const t=ctex(512,512,fn);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,rz);return liscio(new THREE.MeshStandardMaterial({map:t,roughness:ro,color:lin(col)}))};
  k.suolo=(m,x,z,sx,sz,y=0)=>{const g=new THREE.PlaneGeometry(sx,sz).rotateX(-Math.PI/2),u=g.attributes.uv,q=g.attributes.position;for(let i=0;i<u.count;i++)u.setXY(i,(q.getX(i)+x)/8,(q.getZ(i)+z)/8);const f=new THREE.Mesh(g,m);f.position.set(x,y,z);f.receiveShadow=true;S.add(f);return f};
  k.muro=(m,x,y,z,sx,sy,sz,col=1)=>{const g=new THREE.BoxGeometry(sx,sy,sz),u=g.attributes.uv,n=g.attributes.normal;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*(Math.abs(n.getX(i))>.5?sz:sx)/4,u.getY(i)*(Math.abs(n.getY(i))>.5?sz:sy)/4);const t=new THREE.Mesh(g,m);t.position.set(x,y+sy/2,z);t.receiveShadow=true;S.add(t);if(col)box(w,x,z,sx,sz,y+sy,sy,{cam:1})};
  k.solid=(q,c,x,y,z,sx,sy,sz,e={})=>{p.b(q,c,x,y,z,sx,sy,sz);return box(w,x,z,sx,sz,y+sy,sy,e)};
  k.cosa=e=>{const s=spr(0xffcf5a,.9,.55);s.position.set(e.sx??e.x,(e.y||0)+(e.h||2.6),e.sz??e.z);S.add(s);e.s=s;w.cose.push(e);return e};w.cosa=k.cosa;
  k.gruppo=(fn,x=0,y=0,z=0)=>{const g=new THREE.Group(),q=pezzi();fn(q,g);q.fine(g);g.position.set(x,y,z);S.add(g);return g};
  k.striscia=(x,z,sx,sz,c='#f2b51f')=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(sx,sz).rotateX(-Math.PI/2),liscio(new THREE.MeshStandardMaterial({color:lin(c),roughness:.75,polygonOffset:true,polygonOffsetFactor:-2})));m.position.set(x,.012,z);m.receiveShadow=true;S.add(m)};
  k.ferro=(x,y,z,sx,sz,b=1)=>{p.b('me','#47576f',x,y-.3,z,sx,.3,sz);if(b)p.b('op','#ffc62b',x,y-.3,z+sz/2+.02,sx,.3,.05);return box(w,x,z,sx,sz,y,.3,{cam:1})};
  k.ring=(x,y,z,sx,sz)=>{const L=Math.max(sx,sz),n=Math.max(1,Math.round(L/1.5));for(let i=0;i<=n;i++){const q=-L/2+i*L/n;p.b('me','#ffc62b',x+(sx>sz?q:0),y,z+(sx>sz?0:q),.07,1.05,.07)}for(const h of[.5,1])p.b('me','#ffc62b',x,y+h,z,sx>sz?sx:.07,.07,sx>sz?.07:sz);box(w,x,z,Math.max(.1,sx),Math.max(.1,sz),y+1.1,1.1)};
  k.pila=(x,z,n)=>{pila(p,x,z,n);cyl(w,x,z,.82,n*.48+.02,n*.48+.02)};
  k.bidone=(x,z,c)=>{p.c('me',c,x,.75,z,.55,1.5);for(const y of[.04,.5,1,1.46])p.c('me','#dbe3ee',x,y,z,.58,.05);cyl(w,x,z,.58,1.5,1.5)};
  k.bulloni=L=>{const bg=(()=>{const q=pezzi();q.put('me',new THREE.CylinderGeometry(.3,.3,.2,6),'#ffc62b',0,.3,0);q.c('me','#ffb01f',0,-.05,0,.14,.6);for(let i=0;i<4;i++)q.put('me',new THREE.TorusGeometry(.145,.025,6,16),'#e09a10',0,-.28+i*.11,0,Math.PI/2);return q.fine(new THREE.Group())})();for(const[x,y,z]of L){const g=bg.clone();g.position.set(x,y,z);g.add(spr(0xffcf5a,1.5,.3));S.add(g);w.bul.push({g,x,y,z,got:0})}};
  k.luci=()=>{for(const q of w.cose){if(q.mimi){q.s.visible=false;continue}const on=!!q.on();q.s.visible=on;if(on){const u=q===vicino?1.35:1;q.s.scale.setScalar(u*(.8+.14*Math.sin(time*3.4)));q.s.material.opacity=q===vicino?.95:.5;if(q.segue)q.segue(q)}}};
  return k}
// piattaforma che si muove e porta con se' chi ci sta sopra
function mobile(w,g,x,z,sx,sz,top,h,e={}){const c=box(w,x,z,sx,sz,top,h,{dx:0,dy:0,dz:0,...e});c.va=(X,T,Z=c.z)=>{c.dx=X-c.x;c.dy=T-c.top;c.dz=Z-c.z;c.x=X;c.z=Z;c.top=T;c.bot=T-h;g.position.set(X,T,Z)};g.position.set(x,top,z);return c}

// ================= livello 2: il piazzale =================
function mkPiazzale(){const k=cantiere('piazzale',{cielo:0x8fc0ee,nebbia:'#e6d9c6',f0:60,f1:190,h1:'#cfe2ff',h2:'#a08c70',hi:.8,sole:'#fff0d0',si:1.15,dir:[.55,1,.5],H:30}),{S,w,p,solid,cosa,muro,striscia}=k;
  // cielo con nuvole e profilo della citta'
  {const t=ctex(1024,512,(g,a,b)=>{const q=g.createLinearGradient(0,0,0,b);q.addColorStop(0,'#3f86d8');q.addColorStop(.36,'#8fc3f0');q.addColorStop(.5,'#ffe4bd');q.addColorStop(1,'#c9b79c');g.fillStyle=q;g.fillRect(0,0,a,b);for(let i=0;i<46;i++){const x=rnd()*a,y=rr(95,205),s=rr(14,40);for(let j=0;j<7;j++){const u=x+rr(-s*1.7,s*1.7),v=y+rr(-s*.18,s*.22),r=rr(s*.4,s*.8),c=g.createRadialGradient(u,v,0,u,v,r);c.addColorStop(0,'#ffffff66');c.addColorStop(1,'#ffffff00');g.fillStyle=c;g.fillRect(u-r,v-r,2*r,2*r)}}});
    const d=new THREE.Mesh(new THREE.SphereGeometry(170,32,20),new THREE.MeshBasicMaterial({map:t,side:THREE.BackSide,fog:false,toneMapped:false}));d.position.z=-20;S.add(d);w.dome=d;
    for(let i=0;i<46;i++){const a=i/46*TAU,r=rr(75,105),h=rr(7,24);if(Math.abs(Math.sin(a))<.16&&Math.cos(a)<0)continue;p.b('op',['#8fa3bd','#9db0c6','#a9b4c4','#b9b0a8'][i%4],Math.sin(a)*r,0,-15+Math.cos(a)*r,rr(7,13),h,rr(7,13))}}
  const asf=k.mat((g,a)=>{g.fillStyle='#8a8c90';g.fillRect(0,0,a,a);for(let i=0;i<5200;i++){g.fillStyle=['#96989c','#7d7f84','#85878b','#a0a2a6'][i%4];g.globalAlpha=.4;const r=rnd()*4+1;g.fillRect(rnd()*a,rnd()*a,r,r)}g.globalAlpha=.3;g.strokeStyle='#55575c';g.lineWidth=2;for(let i=0;i<5;i++){let x=rnd()*a,y=rnd()*a;g.beginPath();g.moveTo(x,y);for(let j=0;j<7;j++)g.lineTo(x+=rr(-50,50),y+=rr(-50,50));g.stroke()}},'#c6c4c2',.92);
  const mat=k.mat((g,a)=>{g.fillStyle='#8d949f';g.fillRect(0,0,a,a);for(let r=0;r<16;r++)for(let i=-1;i<8;i++){g.fillStyle=['#c98b6c','#bf8063','#d09474','#b97a5e'][(r*3+i*5+32)%4];g.fillRect(i*64+(r%2?32:0)+2,r*32+2,60,28)}},'#e8dcd0');
  // terreno: davanti, oltre la vasca, fuori
  k.suolo(asf,0,8.4,64,29.8);k.suolo(asf,0,-58.5,64,80);for(const x of[-22.6,22.6])k.suolo(asf,x,-12.5,18.8,12);
  box(w,0,8.4,64,29.8,0,2.4);box(w,0,-58.5,64,80,0,2.4);box(w,0,-12.5,27,12,-2,1);
  muro(mat,0,0,23.3,27,9,.6);segno(S,[['Officina SuperPezz','#ffc62b']],0,7.2,22.95,Math.PI,8,1.4,{luce:.5});for(let i=0;i<14;i++)p.b('me',i%2?'#7f8da3':'#95a3b8',0,i*.36,22.96,7,.33,.12);
  for(const s of[-1,1]){muro(mat,s*13.3,0,-5,.6,3,57.2,0);p.b('op','#e9e2d6',s*13.3,3,-5,.8,.2,57.2);box(w,s*13.3,-5,.6,57.2,14,16,{cam:1});for(let z=18;z>-27;z-=9){p.c('me','#3c485c',s*12.7,3.4,z,.09,6.8);p.b('me','#3c485c',s*12.2,6.8,z,1.1,.1,.16);p.b('lu','#fff6df',s*11.8,6.7,z,.5,.1,.26)}}
  for(const x of[-3.2,3.2])striscia(x,13.5,.16,14,'#f4f1ea');

  // ---- zona 1: la gru a calamita ----
  const SL=[-8,-4,0,4,8],BZ=4,BH=1.6,COL=['#d8342c','#2f86d8','#ffc62b'];
  for(const x of SL){for(const a of[-1,1]){striscia(x+a*1.7,BZ,.12,3.5);striscia(x,BZ+a*1.7,3.5,.12)}}
  for(const s of[-1,1]){p.b('me','#ffb01f',s*11.3,0,BZ,.6,10,.6);p.b('me','#ffb01f',s*11.3,0,BZ,1.6,.3,2.2);box(w,s*11.3,BZ,.7,.7,10,10)}p.b('me','#ffb01f',0,9.7,BZ,24,.5,.7);for(let x=-10.5;x<11;x+=1.5)p.put('me',new THREE.BoxGeometry(.1,1.1,.1),'#e09a10',x,10.5,BZ,0,0,(x/1.5|0)%2?.75:-.75);p.b('me','#ffb01f',0,10.9,BZ,24,.14,.3);
  const gru=w.gru={i:2,x:0,y:7.5,q:[],su:null},B=w.blocchi=[0,2,4].map((i,n)=>{const g=k.gruppo(q=>{q.b('me',COL[n],0,-BH,0,3.2,BH,3.2);for(const a of[-1,1])for(let j=0;j<7;j++){q.b('me',COL[n],a*1.62,-BH+.15,-1.35+j*.45,.08,BH-.3,.2);q.b('me',COL[n],-1.35+j*.45,-BH+.15,a*1.62,.2,BH-.3,.08)}for(const a of[-1,1])for(const b of[-1,1])q.b('me','#2a3242',a*1.55,-BH,b*1.55,.2,BH+.01,.2);q.b('me','#5d6b80',0,0,0,1.3,.03,1.3)},SL[i],BH,BZ);return{g,i,l:0,c:mobile(w,g,SL[i],BZ,3.24,3.24,BH,BH)}});
  const alt=i=>B.filter(b=>b!==gru.su&&b.i===i).length,cima=i=>B.filter(b=>b!==gru.su&&b.i===i).sort((a,b)=>b.l-a.l)[0];w.alt=alt;
  const car=k.gruppo(q=>{q.b('me','#33435e',0,-.5,0,1.5,.5,1.1);q.c('me','#ffc62b',0,-.1,0,.3,1.2,Math.PI/2)},0,9.7,BZ),fune=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,1,8),MAT.me);fune.geometry=tint(fune.geometry,c=>c.set(0x1d2330));S.add(fune);
  const mag=k.gruppo(q=>{q.c('me','#c9342b',0,.16,0,.85,.32);q.c('me','#dbe3ee',0,.0,0,.9,.1);q.c('me','#33435e',0,.45,0,.25,.4)},0,7.5,BZ);
  const conta=()=>{const h=SL.map((_,i)=>alt(i));w.scala=h.some((v,i)=>v===2&&(h[i-1]===1||h[i+1]===1))?1:0;return w.scala};
  w.tick.push((t,dt)=>{const s=gru.q[0];if(s){const v=s.y!==undefined?'y':'x',d=s[v]-gru[v],m=dt*(v==='x'?4.6:5.2);if(Math.abs(d)<=m){gru[v]=s[v];gru.q.shift();s.f&&s.f()}else gru[v]+=Math.sign(d)*m}
    car.position.x=gru.x;mag.position.set(gru.x,gru.y,BZ);fune.position.set(gru.x,(9.4+gru.y+.5)/2,BZ);fune.scale.y=Math.max(.1,9.4-gru.y-.5);for(const b of B)if(b===gru.su)b.c.va(gru.x,gru.y-.05);else b.c.va(SL[b.i],(b.l+1)*BH)});
  const sposta=d=>{if(gru.q.length)return;const i=cl(gru.i+d,0,4);if(i===gru.i){sfx('no');return}gru.i=i;gru.q.push({x:SL[i]});sfx('ponte')};
  const presa=()=>{if(gru.q.length)return;const i=gru.i;sfx('ponte');if(!gru.su){const b=cima(i);if(!b){sfx('no');nota('Qui non c\'è niente','Porta la calamita sopra un blocco colorato.');return}gru.q.push({y:(b.l+1)*BH+.05,f:()=>{gru.su=b;sfx('leva')}},{y:7.5})}
    else{const b=gru.su,l=alt(i);gru.q.push({y:(l+1)*BH+.05,f:()=>{b.i=i;b.l=l;gru.su=null;sfx('colpo');const gia=w.scala;if(conta()&&!gia){toast('Hai fatto una scala!','Sali sui blocchi e poi sui container');meta()}}},{y:7.5})}};w.sposta=sposta;w.presa=presa;
  solid('me','#33435e',0,0,9.6,6.4,1.1,.9);p.put('me',new THREE.BoxGeometry(6.4,.1,.95),'#ffc62b',0,1.18,9.65,.28);
  [['Calamita a sinistra','#2f86d8','←',-2.2,()=>sposta(-1)],['',  '#d8342c','↕',0,presa],['Calamita a destra','#2aa36b','→',2.2,()=>sposta(1)]].forEach(([t,c,n,x,f])=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(.27,.3,.16,24),new THREE.MeshStandardMaterial({color:lin(c),emissive:lin(c),emissiveIntensity:.35,roughness:.3}));m.position.set(x,1.3,9.75);m.rotation.x=.28;S.add(m);segno(S,[n],x,.55,10.07,0,1.1,.7,{luce:.5});
    cosa({x,z:10.9,r:1.05,h:2.3,sz:9.7,t:()=>t||(gru.su?'Lascia il blocco':'Prendi il blocco'),on:()=>P.p.z>6.5,f:()=>{m.position.y=1.24;setTimeout(()=>m.position.y=1.3,200);f()}})});
  // muro di container
  const cont=(x,y,z,l,c,pr=2.6)=>{p.b('me',c,x,y,z,l-.06,2.38,pr);for(let i=0;i<l/.6-1;i++)for(const a of[-1,1])p.b('me',c,x-l/2+.6+i*.6,y+.15,z+a*pr/2,.26,2.05,.1);for(const a of[-1,1])for(const b of[-1,1])p.b('me','#2a3242',x+a*(l/2-.1),y,z+b*(pr/2-.02),.18,2.4,.18)};
  [['#c9342b','#1b57a8','#2aa36b'],['#e09a10','#d8342c','#1b57a8']].forEach((r,y)=>r.forEach((c,i)=>cont(-8.7+i*8.7,y*2.4,-.5,8.7,c)));box(w,0,-.5,26.4,2.7,4.8,4.8,{cam:1});
  segno(S,[['Un blocco, poi due blocchi vicini:','#ffc62b',.6],['la scala è pronta','#fff',.6]],0,3.6,.9,0,7,1.5,{luce:.4});
  k.pila(-11.6,19,4);k.pila(-10,20.4,3);k.pila(11.4,20,5);k.bidone(11.8,13,'#1b57a8');k.bidone(10.6,13.6,'#c9342b');
  {const a=auto('#2f86d8');a.position.set(-10,0,11);a.rotation.y=.12;S.add(a);box(w,-10,11,2.3,4.9,1.35,1.35);box(w,-10,11.2,1.9,2.2,2.05,.8)}

  // ---- zona 2: la vasca e i pallet ----
  const acq=new THREE.MeshPhysicalMaterial({color:lin('#2f7fa6'),roughness:.08,metalness:.05,clearcoat:1,transparent:true,opacity:.86});acq.onBeforeCompile=s=>{s.uniforms.uT=uT;s.vertexShader='uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n transformed.y+=sin(position.x*1.3+uT*1.6)*.05+sin(position.z*1.7-uT*1.9)*.05;').replace('#include <beginnormal_vertex>','vec3 objectNormal=normalize(vec3(-cos(position.x*1.3+uT*1.6)*.12,1.,-cos(position.z*1.7-uT*1.9)*.14));')};
  const ac=new THREE.Mesh(new THREE.PlaneGeometry(26.4,12,60,30).rotateX(-Math.PI/2),acq);ac.position.set(0,-.55,-12.5);ac.receiveShadow=true;S.add(ac);const fo=new THREE.Mesh(new THREE.PlaneGeometry(26.4,12).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:lin('#123a50')}));fo.position.set(0,-1.9,-12.5);S.add(fo);
  for(const z of[-6.45,-18.55]){p.b('op','#c9ccd2',0,-2,z,26.4,2.06,.3);for(let i=0;i<22;i++)p.b('op',i%2?'#ffc62b':'#23252b',-12.6+i*1.2,.0,z,1.2,.07,.32)}
  w.acqua=p=>p.y<-.95&&p.z<-6&&p.z>-19;
  const pal=(z,f,c)=>{const g=k.gruppo(q=>{q.b('op','#b27a42',0,-.14,0,3.2,.14,3.1);for(const a of[-1.3,0,1.3])q.b('op','#8a5a2c',a,-.34,0,.3,.2,3.1);for(const a of[-1,1])q.c('me',c,a*1.1,-.62,0,.38,3,Math.PI/2)}),b=mobile(w,g,f(0),z,3.2,3.1,.25,.5);w.tick.push(t=>b.va(f(t),.25+Math.sin(t*1.7+z)*.05));return b};
  w.pal=[pal(-8.6,t=>-4-4.6*Math.cos(t*.55),'#d8342c'),pal(-12.5,t=>1.9-5.6*Math.cos(t*.5+.9),'#2f86d8'),pal(-16.4,t=>6*Math.sin(t*.55),'#2aa36b')];
  solid('op','#9aa0a8',-10.2,-2,-12.5,3.2,3.2,3.4);p.b('op','#ffc62b',-10.2,1.2,-12.5,3.24,.04,3.44);
  const bt=k.gruppo(q=>{q.b('me','#23252b',0,0,0,.95,.6,.6);q.b('me','#d8342c',0,.6,0,.97,.1,.62);q.c('me','#dbe3ee',-.28,.78,0,.07,.18);q.c('me','#dbe3ee',.28,.78,0,.07,.18)},-10.4,1.24,-12.5);bt.add(spr(0xffcf5a,2.2,.35));w.tick.push(t=>{bt.visible=!w.bat;bt.rotation.y=t;bt.position.y=1.5+Math.sin(t*2.2)*.1});
  cosa({x:-10.2,y:1.2,z:-12.5,r:1.9,h:1.9,t:()=>'Prendi la batteria',on:()=>!w.bat,f:()=>{w.bat=1;sfx('bullone');burst(-10.4,1.9,-12.5,['#ffc62b','#fff'],12,3);toast('Batteria presa!','Portala al carro attrezzi');meta()}});

  // ---- zona 3: il carro attrezzi e l'autolavaggio ----
  const TX_=7.6,TZ=-23.2;p.b('me','#ffb01f',TX_+2.1,.75,TZ,1.9,1.9,2.2);p.b('lu','#182436',TX_+2.25,1.75,TZ,1.66,.75,2.24);p.b('me','#ffb01f',TX_+2.15,2.6,TZ,1.5,.12,2);p.b('me','#33435e',TX_-.6,.72,TZ,4.4,.28,2.1);p.b('lu','#ffe08a',TX_+2.1,2.72,TZ,.5,.22,1.3);p.b('me','#55617a',TX_-.2,1,TZ,1,1,1);p.b('lu','#d8342c',TX_+.75,1,TZ+.62,.7,.5,.6);for(const x of[-2,-.6,2.2])for(const s of[-1,1]){const r=gomma();r.scale.setScalar(.62);r.position.set(TX_+x,.57,TZ+s*1.02);S.add(r)}box(w,TX_+.3,TZ,6,2.3,1,1);box(w,TX_+2.1,TZ,1.9,2.3,2.7,2);
  const br=k.gruppo(q=>{q.b('me','#ffb01f',0,0,0,.5,7.2,.5);q.c('me','#33435e',0,7.2,0,.34,.6,Math.PI/2)},TX_-.2,1.9,TZ),gancio=new THREE.Mesh(tint(new THREE.CylinderGeometry(.05,.05,1,8),c=>c.set(0x1d2330)),MAT.me);S.add(gancio);
  const cubo=k.gruppo(q=>{for(let i=0;i<3;i++){const c=['#c9342b','#2aa36b','#7d6bd0'][i];q.b('me',c,0,i*1.15,0,4.6-i*.1,1.08,2.1);for(let j=0;j<9;j++)q.put('me',new THREE.BoxGeometry(rr(.5,1),rr(.2,.5),.16),j%3?c:'#8a94a4',rr(-1.8,1.8),i*1.15+rr(.3,.8),j%2?1.06:-1.06,rr(-.3,.3),rr(-.3,.3),rr(-.5,.5));q.b('lu','#182436',rr(-1,1),i*1.15+.5,1.08,1.2,.3,.08)}},0,0,-28),cc=box(w,0,-28,5,2.2,3.45,3.45,{cam:1});w.cubo=0;
  w.tick.push((t,dt)=>{if(w.cubo>0&&w.cubo<1)w.cubo=Math.min(1,w.cubo+dt/2.8);const u=w.cubo,a=dolce(u*2.4),s=dolce((u-.4)*1.7);br.rotation.set(-.62*a,0,1.12*a);const cima_=tv.set(0,7.2,0).applyEuler(br.rotation).add(br.position),cy=s*5.3;cubo.position.y=cy;cc.top=3.45+cy;cc.bot=cy;gancio.visible=a>.9;if(gancio.visible){const q=tv2.set(0,cy+3.4,-28),L=cima_.distanceTo(q);gancio.position.copy(cima_).add(q).multiplyScalar(.5);gancio.scale.y=L;gancio.quaternion.setFromUnitVectors(new V3(0,1,0),q.clone().sub(cima_).normalize())}});
  cosa({x:TX_+.75,z:TZ+2.1,r:1.7,h:2.3,sz:TZ+.9,t:()=>w.bat?'Monta la batteria':'Guarda il carro attrezzi',on:()=>!w.cubo,f:()=>{if(!w.bat){nota('Il carro non parte','La batteria è scarica. Ce n\'è una nuova sull\'isola in mezzo alla vasca.');return}sfx('leva');w.cubo=.001;setTimeout(()=>{sfx('motore');ripresa([-6.5,4.2,-17.6],[1.6,3.6,-27],3.2);toast('Il carro è ripartito!','Libera l\'ingresso dell\'autolavaggio');meta()},350)}});
  // facciata e tunnel
  const pia=k.mat((g,a)=>{g.fillStyle='#dfe9f2';g.fillRect(0,0,a,a);for(let r=0;r<8;r++)for(let c=0;c<8;c++){g.fillStyle=['#f3f8fc','#eaf2f9','#f0f6fb'][(r*3+c)%3];g.fillRect(c*64+2,r*64+2,60,60)}},'#dfeaf4',.35);
  muro(pia,-8.1,0,-28.6,10.2,7,.6);muro(pia,8.1,0,-28.6,10.2,7,.6);muro(pia,0,4.4,-28.6,6,2.6,.6);segno(S,[['Autolavaggio','#fff']],0,5.75,-28.25,0,5.6,1.1,{bg:'#1b7fc4',luce:.5,bordo:'#fff'});
  for(const s of[-1,1]){muro(pia,s*5.3,0,-36.2,.6,6.4,15);for(let z=-31;z>-43;z-=3.6){const f=new THREE.Mesh(new THREE.PlaneGeometry(2.2,1.7),new THREE.MeshBasicMaterial({color:lin('#bfe2fa')}));f.position.set(s*4.98,3.1,z);f.rotation.y=-s*Math.PI/2;S.add(f);p.b('op','#1b7fc4',s*4.97,2.15,z,.08,.12,2.4);p.b('op','#1b7fc4',s*4.97,3.95,z,.08,.12,2.4)}}
  p.b('op','#cfdbe6',0,6.4,-36.2,11.2,.3,15);w.copre=q=>q.z<-28.3&&q.z>-43.7?5.9:30;for(let z=-31.5;z>-43;z-=3.5){p.b('me','#55617a',0,6.1,z,10,.2,.3);p.b('lu','#ffffff',0,6.02,z-1.7,3,.08,.3)}
  for(const s of[-1,1])muro(pia,s*9.45,0,-43.7,7.7,7,.6);
  w.luT=new THREE.PointLight(lin('#dff1ff'),.9,17,1.5);w.luT.position.set(0,5.4,-35.5);S.add(w.luT);
  w.spaz=[[-31.6,1.15,0,'#2f86d8'],[-35.4,1.4,1.7,'#d8342c'],[-39.2,1.65,3.5,'#2aa36b']].map(([z,v,f,c])=>{const g=k.gruppo(q=>{q.c('me','#dbe3ee',0,2.1,0,.16,4.2);for(let y=0;y<15;y++)for(let i=0;i<9;i++){const a=i/9*TAU+y*.35;q.put('op',new THREE.BoxGeometry(.16,.2,.78),y%4===3?'#ffffff':c,Math.sin(a)*.5,.3+y*.25,Math.cos(a)*.5,0,a)}},0,0,z);p.b('me','#33435e',0,4.5,z,10,.22,.34);return{g,z,v,f,x:0}});
  w.tick.push((t,dt)=>{for(const q of w.spaz){q.x=Math.sin(t*q.v+q.f)*3.4;q.g.position.x=q.x;q.g.rotation.y+=dt*6}});
  w.tappi=()=>{for(const q of w.spaz)q.g.visible=!davanti(q.x,q.z,1.5);mag.visible=!(davanti(gru.x,BZ,1.6)&&cam.position.y>gru.y-2)};
  w.danni=p=>{for(const q of w.spaz)if(Math.hypot(p.x-q.x,p.z-q.z)<1.2&&p.y<4)return[q.x,q.z];return null};
  sbuffo(w,-2.4,0,-33.5,2.8,1.1,0,'#1b7fc4');sbuffo(w,2.4,0,-37.3,2.8,1.1,1.4,'#1b7fc4');
  for(const[x,z,r]of[[1.6,-33.3,1.3],[-1.9,-37.2,1.3]]){const g=new THREE.Group();for(let i=0;i<26;i++){const a=rnd()*TAU,q=Math.sqrt(rnd())*r,s=rr(.12,.3),m=new THREE.Mesh(new THREE.SphereGeometry(s,10,8),w.schM??=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.25,transparent:true,opacity:.9}));m.scale.y=.45;m.position.set(Math.cos(a)*q,.02,Math.sin(a)*q);g.add(m)}g.position.set(x,0,z);S.add(g);w.olio.push({x,z,r})}
  // fuori: la sala collaudo che ti aspetta
  for(let i=0;i<5;i++)striscia(-4+i*2,-46.5,1.1,2.4,'#f4f1ea');muro(pia,-9.5,0,-66,13,9,.6,0);muro(pia,9.5,0,-66,13,9,.6,0);muro(pia,0,6,-66,6,3,.6,0);segno(S,[['Sala collaudo','#fff']],0,7.5,-65.6,0,7,1.3,{bg:'#d8342c',luce:.5});{const f=new THREE.Mesh(new THREE.PlaneGeometry(6,6),new THREE.MeshBasicMaterial({color:lin('#fff3d2')}));f.position.set(0,3,-65.9);S.add(f)}
  for(const s of[-1,1]){p.b('op','#3f8f4f',s*9,0,-57,5,.9,1.2);p.b('op','#3f8f4f',s*13.5,0,-52,1.2,.9,9)}
  k.pila(-11.8,-21,3);k.pila(-10.2,-20.4,1);k.bidone(-12,-25,'#2aa36b');
  for(const[x,z]of[[-4.6,-20.4],[4.3,-20.4]]){p.put('op',new THREE.ConeGeometry(.3,.9,18),'#ff7a2a',x,.5,z);p.b('op','#ff7a2a',x,0,z,.7,.07,.7);p.c('op','#fff',x,.55,z,.17,.16,0,0,.12)}

  w.mimi=miao(w);Object.assign(w.gatto,{x:1.9,y:0,z:14.6});
  k.bulloni([[-11.8,1.1,16],[8,2.8,20],[-10,3.3,11],[-11.5,6,-.5],[11.5,6,-.5],[11.6,1.1,-5],[-10.2,2.9,-11.5],[11,1.2,-20.2],[-8.6,1.1,-26.6],[-3.6,1.1,-30],[3.6,1.1,-41]]);
  p.fine(S);
  w.agg=dt=>{k.luci()};
  w.zone=[[0,0,15.5],[0,4.8,-.5],[0,0,-20.4],[0,0,-30]];w.zi=q=>q.z>.9?0:q.z>-18.6?1:q.z>-28.9?2:3;
  w.meta=()=>!w.scala&&P.p.z>.9&&P.p.y<4?['Fai una scala con la gru',[0,10.9]]:P.p.z>.9?['Sali sui container',(()=>{const h=SL.map((_,i)=>alt(i)),i=h.findIndex((v,i)=>v===1&&(h[i-1]===2||h[i+1]===2)),j=h[i-1]===2?i-1:i+1;return P.p.y<1?[SL[i],BZ]:P.p.y<2.5?[SL[j],BZ]:[P.p.x,-.5]})()]:!w.bat?['Prendi la batteria sull\'isola',[-10.2,-12.5]]:!w.cubo?['Porta la batteria al carro attrezzi',P.p.z>-18.6?[w.pal[2].x,-16.4]:[8.35,-21]]:['Attraversa l\'autolavaggio',P.p.z>-28?[0,-30]:[0,-51]];
  w.uscita=()=>w.cubo>=1&&P.p.z<-49;
  w.camlim=q=>{q.x=cl(q.x,-12.5,12.5);q.z=Math.min(22.5,q.z);if(P.p.z<-28.6&&P.p.z>-44){q.x=cl(q.x,-4.7,4.7);if(q.y>4.2&&q.z>-29.3)q.z=-29.3}};
  w.tit=t=>[[-5+Math.sin(t*.14)*1.2,6.6,15],[1,2.8,-2]];
  w.dice=()=>P.p.z>.9?0:!w.bat?1:!w.cubo?2:3;w.dicono=[['Serve una scala: un blocco da solo e accanto una pila di due.','Prendi il blocco a destra e mettilo su quello al centro. Poi avvicina l\'altro.'],['Guarda i pallet: aspetta quello rosso a sinistra, poi salta sull\'isola.','Io l\'acqua la evito volentieri!'],['Il carro attrezzi è il camion giallo, in fondo a destra.'],['Le spazzole vanno avanti e indietro: passa quando si allontanano.','Attento alla schiuma, si scivola.']];
  w.avvio=['Il piazzale','Trova la strada per la sala collaudo'];return w}

// ================= livello 3: la sala collaudo =================
function mkCollaudo(){const k=cantiere('collaudo',{cielo:0x1b2436,nebbia:'#aebccd',f0:45,f1:130,h1:'#eef4ff',h2:'#7f8896',hi:.72,sole:'#ffffff',si:.85,dir:[.35,1,.45],H:12}),{S,w,p,solid,cosa,muro,striscia}=k;
  const pav=k.mat((g,a)=>{g.fillStyle='#b9c3cf';g.fillRect(0,0,a,a);for(let i=0;i<2600;i++){g.fillStyle=i%2?'#c2ccd7':'#b0bac6';g.globalAlpha=.4;const r=rnd()*6+1;g.fillRect(rnd()*a,rnd()*a,r,r)}g.globalAlpha=1;g.strokeStyle='#98a4b2';g.lineWidth=4;g.strokeRect(0,0,a,a);g.strokeRect(0,0,a/2,a);g.strokeRect(0,0,a,a/2)},'#b9bfc8',.32);
  const par=k.mat((g,a)=>{g.fillStyle='#c6d0dc';g.fillRect(0,0,a,a);for(let i=0;i<4;i++){g.fillStyle=i%2?'#dde5ee':'#d5dee8';g.fillRect(i*128+3,0,122,a)}g.fillStyle='#b4c0ce';for(let i=0;i<4;i++)for(const y of[24,488]){g.beginPath();g.arc(i*128+64,y,6,0,7);g.fill()}},'#c9ced6',.6);
  k.suolo(pav,0,-11,26,68);box(w,0,-11,60,110,0,2);
  muro(par,-13.3,0,-11,.6,12,68);muro(par,13.3,0,-11,.6,12,68);muro(par,0,0,23.3,27,12,.6);
  muro(par,-8.25,0,0,9.5,12,.6);muro(par,8.25,0,0,9.5,12,.6);muro(par,0,5,0,7,7,.6);
  muro(par,3.15,0,-20,19.7,12,.6);muro(par,-10,0,-20,6.6,5.9,.6);muro(par,-10,10.4,-20,6.6,1.6,.6);
  muro(par,-9,0,-44.3,8,12,.6);muro(par,9,0,-44.3,8,12,.6);muro(par,0,6,-44.3,10,6,.6);
  for(const s of[-1,1]){p.b('op','#d8342c',s*12.97,1.1,-11,.08,.5,68);p.b('op','#1d2c48',s*12.96,0,-11,.1,1.1,68);for(const z of[18,8,-4,-12,-26,-34,-42])p.b('op','#5b6b84',s*12.75,0,z,.5,12,.5)}
  for(let z=18;z>-44;z-=8)p.b('op','#5b6b84',0,11.2,z,26,.3,.35);{const t=new THREE.Mesh(new THREE.PlaneGeometry(26,68).rotateX(Math.PI/2),new THREE.MeshStandardMaterial({color:lin('#8895a8'),roughness:.9}));t.position.set(0,12,-11);S.add(t)}
  {const nG=[];for(let z=18;z>-42;z-=6)for(const x of[-6.5,6.5]){const g=new THREE.BoxGeometry(.34,.1,3.6);g.translate(x,10.6,z);nG.push(g);p.b('me','#55617a',x,10.66,z,.56,.12,3.9)}S.add(new THREE.Mesh(merge(nG),new THREE.MeshBasicMaterial({color:new THREE.Color(1.3,1.3,1.25)})))}
  w.l1=new THREE.PointLight(lin('#e8f0ff'),.8,24,1.6);S.add(w.l1);

  // ---- zona 1: il laser e gli specchi ----
  const LY=1.55,RX=12.62;segno(S,[['Porta il raggio rosso','#ffc62b',.6],['fino al bersaglio','#fff',.6]],0,6.9,.34,0,6.6,1.9,{luce:.5});
  p.b('me','#33435e',-12.5,.9,12,.7,1.3,1.2);p.c('me','#d8342c',-12.05,LY,12,.24,.5,0,Math.PI/2);p.b('me','#ffc62b',-12.5,2.2,12,.72,.1,1.22);box(w,-12.5,12,.8,1.3,2.3,2.3);
  const SP=w.specchi=[[-5,12,3],[7,12,1],[7,5,0],[-7,5,2]].map(([x,z,o])=>{p.c('me','#33435e',x,.5,z,.48,1);p.c('me','#ffc62b',x,1,z,.52,.08);for(let i=0;i<8;i++){const a=i/8*TAU;p.put('op',new THREE.BoxGeometry(.5,.02,.07),'#ffc62b',x+Math.cos(a)*.95,.012,z+Math.sin(a)*.95,0,-a)}
    const g=k.gruppo(q=>{q.b('me','#1b57a8',0,-.62,0,1.66,1.24,.12);q.c('me','#33435e',0,-.7,0,.1,.4)},x,LY+.1,z);for(const s of[-1,1]){const m=new THREE.Mesh(new THREE.PlaneGeometry(1.48,1.06),w.spM??=new THREE.MeshStandardMaterial({color:lin('#dff0ff'),metalness:.95,roughness:.06,emissive:lin('#7fa9cf'),emissiveIntensity:.28}));m.position.z=s*.1;m.rotation.y=s<0?Math.PI:0;g.add(m)}
    cyl(w,x,z,.62,2.2,2.2);const m={x,z,o,a:-o*Math.PI/4,g};cosa({x,z,r:1.75,h:3,t:()=>'Gira lo specchio',on:()=>!w.laser,f:()=>{m.o=(m.o+1)%4;m.a-=Math.PI/4;sfx('leva');setTimeout(traccia,260)}});g.rotation.y=m.a;return m});
  const rM=new THREE.MeshBasicMaterial({color:new THREE.Color(1.6,.16,.1),toneMapped:false}),hM=new THREE.MeshBasicMaterial({color:0xff3a22,transparent:true,opacity:.22,depthWrite:false,blending:THREE.AdditiveBlending}),RG=[...Array(7)].map(()=>{const a=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,1,8).rotateZ(Math.PI/2),rM),b=new THREE.Mesh(new THREE.CylinderGeometry(.13,.13,1,10).rotateZ(Math.PI/2),hM),g=new THREE.Group();g.add(a,b);S.add(g);return g}),pu=spr(0xff5a3a,1.3,.9);S.add(pu);
  const BX=-7;p.c('me','#33435e',BX,LY,.42,.95,.24,Math.PI/2);p.c('me','#dbe3ee',BX,LY,.5,.72,.2,Math.PI/2);const bm=new THREE.MeshBasicMaterial({color:0x5a1512}),be=new THREE.Mesh(new THREE.CircleGeometry(.42,28),bm);be.position.set(BX,LY,.62);S.add(be);
  function traccia(){let x=-11.8,z=12,dx=1,dz=0,n=0,ok=0,da=null;RG.forEach(g=>g.visible=false);while(n<7){let t=dx>0?RX-x:dx<0?x+RX:dz<0?z-.6:22.9-z,m=null;for(const s of SP){if(s===da)continue;const u=(s.x-x)*dx+(s.z-z)*dz;if(u>.05&&u<t&&Math.abs((s.x-x)*dz)+Math.abs((s.z-z)*dx)<.1){t=u;m=s}}
      const g=RG[n++],X=x+dx*t,Z=z+dz*t;g.visible=true;g.position.set((x+X)/2,LY,(z+Z)/2);g.rotation.y=dx?0:Math.PI/2;g.scale.x=Math.max(.01,t);x=X;z=Z;if(!m){ok=dz<0&&Math.abs(x-BX)<.3;break}const a=m.o*Math.PI/4,lx=Math.cos(a),lz=Math.sin(a),q=2*(dx*lx+dz*lz),ex=Math.round(q*lx-dx),ez=Math.round(q*lz-dz);if(ex===-dx&&ez===-dz)break;dx=ex;dz=ez;da=m}
    pu.position.set(x,LY,z+(dz<0&&ok?.05:0));if(ok&&!w.laser){w.laser=1;bm.color.set(0x45ff8a);sfx('accendi');setTimeout(()=>{w.can1.su=1;sfx('saracinesca');ripresa([2.5,3.4,10],[0,2.6,0],2.9);toast('Bersaglio centrato!','La porta si apre');meta()},650)}}
  traccia();w.traccia=traccia;w.tick.push((t,dt)=>{for(const s of SP)s.g.rotation.y+=(s.a-s.g.rotation.y)*Math.min(1,dt*12);pu.material.opacity=.7+.25*Math.sin(t*17)});
  w.can1=saracinesca(w,0,0,7,5);k.pila(-11.6,19.6,4);k.pila(11.5,19.8,3);k.pila(10,20.9,1);k.bidone(11.9,1.6,'#2aa36b');

  // ---- zona 2: la ruota gigante e le presse ----
  const WX=6.2,WY=4.6,WZ=-9.5,RR=3.55;const ru=k.gruppo(q=>{const t=new THREE.TorusGeometry(RR,.2,12,56);q.put('me',t,'#ffb01f',0,0,-1.5);q.put('me',t,'#ffb01f',0,0,1.5);for(let i=0;i<4;i++){const a=i/4*TAU+Math.PI/4;for(const s of[-1,1])q.put('me',new THREE.BoxGeometry(.18,RR*2,.14),'#e09a10',0,0,s*1.5,0,0,a)}q.c('me','#33435e',0,0,0,.5,3.5,Math.PI/2);q.c('me','#d8342c',0,0,1.85,.34,.3,Math.PI/2)},WX,WY,WZ);
  for(const s of[-1,1])for(const a of[-1,1])p.put('me',new THREE.BoxGeometry(.3,5.1,.3),'#47576f',WX+a*.95,2.35,WZ+s*1.95,0,0,a*.38);
  w.cab=[0,1,2,3].map(i=>{const g=k.gruppo(q=>{q.b('me','#1b57a8',0,-.28,0,2.3,.28,2.5);q.b('me','#7d8ca3',0,0,0,2.1,.02,2.3);for(const a of[-1,1])q.b('op','#ffc62b',0,-.24,a*1.27,2.32,.16,.05)});return{f:i/4*TAU,c:mobile(w,g,WX,WZ,2.3,2.5,1,.28)}});
  w.tick.push(t=>{const a=t*.42;ru.rotation.z=-a;for(const q of w.cab){const b=a+q.f;q.c.va(WX-Math.sin(b)*RR,WY-Math.cos(b)*RR)}});
  k.ferro(-5.9,6.5,WZ,14,5.2);k.ring(-3.5,6.5,WZ+2.6,9,0);k.ring(-2.9,6.5,WZ-2.6,7.8,0);k.ferro(-10.1,6.5,-19.3,5.8,14.4,0);k.ring(-7.15,6.5,-15.9,0,7.4);k.ferro(-10.1,6.5,-6.6,5.8,.8);k.ring(-10.1,6.5,-6.2,5.8,0);
  for(const[x,z]of[[.6,-7.3],[.6,-11.7],[-7.3,-7.3],[-7.3,-18.6]]){p.b('me','#47576f',x,0,z,.3,6.2,.3);box(w,x,z,.3,.3,6.2,6.2)}
  w.presse=[[-13.6,0],[-16.4,1.1],[-22.6,2.1]].map(([z,f],i)=>{const g=k.gruppo(q=>{q.b('me','#d8342c',0,0,0,5,.9,1.5);for(let j=0;j<6;j++)q.b('op',j%2?'#ffc62b':'#23252b',-2.08+j*.83,0,.76,.83,.3,.04);for(const a of[-1.5,1.5])q.c('me','#dbe3ee',a,2.9,0,.2,4)},-10.1,9.3,z);p.b('me','#33435e',-10.1,10.6,z,5.4,.7,1.9);const s=new THREE.Mesh(new THREE.PlaneGeometry(5,1.6).rotateX(-Math.PI/2),liscio(new THREE.MeshStandardMaterial({color:lin('#c9342b'),roughness:.7})));s.position.set(-10.1,6.512,z);s.receiveShadow=true;S.add(s);return{g,z,f,y:9.3,v:0}});
  w.tick.push(t=>{for(const q of w.presse){const T=3.3,u=(t+q.f)%T,y=u<1.75?9.3+(u>1.35?Math.sin(t*50)*.03:0):u<1.98?mix(9.3,6.56,((u-1.75)/.23)**2):u<2.4?6.56:mix(6.56,9.3,dolce((u-2.4)/.9));if(u>=1.98&&!q.b&&P&&Math.hypot(P.p.x+10.1,P.p.z-q.z)<10&&P.p.y>4)sfx('colpo');q.b=u>=1.98;q.giu=u>=1.75&&u<2.55;q.y=y;q.g.position.y=y}});
  w.tappi=()=>{for(const q of w.presse)q.g.visible=!(P.p.y>5&&(P.p.z-q.z)*(cam.position.z-q.z)<0&&cam.position.x<-6.5&&q.z>P.p.z)};
  w.danni=p=>{for(const q of w.presse)if(q.giu&&p.y>5&&q.y<p.y+1.7&&Math.abs(p.z-q.z)<1&&p.x<-7)return[-10.1,p.z>q.z?q.z-.2:q.z+.2];return null};
  sbuffo(w,-4.2,6.5,WZ+.9,3.1,1.2,.6,'#1b57a8');for(const[x,z,r]of[[-5,-4.5,1.6],[1.6,-15,1.8]])olio(w,x,z,r);
  solid('me','#1b57a8',10.9,0,-17.6,3,1.6,1.6);solid('me','#33435e',-10.8,0,-3.4,2.6,1.3,1.4);k.pila(11.7,-4,4);

  // ---- zona 3: la prova del motore ----
  k.ferro(-10.1,6.5,-27,5.8,1.4);const cassa=(x,z,h)=>{solid('op','#a5713c',x,0,z,2.3,h,2.3);for(let y=0;y<h-.3;y+=1.6)for(const a of[-1,1]){p.b('op','#7d5225',x+a*1.1,y,z+1.17,.16,Math.min(1.6,h-y),.06);p.b('op','#7d5225',x+1.17,y,z+a*1.1,.06,Math.min(1.6,h-y),.16)}};cassa(-11.5,-29.4,3.4);cassa(-11.5,-32.2,1.7);
  for(const x of[-1,1])for(const z of[-37.45,-34.55]){for(const a of[-.33,.33])p.c('me','#9fb0c4',x*.9,.0,z+a,.2,.8,0,Math.PI/2);}for(const s of[-1,1])p.b('op','#ffc62b',s*1.75,0,-36,.16,.1,5.6);
  const au=auto('#d8342c');au.position.set(0,.14,-36);S.add(au);const a1=box(w,0,-36,2.1,4.8,1.45,1.45),a2=box(w,0,-35.8,1.9,2.2,2.1,.8);w.au=au;
  solid('me','#33435e',3.9,0,-34.6,1.5,1.1,.8);p.put('me',new THREE.BoxGeometry(1.5,.1,.86),'#ffc62b',3.9,1.17,-34.55,.3);const bo=new THREE.Mesh(new THREE.CylinderGeometry(.3,.33,.18,24),new THREE.MeshStandardMaterial({color:lin('#d8342c'),emissive:lin('#d8342c'),emissiveIntensity:.5,roughness:.3}));bo.position.set(3.9,1.3,-34.5);bo.rotation.x=.3;S.add(bo);
  p.b('me','#33435e',3.9,1,-35.1,.24,2.2,.24);p.b('me','#1a2439',3.9,3.1,-35.1,3.1,2.5,.2);
  const di=new THREE.Mesh(new THREE.PlaneGeometry(2.9,2.3),new THREE.MeshBasicMaterial({map:ctex(580,460,g=>{g.fillStyle='#0e1a30';g.fillRect(0,0,580,460);const A=v=>Math.PI*(1+v);g.lineWidth=46;for(const[a,b,c]of[[0,.58,'#2c3f5e'],[.58,.82,'#35c46a'],[.82,1,'#d8342c']]){g.strokeStyle=c;g.beginPath();g.arc(290,330,210,A(a),A(b));g.stroke()}g.fillStyle='#eaf4ff';g.beginPath();g.arc(290,330,28,0,7);g.fill();g.font='400 44px '+F;g.textAlign='center';g.fillText('Resta nel verde',290,425)})}));di.position.set(3.9,4.35,-34.98);S.add(di);
  const ago=new THREE.Group(),am=new THREE.Mesh(new THREE.PlaneGeometry(.09,1.05),new THREE.MeshBasicMaterial({color:0xffffff}));am.position.y=.52;ago.add(am);ago.position.set(3.9,3.85,-34.94);S.add(ago);const barra=new THREE.Mesh(new THREE.PlaneGeometry(2.7,.16),new THREE.MeshBasicMaterial({color:0x35c46a}));barra.position.set(3.9,3.19,-34.94);S.add(barra);
  const G=w.giri={v:0,t:0,fatto:0,via:0};w.eqp=[3.9,-33.3];w.eqh=3.4;
  cosa({x:3.9,z:-33.3,r:1.6,h:2.1,sz:-34.5,t:()=>w.eq.v?'Accelera!':'Avvia il motore',on:()=>!G.fatto,f:()=>{bo.position.y=1.24;setTimeout(()=>bo.position.y=1.3,110);if(!w.eq.v){w.eq.v=1;G.v=.12;G.t=0;sfx('motore');chiudi();meta();return}G.v+=.15;sfx('gas')}});
  w.tick.push((t,dt)=>{dt=dt||0;if(w.eq.v&&!G.fatto){G.v=Math.max(0,G.v-dt*(.2+G.v*.3));if(G.v>.96){G.v=.3;G.t=0;sfx('no');nota('Troppo gas!','Premi un po\' più piano.');clearTimeout(equil.t);equil.t=setTimeout(chiudi,1400)}if(G.v>=.58&&G.v<=.82)G.t+=dt;else G.t=Math.max(0,G.t-dt*.35);
      if(G.t>=3){G.fatto=1;w.eq.v=0;chiudi();sfx('si');burst(0,2.4,-36,['#35c46a','#ffc62b','#fff'],20,4);setTimeout(()=>{w.can3.su=1;sfx('saracinesca');ripresa([5.4,3.2,-28.5],[0,2,-44],4.6);toast('Collaudo superato!','L\'auto è pronta: esci con lei');G.via=.001;w.pr.splice(w.pr.indexOf(a1),1);w.pr.splice(w.pr.indexOf(a2),1);meta()},700)}}else if(!G.fatto){G.v=Math.max(0,G.v-dt*.8);G.t=0}
    if(G.via){G.via+=dt;const q=dolce((G.via-1.5)/3.4);au.position.z=-36-q*21.5;au.position.x=q*q*-4.2;au.rotation.y=q*.42;au.position.y=.14*(1-Math.min(1,q*9));for(const r of au.ruote)r.rotation.z-=dt*q*(1-q)*40}
    else for(const r of au.ruote)r.rotateZ(-G.v*dt*22);au.position.y=G.via?au.position.y:.14+(w.eq.v?Math.sin(t*60)*.008*(1+G.v*2):0);
    ago.rotation.z=Math.PI/2-Math.min(1,G.v)*Math.PI;barra.scale.x=Math.max(.001,G.fatto?1:G.t/3);barra.position.x=3.9-1.35*(1-barra.scale.x)});
  w.can3=saracinesca(w,0,-44.3,10,6);k.pila(11.6,-42,5);k.pila(-11.7,-42,4);k.pila(-10,-42.5,2);k.bidone(11.9,-23,'#1b57a8');k.bidone(10.7,-22.4,'#c9342b');solid('op','#a5713c',11.8,1.05,-30,1.3,.14,5);box(w,11.8,-30,1.3,5,1.05,1.05);for(const z of[-32,-28])p.b('me','#c9342b',11.8,0,z,1.1,1.05,.7);
  // fuori: la pista, a giorno fatto
  {const al=new THREE.Mesh(new THREE.PlaneGeometry(90,40),new THREE.MeshBasicMaterial({fog:false,toneMapped:false,map:ctex(512,256,(g,a,b)=>{const q=g.createLinearGradient(0,0,0,b);q.addColorStop(0,'#3f86d8');q.addColorStop(.6,'#a9d4f5');q.addColorStop(.72,'#e8f4fb');g.fillStyle=q;g.fillRect(0,0,a,b);for(let i=0;i<16;i++){const x=rnd()*a,y=rr(40,120);for(let j=0;j<6;j++){const u=x+rr(-26,26),v=y+rr(-4,5),r=rr(7,16),c=g.createRadialGradient(u,v,0,u,v,r);c.addColorStop(0,'#ffffffaa');c.addColorStop(1,'#ffffff00');g.fillStyle=c;g.fillRect(u-r,v-r,2*r,2*r)}}g.fillStyle='#5f9a5c';g.beginPath();g.moveTo(0,196);for(let x=0;x<=512;x+=16)g.lineTo(x,186-Math.sin(x*.024)*10-Math.sin(x*.06)*4);g.lineTo(512,256);g.lineTo(0,256);g.fill()})}));al.position.set(0,8,-82);S.add(al);
    const er=new THREE.Mesh(new THREE.PlaneGeometry(90,40).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({color:lin('#6fa85c'),roughness:.95}));er.position.set(0,-.04,-64.6);er.receiveShadow=true;S.add(er);const pi=new THREE.Mesh(new THREE.PlaneGeometry(15,40).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({color:lin('#8b8f96'),roughness:.9}));pi.position.set(0,-.02,-64.6);pi.receiveShadow=true;S.add(pi);
    for(const s of[-1,1])for(let i=0;i<14;i++)p.b('op',i%2?'#d8342c':'#f6f4ee',s*7.6,0,-46-i*2.4,.5,.14,2.4);for(let i=0;i<12;i++)for(let j=0;j<2;j++)striscia(-5.5+i,-53.5-j*1,1,1,(i+j)%2?'#f6f4ee':'#23252b')}

  w.mimi=miao(w);Object.assign(w.gatto,{x:1.9,y:0,z:14.6});
  k.bulloni([[-11,1.1,16.6],[11,1.1,9],[-11.4,1.1,3],[10.9,2.9,-17.6],[-10.8,2.6,-3.4],[11,1.1,-7],[WX,9.9,WZ],[-1.2,7.6,WZ-1.4],[-11.9,7.6,-7.6],[-11.9,7.6,-25.4],[11.8,2.4,-30],[-6,1.1,-41.5]]);
  p.fine(S);w.agg=dt=>{w.l1.position.set(P.p.x*.5,8.5,P.p.z-3);k.luci()};
  w.zone=[[0,0,15.5],[0,0,-2],[-8.3,6.5,-9.5],[-8,0,-31]];w.zi=q=>q.z>-.3?0:q.z>-20.3&&q.y<6?1:q.y>6&&q.x<1?2:q.z<-20.3?3:1;
  w.meta=()=>{const q=P.p;if(!w.laser)return['Porta il raggio sul bersaglio',(()=>{const g=[0,3,1,1],i=SP.findIndex((s,i)=>s.o!==g[i]);return i<0?[BX,1.5]:[SP[i].x,SP[i].z]})()];if(q.z>-20.3&&q.y<6.2)return['Sali sulla ruota gigante',q.z>-1?[0,-2]:[WX,WZ]];if(q.z>-20.3||q.y>6)return['Passa sotto le presse',q.x>-7.4&&q.z>-12.5?[-9.8,WZ]:[-10.1,-27.2]];if(!G.fatto)return[w.eq.v?'Premi piano e resta nel verde':'Fai la prova del motore',[3.9,-33]];return['Esci sulla pista',Math.abs(q.x)>4&&q.z>-42?[2.5,-42]:[1,-51]]};
  w.uscita=()=>G.fatto&&P.p.z<-49;
  w.camlim=q=>{q.x=cl(q.x,-12.45,12.45);if(P.p.z>-44)q.z=Math.min(22.45,q.z);for(const[z,f]of[[0,Math.abs(q.x)>3.2||q.y>4.8],[-20,q.x>-7||q.y<6.1]])if(f&&Math.abs(q.z-z)<.6)q.z=z+(P.p.z>z?.6:-.6)};
  w.tit=t=>[[-8+Math.sin(t*.14)*1.2,5,15.5],[1,1.8,3]];
  w.dice=()=>!w.laser?0:P.p.z>-20.3&&P.p.y<6?1:P.p.z>-20.3||P.p.y>6?2:!G.fatto?3:4;w.dicono=[['Gli specchi girano. Il raggio deve fare il giro della sala fino al cerchio sulla parete.','Il primo specchio va messo di taglio, così il raggio passa dritto.'],['Salta su una pedana blu quando arriva in basso. In alto scendi a sinistra.'],['Le presse tremano prima di scendere. Passa subito dopo che sono risalite.'],['Premi piano: la lancetta deve restare nel verde.'],['Ce l\'hai fatta! Andiamo sulla pista.']];
  w.avvio=['La sala collaudo','Prepara l\'auto rossa per la pista'];return w}
