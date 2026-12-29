// 使用相同的透视坐标系渲染纸张、切边和折页，不依赖 WebGL。
import {$,clamp,p} from './runtime.js'
import {Spring,mix,smooth,nearestAngle,runner} from './kinetics.js'
import {cardBack,motifScenes} from './works.js'
import shapes from './paper-geometry.json' with {type:'json'}

import {displayImage,fullImage,loadPicture} from './portfolio-images.js'

const texture = url => 'url("'+url+'")'

function verifyTexture(url) {
  return new Promise((resolve,reject)=>{
    const image = new Image()
    image.onload = ()=>resolve(url)
    image.onerror = reject
    image.src = url
  })
}

const turn=(x,y,z)=>new DOMMatrix().rotate(x,0,0).rotate(0,y,0).rotate(0,0,z)
const rad=Math.PI/180
function part(parent,cls,w,h){
  const el=document.createElement('div')
  el.className=cls
  el.style.width=w+'px';el.style.height=h+'px'
  parent.append(el)
  return el
}
function rounded(w,h,r){
  const outline=[]
  for(const [x,y,a] of [[r,r,180],[w-r,r,270],[w-r,h-r,0],[r,h-r,90]]){
    for(let i=0;i<=8;i++){
      const t=(a+90*i/8)*rad
      outline.push([x+Math.cos(t)*r,y+Math.sin(t)*r])
    }
  }
  return outline
}
// 由透明图的外轮廓构造纸芯。每条边都沿 Z 轴挤出，翻到侧面仍有厚度。
function sheet(root,id,card){
  const shape=shapes[id]
  const w=card?506:4*(shape.w+12),h=card?700:4*(shape.h+12)
  const depth=card?6:10
  const rim=card?rounded(w,h,34):shape.rim.map(([x,y])=>[(x+6)*4,(y+6)*4])
  const cut='polygon('+rim.map(([x,y])=>x+'px '+y+'px').join(',')+')'
  const body=part(root,'paper-stock',w,h)
  body.style.transform='translate3d('+(-w/2)+'px,'+(-h/2)+'px,0)'
  const front=part(body,'paper-print',w,h),back=part(body,'paper-print reverse',w,h)
  front.style.transform='translateZ('+depth/2+'px)'
  back.style.transform='translateZ('+(-depth/2)+'px) rotateY(180deg)'
  back.style.transformOrigin='center'
  front.style.clipPath=cut
  back.style.clipPath=card?cut:'polygon('+rim.map(([x,y])=>(w-x)+'px '+y+'px').join(',')+')'
  function ink(el,key){
    const bounds=shapes[key]
    el.style.backgroundImage='var(--paper-'+key+')'
    if(card){
      const sx=w/bounds.width,sy=h/bounds.height
      el.style.backgroundSize=bounds.w*sx+'px '+bounds.h*sy+'px'
      el.style.backgroundPosition=-bounds.l*sx+'px '+(-bounds.t*sy)+'px'
    }else{
      el.style.backgroundSize=bounds.w*4+'px '+bounds.h*4+'px'
      el.style.backgroundPosition='center'
    }
  }
  ink(front,id)
  if(card)ink(back,cardBack[0])
  for(let i=0;i<rim.length;i++){
    const [x,y]=rim[i],[x2,y2]=rim[(i+1)%rim.length]
    const a=Math.atan2(y2-y,x2-x)
    const edge=part(body,'paper-edge',Math.hypot(x2-x,y2-y)+.65,depth)
    edge.style.transform='translate3d('+x+'px,'+y+'px,'+(-depth/2)+'px) rotateZ('+a+'rad) rotateX(90deg)'
    edge.style.backgroundColor='hsl(42 13% '+(72+14*Math.cos(a)+7*Math.sin(a))+'%)'
  }
  return (matrix)=>{
    const reflection=50+matrix.m31*63+matrix.m32*35
    body.style.setProperty('--gloss',reflection+'%')
    body.style.setProperty('--shade',.35*(1-Math.abs(matrix.m33)))
    return {w,h,d:depth,cx:0,cz:0}
  }
}

// 牌盒刀版在宽 840 的参考坐标下量取。每块面板使用同一张原图的相应区域。
// 从正面出发，左侧连接背板和胶舌；上盖连正面，下盖连背面。
function carton(root){
  const k=2,panels=[]
  function panel(x,y,w,h,shape){
    const el=part(root,shape?'carton-panel carton-flap':'carton-panel',k*w,k*h)
    el.style.backgroundImage='var(--paper-tx-box)'
    el.style.backgroundSize=(840*k)+'px '+(840*2167/3000*k)+'px'
    el.style.backgroundPosition=(-x*k)+'px '+(-y*k)+'px'
    if(shape)el.style.clipPath=shape
    panels.push([el,w,h])
    return (joint,dx,dy,width=w,height=h)=>{
      const matrix=joint.translate(dx,dy,0).scale(width/w,height/h,1)
      matrix.m41*=k;matrix.m42*=k;matrix.m43*=k
      el.style.transform=matrix.toString()
      el.pose=matrix
    }
  }
  const front=panel(436,122,292,364)
  const left=panel(344,122,92,364),right=panel(728,122,94,364)
  const back=panel(71,122,273,364)
  const glue=panel(20,122,51,364,'polygon(0 4%,100% 0,100% 100%,0 96%)')
  const trap='polygon(0 100%,20% 0,80% 0,100% 100%)'
  const dust=[344,728].map((x,i)=>{
    const width=i?94:92
    return [panel(x,60,width,62,trap),panel(x,486,width,59,'polygon(0 0,100% 0,80% 100%,20% 100%)')]
  })
  const lid=panel(436,61,292,61),tab=panel(436,13,292,48,'inset(0 round 78px 78px 0 0)')
  const base=panel(71,486,273,58),tongue=panel(71,544,273,47,'inset(0 round 0 0 78px 78px)')
  return (view,t)=>{
    // 盖板合拢后剔除盒内的插舌和防尘翼，避免与盖板交叠闪烁。
    root.classList.toggle('sealed',t>.99)
    const f=(a,b)=>smooth((t-a)/(b-a))
    const wall=f(.04,.46),rear=f(.21,.61),ears=f(.47,.76),cap=f(.67,1),tuck=f(.57,.87)
    const l=mix(92,78,wall),r=mix(94,78,wall),b=mix(273,292,rear)
    const origin=new DOMMatrix().translate(-146,-182)
    const L=origin.rotate(0,-90*wall,0),R=origin.translate(292).rotate(0,90*wall,0)
    const B=L.translate(-l).rotate(0,-90*rear,0)
    front(origin,0,0)
    left(L,-l,0,l);right(R,0,0,r);back(B,-b,0,b)
    glue(B.translate(-b).rotate(0,-92*f(0,.31),0),-51,0)
    for(let i=0;i<2;i++){
      const joint=i?R:L.translate(-l),width=i?r:l
      dust[i][0](joint.rotate(92*ears,0,0),0,-62,width)
      dust[i][1](joint.translate(0,364).rotate(-92*ears,0,0),0,0,width)
    }
    const top=origin.rotate(90*cap,0,0),bottom=B.translate(-b,364).rotate(-90*cap,0,0)
    const a=mix(61,78,cap),d=mix(58,78,cap)
    lid(top,0,-a,292,a)
    tab(top.translate(0,-a).rotate(93*tuck,0,0),0,-48)
    base(bottom,0,0,b,d)
    tongue(bottom.translate(0,d).rotate(-93*tuck,0,0),0,0,b)
    let minX=Infinity,maxX=-Infinity,minY=Infinity,maxY=-Infinity,minZ=Infinity,maxZ=-Infinity
    for(const [el,w,h] of panels){
      const m=el.pose
      const normal=view.multiply(m)
      const light=.84*normal.m33-.35*normal.m31-.25*normal.m32
      el.style.setProperty('--shade',normal.m33<0?.47:clamp(.34*(.92-light),0,.39))
      for(const x of [0,k*w])for(const y of [0,k*h]){
        const v=m.transformPoint({x,y})
        minX=Math.min(minX,v.x);maxX=Math.max(maxX,v.x)
        minY=Math.min(minY,v.y);maxY=Math.max(maxY,v.y)
        minZ=Math.min(minZ,v.z);maxZ=Math.max(maxZ,v.z)
      }
    }
    return {w:maxX-minX,h:2*Math.max(-minY,maxY),d:maxZ-minZ,cx:(minX+maxX)/2,cz:(minZ+maxZ)/2}
  }
}

export function initPaper(lab){
  const camera=$('.paper-camera',lab),root=$('.paper-root',lab),toggle=$('.paper-toggle',lab)
  const detail=$('.paper-detail',lab),shadow=$('.paper-shadow',lab),readout=$('.paper-axis span',lab)
  const pitch=new Spring(0,3,.85),yaw=new Spring(0,2.25,.79),roll=new Spring(0,3,.84)
  const axes=[pitch,yaw,roll]
  let id,kind,draw,point,open=false,fold=0,goal=0
  let explored=false
  let textureTicket = 0
  const status = document.createElement('span')
  status.className = 'image-status paper-loading'
  status.setAttribute('role','status')
  lab.append(status)
  function loadTextures(keys){
    const ticket = ++textureTicket
    status.textContent = '贴图加载中'
    Promise.all(keys.map(async key=>{
      const url = displayImage(key)
      let loaded
      try {
        loaded = await verifyTexture(url)
      } catch (error) {
        const original = fullImage(key)
        if (original===url) throw error
        loaded = await verifyTexture(original)
      }
      if (ticket===textureTicket) root.style.setProperty('--paper-'+key,texture(loaded))
    })).then(()=>{
      if (ticket===textureTicket) status.textContent = ''
    },()=>{
      if (ticket===textureTicket) status.textContent = '贴图加载失败，可点放大查看'
    })
  }

  const showState=()=>{
    const motif=kind==='motifs',box=kind==='packaging'
    if(motif&&open)explored=true
    lab.classList.toggle('suggest',motif&&!explored)
    lab.classList.toggle('popped',motif&&open)
    detail.setAttribute('aria-hidden',!(motif&&open))
    toggle.hidden=kind==='portraits'
    toggle.setAttribute('aria-pressed',open)
    $('span',toggle).textContent=box?(open?'展开':'拼合'):motif?(open?'收起场景':'查看场景'):'翻转牌面'
    lab.dataset.state=open?(box?'closed':motif?'detail':'back'):(box?'flat':'front')
    $('.paper-axis b',lab).textContent=box?(open?'BOX':'NET'):motif?'MOTIF':kind==='portraits'?'PORTRAIT':open?'BACK':'FACE'
  }
  function home(instant=false){
    const box=kind==='packaging'
    const values=box?(open?[-14,-29,3]:[-4,-6,1]):[8,-19,-6]
    axes.forEach((axis,i)=>{
      if(instant)axis.snap(values[i])
      else axis.target=nearestAngle(axis.value,values[i])
    })
  }
  function paint(){
    const w=lab.clientWidth,h=lab.clientHeight
    if(!draw||!w||!h)return
    const matrix=turn(pitch.value,yaw.value,roll.value)
    const size=draw(matrix,fold)
    const box=kind==='packaging'
    let scale=Math.min(w*(box?.84:.76)/size.w,h*(box?mix(.86,.75,fold):.81)/size.h)
    // 旋转后靠近观察者的一角会因透视放大。用八个角限制比例，留出边缘空隙。
    const distance=Math.max(760,w*1.15)
    camera.style.perspective=distance+'px'
    for(const x of [-size.w/2,size.w/2])for(const y of [-size.h/2,size.h/2])for(const z of [-size.d/2,size.d/2]){
      const v=matrix.transformPoint({x,y,z})
      const ratio=Math.max(Math.abs(v.x)/(.47*w),Math.abs(v.y)/(.44*h))+v.z/distance
      if(ratio>0)scale=Math.min(scale,1/ratio)
    }
    const place=matrix.scale(scale,scale,scale).translate(-size.cx,0,-size.cz)
    root.style.transform=place.toString()
    shadow.style.width=Math.min(.75*w,size.w*scale*(.46+.48*Math.abs(matrix.m33)))+'px'
    const angle=Math.round(yaw.value%360)
    const tilt=Math.round(pitch.value%360)
    readout.textContent='X '+tilt+'°  \nY '+angle+'°'
    if(kind==='faces'&&!point&&!yaw.moving&&!pitch.moving&&open!==(matrix.m33<0)){
      open=matrix.m33<0;showState()
    }
  }
  const tick=runner(dt=>{
    if(!draw)return false
    for(const axis of axes)p.reduce?axis.snap():axis.step(dt)
    if(fold!==goal)fold=p.reduce?goal:fold+clamp(goal-fold,-dt/1.15,dt/1.15)
    paint()
    return axes.some(a=>a.moving)||fold!==goal
  })
  function reset(){
    open=false;goal=0
    home();showState();tick()
  }
  function activate(){
    if(!draw||kind==='portraits')return
    open=!open
    if(kind==='faces'){
      pitch.target=nearestAngle(pitch.value,7)
      yaw.target=nearestAngle(yaw.value,open?165:-15)
      roll.target=nearestAngle(roll.value,open?5:-5)
    }else if(kind==='packaging'){
      goal=Number(open)
      home()
    }else home()
    showState();tick()
  }
  toggle.onclick=activate
  $('.paper-reset',lab).onclick=reset
  camera.onpointerdown=e=>{
    if(e.button||point)return
    camera.focus({preventScroll:true})
    camera.setPointerCapture(e.pointerId)
    point={id:e.pointerId,x:e.clientX,y:e.clientY,rx:pitch.value,ry:yaw.value}
  }
  camera.onpointermove=e=>{
    if(!point||e.pointerId!==point.id)return
    const dx=e.clientX-point.x,dy=e.clientY-point.y
    if(!point.moved&&Math.hypot(dx,dy)<5)return
    point.moved=true
    lab.classList.remove('suggest')
    if(kind==='motifs'&&open){open=false;showState()}
    const gain=205/Math.max(220,Math.min(lab.clientWidth,lab.clientHeight))
    pitch.snap(point.rx-dy*gain);yaw.snap(point.ry+dx*gain)
    paint()
  }
  camera.onlostpointercapture=camera.onpointercancel=()=>{point=null}
  camera.onpointerup=e=>{
    if(!point||point.id!==e.pointerId)return
    const tap=!point.moved
    point=null
    if(tap&&kind==='motifs')activate()
    else paint()
  }
  camera.onkeydown=e=>{
    if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','Enter',' '].includes(e.key))return
    e.preventDefault()
    if(e.key==='Home')return reset()
    if(e.key==='Enter'||e.key===' ')return activate()
    if(kind==='motifs'&&open){open=false;showState()}
    const axis=['ArrowLeft','ArrowRight'].includes(e.key)?yaw:pitch
    axis.target+=['ArrowRight','ArrowUp'].includes(e.key)?15:-15
    tick()
  }
  new ResizeObserver(paint).observe(lab)
  return {
    show(category,key,label){
      if(!['faces','motifs','portraits','packaging'].includes(category)){
        textureTicket++;draw=point=null;id=null;lab.hidden=true;tick.stop();root.replaceChildren()
        return
      }
      if(id===key && !status.textContent.includes('失败'))return
      tick.stop()
      id=key;kind=category;lab.dataset.model=kind
      lab.hidden=false;root.replaceChildren()
      point=null;open=false;fold=goal=0
      root.removeAttribute('style')
      loadTextures(kind==='faces'?[id,cardBack[0]]:[id])
      draw=kind==='packaging'?carton(root):sheet(root,id,kind==='faces')
      camera.setAttribute('aria-label',label+'，拖动或按方向键旋转，Home 键复位'+(kind==='motifs'?'，点击查看场景':''))
      if(kind==='motifs'){
        const [asset,name,line,source]=motifScenes[id]
        $('.motif-verse span',detail).textContent=line
        $('.motif-verse cite',detail).textContent=source
        loadPicture($('img',detail),displayImage(asset),{fallback:fullImage(asset)})
        $('img',detail).alt=name
        $('.paper-callout span',detail).textContent=name
      }
      home(true);showState();paint()
      if(!p.reduce){yaw.value-=12;roll.value+=4;tick()}
    },
    original(){
      if(!lab.hidden&&open){
        if(kind==='motifs')return motifScenes[id]
        if(kind==='faces')return cardBack
      }
    }
  }
}
