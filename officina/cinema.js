// ================= resa cinematografica =================
// Tutto calcolato dal browser: nessun servizio esterno, nessun costo.
const CINE={q:2,intro:0};
// luce, raggi e colore di ogni mondo
const LOOK={
  hub:{th:.62,bl:.5,ray:0,hi:[1.02,1.02,1],lo:[.95,1.02,1.03],sat:1.1,con:1.06,env:.55,hemi:.75,sky:['#1c4a55','#3a2150','#0a1512'],spots:[['#4ff0c1',.4],['#b48cff',2.6],['#ff9a5a',4.4]]},
  bosco:{th:.86,bl:.26,ray:.3,rc:[1,.9,.66],hi:[1.05,1.01,.94],lo:[.95,1,1.06],sat:1.1,con:1.08,env:.5,hemi:.62},
  citta:{th:.6,bl:.55,ray:0,hi:[1.03,.99,1.04],lo:[.95,.98,1.07],sat:1.12,con:1.07,env:.85,hemi:.75,sky:['#1a1440','#5a2a6a','#c0602a'],spots:[['#ff5ac8',.6],['#4ff0c1',2.4],['#5ab8ff',4.2],['#ffcf5a',5.4]]},
  luna:{sun:.74,th:.82,bl:.34,ray:0,hi:[1.02,1.01,1],lo:[.95,.99,1.08],sat:1.08,con:1.1,env:.4,hemi:.7,sky:['#05060f','#1a2348','#3a3f55'],spots:[['#9fc4ff',3.4],['#fff2dc',1]]},
  vulcano:{th:.68,bl:.5,ray:.2,rc:[1,.5,.22],hi:[1.06,1,.93],lo:[1.02,.95,1.02],sat:1.1,con:1.08,env:.6,hemi:.72}};

// ---- dettaglio dei materiali: grana, rilievo e consumo della pietra ----
const DN=`varying vec3 vDp;
// formula stabile: la precedente, sui telefoni, poteva spezzare i disegni in quadretti
float dh(vec3 p){p=p-251.*floor(p/251.);p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
float dn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(dh(i),dh(i+vec3(1,0,0)),f.x),mix(dh(i+vec3(0,1,0)),dh(i+vec3(1,1,0)),f.x),f.y),mix(mix(dh(i+vec3(0,0,1)),dh(i+vec3(1,0,1)),f.x),mix(dh(i+vec3(0,1,1)),dh(i+vec3(1,1,1)),f.x),f.y),f.z);}
`;
function dress1(m,amt){m.onBeforeCompile=s=>{s.uniforms.dA={value:amt};
  s.vertexShader='varying vec3 vDp;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vDp=position;');
  s.fragmentShader='uniform float dA;\n'+DN+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   float dF=1.-smoothstep(14.,46.,length(vViewPosition));float dB=dn(vDp*.9),dM=dn(vDp*3.7),dS=mix(.5,dn(vDp*11.),dF);
   float dHt=dB*.5+dM*.34+dS*.16;diffuseColor.rgb*=1.+dA*(dHt-.5)*1.15;`)
  .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n roughnessFactor=clamp(roughnessFactor-(dM-.5)*.28*dA,.04,1.);')
  .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
   {vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);float hh=(dM*.62+dS*.3)*.11*dA*dF;vec3 r1=cross(sy,normal),r2=cross(normal,sx);float de=dot(sx,r1);
    if(abs(de)>1e-9)normal=normalize(abs(de)*normal-sign(de)*(dFdx(hh)*r1+dFdy(hh)*r2));}`)};m.needsUpdate=true}

// ---- luce ambiente presa dal cielo del mondo ----
let pmrem;
function skyLight(w,L){if(L.amb){w.s.environment=L.amb;return}pmrem??=new THREE.PMREMGenerator(R);const s=new THREE.Scene();
  if(w.dome){const d=new THREE.Mesh(w.dome.geometry,w.dome.material);d.scale.setScalar(.1);s.add(d)}
  else{const[a,b,c]=L.sky.map(h=>new THREE.Color(h).convertSRGBToLinear());s.add(new THREE.Mesh(new THREE.SphereGeometry(80,24,16),new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:{a:{value:a},b:{value:b},c:{value:c}},vertexShader:'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 a,b,c;varying vec3 v;void main(){float h=normalize(v).y;gl_FragColor=vec4(h>0.?mix(b,a,pow(h,.55)):mix(b,c,min(1.,-h*2.)),1.);}'})));
    for(const[h,an]of L.spots){const m=new THREE.Mesh(new THREE.SphereGeometry(9,12,8),new THREE.MeshBasicMaterial({color:new THREE.Color(h).convertSRGBToLinear().multiplyScalar(5),toneMapped:false}));m.position.set(Math.cos(an)*55,16,Math.sin(an)*55);s.add(m)}}
  const t=pmrem.fromScene(s,.03,.1,400);w.s.environment=L.amb=t.texture;if(!w.dome)for(const m of s.children){m.geometry.dispose();m.material.dispose()}}

// ---- via lattea per la Luna ----
function galaxy(w){const m=new THREE.Mesh(new THREE.SphereGeometry(850,32,20),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,toneMapped:false,vertexShader:'varying vec3 v;void main(){v=position/850.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:DN.replace('varying vec3 vDp;','')+`varying vec3 v;void main(){vec3 d=normalize(v);float b=dot(d,normalize(vec3(.45,.72,.35)));vec3 q=d*5.;float f=dn(q)*.5+dn(q*2.3)*.28+dn(q*5.1)*.14+dn(q*11.)*.08;float k=exp(-b*b*16.)*smoothstep(.26,.8,f);float dust=smoothstep(.42,.66,dn(q*1.7+4.)*.6+dn(q*4.3)*.4)*exp(-b*b*70.);
  vec3 c=vec3(.012,.016,.04)+mix(vec3(.16,.22,.5),vec3(.62,.44,.62),f)*k*.95;c*=1.-dust*.6;float s=dh(floor(d*260.));c+=step(.9984,s)*vec3(.8,.85,1.)*(.25+k);gl_FragColor=vec4(c,1.);}`}));m.renderOrder=-11;m.frustumCulled=false;w.s.add(m);w.tick.push(()=>m.position.copy(cam.position))}

// ---- veli di nuvole nel cielo ----
function skyVeil(w,a,b,k){const m=new THREE.Mesh(new THREE.SphereGeometry(860,40,16,0,TAU,0,Math.PI*.5),new THREE.ShaderMaterial({side:THREE.BackSide,transparent:true,depthWrite:false,fog:false,toneMapped:false,uniforms:{t:uT,a:{value:new THREE.Color(a)},b:{value:new THREE.Color(b)},k:{value:k},sd:{value:w.sd.clone()}},vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:DN.replace('varying vec3 vDp;','')+`uniform float t,k;uniform vec3 a,b,sd;varying vec3 v;float F(vec2 p){vec3 q=vec3(p,t*.012);return dn(q)*.5+dn(q*2.1+3.)*.27+dn(q*4.4+7.)*.15+dn(q*9.1)*.08;}
  void main(){vec3 d=normalize(v);vec2 p=d.xz/(d.y+.12)*1.5+vec2(t*.008,0.);float w=F(p*.6),f=F(p*vec2(1.,1.9)+w*1.6);float al=smoothstep(.44,.78,f)*smoothstep(.02,.24,d.y);float l=clamp(.5+(f-F(p*vec2(1.,1.9)+w*1.6-sd.xz*.16))*3.2,0.,1.);gl_FragColor=vec4(mix(b,a,l),al*k);}`}));m.renderOrder=-9;m.frustumCulled=false;w.s.add(m);w.tick.push(()=>m.position.copy(cam.position))}

function dress(w){const L=LOOK[w.id],seen=new Set();
  if(w.id==='luna')galaxy(w);if(w.id==='bosco')skyVeil(w,'#ffffff','#b9d6ee',.62);if(w.id==='vulcano')skyVeil(w,'#c0502a','#24101a',.8);
  skyLight(w,L);
  w.s.traverse(o=>{if(o.isHemisphereLight)o.intensity*=L.hemi;if(o.isDirectionalLight)o.intensity*=L.sun||1;if(!o.isMesh)return;for(const m of[].concat(o.material)){if(!m.isMeshStandardMaterial||seen.has(m))continue;seen.add(m);
    if(m===bladeM||m===leafM){m.envMapIntensity=.3;continue}
    m.envMapIntensity=L.env*(m.metalness>.45&&w.id==='hub'&&m.metalness<.8?.3:1);for(const t of[m.map,m.emissiveMap])if(t)t.anisotropy=Math.min(8,R.capabilities.getMaxAnisotropy());
    if(o.receiveShadow&&!m.transparent&&!Object.hasOwn(m,'onBeforeCompile'))dress1(m,m.metalness>.3?.45:m.map?.75:1)}});
  return w}

// ---- immagine finale: bagliori, raggi, colore, vignettatura ----
const post=(()=>{const V='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',S=new THREE.Scene(),C=new THREE.Camera(),g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));g.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,2,0,0,2],2));
  const Q=new THREE.Mesh(g);Q.frustumCulled=false;S.add(Q);const mk=(f,un)=>new THREE.ShaderMaterial({vertexShader:V,fragmentShader:'varying vec2 u;uniform sampler2D a;'+f,uniforms:{a:{value:null},...un},depthTest:false,depthWrite:false,toneMapped:false}),v2=()=>({value:new THREE.Vector2()});
  const bright=mk(`uniform vec2 p;uniform float th;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.);vec3 s=texture2D(a,u+o*p).rgb;float l=max(s.r,max(s.g,s.b));c+=s*smoothstep(th,min(1.,th+.28),l);}gl_FragColor=vec4(c*.25,1.);}`,{p:v2(),th:{value:.7}});
  const blur=mk(`uniform vec2 p;void main(){vec3 c=texture2D(a,u).rgb*.227;c+=(texture2D(a,u+p*1.385).rgb+texture2D(a,u-p*1.385).rgb)*.316;c+=(texture2D(a,u+p*3.231).rgb+texture2D(a,u-p*3.231).rgb)*.0703;gl_FragColor=vec4(c,1.);}`,{p:v2()});
  const rays=mk(`uniform vec2 s;void main(){vec2 d=(s-u)*.92/22.,q=u;float w=1.,t=0.;vec3 c=vec3(0.);for(int i=0;i<22;i++){q+=d;c+=texture2D(a,q).rgb*w;t+=w;w*=.93;}gl_FragColor=vec4(c/t,1.);}`,{s:v2()});
  const fin=mk(`uniform sampler2D b0,b1,b2,ry;uniform vec2 p;uniform float bl,rk,sat,con,t,vg;uniform vec3 rc,hi,lo;void main(){vec3 c=texture2D(a,u).rgb;
    vec3 n=texture2D(a,u+vec2(p.x,0.)).rgb+texture2D(a,u-vec2(p.x,0.)).rgb+texture2D(a,u+vec2(0.,p.y)).rgb+texture2D(a,u-vec2(0.,p.y)).rgb;c=clamp(c+clamp(c-n*.25,-.12,.12)*.45,0.,1.);
    vec3 b=(texture2D(b0,u).rgb*.4+texture2D(b1,u).rgb*.34+texture2D(b2,u).rgb*.4)*bl+texture2D(ry,u).rgb*rc*rk;c=1.-(1.-c)*(1.-clamp(b,0.,1.));
    float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,sat);c=mix(c,c*c*(3.-2.*c),(con-1.)*3.);c*=mix(lo,hi,smoothstep(.12,.75,l));
    vec2 q=u-.5;c*=1.-vg*smoothstep(.16,.62,dot(q,q)*1.25);c+=(fract(sin(dot(gl_FragCoord.xy+t,vec2(12.9898,78.233)))*43758.5)-.5)*.014;gl_FragColor=vec4(c,1.);}`,{b0:{value:null},b1:{value:null},b2:{value:null},ry:{value:null},p:v2(),bl:{value:.4},rk:{value:0},sat:{value:1},con:{value:1},t:{value:0},vg:{value:.34},rc:{value:new THREE.Vector3(1,1,1)},hi:{value:new THREE.Vector3(1,1,1)},lo:{value:new THREE.Vector3(1,1,1)}});
  let ft,T=[],X,sz=new THREE.Vector2(),o0=new THREE.Vector2(),pv=new THREE.Vector3();const rt=(w,h)=>new THREE.WebGLRenderTarget(Math.max(2,w),Math.max(2,h),{depthBuffer:false,type:THREE.UnsignedByteType});
  function fit(){R.getDrawingBufferSize(sz);if(ft&&ft.image.width===sz.x&&ft.image.height===sz.y)return;ft?.dispose();T.flat().forEach(t=>t.dispose());X?.dispose();ft=new THREE.FramebufferTexture(sz.x,sz.y,THREE.RGBAFormat);ft.minFilter=ft.magFilter=THREE.LinearFilter;T=[4,8,16].map(k=>[rt(sz.x/k|0,sz.y/k|0),rt(sz.x/k|0,sz.y/k|0)]);X=rt(sz.x/8|0,sz.y/8|0)}
  const pass=(m,src,to)=>{m.uniforms.a.value=src;Q.material=m;R.setRenderTarget(to);R.render(S,C)};
  return w=>{fit();const L=LOOK[w.id],au=R.shadowMap.autoUpdate;R.copyFramebufferToTexture(o0,ft);R.shadowMap.autoUpdate=false;
    bright.uniforms.p.value.set(1/sz.x,1/sz.y);bright.uniforms.th.value=L.th;pass(bright,ft,T[0][0]);
    T.forEach(([x,y],i)=>{const s=i?T[i-1][0]:x;blur.uniforms.p.value.set(1/x.width,0);pass(blur,s.texture,y);blur.uniforms.p.value.set(0,1/x.height);pass(blur,y.texture,x)});
    let rk=0;if(L.ray&&CINE.q>1){pv.copy(w.dome?w.dome.material.uniforms.d.value:w.sd).multiplyScalar(500).add(cam.position);pv.project(cam);if(pv.z<1){rk=L.ray*Math.max(0,1-Math.max(Math.abs(pv.x),Math.abs(pv.y))/2.1)}if(rk>.01){rays.uniforms.s.value.set(pv.x*.5+.5,pv.y*.5+.5);pass(rays,T[1][0].texture,X)}}
    const U=fin.uniforms;U.b0.value=T[0][0].texture;U.b1.value=T[1][0].texture;U.b2.value=T[2][0].texture;U.ry.value=X.texture;U.p.value.set(1/sz.x,1/sz.y);U.bl.value=L.bl;U.rk.value=rk>.01?rk:0;U.sat.value=L.sat;U.con.value=L.con;U.t.value=(uT.value*60%97)|0;if(L.rc)U.rc.value.set(...L.rc);U.hi.value.set(...L.hi);U.lo.value.set(...L.lo);
    pass(fin,ft,null);R.shadowMap.autoUpdate=au}})();
function render(){R.render(W.s,cam);if(CINE.q>0)post(W)}

// ================= Mimi, la guida =================
function mimi(w,x,z){const g=new THREE.Group(),t=TX.mimi;t.repeat.set(.5,1);
  const vel=new THREE.MeshStandardMaterial({color:lin('#8a1f3d'),roughness:.75}),oro=new THREE.MeshStandardMaterial({color:lin('#ffcf5a'),roughness:.25,metalness:.9});
  const cu=new THREE.Mesh(new THREE.SphereGeometry(.82,40,20).scale(1,.27,1).translate(0,.24,0),vel);const tr=new THREE.Mesh(new THREE.TorusGeometry(.815,.035,10,56).rotateX(Math.PI/2).translate(0,.24,0),oro);cu.castShadow=cu.receiveShadow=tr.castShadow=true;g.add(cu,tr);
  for(let i=0;i<4;i++){const a=i*Math.PI/2+.785,k=new THREE.Mesh(new THREE.SphereGeometry(.075,14,10),oro);k.position.set(Math.cos(a)*.86,.2,Math.sin(a)*.86);g.add(k)}
  const H=1.42,m=new THREE.Mesh(new THREE.PlaneGeometry(H*457/700,H).translate(0,H/2,0),new THREE.MeshBasicMaterial({map:t,transparent:true,alphaTest:.35,toneMapped:false,fog:false,side:THREE.DoubleSide}));m.position.y=.27;m.castShadow=true;m.renderOrder=5;g.add(m);
  const hl=spr(0xffcf8a,3.4,.28);hl.position.y=.9;g.add(hl);
  const L=[['Mimi','cerca 5 cristalli per mondo'],['Mimi','segui la freccia gialla'],['Mimi','due salti ti portano più in alto'],['Mimi','i cristalli aprono il portale']].map(([a,b])=>{const l=label(a,b,'#ffe2b0',3.4);l.position.y=2.12;l.renderOrder=6;l.visible=false;g.add(l);return l});
  g.position.set(x,0,z);w.s.add(g);cyl(w,x,z,.75,1.3,1.3);let near=false,pu=0;
  w.tick.push((tm,dt)=>{const yw=Math.atan2(cam.position.x-x,cam.position.z-z);m.rotation.y=yw;const b=Math.sin(tm*2.1);m.scale.set(1-b*.004,1+b*.011,1);
    const d=P?Math.hypot(P.p.x-x,P.p.z-z):9,n=d<2.7&&state==='play',c=tm%4.3;t.offset.x=(n?(tm%3>.9&&tm%3<2.4):c<.16||(c>.34&&c<.46))?.5:0;L.forEach((l,i)=>l.visible=i===Math.floor(tm/4.5)%L.length);
    pu-=dt||0;if(n&&!near)pu=0;near=n;if(n&&pu<=0){pu=2.6;sfx('purr');burst(x,1.55,z,['#ff6b8e','#ffd0dc'],4,1.2)}})}
