import {displayImage,fullImage,loadPicture} from './portfolio-images.js'
import {$,$$,number} from './runtime.js'
import {works,edits,wanliEdits} from './works.js'
import script from './storyboard.json' with {type:'json'}

const details=[
  ['从分镜到成片','从山东县城的招工告示出发，按场次阅读英招线与法招线的分镜。切换到「创作过程」，看看人物设定如何变成镜头，镜头又如何在时间线上拼成一场戏。'],
  ['纸牌设计过程','四种花色对应孙中山人生中的四个阶段。大小王分别取材于越秀公园孙中山雕像和「天下为公」书法。'],
  ['剪辑制作过程','《锈湖》跨媒介二创的剪辑工作台。点开截图可以查看湖面、审讯和新闻报道三段画面的剪辑时间线。']
]
const steps=[
  ['史料筛选与叙事','团队从孙中山生平和辛亥革命史料中挑选片段，按少年求学、奔走革命、起义探索、共和建立四个阶段分配花色。'],
  ['场景与构图','确定卡牌的视觉风格和内容排布，用 AI 绘图工具辅助呈现历史场景和氛围，再人工校准构图，核对画面与史实。'],
  ['逐张精修','调整人物造型、服饰细节和装饰纹样，统一整副牌的色调。']
]

export function initProcess(buttons,openImage){
  const header=$('.notes-header'),paper=$('#note-content'),scroll=$('.notes-scroll')
  const sheet=$('.notepaper'),switcher=$('.note-switch'),modes=$$('button',switcher)
  let scene=0
  function story(index){
    scene=index
    paper.innerHTML='<div class="script-tools"><button aria-label="上一场">←</button><select aria-label="选择分镜场次"></select><button aria-label="下一场">→</button></div><article class="script-body"></article>'
    const select=$('select',paper)
    script.forEach(([title],i)=>select.add(new Option(title,i)))
    select.value=scene
    const [prev,next]=$$('button',paper)
    prev.disabled=!scene
    next.disabled=scene===script.length-1
    const move=(index,target)=>{
      story(index)
      resetSheet()
      $(target,paper)?.focus({preventScroll:true})
    }
    select.onchange=()=>move(Number(select.value),'select')
    prev.onclick=()=>move(scene-1,'button:first-child')
    next.onclick=()=>move(scene+1,'button:last-child')
    const article=$('.script-body')
    script[index][1].forEach((line,i)=>{
      const entry=document.createElement(line.startsWith('【')?'h4':'p')
      if(i===0)entry.className='scene-meta'
      entry.textContent=line
      article.append(entry)
    })
  }
  function resetSheet(){
    sheet.scrollTop=0
    // 单栏模式下保留当前阅读位置，切换分类时让新内容从头显示。
    const offset=sheet.getBoundingClientRect().top-scroll.getBoundingClientRect().top
    if(offset<0)scroll.scrollTop+=offset
  }
  function showShots(items){
    for(const [i,[id,label]] of items.entries()){
      const button=document.createElement('button')
      button.className='note-shot'
      button.dataset.open='work-viewer'
      button.innerHTML='<span><b>'+number(i+1)+'</b>'+label+'</span><img loading="lazy" alt="">'
      loadPicture($('img',button),displayImage(id),{fallback:fullImage(id)})
      button.onclick=()=>openImage(items,i)
      paper.append(button)
    }
  }
  function showMode(index){
    modes.forEach((button,i)=>button.setAttribute('aria-pressed',i===index))
    resetSheet()
    paper.replaceChildren()
    if(index===0)story(scene)
    else showShots(wanliEdits)
  }
  modes.forEach((button,i)=>button.onclick=()=>showMode(i))
  return index=>{
    buttons.forEach((link,i)=>{
      if(i===index)link.setAttribute('aria-current','page')
      else link.removeAttribute('aria-current')
    })
    const [name,description]=details[index]
    header.dataset.work=works[index].slug
    $('small',header).textContent=number(index+1)+'  /  '+works[index].title
    $('h3',header).textContent=name
    $('p',header).textContent=description
    paper.replaceChildren()
    sheet.scrollTop=0
    scroll.scrollTop=0
    switcher.hidden=index!==0
    if(index===0)showMode(0)
    else if(index===1){
      for(const [i,[title,body]] of steps.entries()){
        const step=document.createElement('section')
        step.className='note-step'
        step.innerHTML='<b>'+number(i+1)+'</b><h4>'+title+'</h4><p>'+body+'</p>'
        paper.append(step)
      }
    }else showShots(edits)
  }
}
