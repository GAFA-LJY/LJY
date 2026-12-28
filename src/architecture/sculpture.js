import * as T from 'three'
import samples from './statue-tones.json' with {type:'json'}

// 两张参考图以手杖、扣眼、鞋尖及立领作配准点。截面坐标沿用正面原照的像素，
// 每行依次为行号、轮廓左右界、最前与最后深度。不可见的背面用闭合截面补足。
// 原照片不随网站下发，仅把落在表面的灰度样本作为网格顶点属性保存。
const {cos,sin,PI,abs,pow,exp}=Math
const clamp=x=>Math.max(0,Math.min(1,x))
const bell=(x,y,a,b,w,h)=>exp(-(((x-a)/w)**2+((y-b)/h)**2))
const unit=10/(1348-468)

export function sculpture(sample,miniature=false){
  const data=sample?'':atob(samples)
  const xyz=[],rgb=[],tri=[]
  let read=0
  function vertex(x,y,z,value){
    const l=clamp(value)**2.15
    xyz.push((x-642)*unit,(1348-y)*unit,z*unit)
    rgb.push(l*.95,l*.985,l*1.02)
  }
  // 正面沿实物外缘取样，侧后沿着同一截面的弧线绕回，组成封闭的三角网。
  function form(rows,N=38,step=3,power=.84,relief=null,tint=.65){
    let prev=-1
    // 小比例图仍逐层保留肩、颈、头和手杖的实测轮廓，只降低环向细分。
    if(miniature){N=Math.min(9,Math.ceil(N/6));step=Infinity}
    const M=miniature?6:Math.max(12,Math.ceil(N*.46)),stride=N+M
    for(let i=0;i<rows.length;i++){
      const a=rows[Math.max(0,i-1)],b=rows[i]
      const slices=Math.max(1,Math.round((b[0]-a[0])/step))
      for(let k=1;k<=slices;k++){
        const [y,left,right,front,back]=b.map((v,j)=>a[j]+(v-a[j])*k/slices)
        const start=xyz.length/3,mid=(front+back)/2,r=(front-back)/2
        for(let j=0;j<stride;j++){
          const visible=j<=N
          const theta=(visible?j/N:1+(j-N)/M)*PI
          const u=-cos(theta)
          const x=(left+right+u*(right-left))/2
          const facing=pow(abs(sin(theta)),power)
          let z=mid+r*facing*(visible?1:-1),tone=tint
          if(visible){
            // 轮廓边缘向内收两个像素，防止把屋瓦或背景采入表面。
            const px=x-u*Math.min(2.6,(right-left)*.21)
            const l=miniature?108:sample?sample(px,y):data.charCodeAt(read++)
            const weight=clamp(facing*2.65)
            tone+=(clamp(.125+l*.00472)-tint)*weight
            if(relief)z+=weight*relief(x,y,l,u)
          }
          vertex(x,y,z,tone)
          if(prev>=0){
            const t=(j+1)%stride
            tri.push(prev+j,start+j,prev+t,prev+t,start+j,start+t)
          }
        }
        if(prev<0||i===rows.length-1&&k===slices){
          const center=xyz.length/3
          vertex((left+right)/2,y,mid,tint)
          for(let j=0;j<stride;j++){
            const u=start+j,v=start+(j+1)%stride
            if(prev<0)tri.push(center,v,u)
            else tri.push(center,u,v)
          }
        }
        prev=start
      }
    }
  }
  // 眼眶、鼻翼、颧骨、唇线和下颌在同一连续曲面上，眉眼及胡髭来自原照。
  const features=(x,y,l)=>{
    const f=(a,b,w,h)=>bell(x,y,a,b,w,h)
    let d=10*f(648,541,7.2,16)+7*f(647,549,10,6)-3*f(647,555,10,2.3)
    for(const sign of [-1,1]){
      const eye=649+sign*19
      d+=5.4*f(eye,518,18,5)-6.2*f(eye,527,15,6)+3.7*f(eye,527,9,2.9)
      d+=4*f(649+sign*28,540,15,11)+5.1*f(647+sign*9,551,5.8,4)
      d+=3.9*f(648+sign*10,561+sign*(x-648)*.32,11,3.5)
    }
    return d+3.8*f(647,564,16,5)-2.3*f(647,568,17,1.6)+3*f(647,572,12,3)+3.7*f(647,584,19,8)
  }
  form([[468,648,658,-2,-8],[470,638,668,14,-23],[474,629,677,24,-36],
    [480,621,686,33,-46],[489,615,692,42,-54],[501,610,696,48,-61],
    [511,609,698,49,-64],[521,609,699,51,-65],[529,608,698,51,-65],
    [540,609,697,52,-62],[550,610,695,52,-58],[562,613,693,53,-52],
    [573,616,689,53,-43],[582,622,685,52,-31],[590,629,679,51,-18],
    [595,637,671,48,4],[598,641,666,40,19],[600,645,659,33,23]],88,1,.74,features,.72)
  for(const off of [0,98]){
    const x=off+603
    form([[527,x-1,x+2,0,-5],[529,x-6,x+6,5,-9],[538,x-7,x+9,8,-12],
      [549,x-4,x+6,8,-11],[558,x,x+5,5,-6]],15,1.85,.84,(a,b)=>-5*bell(a,b,x,539,4,8),.56)
  }
  form([[548,619,687,31,-44],[590,613,691,33,-44],[616,600,700,47,-51],[638,602,702,47,-51]],36,3)
  const folds=(x,y,l)=>(l-105)*.029
  // 外衣、两片前襟及中山装。领口在正面图的 600 行，三枚外扣中心位于 789、849、914 行。
  form([[592,615,688,38,-48],[610,593,709,50,-58],[625,554,754,60,-70],
    [636,525,779,69,-76],[656,516,789,75,-83],[697,536,781,82,-87],
    [760,545,765,85,-87],[808,544,754,84,-80],[867,536,752,80,-79],
    [942,528,764,81,-84],[978,526,766,84,-88]],88,2.6,.64,(x,y,l)=>{
      let z=folds(x,y,l)
      if(y<646){
        const inset=Math.abs(x-660)
        z+=6*bell(x,y,658,626,51,21)+9*clamp((inset-2)/5)*clamp((644-y)/3)
      }
      z+=4*bell(x,y,680,820,3,166)
      if(x>698&&x<729&&y>698&&y<768)z+=3
      for(const [a,b] of [[664,645],[669,669],[675,700],[678,735],[681,770],[682,804],[681,841]])z+=8*bell(x,y,a,b,5.9,5.9)
      return z
    })
  // 后摆下缘不封住两条裤腿之间的空隙。
  form([[846,543,750,54,-78],[924,530,760,55,-88],[970,531,764,56,-91],[979,530,762,8,-92],[1108,518,768,-10,-102],[1166,521,765,-13,-103]],54,6,.64,null,.45)
  form([[603,607,620,50,24],[625,560,631,78,-9],[635,534,636,84,-15],[656,523,640,88,-20],
    [701,536,652,97,-27],[750,542,662,100,-31],[789,545,669,100,-34],[845,538,665,100,-38],
    [937,530,665,105,-42],[1038,523,664,110,-49],[1164,517,661,114,-58],[1168,520,661,114,-58],[1173,655,660,111,97]],56,2.7,.48,(x,y,l,u)=>{
      const lapel=588+(y-650)*.596
      let z=folds(x,y,l)+u*11
      if(y>632&&y<794&&x>lapel)z+=8+4*bell(x,y,lapel,711,4,90)
      for(const [a,b] of [[622,789],[620,849],[622,914]])z+=8.6*bell(x,y,a,b,9,10)
      return z
    })
  form([[597,685,693,40,-16],[627,696,755,68,-52],[644,700,780,67,-60],[713,715,775,65,-72],
    [770,727,761,61,-75],[817,741,756,45,-75],[902,747,759,46,-78],[977,748,765,52,-83],
    [1090,719,769,57,-88],[1173,714,766,56,-92]],27,3,.58,(x,y,l,u)=>folds(x,y,l)-u*22)
  // 裤管和鞋头分开取截面，两脚的落点不对称。
  for(const [leg,foot] of [
    [[[936,557,661,72,-23],[1090,552,651,78,-20],[1166,544,627,77,-21],
      [1247,538,611,83,-14],[1286,532,604,92,-1],[1325,533,599,87,11]],
     [[1302,545,592,94,8],[1315,536,596,119,12],[1331,525,597,147,8],[1342,524,591,153,7],[1346,526,591,154,11],[1348,533,584,151,13]]],
    [[[937,654,748,61,-41],[1003,660,743,62,-45],[1119,659,720,50,-48],
      [1218,640,707,53,-48],[1288,629,695,62,-47],[1328,625,705,60,-42]],
     [[1306,633,693,59,-46],[1321,625,706,64,-48],[1332,624,732,67,-48],[1341,623,743,71,-46],[1346,626,742,70,-46],[1348,629,740,70,-44]]]
  ]){
    form(leg,39,3,.73,folds,.51)
    form(foot,34,2,.69,folds,.51)
  }
  // 右袖从肩膀向画面左下延伸，腕部前伸，手杖略向脚边倾斜。
  form([[633,524,548,20,-20],[645,510,566,36,-39],[673,502,571,52,-48],
    [718,481,562,56,-41],[768,457,546,77,-12],[797,447,531,95,8],[826,443,521,118,47],
    [870,436,506,150,83],[894,433,500,163,102],[912,434,494,160,119]],41,2.65,.79,folds)
  form([[882,451,480,151,118],[887,439,489,161,105],[898,434,495,171,103],
    [913,434,496,174,111],[924,444,491,162,118],[930,456,482,155,127]],39,1.7,.76,
    (x,y,l)=>folds(x,y,l)+2.1*cos((x-440)*.526))
  form([[906,459,476,153,133],[935,462,478,153,136],[1148,471,487,152,136],
    [1348,480,496,151,135]],13,5,1,null,.46)
  // 左肘外展，前臂折向腰间。
  form([[631,750,762,12,-33],[638,724,778,22,-55],[663,722,790,30,-64],
    [722,744,822,15,-85],[760,754,837,10,-97],[779,760,842,12,-94],[787,764,842,14,-84],[801,768,834,6,-76]],37,2.7,.78,folds)
  form([[755,776,813,-11,-74],[770,771,836,15,-75],[783,768,843,21,-72],
    [793,762,840,29,-65],[802,755,835,37,-53],[824,741,819,60,-30],[855,746,799,79,4],[879,755,783,81,33],[893,766,774,72,59]],42,2.25,.73,folds)
  form([[812,727,735,78,63],[823,718,746,91,54],[833,718,752,102,50],[842,718,755,105,48],
    [857,722,758,107,46],[872,738,760,99,48],[879,750,757,86,58]],31,1.35,.8,
    (x,y,l,u)=>folds(x,y,l)+3.45*cos((y+.29*(x-729)-827)*.465)-u*19)
  if(sample)return
  if(!miniature&&read!==data.length)throw Error('请用原图重新采样雕像')
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  geometry.setIndex(tri)
  geometry.computeVertexNormals()
  const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.89,side:T.DoubleSide})
  // 保留原像中的明暗层次，另由环境光和投影表现实际体积。
  material.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',
      'outgoingLight=outgoingLight*.39+diffuseColor.rgb*.555;\n#include <opaque_fragment>')
  }
  const model=new T.Mesh(geometry,material)
  model.castShadow=model.receiveShadow=true
  const group=new T.Group()
  group.add(model)
  return group
}
