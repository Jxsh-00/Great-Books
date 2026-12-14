import {Group,Vector3,MathUtils} from 'three'
import {water} from './waves.js'

// Local -Z is forward. The fisherman faces the bow and pushes the handles
// forward on the drive. The blades sweep aft, then turn flat for recovery.
export const upperLength=.324, lowerLength=.299, bladeLength=1.785
const hip=new Vector3(0,.40,1.13)
const down=new Vector3(0,-1,0)
const {sin,cos,sqrt}=Math

export function rower(boat){
  const torso=new Group()
  boat.add(torso)
  const sides=[-1,1].map(sign=>{
    const lever=new Group(),upper=new Group(),lower=new Group(),palm=new Group()
    const blade=new Group()
    lever.position.set(.726*sign,.52,.83)
    lever.add(blade)
    boat.add(lever,upper,lower,palm)
    return {sign,upper,lower,lever,blade,palm,contact:new Vector3()}
  })
  const axis=new Vector3(),pole=new Vector3(),reach=new Vector3()
  const tip=new Vector3(),direction=new Vector3()
  function stroke(time,rest=0,exhausted=0){
    const phase=time*2*Math.PI/4.1+.26+.055*sin(time*.65)+.091*sin(time*1.53+.26)
    const drive=sin(phase)
    const yaw=.205-.33*cos(phase)
    const pull=MathUtils.smoothstep(drive,-.37,.44)
    torso.rotation.set(-.082+.132*cos(phase-.29),.029*sin(phase-.11),.022*sin(.93*time))
    torso.rotation.x+=( -.21-.23*exhausted+.013*sin(time*1.7)-torso.rotation.x)*rest
    torso.rotation.z+=exhausted*.065
    torso.position.copy(hip).applyQuaternion(torso.quaternion).negate().add(hip)
    for(const {sign:s,upper,lower,lever,blade,palm,contact} of sides){
      lever.visible=rest<.85
      // Project the moving lock and blade into the wave field. Solve the
      // elevation twice since dipping the blade also changes its horizontal reach.
      let dip=-.25
      for(let k=0;k<3;k++){
        direction.set(s*cos(yaw)*cos(dip),sin(dip),sin(yaw)*cos(dip))
        tip.copy(direction).multiplyScalar(bladeLength).add(lever.position).applyMatrix4(boat.matrixWorld)
        const target=water(tip.x,tip.z,time)+.19-.26*pull
        if(k<2)dip=MathUtils.clamp(dip+(target-tip.y)/(bladeLength*cos(dip)),-.53,-.042)
      }
      lever.rotation.set(0,-s*yaw,s*dip,'YXZ')
      blade.rotation.x=s*pull*1.42
      contact.set(tip.x,tip.z,pull*MathUtils.smoothstep(water(tip.x,tip.z,time)-tip.y,-.07,.06))

      // The grip and shoulder locate a two-link arm. Project the elbow pole
      // onto their perpendicular plane, then solve the triangle at fixed lengths.
      palm.position.copy(lever.position).addScaledVector(direction,-.39)
      palm.quaternion.copy(lever.quaternion)
      if(rest){
        palm.position.lerp(tip.set(s*(.078+.078*exhausted),.718-.22*exhausted+.018*sin(time*1.3+s),.54+.09*exhausted),rest)
        palm.quaternion.slerp(boat.quaternion,rest)
        contact.z*=1-rest
      }
      upper.position.set(s*.208,.944,.929).applyQuaternion(torso.quaternion).add(torso.position)
      axis.subVectors(palm.position,upper.position)
      const distance=axis.length()
      axis.normalize()
      pole.set(s*1.02,-.77,.73)
      pole.addScaledVector(axis,-pole.dot(axis)).normalize()
      const along=(upperLength**2-lowerLength**2+distance**2)/(2*distance)
      const lateral=sqrt(Math.max(0,upperLength**2-along**2))
      lower.position.copy(upper.position).addScaledVector(axis,along).addScaledVector(pole,lateral)
      upper.quaternion.setFromUnitVectors(down,reach.subVectors(lower.position,upper.position).normalize())
      lower.quaternion.setFromUnitVectors(down,reach.subVectors(palm.position,lower.position).normalize())
    }
  }
  return {torso,sides,stroke}
}
