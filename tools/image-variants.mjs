import sharp from 'sharp'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {works,scenes,casts,edits,wanliEdits,cardBack,motifScenes} from '../src/works.js'

const directory = new URL('../media/portfolio/', import.meta.url)
const artwork = [
  ...works.flatMap(work => [work.images, ...(work.groups || []).map(group => group.images)]),
  scenes, casts, edits, wanliEdits, [cardBack, ...Object.values(motifScenes), ['voyage']]
].flat()
const variants = {}
await mkdir(directory, {recursive:true})
for (const id of [...new Set(artwork.map(([id]) => id))].sort()) {
  const original = await readFile(new URL(id + '.webp', directory))
  if (original.length < 95000) continue
  const {width,height,hasAlpha} = await sharp(original).metadata()
  const options = [[1000,'mobile'], [1680,'display']]
  if (id === 'voyage') options[0][0] = 1520
  const sizes = []
  for (const [edge, suffix] of options) {
    if (Math.max(width,height) <= edge * 1.05) continue
    const data = await sharp(original)
      .resize({width:edge,height:edge,fit:'inside',withoutEnlargement:true})
      .webp({quality:hasAlpha ? 88 : 87,alphaQuality:100,smartSubsample:true,effort:5})
      .toBuffer()
    if (data.length >= original.length * .85) continue
    await writeFile(new URL(id + '-' + suffix + '.webp',directory), data)
    sizes.push(suffix)
  }
  if (sizes.length) variants[id] = sizes
}
await writeFile(new URL('../src/image-variants.json',import.meta.url),JSON.stringify(variants,null,2)+'\n')
