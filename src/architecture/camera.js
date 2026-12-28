// 构图和静态前帧共用同一套取景标尺。中心点与高度都是相机参数，非图片裁剪像素。
export const settings=[
  {yaw:-.413,up:.219,height:26.2,focus:4.37,depth:39.6},
  {yaw:.425,up:-.184,height:19.22,focus:11.69,depth:38.9},
  {yaw:-.298,up:.203,height:20.65,focus:6.29,depth:30.6}
]
// 静态画幅为宽屏与竖屏的地景都预留足够的取景余量。
export const still={x:.553,y:.338,height:39.36,width:2976,lines:1488}
export const framingOffset=n=>Math.cos(settings[n].up)

export const spread=1.39
export const sliceView=[
  {yaw:-.427,up:.362,height:45.1,focus:5.15},
  {yaw:.446,up:.251,height:32.2,focus:8.6},
  {yaw:-.335,up:.31,height:30.876,focus:5.22}
]
export const sliceStill={cut:true,split:spread,x:.523,y:.449,width:1380,lines:1240}

export function composition(n,w,h,clean=false,cut=false){
  if(cut){
    const shape=sheetShape(w,h),base=sliceView[n]
    const phone=shape==='portrait'
    const flat=shape==='wide'
    const size=clean?.99:phone?(h<690?1.993:1.661):flat?1.367:Math.max(1.037,Math.min(1.474,1.12*Math.pow(1.57*h/w,.48)))
    return {
      cut,split:spread,focus:base.focus,x:clean||phone?.523:.702,
      y:clean?.484:phone?(h<710?.454:.482):.446,
      height:Math.max(base.height*size,(n===0?30.96:22.46)*h/w)
    }
  }
  const aspect=w/h,base=settings[n]
  const {focus,height:extent}=base
  if(clean){
    const height=Math.max(extent*1.017,[23.1,15.614,15.786][n]/aspect)
    const x=n===1?Math.min(.516,.796-9.92/(height*aspect)):n===2?Math.min(.526,.932-7.67/(height*aspect)):.512
    return {cut:false,x,y:.515,focus:focus+(n===2?.571:-.485),height}
  }
  const shape=sheetShape(w,h)
  if(shape==='portrait'){
    const narrow=w<=575
    const size=h<=600?1.92:h<=760?1.784:h<=925?1.652:1.63
    const amount=narrow?size:Math.max(1.64,Math.min(1.87,aspect*2.31))
    const height=Math.max(extent*amount,[22.82,16.94,18.32][n]/aspect)
    const x=n===0?.547:.505
    return {
      cut:false,x,y:n===2?(h<704?.501:.533):narrow&&h<704?.49:.511,
      focus,height
    }
  }
  const flat=shape==='wide'
  const x=(aspect<1.245?.697:aspect>2.05?.692:.704)+[.014,.017,.017][n]
  const scale=flat?1.309:Math.min(1.363,Math.max(1.067,Math.pow(1.632/aspect,.421)*1.104))
  const target=x
  return {cut:false,x:target,y:n===1?(flat?.491:.49):n===2?(flat?.54:.533):flat?.511:.481,focus:focus+.32,height:extent*scale}
}

export const sheetShape=(w,h)=>w/h<1.02||w<=695&&h>=w?'portrait':
  (h<520||w<=760&&h<619?'wide':'desk')

// 近观的视窗由建筑上、下缘的实物坐标反投影得到。桅杆、雕像与旅馆
// 在桌面和手机的安全区不同，不能把整块画布按固定倍率推向浏览器边缘。
const landmarks=[
  [[-6.73,10.8,1.73],[6.24,9.8,1.73],[-9.72,1,2],[8.64,1.82,2]],
  [[-.63,17.5,0],[.67,17.5,0],[-2.45,7.4,1.36],[2.34,7.4,1.36]],
  [[-.94,13.1,0],[6.1,9.49,2],[-6.61,1.54,2],[1.38,1.31,4.2]]
]
export function anchorsAt(site,camera,w,h){
  const base=settings[site],depth=base.depth
  const a=base.yaw,b=base.up
  const anchor=base.focus
  return landmarks[site].map(([x,y,z])=>{
    const u=x*Math.cos(a)-z*Math.sin(a),v=x*Math.sin(a)+z*Math.cos(a)
    const s=depth/(depth-v*Math.cos(b)-(y-anchor)*Math.sin(b))
    return [u*s*h/(camera.height*w),((camera.focus-anchor)*Math.cos(b)+
      (v*Math.sin(b)-(y-anchor)*Math.cos(b))*s)/camera.height]
  })
}
export function detailFrame(site,camera,w,h,clean=false){
  const positions=anchorsAt(site,camera,w,h)
  const xx=positions.map(p=>p[0]),yy=positions.map(p=>p[1])
  const left=Math.min(...xx),right=Math.max(...xx),top=Math.min(...yy),bottom=Math.max(...yy)
  const phone=sheetShape(w,h)==='portrait'
  const [cw,ch,cx,cy]=clean?[.89,.83,.5,.509]:phone?[.863,.424,.501,.488]:
    [.428,.608,site===2?.737:.726,.462]
  const power=Math.max(1.18,Math.min(site===2?1.936:1.824,cw/(right-left),ch/(bottom-top)))
  return {power,x:cx-camera.x-.5*(left+right)*power,y:cy-camera.y-.5*(top+bottom)*power}
}
