// 从透明通道获取纸牌的印刷范围和贴纸切线。数据仅用于建模，贴图直接使用原文件。
import sharp from 'sharp'
import {writeFile} from 'node:fs/promises'
import {works,cardBack} from '../src/works.js'

function outline(data,w,h){
  const r=5,stride=w+2*r+2,mask=new Uint8Array(stride*(h+2*r+2))
  const brush=[]
  for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++)if(i*i+j*j<=r*r)brush.push(i*stride+j)
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const idx=y*w+x
    if(data[idx]<130||[1,-1,w,-w].filter(d=>data[idx+d]>=130).length<2)continue
    const c=(y+r+1)*stride+x+r+1
    for(const off of brush)mask[c+off]=1
  }
  // 消除对角像素相接时的交叉点，保证切线连续。
  for(let i=stride;i<mask.length;i++)if(!mask[i]){
    if((mask[i-1]&&mask[i-stride]&&!mask[i-stride-1])||
      (mask[i+1]&&mask[i-stride]&&!mask[i-stride+1]))mask[i]=1
  }
  const edges=new Map()
  mask.forEach((v,i)=>{
    if(!v)return
    if(!mask[i-stride])edges.set(i,i+1)
    if(!mask[i+1])edges.set(i+1,i+1+stride)
    if(!mask[i+stride])edges.set(i+1+stride,i+stride)
    if(!mask[i-1])edges.set(i+stride,i)
  })
  let rim=[]
  while(edges.size){
    let i=edges.keys().next().value
    const path=[]
    while(edges.has(i)){
      path.push([i%stride-r-1,Math.floor(i/stride)-r-1])
      const next=edges.get(i)
      edges.delete(i)
      i=next
    }
    if(path.length>rim.length)rim=path
  }
  const result=[]
  for(let i=0;i<rim.length;i+=5){
    const point=[0,0]
    for(let j=-5;j<=5;j++){
      const next=rim[(i+j+rim.length)%rim.length]
      point[0]+=next[0];point[1]+=next[1]
    }
    result.push(point.map(v=>Math.round(v*10/11)/10))
  }
  return result
}
const shapes={}
for(const [name] of [...works[1].groups.slice(0,3).flatMap(group=>group.images),cardBack]){
  const card=name==='tx-back'||/^tx-(hearts|spades|diamonds|clubs|joker)-/.test(name)
  const {data,info:{width:w,height:h}}=await sharp('media/portfolio/'+name+'.webp')
    .resize({height:card?960:180}).extractChannel('alpha').raw().toBuffer({resolveWithObject:true})
  if(card){
    let l=w,r=0,t=h,b=0
    data.forEach((val,i)=>{
      if(val<128)return
      const x=i%w,y=Math.floor(i/w)
      l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y)
    })
    shapes[name]={w,h,l,t,width:r-l+1,height:b-t+1}
  }else shapes[name]={w,h,rim:outline(data,w,h)}
}
await writeFile('src/paper-geometry.json',JSON.stringify(shapes)+'\n')
