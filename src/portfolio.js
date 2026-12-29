import {displayImage,fullImage,loadPicture,warmImages} from './portfolio-images.js'
import {initPaper} from './paper.js'
import {$, $$, animate, cycle, fileUrl, number, popup, route} from './runtime.js'
import {works,casts} from './works.js'
import {here,arrive} from './journey.js'
import {initProcess} from './process.js'

const stops = [
  {year:'1916',title:'海门远渡',verse:'万里赴戎机，关山度若飞'},
  {year:'1917',title:'工厂回声',verse:'之子于垣，百堵皆作'},
  {year:'1918',title:'客地归心',verse:'骨肉时牵万里梦，韦韝怎奈五更愁'}
]

const asset = id => fileUrl('./media/portfolio/'+id+'.webp')

function initVoyage(dialog) {
  const map = $('.voyage-map',dialog)
  const chart = $('.voyage-chart',dialog)
  const points = $$('button',chart)
  const stations = $$('.voyage-stations button',dialog)
  const entry = $('.voyage-entry',dialog)
  let current = 0

  function centerPoint() {
    const point = points[current]
    map.scrollLeft = chart.offsetLeft + point.offsetLeft - map.clientWidth/2
  }

  function select(index) {
    current = cycle(index,stops.length)
    const stop = stops[current]
    points.forEach((point,i)=>point.setAttribute('aria-pressed',i===current))
    stations.forEach((button,i)=>button.setAttribute('aria-pressed',i===current))
    $('small',entry).textContent = stop.year
    $('h3',entry).textContent = stop.title
    $('p',entry).textContent = stop.verse
    $('[data-stop="-1"]',dialog).disabled = current===0
    $('[data-stop="1"] span',dialog).textContent = current===stops.length-1?'回到起点':'下一站'
    centerPoint()
    animate(entry,[{opacity:0,translate:'14px 0'},{opacity:1,translate:'0 0'}],300)
  }
  points.forEach((point,i)=>{
    point.setAttribute('aria-label',stops[i].year+' '+stops[i].title)
    point.onclick=()=>select(i)
  })
  stations.forEach((button,i)=>button.onclick=()=>select(i))
  for(const button of $$('[data-stop]',dialog)){
    button.onclick = ()=>select(current+Number(button.dataset.stop))
  }
  new ResizeObserver(centerPoint).observe(map)
  dialog.addEventListener('keydown',event=>{
    if(event.key==='ArrowRight')select(current+1)
    if(event.key==='ArrowLeft'&&current>0)select(current-1)
  })
  return ()=>{
    loadPicture($('img',chart),displayImage('voyage'),{fallback:fullImage('voyage')})
    select(0)
  }
}

export function initPortfolio(){
  const section = $('#projects')
  const list = $('.work-list')
  const stage=$('.work-stage'),lab=$('.paper-lab'),paper=initPaper(lab)
  const preview=$('.work-preview',stage),other=$('.board-other',stage)
  const wide=matchMedia('(min-width: 600px)')
  const paired=()=>wide.matches&&work?.slug==='tianxia'&&images===work.images
  const strip = $('.work-frames')
  const text = $('.work-text')
  const workshop=$('.workshop',text)
  const copy=$('.workshop-id button',workshop)
  let resetCopy
  copy.onclick=async()=>{
    const id=$('.workshop-id b',workshop)
    const status=$('span',copy)
    try{
      await navigator.clipboard.writeText(id.textContent)
      status.textContent='已复制'
    }catch{
      const selection=window.getSelection()
      selection.selectAllChildren(id)
      status.textContent='请手动复制'
    }
    clearTimeout(resetCopy)
    resetCopy=setTimeout(()=>{status.textContent='复制'},2500)
  }
  const viewer = $('#work-viewer')
  const lightbox = $('.work-lightbox')
  const zoom = $('.work-zoom')
  const voyage = $('#voyage')
  const openVoyage = initVoyage(voyage)
  const active = ()=>section.classList.contains('portfolio-mode')
  const categories=$('.work-categories')
  const lakeNav=$('.lake-categories')
  const cardNav=document.createElement('nav')
  cardNav.className='work-categories card-categories'
  cardNav.setAttribute('aria-label','天下为公作品分类')
  cardNav.hidden=true
  categories.after(cardNav)
  const cardLinks=[{slug:'',title:'设计展板'},...works[1].groups].map(group=>{
    const link=document.createElement('a')
    link.href='#projects/tianxia'+(group.slug?'/'+group.slug:'')
    link.textContent=group.title
    cardNav.append(link)
    return link
  })
  const video=$('.work-video video')
  const length=$('.work-video small')
  const clipIndex=$('.clip-index')
  const clips=works[0].videos.map(({slug,title},i)=>{
    const link=document.createElement('a')
    link.href='#projects/wanli/'+slug
    link.innerHTML='<b>'+number(i+1)+'</b><span>'+title+'</span>'
    clipIndex.append(link)
    return link
  })
  video.onloadedmetadata=()=>{
    const seconds=Math.round(video.duration)
    length.textContent=number(Math.floor(seconds/60))+':'+number(seconds%60)
  }
  const pause=()=>video.pause()
  let work,frame,images,warmTimer
  const slug=()=>works[here()].slug
  const noteLinks=[]
  const buttons = works.map((item,index)=>{
    const link = document.createElement('a')
    link.href = '#projects/'+item.slug
    link.innerHTML = '<b></b><img alt=""><span></span>'
    $('b',link).textContent = number(index+1)
    $('span',link).textContent = item.title
    $('img',link).loading = 'lazy'
    $('img',link).src = asset(item.images[item.cover||0][0]+'-thumb')
    list.append(link)
    const note=link.cloneNode(true)
    note.href='#ideas/'+item.slug
    $('.notes-list').append(note)
    noteLinks.push(note)
    return link
  })

  function setZoom(on){
    lightbox.classList.toggle('enlarged',on)
    zoom.setAttribute('aria-pressed',on)
    $('span',zoom).textContent = on?'适应窗口':'放大'
    lightbox.scrollTop = 0
    lightbox.scrollLeft = (lightbox.scrollWidth-lightbox.clientWidth)/2
  }
  zoom.onclick = ()=>setZoom(!lightbox.classList.contains('enlarged'))
  $('img',lightbox).onclick = zoom.onclick

  function showViewer(){
    const variant=route()==='projects'?paper.original():null
    const [id,caption]=variant||images[frame]
    viewer.classList.toggle('single',images.length===1)
    $('.work-caption span',viewer).textContent=caption
    $('#viewer-title').textContent = work.title
    const image = $('img',lightbox)
    lightbox.classList.toggle('card-asset',id.startsWith('tx-'))
    image.alt = caption
    loadPicture(image,fullImage(id))
    setZoom(false)
  }

  function showFrame(index){
    frame = cycle(index,images.length)
    const [,caption] = images[frame]
    const pair=paired()
    const first=pair?frame-frame%2:frame
    stage.classList.toggle('paired',pair)
    other.hidden=!pair
    if(work.slug==='tianxia'||!lab.hidden){
      paper.show(work.slug==='tianxia'?section.dataset.category:null,...images[frame])
    }
    stage.hidden=!lab.hidden||!video.parentElement.hidden
    const panels=stage.hidden?[]:pair?[preview,other]:[preview]
    clearTimeout(warmTimer)
    const nextImages = images
    const nextFrame = frame
    const warm = () => {
      clearTimeout(warmTimer)
      warmTimer = setTimeout(() => {
        if (route()!=='projects' || images!==nextImages || frame!==nextFrame || viewer.open) return
        const adjacent = pair ? [first-2,first+2] : [frame-1,frame+1]
        warmImages(adjacent.map(i=>images[cycle(i,images.length)][0]))
      },240)
    }
    panels.forEach((button,i)=>{
      const [key,label]=images[first+i]
      const image=$('img',button)
      image.alt=label
      loadPicture(image,displayImage(key),{fallback:fullImage(key),ready:warm})
      button.setAttribute('aria-label','放大查看'+label)
      button.onclick=()=>{
        if(frame!==first+i)showFrame(first+i)
      }
    })
    for(const bar of $$('.work-caption')){
      const spread=pair&&section.contains(bar)
      const position=spread?number(first+1)+'–'+number(first+2):number(frame+1)
      $('b',bar).textContent = position+' / '+number(images.length)
      $('span',bar).textContent = spread?images[first][1]+' · '+images[first+1][1]:caption
    }
    const frames = $$('button',strip)
    frames.forEach((button,i)=>button.setAttribute('aria-pressed',i===frame))
    const selected = frames[frame]
    if(selected)strip.scrollLeft = selected.offsetLeft + (selected.offsetWidth-strip.clientWidth)/2
    if(viewer.open)showViewer()
  }
  wide.addEventListener('change',()=>{
    if(route()==='projects'&&work?.slug==='tianxia'&&images===work.images)showFrame(frame)
  })
  function change(delta){
    if(route()==='projects'&&!video.parentElement.hidden)return
    if(route()==='ideas'&&!viewer.open||images.length===1)return
    showFrame(frame+delta*(paired()&&!viewer.open?2:1))
  }
  const renderNotes=initProcess(noteLinks,(items,index)=>{
    images=items
    showFrame(index)
  })
  function indexFromHash(){
    const index=works.findIndex(item=>item.slug===location.hash.split('/')[1])
    return index===-1?here():index
  }
  function notes(){
    arrive(indexFromHash())
    work=works[here()]
    renderNotes(here())
  }
  function changeNotes(delta){
    location.hash='ideas/'+works[cycle(here()+delta,works.length)].slug
  }
  for(const button of $$('[data-frame]'))button.onclick=()=>change(Number(button.dataset.frame))
  viewer.addEventListener('keydown',event=>{
    if(lightbox.classList.contains('enlarged'))return
    if(event.key==='ArrowRight')change(1)
    if(event.key==='ArrowLeft')change(-1)
  })
  for(const surface of [stage,lightbox]){
    let start
    surface.addEventListener('touchstart',event=>{
      start = event.touches.length===1?event.touches[0]:null
    },{passive:true})
    surface.addEventListener('touchend',event=>{
      if(!start||surface.classList.contains('enlarged'))return
      const end = event.changedTouches[0]
      const dx = end.clientX-start.clientX
      if(Math.abs(dx)>Math.max(40,Math.abs(end.clientY-start.clientY)*1.5))change(dx<0?1:-1)
      start = null
    },{passive:true})
  }

  function display(index){
    pause()
    arrive(index)
    work = works[index]
    const part=location.hash.split('/').slice(2).join('/')
    const group=work.groups?.find(item=>item.slug===part)
    const clip=work.videos?.find(item=>item.slug===part)
    const category=index===0&&part==='cast'?part:clip?.slug.split('/')[0]||group?.slug
    section.dataset.category=category||'frames'
    categories.hidden=index!==0
    lakeNav.hidden=index!==2
    cardNav.hidden=!work.groups
    const links=work.groups?cardLinks:$$('a',index===2?lakeNav:categories)
    for(const link of links){
      if(link.hash==='#projects/'+work.slug+(category?'/'+category:''))link.setAttribute('aria-current','page')
      else link.removeAttribute('aria-current')
    }
    clipIndex.hidden=!(clip&&index===0)
    clips.forEach((link,i)=>{
      if(work.videos?.[i]===clip&&index===0&&clip)link.setAttribute('aria-current','page')
      else link.removeAttribute('aria-current')
    })
    video.parentElement.hidden=!clip
    if(clip&&video.dataset.clip!==clip.id){
      video.dataset.clip=clip.id
      length.textContent=''
      $('#clip-title').textContent=clip.title
      video.poster=asset(clip.id)
      video.src=fileUrl('./media/portfolio/'+clip.id+'.mp4')
    }
    for(const node of $$('.work-caption,.work-frames',section))node.hidden=!!clip
    images=category==='cast'?casts:group?.images||work.images
    $('.read-notes span',text).textContent=['查看创作手记','查看设计过程','查看剪辑过程'][index]
    section.dataset.work = work.slug
    document.title = work.title+' · 项目档案'
    buttons.forEach((link,i)=>{
      if(i===index)link.setAttribute('aria-current','page')
      else link.removeAttribute('aria-current')
    })
    $('.work-type span',text).textContent = work.type
    $('h3',text).textContent = work.title
    $('h4',text).textContent = work.heading
    $('p',text).textContent = work.summary
    $('p:last-of-type',text).textContent = work.process
    workshop.hidden = index!==0
    $('.voyage-open',text).hidden = index!==0
    $('.read-notes',text).classList.toggle('action',index!==0)
    strip.replaceChildren()
    images.forEach(([id,caption],i)=>{
      const button = document.createElement('button')
      const image = document.createElement('img')
      image.loading = 'lazy'
      image.decoding = 'async'
      image.src = asset(id+'-thumb')
      image.alt = caption
      button.append(image)
      button.onclick = ()=>showFrame(i)
      strip.append(button)
    })
    showFrame(history.state?.workFrame??work.cover??0)
    $('.work-scroll').scrollTop = 0
    // 跨栏目跳转时旧页面已隐藏，在新页面完成布局后再定位缩略图。
    requestAnimationFrame(()=>{
      const selected=strip.children[frame]
      if(!selected||!strip.clientWidth)return
      strip.scrollLeft=selected.offsetLeft+(selected.offsetWidth-strip.clientWidth)/2
    })
    animate($('.work-spread'),[{opacity:0,translate:'0 12px'},{opacity:1,translate:'0 0'}],360)
  }

  function prepare(model){
    section.classList.toggle('portfolio-mode',!model)
    if(model)return
    display(indexFromHash())
  }
  addEventListener('fieldstate',()=>{
    if(popup()===viewer)showViewer()
    if(route()!=='projects'||!active())return
    if(popup())pause()
    if(popup()===voyage)openVoyage()
  })
  return {active,prepare,currentFrame:()=>frame,change,notes,changeNotes,slug,pause,has:slug=>works.some(item=>item.slug===slug)}
}
