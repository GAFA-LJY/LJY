import {fileUrl} from './runtime.js'
import variants from './image-variants.json' with {type:'json'}

const path = id => './media/portfolio/'+id+'.webp'
export const fullImage = id => fileUrl(path(id))
export function displayImage(id) {
  const sizes = variants[id]
  const compact = matchMedia('(max-width: 760px)').matches
  const suffix = compact && sizes?.includes('mobile') ? 'mobile'
    : sizes?.includes('display') ? 'display' : null
  return fileUrl(path(suffix ? id+'-'+suffix : id))
}

const requests = new WeakMap()
export function loadPicture(image, url, {fallback=url, ready, keep=false}={}) {
  const previous = requests.get(image)
  if (previous?.url===url && image.dataset.imageState!=='error') return
  clearTimeout(previous?.timer)
  const request = {url,timer:undefined}
  requests.set(image,request)
  const parent = image.parentElement
  let status = parent.querySelector(':scope > .image-status')
  if (!status) {
    status = document.createElement('span')
    status.className = 'image-status'
    status.setAttribute('aria-live','polite')
    parent.append(status)
    parent.classList.add('image-surface')
  }
  const retain = keep && image.dataset.imageState==='ready'
  if (!retain) {
    image.dataset.imageState = 'pending'
    status.textContent = ''
    request.timer = setTimeout(()=>{
      if (requests.get(image)===request && image.dataset.imageState==='pending') {
        status.textContent = '图片加载中'
      }
    },1000)
  }
  let retried = false
  image.decoding = 'async'
  image.onload = () => {
    clearTimeout(request.timer)
    image.dataset.imageState = 'ready'
    status.textContent = ''
    ready?.(image)
  }
  image.onerror = () => {
    if (!retried && fallback!==url) {
      retried = true
      image.src = fallback
      return
    }
    clearTimeout(request.timer)
    image.dataset.imageState = 'error'
    status.textContent = '图片加载失败，可切换后重试'
  }
  image.src = url
}

// 只预取相邻两张展示图。切换栏目时调用方会清掉尚未执行的任务。
const warmed = new Set()
export function warmImages(ids) {
  const network = navigator.connection
  if (network?.saveData || /^(slow-)?2g$/.test(network?.effectiveType || '')) return
  for (const id of ids) {
    if (!id) continue
    const url = displayImage(id)
    if (warmed.has(url)) continue
    if (warmed.size >= 48) warmed.delete(warmed.values().next().value)
    warmed.add(url)
    const image = new Image()
    image.fetchPriority = 'low'
    image.onerror = () => warmed.delete(url)
    image.src = url
  }
}
