import * as T from 'three'

// A constructed setting, with no claim to surveyed or historical accuracy.
// Bake opaque pieces by vertex color so repeated fittings cost no extra draws.
const {sin,cos,PI}=Math
const v=(...args)=>new T.Vector3(...args)
function batch(){
  const vertices=[],colors=[],faces=[]
  function push(p,c){vertices.push(...p);colors.push(...new T.Color(c).toArray())}
  function quad(a,b,c,d,color){
    const k=vertices.length/3
    for(const p of [a,b,c,d])push(p,color)
    faces.push(k,k+1,k+2,k,k+2,k+3)
  }
  function box(x,y,z,w,h,d,c){
    const a=x-w/2,b=x+w/2,l=z-d/2,r=z+d/2,u=y+h/2,f=y-h/2
    quad([a,f,r],[b,f,r],[b,u,r],[a,u,r],c)
    quad([b,f,l],[a,f,l],[a,u,l],[b,u,l],c)
    quad([b,f,r],[b,f,l],[b,u,l],[b,u,r],c)
    quad([a,f,l],[a,f,r],[a,u,r],[a,u,l],c)
    quad([a,u,r],[b,u,r],[b,u,l],[a,u,l],c)
    quad([a,f,l],[b,f,l],[b,f,r],[a,f,r],c)
  }
  function pole(a,b,r,c,r2=r,sides=7){
    const A=v(...a),B=v(...b),axis=B.clone().sub(A).normalize()
    const U=v(0,0,1).cross(axis)
    if(U.lengthSq()<.001)U.set(1,0,0)
    U.normalize()
    const V=axis.clone().cross(U)
    const ring=(i,P,R)=>P.clone().addScaledVector(U,R*cos(i*2*PI/sides)).addScaledVector(V,R*sin(i*2*PI/sides)).toArray()
    for(let i=0;i<sides;i++){
      quad(ring(i,A,r),ring(i+1,A,r),ring(i+1,B,r2),ring(i,B,r2),c)
      if(r2>.07)quad(b,ring(i,B,r2),ring(i+1,B,r2),b,c)
    }
  }
  function rope(a,b,sag,r=.018,c=0xb38b5b,n=14){
    let last=a
    for(let i=1;i<=n;i++){
      const p=a.map((x,j)=>x+(b[j]-x)*i/n-(j===1?sag*sin(i*PI/n):0))
      pole(last,p,r,c,r,4);last=p
    }
  }
  function finish(){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    g.setIndex(faces);g.computeVertexNormals()
    return new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.96}))
  }
  return {quad,box,pole,rope,finish}
}

const timber=0x653f2d,ink=0x232929,cream=0xe7c794,teal=0x326964
function village({quad,box,pole,rope}){
  let seed=154
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  const woods=[0x57392b,0x81573a,0x945e43,0x693e25]
  const wood=()=>woods[Math.floor(rand()*4)]
  // Long diagonal seawall and a broken, receding belt of foothills.
  box(-15,.21,-59,16,2,146,0x62574c)
  for(let j=0;j<75;j++)box(-7,.95,9-1.9*j,.36,.52,1.87,wood())
  for(let j=0;j<73;j++){
    const x=-145+2*j,h=3+9*sin(j*.08)**2+2*rand()
    quad([x-2,-1,-117],[x+2,-1,-117],[x+2,h-.6,-117],[x-2,h,-117],0x435657)
    if(j%2)box(x,1,-81+rand()*6,5,3+4*rand(),4,0x846955)
  }
  function palm(x,z,height){
    const top=x+1.1*rand()
    for(let i=0;i<12;i++){
      const trunk=t=>[x+(top-x)*t*t,1+height*t,z+.35*sin(t*3)]
      pole(trunk(i/12),trunk((i+1)/12),.17-i*.005,wood(),.155-i*.005)
    }
    for(let j=0;j<15;j++){
      const a=2.4*j,len=2+1.55*rand(),rise=.55+2*rand()
      const leaf=(p,w)=>[top+len*p*cos(a)-w*sin(a),1+height+rise*sin(p*2.27)-2.5*p*p-.57*Math.abs(w),z+len*p*sin(a)+w*cos(a)]
      const color=[0x233d2c,0x384932,0x5a602e,0x263625][j%4]
      for(let i=0;i<14;i++){
        const p=i/14,q=(i+1)/14,w=.045+.36*sin(p*PI)
        for(const s of [-1,1])quad(leaf(p,0),leaf(q,0),leaf(q+.066,s*w*.75),leaf(p+.084,s*w),color)
      }
    }
  }
  for(let i=0;i<15;i++){
    const z=-i*6-1,h=i%4===1?4.45:6.7+rand()*2.45
    const wall=[0xbc7857,0xe7bc7e,0x87a7a1,0xda9879,0xada76f][i%5]
    box(-12,h/2+.8,z,6,h,5.96,wall)
    const shutter=[teal,0x713924,0x516774,0x435136][i%4]
    if(i%3!==2){
      for(const sign of [-1,1]){
        const roof=(x,d)=>[x,h+.94+(1-d)*1.23,z+sign*d*3.12]
        quad(roof(-15,0),roof(-8.47,0),roof(-8.47,1),roof(-15,1),0x964b31)
        quad([-9,h+.69,z],roof(-9,0),roof(-9,1),[-9,h+.69,z+3*sign],wall)
        for(let j=0;j<24;j++)pole(roof(-8.5-j*.27,0),roof(-8.5-j*.27,1),.056,0xb25838,.056,4)
      }
    }else box(-11.8,h+.93,z,6.85,.22,6.16,0x884934)
    if(i%2===1)box(-9.22,h+1.28,z,.55,.76,6,wall)
    box(-8.95,h+.6,z,.35,.21,6.18,cream)
    for(let j=0;j<3;j++){
      const f=z-2+j*2
      for(let k=0;k<(h>6?2:1);k++){
        const y=2.59+k*3.34
        box(-8.98,y,f,.19,2.66,1.44,cream)
        box(-8.85,y,f,.16,2.43,1.23,ink)
        for(const s of [-1,1]){
          box(-8.7,y,f+s*.72,.11,2.28,.43,shutter)
          for(let l=0;l<9;l++)box(-8.62,y-.98+l*.239,f+s*.72,.08,.036,.42,0x62827a)
        }
        if(i%3===1)box(-8.72,y+.14,f,.15,.56,1.15,0xdf9951)
      }
      pole([-8.03,1,f-1],[-8.03,4.42,f-1],.083,cream)
    }
    if(i%3===1){
      for(let j=0;j<14;j++){
        const a=z-3+j*.43
        quad([-8.8,4,a],[-7.57,3.46,a],[-7.57,3.46,a+.43],[-8.8,4,a+.43],j%2?cream:shutter)
      }
    }
    box(-8.42,4.42,z,1.42,.19,6.1,0x9c5534)
    box(-7.86,5.39,z,.09,.1,6.03,timber)
    for(let j=0;j<(h>6?29:0);j++)box(-7.86,4.91,z-2.9+j*.208,.047,.94,.047,timber)
    if(i<9&&i!==4)palm(-7.39,z+.45,6.8+rand()*4)
    if(i)rope([-7.4,6,z],[-7.4,6,z+6],.72,.014,ink)
    pole([-7.4,1,z],[-7.4,6.4,z],.071,timber)
  }
  // Rough planks and a low, slung fishing net between piles.
  for(let i=0;i<54;i++)box(-5.44,.72+.022*rand(),8-i*.29,3.23,.15,.28,wood())
  for(let j=0;j<6;j++){
    const z=7-2.88*j,h=1.54+rand()*.59
    pole([-3.94,-.7,z],[-3.94,h,z],.159,wood(),.146,12)
    for(let k=0;k<5;k++)pole([-3.94,1.08+k*.044,z],[-3.94,1.12+k*.044,z],.169,0xb48f63,.169,12)
    if(j<5)rope([-3.94,1.26,z],[-3.94,1.26,z-2.88],.39,.032)
    if(j===2||j===4){
      for(let k=0;k<19;k++){
        const t=k/18
        rope([-3.91,1.25-t*.95,z],[-3.91,1.25-t*.95,z-2.88],.39,.008,0x4d4839)
        rope([-3.91,1.25-.39*sin(t*PI),z-2.88*t],[-3.91,.3-.39*sin(t*PI),z-2.88*t],0,.009,0x4d4839,1)
      }
    }
    if(j%2===0)for(let i=0;i<6;i++){
      box(-4.92,.88+i*.12,z,.93,.105,.8,wood())
      for(const s of [-1,1])box(-4.92+s*.38,1.13,z+.42,.09,.74,.06,timber)
    }
  }
}

function dinghy(color){
  const {quad,box,pole,rope,finish}=batch()
  for(const s of [-1,1]){
    const edge=(t,h)=>[s*(.34+.43*h)*sin(Math.PI*t)**.74,-.16+.79*h+.3*(t-.5)**2*3,5*(t-.5)]
    for(let j=0;j<20;j++){
      for(let k=0;k<5;k++)quad(edge(j/20,k/5),edge((j+1)/20,k/5),edge((j+1)/20,(k+1)/5),edge(j/20,(k+1)/5),[ink,timber,color,cream,color][k])
      pole(edge(j/20,1),edge((j+1)/20,1),.052,timber)
    }
    rope(edge(.5,.97),[0,3.82,-.66],.11)
  }
  for(const z of [-1,0,1])box(0,.47,z,1.18,.075,.25,timber)
  pole([0,.22,-.66],[0,4.12,-.66],.05,timber)
  rope([0,4,-.66],[0,.85,2.44],.12)
  return finish()
}

export function install(scene,u){
  const root=new T.Group(),quay=batch()
  village(quay);root.add(quay.finish());scene.add(root)
  const boats=[teal,0x894336,0x476175,teal,0xad6f3d].map((color,i)=>{
    const boat=dinghy(color)
    boat.position.set(-3.48-.84*sin(i*2.7),0,-12-6.35*i);boat.rotation.y=-.26+.15*sin(i)
    root.add(boat);return boat
  })
  // Shared noise gives plaster, timber and decking a weathered surface.
  root.traverse(mesh=>{
    if(!mesh.isMesh)return
    mesh.material.onBeforeCompile=shader=>{
      shader.uniforms.grain=u.grain
      shader.vertexShader='varying vec3 site;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nsite=position;')
      shader.fragmentShader='uniform sampler2D grain; varying vec3 site;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        vec2 p=vec2(site.z+site.x*.6,site.y+site.x*.23);
        float dirt=texture2D(grain,p*.16).b*.55+texture2D(grain,p*vec2(.63,.19)).b*.3+texture2D(grain,p*1.53).b*.15;
        diffuseColor.rgb*=.46+.78*dirt;
        diffuseColor.rgb*=.52+.48*smoothstep(.04,1.7,site.y);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.12,.09,.075),.49*smoothstep(.69,.76,dirt));
      `)
    }
  })
  const lights=batch()
  for(let i=0;i<8;i++){
    const z=-1-i*6
    lights.box(-7.29,3.67,z,.165,.29,.18,0xffda95)
    lights.box(-8.701,2.98,z,.04,.55,.71,0xf49849)
  }
  const lamps=lights.finish()
  lamps.material.dispose()
  lamps.material=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false})
  root.add(lamps)
  const fog=new T.FogExp2(0xffdfbb,.025),warm=new T.Color(0xfac299),violet=new T.Color(0x977782)
  return ({shore,travel,night},time)=>{
    root.visible=shore>0
    lamps.visible=night>0;lamps.material.opacity=night*3.5
    root.position.set(-travel*.12-110*(1-shore)**2,0,travel)
    scene.fog=shore?fog:null
    fog.density=.019*shore
    fog.color.copy(warm).lerp(violet,Math.min(1,night*3))
    boats.forEach((boat,i)=>{
      boat.rotation.z=.04*sin(time*1.64+i)
      boat.position.y=.087*sin(time*1.46+i)
    })
  }
}
