import {chromium} from 'playwright-core'
import {createServer} from 'node:http'
import {readFile,mkdir} from 'node:fs/promises'
import {extname} from 'node:path'
import assert from 'node:assert/strict'

const live=process.env.SITE_URL
const shots=process.env.CAPTURES
const channel=process.env.BROWSER||'chrome'
const site=JSON.parse(await readFile('site.config.json','utf8'))
const author=JSON.parse(await readFile('src/author.json','utf8'))
const testName=site.name
const prefix='/YHMX/'
let server
let base=live
if(!live){
  const root=new URL('../public/',import.meta.url)
  const mime={'.webp':'image/webp','.mp4':'video/mp4','.docx':'application/vnd.openxmlformats-officedocument.wordprocessingml.document','.pdf':'application/pdf','.html':'text/html; charset=utf-8','.svg':'image/svg+xml','.js':'text/javascript','.css':'text/css','.woff2':'font/woff2'}
  server=createServer(async(req,res)=>{
    try{
      const u=new URL(req.url,'http://localhost')
      if(!u.pathname.startsWith(prefix))throw Error()
      const path=u.pathname.slice(prefix.length)||'index.html'
      if(!/^[A-Za-z0-9_/-]+\.[a-z0-9]+$/.test(path))throw Error()
      const data=await readFile(new URL(path,root))
      res.writeHead(200,{'Content-Type':mime[extname(path)]||'text/plain'})
      res.end(data)
    }catch{res.writeHead(404);res.end()}
  })
  await new Promise((yes,no)=>server.once('error',no).listen(0,'127.0.0.1',yes))
  base='http://127.0.0.1:'+server.address().port+prefix
}
assert(base.endsWith('/'))
const errors=[]
const browser=await chromium.launch({channel,headless:true,args:['--enable-unsafe-swiftshader']})
try{
  const context=await browser.newContext({locale:'zh-CN',viewport:{width:1600,height:1000},serviceWorkers:'block',
    reducedMotion:shots?'no-preference':'reduce'})
  const page=await context.newPage()
  page.setDefaultTimeout(60000)
  page.on('response',res=>{if(res.status()>=400)errors.push([res.url().slice(0,115),res.status()])})
  page.on('pageerror',e=>errors.push(e.message.slice(0,140)))
  page.on('request',req=>{if(![base,'data:','blob:'].some(p=>req.url().startsWith(p)))errors.push('offsite request')})
  await page.addInitScript(()=>Object.defineProperty(window,'indexedDB',{get(){
    window.touchedJournal=true
    throw Error('Unexpected access to the personal journal')
  }}))
  if(shots)await mkdir(shots,{recursive:true})
  const at=async(slug,sel)=>{
    await page.goto(base+'#'+slug,{waitUntil:'domcontentloaded'})
    await page.waitForSelector(sel)
    await page.evaluate(()=>document.fonts.ready)
  }
  const shot=async(label,delay=1100)=>{
    if(shots){
      await page.waitForTimeout(delay)
      await page.screenshot({path:shots+'/'+label+'.png'})
    }
    assert(!(await page.evaluate(()=>window.touchedJournal)))
    assert.equal(await page.locator('#note-text,.pick-notes').count(),0)
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false)
    console.log('PASS',label)
  }
  const key=k=>page.keyboard.press(k)
  await at('home','.diorama.rendered,.diorama[data-renderer=still]')
  assert.equal(await page.title(),'首页 · '+testName+' 个人终端')
  assert.equal(await page.locator('#home-h').getAttribute('aria-label'),author.pinyin+' '+author.fullName+' '+site.tagline)
  assert.equal(await page.locator('#home-h text').textContent(),author.pinyin)
  assert.equal(await page.locator('.byline b').textContent(),author.fullName+' - '+site.tagline)
  assert.deepEqual(await page.locator('.stop-names b').allTextContents(),['万里赴戎机','天下为公','锈色之湖'])
  assert.equal(await page.locator('.terrain-toggle b').textContent(),'项目全线')
  assert.equal(await page.locator('a[href="#gallery"]').count(),0)
  await shot('home',1550)
  await key('ArrowRight')
  await page.waitForSelector('body[data-station="02"]')
  await shot('cards',1760)
  await page.locator('.launch').click()
  await page.waitForSelector('#projects[data-work="tianxia"] .work-image')
  assert.deepEqual(await page.locator('.work-frames img').evaluateAll(images=>images.map(img=>img.alt)),
    ['天下为公扑克牌设计','主要牌面展示','牌背与包装设计','卡牌组合展示'])
  await page.locator('.read-notes').click()
  await page.waitForSelector('.note-step')
  assert.equal(await page.locator('#ideas [download],.note-file').count(),0)
  await page.locator('.back-to-work').click()
  await page.waitForSelector('#projects.current[data-work="tianxia"]')
  await at('home/map','#home.mapped .landform[data-surface]')
  await shot('map')
  await key('g')
  await page.waitForSelector('#home:not(.mapped)')
  await at('home/dial','#terminal[open] .dial-chart[data-surface]')
  await shot('dial')
  const toggle=page.locator('.dial-light')
  const prior=await toggle.getAttribute('aria-checked')
  await toggle.click()
  assert.notEqual(await toggle.getAttribute('aria-checked'),prior)
  await shot('dial-alt',720)
  await key('Escape')
  await page.locator('.nav>.mark').click()
  await page.waitForSelector('#profile[open]')
  assert.equal(await page.locator('.pass-line').textContent(),site.bio)
  assert.equal(await page.locator('#author-name').getAttribute('aria-label'),author.fullName+' '+testName)
  for(const href of ['mailto:'+author.email,'tel:'+author.phone]){
    assert(await page.locator('.author-sheet a[href="'+href+'"]').isVisible())
  }
  assert.equal(await page.locator('.pass-print').innerText(),testName.toUpperCase())
  assert(await page.locator('.pass-print').evaluate(el=>{
    const s=getComputedStyle(el)
    return s.webkitTextFillColor==='rgba(0, 0, 0, 0)'&&parseFloat(s.webkitTextStrokeWidth)>0
  }))
  await shot('badge',1340)
  await key('Escape')
  await at('projects/wanli/voyage','#voyage[open]')
  assert.deepEqual(await page.locator('.voyage-chart button').allTextContents(),['','',''])
  const entry=page.locator('.voyage-entry > *')
  assert.deepEqual(await entry.allTextContents(),['1916','海门远渡','万里赴戎机，关山度若飞'])
  await page.locator('[data-stop="1"]').click()
  assert.deepEqual(await entry.allTextContents(),['1917','工厂回声','之子于垣，百堵皆作'])
  await page.locator('.voyage-chart button').last().click()
  assert.deepEqual(await entry.allTextContents(),['1918','客地归心','骨肉时牵万里梦，韦韝怎奈五更愁'])
  await shot('voyage')
  await key('Escape')
  for(const [slug,count] of [['wanli',25],['tianxia',4],['lake',9]]){
    await at('projects/'+slug,'#projects[data-work="'+slug+'"] .work-image')
    assert.equal(await page.locator('.work-frames button').count(),count)
    assert.equal(await page.locator('.workshop').isVisible(),slug==='wanli')
    if(slug==='wanli'){
      assert.equal(await page.locator('.workshop-id b').textContent(),'754015')
      assert.equal(await page.locator('.workshop a').getAttribute('href'),'https://zaohua.qq.com/personal')
      assert.equal(await page.locator('.workshop a').getAttribute('target'),'_blank')
    }
    await page.locator('.work-preview').click()
    await page.locator('.work-zoom').click()
    await page.waitForSelector('.work-lightbox.enlarged')
    await key('Escape')
    await shot(slug)
    assert.equal(await page.locator('.art-open').count(),0)
    if(slug!=='wanli')assert(await page.locator('.read-notes.action').isVisible())
    await page.locator('.work-frames button').last().click()
    const selected=await page.locator('.work-frames [aria-pressed="true"] img').getAttribute('src')
    await page.locator('.work-text').dispatchEvent('wheel',{deltaY:120})
    await page.waitForSelector('#ideas.current .notes-header[data-work="'+slug+'"]')
    assert.equal(await page.locator('.back-to-work.action span').textContent(),'回看项目档案')
    assert.equal(await page.locator('#ideas [download],.note-file').count(),0)
    await page.locator('.notepaper').dispatchEvent('wheel',{deltaY:-120})
    assert.equal(await page.locator('body').getAttribute('data-page'),'ideas')
    await page.locator('.notes-header').dispatchEvent('wheel',{deltaY:-120})
    await page.waitForSelector('#projects.current[data-work="'+slug+'"]')
    assert.equal(await page.locator('.work-frames [aria-pressed="true"] img').getAttribute('src'),selected)
  }
  await at('projects/rover','#projects[data-showing=rover]')
  await page.waitForSelector('#model-view[data-renderer]')
  assert.equal(await page.locator('#model-cn').textContent(),site.projects.rover.title)
  await shot('rover')
  const link=site.projects.rover.link
  if(link)assert.equal(await page.locator('#model-cn a').getAttribute('href'),link)
  if(await page.locator('[data-model=parts]').isVisible()){
    await page.locator('[data-model=parts]').click()
    await shot('parts')
  }
  await at('ideas/wanli','.script-tools select')
  assert.equal(await page.locator('.script-tools option').count(),28)
  await page.locator('.script-tools select').selectOption({label:'场B1｜青岛应召（法招线）'})
  assert.match(await page.locator('.script-body').textContent(),/青岛/)
  assert.equal(await page.locator('#ideas [download],.note-file').count(),0)
  await shot('script')
  await page.locator('.note-switch button').last().click()
  assert.equal(await page.locator('.note-shot').count(),3)
  await page.locator('.note-shot').first().click()
  await page.waitForSelector('#work-viewer[open]')
  for(const [i,id] of ['wanli-workflow','wanli-edit-photo','wanli-edit-alley'].entries()){
    if(i)await key('ArrowRight')
    assert.equal(await page.locator('.work-lightbox img').getAttribute('src'),'./media/portfolio/'+id+'.webp')
    await page.locator('.work-lightbox img').evaluate(img=>img.decode())
  }
  await key('Escape')
  await page.locator('.note-switch button').first().click()
  assert.match(await page.locator('.script-body').textContent(),/青岛/)
  await at('projects/tianxia','#projects[data-work=tianxia] .card-categories')
  for(const [category,count] of [['faces',14],['portraits',4],['motifs',4],['packaging',1],['display',3]]){
    await page.locator('.card-categories a[href$="/'+category+'"]').click()
    const model=category!=='display'
    await page.waitForSelector('#projects[data-category="'+category+'"] '+(model?'.paper-lab':'.work-image'))
    assert.equal(await page.locator('.work-frames button').count(),count)
    if(count>1)await page.locator('.work-frames button').last().click()
    if(model){
      assert.equal(await page.locator('.paper-toggle').isVisible(),category!=='portraits')
      const state={faces:'back',motifs:'detail',packaging:'closed'}[category]
      if(state){
        if(category==='motifs')assert(await page.locator('.motif-hint').isVisible())
        await page.locator(category==='motifs'?'.paper-camera':'.paper-toggle').click()
        await page.waitForSelector('.paper-lab[data-state="'+state+'"]')
        if(category==='motifs'){
          assert.equal(await page.locator('.motif-verse span').textContent(),'大道之行也，天下为公。')
          assert.match(await page.locator('.motif-verse cite').textContent(),/礼记/)
          assert(await page.locator('.motif-hint').isHidden())
        }
        if(category==='packaging')await page.waitForSelector('.sealed .carton-panel')
      }
    }
    await page.locator(model?'.paper-zoom':'.work-preview').click()
    await page.waitForSelector('#work-viewer[open] .card-asset')
    const asset={faces:'tx-back',portraits:'tx-republic',motifs:'tx-rail',packaging:'tx-box',display:'tx-display-3'}[category]
    assert((await page.locator('.work-lightbox img').getAttribute('src')).endsWith('/'+asset+'.webp'))
    await key('Escape')
    if(model){
      await page.locator('.paper-reset').click()
      await page.waitForSelector('.paper-lab[data-state="'+(category==='packaging'?'flat':'front')+'"]')
    }
  }
  await at('projects/lake','#projects[data-work=lake] .lake-categories')
  for(const n of [1,2,3]){
    await page.locator('.lake-categories a[href$="/clip'+n+'"]').click()
    await page.waitForSelector('video[data-clip="lake-clip'+n+'"]')
    assert.match(await page.locator('#clip-title').textContent(),/节选/)
    assert(!await page.locator('.work-stage').isVisible())
    await page.locator('video').evaluate(async video=>{
      video.muted=true
      await video.play()
    })
    await page.waitForFunction(()=>document.querySelector('video').currentTime>0)
    await shot('clip'+n)
  }
  await page.locator('.lake-categories a').first().click()
  await page.waitForSelector('#projects[data-work=lake] .work-preview')
  assert(await page.locator('video').evaluate(v=>v.paused))
  await at('projects/wanli/cast','#projects[data-category=cast] .work-preview')
  assert.equal(await page.locator('.work-frames button').count(),14)
  await shot('cast')
  await page.locator('.work-categories:visible a').last().click()
  await page.waitForSelector('video')
  assert.deepEqual(await page.locator('.clip-index a span').allTextContents(),['应招','装填工作','春节','结婚与结局','回国'])
  for(const [i,id] of ['enroll','loading','spring','wedding','return'].entries()){
    if(i)await page.locator('.clip-index a').nth(i).click()
    const video=page.locator('video[data-clip="'+id+'"]')
    await video.waitFor()
    assert.equal(await page.locator('.clip-index a').nth(i).getAttribute('aria-current'),'page')
    await video.evaluate(async v=>{v.muted=true;await v.play()})
    await page.waitForFunction(()=>document.querySelector('video').currentTime>0)
  }
  await page.locator('.work-categories:visible a').nth(2).click()
  await page.waitForSelector('#gallery.current .shutter:enabled')
  assert.equal(await page.locator('.filmstrip button').count(),12)
  await key('ArrowLeft')
  await page.waitForSelector('.plate[data-site="11"]')
  await shot('scene',1530)
  await key('Escape')
  await page.waitForSelector('#projects[data-work=wanli] .work-categories')
  await at('log','#log.reader.current')
  assert.equal(await page.locator('.note-row').count(),0)
  await shot('reader')
  await page.setViewportSize({width:390,height:844})
  await at('home','#home.current .diorama.rendered,#home.current .diorama[data-renderer=still]')
  await shot('phone')
  await at('projects/rover','#projects[data-showing=rover]')
  await shot('phone-model')
  await at('ideas/lake','.note-shot')
  assert.equal(await page.locator('.note-shot').count(),3)
  await page.locator('.note-shot').first().click()
  await page.waitForSelector('#work-viewer[open]')
  await key('Escape')
  await shot('phone-ideas')
  assert.deepEqual(errors,[])
  console.log('PASS',channel,base,'no third-party requests, no journal access')
}finally{
  await browser.close()
  server?.close()
}
