// 将首页塑像减面、量化为全线图的小比例网格。站点切换和终端地图均不需加载 Three.js。
import {writeFile} from 'node:fs/promises'
import {sculpture} from '../src/architecture/sculpture.js'
import {dark,metal,glass} from '../src/miniature.js'

const geometry=sculpture(null,true).children[0].geometry
const {position}=geometry.attributes
const index=geometry.index.array
// 每个顶点的取值为 0–255，最后一个字节为整面的颜色编号。
const bytes=[]
for(let i=0;i<index.length;i+=3){
  const j=index[i],y=position.getY(j)
  const pigment=y>8.44?glass:y<.4?dark:metal
  for(const id of index.subarray(i,i+3)){
    bytes.push(Math.round(128+position.getX(id)*48),Math.round(position.getY(id)*25),Math.round(128+position.getZ(id)*58))
  }
  bytes.push(pigment)
}
if(bytes.some(n=>n<0||n>255))throw Error('塑像超出量化范围')
await writeFile('src/statue-mesh.json',JSON.stringify(Buffer.from(bytes).toString('base64'))+'\n')
console.log('全线图塑像',index.length/3,'个三角面')
