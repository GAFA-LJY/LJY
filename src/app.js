import site from '../site.config.json' with {type:'json'}
import {fillIcons,icon} from './icons.js'
import {$,$$,p,animate,say,route,popup,clean,cycle,beep,enableAudio,syncSettings,trackTilt,soundAvailable} from './runtime.js'
import {initJournal} from './journal/view.js'
import {initProfile} from './profile.js'
import {initTerminal} from './terminal.js'
import {initScenes} from './scenes.js'
import {initExhibit} from './exhibit.js'
import {initPortfolio} from './portfolio.js'
import {initTactile} from './tactile.js'
import {initChapters} from './chapters.js'
import {initManual} from './manual.js'
import {initTrays} from './trays.js'
import {initCompass} from './compass.js'
import {here,arrive,wayfinding} from './journey.js'
import {destination,destinations,leaveOverlay} from './bookmark.js'

// 普通翻页只经过作品。随记需要显式打开，避免浏览影像时误翻出私人文字。
const exhibits=['home','projects','ideas']
const pages=[...exhibits,'gallery','log']
const names=['首页','项目档案','灵感手记','万里赴戎机 · 场景设计','关于本站']
fillIcons()
wayfinding()
syncSettings()
const chapters=initChapters()
initTactile()
initCompass(()=>openPanel('terminal'))
initTrays()
trackTilt()
const openTerminal=initTerminal(),openSettings=initManual()
const scenes=initScenes(), exhibit=initExhibit()
const portfolio=initPortfolio()
initJournal(openPanel,closePanel)
initProfile(scenes.site)
const activity=()=>window.dispatchEvent(new Event('fieldstate'))
const time=$('#time')
function clock(){
  const now=new Date()
  time.dateTime=now.toISOString();time.textContent=now.toTimeString().slice(0,5)
}
clock();setInterval(clock,10000)
const returnFocus=new WeakMap()
let cleanTimer=0,cleanFocus=null,transitionId=0
function updateSound(){
  $('#audio').checked=p.sound
}
function toggleSound(next){
  if(!soundAvailable)return
  p.sound=next
  if(p.sound)enableAudio()
  syncSettings(true);updateSound()
  if(p.sound)setTimeout(()=>beep('menu'),40)
}
updateSound()
$('#audio').onchange=e=>toggleSound(e.target.checked)
$('#reduce').onchange=e=>{p.reduce=e.target.checked;syncSettings(true)}
$('#parallax').onchange=e=>{p.parallax=e.target.checked;syncSettings(true)}
matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',e=>{p.reduce=e.matches;syncSettings()})

function openPanel(name,guide=false){
  const next=$('dialog#'+name)
  if(!next || next.open)return
  returnFocus.set(next,document.activeElement)
  next.showModal()
  if(name==='voyage')history.replaceState(history.state,'','#projects/wanli/voyage')
  if(name==='terminal')openTerminal()
  else if(name==='settings')openSettings(guide)
  else if(!['projections','profile','capture','negatives'].includes(name))animate(next,[{opacity:0,translate:'12px 0'},{opacity:1,translate:'0 0'}],280)
  beep(name==='capture'?'shutter':name==='negatives'?'plates':'menu');activity()
}
function closePanel(all=false,quiet=false){
  const dialogs=$$('dialog[open]')
  if(!dialogs.length)return
  const lastFocus=returnFocus.get(dialogs.at(-1))
  for(const panel of all ? dialogs.reverse() : [dialogs.at(-1)]){
    returnFocus.delete(panel)
    panel.close()
    if(panel.id==='voyage'&&location.hash==='#projects/wanli/voyage'){
      history.replaceState(history.state,'','#projects/wanli')
    }
    if(panel.id==='terminal')leaveOverlay('dial')
  }
  if(!quiet)beep('back')
  if(!all&&lastFocus?.isConnected&&(!popup()||popup().contains(lastFocus)))lastFocus.focus({preventScroll:true})
  activity()
}
for(const panel of $$('dialog')){
  panel.addEventListener('cancel',e=>{e.preventDefault();closePanel()})
  let pressed=false
  panel.addEventListener('pointerdown',e=>{pressed=e.target===panel})
  panel.addEventListener('pointercancel',()=>pressed=false)
  panel.addEventListener('close',()=>pressed=false)
  panel.addEventListener('click',e=>{
    // 全幅证件的专色与挂绳也是可见内容，只有退出键才关闭它。
    if(panel.id==='profile'||e.target!==panel||!pressed)return
    pressed=false
    const b=panel.getBoundingClientRect()
    if(['terminal','projections','capture'].includes(panel.id)||e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)closePanel()
  })
}
function exposeRestore(){
  const b=$('.restore');b.classList.remove('quiet')
  clearTimeout(cleanTimer)
  cleanTimer=setTimeout(()=>b.classList.add('quiet'),1700)
}
function setClean(on){
  if(on&&route()==='projects'&&portfolio.active())return
  if(on&&!['home','projects','gallery'].includes(route()))return
  const b=$('.restore')
  document.body.classList.toggle('clean',on)
  b.hidden=!on
  for(const target of $$('.nav>.mark,.rail,.utilities,.home-hud,.gallery-hud,.model-info,.model-bottom,.assembly-index'))target.inert=on
  if(on){cleanFocus=document.activeElement;$(route()==='projects'&&!$('#model-view').classList.contains('fallback')?'#model-view':'#main').focus({preventScroll:true});exposeRestore()}
  else{clearTimeout(cleanTimer);cleanFocus?.focus({preventScroll:true});cleanFocus=null}
  activity()
}
window.addEventListener('showcontrols',()=>setClean(false))
window.addEventListener('pointermove',e=>{if(clean()&&e.pointerType!=='touch'&&!e.buttons)exposeRestore()},{passive:true})
window.addEventListener('pointerdown',e=>{
  enableAudio()
},{passive:true})
const fullscreenButton=$('[data-action=fullscreen]')
if(!document.fullscreenEnabled) fullscreenButton.hidden=true
document.addEventListener('fullscreenchange',()=>{
  $('i',fullscreenButton).innerHTML=icon(document.fullscreenElement?'exitfull':'full')
  const label=document.fullscreenElement?'退出全屏':'进入全屏'
  fullscreenButton.title=label+' (F)'
  $('span',fullscreenButton).textContent=label
})
async function fullscreen(){
  try{
    if(document.fullscreenElement)await document.exitFullscreen()
    else if(document.fullscreenEnabled)await document.documentElement.requestFullscreen()
  }catch{say('浏览器没有允许全屏显示')}
}
function selectPage(id,immediate=false,source,model=false){
  if(!pages.includes(id))id='home'
  const prev=route(),existing=$('#'+prev),target=$('#'+id)
  const from=!immediate&&!p.reduce?chapters.origin(id,source):null
  if(clean())setClean(false)
  closePanel(true,true)
  if(id==='projects')portfolio.prepare(model)
  if(id==='ideas')portfolio.notes()
  if(id==='gallery')arrive(0)
  if(id!=='projects')portfolio.pause()
  if(id!=='projects'||model)document.title=names[pages.indexOf(id)]+' · '+site.name+' 个人终端'
  if(prev===id&&!immediate){
    if(['projects','ideas','gallery'].includes(id))activity()
    return
  }
  const serial=++transitionId,dir=pages.indexOf(id)<pages.indexOf(prev)?-1:1
  chapters.stop()
  document.body.dataset.page=id
  for(const s of $$('.screen')){
    s.inert=s!==target;s.hidden=s!==existing&&s!==target;s.classList.toggle('current',s===target)
  }
  for(const a of $$('[data-link]')){
    if(a.dataset.link===id)a.setAttribute('aria-current','page')
    else a.removeAttribute('aria-current')
  }
  if(existing.contains(document.activeElement))$('#main').focus({preventScroll:true})
  const done=()=>{
    if(transitionId!==serial)return
    for(const el of $$('.screen'))el.hidden=el!==target
  }
  activity()
  if(id==='projects')$('.work-scroll').scrollTop=0
  if(id==='ideas'){
    // 隐藏时无法重置滚动位置，等手记恢复布局再归顶。
    for(const panel of $$('.notes-scroll,.notepaper,.notes-header',target))panel.scrollTop=0
  }
  if(immediate||p.reduce||!target.animate)done()
  else{
    beep('page',id)
    chapters.run(existing,target,dir,from,done)
    say(names[pages.indexOf(id)])
  }
}
function navigate(page,source){
  if(!pages.includes(page))return
  const model=page==='projects'&&source?.hasAttribute('data-item')
  // 按钮与滚轮共用返回路径。手记切换到别的作品后，打开对应作品的档案。
  if(page==='projects'&&!model&&route()==='ideas'&&history.state?.fromArchive===portfolio.slug()){
    history.back()
    return
  }
  const hash=model?'#projects/'+destinations.projects[Number(source.dataset.item)]:
    ['projects','ideas'].includes(page)?'#'+page+'/'+portfolio.slug():'#'+page
  if(page!==route()||page==='projects'&&location.hash!==hash){
    const state={station:here()}
    if(page==='ideas'&&route()==='projects'&&portfolio.active()){
      history.replaceState({...history.state,workFrame:portfolio.currentFrame()},'')
      state.fromArchive=portfolio.slug()
    }
    history.pushState(state,'',hash)
  }
  selectPage(page,false,source,model)
}
function change(delta){
  if(route()==='projects'&&portfolio.active()){portfolio.change(delta);return}
  const fn={...scenes,ideas:portfolio.changeNotes,projects:exhibit.change}[route()]
  if(fn){beep();fn(delta)}
}
function followAddress(initial=false){
  const fragment=location.hash.slice(1),entry=destination(fragment)
  if(fragment==='projects/wanli/scenes'){
    selectPage('gallery',initial)
    return
  }
  if(fragment==='projects/wanli/voyage'){
    selectPage('projects',initial)
    openPanel('voyage')
    return
  }
  if(fragment.startsWith('ideas/')&&portfolio.has(fragment.split('/')[1])){
    selectPage('ideas',initial)
    return
  }
  if(fragment.startsWith('projects/')&&portfolio.has(fragment.split('/')[1])){
    selectPage('projects',initial)
    return
  }
  if(!entry){
    if(fragment==='home'||!fragment)scenes.closeMap()
    selectPage(fragment,initial)
    return
  }
  const {page,index,name}=entry
  const same=page===route()
  if(page==='projects')exhibit.present(index)
  selectPage(page,initial,undefined,page==='projects')

  if(page==='gallery'&&same&&!initial)activity()
  if(page==='home'){
    if(name==='map')scenes.openMap()
    if(name==='dial')openPanel('terminal')
  }
}
window.addEventListener('hashchange',()=>followAddress())
document.addEventListener('click',e=>{
  const target=e.target.closest('a,button')
  if(!target||target.disabled||e.defaultPrevented)return
  if(target.matches('a[href^="#"]')){
    if(e.metaKey||e.ctrlKey||e.shiftKey)return
    const page=target.hash.slice(1)
    if(page.startsWith('projects/')||page.startsWith('ideas/'))return
    if(page==='projects'&&target.hasAttribute('data-item')){
      exhibit.present(+target.dataset.item)
    }
    if(page==='main'){e.preventDefault();$('#main').focus({preventScroll:true});return}
    e.preventDefault()
    if(target.hasAttribute('data-atlas')&&page==='home'){
      const stop=target.dataset.atlas
      if(/^[012]$/.test(stop))arrive(Number(stop))
      navigate('home',target)
      scenes.openMap()
    }else{
      if(page==='home')scenes.closeMap()
      navigate(page,target)
    }
    return
  }
  const {action,open,cycle}=target.dataset
  if(open){openPanel(open);return}
  if('close' in target.dataset){closePanel();return}
  if(cycle){change(+cycle);return}
  if(action==='fullscreen')fullscreen()
  if(action==='clean')setClean(!clean())
  beep()
})
document.addEventListener('pointerover',e=>{
  const el=e.target.closest('button,a')
  if(e.pointerType==='mouse'&&el&&!el.contains(e.relatedTarget))beep('hover')
},{passive:true})
document.addEventListener('keydown',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey||e.defaultPrevented||e.isComposing||e.keyCode===229)return
  if(e.target.closest?.('textarea,input:not([type=checkbox]):not([type=range]),select,[contenteditable]')){
    if(e.key==='Escape'&&!popup()){e.preventDefault();e.target.blur()}
    return
  }
  enableAudio()
  const key=e.key.toLowerCase()
  if(e.repeat&&['x','t','escape','f','m'].includes(key))return
  if(key==='escape'){
    if(popup())return
    if(clean())setClean(false)
    else if(route()==='gallery')navigate('projects')
    else if(route()!=='home')navigate('home')
    return
  }
  if(e.target.matches('input,video'))return
  if(key==='p'&&route()==='home'&&!popup()&&!clean())navigate('projects')
  if(key==='?'&&!popup()&&!clean()&&!e.repeat){e.preventDefault();openPanel('settings',true);return}
  if(key==='t'&&(!popup()||popup().id==='terminal')&&!clean()){
    if(popup())closePanel();else openPanel('terminal')
    return
  }
  if(popup())return
  if(!popup()&&!clean()&&!e.repeat&&key==='j'){navigate('log',e.target);return}
  if(!popup()&&key==='f'&&document.fullscreenEnabled)fullscreen()
  if(!popup()&&key==='x')setClean(!clean())
  if(clean()){
    if(['home','projects','gallery'].includes(route())&&(key==='arrowleft'||key==='arrowright')){e.preventDefault();change(key==='arrowleft'?-1:1)}
    return
  }
  if(key==='m')toggleSound(!p.sound)
  if(route()==='log')return
  if(route()==='ideas'&&['arrowdown','arrowup','pagedown','pageup'].includes(key))return
  if(key==='arrowleft'||key==='arrowright'){e.preventDefault();change(key==='arrowleft'?-1:1)}
  if(!popup()&&['arrowdown','arrowup','pagedown','pageup'].includes(key)){
    if(route()==='gallery')return
    e.preventDefault();navigate(exhibits[exhibits.indexOf(route())+(['arrowdown','pagedown'].includes(key)?1:-1)])
  }
})
const desktop=matchMedia('(min-width:851px) and (min-height:471px)')
let wheelSum=0,lastWheel=0,lastNav=-Infinity,lastDirection=0
window.addEventListener('wheel',e=>{
  const page=route(),direction=Math.sign(e.deltaY)
  if(!exhibits.includes(page)||!direction||e.defaultPrevented||clean()||popup()||e.ctrlKey||e.metaKey||e.buttons||e.target.closest('#model-view,input,.compass,.map-touch,[data-tray-panel]')||Math.abs(e.deltaY)<Math.abs(e.deltaX))return
  const index=exhibits.indexOf(page)+direction
  if(desktop.matches){
    // 文稿内始终只阅读，即使已经滚到文稿的开头或末尾。
    if(!exhibits[index]||e.target.closest('.notepaper')){
      wheelSum=0
      return
    }
    const content=e.target.closest('.work-scroll')
    if(content&&(direction<0?content.scrollTop>1:content.scrollTop+content.clientHeight<content.scrollHeight-1)){
      wheelSum=0
      return
    }
  }else{
    if(page==='ideas')return
    const content=$('.work-scroll')
    if(e.target.closest('.portfolio')&&(content.scrollHeight>content.clientHeight||e.target.closest('.work-frames')))return
  }
  const now=performance.now()
  if(now-lastWheel>190||direction!==Math.sign(wheelSum))wheelSum=0
  lastWheel=now
  if(now-lastNav<740&&(!desktop.matches||direction===lastDirection))return
  wheelSum+=e.deltaY*(e.deltaMode===1?32:e.deltaMode===2?innerHeight:1)
  if(Math.abs(wheelSum)<64)return
  navigate(exhibits[desktop.matches?index:cycle(index,exhibits.length)])
  wheelSum=0;lastNav=now;lastDirection=direction
},{passive:true})
followAddress(true)
chapters.initial()
