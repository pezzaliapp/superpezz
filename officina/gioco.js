// ================= suoni: bassi e naturali, niente musica =================
let ac,mg,mute=store.get('mute',false);const VOL=.2;
function audio(){try{if(!ac){ac=new(window.AudioContext||webkitAudioContext)();mg=ac.createGain();mg.gain.value=mute?0:VOL;mg.connect(ac.destination);const b=audio.b=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),q=b.getChannelData(0);for(let i=0;i<q.length;i++)q[i]=Math.random()*2-1;}ac.resume()}catch{}}
function tone(f,t,d,ty='sine',v=.15,to){const o=ac.createOscillator(),g=ac.createGain();o.type=ty;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g);g.connect(mg);o.start(t);o.stop(t+d+.02)}
function soffio(t,d,f,v,to){const s=ac.createBufferSource(),q=ac.createBiquadFilter(),g=ac.createGain();s.buffer=audio.b;s.loop=true;q.type='bandpass';q.Q.value=.7;q.frequency.setValueAtTime(f,t);if(to)q.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.05);g.gain.exponentialRampToValueAtTime(.0008,t+d);s.connect(q);q.connect(g);g.connect(mg);s.start(t,Math.random());s.stop(t+d+.05)}
const SF={jump:t=>soffio(t,.18,500,.3,1100),land:t=>tone(110,t,.1,'sine',.3,55),leva:t=>{soffio(t,.06,1800,.5);tone(190,t+.05,.12,'triangle',.3,90)},giu:t=>{for(let i=0;i<4;i++)soffio(t+i*.07,.06,1300,.4);tone(90,t,.4,'triangle',.35,45)},accendi:t=>{for(let i=0;i<5;i++)soffio(t+i*.11,.04,3800,.25)},ponte:t=>{soffio(t,1,420,.35,260);tone(70,t,.9,'triangle',.25,58)},saracinesca:t=>{for(let i=0;i<13;i++)soffio(t+i*.15,.1,900+(i%3)*240,.35)},vapore:t=>soffio(t,1.1,3600,.22,2300),bullone:t=>{tone(1250,t,.12,'sine',.14);tone(1870,t+.05,.16,'sine',.09)},gomma:t=>{for(let i=0;i<4;i++)tone(120-i*12,t+i*.2,.14,'sine',.3,60)},no:t=>tone(170,t,.25,'triangle',.25,110),si:t=>[660,880].forEach((f,i)=>tone(f,t+i*.09,.25,'sine',.14)),colpo:t=>{tone(160,t,.2,'triangle',.35,60);soffio(t,.12,700,.3)},purr:t=>{for(let i=0;i<26;i++)tone(i%13<7?52:46,t+i*.045,.05,'triangle',.3)},splash:t=>{soffio(t,.5,900,.5,300);soffio(t+.08,.7,2400,.2,900)},motore:t=>{for(let i=0;i<9;i++)tone(62+i*3,t+i*.075,.1,'triangle',.3,48);soffio(t,.8,300,.3,500)},gas:t=>{tone(70,t,.3,'triangle',.32,125);soffio(t,.25,420,.22,800)},fine:t=>[523,659,784].forEach((f,i)=>tone(f,t+i*.14,.5,'sine',.13))};
const sfx=n=>{if(ac&&!mute)SF[n](ac.currentTime)};

// ================= stato =================
const TX={};let W=null,state='load',P,hearts=3,time=0,tempo=0,yaw=0,pit=.3,zoom=1,vicino=null,cut=null,camPos=null,camD=7;
const camT=new V3(),tv=new V3(),tv2=new V3(),K={},joy={x:0,y:0};let jb=0,jh=0,record=store.get('rec',null);
const parts=[],pG=new THREE.SphereGeometry(.09,6,5);
function burst(x,y,z,cols,n,v=4){for(let i=0;i<n;i++){let p=parts.find(q=>q.t<=0);if(!p){if(parts.length>90)return;p={m:new THREE.Mesh(pG,new THREE.MeshBasicMaterial({transparent:true,toneMapped:false,depthWrite:false})),t:0};parts.push(p)}W.s.add(p.m);p.m.material.color.set(cols[i%cols.length]);p.m.position.set(x,y,z);const a=Math.random()*TAU,u=Math.random()*1.4-.3;p.v=[Math.cos(a)*v*Math.random(),u*v,Math.sin(a)*v*Math.random()];p.t=p.T=.5+Math.random()*.4}}
function toast(a){$('ta').textContent=a;const t=$('toast');t.classList.remove('on');void t.offsetWidth;t.classList.add('on')}
const mss=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
function hud(){$('hp').textContent='♥'.repeat(hearts)+'♡'.repeat(3-hearts);$('bn').textContent=W.bul.filter(b=>b.got).length+'/'+W.bul.length}
// inquadratura che mostra cosa è cambiato
function ripresa(da,a,t){cut={da:new V3(...da),a:new V3(...a),t,T:t};document.body.classList.add('cut');fermo()}
// da vicino a un cartello: tutto il foglio nello schermo, anche sul telefono in verticale
function leggi(x,y,z,nx,nz,l,h){const t=Math.tan(cam.fov*Math.PI/360),d=Math.max(2.2,l/2/(t*cam.aspect)*1.15,h/2/t*1.55);ripresa([x+nx*d,y,z+nz*d],[x,y,z],7);cut.leggi=1;$('toast').classList.remove('on')}
const fermo=()=>{for(const k in K)K[k]=0;jh=0;jb=0;MS.down=MS.run=false;MS.aj=null};

// ================= enigmi =================
const ORDINE=['Luci','Compressore','Ponte','Porta'];
function leva(w,o){if(w.blocco)return;o.a=-.5;o.su=1;const n=w.leve.filter(q=>q.su).length;sfx('leva');if(ORDINE[n-1]===o.n){o.sp.material.color.set(0x45ff8a);if(n===1)w.luce=Math.max(w.luce,.3);if(n===4){w.blocco=1;setTimeout(()=>{w.luceT=1;sfx('accendi');w.can1.su=1;sfx('saracinesca');ripresa([-1,3.3,12],[0,2.4,6],2.9)},450)}}
  else{w.blocco=1;o.sp.material.color.set(0xff4a35);setTimeout(()=>{sfx('giu');for(const q of w.leve){q.su=0;q.a=-2.2;q.sp.material.color.set(0x5a1512)}w.blocco=0},650)}}
function scegli(w,o,ok){if(w.attesa)return;if(!ok){w.attesa=1;sfx('no');const g=o.g,t0=time;w.muovi={f:()=>{const k=(time-t0)*3;g.position.x=12.1-Math.sin(Math.min(1,k/2)*Math.PI)*.5;if(k>=2){w.attesa=0;return 1}}};return}
  w.scelta=1;sfx('gomma');const pt=[[12.1,7.4,o.z],[9,7.15,o.z],[7.9,7.15,-20.5],[7.6,7.15,-23.3],[4.2,1,-27.5],[-1.4,1,-31.6],[-1.75,1.9,-33.1]],c=new THREE.CatmullRomCurve3(pt.map(p=>new V3(...p)),false,'catmullrom',.15),g=o.g,t0=time;w.ruota=g;
  setTimeout(()=>{w.can2.su=1;sfx('saracinesca');ripresa([3.9,9.6,-13.4],[8.2,7.3,-20.5],2.6)},500);
  w.muovi={f:()=>{const k=Math.min(1,Math.max(0,time-t0-1.9)/4.2);c.getPoint(k,g.position);g.rotation.set(0,mix(Math.PI/2,0,cl((k-.12)*8,0,1)),0);g.rotateZ(-k*22);if(k>=1){w.arr=1;g.rotation.set(0,0,0);return 1}}}}
function equil(w){const e=w.eq;if(!e.v){e.v=2.3+e.n*.9;sfx('ponte');return}
  const d=Math.abs(Math.atan2(Math.sin(e.a),Math.cos(e.a)));if(d<.5){e.n++;sfx('si');burst(-2.6,5,-33.2,['#35c46a','#ffc62b'],12,3);if(e.n<2){e.v=3.2;}else{e.v=0;w.pronta=1;const g=w.ruota,c=new THREE.CatmullRomCurve3([[-1.75,1.9,-33.1],[.5,.75,-32],[2.6,.7,-34.2],[2.5,.65,-39],[.95,.54,-40.45]].map(p=>new V3(...p)),false,'catmullrom',.2),t0=time;sfx('gomma');ripresa([5.6,3,-33],[.6,1,-38],3.4);
      w.muovi={f:()=>{const k=Math.min(1,(time-t0)/2.9);c.getPoint(k,g.position);g.scale.setScalar(mix(.72,.6,k));g.rotation.set(0,mix(0,Math.PI/2,cl(k*2.5,0,1)),0);g.rotateZ(-k*18);if(k>=1){sfx('leva');burst(1.1,.6,-40.4,['#fff','#ffc62b'],10,3);return 1}}}}}
  else{sfx('no');}}

// ================= movimento =================
function ground(x,z,y,rad){let best=-1e9,bp=null;for(const p of W.pr){const d=p.k===0?Math.abs(x-p.x)<p.hx+rad&&Math.abs(z-p.z)<p.hz+rad:(x-p.x)**2+(z-p.z)**2<(p.r+rad)**2;if(d){const t=p.f?p.f(x,z):p.top;if(t<=y+.42&&t>best){best=t;bp=p}}}return[best,bp]}
// con un mezzo si controlla tutta la sua lunghezza
function walls(){const m=P.mz;if(!m)return muri();const a=Math.sin(m.h),b=Math.cos(m.h);for(const o of m.off){P.p.x+=a*o;P.p.z+=b*o;muri(m.r);P.p.x-=a*o;P.p.z-=b*o}}
function muri(R){for(const p of W.pr){if(P.p.y+.42>=(p.f?p.f(P.p.x,P.p.z)-(R?.6:0):p.top)||P.p.y+1.75<=p.bot)continue;const r=R||(p.top>P.p.y+2.3&&p.bot<P.p.y+1?.68:.42);const dx=P.p.x-p.x,dz=P.p.z-p.z;if(p.k===0){const ox=p.hx+r-Math.abs(dx),oz=p.hz+r-Math.abs(dz);if(ox>0&&oz>0){if(ox<oz)P.p.x+=ox*Math.sign(dx||1);else P.p.z+=oz*Math.sign(dz||1)}}else{const d=Math.hypot(dx,dz),o=p.r+r-d;if(o>0){P.p.x+=dx/(d||1)*o;P.p.z+=dz/(d||1)*o}}}}
function hurt(fx,fz){if(P.inv>0||state!=='play')return;hearts--;sfx('colpo');P.inv=1.8;const d=Math.hypot(P.p.x-fx,P.p.z-fz)||1;P.v.set((P.p.x-fx)/d*6.5,P.mz?2:5,(P.p.z-fz)/d*6.5);if(P.mz)P.mz.v=0;P.on=false;P.kb=.35;hud();if(hearts<=0)perso()}
// finiti i cuori il livello ricomincia da capo: enigmi, bulloni e tempo azzerati
function perso(){if(state!=='play')return;state='perso';fermo();toast('Hai perso!');setTimeout(()=>$('fade').classList.add('on'),1150);setTimeout(()=>{if(state!=='perso')return;nuova();state='play';toast(LV[LIV].nome);$('fade').classList.remove('on');if(document.hidden)pausa(true)},1500)}
function respawn(){fermo();$('fade').classList.add('on');setTimeout(()=>$('fade').classList.remove('on'),260);P.p.set(...P.safe);torna();P.v.set(0,0,0);P.inv=1.8;P.kb=0;camPos=null;hud()}
const ZONE=[[0,0,15.5],[0,0,4.2],[6,6.5,-14],[8,6.5,-21.6],[2.4,0,-28]];
function usa(){if(state==='play'&&cut&&cut.leggi)cut.t=0;if(state!=='play'||cut)return;if(P.mz){scendi();return}if(!vicino)return;P.gira=.6;P.verso=Math.atan2((vicino.sx??vicino.x)-P.p.x,(vicino.sz??vicino.z)-P.p.z);vicino.f()}
function step_(dt){if(state!=='play')return;time+=dt;tempo+=dt;P.inv-=dt;P.kb-=dt;P.gira-=dt;jb-=dt;for(const f of W.tick)f(time,dt);if(W.muovi&&W.muovi.f())W.muovi=null;
  // passeggero sul bus
  if(P.mz&&P.mz.bus){P.p.copy(P.mz.g.position);P.v.set(0,0,0);P.on=true;P.gp=null;P.gy=-1e9;jb=0;vicino=null;if(!cdrag&&!MS.rot)yaw+=gira_(P.mz.h+Math.PI-yaw)*Math.min(1,dt*2);return}
  const X0=P.p.x,Z0=P.p.z;
  if(P.on&&P.gp&&P.gp.dx!==undefined){P.p.x+=P.gp.dx;P.p.z+=P.gp.dz;P.p.y+=P.gp.dy}
  mouseStep();let ix=(K.r?1:0)-(K.l?1:0)+joy.x+MS.jx,iz=(K.d?1:0)-(K.u?1:0)+joy.y+MS.jy;if(cut)ix=iz=0;const m=Math.hypot(ix,iz);if(m>1){ix/=m;iz/=m}const mag=Math.min(1,m);
  const unto=P.on&&P.p.y<.1&&W.olio.some(o=>Math.hypot(P.p.x-o.x,P.p.z-o.z)<o.r*.95),s=Math.sin(yaw),c=Math.cos(yaw),wx=ix*c+iz*s,wz=-ix*s+iz*c,MX=6.2,A=unto?5:P.on?46:24;P.unto=unto;
  if(!P.mz&&!(P.kb>0)){const ex=wx*MX-P.v.x,ez=wz*MX-P.v.z,e=Math.hypot(ex,ez),k=Math.min(1,A*dt/(e||1));P.v.x+=ex*k;P.v.z+=ez*k}
  if(P.mz)guida(dt,wx,wz,mag);else if(mag>.12){P.gira=0;if(!cdrag)yaw-=ix*dt*1.15*Math.abs(ix)}
  P.coy=P.on?.12:P.coy-dt;
  if(jb>0&&P.coy>0&&!cut&&(!P.mz||P.mz.salto)){P.v.y=Math.sqrt(2*W.g*(P.mz?P.mz.salto:2.05));P.on=false;P.coy=0;jb=0;P.sv=3;sfx('jump');burst(P.p.x,P.p.y+.1,P.p.z,['#fff'],4,1.5)}
  if(!jh&&P.v.y>0&&!(P.kb>0)&&!P.mz)P.v.y-=W.g*1.1*dt;P.v.y=Math.max(-22,P.v.y-W.g*dt);
  const py=P.p.y;P.p.x+=P.v.x*dt;P.p.z+=P.v.z*dt;walls();if(P.mz&&!(P.kb>0))frenata(X0,Z0,dt);P.p.y+=P.v.y*dt;
  if(P.v.y>0)for(const p of W.pr)if(P.p.y+1.75>p.bot&&py+1.75<=p.bot+.05&&(p.k===0?Math.abs(P.p.x-p.x)<p.hx+.2&&Math.abs(P.p.z-p.z)<p.hz+.2:(P.p.x-p.x)**2+(P.p.z-p.z)**2<(p.r+.2)**2)){P.v.y=0;P.p.y=p.bot-1.76}
  const was=P.on,[gy,gp]=ground(P.p.x,P.p.z,Math.max(py,P.p.y),.2);P.gy=gy;
  if(P.v.y<=0&&P.p.y<=gy+(was?.28:0)){if(!was){P.sv=Math.max(-3.4,P.v.y*.28);if(P.v.y<-5){sfx('land');burst(P.p.x,gy+.1,P.p.z,['#fff','#dfe8f5'],6,2)}}if(P.mz)P.mz.vs=was?cl((gy-py)/dt,0,5):0;P.p.y=gy;P.v.y=0;P.on=true;P.gp=gp;P.air=0}else{if(was&&P.mz&&P.v.y<=0)P.v.y=P.mz.vs||0;P.on=false;P.gp=null;P.air+=dt}
  if(P.p.y<-6)respawn();
  if(W.acqua&&W.acqua(P.p)){sfx('splash');burst(P.p.x,-.3,P.p.z,['#bfe6ff','#fff'],16,4);hearts--;if(hearts<=0)perso();else{P.p.set(...P.safe);torna();P.v.set(0,0,0);P.inv=1.6;P.kb=0;camPos=null;fermo()}hud()}
  // ultima zona raggiunta
  const z=P.p.z,zi=W.zi?W.zi(P.p):z>5.5?0:z>-19.7?(P.p.y>6&&z<-12.4?2:1):P.p.y>6&&P.p.x>3?3:4;if(P.on&&zi!==P.zi){P.zi=zi;if(W.zone)P.safe=W.zone[zi];else if(!(zi===4&&!W.scelta))P.safe=ZONE[zi]}
  for(const b of W.bul)if(!b.got&&Math.abs(b.x-P.p.x)<.85&&Math.abs(b.z-P.p.z)<.85&&b.y>P.p.y-.4&&b.y<P.p.y+2.4){b.got=1;b.g.visible=false;sfx('bullone');burst(b.x,b.y,b.z,['#ffc62b','#fff'],8,2.6);hud()}
  // pericoli
  const q=W.mot;if(W.danni){const a=W.danni(P.p);if(a)hurt(...a)}if(q&&Math.hypot(P.p.x-q.x,P.p.z-q.z)<1.1&&P.p.y+1.8>q.y-.9&&P.p.y<q.y+.5)hurt(q.x,q.z);
  for(const j of W.jets)if(j.on&&Math.hypot(P.p.x-j.x,P.p.z-j.z)<.85&&P.p.y>=j.y-.3&&P.p.y<j.y+2.4)hurt(j.x,j.z);
  // cosa posso usare qui
  let v=null,b=1e9;for(const o of W.cose){if(!o.on())continue;const q=Math.hypot(P.p.x-o.x,P.p.z-o.z),d=q+(o.mimi?9:0);if(q<o.r&&Math.abs(P.p.y-(o.y||0))<1.2&&d<b){b=d;v=o}}vicino=v;
  const e=W.eq;if(e.v&&Math.hypot(P.p.x-W.eqp[0],P.p.z-W.eqp[1])>4)e.v=0;
  if(state==='play'&&W.uscita())fine()}
function fine(){if(P.mz)scendi();state='fine';$('toast').classList.remove('on');sfx('fine');fermo();const n=W.bul.filter(b=>b.got).length,best=record==null||tempo<record;if(best){record=tempo;store.set(LV[LIV].rec,tempo)}if(LIV+1<LV.length&&arrivato<LIV+1){arrivato=LIV+1;store.set('tappa',arrivato)}P.win=1e9;document.body.classList.remove('playing');setTimeout(()=>{if(state!=='fine')return;const pr=LV[LIV+1];$('rh').textContent=LV[LIV].fine;$('avanti').hidden=false;$('avanti').textContent=pr?'Vai: '+pr.nome.toLowerCase():'Torna al livello 1';scelte();$('rb').textContent='Tempo '+mss(tempo);$('rx').textContent=`Bulloni ${n} su ${W.bul.length}${n===W.bul.length?': li hai trovati tutti!':''}`;$('rr').textContent=best?'È il tuo nuovo record':'Il tuo record è '+mss(record);$('res').hidden=false},1700)}

// ================= telecamera =================
const raggio=(a,b)=>{let t=1;for(const p of W.pr){if(!p.cam)continue;let t0=0,t1=1;for(const[o,d,lo,hi]of[[a.x,b.x-a.x,p.x-p.hx-.3,p.x+p.hx+.3],[a.y,b.y-a.y,p.bot-.25,p.top+.25],[a.z,b.z-a.z,p.z-p.hz-.3,p.z+p.hz+.3]]){if(Math.abs(d)<1e-6){if(o<lo||o>hi){t0=2;break}}else{let u=(lo-o)/d,v=(hi-o)/d;if(u>v)[u,v]=[v,u];t0=Math.max(t0,u);t1=Math.min(t1,v)}}if(t0<t1&&t0<t&&t0>0)t=t0}return t};
function view(dt){const sp=Math.hypot(P.v.x,P.v.z);P.g.position.copy(P.p);P.root.rotation.z=0;P.g.visible=!(P.inv>0&&P.inv<1.7&&state==='play'&&Math.floor(time*14)%2);
  if(state==='title'&&W.tit){const[a,b]=W.tit(time);cam.position.set(...a);cam.lookAt(...b)}
  else if(state==='title'){const a=Math.sin(time*.14)*.2;cam.position.set(1.5+a*6,4.6,-4.5);cam.lookAt(3.2+a*3,2.6,-14)}
  else if(cut){cut.t-=dt;cam.position.copy(cut.da);cam.lookAt(cut.a);if(cut.leggi)P.g.visible=false;if(cut.t<=0){cut=null;camPos=null;document.body.classList.remove('cut')}}
  else{const port=cam.aspect<1,D=(port?7.4:6.6)*zoom*(P.dk=mix(P.dk||1,P.mz?P.mz.dist:1,Math.min(1,dt*3))),ty=P.p.y+1.4+(P.mz&&P.mz.bus?.9:0)+(P.alz=mix(P.alz||0,W.eq.v?1.5:0,Math.min(1,dt*3)));if(W.eq.v&&!cdrag){yaw+=Math.atan2(Math.sin(-yaw),Math.cos(-yaw))*Math.min(1,dt*3);pit=mix(pit,.14,Math.min(1,dt*3))}if(state==='fine'){yaw+=Math.atan2(Math.sin(.16-yaw),Math.cos(.16-yaw))*Math.min(1,dt*2.4);pit=mix(pit,.1,Math.min(1,dt*2.4));zoom=mix(zoom,.9,Math.min(1,dt*2.4))};tv2.set(P.p.x,ty,P.p.z);if(!camPos){camPos=tv2.clone();camD=0}camT.copy(camPos.lerp(tv2,1-Math.exp(-dt*14)));camT.x=mix(camT.x,P.p.x,.5);if(state==='fine'&&!port)camT.x+=P.lato=mix(P.lato||0,1.7,Math.min(1,dt*2));else P.lato=0;P.giu=state==='fine'&&port?mix(P.giu||0,1,Math.min(1,dt*2)):0;camT.y-=P.giu;
    tv.set(Math.sin(yaw)*Math.cos(pit),Math.sin(pit)+.05,Math.cos(yaw)*Math.cos(pit)).multiplyScalar(D).add(tv2);tv.y=Math.min(tv.y,(W.copre?W.copre(P.p):W.H||H_)-1.2);const k=raggio(tv2,tv)*D;camD=camD===0||k<camD?k:mix(camD,k,1-Math.exp(-dt*3.5));const u=Math.max(1.5,camD)/D;cam.position.set(camT.x+(tv.x-tv2.x)*u,camT.y+(tv.y-tv2.y)*u+Math.max(0,.5-u)*1.4,camT.z+(tv.z-tv2.z)*u);
    // la visuale non entra mai nelle pareti
    const q=cam.position;if(W.camlim)W.camlim(q);else{if(P.p.z>-44){q.x=Math.max(-12.45,Math.min(12.45,q.x));q.z=Math.min(22.45,q.z)}for(const[z,f]of[[6,Math.abs(q.x)>3.2],[-20,q.x<-5.8||q.x>-4.2&&q.x<3.7||q.x>3.3&&q.y<6.1]])if(f&&Math.abs(q.z-z)<.6)q.z=z+(P.p.z>z?.6:-.6)}
    cam.lookAt(camT)}
  P.want=P.gira>0?P.verso:null;P.anim(state==='fine'?'win':P.on?(sp>.5&&!(P.unto&&!K.u&&!K.d&&!K.l&&!K.r&&!joy.x&&!joy.y&&!MS.run)?'run':'idle'):P.v.y>1?'up':'down',sp,dt,time);P.m.color.set(W.tint);if(state==='title'||P.mz)P.g.visible=false;if(P.mz){P.mz.aggiorna&&P.mz.aggiorna(0);PIL.q.visible=!(P.inv>0&&P.inv<1.7&&state==='play'&&Math.floor(time*14)%2);PIL.upd(dt)}
  W.agg(dt);W.tappi&&W.tappi();W.sun.target.position.copy(state==='title'?tv2.set(4,0,-10):cut?cut.a:P.p);W.sun.position.copy(W.sun.target.position).addScaledVector(W.sd,30);
  for(const b of W.bul)if(!b.got){b.g.rotation.y=time*1.7;b.g.position.y=b.y+Math.sin(time*2+b.x)*.1}
  for(const p of parts)if(p.t>0){p.t-=dt;p.v[1]-=7*dt;p.m.position.x+=p.v[0]*dt;p.m.position.y+=p.v[1]*dt;p.m.position.z+=p.v[2]*dt;const k=Math.max(0,p.t/p.T);p.m.scale.setScalar(.4+k);p.m.material.opacity=k;p.m.visible=p.t>0}
  blob.visible=P.gy>-1e8&&P.g.visible;if(blob.parent!==W.s)W.s.add(blob);blob.position.set(P.p.x,(P.gy??0)+.045,P.p.z);const h=Math.max(0,P.p.y-(P.gy??0));blob.scale.setScalar(Math.max(.35,1-h*.09));blob.material.opacity=.5*Math.max(.35,1-h*.08);}
const blob=new THREE.Mesh(new THREE.CircleGeometry(.62,24).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0,transparent:true,opacity:.5,alphaMap:(()=>{const t=ctex(64,64,g=>{const r=g.createRadialGradient(32,32,4,32,32,32);r.addColorStop(0,'#fff');r.addColorStop(1,'#000');g.fillStyle=r;g.fillRect(0,0,64,64)});t.encoding=THREE.LinearEncoding;return t})(),depthWrite:false}));blob.renderOrder=3;

// ================= comandi =================
const KM={KeyW:'u',ArrowUp:'u',KeyS:'d',ArrowDown:'d',KeyA:'l',ArrowLeft:'l',KeyD:'r',ArrowRight:'r'},jump=()=>{if(state!=='play')return;if(cut&&cut.leggi)cut.t=0;else{jb=.14;jh=1}};
addEventListener('keydown',e=>{const k=KM[e.code];if(state==='title'&&e.code==='Enter'){e.preventDefault();gioca();return}if(state==='play'){if(k){K[k]=1;e.preventDefault()}if(e.code==='Space'){e.preventDefault();if(!e.repeat)jump()}if((e.code==='KeyE'||e.code==='Enter')&&!e.repeat){e.preventDefault();usa()}}if(e.code==='KeyP'||e.code==='Escape')pausa(state==='play');if(e.code==='KeyM')$('snd').click()});
addEventListener('keyup',e=>{const k=KM[e.code];if(k)K[k]=0;if(e.code==='Space')jh=0});
const jE=$('joy'),kn=$('knob'),jm=e=>{const r=jE.getBoundingClientRect(),h=r.width/2;let x=e.clientX-r.left-h,y=e.clientY-r.top-h;const d=Math.hypot(x,y),m=h*.8;if(d>m){x*=m/d;y*=m/d}joy.x=x/m;joy.y=y/m;kn.style.transform=`translate(${x}px,${y}px)`},je=()=>{joy.x=joy.y=0;kn.style.transform=''};
jE.addEventListener('pointerdown',e=>{e.preventDefault();jE.setPointerCapture(e.pointerId);jm(e)});jE.addEventListener('pointermove',e=>{if(jE.hasPointerCapture(e.pointerId))jm(e)});for(const n of['pointerup','pointercancel'])jE.addEventListener(n,je);
$('jump').addEventListener('pointerdown',e=>{e.preventDefault();$('jump').setPointerCapture(e.pointerId);jump()});for(const n of['pointerup','pointercancel'])$('jump').addEventListener(n,()=>jh=0);
$('use').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();usa()});
let cdrag=null,pin=null;const cpt=new Map(),pcl=v=>cl(v,-.05,1.05);
cv.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')return;cpt.set(e.pointerId,[e.clientX,e.clientY]);if(cpt.size===2){const[p,q]=[...cpt.values()];pin={d:Math.hypot(p[0]-q[0],p[1]-q[1])||1,z:zoom};cdrag=null}else cdrag={id:e.pointerId,x:e.clientX,y:e.clientY,a:yaw,b:pit};try{cv.setPointerCapture(e.pointerId)}catch{}});
cv.addEventListener('pointermove',e=>{if(cpt.has(e.pointerId))cpt.set(e.pointerId,[e.clientX,e.clientY]);if(pin&&cpt.size>1){const[p,q]=[...cpt.values()];zoom=cl(pin.z*pin.d/(Math.hypot(p[0]-q[0],p[1]-q[1])||1),.6,1.4)}else if(cdrag&&cdrag.id===e.pointerId){yaw=cdrag.a-(e.clientX-cdrag.x)*.0062;pit=pcl(cdrag.b+(e.clientY-cdrag.y)*.0045)}});
for(const n of['pointerup','pointercancel'])cv.addEventListener(n,e=>{cpt.delete(e.pointerId);if(cpt.size<2)pin=null;cdrag=null});
cv.addEventListener('wheel',e=>{e.preventDefault();if(Math.abs(e.deltaX)>Math.abs(e.deltaY))yaw+=e.deltaX*.004;else zoom=cl(zoom*Math.exp(e.deltaY*.001),.6,1.4)},{passive:false});addEventListener('contextmenu',e=>e.preventDefault());addEventListener('touchstart',()=>document.body.classList.add('touch'),{passive:true,once:true});
// mouse: tieni premuto per correre (i salti partono da soli), clic breve per saltare, tasto destro per guardarti intorno
const MS={x:0,y:0,down:false,t:0,run:false,jx:0,jy:0,aj:null,rot:null},mv=new V3();
function aim(){mv.set(MS.x/innerWidth*2-1,1-MS.y/innerHeight*2,.5).unproject(cam).sub(cam.position).normalize();if(mv.y<-.04){const k=(P.p.y-cam.position.y)/mv.y;if(k>0)return[cam.position.x+mv.x*k,cam.position.z+mv.z*k]}const l=Math.hypot(mv.x,mv.z)||1;return[P.p.x+mv.x/l*40,P.p.z+mv.z/l*40]}
const steer=(x,z)=>{const dx=x-P.p.x,dz=z-P.p.z,d=Math.hypot(dx,dz)||1e-6,k=Math.min(1,d/.8),s=Math.sin(yaw),c=Math.cos(yaw);MS.jx=(dx*c-dz*s)/d*k;MS.jy=(dx*s+dz*c)/d*k;return d};
function landing(ux,uz,from,reach,up,step){const Y=P.p.y;for(let s=from;s<reach;s+=.35)for(const o of[0,.12,-.12,.24,-.24,.36,-.36]){const X=P.p.x+(ux*Math.cos(o)-uz*Math.sin(o))*s,Z=P.p.z+(uz*Math.cos(o)+ux*Math.sin(o))*s,[t,p]=ground(X,Z,Y+up-.42,-.25);if(p&&p!==P.gp&&t>Y-1&&(!step||t>Y+.42)){const cx=p.x-X,cz=p.z-Z,l=Math.hypot(cx,cz)||1,m=Math.min(l,.75);return{p,x:X+cx/l*m-p.x,z:Z+cz/l*m-p.z}}}return null}
function mouseStep(){MS.jx=MS.jy=0;if(K.u||K.d||K.l||K.r||joy.x||joy.y||cut){MS.aj=null;return}if(MS.down&&!MS.run&&performance.now()-MS.t>150)MS.run=true;
  if(MS.aj&&!P.on){jh=1;steer(MS.aj.p.x+MS.aj.x,MS.aj.p.z+MS.aj.z);return}if(MS.aj&&P.on&&P.v.y<=0){MS.aj=null;jh=0}
  if(!MS.run)return;const[tx,tz]=aim(),d=steer(tx,tz);if(d<.35){MS.jx=MS.jy=0;return}if(P.mz||!P.on||d<.75)return;const ux=(tx-P.p.x)/d,uz=(tz-P.p.z)/d,Y=P.p.y;
  const step=W.pr.some(p=>p.top>Y+.42&&p.top<Y+2.02&&p.bot<Y+1.7&&(p.k===0?Math.abs(P.p.x+ux*.8-p.x)<p.hx+.3&&Math.abs(P.p.z+uz*.8-p.z)<p.hz+.3:Math.hypot(P.p.x+ux*.8-p.x,P.p.z+uz*.8-p.z)<p.r+.3)),giu=ground(P.p.x+ux*.55,P.p.z+uz*.55,Y,.05)[0]<Y-1.2;
  if(!step&&!giu)return;const a=landing(ux,uz,step?.8:1,4.6,2.02,step);if(a){MS.aj=a;jb=.14;jh=1}}
cv.addEventListener('mousedown',e=>{if(state!=='play'||document.body.classList.contains('touch'))return;e.preventDefault();window.focus();MS.x=e.clientX;MS.y=e.clientY;if(e.button===2||e.ctrlKey){MS.rot={x:e.clientX,y:e.clientY,a:yaw,b:pit};return}if(e.button===0){MS.down=true;MS.run=false;MS.t=performance.now()}});
addEventListener('mousemove',e=>{MS.x=e.clientX;MS.y=e.clientY;if(MS.rot&&e.buttons){yaw=MS.rot.a-(e.clientX-MS.rot.x)*.0062;pit=pcl(MS.rot.b+(e.clientY-MS.rot.y)*.0045)}});
addEventListener('mouseup',e=>{MS.rot=null;if(!MS.down)return;const b=!MS.run;MS.down=MS.run=false;if(b){jump();setTimeout(()=>{if(!MS.aj)jh=0},260)}});
addEventListener('blur',()=>{if(W){fermo();MS.rot=null;if(state==='play'&&!window.__bot)pausa(true)}});document.addEventListener('visibilitychange',()=>{if(document.hidden&&state==='play')pausa(true)});

// ================= menu =================
// i livelli, in ordine: uscendo dal portone si passa al successivo
const LV=[{nome:'La città',mk:mkCitta,rec:'rec0',fine:'Sei in officina!'},{nome:'L\'officina',mk:mkOfficina,rec:'rec',fine:'Officina aperta!'},{nome:'Il piazzale',mk:mkPiazzale,rec:'rec2',fine:'Piazzale superato!'},{nome:'La sala collaudo',mk:mkCollaudo,rec:'rec3',fine:'Collaudo superato!'}];
// chi aveva gia' aperto i livelli dell'officina se li ritrova aperti (la citta' e' arrivata dopo)
let LIV=0,arrivato=store.get('tappa',(v=>v?v+1:0)(Math.max(store.get('liv',0),record!=null?1:0)));if(window.IMG)arrivato=3;   // nel file di prova sono tutti aperti
function scelte(){$('liv').querySelectorAll('button').forEach((b,i)=>{const a=i<=arrivato;b.disabled=!a;b.setAttribute('aria-pressed',i===LIV);b.textContent=(i+1)+'. '+['Città','Officina','Piazzale','Collaudo'][i];b.setAttribute('aria-label',b.textContent+(a?'':', chiuso: finisci il livello prima'))})}
function livello(i){LIV=i;record=store.get(LV[i].rec,null);scelte();nuova()}
function nuova(){if(W)W.s.traverse(o=>{if(o.isMesh&&o.geometry!==pG){o.geometry.dispose();for(const m of[].concat(o.material)){if(m.map&&m.map.isCanvasTexture)m.map.dispose();if(m.emissiveMap)m.emissiveMap.dispose()}}});if(W&&W.sun.shadow.map){W.sun.shadow.map.dispose();W.sun.shadow.map=null}PIL??=mkPilota();PIL.q.removeFromParent();P.mz=null;W=LV[LIV].mk();W.uscita??=()=>W.albaT&&P.p.z<-49;if(W.id==='officina')W.eqp=[-2.6,-31.7];dress(W);W.s.add(P.g);hearts=3;tempo=0;time=0;P.p.set(0,0,15.5);P.v.set(0,0,0);P.safe=(W.zone||ZONE)[0];P.zi=0;P.on=true;P.inv=P.kb=P.gira=P.win=P.air=0;P.hd=Math.PI;yaw=0;pit=.3;zoom=1;cut=null;P.mz=null;P.dk=1;$('fade').classList.remove('on');PIL.q.removeFromParent();document.body.classList.remove('mezzo');document.body.classList.remove('cut');camPos=null;vicino=null;hud()}
function gioca(){audio();if(state==='fine')nuova();$('title').hidden=$('res').hidden=true;document.body.classList.add('playing');state='play';camPos=null;toast(LV[LIV].nome)}
function pausa(si){if(si&&state!=='play'||!si&&state!=='pausa')return;fermo();state=si?'pausa':'play';$('pau').hidden=!si}
$('avanti').onclick=()=>{livello((LIV+1)%LV.length);state='title';gioca()};$('liv').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{if(i!==LIV)livello(i)});$('lvb').onclick=()=>{$('pau').hidden=true;document.body.classList.remove('playing','cut');$('toast').classList.remove('on');nuova();state='title';$('title').hidden=false};
$('go').onclick=gioca;$('again').onclick=gioca;$('pz').onclick=()=>pausa(true);$('rip').onclick=()=>pausa(false);$('rst').onclick=()=>{$('pau').hidden=true;nuova();state='pausa';gioca()};
const son=()=>{$('snd').classList.toggle('off',mute);$('snd').setAttribute('aria-label',mute?'Accendi i suoni':'Spegni i suoni')};$('snd').onclick=()=>{mute=!mute;store.set('mute',mute);audio();if(mg)mg.gain.value=mute?0:VOL;son()};son();

// ================= avvio =================
let last=0,acc=0,slow=0,fr=0;const DT=1/90;
function frame(t){requestAnimationFrame(frame);const d=Math.min(.05,(t-last)/1000||.016);last=t;if(window.__stop||!W)return;uT.value+=d;if(state==='play'){acc+=d;while(acc>=DT&&state==='play'){step_(DT);acc-=DT}}else if(state==='title'||state==='fine'||state==='perso'){time+=d;for(const f of W.tick)f(time,d);if(state==='perso'){P.v.x=P.v.z=0;P.v.y=Math.max(-22,P.v.y-W.g*d);P.p.y+=P.v.y*d;P.on=P.p.y<=P.gy;if(P.on){P.p.y=P.gy;P.v.y=0}}}view(d);R.toneMappingExposure=W.exp;render();
  if(state==='play'){fr++;slow+=d;if(fr===90){if(slow/90>1/38){if(M3&&M3.pelo.instanceCount>6)M3.pelo.instanceCount-=3;else if(PR>1.15)PR=Math.max(1.15,PR*.82);else if(CINE.q>0)CINE.q--;else PR=Math.max(.85,PR*.82);size()}fr=0;slow=0}}}
(async()=>{const tl=new THREE.TextureLoader(),I=window.IMG||{},riprova=(u,n=3)=>tl.loadAsync(u).catch(e=>{if(!n)throw e;return new Promise(r=>setTimeout(r,800)).then(()=>riprova(u,n-1))});if(window.IMG)document.body.classList.add('solo');await Promise.all([['hero','hero.webp'],['schiena','schiena.webp'],['heroR','hero_r.webp?v=2'],['schienaR','schiena_r.webp'],['guida','guida.webp'],['guidaR','guida_r.webp'],['muso','mimi_muso.webp'],['occhio','mimi_occhio.webp']].map(([n,u])=>riprova(I[u]||u).then(t=>{t.encoding=THREE.sRGBEncoding;t.anisotropy=4;TX[n]=t})));
  TX.hero.rows=TX.hero.image.height/352;for(const t of[TX.heroR,TX.schienaR,TX.guidaR])t.encoding=THREE.LinearEncoding;for(const t of[TX.hero,TX.schiena,TX.heroR,TX.schienaR,TX.guida,TX.guidaR]){t.generateMipmaps=false;t.minFilter=THREE.LinearFilter;t.needsUpdate=true}
  try{await Promise.race([document.fonts.load('400 40px "Lilita One"'),new Promise(r=>setTimeout(r,1500))])}catch{}
  P=makePezz();Object.assign(P,{p:new V3(0,0,15.5),v:new V3()});livello(arrivato<LV.length&&!window.IMG&&store.get(LV[arrivato].rec,null)==null?arrivato:0);state='title';$('ld').hidden=true;$('go').hidden=$('liv').hidden=false;requestAnimationFrame(frame)})().catch(e=>{console.error(e);$('ld').textContent='Non riesco a caricare il gioco. Riapri la pagina.'});
