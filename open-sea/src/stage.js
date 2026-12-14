import * as T from 'three'
import {makeSkiff} from './skiff.js'
import {noiseField,ocean} from './ocean.js'
import {follow} from './waves.js'

export function createStage(canvas,fail,pack) {
  const gl=canvas.getContext('webgl2',{alpha:false,antialias:true,powerPreference:'high-performance'})
  if(!gl)throw Error('WebGL 2 unavailable')
  const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:false,antialias:true})
  let broken=false
  renderer.debug.onShaderError=(ctx,program,vs,fs)=>{
    broken=true
    console.error(ctx.getProgramInfoLog(program),ctx.getShaderInfoLog(vs),ctx.getShaderInfoLog(fs))
  }
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFSoftShadowMap
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(41,1,.075,3400)
  const sun=new T.DirectionalLight(0xffdeb0,3.6),hemi=new T.HemisphereLight(0xc8ddea,0x517078,1.13)
  const noise=noiseField(),sea=ocean(noise),{boat,rig}=makeSkiff()
  const u=sea.uniforms
  const cord=new T.Line(new T.BufferGeometry().setFromPoints([
    new T.Vector3(),new T.Vector3(1,.52,.1),new T.Vector3(2,-.01,-.7),new T.Vector3(2.47,-.31,-1.12)
  ]),new T.LineBasicMaterial({color:0xf9deb2,transparent:true}))
  boat.add(cord)
  const extra=pack?.install(scene,u,camera)
  const groups=new Map()
  function mount(key,module){
    if(disposed||groups.has(key))return
    const root=new T.Group()
    const update=module.install(root,u,camera)
    groups.set(key,{root,update})
    scene.add(root)
  }
  function release(key){
    const entry=groups.get(key)
    if(!entry)return
    scene.remove(entry.root)
    entry.root.traverse(o=>{o.geometry?.dispose();o.material?.dispose()})
    groups.delete(key)
  }
  const bronze=new T.Color(0xff9a55),moon=new T.Color(0xa2d4ff)
  const blue=new T.Color(0x466e95),sky=new T.Color(0xc8ddea)
  u.port.value=rig.sides[0].contact
  u.starboard.value=rig.sides[1].contact
  sun.position.set(5,4,-10)
  sun.castShadow=true
  Object.assign(sun.shadow.camera,{left:-3.5,right:3.5,bottom:-3.5,top:3.5,near:3,far:19})
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.mapSize.set(1024,1024);sun.shadow.normalBias=.006;sun.shadow.bias=-.00032
  const fill=new T.DirectionalLight(0xffddaf,1.28)
  fill.position.set(5,3,3)
  scene.add(fill,sun,hemi,boat,sea.surface,sea.sky)
  const surfaceMist=new T.FogExp2(new T.Color().setRGB(.03,.2,.25,T.SRGBColorSpace),0)
  const warm=new T.Color(0xffce92),pale=new T.Color(0xffedd6)
  let float=null,lean=false,disposed=false
  function resize(w,h,low){
    const dpr=Math.min(devicePixelRatio,low?1:1.65,Math.sqrt((low?830000:2300000)/(w*h)))
    lean=low
    renderer.setSize(Math.round(w*dpr),Math.round(h*dpr),false)
    camera.aspect=w/h
    sea.lean(low)
    sun.castShadow=!lean
  }
  function draw(shot,time,dt,frozen=false){
    if(disposed||gl.isContextLost())return
    float=follow(frozen?null:float,time,dt)
    boat.position.y=float.y;boat.rotation.set(float.pitch,0,float.roll,'ZXY')
    boat.updateMatrix()
    boat.matrixWorld.copy(boat.matrix)
    rig.stroke(time,shot.rest,shot.bones)
    cord.visible=shot.c?.number===7||shot.c?.number===8&&shot.p<.23
    if(cord.visible){
      const grip=rig.sides[1].palm.position
      cord.geometry.attributes.position.setXYZ(0,grip.x,grip.y,grip.z)
      cord.geometry.attributes.position.needsUpdate=true
      cord.material.opacity=.88*(1-shot.veil)
    }
    u.hullInverse.value.copy(boat.matrixWorld).invert()
    const {pitch,az,x,y,height,z,distance,fov,noon,sunAngle,sunHeight,haze}=shot
    const r=distance*Math.cos(pitch)
    camera.position.set(r*Math.sin(az),height+distance*Math.sin(pitch),z+r*Math.cos(az))
    camera.lookAt(0,height,z)
    camera.fov=fov;camera.updateProjectionMatrix()
    // Off-axis projection avoids rolling the horizon as the subject moves right.
    camera.projectionMatrix.elements[8]=1-2*x;camera.projectionMatrix.elements[9]=2*y-1
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
    sea.sky.position.copy(camera.position)
    u.clock.value=time;u.day.value=noon;u.haze.value=haze
    u.sun.value.set(Math.sin(sunAngle),sunHeight,-Math.cos(sunAngle)).normalize()
    sun.position.copy(u.sun.value).multiplyScalar(11)
    sun.color.copy(warm).lerp(pale,noon);sun.intensity=4.2-noon*.62
    fill.intensity=1.36-noon*.57
    hemi.intensity=1.12+noon*.36
    const {dusk,night,shore,depth,veil}=shot
    u.attack.value=shot.attack??0
    u.rest.value=shot.rest??0
    u.dusk.value=dusk;u.night.value=night;u.shore.value=shore;u.veil.value=veil
    sun.color.lerp(bronze,dusk).lerp(moon,night)
    sun.intensity*=1-.53*night
    fill.color.copy(warm).lerp(blue,night)
    fill.intensity*=1-.49*dusk
    hemi.color.copy(sky).lerp(blue,night)
    hemi.intensity*=1-.34*dusk
    if(shot.c){
      fill.intensity+=night*2.4+(shot.bones??0)*1.05
      hemi.intensity+=night*.84
    }
    boat.visible=sea.surface.visible=sea.sky.visible=!depth
    extra?.(shot,time,lean)
    if(!extra){
      scene.fog=null
      for(const [key,{root,update}] of groups){
        root.visible=key===shot.environment||key==='catch'&&shot.bones!=null
        if(root.visible){
          update(shot,time,lean,boat)
          if(root.fog)scene.fog=root.fog
        }
      }
    }
    if(shot.c?.number===7&&!depth&&veil){
      surfaceMist.density=veil*veil*.59
      scene.fog=surfaceMist
    }
    renderer.render(scene,camera)
    if(broken)fail('Shader unavailable')
  }
  function geometryBytes(){
    const unique=new Set()
    scene.traverse(o=>{
      if(!o.geometry)return
      for(const a of Object.values(o.geometry.attributes))unique.add(a.array)
      if(o.geometry.index)unique.add(o.geometry.index.array)
    })
    return [...unique].reduce((n,a)=>n+a.byteLength,0)
  }
  function dispose(){
    if(disposed)return
    disposed=true
    scene.traverse(o=>{o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose()})
    sun.shadow.dispose();noise.dispose();renderer.dispose()
  }
  return {draw,resize,dispose,mount,release,geometryBytes,stats:()=>({groups:[...groups.keys()],...renderer.info.render,...renderer.info.memory,width:canvas.width,height:canvas.height})}
}
