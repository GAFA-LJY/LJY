import sharp from 'sharp'
import {writeFile} from 'node:fs/promises'
import {sculpture} from '../src/architecture/sculpture.js'

// 用法：node tools/statue-source.mjs 正面原照.png && node tools/statue-mesh.mjs
const {data,info}=await sharp(process.argv[2]).removeAlpha().raw().toBuffer({resolveWithObject:true})
if(info.width!==1260||info.height!==1629||info.channels!==3)throw Error('需使用 1260 × 1629 正面参考照')
const samples=[]
sculpture((x,y)=>{
  const i=3*(info.width*Math.round(y)+Math.round(x))
  // 补偿顶点间线性插值对高频细节的衰减。
  const tone=j=>data[j]*.26+data[j+1]*.63+data[j+2]*.11
  const mean=(tone(i-6)+tone(i+6)+tone(i+7560)+tone(i-7560))*.25
  const value=Math.min(255,Math.max(0,Math.round(tone(i)+(tone(i)-mean)*(y<600?1.14:.54))))
  samples.push(value)
  return value
})
await writeFile('src/architecture/statue-tones.json',JSON.stringify(Buffer.from(samples).toString('base64'))+'\n')
console.log('雕像顶点采样',samples.length)
