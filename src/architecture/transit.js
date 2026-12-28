import {runner,smooth,limit} from '../kinetics.js'
import {passAngle} from '../ephemeris.js'

// 沿原有航迹投影的老式双翼机。投影在图层之间，
// 海岸复用长椭圆的坐标系；另两站在日轮旁压印一段缩短的轨迹。
const NS='http://www.w3.org/2000/svg'
const {PI,sin,cos}=Math
const f=x=>+x.toFixed(3)
const axis=(a,b,c,d,x,y)=>'matrix('+[a,b,c,d,x,y].map(f).join(' ')+')'

// 沿椭圆切线飞行。机体坐标分别为机首、翼展、向上，投影后按深度绘制。
function biplane(group){
  const ink='#15212b',paper='#f4f6f6',gold='#ffdb00',grey='#94a4af'
  const pieces=[]
  function part(shape,pos,paint){
    const el=document.createElementNS(NS,shape)
    for(const [key,val] of Object.entries(paint))el.setAttribute(key,val)
    pieces.push({el,pos})
    return el
  }
  function plate(path,pos,fill,stroke=ink,width=1.2){
    return part('path',pos,{d:path,fill,stroke,'stroke-width':width,'stroke-linejoin':'round'})
  }
  // 两层带翼肋的机翼，交叉张线与固定式起落架。
  const wings=[],lines=[],tires=[]
  for(const side of [-1,1]){
    for(const [z,x,l] of [[-4,6,46],[16,11,52]]){
      const wing=part('g',[x,side*l/2,z],{'stroke-linejoin':'round'})
      const ribs=Array.from({length:7},(_,i)=>'M-9 '+(i*5+8)+'h18').join('')
      wing.innerHTML='<path d="M-10 0V'+(l-5)+'q0 5 5 5H4q6 0 6-6V0Z" fill="'+(z>0?paper:grey)+'" stroke="'+ink+'" stroke-width="1.4"/>'+
        '<path d="'+ribs+'" stroke="#516574" stroke-width=".65"/>'+
        '<path d="M-10 '+(l-14)+'h20v10h-20Z" fill="'+ink+'"/><path d="M-10 '+(l-11)+'h20v5h-20Z" fill="'+gold+'"/>'+
        '<path d="M7 0V'+(l-4)+'" stroke="'+ink+'" stroke-width="1.6"/>'
      wings.push({wing,x,z,side})
    }
    const wire=(a,b,w)=>lines.push([part('line',a.map((v,i)=>(v+b[i])/2),{stroke:ink,'stroke-width':w}),a,b])
    for(const j of [10,36]){
      for(const k of [-6,6])wire([6+k,j*side,-4],[11+k,j*side,16],1.7)
      wire([0,j*side,-4],[17,j*side,16],.8)
    }
    wire([10,side*10,-4],[17,side*36,16],.8)
    for(const x of [0,25])wire([x,4*side,-5],[17,10*side,-17],2)
    const tire=part('g',[17,10*side,-17],{})
    tire.innerHTML='<circle r="6" fill="'+ink+'" stroke="white" stroke-width=".7"/><circle r="3" fill="'+grey+'"/><circle r="1.4" fill="'+gold+'"/>'
    tires.push([tire,side])
  }
  const tail=plate('M-47 0Q-50 -22 -35 -18L-30 -9V9L-35 18Q-50 22 -47 0Z',[-40,0,0],gold)
  const fin=plate('M-45 0Q-49 26 -35 14L-26 0Z',[-38,0,7],gold)
  const body=part('g',[0,0,0],{})
  body.innerHTML='<path d="M-44 -3Q-12 -9 26 -9L32 -6V6L26 9Q-5 10 -44 2Z" fill="'+paper+'" stroke="'+ink+'" stroke-width="1.7"/>'+
    '<path d="M-44 0L28 1V8Q0 9 -44 2Z" fill="'+ink+'"/>'+
    '<path d="M-28 -5L-23 -6V4L-28 3ZM15 -9H25V9H15Z" fill="'+gold+'"/>'+
    '<path d="M-16 -7Q-14 -15 -5 -12L0 -8V-4H-16Z" fill="'+ink+'"/><path d="M-6 -12L-3 -8H-8Z" fill="#adcddd"/>'
  const nose=part('g',[29,0,0],{})
  nose.innerHTML='<rect x="-4" y="-10" width="9" height="20" rx="2" fill="'+ink+'"/><path stroke="'+grey+'" stroke-width="1.3" d="M-2 -8V8M1 -8V8"/>'
  const engine=part('g',[34,0,0],{})
  engine.innerHTML='<circle r="9" fill="'+ink+'" stroke="'+gold+'" stroke-width="2"/><circle r="5" fill="'+grey+'"/>'
  const prop=part('g',[38,0,0],{})
  prop.innerHTML='<ellipse rx="2.4" ry="23" stroke="#15212b" vector-effect="non-scaling-stroke" stroke-width=".9" fill="'+ink+'"/><path d="M0 -22v5M0 17v5" stroke="'+gold+'" stroke-width="3"/><circle r="3.5" fill="'+gold+'" stroke="'+ink+'"/>'
  let order=''
  return (s,c,t)=>{
    const bank=.32+.13*s+.05*c,cb=cos(bank),sb=sin(bank)
    const fore=[s,-.21*c],span=[c*cb,.21*s*cb-.978*sb],up=[-c*sb,-.978*cb-.21*s*sb]
    const p=(x,y,z)=>[x*s+y*span[0]+z*up[0],x*fore[1]+y*span[1]+z*up[1]]
    const set=(el,a,b,pos)=>el.setAttribute('transform',axis(...a,...b,...pos))
    for(const {wing,x,z,side} of wings)set(wing,fore,span.map(v=>v*side),p(x,0,z))
    for(const [el,a,b] of lines){
      const [x,y]=p(...a),[u,v]=p(...b)
      el.setAttribute('x1',f(x));el.setAttribute('y1',f(y));el.setAttribute('x2',f(u));el.setAttribute('y2',f(v))
    }
    const down=up.map(v=>-v)
    for(const [wheel,side] of tires)set(wheel,[.4+.6*Math.abs(s),fore[1]],down,p(17,10*side,-17))
    set(tail,fore,span,[0,0]);set(fin,fore,up,[0,0])
    set(body,fore,down,[0,0]);set(nose,fore,down,p(29,0,0))
    set(engine,span,down,p(34,0,0))
    const spin=(t+.4*41)*2*PI*3.7+.28
    set(prop,down.map((v,i)=>span[i]*cos(spin)+v*sin(spin)),down.map((v,i)=>v*cos(spin)-span[i]*sin(spin)),p(38,0,0))
    const depth=([x,y,z])=>.978*(-x*c+s*(y*cb-z*sb))+.21*(z*cb+y*sb)
    const sorted=pieces.map(({pos},i)=>i).sort((a,b)=>depth(pieces[a].pos)-depth(pieces[b].pos))
    const key=sorted.join(',')
    if(order!==key){order=key;group.replaceChildren(...sorted.map(i=>pieces[i].el))}
  }
}
const sweep='<g fill="none" stroke="currentColor">'+
  '<ellipse rx="208" ry="39" pathLength="1000" stroke-dasharray="2 3" stroke-width=".66" opacity=".69"/>'+
  '<ellipse rx="208" ry="39" pathLength="1000" stroke-width="1.1" stroke-dasharray="0 94 187 59 52 19 63 506" opacity=".64"/>'+
  '<ellipse rx="208" ry="39" pathLength="1000" stroke="#fff" stroke-width="2.5" stroke-dasharray="0 144 45 226 62 548"/>'+
  '<ellipse rx="208" ry="39" pathLength="1000" stroke="#f6c700" stroke-width="1.52" stroke-dasharray="0 144 45 226 62 548"/>'+
  '<path d="M-187.4 11v12m-6-6h12M131.4 -36v12m-6-6h12" opacity=".69" stroke-width=".66"/>'+
'</g>'
export function surveyProbe(root){
  const host=root.querySelector('.heliograph'),sea=root.querySelector('.sea-orbit')
  const sheet=document.createElementNS(NS,'svg')
  sheet.setAttribute('viewBox','-280 -280 560 560')
  sheet.setAttribute('class','survey-pass')
  sheet.style.cssText='opacity:1;mask-image:none;overflow:visible;pointer-events:none'
  sheet.innerHTML='<g class="relay-track">'+sweep+'</g>'
  host.append(sheet)
  const track=sheet.firstElementChild
  const ship=document.createElementNS(NS,'g')
  ship.setAttribute('class','relay biplane')
  const fly=biplane(ship)

  const controls=[...document.querySelectorAll('.nav .utilities,.nav .mark,.nav-trigger,.rail-items,.home-info h1,.home-info .launch,.home-info .byline')]
  let live=false,moving=false,coast=false,portrait=false,t=-.4,projection=null,blocked=[]
  let plate=track,last='',elapsed=0
  function fit(){
    if(!live)return
    // 只在画幅改变时读投影。光标视差和翼尖各留一个安全边距。
    projection=plate.getScreenCTM()
    blocked=document.body.classList.contains('clean')?[]:controls.map(el=>el.getBoundingClientRect()).filter(b=>b.width&&b.height)
  }
  function draw(){
    const rx=coast?477:208,ry=coast?94:39,angle=passAngle(t)
    const c=cos(angle),s=sin(angle),x=rx*c,y=ry*s
    const size=(coast?.806:.545)*(.96+.192*s)*(portrait?1.156:1)
    ship.setAttribute('transform','translate('+f(x)+' '+f(y)+') scale('+f(size*1.07)+')')
    if(projection&&blocked.length){
      const {a,b,c,d,e,f:py}=projection,X=x*a+y*c+e,Y=x*b+y*d+py
      const margin=60*size*Math.hypot(a,b)
      let dist=Infinity
      for(const box of blocked){
        dist=Math.min(dist,Math.hypot(X-limit(X,box.left,box.right),Y-limit(Y,box.top,box.bottom)))
      }
      ship.setAttribute('opacity',f(smooth((dist-margin-2)/13)))
    }else ship.removeAttribute('opacity')
    fly(s,c,t*41)
  }

  const cycle=runner(dt=>{
    if(!live||!moving)return false
    t+=dt/41;elapsed+=dt
    if(elapsed>=1/30){
      elapsed%=1/30
      draw()
    }
    return true
  })
  function realign(){
    if(!live)return
    fit();draw()
  }
  // 站号移入、字体到位和转场结束后，重取一次绝对位置。
  root.addEventListener('transitionend',event=>{
    if(event.target===host)realign()
  })
  document.fonts?.ready.then(realign)
  // 图形本身会运动，不监听它的包围盒。字号、图幅变化后再读一次布局。
  let fitting=0
  const observer=new ResizeObserver(()=>{
    if(live&&!fitting)fitting=requestAnimationFrame(()=>{fitting=0;realign()})
  })
  for(const node of [host,...controls])observer.observe(node)
  return (id,w,h,vertical,on,reduced,clean)=>{
    const key=[id,w,h,vertical,on,reduced,clean].join('/')
    if(last===key)return
    last=key
    live=!!(on&&w&&h)
    moving=live&&!reduced
    coast=id===1
    portrait=vertical
    plate=coast?sea:track
    if(ship.parentElement!==plate)plate.appendChild(ship)
    sheet.style.display=coast||!live?'none':''
    ship.setAttribute('visibility',live?'visible':'hidden')
    if(!live){cycle.stop();return}
    // 竖屏把过境线抬到云上。小横屏压低轨迹，给右上角工具让位。
    const turn=portrait?-14:id===2?-21:-14
    const dx=portrait?5:id===2?-18:-28
    const dy=portrait?limit(19-h*.255,-181,-82):(id===2?-108:-124)+limit((420-h)*.28,0,50)
    track.setAttribute('transform','translate('+dx+' '+f(dy)+') rotate('+turn+')')
    realign()
    if(moving)cycle()
    else cycle.stop()
  }
}
