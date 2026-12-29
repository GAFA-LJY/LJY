import {displayImage,fullImage,loadPicture,warmImages} from './portfolio-images.js'
import {scenes} from './works.js'
import {$,$$,p,animate,route,clean,beep,cycle,number,clamp,say,fileUrl} from './runtime.js'
import {initAtlas,siteImage} from './architecture/atlas.js'
import {here,arrive,onStation} from './journey.js'
import {stations} from './region.js'
import {initLocations} from './locations.js'
import {initFilmTools} from './film-tools.js'
import {setupCapture} from './exposure.js'
import {opticalTrack} from './lens.js'
const stationsHome=stations.map(station=>[station.name])
const frames=scenes.map(([id,label])=>[label,id])
const still=(n,thumb=false)=>fileUrl('./media/portfolio/'+frames[n][1]+(thumb?'-thumb':'')+'.webp')

export function initScenes(){
  const view=$('#viewfinder'), film=$('.film'),strip=$('.filmstrip')
  const {show:setScene,openMap,closeMap}=initAtlas(stationsHome,wallpaper)
  const range=$('#zoom'), value=$('#zoom-value')
  let photo=0, zoom=1, x=0,y=0, ix=0,iy=0,drag=null
  let galleryInit=false,fit=false
  const contacts=new Map()
  let pinch=null
  // 平移与缩放共享同一基准坐标，避免倍率切换时焦点跳回画面中央。
  const focusOf=e=>{
    const bounds=view.getBoundingClientRect()
    return [e.clientX-bounds.left-bounds.width/2,e.clientY-bounds.top-bounds.height/2]
  }
  const plate=document.createElement('div')
  plate.className='plate in-place'
  plate.innerHTML='<img class="scene-art" draggable="false"><div class="etch"><img alt="" class="scene-mono"></div>'
  film.append(plate)
  const art=$('.scene-art',plate),mono=$('.scene-mono',plate)
  let warmTimer, source
  const setImage={sensitise(){if(source)mono.src=source}}
  function showArt(id, full=false){
    const url = full ? fullImage(id) : displayImage(id)
    const index = photo
    loadPicture(art,url,{fallback:full ? displayImage(id) : fullImage(id),keep:full,ready:()=>{
      source = art.currentSrc || art.src
      if($('#gallery').dataset.stock!=='raw')setImage.sensitise()
      $('.shutter').disabled=false
      position()
      clearTimeout(warmTimer)
      warmTimer=setTimeout(()=>{
        if(route()!=='gallery'||photo!==index||full)return
        warmImages([-1,1].map(step=>frames[cycle(photo+step,frames.length)][1]))
      },240)
    }})
  }
  const tools=initFilmTools(view,film,setImage)
  const lens=opticalTrack(film,tools)
  setupCapture(view,film,frames,()=>photo)

  function wallpaper(delta){
    arrive(here()+delta,delta)
    say(stationsHome[here()][0])
  }
  function position(soft=false){
    const w=view.offsetWidth,h=view.offsetHeight
    if(!w||!h)return
    const ratio=art.naturalWidth/art.naturalHeight||16/9
    const rw=fit?Math.min(w,h*ratio):Math.max(w,h*ratio),rh=rw/ratio
    ix=iy=0
    const limitX=Math.max(0,(rw*zoom-w)/2),limitY=Math.max(0,(rh*zoom-h)/2)
    x=clamp(x+ix,-limitX,limitX)-ix
    y=clamp(y+iy,-limitY,limitY)-iy
    film.style.width=rw+'px';film.style.height=rh+'px'
    lens.move({w,h,rw,rh},[x+ix,y+iy,zoom],soft===true)
    view.classList.toggle('can-drag',rw-w>4||rh-h>4||zoom>1)
  }
  function changeZoom(newValue,reset=false,focus=[0,0],soft=true){
    const next=clamp(Math.round(Number(newValue)*10)/10,1,3)
    const ratio=next/zoom
    x=focus[0]-(focus[0]-x-ix)*ratio-ix
    y=focus[1]-(focus[1]-y-iy)*ratio-iy
    if (zoom<=1 && next>1 && galleryInit)showArt(frames[photo][1],true)
    zoom=next
    range.value=zoom;value.textContent=zoom.toFixed(1)+'×'
    range.style.setProperty('--amount',((zoom-1)/2)*100+'%')
    if(reset)x=y=0
    position(soft)
    for(const btn of $$('.zoom-control button')) btn.disabled=Number(btn.dataset.zoom)>0?zoom>=3:zoom<=1
  }
  function show(n,direction=1){
    contacts.clear();drag=pinch=null;view.classList.remove("dragging")
    photo=cycle(n,frames.length)
    tools.reset()
    $('.shutter').disabled=true
    plate.dataset.site=photo
    art.alt=frames[photo][0]
    source=null
    mono.removeAttribute('src')
    showArt(frames[photo][1])
    if(art.dataset.imageState==='ready'){
      source=art.currentSrc || art.src
      $('.shutter').disabled=false
    }
    tools.caption()
    $('#photo-num').textContent=number(photo+1)+' / '+number(frames.length)
    $('#photo-name').textContent=frames[photo][0]
    animate($('.shot-index'),[{opacity:0,translate:'-14px 0'},{opacity:1,translate:'0 0'}])
    $$('.filmstrip button').forEach((b,i)=>b.setAttribute('aria-pressed',i===photo))
    const selected=strip.children[photo]
    strip.scrollLeft=selected.offsetLeft+(selected.offsetWidth-strip.clientWidth)/2
    lens.rest()
    changeZoom(1,true,[0,0],false)
    say(frames[photo][0])
  }
  frames.forEach(([title],i)=>{
    const btn=document.createElement('button')
    btn.setAttribute('aria-label',title)
    btn.innerHTML='<img src="'+still(i,true)+'" alt="" width="368" height="207" loading="lazy"><small>'+number(i+1)+'</small>'
    strip.append(btn);btn.onclick=()=>show(i,i>photo?1:-1)
  })
  $('[data-action=fit]').onclick=e=>{
    fit=!fit
    e.currentTarget.setAttribute('aria-pressed',fit)
    view.classList.toggle('full-scene',fit)
    changeZoom(1,true,[0,0],false)
  }
  $('.view-tools [data-action=grid]').onclick=e=>{
    const lines=$('.grid-lines')
    lines.hidden=!lines.hidden
    e.currentTarget.setAttribute('aria-pressed',!lines.hidden)
  }
  $('[data-action=resetZoom]').onclick=()=>changeZoom(1,true)
  $$('[data-zoom]').forEach(b=>b.onclick=()=>changeZoom(zoom+Number(b.dataset.zoom)*.2))
  range.oninput=()=>changeZoom(range.value,false,[0,0],false)
  const gap=()=>{
    const [a,b]=[...contacts.values()]
    return Math.max(1,Math.hypot(a[0]-b[0],a[1]-b[1]))
  }
  const midpoint=()=>{
    const [a,b]=[...contacts.values()]
    return [(a[0]+b[0])/2,(a[1]+b[1])/2]
  }
  view.onpointerdown=e=>{
    if(e.button||contacts.size>=2)return
    lens.rest()
    view.setPointerCapture(e.pointerId)
    const focus=focusOf(e)
    contacts.set(e.pointerId,focus)
    if(contacts.size===2){
      pinch={gap:gap(),zoom,focus:midpoint()};drag=null
    }else drag={x,y,focus,swipe:!view.classList.contains('can-drag'),moved:false,vx:0,vy:0,last:focus,t:e.timeStamp}
    view.classList.add('dragging')
  }
  view.onpointermove=e=>{
    if(!contacts.has(e.pointerId))return
    const current=focusOf(e)
    contacts.set(e.pointerId,current)
    if(pinch){
      const mid=midpoint()
      x+=mid[0]-pinch.focus[0];y+=mid[1]-pinch.focus[1]
      changeZoom(pinch.zoom*gap()/pinch.gap,false,mid,false)
      pinch.focus=mid
    }else if(drag){
      const dx=current[0]-drag.focus[0],dy=current[1]-drag.focus[1]
      if(Math.hypot(dx,dy)>6)drag.moved=true
      const elapsed=Math.max(e.timeStamp-drag.t,6)
      drag.vx=drag.vx*.44+.56*(current[0]-drag.last[0])/elapsed
      drag.vy=drag.vy*.44+.56*(current[1]-drag.last[1])/elapsed
      drag.t=e.timeStamp;drag.last=current
      if(e.pointerType==='touch'&&drag.moved)lens.pressure(-dx,-dy)
      x=drag.x+dx;y=drag.y+dy;position()
    }
  }
  function release(e){
    if(!contacts.delete(e.pointerId))return
    lens.pressure(0,0)
    if(e.type==='pointerup'&&drag){
      const dx=focusOf(e)[0]-drag.focus[0]
      if(drag.swipe&&Math.abs(dx)>60){const step=dx>0?-1:1;show(photo+step,step);beep()}
      else if(!drag.moved){
        if(clean())window.dispatchEvent(new Event('showcontrols'))
        else tools.lock(...drag.focus)
      }else if(!p.reduce&&!drag.swipe&&e.timeStamp-drag.t<63){
        x+=clamp(drag.vx*89,-132,132)
        y+=clamp(drag.vy*89,-109,109)
        position(true)
      }
    }
    pinch=null
    if(contacts.size===1){
      const focus=[...contacts.values()][0]
      drag={x,y,focus,swipe:false,moved:true,vx:0,vy:0,last:focus,t:e.timeStamp}
    }
    else{drag=null;view.classList.remove('dragging')}
  }
  view.onpointerup=release
  view.onlostpointercapture=release
  view.onpointercancel=release
  view.ondblclick=e=>{if(!clean())changeZoom(zoom>1?1:2,zoom>1,focusOf(e))}
  window.addEventListener('keydown',e=>{
    if(route()!=='gallery'||e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||document.querySelector('dialog[open]'))return
    if(['+','=','-','0'].includes(e.key)){
      e.preventDefault()
      if(e.key==='0')changeZoom(1,true)
      else changeZoom(zoom+(e.key==='-'?-.2:.2))
    }
  })
  view.addEventListener('wheel',e=>{
    if(e.ctrlKey||e.metaKey||popup())return
    e.preventDefault()
    changeZoom(zoom-Math.sign(e.deltaY)*.2,false,focusOf(e))
  },{passive:false})
  strip.addEventListener('wheel',e=>{
    if(Math.abs(e.deltaX)>=Math.abs(e.deltaY))return
    e.preventDefault()
    strip.scrollLeft+=e.deltaY
  },{passive:false})
  new ResizeObserver(position).observe(view)
  const updateLocations=initLocations(stationsHome,n=>siteImage(n),wallpaper)
  onStation((index,delta)=>{
    const direction=route()==='home'?delta:0
    setScene(index,direction)
    updateLocations(index,Math.sign(direction))
    if(index!==0)galleryInit=false
  })
  function refresh(){
    lens.rest()
    if(route()==='gallery'){
      if(!galleryInit){show(0);galleryInit=true}
      position()
    }
  }
  addEventListener('fieldstate',refresh)
  addEventListener('fieldsettings',refresh)
  document.addEventListener('visibilitychange',refresh)
  return {home:wallpaper,openMap,closeMap,gallery:delta=>show(photo+delta,delta),site:here}
}
