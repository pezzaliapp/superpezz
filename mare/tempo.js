// ================= livelli e maltempo =================
// Lo stesso file serve a Garmisch, Avventura e Mare: se lo cambi, copialo in tutte e tre le cartelle.
// Facile lascia il mondo com'era; Medio e Difficile cambiano cielo, nebbia e luce e aggiungono neve o pioggia.
let liv=0;const LN=['Facile','Medio','Difficile'],kL=(k,l=liv)=>l?k+'.l'+l:k,LV=()=>EV[ev].lv?.[liv]||{};
const METEO={
  neve:{fog:'#c6d4e1',near:6,far:108,cala:.25,top:'#8fa7bf',li:1.35,hi:.95,vel:.9,mt:1,nu:'#dfe7ee',look:{ray:0,sat:1.05,hi:[1,1,1],lo:[.95,.99,1.05]},
    fiocchi:{n:1900,v:[1.6,-3.4,0],s:46,a:.95},rum:['bandpass',420,.03]},
  bufera:{fog:'#b4c2d0',near:1,far:66,cala:.3,top:'#8494a6',li:.6,hi:1.08,vel:1,mt:1,nu:'#b9c5d0',look:{ray:0,sat:.96,hi:[1,1,1.01],lo:[.94,.98,1.05]},
    fiocchi:{n:9000,v:[2.5,-5,0],s:60,a:1},gocce:{n:1500,v:[2.5,-5,0],a:.5,g:3.2,l:1.5},rum:['bandpass',330,.085]},
  pioggia:{fog:'#9fb3c0',near:3,far:60,cala:.25,top:'#5e798e',li:1.15,hi:.85,vel:.95,mt:1,nu:'#a9b6c0',acqua:['#0c4f70','#2b98a0','#7cd6c8',.75],look:{ray:0,sat:1.05,hi:[1,1,1],lo:[.94,1,1.05]},
    gocce:{n:1700,v:[-1.5,-15,2],a:.42},rum:['highpass',1700,.022]},
  temporale:{fog:'#64778a',near:0,far:37,cala:.25,top:'#2c3b4c',li:.62,hi:.82,vel:1,mt:1,nu:'#4a5664',acqua:['#0b3a52','#1f7480','#6cc4ba',.9],look:{ray:0,sat:1,hi:[1,1,1.02],lo:[.94,.99,1.06]},
    gocce:{n:3200,v:[-5,-18,3],a:.55},rum:['highpass',1500,.036],lampi:1},
  // per il parapendio: pioggia fitta e raffiche, ma niente fulmini
  rovescio:{fog:'#8394a2',near:2,far:60,cala:.25,top:'#4c6072',li:.85,hi:.85,vel:1,mt:1,nu:'#6d7a86',acqua:['#0c455f','#25868f','#74cfc6',.85],look:{ray:0,sat:1.02,hi:[1,1,1],lo:[.94,1,1.05]},
    gocce:{n:2400,v:[-3,-16,2],a:.48},rum:['highpass',1600,.03]}};
const MT={v:0,t:0,prox:5,f:0,lt:9,cp:new V3(),cv:new V3()},B3=[30,18,30];

function fiocchi(w){const n=touch?4200:9000,p=new Float32Array(n*3),r=new Float32Array(n);for(let i=0;i<n;i++){p.set([Math.random()*B3[0],Math.random()*B3[1],Math.random()*B3[2]],i*3);r[i]=Math.random()}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('r',new THREE.BufferAttribute(r,1));
  const m=new THREE.Points(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,fog:false,toneMapped:false,uniforms:{t:uT,c:{value:cam.position},o:{value:new V3()},s:{value:40},al:{value:1},h:{value:1}},
    vertexShader:`uniform vec3 c,o;uniform float t,s,h;attribute float r;varying float k;const vec3 B=vec3(${B3.map(v=>v+'.').join()});void main(){vec3 q=position+o*(.75+.5*floor(r*3.)/2.)+vec3(sin(t*1.3+r*40.)*.35,0.,cos(t*1.1+r*31.)*.35);q=mod(q-c,B)-B*.5+c;vec4 v=viewMatrix*vec4(q,1.);k=smoothstep(15.,9.,-v.z)*smoothstep(.7,2.4,-v.z);gl_PointSize=clamp(s*h*(.5+r*.9)/-v.z,1.3,13.*h);gl_Position=projectionMatrix*v;}`,
    fragmentShader:'uniform float al;varying float k;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(1.,1.,1.,smoothstep(.5,.12,d)*k*al);}'}));m.frustumCulled=false;m.renderOrder=7;w.s.add(m);return m}

function gocce(w){const n=touch?1700:3200,p=new Float32Array(n*12),e=new Float32Array(n*8),I=[];for(let i=0;i<n;i++){const q=[Math.random()*B3[0],Math.random()*B3[1],Math.random()*B3[2]];for(let j=0;j<4;j++){p.set(q,(i*4+j)*3);e.set([j>>1,j%2?1:-1],(i*4+j)*2)}const a=i*4;I.push(a,a+1,a+2,a+2,a+1,a+3)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('e',new THREE.BufferAttribute(e,2));g.setIndex(I);
  const m=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,fog:false,toneMapped:false,side:THREE.DoubleSide,uniforms:{c:{value:cam.position},o:{value:new V3()},f:{value:new V3()},al:{value:.4},g:{value:1}},
    vertexShader:`uniform vec3 c,o,f;uniform float g;attribute vec2 e;varying float k;varying float u;const vec3 B=vec3(${B3.map(v=>v+'.').join()});void main(){vec3 q=mod(position+o-c,B)-B*.5+c;vec4 v=viewMatrix*vec4(q,1.);vec3 d=(viewMatrix*vec4(f,0.)).xyz;vec3 l=normalize(cross(d,v.xyz)+vec3(1e-4,0.,0.));v.xyz+=d*e.x+l*e.y*max(.006,-v.z*.0011)*g;k=smoothstep(15.,8.,-v.z)*smoothstep(1.2,3.,-v.z);u=e.x;gl_Position=projectionMatrix*v;}`,
    fragmentShader:'uniform float al;varying float k,u;void main(){gl_FragColor=vec4(.86,.93,1.,k*al*(.35+.65*u));}'}));m.frustumCulled=false;m.renderOrder=7;w.s.add(m);return m}

// fulmine: una striscia spezzata, lontana, ridisegnata ogni volta
function fulmine(w){const N=15,g=new THREE.BufferGeometry(),p=new Float32Array((N*2+12)*3),I=[];for(let i=0;i<N-1;i++){const a=i*2;I.push(a,a+1,a+2,a+2,a+1,a+3)}for(let i=0;i<5;i++){const a=N*2+i*2;I.push(a,a+1,a+2,a+2,a+1,a+3)}g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setIndex(I);
  const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:0xf2f6ff,transparent:true,depthWrite:false,fog:false,toneMapped:false,side:THREE.DoubleSide}));m.frustumCulled=false;m.visible=false;m.renderOrder=-6;w.s.add(m);
  return{m,nuovo(){const P_=[];let x=0;for(let i=0;i<N;i++){const k=i/(N-1);P_.push([x,330*(1-k)]);x+=(Math.random()-.5)*46;const l=2.6*(1-k*.75);p.set([P_[i][0]-l,P_[i][1],0,P_[i][0]+l,P_[i][1],0],i*6)}let[a,b]=P_[5];const s=Math.random()<.5?-1:1;for(let i=0;i<6;i++){const l=1.5*(1-i/6);p.set([a-l,b,0,a+l,b,0],(N+i)*6);a+=s*(10+Math.random()*16);b-=17}g.attributes.position.needsUpdate=true;const fw=cam.getWorldDirection(new V3()),la=Math.atan(Math.tan(cam.fov*Math.PI/360)*cam.aspect),an=Math.atan2(fw.x,-fw.z)+(Math.random()<.5?-1:1)*la*(.3+Math.random()*.5);m.position.set(cam.position.x+Math.sin(an)*950,0,cam.position.z-Math.cos(an)*950);m.rotation.y=-an}}}

// prende nota di com'e' il mondo col sole, per poterlo rimettere uguale
function base(w){const o=w.bs={id:w.id,env:[w.s.environment],fc:w.s.fog.color.clone(),fn:w.s.fog.near,ff:w.s.fog.far,d:{},li:w.sun.intensity,nu:[]};for(const k of'abcs')o.d[k]=w.dome.material.uniforms[k].value.clone();
  w.s.traverse(q=>{if(q.isHemisphereLight){o.h=q;o.hi=q.intensity}if(q.renderOrder===-9&&q.material?.uniforms?.k){o.v=q.material.uniforms;o.va=o.v.a.value.clone();o.vb=o.v.b.value.clone();o.vk=o.v.k.value}if(q.isSprite&&q.renderOrder===-8)o.nu.push([q.material,q.material.color.clone(),q])});
  if(w.acqua)o.ac=w.acqua.map(u=>u.value.clone());if(w.swv)o.wv=w.wv.map(v=>v[2]);return o}

function meteo(w){const L=LV(),M=METEO[L.m],l=M?liv:0;
  // ostacoli in piu': ognuno compare dal suo livello in su
  for(const s of w.solid||[])if(s.min)s.m.visible=s.min<=liv;
  if(!M&&!w.bs)return w.mm=null;const o=w.bs||base(w),d=w.dome.material.uniforms,f=w.s.fog;w.mm=M||null;
  MT.v=0;MT.prox=4+Math.random()*3;MT.lt=9;MT.f=0;
  for(const k of'abcs')d[k].value.copy(o.d[k]);f.color.copy(o.fc);f.near=o.fn;f.far=o.ff;w.sun.intensity=o.li;o.h.intensity=o.hi;if(o.v){o.v.a.value.copy(o.va);o.v.b.value.copy(o.vb);o.v.k.value=o.vk}for(const[m,c,q]of o.nu){m.color.copy(c);q.visible=!M}
  o.ac?.forEach((c,i)=>w.acqua[i].value.copy(c));
  if(w.swv){const k=L.mare||1;w.wv.forEach((v,i)=>{v[2]=o.wv[i]*k;w.swv[i].z=v[2]});w.sam.value=w.wv.reduce((a,v)=>a+v[2],0)}
  // la foschia sale anche sul cielo basso e nasconde le isole lontane
  for(const u of[d.nb,o.v?.nb])if(u)u.value=M?.17:0;
  w.id=o.id;if(w.fio)w.fio.visible=false;if(w.goc)w.goc.visible=false;if(w.ful)w.ful.m.visible=false;if(w.pal)w.pal.visible=!!M;
  if(M){const F_=lin(M.fog);d.a.value.copy(lin(M.top));d.b.value.copy(F_);d.c.value.copy(F_);d.s.value.setRGB(0,0,0);f.color.set(M.fog);const vi=L.vis||1;f.near=M.near*vi;f.far=M.far*vi;w.sun.intensity=M.li;o.h.intensity=M.hi;
    if(o.v){o.v.a.value.set(M.fog);o.v.b.value.set(M.top);o.v.k.value=M.vel}for(const[m]of o.nu)m.color.set(M.nu);
    const aq=L.acqua||M.acqua;if(aq)w.acqua?.forEach((u,i)=>u.value.lerp(lin(aq[i%2+(i===4?2:0)]),aq[3]));
    const id=o.id+'.'+L.m;LOOK[id]??={...LOOK[o.id],...M.look};w.id=id;
    if(!o.env[l]){const real=w.dome;w.dome=new THREE.Mesh(new THREE.SphereGeometry(900,32,20),real.material);skyLight(w,LOOK[id]);w.dome=real;o.env[l]=w.s.environment}
    if(M.fiocchi){const q=w.fio??=fiocchi(w),c=M.fiocchi,u=q.material.uniforms;q.visible=true;q.geometry.setDrawRange(0,Math.round(c.n*(touch?.46:1)));u.s.value=c.s;u.al.value=c.a}
    if(M.gocce){const q=w.goc??=gocce(w),c=M.gocce;q.visible=true;q.geometry.setDrawRange(0,Math.round(c.n*(touch?.52:1))*6);q.material.uniforms.al.value=c.a;q.material.uniforms.g.value=c.g||1}
    if(M.lampi)w.ful??=fulmine(w)}
  w.s.environment=o.env[l];
  if(w.mt)w.mt.visible=!(M&&M.mt>=1);
  // montagne o colline lontane: sfumano nella foschia
  const mm=w.mt?.material;if(mm?.uniforms?.nb){const c=M?lin(M.fog):lin('#ffffff');mm.uniforms.nb.value.set(c.r,c.g,c.b,M?M.mt:0)}else if(mm)mm.color.set(M?M.nu:'#ffffff')}

// vento di lato a raffiche: morbido, prevedibile, mai a scatti
const raffica=t=>{const a=Math.sin(t*.62)*.75+Math.sin(t*1.37+1)*.45;return cl(a*1.15,-1,1)*sm(2,6,t)};
function meteoPasso(dt){const w=W,M=w.mm;rumore(dt,M);if(!M)return;MT.t+=dt;const c=cam.position;MT.cv.copy(c).sub(MT.cp).divideScalar(Math.max(dt,1e-3));MT.cp.copy(c);if(MT.cv.length()>130)MT.cv.set(0,0,0);
  for(const[q,k]of[[w.fio,M.fiocchi],[w.goc,M.gocce]])if(k){const u=q.material.uniforms,o=u.o.value,vx=k.v[0]*(LV().w?0:1)+MT.v*(k.g?4.6:3.4);o.x+=vx*dt;o.y+=k.v[1]*dt;o.z+=k.v[2]*dt;
    // le tre velocita' dei fiocchi sono .75, 1 e 1.25 volte o: ogni 4 giri del riquadro tornano in fase
    for(const[a,i]of[['x',0],['y',1],['z',2]])o[a]%=B3[i]*4;
    if(u.h)u.h.value=cv.height/820;if(u.f)u.f.value.set(vx,k.v[1],k.v[2]).addScaledVector(MT.cv,-.45).multiplyScalar(-.034*(k.l||1))}
  // banchi di neve o pioggia: la vista si chiude e si riapre piano
  {const p=sm(-.25,.85,Math.sin(MT.t*.55)*.7+Math.sin(MT.t*.23+2)*.4);const vi=LV().vis||1;w.s.fog.far=M.far*vi*(1-M.cala*p);w.s.fog.near=M.near*vi*(1-.6*p)}
  if(M.lampi){const o=w.bs;MT.lt+=dt;if(state==='play'){MT.prox-=dt;if(MT.prox<=0){MT.prox=7+Math.random()*6;MT.lt=0;w.ful.nuovo();tuono(.9+Math.random()*1.4)}}
    // due bagliori morbidi, mai un lampeggio veloce; chi ha chiesto meno movimento vede solo il fulmine
    const t=MT.lt,f=reduce?0:Math.min(1,t*14)*Math.exp(-t*4.5)*.9;w.ful.m.visible=t<.34;w.ful.m.material.opacity=1-sm(.12,.34,t);
    if(f>.002||MT.f>.002){MT.f=f;const F_=lin(M.fog),L_=lin('#c4d3ea'),d=w.dome.material.uniforms;o.h.intensity=M.hi*(1+f*.9);d.a.value.copy(lin(M.top)).lerp(L_,f*.45);d.b.value.copy(F_).lerp(L_,f*.45);w.s.fog.color.set(M.fog).lerp(new THREE.Color('#c4d3ea'),f*.35)}}}

// ---- suoni del tempo: bassi, sotto a tutto il resto ----
let rum;function rumore(dt,M){if(!ac||!wind)return;if(!rum){if(!M)return;const s=ac.createBufferSource();s.buffer=wind.buffer;s.loop=true;s.playbackRate.value=.93;const f=ac.createBiquadFilter(),g=ac.createGain();g.gain.value=0;s.connect(f);f.connect(g);g.connect(mg);s.start();rum={f,g}}
  const on=M&&(state==='play'||state==='count');if(on){rum.f.type=M.rum[0];rum.f.frequency.value=M.rum[1]*(1+Math.abs(MT.v)*.06);rum.f.Q.value=.5}rum.g.gain.value+=((on?M.rum[2]*(LV().w?.55+Math.abs(MT.v)*.2:1):0)-rum.g.gain.value)*Math.min(1,dt*3)}
function tuono(r){if(!ac||mute||!wind)return;const t=ac.currentTime+r,s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=wind.buffer;s.playbackRate.value=.5;f.type='lowpass';f.frequency.setValueAtTime(190,t);f.frequency.exponentialRampToValueAtTime(60,t+2.8);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.3,t+.18);g.gain.exponentialRampToValueAtTime(.12,t+.9);g.gain.exponentialRampToValueAtTime(.001,t+3);s.connect(f);f.connect(g);g.connect(mg);s.start(t);s.stop(t+3.1)}

// ================= scelta del livello =================
// recL(gara,livello) arriva dal gioco: {m:medaglia (3 = nessuna), t:record scritto}
// sul computer di prova, con #prova in fondo all'indirizzo, i livelli sono tutti aperti
const PROVA=location.hostname==='localhost'&&location.hash==='#prova',aperto=(e,l)=>l===0||PROVA||recL(e,l-1).m<3;
const NUV='<path d="M7 15.5a4 4 0 0 1 .3-8A5.4 5.4 0 0 1 17.6 9a3.3 3.3 0 0 1-.4 6.5z" fill="#fff"/>',ICO={sole:'<circle cx="12" cy="12" r="5" fill="#ffc62b"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2" stroke="#ffc62b" stroke-width="2.2" stroke-linecap="round"/>',
  neve:NUV+'<g fill="#fff"><circle cx="8" cy="19" r="1.3"/><circle cx="12.5" cy="21" r="1.3"/><circle cx="16.5" cy="18.7" r="1.3"/></g>',bufera:'<path d="M2 8h12a3 3 0 1 0-3-3M2 12.5h17a2.6 2.6 0 1 1-2.5 3.4M2 17h9a2.4 2.4 0 1 1-2.3 3" fill="none" stroke="#fff" stroke-width="2.1" stroke-linecap="round"/>',
  rovescio:'<path d="M2 7h11a2.8 2.8 0 1 0-2.8-2.8M2 11.5h16a2.5 2.5 0 1 1-2.4 3.2" fill="none" stroke="#fff" stroke-width="2.1" stroke-linecap="round"/><path d="M5 16l-1 4M9.5 17l-1 4M14 18.5l-.8 3" stroke="#9fdcff" stroke-width="2" stroke-linecap="round"/>',pioggia:NUV+'<path d="M8 18l-1 3M12.5 18l-1 3M17 18l-1 3" stroke="#9fdcff" stroke-width="2" stroke-linecap="round"/>',temporale:NUV+'<path d="M13 12.5l-4 5.6h3l-1.4 4.4 5-6.2h-3l1.9-3.8z" fill="#ffc62b"/>',lucchetto:'<rect x="5" y="11" width="14" height="10" rx="2.5" fill="#fff"/><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="#fff" stroke-width="2.3"/>'};
function livelli(e){const b=$('lvb');b.textContent='';$('lvn').textContent=EV[e].n;EV[e].lv.forEach((L,l)=>{const ok=aperto(e,l),r=recL(e,l),q=document.createElement('button');q.className='lv l'+l;q.disabled=!ok;q.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true">${ICO[ok?L.m||'sole':'lucchetto']}</svg><span><b></b><small></small></span>${ok?`<i class="md m${r.m}"></i>`:''}`;const s=q.children[1].children;s[0].textContent=LN[l];s[1].textContent=!ok?'Si apre con una medaglia in '+LN[l-1]:r.t?'Record: '+r.t:L.d;q.onclick=()=>pick(e,l);b.append(q)});show('liv')}
// le tre medagliette sulla scheda del menu
const mini=e=>`<span class="tri">${EV[e].lv.map((_,l)=>`<i class="md m${recL(e,l).m}"></i>`).join('')}</span>`;
function recMax(e){for(let l=2;l>=0;l--){const r=recL(e,l);if(r.t)return l?LN[l]+': '+r.t:'Record: '+r.t}return''}
// pulsante dopo la gara: se il livello dopo e' aperto si va li', se no alla gara dopo
const dopo=()=>EV[ev].lv&&liv<2&&aperto(ev,liv+1)?liv+1:0;
