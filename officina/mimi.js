// ================= Mimi in 3D =================
// Corpo costruito qui (nessun modello esterno), muso e occhi presi dalle sue foto, pelo a strati, scheletro con passi veri.
const MIMI=(()=>{
const S=(x,y)=>x<0?-x:x,V=(x,y,z)=>new V3(x,y,z);
// ossa: nome, padre, posizione a riposo (x destra, y alto, z avanti)
const OS=[['bacino',-1,0,.5,-.3],['schiena',0,0,.525,-.08],['petto',1,0,.52,.16],['collo',2,0,.6,.37],['testa',3,0,.755,.52],
 ['aS',4,.078,.875,.53],['aD',4,-.078,.875,.53],
 ['c0',0,0,.56,-.47],['c1',7,0,.54,-.57],['c2',8,0,.49,-.66],['c3',9,0,.42,-.73],['c4',10,0,.34,-.775],['c5',11,0,.26,-.795],['c6',12,0,.18,-.80],
 ['asS',2,.085,.47,.27],['asD',2,-.085,.47,.27],['abS',14,.09,.31,.215],['abD',15,-.09,.31,.215],['apS',16,.083,.105,.27],['apD',17,-.083,.105,.27],
 ['psS',0,.085,.46,-.3],['psD',0,-.085,.46,-.3],['pbS',20,.1,.3,-.19],['pbD',21,-.1,.3,-.19],['pgS',22,.088,.165,-.395],['pgD',23,-.088,.165,-.395],['ppS',24,.088,.045,-.36],['ppD',25,-.088,.045,-.36]];
const IX={};OS.forEach((o,i)=>IX[o[0]]=i);
// volumi: capsule coniche e ellissoidi, con osso di appartenenza, lunghezza del pelo e zona
const P_=[];const cap=(a,b,r1,r2,bo,pe,z=0,t0=0,t1=0)=>P_.push({a,b,r1,r2,bo,pe,z,t0,t1}),ell=(c,r,bo,pe,z=0)=>P_.push({c,r,bo,pe,z});
ell([0,.505,.215],[.135,.178,.19],'petto',.024);ell([0,.485,-.03],[.138,.158,.25],'schiena',.024);ell([0,.5,-.3],[.13,.162,.18],'bacino',.024);cap([0,.455,.3],[0,.6,.4],.12,.1,'petto',.028);cap([0,.578,.16],[0,.585,-.1],.088,.085,'schiena',.02);cap([0,.585,-.1],[0,.578,-.32],.085,.08,'bacino',.02);
cap([0,.57,.34],[0,.74,.5],.112,.098,'collo',.026);
ell([0,.805,.545],[.122,.112,.122],'testa',.011,1);ell([0,.765,.575],[.136,.078,.085],'testa',.016,1);ell([0,.868,.598],[.07,.042,.05],'testa',.006,1);cap([0,.838,.6],[0,.79,.692],.04,.023,'testa',.005,1);
// muso in rilievo: ponte del naso, cuscinetti dei baffi, mento e naso sporgono davanti agli occhi
for(const q of[1,-1]){cap([.036*q,.752,.61],[.022*q,.754,.695],.05,.026,'testa',.006,1);ell([.022*q,.752,.703],[.028,.025,.027],'testa',.004,1)}
cap([0,.72,.6],[0,.724,.69],.04,.02,'testa',.007,1);ell([0,.779,.73],[.0135,.0105,.012],'testa',.0008,1);
for(const s of[1,-1]){const n=s>0?'S':'D';
 cap([.082*s,.5,.24],[.09*s,.31,.215],.078,.047,'as'+n,.016,2,0,.4);cap([.09*s,.31,.215],[.083*s,.1,.27],.044,.03,'ab'+n,.01,2,.4,.9);ell([.083*s,.045,.295],[.038,.033,.053],'ap'+n,.006,2);cap([.083*s,.1,.27],[.083*s,.045,.28],.031,.034,'ap'+n,.007,2,.9,1);
 cap([.075*s,.48,-.3],[.1*s,.3,-.19],.108,.054,'ps'+n,.018,3,0,.4);cap([.1*s,.3,-.19],[.088*s,.17,-.39],.05,.03,'pb'+n,.014,3,.4,.72);cap([.088*s,.17,-.395],[.088*s,.05,-.36],.027,.028,'pg'+n,.008,3,.72,1);ell([.088*s,.038,-.325],[.036,.03,.058],'pp'+n,.006,3)}
for(let i=0;i<7;i++){const a=OS[7+i],b=OS[8+i]&&i<6?OS[8+i]:[0,0,0,.11,-.795];cap([a[2],a[3],a[4]],[b[2],b[3],b[4]],.043-i*.0022,.041-i*.0022-(i===6?.012:0),'c'+i,.022,4,i/7,(i+1)/7)}
const dist=(p,x,y,z)=>{if(p.c){const X=(x-p.c[0])/p.r[0],Y=(y-p.c[1])/p.r[1],Z=(z-p.c[2])/p.r[2],k0=Math.sqrt(X*X+Y*Y+Z*Z),k1=Math.hypot(X/p.r[0],Y/p.r[1],Z/p.r[2])||1e-6;return k0*(k0-1)/k1}
 const ax=x-p.a[0],ay=y-p.a[1],az=z-p.a[2],bx=p.b[0]-p.a[0],by=p.b[1]-p.a[1],bz=p.b[2]-p.a[2];p.h=Math.max(0,Math.min(1,(ax*bx+ay*by+az*bz)/(bx*bx+by*by+bz*bz)));return Math.hypot(ax-bx*p.h,ay-by*p.h,az-bz*p.h)-(p.r1+(p.r2-p.r1)*p.h)};
const K=.028,corpo=(x,y,z)=>{let s=0;for(const p of P_){const d=dist(p,x,y,z);if(d<.2)s+=Math.exp(-d/K*1.7)}return s?-Math.log(s)*K/1.7:.2};
// orecchio: cono vero, scavato davanti
const ALT=.108,orec=s=>(x,y,z)=>{let u=(x-.074*s),v=y-.868,w=z-.525;const c=Math.cos(.36*s),n=Math.sin(.36*s);[u,v]=[u*c-v*n,u*n+v*c];const g=Math.cos(.42*s),h=Math.sin(.42*s);[u,w]=[u*g-w*h,u*h+w*g];const t=Math.max(0,Math.min(1,(v+.02)/(ALT+.02))),f=Math.pow(1-t,.72),W=.056*f+.001,D=.032*f+.001,o=(Math.hypot(u/W,w/D)-1)*Math.min(W,D),W2=Math.max(.0005,W-.007),D2=D,q=(Math.hypot(u/W2,(w-.017)/D2)-1)*Math.min(W2,D2);return Math.max(o,-q,v-ALT,-v-.03)};
// superficie liscia da un volume (surface nets)
function rete(f,lo,hi,h){const n=lo.map((l,i)=>Math.ceil((hi[i]-l)/h)+1),[nx,ny,nz]=n,F=new Float32Array(nx*ny*nz),id=(i,j,k)=>i+nx*(j+ny*k);for(let k=0;k<nz;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)F[id(i,j,k)]=f(lo[0]+i*h,lo[1]+j*h,lo[2]+k*h);
 const ve=[],ix=new Int32Array(F.length).fill(-1),T=[];for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){let m=0,sx=0,sy=0,sz=0;const c=[];for(let q=0;q<8;q++)c.push(F[id(i+(q&1),j+(q>>1&1),k+(q>>2))]);for(let a=0;a<8;a++)for(const b of[1,2,4])if(!(a&b)&&(c[a]<0)!==(c[a|b]<0)){const t=c[a]/(c[a]-c[a|b]);sx+=(a&1)+(b===1?t:0);sy+=(a>>1&1)+(b===2?t:0);sz+=(a>>2)+(b===4?t:0);m++}if(m){ix[id(i,j,k)]=ve.length/3;ve.push(lo[0]+(i+sx/m)*h,lo[1]+(j+sy/m)*h,lo[2]+(k+sz/m)*h)}}
 const qd=(a,b,c,d,r)=>r?T.push(a,c,b,a,d,c):T.push(a,b,c,a,c,d);for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const s=F[id(i,j,k)]<0;if(s!==F[id(i+1,j,k)]<0)qd(ix[id(i,j-1,k-1)],ix[id(i,j,k-1)],ix[id(i,j,k)],ix[id(i,j-1,k)],!s);if(s!==F[id(i,j+1,k)]<0)qd(ix[id(i-1,j,k-1)],ix[id(i-1,j,k)],ix[id(i,j,k)],ix[id(i,j,k-1)],!s);if(s!==F[id(i,j,k+1)]<0)qd(ix[id(i-1,j-1,k)],ix[id(i,j-1,k)],ix[id(i,j,k)],ix[id(i-1,j,k)],!s)}
 return{ve,T}}
function geometria(){const p=[],n=[],si=[],sw=[],inf=[],I=[];const grad=(f,x,y,z)=>{const e=.004,a=f(x+e,y,z)-f(x-e,y,z),b=f(x,y+e,z)-f(x,y-e,z),c=f(x,y,z+e)-f(x,y,z-e),l=Math.hypot(a,b,c)||1;return[a/l,b/l,c/l]};
 {const{ve,T}=rete(corpo,[-.2,-.02,-.88],[.2,.95,.8],.0145);for(let i=0;i<ve.length;i+=3){const x=ve[i],y=ve[i+1],z=ve[i+2];p.push(x,y,z);n.push(...grad(corpo,x,y,z));const W={};let pe=0,zo=[0,0,0],ts=0,tw=0;for(const q of P_){const d=Math.max(0,dist(q,x,y,z));if(d>.12)continue;const o=Math.exp(-d/.014)+1e-9,b=IX[q.bo];W[b]=(W[b]||0)+o;pe+=q.pe*o;tw+=o;if(q.z===1)zo[0]+=o;if(q.z===2||q.z===3){zo[1]+=o;ts+=(q.c?1:q.t0+(q.t1-q.t0)*q.h)*o}if(q.z===4){zo[2]+=o;ts+=(q.t0+(q.t1-q.t0)*q.h)*o}}
   // le articolazioni sfumano sull'osso vicino
   for(const q of P_)if(q.a&&q.z>1){const d=dist(q,x,y,z);if(d<.02&&q.h<.22){const o=OS[IX[q.bo]][1];if(o>=0)W[o]=(W[o]||0)+(.22-q.h)*2.2*Math.exp(-Math.max(0,d)/.014)}}
   const L=Object.entries(W).sort((a,b)=>b[1]-a[1]).slice(0,4);while(L.length<4)L.push([0,0]);const s=L.reduce((a,b)=>a+b[1],0)||1;si.push(...L.map(a=>+a[0]));sw.push(...L.map(a=>a[1]/s));inf.push(pe/(tw||1),zo[0]/(tw||1),zo[1]/(tw||1)-zo[2]/(tw||1),ts/((zo[1]+zo[2])||1))}for(const t of T)I.push(t)}
 for(const s of[1,-1]){const f=orec(s),{ve,T}=rete(f,[s>0?-.0:-.19,.82,.44],[s>0?.19:.0,1.02,.61],.0068),o=p.length/3;for(let i=0;i<ve.length;i+=3){const x=ve[i],y=ve[i+1],z=ve[i+2],g=grad(f,x,y,z);p.push(x,y,z);n.push(...g);const k=Math.max(0,Math.min(1,(y-.875)/.03));si.push(IX[s>0?'aS':'aD'],IX.testa,0,0);sw.push(k,1-k,0,0);const dentro=g[2]>.15&&f(x,y,z+.012)>0&&f(x+g[0]*.012,y,z+g[2]*.022)>.004?1:0;inf.push(.005,2+dentro,0,(y-.85)/ALT)}for(const t of T)I.push(t+o)}
 const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(si,4));g.setAttribute('skinWeight',new THREE.Float32BufferAttribute(sw,4));g.setAttribute('inf',new THREE.Float32BufferAttribute(inf,4));g.setIndex(I);return g}
const COLORE=`
uniform sampler2D muso;uniform float ap,buio;varying vec3 vR,vM;varying vec4 vI;varying float vS;
float mh(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
float mn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);i+=60.;return mix(mix(mix(mh(i),mh(i+vec3(1,0,0)),f.x),mix(mh(i+vec3(0,1,0)),mh(i+vec3(1,1,0)),f.x),f.y),mix(mix(mh(i+vec3(0,0,1)),mh(i+vec3(1,0,1)),f.x),mix(mh(i+vec3(0,1,1)),mh(i+vec3(1,1,1)),f.x),f.y),f.z);}
vec3 L3(float r,float g,float b){return pow(vec3(r,g,b)/255.,vec3(2.2));}
// mantello tigrato: colori letti dalle foto
vec3 manto(vec3 p,vec3 n,vec4 I,float ce){
 vec3 chiaro=L3(152.,136.,110.),medio=L3(88.,77.,62.),scuro=L3(25.,22.,19.),ocra=L3(184.,148.,104.),bianco=L3(226.,214.,194.);
 float a=mn(p*14.),b=mn(p*vec3(30.,22.,30.)),fi=mn(p*vec3(70.,40.,70.));
 float alto=smoothstep(.40,.60,p.y),sotto=smoothstep(.2,-.75,n.y)*step(I.y,.5);
 vec3 c=mix(chiaro,medio,clamp(.3+alto*.5+(a-.5)*.8+(fi-.5)*.5,0.,1.));
 float s=sin(p.z*82.+(a-.5)*5.+abs(p.x)*9.+p.y*7.);float st=smoothstep(-.1,.75,s+(b-.5)*2.+(fi-.5)*1.1)*.9;
 float cor=1.-clamp(abs(I.z),0.,1.);st*=cor*mix(.9,.35,sotto)*(1.-smoothstep(.3,.9,I.y));
 float dor=smoothstep(.085,.025,abs(p.x)+(a-.5)*.04+(fi-.5)*.03)*smoothstep(.5,.8,n.y)*cor*(1.-step(.6,I.y));
 st=max(st,dor);
 if(I.z>0.){float k=I.w,z=sin(k*40.+(a-.5)*2.5);float ba=smoothstep(.1,.6,z+(b-.5)*.9)*smoothstep(1.02,.8,k);c=mix(c,mix(chiaro,ocra,.3)*.82,smoothstep(.25,.75,k)*I.z);st=mix(st,ba*.92,smoothstep(.15,.5,k)*I.z);
  if(p.y<.035)c=mix(c,medio,.3);}
 if(I.z<0.){float k=I.w,z=sin(k*44.+(a-.5)*1.4);float su=smoothstep(-.25,.5,n.y-n.z*.75);st=mix(st,max(max(smoothstep(-.1,.45,z),su*.85),smoothstep(.8,.9,k)),-I.z);}
 c=mix(c,mix(ocra,bianco,.35),sotto*.65*cor);
 // testa di lato e dietro
 if(I.y>.5&&I.y<1.5){float r=sin(p.x*120.+(a-.5)*3.);float su=smoothstep(.85,.9,p.y);st=max(st,smoothstep(.1,.7,r+(b-.5))*su*.9);float gu=sin(p.y*85.+p.z*26.+(a-.5)*3.);st=max(st,smoothstep(.35,.85,gu+(b-.5)*.8)*.75*(1.-su)*smoothstep(.68,.62,p.z));c=mix(c,bianco,smoothstep(.755,.715,p.y)*smoothstep(.56,.62,p.z));}
 c=mix(c,scuro,clamp(st,0.,1.));
 // ogni pelo ha punta chiara o scura
 c*=mix(.72,1.36,ce);c=mix(c,chiaro*1.25,step(.83,ce)*.45*(1.-st*.55));
 if(I.y>1.5){float d=clamp(I.y-2.,0.,1.);vec3 f=mix(scuro*1.7,medio,smoothstep(.1,.5,I.w+(b-.5)*.4));f=mix(f,ocra*.9,smoothstep(.72,1.,I.w));c=mix(f,mix(L3(150.,98.,80.),bianco*.85,.15+.6*smoothstep(.45,.8,mn(vec3(p.x*190.,p.y*60.,p.z*40.)))),d);}
 return c;}
vec4 viso(vec3 p,vec3 n){float y=p.y,v;if(y<.722)v=mix(925.,862.,(y-.700)/.022);else if(y<.752)v=mix(862.,792.,(y-.722)/.03);else if(y<.779)v=mix(792.,722.,(y-.752)/.027);else if(y<.834)v=mix(722.,552.,(y-.779)/.055);else v=mix(552.,210.,(y-.834)/.088);
 // sui lati del muso la foto segue la profondita', cosi' non si stira
 float ba=smoothstep(.812,.778,y),ax=abs(p.x),sg=p.x<0.?-1.:1.,fx=ax+ba*smoothstep(.012,.034,ax)*max(0.,.722-p.z)*.34;
 vec3 t=texture2D(muso,vec2((468.+sg*fx*2480.)/940.,1.-v/940.)).rgb,t2=texture2D(muso,vec2((468.-fx*2480.)/940.,1.-v/940.)).rgb;t=mix(t,t2,ba*smoothstep(.02,.04,ax));
 float m=smoothstep(.0,.42,n.z)*smoothstep(.565,.60,p.z)*smoothstep(.0,-.025,abs(p.x)-min(.132,.05+(y-.70)*1.15))*smoothstep(.916,.885,y+abs(p.x)*.12)*smoothstep(.703,.716,y);float bo=mix(.098,.128,smoothstep(.715,.765,y));m*=mix(1.,smoothstep(bo,bo-.028,fx),ba);return vec4(t,m);}
`;
// ---- movimento: passi, trotto, corsa, seduto, salto; le zampe appoggiate restano ferme a terra ----
function moto(bo){const wp=OS.map(()=>V()),wq=OS.map(()=>new THREE.Quaternion()),RD={},A=V(),B=V(),C=V(),D=V(),q1=new THREE.Quaternion(),e1=new THREE.Euler(),X1=V(1,0,0);
 const off=OS.map(([,p,x,y,z])=>p<0?V(x,y,z):V(x-OS[p][2],y-OS[p][3],z-OS[p][4])),dir=(a,b)=>RD[a+b]??=V(OS[IX[b]][2]-OS[IX[a]][2],OS[IX[b]][3]-OS[IX[a]][3],OS[IX[b]][4]-OS[IX[a]][4]),mx=(a,b,k)=>a+(b-a)*k,sm=k=>k*k*(3-2*k),fr=x=>x-Math.floor(x);
 const verso=(i,rd,d)=>wq[i].setFromUnitVectors(A.copy(rd).normalize(),B.copy(d).normalize());
 // due ossa verso un punto; f=1 piega in avanti, -1 indietro
 const ik=(i,j,k,T,f,lar)=>{const S_=wp[i],r1=dir(OS[i][0],OS[j][0]),r2=dir(OS[j][0],OS[k][0]),l1=r1.length(),l2=r2.length();C.copy(T).sub(S_);let d=C.length(),m=(l1+l2)*.985;if(d>m){T.copy(S_).addScaledVector(C,m/d);C.copy(T).sub(S_);d=m}const x=(l1*l1-l2*l2+d*d)/(2*d),h=Math.sqrt(Math.max(0,l1*l1-x*x));C.divideScalar(d);D.set(lar,0,f).addScaledVector(C,-C.dot(D.set(lar,0,f))).normalize();const E=V().copy(S_).addScaledVector(C,x).addScaledVector(D,h);verso(i,r1,A.clone().copy(E).sub(S_));wp[j].copy(E);verso(j,r2,V().copy(T).sub(E));wp[k].copy(T)};
 const st={f:0,sit:0,air:0,vy:0,v:0,giro:0,yaw:0,pit:0,su:0,t:Math.random()*9,bl:2,ore:0,acc:0};
 const posa=(dt,o)=>{const L=(a,b,k)=>a+(b-a)*(1-Math.exp(-dt*k));st.t+=dt;st.v=L(st.v,o.v,12);st.sit=L(st.sit,o.sit?1:0,5);st.air=L(st.air,o.air?1:0,16);st.vy=L(st.vy,o.air?o.vy:0,14);st.giro=L(st.giro,o.giro||0,6);st.yaw=L(st.yaw,cl(o.yaw||0,-1.15,1.15),5);st.pit=L(st.pit,cl(o.pit||0,-.75,.6),5);st.su=L(st.su,o.su||0,2.5);
  const v=st.v,t=st.t,si=sm(cl(st.sit,0,1))*(1-st.air),tr=sm(cl((v-1.5)/1.1,0,1)),ga=sm(cl((v-4)/1.4,0,1)),mo=cl(v/.35,0,1)*(1-st.air),passo=v<4?.34+.24*v:1.3+(v-4)*.3;st.f+=dt*(v>.02?v/passo:0);
  const du=mx(mx(.64,.46,tr),.27,ga),am=passo*du/2*(1-si),ph=st.f*TAU,alz=mx(mx(.055,.075,tr),.1,ga),fz=[mx(.25,.5,tr),mx(mx(.75,1,tr),.62,ga),0,mx(.5,.12,ga)];
  // bacino e schiena
  const gob=Math.sin(ph+.6)*ga*mo,re=Math.sin(t*1.9);const acc=-.012*mo*(1-ga)+Math.sin(ph*2+.8)*.008*mo*(1-ga)+gob*.03;
  wp[0].set(Math.sin(ph)*.01*mo*(1-ga),mx(.5+acc,.172,si)+st.air*.02,mx(-.3,-.2,si));
  const pi=mx(gob*.17,-.9,si)-st.air*cl(st.vy*.11,-.5,.55);
  const loc={bacino:[pi,0,Math.sin(ph)*.035*mo*(1-ga)],schiena:[mx(-gob*.32+.02*re*.3,.05,si),st.giro*.32,0],petto:[mx(gob*.26,.2,si),st.giro*.32,0]};
  const qu=(i,a)=>{const p=OS[i][1];if(p>=0)wp[i].copy(off[i]).applyQuaternion(wq[p]).add(wp[p]);q1.setFromEuler(e1.set(a[0],a[1],a[2]));p>=0?wq[i].copy(wq[p]).multiply(q1):wq[i].copy(q1)};
  qu(0,loc.bacino);qu(1,loc.schiena);qu(2,loc.petto);
  // collo e testa: lo sguardo e' scelto nel mondo del gatto
  const giu=mx(mx(.34,.5,tr),.72,ga)*(mo*.5+.5);wp[3].copy(off[3]).applyQuaternion(wq[2]).add(wp[2]);wq[3].setFromEuler(e1.set(mx(giu,-.12,si)+st.pit*.3,st.yaw*.42,0,'YXZ'));wp[4].copy(off[4]).applyQuaternion(wq[3]).add(wp[3]);wq[4].setFromEuler(e1.set(st.pit+.04*Math.sin(ph*2)*mo*(1-ga)+mx(.05,.02,si),st.yaw,Math.sin(t*.7)*.03+st.yaw*-.06*Math.sin(t*.31),'YXZ'));e1.order='XYZ';
  st.ore-=dt;if(st.ore<-3-Math.sin(t)*2)st.ore=.3;const sc=st.ore>0?Math.sin(st.ore/.3*Math.PI*3)*.22:0;qu(5,[ga*-.3,sc,0]);qu(6,[ga*-.3,-.05,-sc*.3]);
  // coda: ogni pezzo ha una direzione propria
  const ri=[-.2,-.5,-.78,-1.05,-1.3,-1.36,-1.4],al=[.75,1.15,1.4,1.5,1.35,1.0,.55];for(let i=0;i<7;i++){const k=7+i;wp[k].copy(off[k]).applyQuaternion(wq[i?k-1:0]).add(wp[i?k-1:0]);if(i)wp[k].copy(wp[k-1]).addScaledVector(D.copy(off[k]).applyQuaternion(wq[k-1]),1);
   let el=mx(mx(ri[i],al[i],st.su*(1-si)),i*.05-.15,ga*(1-si)),ya=Math.sin(t*1.6-i*.55)*(.1+.05*i)*(1-si)+st.giro*-.25*i/3+Math.sin(ph-i*.5)*.1*mo;el=mx(el,cl((.045-wp[k].y)*6,-1.1,.4),si);ya=mx(ya,.5+i*.34+(i>4?Math.sin(t*1.9)*.28:0),si);const c=Math.cos(el);const d=V(Math.sin(ya)*c,Math.sin(el),-Math.cos(ya)*c);verso(k,i<6?off[k+1]:off[k],d);
   if(i<6)off[k+1].l??=off[k+1].length()}
  // zampe
  const zz=[['S',14,16,18,.083,fz[0]],['D',15,17,19,-.083,fz[1]]];for(const[,a,b,c,x,f0]of zz){wp[a].copy(off[a]).applyQuaternion(wq[2]).add(wp[2]);const u=fr(st.f+f0);let z,y=0,w=0;if(u<du)z=am*(1-2*u/du);else{w=(u-du)/(1-du);z=am*(-1+2*sm(w));y=alz*Math.sin(w*Math.PI)}z*=mo;y*=mo;const fl=Math.sin(w*Math.PI)*mo;const T=V(mx(x,x*.8,si),.105+y+st.air*.15,mx(.27+z,.135,si)-fl*.02+st.air*(st.vy>0?.1:.16));ik(a,b,c,T,-1,0);wq[c].setFromEuler(e1.set(fl*1.0+st.air*.5,0,0))}
  const hh=[[20,22,24,26,.088,fz[2]],[21,23,25,27,-.088,fz[3]]];for(const[a,b,c,d,x,f0]of hh){wp[a].copy(off[a]).applyQuaternion(wq[0]).add(wp[0]);const u=fr(st.f+f0);let z,y=0,w=0,sp=0;if(u<du){z=am*(1-2*u/du);sp=Math.max(0,u/du-.6)/.4}else{w=(u-du)/(1-du);z=am*(-1+2*sm(w));y=alz*Math.sin(w*Math.PI);sp=Math.max(0,1-w*2.2)}z*=mo;y*=mo;sp*=mo;const F=V(mx(x,x*1.42,si),.045+y+st.air*.13,mx(-.36+z,.03,si)-st.air*(st.vy>0?.2:-.02));const an=mx(.285+sp*.5+st.air*.5,1.43,si),l=.125,H=V(F.x*.98,F.y+Math.cos(an)*l,F.z-Math.sin(an)*l);ik(a,b,c,H,1,x*mx(1,5,si));F.copy(H).add(V(0,-Math.cos(an)*l,Math.sin(an)*l));verso(c,dir(OS[c][0],OS[d][0]),V().copy(F).sub(H));wp[d].copy(F);wq[d].setFromEuler(e1.set((sp*.55+Math.sin(w*Math.PI)*mo*.5+st.air*.8)*(1-si),0,0))}
  // dal corpo intero alle singole ossa
  for(let i=0;i<OS.length;i++){const p=OS[i][1];if(p<0){bo[i].position.copy(wp[i]);bo[i].quaternion.copy(wq[i])}else{q1.copy(wq[p]).invert();bo[i].position.copy(A.copy(wp[i]).sub(wp[p]).applyQuaternion(q1));bo[i].quaternion.copy(q1).multiply(wq[i])}}
  st.bl-=dt;if(st.bl<0)st.bl=2.2+Math.random()*4;return o.occhi!=null?o.occhi:st.bl<.17?0:1};
 return{posa,st}}
function crea(){const g=geometria(),N=touch?9:16,lay=new Float32Array(N);for(let i=0;i<N;i++)lay[i]=(i+1)/N;
 const bo=OS.map(([n])=>{const b=new THREE.Bone();b.name=n;return b});OS.forEach(([,p,x,y,z],i)=>{const q=p<0?[0,0,0]:OS[p].slice(2);bo[i].position.set(x-q[0],y-q[1],z-q[2]);if(p>=0)bo[p].add(bo[i])});
 const sk=new THREE.Skeleton(bo,OS.map(o=>new THREE.Matrix4().makeTranslation(-o[2],-o[3],-o[4]))),G=new THREE.Group(),U={muso:{value:TX.muso},ap:{value:1},buio:{value:0}};G.add(bo[0]);
 const mat=pelo=>{const m=new THREE.MeshStandardMaterial({roughness:.82,metalness:0});m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
  s.vertexShader='attribute vec4 inf;attribute float sh;varying vec3 vR,vM;varying vec4 vI;varying float vS;\n'+s.vertexShader.replace('#include <begin_vertex>',`vS=${pelo?'sh':'0.'};vR=position;vM=normal;vI=inf;float pl=inf.x;vec3 pett=vec3(0.,-.55,-.85)*(inf.y>.5?.35:1.);pett-=normal*dot(pett,normal);vec3 transformed=position+(normal*(1.-.25*vS)+pett*vS*.9)*pl*vS;`);
  s.fragmentShader=COLORE+s.fragmentShader.replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=diffuseColor.rgb*buio;').replace('#include <color_fragment>',`
   float cel=mix(.0062,.0042,step(.5,vI.y));vec3 q=vR/cel;vec3 id=floor(q);float px=max(length(dFdx(vR)),length(dFdy(vR)))/cel;float vic=1.-smoothstep(.45,1.5,px);float ce=mix(.5,mh(id+90.),vic),al=mix(.62,.3+.7*mh(id+17.),vic);
   ${pelo?'vec3 fr=fract(q)-.5;fr-=vM*dot(fr,vM);float ra=length(fr);if(ap>.5&&vI.y>.5&&vI.y<1.5&&vR.z>.58&&length((vec2(abs(vR.x),vR.y)-vec2(.0555,.836))/vec2(.031,.024))<1.)discard;if(vS>al||vic>.2&&ra>.72*(1.-vS*.75)+.06)discard;':''}
   vec3 nM=normalize(vM);vec3 col=manto(vR,nM,vI,ce);if(vI.y>.5&&vI.y<1.5){vec4 f=viso(vR,nM);col=mix(col,f.rgb*mix(1.,mix(.86,1.16,ce),.6),f.a);}
   diffuseColor.rgb=col*${pelo?'mix(.5,1.12,vS)':'.5'};`);
  if(!pelo)s.fragmentShader=s.fragmentShader.replace('diffuseColor.rgb=col*.5;','diffuseColor.rgb=col*mix(.55,1.,smoothstep(.008,.002,vI.x));')};m.customProgramCacheKey=()=>'mimi'+pelo;return m};
 const g0=new THREE.BufferGeometry();for(const k in g.attributes)g0.setAttribute(k,g.attributes[k]);g0.setIndex(g.index);g.setAttribute('sh',new THREE.InstancedBufferAttribute(lay,1));g.instanceCount=N;
 const b0=new THREE.SkinnedMesh(g0,mat(0)),b1=new THREE.SkinnedMesh(g,mat(1));b0.castShadow=b0.receiveShadow=b1.receiveShadow=true;for(const m of[b0,b1]){m.frustumCulled=false;m.bind(sk,new THREE.Matrix4());G.add(m)}
 // occhi veri della foto, su una calotta; chiusi si vede la foto con le palpebre abbassate
 const te=bo[IX.testa],rel=(x,y,z)=>V(x-OS[4][2],y-OS[4][3],z-OS[4][4]),oc=[];for(const s of[1,-1]){const q=new THREE.PlaneGeometry(.078*-s,.064,14,12),a=q.attributes.position,ex=.0555*s,ey=.836;let z0=.74;while(corpo(ex,ey,z0)>0)z0-=.001;const e=.006,nx=corpo(ex+e,ey,z0)-corpo(ex-e,ey,z0),ny=corpo(ex,ey+e,z0)-corpo(ex,ey-e,z0),nz=corpo(ex,ey,z0+e)-corpo(ex,ey,z0-e);for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i);a.setZ(i,.0062-(x*x+y*y)*4.2)}q.computeVertexNormals();const m=new THREE.Mesh(q,new THREE.MeshStandardMaterial({map:TX.occhio,transparent:true,roughness:.14,side:THREE.DoubleSide,emissive:0xffffff,emissiveMap:TX.occhio,emissiveIntensity:.2,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));m.position.copy(rel(ex,ey,z0));m.rotation.set(Math.atan2(-ny,Math.hypot(nx,nz)),Math.atan2(nx,nz)*.86,0,'YXZ');m.renderOrder=2;te.add(m);oc.push(m)}
 // baffi e sopracciglia
 {const L=[];const filo=(a,d,l,c)=>{let p=V(...a);for(let i=0;i<6;i++){const k=i/6,q=p.clone().addScaledVector(V(...d).normalize(),l/6);q.y-=c*(k*k)*l*.22;L.push(...rel(p.x,p.y,p.z).toArray(),...rel(q.x,q.y,q.z).toArray());p=q}};for(const s of[1,-1]){for(let i=0;i<9;i++)filo([s*(.046+(i%3)*.006),.765-(i/3|0)*.008,.712-(i%3)*.012],[s,.16-(i/3|0)*.2+(i%3)*.05,.16-(i%3)*.16],.13+(i*7%5)*.012,1);for(let i=0;i<3;i++)filo([s*(.05+i*.008),.872,.626],[s*(.6+i*.3),1,.25],.075,1)}
  const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(L,3));te.add(new THREE.LineSegments(q,new THREE.LineBasicMaterial({color:0xf4efe4,transparent:true,opacity:.75})))}
 return Object.assign({G,bo,sk,oc,U,pelo:g,tri:g.index.count/3*N},moto(bo))}
return{crea,OS,IX}})();

// ================= Mimi nell'officina: segue, salta, si siede e mostra la strada =================
let M3=null;const SCALA=1.12;
function miao(w){M3??=MIMI.crea();const G=M3.G,wr=a=>Math.atan2(Math.sin(a),Math.cos(a));G.scale.setScalar(SCALA);w.s.add(G);
  const m=w.gatto={x:2.1,y:.36,z:11.4,h:2.6,v:0,cr:[],arco:null,gp:null,fermo:9,modo:'posa',lont:0,ck:0,cocc:0,guida:null};let n={};
  const pos=c=>c.rel?[c.rel.x+c.ox,c.rel.top,c.rel.z+c.oz]:[c.x,c.y,c.z];
  const libero=(ax,az,bx,bz,y)=>{const d=Math.hypot(bx-ax,bz-az),k=Math.max(1,Math.ceil(d/.28));for(let i=1;i<=k;i++){const x=ax+(bx-ax)*i/k,z=az+(bz-az)*i/k;if(Math.abs(ground(x,z,y,.05)[0]-y)>.25)return false;for(const p of w.pr){if(p.top<y+.35||p.bot>y+.8)continue;if(p.k===0?Math.abs(x-p.x)<p.hx+.3&&Math.abs(z-p.z)<p.hz+.3:Math.hypot(x-p.x,z-p.z)<p.r+.3)return false}}return true};m.libero=libero;
  const balza=(c)=>{const[x,y,z]=pos(c),d=Math.hypot(x-m.x,z-m.z);m.arco={a:[m.x,m.y,m.z],c,t:0,T:.34+d*.07+Math.abs(y-m.y)*.07,su:Math.max(.3,d*.16)+Math.max(0,y-m.y)*.15};m.gp=null};
  // posto accanto a cio' che conviene guardare
  const meta_=()=>{let g=!w.luceT&&!w.letta?[11.6,12]:w.freccia;if(!g||Math.hypot(g[0]-P.p.x,g[1]-P.p.z)>12||Math.hypot(g[0]-P.p.x,g[1]-P.p.z)<2.4)return null;const a=Math.atan2(P.p.x-g[0],P.p.z-g[1]);for(const[k,r]of[[.9,1.5],[-.9,1.5],[.5,2.2],[-.5,2.2],[0,2.6]]){const x=g[0]+Math.sin(a+k)*r,z=g[1]+Math.cos(a+k)*r;if(libero(m.x,m.z,x,z,m.y))return{x,z,g}}return null};
  const o=w.cosa({x:m.x,y:0,z:m.z,r:2.1,h:0,mimi:1,t:()=>'Chiedi a Mimi',on:()=>state==='play'&&!m.arco&&Math.hypot(P.v.x,P.v.z)<1.2,f:()=>{sfx('purr');m.cocc=1.5;burst(m.x,m.y+1.05,m.z,['#ff6b8e','#ffd0dc'],4,1.2);const q=w.dice?w.dice():!w.luceT?0:!w.scelta?(P.p.y>5.5?2:1):!w.pronta?3:!w.albaT?4:5,D=(w.dicono||MIMI_DICE)[q];n[q]??=0;nota('Mimi',D[Math.min(n[q]++,D.length-1)])}});
  w.tick.push((t,dt)=>{dt=dt||0;const gioca_=state==='play',dx=P.p.x-m.x,dz=P.p.z-m.z,dp=Math.hypot(dx,dz);let vx=0,vz=0,giro=0;
    // ricordo la strada fatta da SuperPezz
    if(gioca_&&P.on){const u=m.cr.at(-1),q=u?pos(u):[1e9,0,0];if(Math.hypot(q[0]-P.p.x,q[2]-P.p.z)>.45||Math.abs(q[1]-P.p.y)>.4){const r=P.gp&&P.gp.dx!==undefined?P.gp:null;m.cr.push({x:P.p.x,y:P.p.y,z:P.p.z,rel:r,ox:r?P.p.x-r.x:0,oz:r?P.p.z-r.z:0});if(m.cr.length>400)m.cr.shift()}}
    if(m.gp&&!m.arco){m.x+=m.gp.dx||0;m.z+=m.gp.dz||0;m.y+=m.gp.dy||0}
    if(m.arco){const a=m.arco,[x,y,z]=pos(a.c);a.t=Math.min(1,a.t+dt/a.T);const k=a.t,y0=m.y;m.x=a.a[0]+(x-a.a[0])*k;m.z=a.a[2]+(z-a.a[2])*k;m.y=a.a[1]+(y-a.a[1])*k+a.su*4*k*(1-k);m.vy=dt?(m.y-y0)/dt:0;const h=Math.atan2(x-a.a[0],z-a.a[2]);m.h+=wr(h-m.h)*Math.min(1,dt*14);m.v=4.6;m.fermo=0;if(k>=1){m.arco=null;m.gp=ground(m.x,m.z,m.y,.1)[1];m.v=2.5}}
    else if(gioca_){let T=null,R=0;
      if(m.modo==='posa'){if(dp>3.6&&m.fermo>.2||Math.abs(P.p.y-m.y)>1)m.modo='segue'}
      if(m.modo==='guida'){if(!m.guida||dp>6.5||Math.abs(P.p.y-m.y)>1){m.modo='segue';m.guida=null}else{const d=Math.hypot(m.guida.x-m.x,m.guida.z-m.z);if(d<.2){m.modo='mostra'}else{T=[m.guida.x,m.guida.z];R=Math.max(.9,d+1)}}}
      if(m.modo==='mostra'&&(dp>6||Math.abs(P.p.y-m.y)>1)){m.modo='segue';m.guida=null}
      if(m.modo==='segue'){m.ck-=dt;if(m.ck<0){m.ck=.18;
          // scorciatoia: vado dritto al punto piu' recente che vedo libero
          for(let i=m.cr.length-1;i>Math.max(0,m.cr.length-60);i-=3){const c=m.cr[i],q=pos(c);if(Math.abs(q[1]-m.y)<.25&&!!c.rel===!!(m.gp&&m.gp.dx!==undefined)&&Math.hypot(q[0]-m.x,q[2]-m.z)<14&&libero(m.x,m.z,q[0],q[2],m.y)){m.cr.splice(0,i);break}}}
        while(m.cr.length>1){const q=pos(m.cr[0]);if(Math.hypot(q[0]-m.x,q[2]-m.z)<.3&&Math.abs(q[1]-m.y)<.3)m.cr.shift();else break}
        const c=m.cr[0];if(c){const q=pos(c),d=Math.hypot(q[0]-m.x,q[2]-m.z);R=d+(m.cr.length-1)*.45;const dy=Math.abs(q[1]-m.y);
          if(R<1.5&&dy<.5&&dp<2.1){m.modo='posa';m.gp??=null}
          else if(dy>.3||d>.9&&!libero(m.x,m.z,q[0],q[2],m.y)){if(d<4.6)balza(c)}
          else T=[q[0],q[2]]}}
      // se resta indietro per troppo tempo, ricompare poco dietro di te quando non lo guardi
      m.lont=dp>7.5||Math.abs(P.p.y-m.y)>2?m.lont+dt:0;if(m.lont>3.5&&P.on&&m.cr.length>3){tv2.set(m.x,m.y+.5,m.z).project(cam);const c=m.cr.at(-4),q=pos(c);tv.set(q[0],q[1]+.5,q[2]).project(cam);const vis=v=>v.z<1&&Math.abs(v.x)<1.1&&Math.abs(v.y)<1.1;if(!vis(tv2)&&(!vis(tv)||m.lont>9)||m.lont>14){[m.x,m.y,m.z]=q;m.gp=c.rel;m.cr.splice(0,m.cr.length-4);m.lont=0}}
      if(T){const ex=T[0]-m.x,ez=T[1]-m.z,d=Math.hypot(ex,ez)||1,vm=cl((R-.7)*1.9,.9,8.2);m.v+=cl(vm-m.v,-dt*16,dt*11);const s=Math.min(d,m.v*dt);vx=ex/d*s;vz=ez/d*s;const g=wr(Math.atan2(ex,ez)-m.h);giro=g;m.h+=g*Math.min(1,dt*9);m.fermo=0}
      else{m.v=Math.max(0,m.v-dt*9);m.fermo+=dt;
        if(m.modo==='posa'&&m.fermo>1.1&&!m.gp?.dx&&Math.hypot(P.v.x,P.v.z)<.6&&Math.abs(P.p.y-m.y)<.3&&(m.ck-=dt)<0){m.ck=.7;const g=meta_();if(g&&Math.hypot(g.x-m.x,g.z-m.z)>1.2){m.guida=g;m.modo='guida'}}}
      // gli vieni addosso: si scansa svelto, dal lato libero
      if(dp<1.05&&Math.abs(P.p.y-m.y)<1){const pv=Math.hypot(P.v.x,P.v.z);if(dp<.8||pv>1){const a0=Math.atan2(-dx,-dz),pa=Math.atan2(P.v.x,P.v.z),la=Math.sign(wr(a0-pa))||1,L_=pv>1?[pa+la*1.35,pa-la*1.35,a0,pa]:[a0,a0+.8,a0-.8,a0+1.5,a0-1.5];for(const a of L_){const sx=Math.sin(a),sz=Math.cos(a);if(!libero(m.x,m.z,m.x+sx*.45,m.z+sz*.45,m.y))continue;const u=Math.max(1.6,pv*.85);vx=sx*u*dt;vz=sz*u*dt;m.v=u;m.fermo=0;const g=wr(a-m.h);giro=g;m.h+=g*Math.min(1,dt*12);break}}}
      m.x+=vx;m.z+=vz;const[gy,gp]=ground(m.x,m.z,m.y,.12);if(Math.abs(gy-m.y)<.42)m.y+=cl(gy-m.y,-dt*5,dt*5);else if(gy<m.y-.42)m.y=Math.max(gy,m.y-dt*7);m.gp=gp;if(gp&&gp.dx!==undefined)m.y=gp.top}
    else if(state==='fine'){const a=Math.atan2(cam.position.x-P.p.x,cam.position.z-P.p.z);if(!m.fine){m.fine=1;m.arco=null;m.gp=null;m.h=a+.25}const la=cam.aspect<1?1.08:1.45,av=cam.aspect<1?-.55:.35;m.x=P.p.x-Math.cos(a)*la+Math.sin(a)*av;m.z=P.p.z+Math.sin(a)*la+Math.cos(a)*av;m.y=P.p.y;m.v=0;m.fermo=2}
    else m.fermo+=dt;
    // sguardo: verso di te, e ogni tanto verso la cosa da guardare
    m.cocc-=dt;let L=[P.p.x,P.p.y+1.75,P.p.z];if(m.modo==='mostra'&&m.guida&&t%4.4<2)L=[m.guida.g[0]+(m.guida.g[0]-m.x)*.4,m.y+1.6,m.guida.g[1]+(m.guida.g[1]-m.z)*.4];if(!gioca_)L=[cam.position.x,cam.position.y,cam.position.z];
    let yw=wr(Math.atan2(L[0]-m.x,L[2]-m.z)-m.h);const sed=m.fermo>.55&&!m.arco;let va=m.v/SCALA;if(!m.arco&&m.fermo>.1&&Math.abs(yw)>1.25){m.h+=Math.sign(yw)*dt*2.2;va=.55;giro=Math.sign(yw)*.7;if(m.fermo>.6)m.fermo=.5}
    const pi=-Math.atan2(L[1]-m.y-.95,Math.hypot(L[0]-m.x,L[2]-m.z)),guarda=m.fermo>.1?1:.35;
    const a=M3.posa(dt,{v:va,sit:sed,air:!!m.arco,vy:m.vy||0,giro:cl(giro,-1,1),yaw:yw*guarda,pit:pi*guarda,su:m.v>.3&&m.v<4.2||m.cocc>0?1:0,occhi:m.cocc>0&&m.cocc<1.2?0:null});M3.U.ap.value=a;M3.U.buio.value+=((w.luceT?0:.2)-M3.U.buio.value)*Math.min(1,dt*3);for(const q of M3.oc)q.visible=a>.5;
    G.position.set(m.x,m.y,m.z);G.rotation.y=m.h;G.visible=Math.hypot(cam.position.x-m.x,cam.position.y-m.y-.6,cam.position.z-m.z)>1.25;o.x=m.x;o.y=m.y;o.z=m.z});
  return o}
const MIMI_DICE=[['Ciao! È andata via la corrente. Guarda la lavagna verde sulla parete.','Prima le luci. Poi compressore, ponte e porta.'],
  ['Ti serve una scala: ponte 1 basso, ponte 2 a metà, ponte 3 in alto.','Da come li hai trovati: blu due volte, verde una volta, rosso una volta.'],
  ['Hai letto la scheda di lavoro e la gomma vecchia, giù a sinistra?','Larghezza 205, fianco 55, cerchio R16. Scegli quella.'],
  ['Scendi alla macchina blu e metti la ruota in equilibrio.','Ferma la ruota quando il punto rosso è nel verde.'],
  ['Sali dalle casse a destra, poi aspetta il pallet giallo.','Il pallet ti porta dall\'altra parte: lì c\'è la leva del portone.'],['È mattina! Andiamo fuori.']];
