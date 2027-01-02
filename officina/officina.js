// ================= l'officina: materiali e pezzi =================
const bladeM=null,leafM=null,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,k)=>a+(b-a)*k;
LOOK.officina={th:.8,bl:.26,ray:0,hi:[1.04,1.01,.96],lo:[.95,.99,1.06],sat:1.1,con:1.06,env:.6,hemi:1,sky:['#23314d','#43506b','#2a2620'],spots:[['#ffe2b0',.5],['#bcd4ff',2.4],['#ffd08a',4.3]]};
const MAT={op:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.8}),me:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.38,metalness:.55}),lu:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.16,metalness:.15})};const liscio=m=>{m.onBeforeCompile=()=>{};return m};for(const k in MAT)liscio(MAT[k]);
// raccoglie tanti pezzi e li unisce in pochi oggetti: resta leggero sul telefono
function pezzi(){const L={op:[],me:[],lu:[]},e=new THREE.Euler(),q=new THREE.Quaternion(),m=new THREE.Matrix4();const o={put(k,g,c,x=0,y=0,z=0,rx=0,ry=0,rz=0){const h=lin(c);m.compose(new V3(x,y,z),q.setFromEuler(e.set(rx,ry,rz)),new V3(1,1,1));g=g.clone().applyMatrix4(m);L[k].push(tint(g,t=>t.copy(h)));return o},
  b:(k,c,x,y,z,sx,sy,sz,ry=0)=>o.put(k,new THREE.BoxGeometry(sx,sy,sz),c,x,y+sy/2,z,0,ry),c:(k,c,x,y,z,r,h,rx=0,rz=0,r2=r,n=20)=>o.put(k,new THREE.CylinderGeometry(r2,r,h,n),c,x,y,z,rx,0,rz),
  fine(g){for(const k in L)if(L[k].length){const t=new THREE.Mesh(merge(L[k]),MAT[k]);t.castShadow=t.receiveShadow=true;g.add(t)}return g}};return o}
const box=(w,x,z,sx,sz,top,h,o={})=>{const p={k:0,x,z,hx:sx/2,hz:sz/2,top,bot:top-h,...o};w.pr.push(p);return p},cyl=(w,x,z,r,top,h,o={})=>{const p={k:1,x,z,r,top,bot:top-h,...o};w.pr.push(p);return p};
// cartello scritto
function segno(w,righe,x,y,z,ry,W_,H_,o={}){const k=170,t=ctex(Math.round(W_*k),Math.round(H_*k),(g,a,b)=>{g.fillStyle=o.bg||'#12264d';g.fillRect(0,0,a,b);if(o.bordo){g.strokeStyle=o.bordo;g.lineWidth=k*.07;g.strokeRect(k*.05,k*.05,a-k*.1,b-k*.1)}g.textAlign=o.sin?'left':'center';g.textBaseline='middle';const n=righe.length;righe.forEach((r,i)=>{const c=[].concat(r);let f=b/n*(c[2]||.62);do{g.font='400 '+f+'px '+F;f*=.96}while(g.measureText(c[0]).width>a-k*.3);g.fillStyle=c[1]||o.fg||'#fff';g.fillText(c[0],o.sin?k*.18:a/2,b/n*(i+.5)+k*.02)})});
  const m=new THREE.Mesh(new THREE.PlaneGeometry(W_,H_),new THREE.MeshStandardMaterial({map:t,roughness:.7,emissive:0xffffff,emissiveMap:t,emissiveIntensity:o.luce??.35}));m.position.set(x,y,z);m.rotation.y=ry;w.add(m);return m}
const GOM=(()=>{const p=pezzi(),T=new THREE.TorusGeometry(.66,.25,14,34);T.scale(1,1,1.05);p.put('op',T,'#23252b');for(let i=0;i<30;i++){const a=i/30*TAU;p.put('op',new THREE.BoxGeometry(.07,.05,.5),'#15171b',Math.cos(a)*.905,Math.sin(a)*.905,0,0,0,a)}
  p.c('me','#c9d2de',0,0,0,.45,.34,Math.PI/2);p.c('me','#5b6675',0,0,0,.33,.37,Math.PI/2);for(let i=0;i<5;i++){const a=i/5*TAU;p.put('me',new THREE.BoxGeometry(.11,.4,.42),'#e6edf5',Math.sin(a)*.22,Math.cos(a)*.22,0,0,0,-a)}p.c('me','#ffc62b',0,0,0,.09,.45,Math.PI/2);return p.fine(new THREE.Group())})();
const gomma=()=>GOM.clone();
function pila(p,x,z,n){for(let i=0;i<n;i++){p.put('op',new THREE.TorusGeometry(.62,.25,10,26),i%2?'#2b2e35':'#212329',x+(i%2)*.05,.25+i*.48,z,Math.PI/2)}}
function auto(col,manca){const g=new THREE.Group(),p=pezzi(),s=new THREE.Shape();s.moveTo(-2.25,.5);s.lineTo(-2.3,1.05);s.quadraticCurveTo(-2.2,1.28,-1.35,1.36);s.lineTo(-.62,2);s.quadraticCurveTo(.1,2.16,1,2);s.lineTo(1.72,1.42);s.quadraticCurveTo(2.3,1.34,2.32,1);s.lineTo(2.28,.5);s.closePath();
  const e=new THREE.ExtrudeGeometry(s,{depth:1.7,bevelEnabled:true,bevelSize:.09,bevelThickness:.1,bevelSegments:3,curveSegments:10});e.translate(0,0,-.85);e.rotateY(-Math.PI/2);p.put('lu',e,col);
  const v=new THREE.Shape();v.moveTo(-1.12,1.42);v.lineTo(-.52,1.92);v.lineTo(.95,1.92);v.lineTo(1.5,1.42);v.closePath();const ve=new THREE.ExtrudeGeometry(v,{depth:1.94,bevelEnabled:false});ve.translate(0,0,-.97);ve.rotateY(-Math.PI/2);p.put('lu',ve,'#182436');p.b('lu',col,0,1.36,.18,1.97,.62,.1);
  p.put('lu',new THREE.BoxGeometry(1.5,.03,.82),'#182436',0,1.75,-1.02,-.72);p.put('lu',new THREE.BoxGeometry(1.5,.03,.8),'#182436',0,1.76,1.42,.68);
  for(const q of[-1,1]){p.b('lu','#fff3c8',q*.66,.94,-2.4,.4,.2,.06);p.b('lu','#c92a22',q*.68,.98,2.4,.36,.18,.06)}p.b('op','#1b1e25',0,.44,0,1.9,.22,4.66);p.b('op','#262a33',0,.66,-2.41,.9,.16,.04);
  p.fine(g);const R_=[];for(const[x,z]of[[-1,-1.45],[1,-1.45],[-1,1.45],[1,1.45]]){const r=gomma();r.scale.setScalar(.6);r.rotation.y=Math.PI/2;r.position.set(x*.9,.54,z);g.add(r);R_.push(r)}if(manca!=null)R_[manca].visible=false;g.ruote=R_;return g}

// ================= costruzione =================
const H_=12,XW=13;
function mkOfficina(){const S=new THREE.Scene(),w={id:'officina',s:S,pr:[],tick:[],g:22,exp:1,cose:[],bul:[],olio:[],jets:[],luce:0,luceT:0,alba:0,albaT:0,tint:'#ffffff'};
  S.background=new THREE.Color(0x0c1220);S.fog=new THREE.Fog(0x141c2e,34,95);
  const he=new THREE.HemisphereLight(lin('#c6d8ff'),lin('#6a5c4c'),.9),d=new THREE.DirectionalLight(lin('#dfe8ff'),1);d.castShadow=true;d.shadow.mapSize.set(touch?1024:2048,touch?1024:2048);{const c=d.shadow.camera;c.left=c.bottom=-16;c.right=c.top=16;c.near=1;c.far=70}d.shadow.bias=-.0004;d.shadow.normalBias=.04;S.add(he,d,d.target);w.sun=d;w.he=he;w.sd=new V3(.38,1,.42).normalize();
  const p=pezzi();
  // ---- pavimento e pareti ----
  const pav=ctex(1024,1024,(g,a)=>{g.fillStyle='#8b8f96';g.fillRect(0,0,a,a);for(let i=0;i<5200;i++){g.fillStyle=['#979ba2','#7f838a','#888c93','#9da1a8'][i%4];g.globalAlpha=.35;const r=rnd()*7+1;g.fillRect(rnd()*a,rnd()*a,r,r)}g.globalAlpha=.16;for(let i=0;i<16;i++){const x=rnd()*a,y=rnd()*a,r=rr(30,110),q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,'#2b2d33');q.addColorStop(1,'#2b2d3300');g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r)}g.globalAlpha=1;g.strokeStyle='#62666e';g.lineWidth=5;for(const k of[0,512]){g.strokeRect(k,-9,512,1100);g.strokeRect(-9,k,1100,512)}});pav.wrapS=pav.wrapT=THREE.RepeatWrapping;pav.repeat.set(3.25,8.5);
  const fl=new THREE.Mesh(new THREE.PlaneGeometry(26,68).rotateX(-Math.PI/2),liscio(new THREE.MeshStandardMaterial({map:pav,roughness:.42,metalness:.05,color:lin('#d0cfd2')})));fl.position.set(0,0,-11);fl.receiveShadow=true;S.add(fl);box(w,0,-11,60,110,0,2);
  const mur=ctex(512,512,(g,a)=>{g.fillStyle='#8d949f';g.fillRect(0,0,a,a);for(let r=0;r<16;r++)for(let k=-1;k<8;k++){g.fillStyle=['#b3bac4','#a6adb8','#adb5bf','#bbc2cb'][(r*3+k*5+32)%4];g.fillRect(k*64+(r%2?32:0)+2,r*32+2,60,28)}}),mm=liscio(new THREE.MeshStandardMaterial({map:mur,roughness:.9,color:lin('#cfc8bd')}));mur.wrapS=mur.wrapT=THREE.RepeatWrapping;
  const muro=(x,y,z,sx,sy,sz,col=1)=>{const g=new THREE.BoxGeometry(sx,sy,sz),u=g.attributes.uv,n=g.attributes.normal;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*(Math.abs(n.getX(i))>.5?sz:sx)/4,u.getY(i)*(Math.abs(n.getY(i))>.5?sz:sy)/4);const m=new THREE.Mesh(g,mm);m.position.set(x,y+sy/2,z);m.receiveShadow=true;S.add(m);if(col)box(w,x,z,sx,sz,y+sy,sy,{cam:1})};
  muro(-XW-.3,0,-11,.6,H_,68);muro(XW+.3,0,-11,.6,H_,68);muro(0,0,23.3,27,H_,.6);
  // prima parete, col cancello
  muro(-8.25,0,6,9.5,H_,.6);muro(8.25,0,6,9.5,H_,.6);muro(0,5,6,7,H_-5,.6);
  // seconda parete: sotto il passaggio di servizio, sopra a destra l'apertura del soppalco
  muro(-9.5,0,-20,7,H_,.6);muro(-.25,0,-20,7.5,H_,.6);muro(-5,4.2,-20,2,H_-4.2,.6);muro(8.25,0,-20,9.5,5.9,.6);muro(8.25,10.6,-20,9.5,1.4,.6);
  // parete di fondo con il portone
  muro(-9,0,-44.3,8,H_,.6);muro(9,0,-44.3,8,H_,.6);muro(0,6,-44.3,10,H_-6,.6);
  // zoccolo colorato, pilastri, travi, tetto
  for(const x of[-1,1]){p.b('op','#1b57a8',x*(XW-.03),0,-11,.08,1.5,68);p.b('op','#ffc62b',x*(XW-.05),1.5,-11,.12,.14,68);for(const z of[18,7,2,-6,-11.4,-22,-33,-41.5])p.b('op','#2b4468',x*(XW-.25),0,z,.5,H_,.5)}
  for(let z=18;z>-44;z-=8){p.b('op','#2b4468',0,H_-.9,z,26,.3,.35);for(let x=-11;x<12;x+=4.4)p.put('op',new THREE.BoxGeometry(.14,1,.14),'#35527c',x,H_-.45,z,0,0,(x/4.4|0)%2?.6:-.6)}
  const te=new THREE.Mesh(new THREE.PlaneGeometry(26,68).rotateX(Math.PI/2),new THREE.MeshStandardMaterial({color:lin('#3a4760'),roughness:.9}));te.position.set(0,H_,-11);S.add(te);
  // finestroni
  const fin=new THREE.MeshBasicMaterial({color:lin('#6f8fc4')});w.fin=fin;for(const x of[-1,1])for(let z=14;z>-42;z-=8){const f=new THREE.Mesh(new THREE.PlaneGeometry(4.4,2.6),fin);f.position.set(x*(XW-.02),9,z);f.rotation.y=-x*Math.PI/2;S.add(f);for(let i=-1;i<=1;i++)p.b('op','#1f3150',x*(XW-.06),7.7,z+i*1.45,.1,2.6,.1);p.b('op','#1f3150',x*(XW-.06),8.95,z,.1,.1,4.4);p.b('op','#1f3150',x*(XW-.08),7.6,z,.16,.14,4.6);p.b('op','#1f3150',x*(XW-.08),10.25,z,.16,.14,4.6)}
  // strisce gialle a terra
  const gia=(x,z,sx,sz)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(sx,sz).rotateX(-Math.PI/2),gM);m.position.set(x,.012,z);m.receiveShadow=true;S.add(m)},gM=new THREE.MeshStandardMaterial({color:lin('#f2b51f'),roughness:.7,polygonOffset:true,polygonOffsetFactor:-2});
  for(const x of[-3.2,3.2])gia(x,13.5,.16,14);
  // neon
  const nM=new THREE.MeshBasicMaterial({color:0x222a38});w.nM=nM;const nG=[];for(let z=18;z>-42;z-=6)for(const x of[-6.5,6.5]){const g=new THREE.BoxGeometry(.28,.1,3.4);g.translate(x,H_-1.5,z);nG.push(g);p.b('me','#55617a',x,H_-1.44,z,.5,.12,3.7);p.b('me','#55617a',x,H_-1.3,z-1,.04,1.3,.04);p.b('me','#55617a',x,H_-1.3,z+1,.04,1.3,.04)}S.add(new THREE.Mesh(merge(nG),nM));
  // due luci che seguono la zona
  w.l1=new THREE.PointLight(lin('#ffd9a0'),0,24,1.6);w.l2=new THREE.PointLight(lin('#ff5a3a'),1.4,16,1.8);w.l2.position.set(0,7,9);S.add(w.l1,w.l2);
  const solid=(k,c,x,y,z,sx,sy,sz,o={})=>{p.b(k,c,x,y,z,sx,sy,sz);return box(w,x,z,sx,sz,y+sy,sy,o)};
  const cosa=(o)=>{const s=spr(0xffcf5a,.9,.55);s.position.set(o.sx??o.x,(o.y||0)+(o.h||2.6),o.sz??o.z);S.add(s);o.s=s;w.cose.push(o);return o};w.cosa=cosa;

  // ================= zona 1: il quadro elettrico =================
  const banco=(x,z,ry,l=4)=>{const s=ry?[1.1,l]:[l,1.1];solid('op','#a5713c',x,1.05,z,s[0],.14,s[1]);box(w,x,z,s[0],s[1],1.05,1.05);const a=ry?[0,l/2-.35]:[l/2-.35,0];for(const q of[-1,1])p.b('me','#c9342b',x+a[0]*q,0,z+a[1]*q,ry?.95:.6,1.05,ry?.6:.95);for(let i=0;i<3;i++)p.b('me','#8f2019',x+a[0]*0+(ry?.44:-.5+i*.5),.2+i*.27,z+(ry?0:.44),ry?.05:.4,.2,ry?.9:.05)};
  banco(-7.5,20.9,0,5);banco(7.5,20.9,0,5);p.b('me','#1b57a8',-8.6,1.19,20.9,1.1,.5,.6);p.c('me','#d8342c',7,1.5,20.9,.25,.62);p.b('me','#55617a',8.2,1.19,20.9,.7,.34,.5);
  // pannello attrezzi
  for(const x of[-7.5,7.5]){p.b('op','#2c3f5e',x,2.2,22.95,5,2.4,.08);for(let i=0;i<9;i++){const X=x-2.1+i*.52,L=.5+((i*7)%5)*.17;p.b('me',i%3?'#d5dde8':'#ffc62b',X,2.7+(1.3-L)/2,22.86,.1,L,.07);p.c('me',i%3?'#d5dde8':'#d8342c',X,2.7+(1.3-L)/2+L,22.86,.14,.07,Math.PI/2)}}
  solid('me','#d8342c',5.6,.25,7.9,1.5,1.15,.95);for(let i=0;i<4;i++){p.b('me','#a3221b',5.6,.36+i*.26,8.4,1.3,.2,.05);p.b('me','#eef3f9',5.6,.44+i*.26,8.44,.5,.04,.05)}for(const a of[-1,1])for(const b of[-1,1])p.c('op','#181a20',5.6+a*.6,.13,7.9+b*.35,.13,.1,0,Math.PI/2);
  for(const[x,z,n]of[[-11,20,4],[-9.4,18.8,2],[11.2,18.4,5],[11.2,7.8,3],[9.6,7.6,1]]){pila(p,x,z,n);cyl(w,x,z,.82,n*.48+.02,n*.48+.02)}
  for(const[x,z,c]of[[-11.8,7.6,'#1b57a8'],[-10.4,7.4,'#c9342b']]){p.c('me',c,x,.75,z,.55,1.5);for(const y of[.04,.5,1,1.46])p.c('me','#dbe3ee',x,y,z,.58,.05);cyl(w,x,z,.58,1.5,1.5)}
  segno(S,[['Officina SuperPezz','#ffc62b']],0,8.4,5.66,0,8,1.5,{luce:.6});S.children.at(-1).position.z=6.34;
  // quadro
  p.b('me','#33435e',-XW+.2,1.1,11.6,.4,3.7,7.4);p.b('me','#ffc62b',-XW+.22,4.8,11.6,.42,.12,7.6);segno(S,[['Quadro elettrico','#12264d']],-XW+.43,4.35,11.6,Math.PI/2,4.6,.62,{bg:'#ffc62b'});
  w.leve=[['Ponte','#2f86d8'],['Porta','#d8342c'],['Luci','#ffc62b'],['Compressore','#2aa36b']].map(([n,c],i)=>{const z=14.4-i*1.87,g=new THREE.Group(),q=pezzi();q.b('me','#e8eef6',0,-.06,0,.1,.12,.12);q.b('me',c,.02,0,0,.16,1,.2);q.put('lu',new THREE.SphereGeometry(.18,16,12),c,.02,1.05,0);q.fine(g);g.position.set(-XW+.62,2.1,z);g.rotation.z=-2.2;S.add(g);p.b('me','#1a2439',-XW+.42,1.45,z,.1,1.6,1.25);
    segno(S,[n],-XW+.48,3.55,z,Math.PI/2,1.66,.52,{luce:.5});const sp=new THREE.Mesh(new THREE.SphereGeometry(.13,14,10),new THREE.MeshBasicMaterial({color:0x5a1512}));sp.position.set(-XW+.5,2.9,z+.0);S.add(sp);const o={n,g,sp,su:0,a:-2.2};o.c=cosa({x:-XW+1.3,z,r:1.15,h:3.9,sx:-XW+.7,t:()=>'Alza '+n,on:()=>!w.luceT&&!o.su,f:()=>leva(w,o)});return o});
  // lavagna
  p.b('op','#8a5a2c',XW-.12,1.5,12,.14,3.5,6.1);segno(S,[['Se manca la corrente','#ffd75a',.66],['Le luci per prime.','#fff',.56],['Il ponte va ad aria: prima serve il compressore.','#fff',.56],['La porta sempre per ultima.','#fff',.56]],XW-.21,3.25,12,-Math.PI/2,5.7,3.1,{bg:'#1d4636',luce:.55});
  cosa({x:XW-1.4,z:12,r:2.6,h:5.3,sx:XW-.5,t:()=>'Leggi la lavagna',on:()=>!w.luceT,f:()=>{w.letta=1;nota('Se manca la corrente','Le luci per prime.\nIl ponte va ad aria: prima serve il compressore.\nLa porta sempre per ultima.')}});
  // cancello
  w.can1=saracinesca(w,0,6,7,5);

  // ================= zona 2: i tre ponti =================
  w.ponti=[1,-4.2,-9.4].map((z,i)=>{const g=new THREE.Group(),q=pezzi();q.b('me','#1b57a8',0,-.42,0,3.7,.34,4.3);q.b('me','#5d6b80',0,-.08,0,3.5,.08,4.1);for(let a=-1;a<=1;a+=2){q.b('op','#ffc62b',a*1.79,-.3,0,.05,.16,4.32);q.b('op','#ffc62b',0,-.3,a*2.09+a*.06,3.72,.16,.05)}for(let a=0;a<7;a++)for(let b=0;b<8;b++)q.put('me',new THREE.BoxGeometry(.24,.02,.06),'#7d8ca3',-1.5+a*.5,.005,-1.75+b*.5,0,(a+b)%2?.7:-.7);q.fine(g);g.position.set(7,0,z);S.add(g);
    const nu=ctex(128,128,c=>{c.font='400 110px '+F;c.textAlign='center';c.textBaseline='middle';c.fillStyle='#ffc62b';c.fillText(i+1,64,70)}),nm=new THREE.Mesh(new THREE.PlaneGeometry(1.7,1.7).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:nu,transparent:true,depthWrite:false}));nm.position.set(0,.03,0);g.add(nm);
    p.b('me','#22304a',7,0,z,3.5,.16,4.1);box(w,7,z,3.5,4.1,.16,.16);
    const fo=[];for(const X of[-1.45,1.45])for(const v of[1,-1]){const m=new THREE.Mesh(new THREE.BoxGeometry(.14,.2,1),new THREE.MeshStandardMaterial({color:lin('#c9342b'),metalness:.4,roughness:.4}));m.castShadow=true;m.v=v;m.X=X+v*.08;S.add(m);fo.push(m)}
    return{g,fo,z,liv:[1,1,0][i],y:0,p:box(w,7,z,3.7,4.3,0,.5,{dx:0,dy:0,dz:0,cam:1})}});
  w.YP=[1.6,3.3,5];for(const q of w.ponti){q.y=w.YP[q.liv];q.p.top=q.y;q.p.bot=q.y-.5}
  w.tick.push((t,dt)=>{for(const q of w.ponti){const y=w.YP[q.liv],v=cl(y-q.y,-dt*1.9,dt*1.9);q.y+=v;q.p.dy=v;q.p.top=q.y;q.p.bot=q.y-.5;q.g.position.y=q.y;const h=q.y-.5,b=3.4,a=Math.atan2(h,b),L=Math.hypot(h,b);for(const m of q.fo){m.position.set(7+m.X,h/2+.1,q.z);m.rotation.x=a*m.v;m.scale.z=L}}});
  // comandi dei ponti
  solid('me','#33435e',2.6,0,-4.2,.9,1.15,6);p.put('me',new THREE.BoxGeometry(.9,.1,6),'#ffc62b',2.5,1.24,-4.2,0,0,.28);w.tasti=[['Muovi 1 e 2',[0,1],'#2f86d8','1+2'],['Muovi 2 e 3',[1,2],'#2aa36b','2+3'],['Muovi solo 3',[2],'#d8342c','3']].map(([t,l,c,n],i)=>{const z=-2.2-i*2,m=new THREE.Mesh(new THREE.CylinderGeometry(.27,.3,.16,24),new THREE.MeshStandardMaterial({color:lin(c),emissive:lin(c),emissiveIntensity:.5,roughness:.3}));m.position.set(2.35,1.36,z);m.rotation.z=.28;S.add(m);segno(S,[n],2.14,.62,z,-Math.PI/2,1.3,.6,{luce:.6});
    return cosa({x:1.5,z,r:1.0,h:2.3,sx:2.4,t:()=>t,on:()=>w.luceT,f:()=>{if(w.ponti.some(q=>Math.abs(q.y-w.YP[q.liv])>.05))return;for(const k of l)w.ponti[k].liv=(w.ponti[k].liv+1)%3;m.position.y=1.3;setTimeout(()=>m.position.y=1.36,220);sfx('ponte');if(w.ponti.every((q,k)=>q.liv===k)){w.scala=1;setTimeout(()=>{toast('Hai fatto una scala!','Salta sul ponte 1 e sali');meta()},900)}else if(w.scala){w.scala=0;meta()}}})});
  // scheda di lavoro e gomma vecchia
  banco(-11.9,-2,1,4);p.b('op','#f7f2e4',-11.8,1.2,-2,.5,.03,.7);segno(S,[['Lavoro di oggi','#c9342b',.6],['Auto bianca: manca una ruota','#12264d',.5],['Larghezza 205','#12264d',.6],['Cerchio R16','#12264d',.6]],-XW+.16,3.1,-2,Math.PI/2,3.6,2.2,{bg:'#f7f2e4',luce:.3});
  cosa({x:-10.6,z:-2,r:1.9,h:4.6,sx:-12.4,t:()=>'Leggi la scheda',on:()=>w.luceT&&!w.scelta,f:()=>{w.ind1=1;nota('Lavoro di oggi','Auto bianca: manca una ruota.\nLarghezza 205, cerchio R16.\nIl fianco è scritto sulla gomma vecchia.');meta()}});
  // smontagomme con la gomma vecchia
  p.b('me','#c9342b',-9.6,0,-9,1.7,1.0,1.7);p.c('me','#3a4760',-9.6,1.08,-9,.72,.16);p.b('me','#c9342b',-10.7,0,-9,.5,3,.6);p.b('me','#dbe3ee',-10.1,2.8,-9,1.5,.18,.24);p.b('me','#dbe3ee',-9.45,1.9,-9,.14,1,.14);box(w,-9.8,-9,2.2,1.9,1.1,1.1);const vg=gomma();vg.rotation.x=Math.PI/2;vg.position.set(-9.6,1.4,-9);S.add(vg);
  segno(S,[['Fianco 55','#ffc62b']],-9.6,.55,-8.12,0,1.5,.5,{luce:.6});cosa({x:-9.2,z:-7.2,r:1.5,h:3,sz:-8.6,t:()=>'Guarda la gomma vecchia',on:()=>w.luceT&&!w.scelta,f:()=>{w.ind2=1;nota('Gomma vecchia','È consumata, ma si legge ancora:\nfianco 55.');meta()}});
  // compressore, scaffale, bidoni
  p.c('me','#2aa36b',-10.6,1.15,-15.5,.85,3.4,0,Math.PI/2);for(const a of[-1,1]){p.put('me',new THREE.SphereGeometry(.85,20,14),'#2aa36b',-10.6+a*1.7,1.15,-15.5);p.b('me','#22304a',-10.6+a*1.1,0,-15.5,.3,.5,1.3)}p.b('me','#55617a',-10.9,1.9,-15.5,1.3,.8,.9);p.c('op','#181a20',-9.7,2.4,-15,.5,.14,Math.PI/2);box(w,-10.6,-15.5,4.8,1.8,2.3,2.3);segno(S,['Compressore'],-10.6,1.15,-14.62,0,1.8,.44,{luce:.5});
  for(const[x,z,n]of[[-11.6,-11.6,4],[-5.9,-18.4,3],[-4.1,3.6,2],[11.9,4.2,4]]){pila(p,x,z,n);cyl(w,x,z,.82,n*.48+.02,n*.48+.02)}
  // motore appeso che dondola
  {const g=new THREE.Group(),q=pezzi();q.c('me','#2a3242',0,-4,0,.05,8);q.b('me','#ffc62b',0,-8.3,0,.5,.35,.3);q.b('me','#66758c',0,-9.7,0,1.3,1.1,.95);for(let i=0;i<4;i++)q.c('me','#aab6c6',-.48+i*.32,-8.5,0,.13,.3);q.c('op','#1a1d24',.0,-9.2,.55,.36,.14,Math.PI/2);q.c('me','#d8342c',.45,-9.5,.5,.2,.16,Math.PI/2);q.fine(g);g.position.set(-1,11,.6);S.add(g);p.b('me','#ffc62b',-1,10.9,.6,11,.3,.4);w.mot={x:-1,y:1.6,z:.6};
    w.tick.push(t=>{const a=Math.sin(t*1.25)*.4;g.rotation.z=a;w.mot.x=-1+Math.sin(a)*9.2;w.mot.y=11-Math.cos(a)*9.2})}
  for(const[x,z,r]of[[-4.6,-4.6,1.9],[3.1,2.9,1.2],[-5.4,-24.5,1.6],[4.2,-35.5,1.7]])olio(w,x,z,r);
  sbuffo(w,-7.6,0,-5,3.4,1.4,0,'#c9342b');
  // soppalco
  const ferro=(x,y,z,sx,sz)=>{p.b('me','#47576f',x,y-.3,z,sx,.3,sz);p.b('op','#ffc62b',x,y-.3,z+sz/2+.02,sx,.3,.05);box(w,x,z,sx,sz,y,.3,{cam:1})},ring=(x,y,z,sx,sz)=>{const L=Math.max(sx,sz);for(let i=0;i<=Math.round(L/1.5);i++){const k=-L/2+i*L/Math.round(L/1.5);p.b('me','#ffc62b',x+(sx>sz?k:0),y,z+(sx>sz?0:k),.07,1.05,.07)}for(const h of[.5,1])p.b('me','#ffc62b',x,y+h,z,sx>sz?sx:.07,.07,sx>sz?.07:sz);box(w,x,z,Math.max(.1,sx),Math.max(.1,sz),y+1.1,1.1)};
  ferro(8,6.5,-16,10,7.4);ring(3.05,6.5,-16,0,7.4);ring(4,6.5,-12.35,1.9,0);ring(11,6.5,-12.35,4,0);for(const[x,z]of[[3.4,-12.8],[3.4,-19.2],[12.4,-12.8]]){p.b('me','#47576f',x,0,z,.3,6.2,.3);box(w,x,z,.3,.3,6.2,6.2)}
  // rastrelliera con quattro misure
  p.b('me','#1b57a8',12.3,6.5,-15.9,1.1,.2,6.9);for(let i=0;i<5;i++)p.b('me','#1b57a8',12.4,6.5,-12.65-i*1.62,.8,2.2,.1);box(w,12.35,-15.9,1.3,6.9,8.7,2.2);
  w.gom=['195/55 R16','205/60 R16','205/55 R16','205/55 R17'].map((n,i)=>{const z=-13.45-i*1.62,g=gomma();g.scale.setScalar(.72);g.rotation.y=Math.PI/2;g.position.set(12.1,7.4,z);S.add(g);segno(S,[[n,'#12264d']],11.62,8.55,z,-Math.PI/2,1.42,.42,{bg:'#ffc62b',luce:.5});const o={n,g,z};o.c=cosa({x:11,y:6.5,z,r:.95,h:2.5,sx:11.5,t:()=>'Prendi '+n,on:()=>!w.scelta,f:()=>scegli(w,o,n==='205/55 R16')});return o});
  // grata dell'apertura
  w.can2=saracinesca(w,8.25,-20,9.5,4.7,5.9);

  // ================= zona 3: equilibratrice e portone =================
  ferro(8,6.5,-21.9,10,3.2);ring(3.05,6.5,-21.9,0,3.2);for(const[x,z]of[[3.4,-23.2],[12.5,-23.2]]){p.b('me','#47576f',x,0,z,.3,6.2,.3);box(w,x,z,.3,.3,6.2,6.2)}
  // casse per risalire
  const cassa=(x,z,h)=>{solid('op','#a5713c',x,0,z,2.3,h,2.3);for(let y=0;y<h-.3;y+=1.6){for(const a of[-1,1]){p.b('op','#7d5225',x+a*1.1,y,z+1.17,.16,Math.min(1.6,h-y),.06);p.b('op','#7d5225',x-1.17,y,z+a*1.1,.06,Math.min(1.6,h-y),.16)}p.b('op','#7d5225',x,y+.02,z+1.17,2.3,.16,.06);p.b('op','#7d5225',x-1.17,y+.02,z,.06,.16,2.3)}};cassa(11.5,-31.6,1.6);cassa(11.5,-28.8,3.3);cassa(11.5,-26,5);
  // pallet appeso al carroponte
  {const g=new THREE.Group(),q=pezzi();q.b('op','#b27a42',0,-.14,0,3,.14,3);for(const a of[-1.2,0,1.2])q.b('op','#8a5a2c',a,-.34,0,.3,.2,3);for(const a of[-1,1])for(const b of[-1,1])q.put('me',new THREE.CylinderGeometry(.03,.03,3.9,6),'#dbe3ee',a*.72,1.75,b*.72,b*.4,0,-a*.4*-1);q.b('me','#ffc62b',0,3.5,0,.6,.4,.4);q.c('me','#2a3242',0,5,0,.06,3);q.fine(g);S.add(g);p.b('me','#ffc62b',0,11.05,-25.4,25.6,.35,.5);const c=box(w,7.4,-25.4,3,3,6.5,.34,{dx:0,dy:0,dz:0});w.tick.push(t=>{const k=cl(.5-.72*Math.cos(t*.36),0,1),x=7.4-k*12.3;c.dx=x-c.x;c.dy=c.dz=0;c.x=x;g.position.set(x,6.5,-25.4)});w.pal=c}
  // ballatoio di sinistra con la leva del portone
  ferro(-9.9,6.5,-27.4,6,7);ring(-9.9,6.5,-30.85,6,0);ring(-6.95,6.5,-29.3,0,3);for(const[x,z]of[[-7.2,-24.2],[-7.2,-30.6]]){p.b('me','#47576f',x,0,z,.3,6.2,.3);box(w,x,z,.3,.3,6.2,6.2)}
  sbuffo(w,-10,6.5,-26.3,2.9,1.2,1,'#1b57a8');
  {const g=new THREE.Group(),q=pezzi();q.b('me','#d8342c',.02,0,0,.2,1.15,.24);q.put('lu',new THREE.SphereGeometry(.22,16,12),'#ffc62b',.02,1.2,0);q.fine(g);g.position.set(-XW+.6,7.7,-29.2);g.rotation.z=-2.2;S.add(g);p.b('me','#33435e',-XW+.2,7,-29.2,.4,2.3,1.9);segno(S,[['Portone','#12264d']],-XW+.43,9.15,-29.2,Math.PI/2,1.9,.55,{bg:'#ffc62b'});w.lp={g,a:-2.2};
    cosa({x:-XW+1.4,y:6.5,z:-29.2,r:1.5,h:3.3,sx:-XW+.7,t:()=>w.pronta?'Apri il portone':'Prima la ruota',on:()=>!w.albaT,f:()=>{if(!w.pronta){nota('Il portone aspetta','L\'auto bianca ha ancora una ruota in meno.\nPrima equilibra la gomma.');return}w.lp.a=-.5;sfx('leva');setTimeout(()=>{w.albaT=1;w.can3.su=1;sfx('saracinesca');ripresa([4.8,3.4,-29.5],[0,2.4,-44],3.6);setTimeout(()=>{toast('È mattina!','Esci dal portone');meta()},1500)},420)}})}
  // equilibratrice
  p.b('me','#1b57a8',-2.6,0,-33.4,2.6,1.25,1.5);p.b('me','#dbe3ee',-2.6,1.25,-33.4,2.7,.12,1.6);p.b('me','#33435e',-3.4,1.3,-33.8,.3,2.3,.3);p.c('me','#dbe3ee',-2.1,1.9,-33.4,.1,1.5,Math.PI/2);p.b('me','#1b57a8',-2.1,1.3,-33.9,.6,.9,.5);box(w,-2.6,-33.4,2.7,1.6,1.4,1.4);
  {const qx=-2.6,qy=4.2,qz=-33.6;p.b('me','#1a2439',qx,2.95,qz,2.7,2.5,.2);p.b('me','#33435e',-3.4,2.4,qz,.3,1,.3);const di=new THREE.Mesh(new THREE.PlaneGeometry(2.5,2.3),new THREE.MeshBasicMaterial({map:ctex(500,460,g=>{g.fillStyle='#0e1a30';g.fillRect(0,0,500,460);g.lineWidth=44;g.strokeStyle='#2c3f5e';g.beginPath();g.arc(250,235,160,0,7);g.stroke();g.strokeStyle='#35c46a';g.beginPath();g.arc(250,235,160,-Math.PI/2-.45,-Math.PI/2+.45);g.stroke();g.fillStyle='#eaf4ff';g.beginPath();g.arc(250,235,26,0,7);g.fill()})}));di.position.set(qx,qy,qz+.12);S.add(di);const la=new THREE.Group(),f=new THREE.Mesh(new THREE.CircleGeometry(.17,24),new THREE.MeshBasicMaterial({color:0xff4a35}));f.position.y=.8;const as=new THREE.Mesh(new THREE.PlaneGeometry(.07,.7),new THREE.MeshBasicMaterial({color:0xff4a35}));as.position.y=.38;la.add(f,as);la.position.set(qx,qy-.025,qz+.15);S.add(la);w.lanc=la}
  segno(S,['Equilibratrice'],-2.6,.66,-32.63,0,2.2,.5,{luce:.5});w.eq={a:0,v:0,n:0};cosa({x:-2.6,z:-31.7,r:1.7,h:5.9,sz:-33.4,t:()=>w.eq.v?'Ferma!':'Fai girare la ruota',on:()=>w.arr&&!w.pronta,f:()=>equil(w)});
  w.tick.push((t,dt)=>{const e=w.eq;e.a+=e.v*dt;w.lanc.rotation.z=-e.a;if(w.ruota&&w.arr&&!w.pronta)w.ruota.rotation.z=-e.a});
  // l'auto bianca
  const au=auto('#f2f5f9',1);au.position.set(0,0,-39);S.add(au);w.au=au;box(w,0,-39,2.1,4.8,1.35,1.35);box(w,0,-38.8,1.9,2.2,2.05,.8);p.b('me','#d8342c',.95,0,-40.45,.5,.42,.5);
  const ar=auto('#c9342b');ar.position.set(9.6,0,-39.2);ar.rotation.y=.25;S.add(ar);box(w,9.6,-39.2,2.6,5,1.35,1.35);box(w,9.6,-39,2.1,2.4,2.05,.8);
  for(const[x,z,n]of[[-11.7,-42.4,5],[-10,-42.7,3],[-11.8,-34.6,2],[11.7,-35.6,1]]){pila(p,x,z,n);cyl(w,x,z,.82,n*.48+.02,n*.48+.02)}banco(-12,-38.4,1,4);
  // passaggio di servizio per tornare indietro
  w.can4=saracinesca(w,-5,-20,2,4.2);cosa({x:-5,z:-21.4,r:1.5,h:3.2,sz:-20.6,t:()=>'Apri il passaggio',on:()=>w.can2.su&&!w.can4.su,f:()=>{w.can4.su=1;sfx('saracinesca')}});
  // portone e alba
  w.can3=saracinesca(w,0,-44.3,10,6);const al=new THREE.Mesh(new THREE.PlaneGeometry(70,34),new THREE.MeshBasicMaterial({fog:false,toneMapped:false,map:ctex(512,256,(g,a,b)=>{const q=g.createLinearGradient(0,0,0,b);q.addColorStop(0,'#5b9be0');q.addColorStop(.45,'#ffd9a0');q.addColorStop(.62,'#ffb45e');q.addColorStop(1,'#e58a4a');g.fillStyle=q;g.fillRect(0,0,a,b);const s=g.createRadialGradient(256,150,4,256,150,90);s.addColorStop(0,'#fffbe6');s.addColorStop(.25,'#fff0b8');s.addColorStop(1,'#ffe0a000');g.fillStyle=s;g.fillRect(0,0,a,b);g.fillStyle='#4c5b78';g.beginPath();g.moveTo(0,190);for(let x=0;x<=512;x+=32)g.lineTo(x,178-Math.sin(x*.021)*16-Math.sin(x*.05)*7);g.lineTo(512,256);g.lineTo(0,256);g.fill()})}));al.position.set(0,6,-66);S.add(al);const pi=new THREE.Mesh(new THREE.PlaneGeometry(60,22).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({color:lin('#a98f73'),roughness:.9}));pi.position.set(0,-.02,-55.6);pi.receiveShadow=true;S.add(pi);

  // ================= Mimi, bulloni, unione =================
  cuscino(w,2.1,11.4);w.mimi=miao(w);
  const bg=(()=>{const q=pezzi();q.put('me',new THREE.CylinderGeometry(.3,.3,.2,6),'#ffc62b',0,.3,0);q.c('me','#ffb01f',0,-.05,0,.14,.6);for(let i=0;i<4;i++)q.put('me',new THREE.TorusGeometry(.145,.025,6,16),'#e09a10',0,-.28+i*.11,0,Math.PI/2);return q.fine(new THREE.Group())})();
  for(const[x,y,z]of[[-7.5,1.1,18],[8.6,1.1,9.4],[-11.1,2.6,7.5],[-4.6,1.1,-4.6],[-12,1.1,-13.4],[7,6.4,-9.4],[5,7.6,-14],[11,7.6,-22],[1,8.6,-25.4],[-11.5,7.6,-24.8],[9.4,3.4,-39],[-11.9,1.1,-40.9]]){const g=bg.clone();g.position.set(x,y,z);const a=spr(0xffcf5a,1.5,.3);g.add(a);S.add(g);w.bul.push({g,x,y,z,got:0})}
  p.fine(S);
  // ---- accensione delle luci e alba ----
  const cN=S.background.clone(),cF=S.fog.color.clone(),cA=lin('#c9b39a');const amb=[MAT.op,MAT.me,MAT.lu,mm,fl.material];
  w.agg=dt=>{w.luce=mix(w.luce,w.luceT,Math.min(1,dt*1.6));w.alba=mix(w.alba,w.albaT,Math.min(1,dt*1.1));const l=w.luce,a=w.alba;he.intensity=.3+l*.52+a*.15;d.intensity=.5+l*.55+a*.25;d.color.setRGB(mix(.5,1,l),mix(.66,.93,l),mix(1,.8,l));w.exp=.9+l*.1;S.environment&&(amb.forEach(m=>m.envMapIntensity=LOOK.officina.env*(.35+l*.65)));nM.color.setRGB(.05+l*1.3,.07+l*1.22,.11+l*1.02);w.l1.intensity=l*1.1;w.l1.position.set(P.p.x*.5,8.5,P.p.z-3);w.l2.intensity=(1-l)*(1+.5*Math.sin(time*3));fin.color.setRGB(mix(.16,1,a),mix(.27,.72,a),mix(.55,.42,a));w.tint=l>.5?'#ffffff':'#e6ecfb';
    S.background.copy(cN).lerp(cA,a);S.fog.color.copy(cF).lerp(cA,a*.6);
    for(const o of w.leve)o.g.rotation.z+=(o.a-o.g.rotation.z)*Math.min(1,dt*9);w.lp.g.rotation.z+=(w.lp.a-w.lp.g.rotation.z)*Math.min(1,dt*9);
    for(const o of w.cose){if(o.mimi){o.s.visible=false;continue}const on=!!o.on();o.s.visible=on;if(on){const k=o===vicino?1.35:1;o.s.scale.setScalar(k*(.8+.14*Math.sin(time*3.4)));o.s.material.opacity=o===vicino?.95:.5}}};
  return w}

function saracinesca(w,x,z,l,h,y0=0){const g=new THREE.Group(),q=pezzi(),n=Math.round(h/.34);for(let i=0;i<n;i++)q.b('me',i%2?'#7f8da3':'#95a3b8',0,i*h/n,0,l,h/n-.03,.14+(i%2)*.05);q.b('me','#6f7d92',0,0,0,l,h,.06);q.b('op','#ffc62b',0,0,0,l,.22,.26);q.fine(g);g.position.set(x,y0,z);w.s.add(g);const c=box(w,x,z,l,.5,y0+h,h,{cam:1}),o={g,c,su:0,k:0};w.tick.push((t,dt)=>{if(o.su&&o.k<1){o.k=Math.min(1,o.k+dt/2.1);g.scale.y=Math.max(.04,1-o.k);g.position.y=y0+h*(1-g.scale.y);c.bot=y0+h*o.k;if(o.k>=1)w.pr.splice(w.pr.indexOf(c),1)}});return o}
function olio(w,x,z,r){const s=new THREE.Shape();for(let i=0;i<=40;i++){const a=i/40*TAU,k=r*(1+.13*Math.sin(a*3+x)+.09*Math.sin(a*5+z));i?s.lineTo(Math.cos(a)*k,Math.sin(a)*k):s.moveTo(k*Math.cos(a),0)}const m=new THREE.Mesh(new THREE.ShapeGeometry(s).rotateX(-Math.PI/2),new THREE.MeshPhysicalMaterial({color:lin('#15121d'),roughness:.08,metalness:.3,clearcoat:1,transparent:true,opacity:.93,polygonOffset:true,polygonOffsetFactor:-3}));m.position.set(x,.02,z);m.receiveShadow=true;w.s.add(m);for(const[k,c]of[[.78,'#3b2a66'],[.52,'#1f5a66'],[.28,'#6a3a5c']]){const e=new THREE.Mesh(m.geometry.clone().scale(k,1,k),new THREE.MeshBasicMaterial({color:lin(c),transparent:true,opacity:.5,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4}));e.renderOrder=2;e.position.set(x+r*.05/k,.03,z-r*.04/k);w.s.add(e)}w.olio.push({x,z,r})}
function sbuffo(w,x,y,z,T,su,ph,col){const q=pezzi();q.c('me',col,x,y+.1,z,.34,.2);q.c('me','#1a2439',x,y+.21,z,.2,.04);q.fine(w.s);const L=[...Array(10)].map(()=>{const s=spr(0xffffff,1,.0);s.material=s.material.clone();s.material.blending=THREE.NormalBlending;s.material.color.set('#eef4ff');w.s.add(s);return s}),j={x,y,z,on:0};w.jets.push(j);w.tick.push((t,dt)=>{const k=(t+ph)%T,on=k<su;if(on&&!j.on&&P&&Math.hypot(P.p.x-x,P.p.z-z)<9&&Math.abs(P.p.y-y)<4)sfx('vapore');j.on=on?1:0;j.pre=!on&&k>T-.5;L.forEach((s,i)=>{const u=((t*1.9+i/10)%1),o=on?Math.min(1,k*6)*Math.min(1,(su-k)*6):j.pre?.22:0;s.position.set(x+Math.sin(i*5+t*3)*.18*u,y+.2+u*(on?3.1:.8),z+Math.cos(i*7+t*2)*.18*u);s.scale.setScalar(.45+u*1.35);s.material.opacity=o*(1-u)*.85})})}
// il cuscino di Mimi, uguale a quello del MetaVerso
function cuscino(w,x,z){const vel=new THREE.MeshStandardMaterial({color:lin('#8a1f3d'),roughness:.75}),oro=new THREE.MeshStandardMaterial({color:lin('#ffcf5a'),roughness:.25,metalness:.9});
  const cu=new THREE.Mesh(new THREE.SphereGeometry(.82,40,20).scale(1,.2,1).translate(0,.2,0),vel),tr=new THREE.Mesh(new THREE.TorusGeometry(.815,.035,10,56).rotateX(Math.PI/2).translate(0,.2,0),oro);cu.castShadow=cu.receiveShadow=tr.castShadow=true;cu.position.set(x,0,z);tr.position.set(x,0,z);w.s.add(cu,tr);cyl(w,x,z,.72,.36,.36)}
