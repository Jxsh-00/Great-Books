import * as T from 'three'
import {waves,speed} from './waves.js'

// A periodic noise field with analytic slopes, generated once. Multiple rotated
// frequency bands break up both the reflections and the wake without image assets.
export function noiseField(){
  const n=512, bytes=new Uint8Array(4*n*n)
  let seed=28107
  const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
  const table=Float32Array.from({length:n*n},rand)
  const sat=x=>Math.min(255,Math.max(0,Math.round(255*x)))
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    let r=0,s=0,b=0
    for(let f=4;f<=128;f*=2){
      const x=i*f/n,y=j*f/n,x0=Math.floor(x),y0=Math.floor(y)
      const a=x-x0,c=y-y0,u=a*a*(3-2*a),v=c*c*(3-2*c)
      const val=(k,l)=>table[((y0+l)%f)*n+(x0+k)%f+f]
      const A=val(0,0),B=val(1,0),C=val(0,1),D=val(1,1)
      r+=6*a*(1-a)*((B-A)*(1-v)+(D-C)*v)
      s+=6*c*(1-c)*((C-A)*(1-u)+(D-B)*u)
      b+=((A*(1-u)+B*u)*(1-v)+(C*(1-u)+D*u)*v-.5)*Math.pow(4/f,.82)
    }
    const k=4*(j*n+i)
    bytes.set([sat(.5+.18*r),sat(.5+.18*s),sat(.5+.62*b),sat(rand())],k)
  }
  const t=new T.DataTexture(bytes,n,n)
  t.wrapS=t.wrapT=T.RepeatWrapping;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.needsUpdate=true
  return t
}

// Exponential concentric rings maintain dense contact geometry within a few
// metres of the boat while covering 2.4 km. The last rings blend into the sky.
function grid(lean){
  const segments=lean?224:448,rings=lean?148:266
  const v=[],indices=[]
  for(let j=0;j<=rings;j++){
    const r=.93*Math.expm1(j/rings*7.86)
    for(let i=0;i<segments;i++){
      const a=2*Math.PI*i/segments
      v.push(r*Math.cos(a),0,r*Math.sin(a))
      if(j===0)continue
      const k=j*segments+i,l=j*segments+(i+1)%segments
      indices.push(k-segments,l-segments,k,k,l-segments,l)
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(indices)
  return g
}
const common=`
uniform float clock,day,haze,attack,rest,dusk,night,shore,veil;
uniform vec3 sun;
uniform sampler2D grain;
varying vec3 world;
const mat2 spin=mat2(.80,-.60,.60,.80);
vec3 horizon(){return mix(mix(mix(vec3(.94,.785,.602),vec3(.64,.77,.80),day),vec3(1.,.49,.25),dusk),vec3(.22,.34,.45),night);}
float field(vec2 p){return texture2D(grain,p).b;}
vec3 skyColor(vec3 d){
  float h=max(.0,d.y);
  float light=max(dot(d,sun),0.);
  vec3 tint=mix(vec3(.20,.354,.434),vec3(.105,.276,.426),day);
  tint=mix(mix(tint,vec3(.14,.17,.265),dusk),vec3(.013,.046,.096),night);
  vec3 col=mix(horizon(),tint,1.-exp(-h*(3.6-haze)));
  vec2 p=d.xz/(.25+h)*vec2(.15,.22)+vec2(clock*.00052,0.);
  float cloud=field(p)*.62+field(spin*p*3.1)*.28+field(p*8.)*.10;
  col=mix(col,mix(vec3(.29,.35,.39),vec3(1.,.936,.82),light),smoothstep(.37,.79,cloud)*smoothstep(.0,.06,h)*.92);
  vec3 glow=mix(vec3(1.,.76,.47),vec3(.49,.75,1.),night);
  if(dusk>0.){
    col=mix(col,mix(vec3(.24,.17,.23),vec3(.043,.082,.14),night),smoothstep(.39,.62,cloud)*dusk*.72);
    col*=1.-night*.56;
    float star=texture2D(grain,d.xy*.91).a;
    col+=night*smoothstep(.91,.993,star)*smoothstep(.09,.32,h);
    col+=glow*(1.-smoothstep(.014,.016,length(d-sun)))*dusk*2.;
  }
  return col+glow*(.23*pow(light,9.)+(.78+shore*.74)*pow(light,1600.))*(1.-.65*night);
}
`
const waveCode=waves.map(({kx,kz,a,omega,phase})=>{
  const f=n=>n.toFixed(7)
  return `wave(vec2(${f(kx)},${f(kz)}),${f(a)},${f(phase)}-(${f(omega)})*clock);`
}).join('\n')
const vertex=common+`
varying vec2 gradient;
vec3 offset;
void wave(vec2 k,float a,float phase){
  float t=dot(position.xz,k)+phase;
  float fade=1.-smoothstep(70.,170.,length(position.xz)*length(k));
  offset+=a*fade*vec3(sin(t),k*cos(t));
}
void main(){
  offset=vec3(0.);
  ${waveCode}
  world=position+vec3(0.,offset.x,0.);
  gradient=offset.yz;
  gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
}`
const fragment=common+`
varying vec2 gradient;
uniform mat4 hullInverse;
// Shadow of a passing fish in the local horizontal plane, facing +Y.
float shark(vec2 q,float phase){
  q.x+=.12*sin(phase+q.y*2.)*smoothstep(.1,1.7,-q.y);
  float body=length(q*vec2(3.9,.75));
  float fins=abs(q.x)+abs(q.y-.27+.71*abs(q.x))*2.3;
  float tail=abs(q.x)*1.67+abs(q.y+1.06+.93*abs(q.x))*3.1;
  return 1.-smoothstep(.85,1.12,min(body,min(fins*1.31,tail*1.29)));
}
uniform vec3 port,starboard;
float bladeWash(vec3 blade,float noiseValue){
  vec2 d=world.xz-blade.xy;
  d.y*=.67;d.x+=.093*noiseValue;
  float r=length(d);
  float rim=exp(-17.*abs(r-.31+.13*noiseValue));
  return blade.z*(.79*rim+.95*exp(-3.8*r));
}
uniform float detail;
uniform float speed;
vec2 slope=vec2(0.);
void wave(vec2 k,float a,float phase){
  float w=dot(world.xz,k)+phase;
  float f=length(fwidth(world.xz))*length(k);
  slope+=a*k*cos(w)*(1.-smoothstep(.8,3.3,f));
}
void main(){
  vec3 local=(hullInverse*vec4(world,1.)).xyz;
  float u=clamp((local.z+2.54)/4.82,0.,1.);
  float beam=.79*(1.-pow(1.-u,3.1))*(1.-.26*pow(u,3.9));
  // Suppress the free surface inside the solid hull below the floor boards.
  if(local.z<2.04 && local.z> -1.88 && abs(local.x)<beam*.47) discard;
  vec3 eye=cameraPosition-world;
  float dist=length(eye);
  vec3 V=eye/dist;
  vec2 p=world.xz-vec2(0.,clock*speed);
  float t=clock;
  float nearWave=1.-smoothstep(12.,155.,dist);
  vec3 band=texture2D(grain,p*vec2(.039,.084)+vec2(.012,-.032)*t).rgb;
  vec3 crest=texture2D(grain,spin*p*vec2(.31,.17)+vec2(-.03,-.056)*t+.05*band.rg).rgb;
  if(detail>.5){
    ${waveCode}
  }else{slope=gradient;}
  vec2 g=slope+(band.rg-.5)*.48+(crest.gr-.5)*(.37+.18*band.b);
  if(detail>.5 && dist<122.){
    vec2 fine=texture2D(grain,p*vec2(.67,1.13)+.059*crest.rg+vec2(.047,-.15)*t).rg;
    g+=nearWave*(fine-.5)*(.27+.25*crest.b);
  }
  float z=world.z;
  float trail=max(0.,z-1.);
  float foamDrift=(band.r-.5)*.24+sin(2.5*trail-t*1.55)*.042;
  float edge=abs(world.x)-.68-trail*.155+foamDrift;
  float foamDist=abs(edge+.74*(band.b-.5)+.39*(crest.b-.5)+.10*sin(z*4.-t*3.));
  float strip=exp(-foamDist*(8.1/(1.+trail*.16)));
  float wake=strip*smoothstep(-1.8,.8,z)*exp(-trail*.14);
  float turbulence=exp(-abs(world.x)*1.55)*smoothstep(1.94,2.6,z)*exp(-trail*.25);
  float eddies=bladeWash(port,crest.b-.5)+bladeWash(starboard,crest.b-.5);
  float streak=field(vec2(abs(world.x)*.64,trail*.13-t*.083)+crest.rg*.091);
  float broken=smoothstep(.17,.73,streak+.24*(band.g-.5));
  float churn=wake*(.3+broken)*(.39+.85*band.b)+(.16+.34*broken)*turbulence+eddies;
  float wash=exp(-5.*abs(abs(world.x)-2.38+.29*(band.b-.5)));
  churn+=wash*smoothstep(1.,2.,z)*exp(-trail*.44)*broken*(.25+.18*sin(2.8*z-1.54*t));
  g+=eddies*(crest.rg-.5)*.64;
  g+=vec2(sign(world.x)*cos(17.*edge+t),crest.g-.5)*.102*churn;
  vec3 N=normalize(vec3(-g.x,1.,-g.y));
  vec3 R=reflect(-V,N);
  float NV=clamp(dot(V,N),0.,1.);
  float fresnel=.023+.977*pow(1.-NV,6.7);
  float depth=clamp(.38+world.y*.68+.48*band.b,0.,1.);
  float sunlit=max(0.,dot(N,sun));
  vec3 deep=mix(vec3(.011,.095,.130),vec3(.008,.078,.112),day);
  vec3 scatter=mix(deep,vec3(.052,.248,.265),depth*(.19+.53*sunlit));
  float sunCos=max(0.,dot(R,sun));
  float breeze=field(p*.014+vec2(.03,.02)*band.rg);
  sunCos*=1.-.003*(1.-breeze);
  vec3 gold=mix(vec3(1.,.67,.33),vec3(1.,.81,.55),day);
  gold=mix(mix(gold,vec3(1.,.49,.23),dusk),vec3(.48,.74,1.),night);
  vec3 reflected=mix(horizon(),vec3(.27,.45,.54),smoothstep(-.06,.85,R.y));
  // Rough water breaks the reflected silhouette into vertical streaks.
  vec2 towardHull=local.xz+R.xz*(.43/max(.12,R.y));
  float silhouette=1.-smoothstep(.6,1.05,length(towardHull*vec2(1.18,.44)));
  reflected=mix(reflected,mix(vec3(.065,.038,.026),vec3(.044,.16,.155),step(.5,crest.g)),silhouette*.89);
  if(shore>0.){
    float land=1.-smoothstep(-5.,-1.,world.x+R.x*2.4/max(R.y,.13)+band.r);
    reflected=mix(reflected,mix(vec3(.135,.145,.14),vec3(.47,.29,.19),crest.b),shore*land*.83);
  }
  reflected+=.20*(band.b-.5)+gold*.54*pow(sunCos,6.);
  vec3 col=mix(scatter,reflected,min(.91,.016+fresnel*.67));
  col+=vec3(.032,.064,.061)*(band.b-.42)+.063*(crest.b-.5);
  float spec=pow(sunCos,42.)*.205+pow(sunCos,230.)*.60+pow(sunCos,1280.)*3.0;
  col+=gold*spec*(1.18+1.7*fresnel);
  col+=.1*vec3(.38,.71,.69)*smoothstep(.12,.34,world.y)*sunlit;
  float ao=max(abs(local.x)-beam*.87,max(-local.z-2.45,local.z-2.28));
  float shade=exp(-max(.0,ao)*2.6);
  float contactFoam=exp(-max(.0,ao)*10.)*smoothstep(.22,.67,crest.b)*.19;
  churn=churn*(1.-rest*.97)+contactFoam;
  col*=1.-.70*shade;
  col*=1.-.33*silhouette;
  vec2 shadowP=world.xz+sun.xz*.53;
  col*=1.-.31*exp(-dot(shadowP*vec2(1.1,.47),shadowP*vec2(1.1,.47)));
  float speck=texture2D(grain,p*.165+band.rg*.037,-.56).a;
  float bubbles=smoothstep(.45,.80,crest.b+.30*(band.r-.4)+.8*(speck-.5));
  bubbles*=smoothstep(.28,.77,speck+crest.g*.21);
  bubbles=mix(bubbles,smoothstep(.38,.59,crest.b+speck*.16),.42)*smoothstep(.23,.63,band.b+.15*crest.r);
  col*=.75+.22*band.b+.22*breeze;
  col+=gold*pow(sunCos,18.)*smoothstep(.3,.8,breeze)*.15;
  col=mix(col,vec3(.73,.835,.805),min(.88,churn*(.095+1.18*bubbles)));
  col=mix(col,horizon(),1.-exp(-pow(dist*(.00035+.0028*haze),1.4)));
  col*=mix(vec3(1.),vec3(.8,.65,.63),dusk);
  col*=mix(vec3(1.),vec3(.43,.56,.78),night);
  if(attack>0.){
    vec2 q=world.xz+g*.32;
    float a=shark(spin*(q-vec2(2.37+.6*sin(t),.51+2.1*cos(t*.64))),t*3.2);
    float b=shark(-spin*(q-vec2(2.67+.87*cos(t*.84),-2.35+1.2*sin(t*.64))),t*3.56);
    float c=shark(spin*(q-vec2(-1.87,1.+2.5*sin(t*.58))),t*3.);
    col*=1.-.78*attack*max(a,max(b,c));
    col+=.155*attack*smoothstep(.57,.79,crest.b)*exp(-abs(q.x-1.6)*3.-abs(q.y)*.42);
  }
  if(veil>0.){
    float front=smoothstep(.0,1.,veil+.43*(crest.b-.5)*sin(3.14159*veil));
    col=mix(col,vec3(.03,.2,.25),front);
    col+=vec3(.18,.37,.36)*sin(3.14159*veil)*smoothstep(.46,.82,band.b+crest.b*.24);
  }
  gl_FragColor=vec4(col,1.);
}`
export function ocean(noise){
  const uniforms={attack:{value:0},rest:{value:0},dusk:{value:0},night:{value:0},shore:{value:0},veil:{value:0},port:{value:null},starboard:{value:null},grain:{value:noise},clock:{value:0},day:{value:0},sun:{value:new T.Vector3()},haze:{value:0},detail:{value:1},speed:{value:speed},hullInverse:{value:new T.Matrix4()}}
  const surface=new T.Mesh(grid(false),new T.ShaderMaterial({uniforms,vertexShader:vertex,fragmentShader:fragment,side:T.DoubleSide}))
  const sky=new T.Mesh(new T.SphereGeometry(2850,40,22),new T.ShaderMaterial({uniforms,side:T.BackSide,depthWrite:false,
    vertexShader:common+'void main(){world=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:common+'void main(){gl_FragColor=vec4(mix(skyColor(normalize(world)),vec3(.03,.2,.25),veil),1.);}'}))
  sky.renderOrder=-1
  function lean(value){
    if(value===(uniforms.detail.value===0))return
    surface.geometry.dispose();surface.geometry=grid(value);uniforms.detail.value=value?0:1
  }
  return {surface,sky,uniforms,lean}
}
