import * as T from 'three'
import {rower,upperLength,lowerLength,bladeLength} from './stroke.js'
const TAU=2*Math.PI,{sin,cos,pow,abs}=Math
const v=(...a)=>new T.Vector3(...a)

// Grain follows each board's UVs. Dirt, splits, old turquoise paint, and
// coarse canvas are generated locally. No model or texture downloads.
function finish(kind){
  const W=512,H=128,data=new Uint8Array(W*H*4)
  let seed=17
  const rnd=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
  const cells=Float32Array.from({length:W*H},rnd)
  function noise(x,y,n,m){
    const a=x*n,b=y*m,i=Math.floor(a),j=Math.floor(b),u=a-i,w=b-j
    const f=(di,dj)=>cells[((j+dj+m)%m)*W+(i+di+n)%n]
    return (f(0,0)*(1-u)+f(1,0)*u)*(1-w)+(f(0,1)*(1-u)+f(1,1)*u)*w
  }
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){
    const x=i/W,y=j/H,warp=noise(x,y,5,4)
    const s=y+.067*warp+.012*sin(TAU*x*2)
    const streak=noise(x,s,8,86),dirt=noise(x,y,26,7)*.4+noise(x,y,54,17)*.3+noise(x,s,118,37)*.2+.1*rnd()
    const knot=Math.sin(75*Math.hypot((x-.62)*3,y-.38)+6*warp)
    const crack=noise(x,s,7,49)
    const light=.39+.39*warp+.53*streak+.76*(dirt-.45)+.36*(rnd()-.5)+.069*knot
    let color=kind==='paint' && dirt+.19*streak>.518?[56,146,135]:[133,89,57]
    if(kind==='straw')color=[181,131,74].map(c=>c*(.88+.14*cos(TAU*y*50)+.1*sin(TAU*x*196)))
    if(kind==='linen')color=[213,197,172].map(c=>c*(.91+.14*dirt+.095*sin(TAU*x*178)+.08*sin(TAU*y*62)+.16*(rnd()-.5)))
    const value=kind==='linen'?.55+.46*light:light*(streak<.155||crack<.126?.39:1)
    const k=(j*W+i)*4
    for(let b=0;b<3;b++)data[k+b]=Math.min(255,color[b]*value)
    data[k+3]=255
  }
  const m=new T.DataTexture(data,W,H)
  m.wrapS=m.wrapT=T.RepeatWrapping;m.colorSpace=T.SRGBColorSpace;m.generateMipmaps=true;m.minFilter=T.LinearMipmapLinearFilter;m.magFilter=T.LinearFilter;m.anisotropy=4;m.needsUpdate=true
  return new T.MeshStandardMaterial({map:m,bumpMap:m,bumpScale:kind==='linen'?.0055:.012,roughness:.91,side:T.DoubleSide})
}
export function makeSkiff(){
  const boat=new T.Group(),batches=new Map(),rig=rower(boat)
  let part=boat
  const matte=color=>new T.MeshStandardMaterial({color,roughness:.91,side:T.DoubleSide})
  const wood=finish('wood'),paint=finish('paint'),straw=finish('straw'),linen=finish('linen')
  const dark=matte(0x39261b),metal=matte(0x382e24),rope=matte(0x946637)
  const skin=matte(0x9c5c37),hair=matte(0x928775),pants=matte(0x514635)
  // Bake fixed pieces together by finish. Keep the number of draw calls
  // independent of the number of planks, stitches and fittings.
  function add(geometry,mat,at=[0,0,0],rotation,scale){
    if(scale)geometry.scale(...scale)
    if(rotation)geometry.applyQuaternion(rotation)
    geometry.translate(...at)
    if(!batches.has(part))batches.set(part,new Map())
    const finishes=batches.get(part)
    let batch=finishes.get(mat)
    if(!batch){batch={pos:[],uv:[],normal:[],index:[]};finishes.set(mat,batch)}
    const base=batch.pos.length/3
    for(const [key,att] of [['pos','position'],['uv','uv'],['normal','normal']]){
      for(const n of geometry.attributes[att].array)batch[key].push(n)
    }
    const count=geometry.index?.count??geometry.attributes.position.count
    for(let i=0;i<count;i++)batch.index.push(base+(geometry.index?.getX(i)??i))
    geometry.dispose()
  }
  function patch(nx,ny,fn,mat,uv=(u,w)=>[u,w]){
    const pos=[],face=[],tex=[]
    for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
      const u=i/nx,w=j/ny,k=j*(nx+1)+i
      pos.push(...fn(u,w));tex.push(...uv(u,w))
      if(j*i)face.push(k-nx-2,k-nx-1,k,k-nx-2,k,k-1)
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(tex,2));g.setIndex(face);g.computeVertexNormals()
    add(g,mat)
  }
  const box=(at,size,m)=>add(new T.BoxGeometry(...size),m,at)
  const oval=(at,size,m)=>add(new T.SphereGeometry(1,20,14),m,at,null,size)
  function rod(start,end,r,m,r2=r,segments=10){
    const a=v(...start),b=v(...end),delta=b.clone().sub(a)
    const q=new T.Quaternion().setFromUnitVectors(v(0,1,0),delta.clone().normalize())
    add(new T.CylinderGeometry(r2,r,delta.length(),segments),m,a.lerp(b,.5).toArray(),q)
  }
  function bend(points,r,m,n=36){
    add(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(a=>v(...a))),n,r,7,false),m)
  }
  const beam=u=>.79*(1-pow(1-u,3.1))*(1-.26*pow(u,3.9))
  const rim=u=>.47+.26*pow(1-u,5)+.044*pow(u,5)
  const side=(u,h,sign,pad=0)=>[sign*(beam(u)*(.18+.82*pow(h,.57))+pad),
    -.30+(rim(u)+.30)*h+.21*pow(1-u,5)*(1-h),-2.54+4.82*u]
  for(const s of [-1,1]){
    patch(46,13,(u,h)=>side(u,h,s,-.014),dark)
    for(let k=0;k<7;k++){
      patch(56,4,(u,h)=>side(u,(k+h*.979)/7,s,.009*(1-h)),k===5?paint:wood,(u,h)=>[u*2.23+.33*k,h])
      patch(44,1,(u,h)=>side(u,(k+h*.93)/7,s,-.034),wood,(u,h)=>[u*2.1+.2*k,h])
    }
    for(let j=1;j<12;j++){
      const u=j/12
      bend([.28,.43,.55,.76,.964].map(h=>side(u,h,s,-.061)),.026,wood,14)
      for(const h of [.52,.67,.92])oval(side(u,h,s,.012),[.009,.011,.011],metal)
    }
    for(const [h,m,r,pad] of [[1,wood,.046,-.012],[.965,dark,.017,.024],[.58,wood,.019,.009],[.31,paint,.022,.004]]){
      bend(Array.from({length:20},(_,j)=>side(j/19,h,s,pad)),r,m,52)
    }
  }
  // Cambered transom and rub rail.
  for(let k=0;k<7;k++){
    const end=(u,h)=>{const [x,y]=side(1,(k+h*.975)/7,1)
      return [x*(u*2-1),y+.0025*sin(21*u+k)+.01*sin(Math.PI*u),2.28+.021*sin(Math.PI*u)+.002*sin(10*u+3*k)]}
    patch(16,5,end,k===5?paint:wood,(u,h)=>[u+k*.29,h])
    for(const u of [.06,.16,.84,.94])oval(end(u,.5),[.011,.011,.009],metal)
  }
  bend([[-.6,.514,2.28],[-.39,.525,2.3],[0,.529,2.31],[.4,.524,2.30],[.6,.514,2.28]],.045,wood)
  for(let i=0;i<24;i++){
    const x=.51*sin(i*4.3),y=.50+.025*sin(i*5.47)
    rod([x,y,2.349-.082*x*x],[x+.012+.03*sin(i)**2,y+.003,2.349-.082*x*x],.0028,rope,.0007,4)
  }
  for(const s of [-1,1]){
    box([s*.467,.355,2.247],[.053,.41,.064],wood)
    box([s*.46,.42,2.316],[.044,.175,.024],metal)
    for(const y of [.379,.47])oval([s*.46,y,2.334],[.013,.013,.009],rope)
  }
  box([0,.287,2.309],[.022,.495,.018],dark)
  rod([0,-.06,-2.48],[0,.78,-2.54],.055,wood)
  for(let i=-3;i<=3;i++)box([i*.134,.048,.37],[.127,.047,3.54-.095*abs(i)],wood)
  for(const z of [-1.32,.18,1.14,1.9]){
    const width=beam((z+2.54)/4.82)*1.79
    box([0,.309,z],[width,.052,.278],wood)
    for(const s of [-1,1])box([s*width*.38,.194,z],[.059,.19,.21],dark)
  }
  for(let j=0;j<8;j++){
    const r=.158+.009*(j%4)
    bend(Array.from({length:35},(_,k)=>[.14+r*cos(k*TAU/34),.092+j*.012,.77+r*sin(k*TAU/34)]),.009,rope)
  }
  bend([[.3,.16,.75],[.41,.10,.87],[.5,.1,1.46],[.51,.25,1.81],[.54,.56,2.06],[.61,.51,2.10],[.62,.27,2.12]],.013,rope)

  // Line basket and cork floats behind the thwart, clear of the stroke.
  const loop=(x,y,z,r,m)=>{
    add(new T.TorusGeometry(r,.009,5,30),m,[x,y,z],new T.Quaternion().setFromAxisAngle(v(1,0,0),Math.PI/2))
  }
  for(let i=0;i<15;i++)loop(-.305,.09+i*.016,1.62,.125+i*.003,i%4===0?wood:rope)
  for(let j=0;j<13;j++){
    const a=j*TAU/13
    rod([-.305+.13*sin(a),.08,1.62+.13*cos(a)],[-.305+.17*sin(a),.326,1.62+.17*cos(a)],.008,wood)
  }
  for(let i=0;i<7;i++)loop(.283,.349+.015*i,1.912,.11+.016*sin(i*2),rope)
  bend([[.36,.438,1.97],[.44,.48,2.04],[.51,.55,2.06],[.63,.58,2.02],[.68,.47,2.03],[.62,.27,2.02]],.015,rope,24)
  for(const x of [-.31,-.19,-.07]){
    rod([x,.393,1.83],[x,.393,2.015],.05,straw)
    rod([x,.393,1.91],[x,.393,1.96],.052,paint)
  }

  // Rear study of a seated oarsman. Shaped rings on the jacket give the
  // shoulders, waist and bent back distinct silhouettes and fabric folds.
  part=rig.torso
  const rings=[[.352,.255,.198,1.13],[.48,.25,.205,1.14],[.58,.224,.189,1.118],
    [.68,.216,.17,1.10],[.78,.224,.193,1.06],[.91,.257,.212,1.015],[1.02,.28,.192,.969],[1.07,.247,.163,.927],[1.132,.117,.118,.897]]
  const body=(u,w)=>{
    const a=u*TAU,k=w*(rings.length-1),i=Math.min(Math.floor(k),rings.length-2)
    const [y,rx,rz,z]=rings[i].map((q,j)=>q+(rings[i+1][j]-q)*(k-i))
    const fold=.014*sin(29*w+sin(a*2)*2.1+sin(a*5))*(1-w)+.006*cos(56*w+a*2+3*sin(3*a))+.004*sin(12*a+4*w)+.002*sin(29*a+sin(7*w)*4+w*6)
    const pleat=.008*sin(15*a+1.3*sin(8*w))*sin(w*Math.PI)+.006*sin(49*w+4*cos(a))
    return [(rx+fold+pleat)*sin(a),y+.012*sin(3*a+w*6),z+(rz+fold+pleat)*cos(a)]
  }
  patch(100,88,body,linen,(u,h)=>[u*2,h*3])
  for(const w of [.048,.771,.964])bend(Array.from({length:45},(_,j)=>body(j/44,w)),.0028,linen,72)
  for(const s of [-1,1]){
    bend(Array.from({length:23},(_,j)=>body(.5+.5*s-s*.127,j*.031+.12)),.0031,linen,28)
  }
  // A repaired panel follows the folds on the back.
  const seam=(u,w)=>{
    const p=body(.878+u*.092,.22+w*.27+.035*u)
    return [p[0]-.004,p[1],p[2]+.006]
  }
  patch(15,23,seam,linen)
  for(let j=0;j<12;j++)rod(seam(j/12,1),seam((j+.54)/12,1),.0018,rope,.0015,4)
  oval([0,.45,1.12],[.213,.112,.14],pants)
  oval([0,1.146,.924],[.086,.126,.083],skin)
  oval([0,1.247,.897],[.109,.136,.119],hair)
  oval([0,1.259,.84],[.101,.116,.086],skin)
  oval([0,1.111,.924],[.139,.061,.113],linen)
  for(let j=0;j<42;j++){
    const a=(j/41-.5)*3.5
    rod([(.104+.008*sin(j))*sin(a),1.26,.907+.114*cos(a)],[.108*sin(a+.071*sin(j)),1.154+.024*sin(4*j)+.013*sin(j),.92+(.101+.017*cos(j))*cos(a)],.008,hair,.001,5)
  }
  for(const s of [-1,1]){
    oval([s*.104,1.218,.902],[.024,.036,.02],skin)
    part=boat
    rod([s*.145,.444,1.115],[s*.165,.398,.699],.115,pants,.089)
    rod([s*.165,.398,.699],[s*.15,.156,.49],.09,pants,.06)
    oval([s*.15,.135,.408],[.073,.057,.137],dark)
    const {upper,lower,palm,lever,blade}=rig.sides.find(side=>side.sign===s)
    // Rolled linen sleeves taper from the shoulder cap to the elbow.
    part=upper
    oval([0,0,0],[.103,.095,.103],linen)
    patch(48,27,(u,h)=>{
      const a=TAU*u
      const radius=.103-.03*h+.009*sin(19*h+1.9*sin(3*a))+.006*sin(8*a+h*3)+.003*sin(38*h+3*cos(2*a))
      return [cos(a)*radius,-upperLength*h,sin(a)*radius]
    },linen)
    for(let i=0;i<3;i++)oval([0,-upperLength+.014+i*.021,0],[.086+.004*i,.042,.086+.004*i],linen)
    part=lower
    oval([0,0,0],[.07,.073,.07],skin)
    patch(24,13,(u,h)=>{
      const a=TAU*u,r=.055-.02*h+.012*sin(Math.PI*Math.sqrt(h))+.002*cos(3*a)
      return [r*cos(a),-lowerLength*h,.89*r*sin(a)]
    },skin)
    part=palm
    oval([0,.017,0],[.061,.049,.051],skin)
    for(let i=0;i<4;i++){
      const x=s*(.022*i-.034)
      bend([[x,.041,.017],[x,.017,.039],[x,-.013,.039],[x,-.032,.014],[x,-.029,-.012]],.0125,skin,8)
    }
    oval([s*.038,.004,-.032],[.025,.021,.035],skin)
    part=boat
    rod([s*.736,.425,.83],[s*.726,.52,.83],.022,metal)
    part=lever
    rod([-s*.47,0,0],[s*1.61,0,0],.027,wood,.042,20)
    rod([-s*.091,0,0],[s*.109,0,0],.042,dark)
    for(let i=0;i<8;i++)rod([s*(.131+.014*i),0,0],[s*(.143+.014*i),0,0],.036,rope)
    for(let i=0;i<4;i++){
      const ring=new T.TorusGeometry(.045,.007,7,22)
      add(ring,rope,[(i-1.5)*.014,0,0],new T.Quaternion().setFromAxisAngle(v(0,1,0),Math.PI/2))
    }
    // Cambered paddle with a rounded end and a narrow painted tip.
    part=blade
    function paddle(begin,end,finish){
      patch(28,16,(u,w)=>{
        const d=begin+w*(end-begin),a=TAU*u
        const halfWidth=(.038+.062*T.MathUtils.smoothstep(d,0,.49))*
          Math.sqrt(Math.max(0,1-Math.pow(Math.max(0,(d-.83)/.17),2)))
        return [s*(bladeLength-.31+.62*d),(.035-.022*d)*cos(a),halfWidth*sin(a)]
      },finish,(u,w)=>[w,u])
    }
    paddle(0,.77,wood);paddle(.77,.92,paint);paddle(.92,1,wood)
    part=rig.torso
  }
  const brim=(a,r)=>[.99*r*cos(a),1.31+.033*cos(a)+.013*sin(a)*sin(a)+.011*sin(4*a)+.042*sin(a)+.007*sin(7*a),.894+r*sin(a)]
  patch(96,8,(u,h)=>brim(TAU*u,.091+.188*h),straw,(u,h)=>[u*3,h])
  bend(Array.from({length:71},(_,k)=>brim(TAU*k/70,.279)),.004,straw,96)
  for(let j=0;j<116;j++){
    const a=j*2.4
    rod(brim(a,.275),brim(a+.022,.28+.019*sin(j)*sin(j)),.0016,straw,.0005,4)
  }
  patch(76,18,(u,h)=>{
    const a=u*TAU,r=.125-.018*h+.006*cos(3*a)+.003*sin(12*h+a)
    return [r*cos(a),1.3+.134*h+.012*sin(a)+.018*cos(a),.893+r*sin(a)]
  },straw)
  oval([0,1.43,.893],[.108,.025,.11],straw)
  patch(76,3,(u,h)=>[.127*cos(u*TAU),1.349+.026*h+.018*cos(u*TAU),.893+.127*sin(u*TAU)],dark)
  for(const [parent,finishes] of batches)for(const [mat,b] of finishes){
    const g=new T.BufferGeometry()
    for(const [attr,data,size] of [['position',b.pos,3],['normal',b.normal,3],['uv',b.uv,2]])g.setAttribute(attr,new T.Float32BufferAttribute(data,size))
    g.setIndex(b.index)
    if(parent===rig.torso){
      // Asymmetric seated posture. Keep wrists anchored at the oar handles.
      const pos=g.attributes.position
      for(let i=0;i<pos.count;i++){
        const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i)
        if(mat===dark&&y<1.2)continue
        const upper=T.MathUtils.smoothstep(y,.59,1.27)
        const neck=T.MathUtils.smoothstep(y,1.08,1.31)
        pos.setXYZ(i,x*(1+.14*upper)-.06*neck,
          y-.07*upper-.085*neck+x*.087*upper+neck*(z-.93)*.14,
          z-.088*upper-.10*neck+.049*upper*sin((y-.68)*8.1))
      }
      g.computeVertexNormals()
    }
    const mesh=new T.Mesh(g,mat);mesh.castShadow=true;mesh.receiveShadow=true
    parent.add(mesh)
  }
  return {boat,rig}
}
