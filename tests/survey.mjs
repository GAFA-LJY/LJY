import assert from 'node:assert/strict'
import {Triangle,Vector3} from 'three'
import {castSheet} from '../src/map-light.js'
import {valleyMesh,columns,rows,surveyAxes} from '../src/region-mesh.js'
import {grade} from '../src/region.js'
import {railZ,trackHeight,strait,shoal,waypoints,lift,ocean,inspection,dishes,massif,plain,lookout} from '../src/corridor.js'
import {axles,stops} from '../src/railway.js'
import {chartPose,chartFrame,landmarkTip,restPitch} from '../src/region-view.js'
import {camera} from '../src/relief-render.js'

const [v,t,count,train,normals]=valleyMesh()
const [xs,zs]=surveyAxes()
const stride=columns+1,roof=stride*(rows+1)*4
const pos=(a,b)=>4*(a+b*stride)
const mix=(a,b,k)=>a+(b-a)*k
let samples=0
// 按实际交给 WebGL 的测点而非原有矩形边界寻找三角面。
function locate(a,x){
  let lo=0,hi=a.length-1
  while(lo+1<hi){
    const mid=(lo+hi)>>1
    if(a[mid]<=x)lo=mid
    else hi=mid
  }
  return lo
}
function ground(x,z){
  samples++
  const col=locate(xs,x),row=locate(zs,z)
  const face=(row*columns+col)*6
  for(const k of [face,face+3]){
    const p=t[k]*4,q=t[k+1]*4,r=t[k+2]*4
    const ax=v[q]-v[p],az=v[q+2]-v[p+2],bx=v[r]-v[p],bz=v[r+2]-v[p+2]
    const dx=x-v[p],dz=z-v[p+2],d=ax*bz-az*bx
    const m=(dx*bz-dz*bx)/d,n=(dz*ax-dx*az)/d
    if(m>=-.00005&&n>=-.00005&&m+n<=1.00005)return v[p+1]+m*(v[q+1]-v[p+1])+n*(v[r+1]-v[p+1])
  }
  throw Error('超出地台 '+x+' '+z)
}
let joints=0
for(let i=0;i<roof;i+=4){
  assert(Math.abs(v[i+1]-grade(v[i],v[i+2]))<.000004)
}
assert(xs[0]<-2.9&&xs.at(-1)>2.9&&zs[0]<-2.9&&zs.at(-1)>2.9)
assert([xs,zs].every(axis=>axis.every((x,i)=>!i||axis[i-1]<x)))
// 连续网格的所有单元共享四个角，不保留贴在边缘的黑色立墙。
for(let i=0;i<rows;i++)for(let j=0;j<columns;j++){
  const k=pos(j,i),n=(j+i*columns)*6,a=k/4
  assert(t[n]===a&&t[n+1]===a+1&&t[n+2]===a+stride&&t[n+3]===a+1&&t[n+4]===a+stride&&t[n+5]===a+stride+1)
  assert(Math.abs(v[k+3])<1.52&&normals[k+1]>0)
  assert(Math.abs(Math.hypot(normals[k],normals[k+1],normals[k+2])-127)<.91)
  joints++
}
let maxSlope=0,minRadius=Infinity,clearance=1,roadGap=0,roadSeat=1,padError=0
for(let j=0;j<=9200;j++){
  const x=stops[0]+(stops[2]-stops[0])*j/9200,d=.0001
  const z=railZ(x),a=railZ(x-d),b=railZ(x+d)
  const slope=lift*(trackHeight(x+d)-trackHeight(x-d))/Math.hypot(2*d,b-a)
  const radius=Math.hypot(1,(b-a)/(2*d))**3/Math.abs((b-2*z+a)/(d*d))
  maxSlope=Math.max(maxSlope,Math.abs(slope))
  minRadius=Math.min(minRadius,radius)
  if(Math.abs(x)<=strait.end){
    assert.equal(z,strait.line)
    assert.equal(trackHeight(x),strait.deck)
    assert(Math.abs(ground(x,z)-ocean)<.0001)
  }
  for(const p of axles(x))for(const s of [-.016,.016])for(const u of [-.011,.011]){
    const y=p.y+s*p.dy,below=ground(p.x+p.dx*s-p.dz*u,p.z+p.dz*s+p.dx*u)
    clearance=Math.min(clearance,y-below)
  }
}
for(const [i,path] of inspection.entries())for(let j=1;j<path.length;j++){
  const [x,z]=path[j-1],[a,b]=path[j],dx=a-x,dz=b-z
  const len=Math.hypot(dx,dz)
  const top=plain+.006,first=i===0&&j===1?trackHeight(x)+.011:top
  for(let k=0;k<=100;k++)for(const off of [-.0055,0,.0055]){
    const t=k/100
    const u=mix(x,a,t)+off*dz/len,v=mix(z,b,t)-off*dx/len
    const gap=mix(first,top,t)-ground(u,v)
    roadSeat=Math.min(roadSeat,gap);roadGap=Math.max(roadGap,gap)
  }
}
for(const {x,z,k} of dishes){
  for(let i=0;i<180;i++){
    const a=i*Math.PI/90
    const h=ground(x+Math.cos(a)*1.791*k,z+Math.sin(a)*1.791*k)
    padError=Math.max(padError,Math.abs(h-plain))
  }
}
console.log('图上地面采样',samples,'次，连续网格',joints,'处', {maxSlope,minRadius,clearance,roadGap,roadSeat,padError})
assert(maxSlope<.042&&minRadius>.105)
assert(clearance>.01)
assert(roadGap<.025&&roadSeat>.0005)
assert(padError<.0025)

// 陆地的光照底片不应记录会走动的列车。雕像、塔楼与桥梁的投影分别检查。
// 还要核对开出扇区后，三站引线确实绑定到有几何的地方。
const {sheet,width,height}=castSheet(v,t,count-train.indices.length)
assert.equal(sheet.length,4*width*height)
// 雕像头顶、旅馆塔冠和两侧塔楼均应投下阴影。
const hotel=dishes[0]
const probe=[
  [.027,-.052,.451+.019*9.95/lift],
  [hotel.x-.88*.0167,hotel.z-.044-.65*.0167,plain+(.021+10.97*.0167)/lift],
  ...[-4.617,5.553].map(u=>[hotel.x+u*.0167,hotel.z-.044+1.794*.0167,plain+(.021+7.29*.0167)/lift])
]
for(const [x,z,h] of probe){
  const cast=readSheet(x+.224*h,z+.183*h,0)
  assert(cast>=h-.013)
  assert(readSheet(x,z,1)>h-.012)
}
for(const p of shoal){
  assert(Math.abs(readSheet(p.x,p.z,2)-p.y)<.004)
  assert(Math.abs(ground(p.x,p.z)-p.y)<.003)
}
let rampClearance=Infinity
for(let k=0;k<waypoints.length-1;k++){
  const a=waypoints[k],b=waypoints[k+1],dx=b[0]-a[0],dz=b[2]-a[2],r=k?.0089:.016
  for(let j=0;j<=100;j++)for(const off of [-r,0,r]){
    const t=j/100,x=mix(a[0],b[0],t)+off*dz/Math.hypot(dx,dz),z=mix(a[2],b[2],t)-off*dx/Math.hypot(dx,dz)
    rampClearance=Math.min(rampClearance,mix(a[1],b[1],t)-ground(x,z))
  }
}
console.log('海岸接驳通道最小离地量',rampClearance)
assert(rampClearance>.006)
for(const x of strait.piers){
  assert(Math.abs(readSheet(x,strait.line,2)-ocean)<.004)
  assert(Math.abs(readSheet(x,strait.line,1)-strait.deck)<.004)
}
assert(readSheet(lookout.x-lookout.k,lookout.z,1)>lookout.top+3.7*lookout.k/lift-.012)
function readSheet(x,z,index){
  const px=Math.floor((x+.971)*width/2.16),py=Math.floor((z+.616)*width/2.16)
  return sheet[(px+py*width)*4+index]/255
}
for(let j=0;j<3;j++){
  const [u,d,h]=landmarkTip(j,(x,z,y)=>[x,z,y])
  let near=Infinity
  // 旅馆引线落在门廊上，用面上的最近点检查三站标注，排除地形和列车。
  const point=new Vector3(u,h*lift,d),tri=new Triangle(),closest=new Vector3()
  for(let n=columns*rows*6;n<count-train.indices.length;n+=3){
    for(const [offset,vertex] of [tri.a,tri.b,tri.c].entries()){
      vertex.fromArray(v,t[n+offset]*4)
      vertex.y*=lift
    }
    near=Math.min(near,tri.closestPointToPoint(point,closest).distanceTo(point))
  }
  assert(near<(j===1?.008:.005))
}
for(const [w,h] of [[1680,1050],[994,909],[390,844],[320,568]]){
  const frame=chartFrame(w,h,81,143,h-127)
  const {project}=camera(chartPose(w,h,frame,1,0,restPitch))
  for(const [x,z,y] of probe){
    const p=project(x,z,y)
    assert(p.x>0&&p.x<1&&p.y*h>=frame.top&&p.y*h<=frame.bottom)
  }
}
console.log('全线地形、桥下净空、路床、引线、投影及雕像与旅馆的四种取景通过。')
