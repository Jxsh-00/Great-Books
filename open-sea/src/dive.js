import * as T from 'three'

// Thin, swept fins share the body's tail beat in local space.
// X runs from the tip of the bill to the fork. Dorsal is +Y.
const {sin,cos,PI}=Math
export function marlin(u){
  const points=[],colors=[],indices=[]
  function patch(nx,ny,sample){
    const base=points.length/3
    for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
      const [x,y,z,c]=sample(i/nx,j/ny)
      points.push(x,y,z);colors.push(...c.toArray())
      const k=base+j*(nx+1)+i
      if(i*j)indices.push(k-nx-2,k-nx-1,k,k-nx-2,k,k-1)
    }
  }
  const color=hex=>new T.Color(hex)
  const navy=color(0x092446),silver=color(0x9dc2c2),blue=color(0x105487)
  const width=t=>.367*Math.pow(Math.max(0,sin(t*PI)),.71)*(1.37-.87*t)+.048
  const center=t=>.07*sin(t*3.6)+.08*t-.047
  patch(144,48,(t,r)=>{
    const a=r*PI*2,h=sin(a),w=width(t)
    const shade=silver.clone().lerp(blue,T.MathUtils.smoothstep(h,-.36,.34))
      .lerp(navy,T.MathUtils.smoothstep(h,.22,.78))
    const stripe=cos(114*t+1.5*h+.5*sin(30*t))
    shade.lerp(color(0x408cc0),.92*Math.max(0,stripe)**4*T.MathUtils.smoothstep(t,.13,.27)*(1-Math.abs(h)))
    if(Math.abs(h-.08)<.053)shade.lerp(silver,.33)
    return [-1.88+t*4.22,center(t)+h*w,cos(a)*w*.63,shade]
  })
  patch(22,14,(t,r)=>[-2.94+1.32*t,.016+.014*t+sin(r*PI*2)*(.004+.103*t**3),cos(r*PI*2)*(.004+.083*t**3),blue])
  patch(22,12,(t,r)=>[-2.12+.48*t,-.09-.017*t+sin(r*PI*2)*.062*t,cos(r*PI*2)*.12*t,silver])
  function fin(a,b,tip,bow,base=navy,edge=blue){
    patch(38,12,(t,r)=>{
      const p=a.map((x,j)=>(x+(b[j]-x)*r)*(1-t)+tip[j]*t+bow[j]*sin(PI*t)*(.5+r))
      return [...p,base.clone().lerp(edge,.15+.35*t+.27*sin(r*104)**4)]
    })
  }
  fin([-1.12,.33,0],[.77,.34,0],[-.37,1.02,0],[-.46,-.192,0])
  fin([1.5,.19,0],[1.88,.1,0],[1.89,.315,0],[-.07,-.02,0])
  fin([.84,-.24,0],[1.27,-.16,0],[1.53,-.58,0],[-.09,.083,0],blue,silver)
  for(const s of [-1,1]){
    fin([2.11,0,0],[2.52,0,0],[3.01,s*1.18,-.085],[-.106,.045*s,0])
    fin([-1.06,-.065,s*.265],[-.67,-.215,s*.251],[.27,-.72,s*.61],[-.065,-.04,.06*s],navy,silver)
    fin([-1.05,-.29,s*.117],[-.94,-.33,s*.12],[-.49,-.6,s*.17],[-.04,.01,0])
    // Silver gill cover, orbital rim and dark pupil.
    patch(28,4,(t,r)=>{
      const k=.17+.038*sin(t*PI)+.006*r,h=.61-1.45*t
      return [-1.88+4.22*k,center(k)+h*width(k),s*(.006+width(k)*.63*Math.sqrt(1-h*h)),r>.32?navy:silver]
    })
    for(const [radius,z,c] of [[.069,.189,silver],[.056,.194,navy],[.034,.199,color(0x03111c)],[.013,.21,color(0xffffdb)]]){
      patch(20,4,(t,r)=>[-1.41+radius*r*cos(2*PI*t),.047+radius*r*sin(2*PI*t)+(radius<.02?.017:0),s*(z+.009*(1-r*r)),c])
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(points,3))
  g.setAttribute('tint',new T.Float32BufferAttribute(colors,3))
  g.setIndex(indices);g.computeVertexNormals()
  return new T.Mesh(g,new T.ShaderMaterial({uniforms:{...u,opacity:{value:1}},side:T.DoubleSide,vertexShader:`
    attribute vec3 tint;
    varying vec3 p,n,c;
    uniform float clock;
    void main(){
      p=position;
      float wave=clock*1.85-position.x*1.45;
      float flex=smoothstep(-1.,3.,position.x);
      p.z+=.29*flex*sin(wave)+.033*sin(clock*1.85-p.x*.85);
      p.y+=.026*flex*cos(wave);
      n=normalize(normal+vec3(.46*flex*cos(wave)*normal.z,0.,0.));
      c=sqrt(tint);
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
    }`,fragmentShader:`
    uniform sampler2D grain;
    uniform float clock,veil,opacity;
    varying vec3 p,n,c;
    void main(){
      vec3 N=normalize(n);
      vec2 x=p.xy+vec2(.31,.25)*p.z;
      vec3 a=texture2D(grain,x*.35+clock*.023).rgb;
      vec3 b=texture2D(grain,x*.79+.072*a.rg-clock*.025).rgb;
      float gleam=pow(1.-abs(a.b+b.b-1.),12.);
      float light=clamp(dot(N,vec3(.03,.85,.52)),0.,1.);
      float rim=pow(1.-abs(N.z),3.);
      float grainy=texture2D(grain,x*1.78).a;
      vec3 col=c*(.48+.53*light+.78*(a.b-.5)+.54*(b.b-.5)+.69*(grainy-.5));
      col+=vec3(.39,.41,.38)*pow(max(0.,dot(N,vec3(.03,.32,.946))),41.)*(.42+grainy*.51)*b.b;
      col+=vec3(.8,.85,.76)*light*(.53*gleam+.096*rim+.135*pow(light,24.));
      col=mix(col,vec3(.04,.21,.27),.15+.12*rim);
      gl_FragColor=vec4(mix(col,vec3(.03,.2,.25),veil),opacity);
    }`}))
}

export function install(scene,u,camera){
  const group=new T.Group(),fish=marlin(u)
  const water=new T.Mesh(new T.SphereGeometry(80,36,20),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,uniforms:u,vertexShader:`
    varying vec3 ray;
    void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`
    varying vec3 ray;
    uniform sampler2D grain;
    uniform float clock,veil;
    void main(){
      vec3 d=normalize(ray);
      float h=d.y;
      float beam=d.x-.65*h;
      float m=texture2D(grain,vec2(beam*.87-clock*.006,h*.06)).b;
      float r=texture2D(grain,vec2(beam*2.6+clock*.015,h*.1)).b;
      float depth=clamp(-cameraPosition.y*.12,.0,1.);
      vec3 col=mix(vec3(.008,.049,.10),vec3(.056,.36,.41),smoothstep(-.33,.67,h)*(.98-.3*depth));
      float glow=exp(-length(vec2(d.x-.29,h-.51))*3.);
      col+=vec3(.23,.38,.37)*glow*(m+.71*r);
      col+=vec3(.97,.81,.56)*glow*pow(clamp(.79*m+.56*r,0.,1.),5.);
      vec2 p=d.xz/max(.09,h)*.32;
      vec3 a=texture2D(grain,p+clock*.008).rgb;
      vec3 b=texture2D(grain,p*1.9+.054*a.rg-clock*.021).rgb;
      float ripple=pow(1.-abs(a.b+b.b-1.),10.);
      float top=smoothstep(.24,.394,h+.063*a.g);
      col+=top*(.1*(b.r-.6)+(.77*ripple+.58*a.b)*vec3(.95,.86,.66)*glow);
      gl_FragColor=vec4(mix(col,vec3(.03,.2,.25),veil),1.);
    }`}))
  water.renderOrder=-1
  const leader=new T.Line(new T.BufferGeometry().setFromPoints([
    new T.Vector3(-1.89,-.03,.03),new T.Vector3(-1.56,1.15,.06),new T.Vector3(-.58,6.35,.27)
  ]),new T.LineBasicMaterial({color:0xffefbf,transparent:true,opacity:.46}))
  fish.add(leader)
  const dust=[]
  for(let i=0;i<1800;i++)dust.push(9*sin(i*71.45),6*sin(i*1.312),4*cos(i*5.41))
  const particles=new T.BufferGeometry()
  particles.setAttribute('position',new T.Float32BufferAttribute(dust,3))
  const specks=new T.Points(particles,new T.PointsMaterial({color:0xcbe6cd,size:.014,transparent:true,opacity:.24,depthWrite:false}))
  // A distant shoal for scale. Soft contrast keeps it behind the line.
  const shoalGeometry=new T.BufferGeometry(),school=[]
  for(let i=0;i<18;i++){
    const x=2.6+1.8*sin(i*41),y=-6.62+.46*cos(i*1.84)+.17*x,z=-3-.56*sin(i*3.63)
    const size=.08+.048*cos(i*11)
    for(const [a,b] of [[-1,0],[0,.31],[1,0],[1,0],[0,-.31],[-1,0],[.69,0],[1.38,.41],[1.38,-.41]])
      school.push(x+a*size,y+b*size,z)
  }
  shoalGeometry.setAttribute('position',new T.Float32BufferAttribute(school,3))
  const shoal=new T.Mesh(shoalGeometry,new T.MeshBasicMaterial({color:0x03222c,side:T.DoubleSide,transparent:true,depthWrite:false}))
  group.add(water,fish,specks,shoal);scene.add(group)
  const thread=new T.Line(new T.BufferGeometry().setFromPoints([
    new T.Vector3(.64,.41,.45),new T.Vector3(1.02,.13,2.4),new T.Vector3(1.3,-.37,6)
  ]),new T.LineBasicMaterial({color:0xffefbf,transparent:true}))
  scene.add(thread)
  // Match the boat to the water's veil just before the underwater cut.
  const mist=new T.FogExp2(new T.Color().setRGB(.03,.2,.25,T.SRGBColorSpace),0)
  scene.fog=mist
  return ({depth,veil},time,lean)=>{
    thread.visible=!depth
    thread.material.opacity=.86*(1-veil)
    mist.density=depth?0:veil*veil*.87
    group.visible=depth>0
    if(!group.visible)return
    water.position.copy(camera.position)
    fish.position.set(.075*sin(.67*time),-5+.062*sin(time),0)
    fish.rotation.z=.045+.027*sin(time*.78)
    shoal.material.opacity=.56*(1-veil)
    shoal.position.x=-.42*sin(.27*time)
    shoal.position.y=.08*cos(.51*time)
    leader.material.opacity=.42*(1-veil)
    specks.material.opacity=.23*(1-veil)
    specks.position.set(.29*sin(time*.21),-5+.13*sin(time*.29),0)
    particles.setDrawRange(0,lean?550:1800)
  }
}
