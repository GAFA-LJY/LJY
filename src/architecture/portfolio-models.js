import * as T from 'three'
import {Drawing,C,rand,rectangle,slats,fence,stencil} from './drawing.js'
import {sculpture} from './sculpture.js'
import {tide} from './tide.js'
import {harbor} from './landmarks.js'

const {PI,sin,cos}=Math
const {white,fog,grey,steel,graphite,ink,window:glass,silver,yellow,chalk,coal}=C
const signs=[-1,1]
const circle=(d,x,y,z,r,h,c)=>d.column(x,y,z,r,h,c,32,1,PI/2)
function block(d,x,y,z,w,h,l,b,c,side=c){
  d.solid(rectangle(x,y,z,w,l,b),rectangle(x,y+h,z,w,l,b),c,side)
}

// 轮船的每一层由同一组龙骨截面放样，甲板、护栏和舷窗随船体一起起伏。
function steamer(){
  const d=new Drawing()
  const deck=[[-10.7,0],[-9.65,.72],[-8.24,1.32],[-6.5,1.682],[5.85,1.682],[7.6,1.54],[8.7,1.18],[9.15,.63],[9.24,0]]
  const section=(y,k=1)=>[...deck,...deck.slice(1,-1).reverse().map(([x,z])=>[x,-z])].map(([x,z])=>[x*k,y,z*k])
  for(const [bottom,top,k,l,c] of [[-.62,.21,.87,.93,coal],[.21,2.32,.93,1,graphite],[2.32,2.414,1,1.003,yellow],[2.414,2.614,1.003,1.004,steel]]){
    d.solid(section(bottom,k),section(top,l),chalk,c)
  }
  const rim=section(2.614,1.004)
  rim.forEach((a,i)=>fence(d,a,rim[(i+1)%rim.length],.355,graphite,.44))
  for(const s of signs){
    d.frame(0,0,0,0,s<0?PI:0,0,()=>{
      for(let i=-15;i<=15;i++){
        const x=i*.426
        circle(d,x,1.85,1.663,.093,.056,silver)
        circle(d,x,1.85,1.695,.065,.013,i%8===0?yellow:ink)
        if(i%2===0)circle(d,x,1.2,1.643,.065,.034,coal)
      }
      for(let j=0;j<4;j++)d.line([-6.39,.58+j*.361,1.61+j*.022],[5.95,.58+j*.361,1.61+j*.022],grey)
    })
  }
  stencil(d,'01',-7.012,1.72,1.579,.531,white)
  for(const [x,y,w,l,h] of [[-.05,2.62,11.32,2.99,1.04],[-.36,3.72,9.84,2.61,.91],[-3.21,4.69,2.09,2.3,.91]]){
    block(d,x,y,0,w,h,l,.28,fog)
    block(d,x,y+h-.092,0,w+.36,.089,l+.34,.24,steel)
    block(d,x,y+h,0,w+.46,.072,l+.43,.29,white)
    for(const s of signs){
      for(let u=-w/2+.54;u<w/2-.4;u+=.404)d.box(x+u,y+.536,s*l/2,.299,.38,.063,glass)
      fence(d,[x-w/2,y+h+.072,s*(l/2+.166)],[x+w/2,y+h+.072,s*(l/2+.166)],.298,steel)
      for(let u=-l/2+.49;u<l/2-.35;u+=.391)d.box(x+s*w/2,y+.53,u,.055,.39,.297,glass)
      for(let u=-w/2;u<w/2;u+=.82)d.column(x+u,y+h*.5,s*(l/2+.133),.021,h,steel,6)
    }
  }
  for(const x of [-.93,1.632]){
    d.frame(x,4.78,0,0,0,-.1,()=>{
      for(const [y,h,r,c] of [[.13,.3,.73,steel],[1.58,2.69,.563,white],[2.383,.826,.57,yellow],[3.02,.524,.578,graphite],[3.298,.061,.621,coal]]){
        d.column(0,y,0,r,h,c,36)
      }
      for(let i=1;i<8;i++)d.column(0,i*.344,0,.576,.024,steel,32)
      for(const s of signs)d.beam([s*.556,2.91,0],[s*1.11,0,1.3],.024,ink)
      for(let i=0;i<17;i++)d.box(.02,.21+i*.173,.594,.216,.023,.052,steel)
    })
  }
  for(const s of signs)for(const x of [-1.1,1.27,3.515]){
    const z=s*1.59
    d.solid(rectangle(x,3.985,z,1.487,.27,.129),rectangle(x,4.311,z,1.97,.62,.29),silver,white)
    for(const i of signs){
      d.path([[x+.75*i,3.79,z*.69],[x+.75*i,4.67,z*.828],[x+.75*i,4.764,z],[x+.75*i,4.276,z]],steel,.053)
      d.box(x+.633*i,4.314,z,.135,.068,.592,yellow)
    }
  }
  for(const [x,y] of [[-6.73,10.87],[6.237,9.827]]){
    d.column(x,(y+2.6)/2,0,.093,y-2.6,steel,14,.49)
    d.column(x,y-.09,0,.074,.326,yellow)
    d.column(x,y-2.12,0,.37,.158,grey)
    for(let j=0;j<2;j++)d.box(x,y-1.347-j*2.39,0,.054,.059,3.286+j*.814,graphite)
    for(const s of signs){
      d.beam([x,y-.071,0],[x,2.63,s*1.431],.019,steel)
      d.beam([x,y-1.365,s*1.62],[x,y-.42,0],.015,ink)
      const hook=x+Math.sign(x)*2.36
      d.beam([x,3.24,0],[hook,5.19,s*.731],.094,grey)
      d.beam([hook,5.19,s*.731],[x,y-2.45,0],.023,ink)
      d.beam([hook,5.19,s*.731],[hook,3.786,s*.731],.019,graphite)
    }
    d.beam([x,y-.24,0],[x<0?-10.55:9.06,2.897,0],.021,ink)
    if(x>0)d.box(x+.691,y-.606,0,1.355,.604,.054,yellow)
  }
  for(let j=0;j<3;j++)for(let i=0;i<30;i++){
    const a=t=>[-6.73+12.967*t,10.51-1.03*t-.541*sin(t*PI)-j*.212,0]
    d.line(a(i/30),a((i+1)/30),graphite)
  }
  for(const x of [-8,-6.21,6.61,8])block(d,x,2.64,0,1.304,.418,1.563,.11,silver)
  return d.finish()
}

function dock(d,cut){
  const edge=cut?12:31
  for(let i=-edge;i<=edge;i+=2){
    d.box(i,.78,-3.107,1.992,.448,3.41,chalk)
    d.box(i,.451,-1.41,1.992,.193,.21,steel)
    for(const s of signs){
      d.column(i+.5*s,-.267,-1.692,.163,1.73,grey)
      d.box(i+s*.503,1.028,-1.475,.96,.094,.126,s>0?graphite:yellow)
    }
    d.column(i,1.122,-1.723,.12,.19,graphite)
    d.column(i,1.228,-1.723,.161,.061,coal)
  }
  for(const x of [9.05,12.61,-13.86]){
    d.column(x,2.46,-3,.837,3.21,silver,12,.46)
    d.column(x,3.851,-3,.973,.317,steel)
    d.box(x,4.59,-3,1.45,1.31,1.433,white)
    d.box(x,4.792,-2.291,1.268,.452,.049,glass)
    d.box(x,5.322,-3,1.643,.134,1.61,yellow)
    d.frame(x,5.4,-3,0,0,x<0?-.403:.504,()=>{
      for(const side of signs){
        for(let j=0;j<7;j++){
          d.beam([side*.302,j,0],[side*.302,j+1,0],.084,steel)
          d.beam([side*.302,j,0],[-side*.302,j+1,0],.045,grey)
        }
      }
      d.box(0,7,0,.786,.261,.61,yellow)
    })
    const point=x+(x<0?2.746:-3.381)
    d.path([[x,5.12,-3],[x+1,8.08,-3],[point,11.54,-3],[point,7.39,-3]],graphite,.034)
    d.box(point,7.3,-3,.21,.302,.21,yellow)
  }
  const random=rand(822)
  for(let i=0;i<36;i++){
    const x=1.77*(i%18)-15,z=-4-(i>17?1:0)
    const h=.61+random()*1.28
    d.box(x,1+h/2,z,1.6,h,1,random()>.83?yellow:silver)
    slats(d,x,1+h/2,z+.51,1.47,h*.95,10,fog)
  }
}
export function voyage(height,cut){
  const group=new T.Group(),d=new Drawing(),water=tide(cut),ship=steamer()
  dock(d,cut)
  group.add(water.model,d.finish(),ship)
  const smoke=[]
  for(const x of [-.66,1.92])for(let i=0;i<10;i++){
    const m=new T.Mesh(new T.IcosahedronGeometry(1,1),new T.MeshBasicMaterial({color:0x81909a,transparent:true,opacity:.1,depthWrite:false}))
    group.add(m)
    smoke.push({m,x,i})
  }
  return {group,moving:[ship],anchors:[[-6.73,9,2],[1.89,7.1,2],[9,5,-3]],
    update(t){
      water.move(t)
      ship.position.set(-.482+.409*sin(t*.32),harbor.water+.074*sin(t*1.13),1.725)
      ship.rotation.x=.012*sin(t*1.31)
      ship.rotation.z=.006*cos(t)
      for(const {m,x,i} of smoke){
        const u=(t*.187+i*.1)%1
        m.position.set(x+ship.position.x+u*u*5.69,7.48+u*3.46,1.73+.475*sin(i+u))
        m.scale.setScalar(.313+.973*u)
        m.material.opacity=.142*(1-u)
      }
    }}
}
// 广场正面留空，山路沿三侧升起。山脊及松林与台阶分开，剖层时只显示台地。
function ridges(d,height){
  const random=rand(377)
  const peak=(a,w)=>Math.exp(-((a/w)**2))
  const ring=(a,r,h)=>[sin(a)*r,h,-cos(a)*r]
  let prev
  for(let i=0;i<=185;i++){
    const a=-1.913+i*.0207,edge=Math.min(1,i/23,(185-i)/23)
    const mass=peak(a+.95,.31)*3.33+peak(a-.23,.41)*3.16+peak(a-1.1,.27)*4.24
    const noise=1.15*sin(a*10)+.69*cos(a*18)+.34*sin(a*43)+.26*cos(a*31)
    const row=[]
    for(let j=0;j<=35;j++){
      const t=j/35,r=8.24+16.3*t+.31*random()+cos(a*4-.87)*1.42
      const ridge=peak(t-.624-.046*sin(a*11),.367)
      const fold=sin(a*39-t*3)+.54*cos(a*68+t*5)+.39*sin(a*113+t*7)
      const y=-.56+edge*(ridge*(8.86+mass+noise*.85+.401*fold+.215*random())+1.28*sin(t*PI))
      const p=ring(a,r,y)
      // 压入实测地表，让山脊外沿在各个相机角度都与原地形相接。
      const blend=Math.min(1,edge*1.75,j/4,(35-j)/4)
      if(blend<1)p[1]=y*blend+(height(p[0],p[2])-.42)*(1-blend)
      row.push(p)
      if(j&&prev){
        const c=y>9.75?chalk:y>7?fog:silver
        d.face([prev[j-1],row[j-1],row[j]],c)
        d.face([prev[j-1],row[j],prev[j]],c)
      }
    }
    prev=row
  }
  for(let i=0;i<79;i++){
    const a=-1.76+3.58*i/78,r=8.34+random()*3.13
    const [x,,z]=ring(a,r,0)
    const y=Math.min(2.94,Math.max(.37,height(x,z)||0))
    fir(d,x,y-.25,z,2.38+2.15*random()+2.38*Math.abs(sin(a)))
  }
}

export function memorial(height,cut){
  const group=new T.Group()
  const plaza=new Drawing()
  for(let k=0;k<5;k++){
    block(plaza,0,4.78+.161*k,.08,10.94-k*.64,.164,6.64-k*.19,.381,k===1?steel:chalk,k===3?silver:fog)
  }
  block(plaza,0,-.27,.041,10.56,5.067,6.597,.37,silver)
  for(const s of signs)for(let j=0;j<4;j++){
    const x=s*(3.382+.494*j)
    plaza.box(x,2.619,3.357,.39,4.343,.118,grey)
    plaza.box(x,2.614,3.426,.31,4.16,.108,white)
  }
  block(plaza,0,-.3,4.388,6.49,2.856,3.153,.106,fog,silver)
  if(!cut)for(let i=0;i<13;i++){
    const y=2.514-i*.216,z=5.923+i*.278
    const bottom=Math.min(-.32,height(-3,z),height(0,z),height(3,z))-1.3
    plaza.box(0,(y+bottom)/2,z,6.47,y-bottom,.282,fog)
    plaza.box(0,y,z,6.63,.094,.292,i===0?silver:chalk)
    for(const s of signs)plaza.box(s*3.085,y+.157,z,.373,.486,.292,silver)
  }
  for(let j=0;j<12;j++){
    const z=2.746+j*.264,y=5.501-j*.241
    plaza.box(0,y,z,6.162,.318,.273,white)
    plaza.box(0,(y+1.25)/2-.148,z,6.49,y-1.25,.278,fog)
    for(const s of signs){
      plaza.box(s*3.085,y+.126,z,.37,.62,.272,silver)
      plaza.box(s*3.085,y+.451,z,.409,.067,.279,white)
    }
  }
  for(const [y,w,h,l,c] of [[5.56,5.97,.162,4.53,steel],[5.72,5.67,.21,4.3,fog],
    [5.93,5.45,.096,4.13,grey],[6.026,5.27,.777,4.02,white],[6.803,5.38,.153,4.163,grey],[6.956,5.53,.126,4.294,white],
    [7.082,5.234,.076,4.014,yellow],[7.158,5.123,.172,3.892,white],[7.33,4.67,.157,3.768,steel]]){
    block(plaza,0,y,.114,w,h,l,.16,c)
  }
  for(const s of signs){
    for(let j=0;j<8;j++){
      const x=s*(.176+j*.307)
      plaza.box(x,6.413,2.129,.233,.357,.043,silver)
      plaza.box(x,6.406,2.156,.155,.256,.033,white)
      plaza.box(x,6.408,2.18,.077,.131,.03,grey)
    }
    for(let j=0;j<5;j++){
      const z=.79-j*.915
      plaza.box(4.29*s,5.726,z,.309,.894,.313,chalk)
      plaza.box(4.29*s,6.128,z,.451,.094,.433,grey)
      plaza.column(4.29*s,6.29,z,.164,.263,white,8,.127)
      if(j<4)plaza.box(4.29*s,5.805,z-.473,.155,.156,.809,silver)
    }
  }
  if(!cut)ridges(plaza,height)
  const person=sculpture()
  person.position.set(0,7.484,.061)
  group.add(plaza.finish(),person)
  return {group,moving:[],anchors:[[-2.04,12.44,1.27],[.03,16.51,.721],[1.98,13.8,0]],update(){}}
}
function fir(d,x,y,z,size){
  d.column(x,y+.32*size,z,.028*size,size*.72,steel,7,.58)
  for(let j=0;j<35;j++){
    const a=j*2.4,t=j/35,h=y+size*(.234+t*.651)
    const spread=(.188-t*.125)*size
    d.column(x+spread*cos(a)*.564,h,z+spread*sin(a)*.564,spread*.416,spread*.94,j%2?silver:grey,5,.04,.86*cos(a),0,.86*sin(a))
  }
  for(let j=0;j<6;j++)d.column(x,y+size*(.343+j*.101),z,size*(.162-j*.016),size*.329,j%2?silver:grey,8,.047,0,j*.38)
}

// 窗洞按同一条拱线逐圈向里收进，窗台、石框、窗棂和玻璃分别落在不同深度。
function lancet(d,x,y,z,w,h,lit=false,pointed=false){
  const t=w*.5
  const glassLine=(pad,depth)=>{
    const r=t-pad,b=h-t*(pointed?1.59:1)
    const a=[[x-r,y+pad,z+depth],[x+r,y+pad,z+depth]]
    for(let i=0;i<=10;i++){
      const theta=i*PI/10
      const arch=pointed?sin(theta)*(1.59-.62*Math.abs(cos(theta))):sin(theta)
      a.push([x+r*cos(theta),y+b+r*arch,z+depth])
    }
    return a
  }
  const outer=glassLine(-.043,.037),inner=glassLine(0,.065)
  d.face(inner,lit?yellow:glass)
  for(let i=1;i<outer.length;i++){
    d.face([outer[i-1],outer[i],inner[i],inner[i-1]],i%3?silver:fog)
  }
  d.box(x,y,z+.043,w+.168,.084,.171,chalk)
  d.box(x,y+h*.55,z+.089,w,.045,.046,lit?steel:grey)
  if(w>.55){
    d.box(x,y+h*.437,z+.104,.056,h*.856,.049,fog)
    for(const s of signs)d.beam([x,y+h*.681,z+.105],[x+w*.291*s,y+h*.873,z+.105],.037,silver)
  }
}
function rampart(d,x,z,w,l,b,y,h){
  const cap=(y,t,k,c)=>block(d,x,y,z,w+k,t,l+k,b+k*.28,c)
  cap(y,.216,.182,fog)
  cap(y+.212,h-.207,.014,chalk)
  cap(y+h-.08,.107,.134,silver)
  for(let i=0;i<4;i++)d.frame(x,y+h,z,0,PI*.5*i,0,()=>{
    const u=i%2?l:w,v=i%2?w:l
    const count=Math.max(2,Math.round((u-b*2)/.45))
    for(let j=0;j<=count;j++){
      const xx=(j/count-.5)*(u-2*b)
      d.box(xx,.177,v*.5-.084,.207,.359,.237,white)
      d.box(xx,.352,v*.5-.084,.233,.042,.256,silver)
    }
    if(b>.24)d.box(u*.5-b*.58,.177,v*.5-b*.59,.224,.36,.262,white,0,PI*.25)
  })
}
function hotelBay(d,x,z,lit){
  d.frame(x,0,z,0,0,0,()=>{
    const w=1.506,l=1.705,b=.325
    block(d,0,0,0,w,6.795,l,b,white)
    for(const [y,k,h,c] of [[0,.311,.166,grey],[.166,.167,.18,fog],[.346,.052,.079,silver],
      [2.436,.074,.067,grey],[2.508,.171,.093,white],[3.295,.057,.093,silver],[4.922,.088,.081,grey],
      [5.006,.146,.069,white],[6.616,.085,.041,graphite]]){
      block(d,0,y,0,w+k,h,l+k,b+k*.27,c)
    }
    rampart(d,0,0,w,l,b,6.698,.444)
    for(const s of signs){
      lancet(d,s*.206,.547,l*.5,.278,1.748,false,true)
      lancet(d,s*.206,3.48,l*.5,.281,1.23,lit&&s<0)
      lancet(d,s*.206,5.24,l*.5,.281,1.206)
      d.box(s*.194,2.947,l*.5+.021,.286,.508,.043,silver)
      d.box(s*.194,2.947,l*.5+.048,.238,.443,.032,white)
      d.frame(s*(w-b)*.5,0,(l-b)*.5,0,s*PI/4,0,()=>{
        for(const [y,h] of [[.563,1.71],[3.52,1.19],[5.22,1.26]])lancet(d,0,y,.006,.223,h)
      })
      d.frame(s*w*.5,0,0,0,s*PI/2,0,()=>{
        for(const [y,h] of [[.563,1.71],[3.51,1.19],[5.22,1.26]])lancet(d,0,y,.005,.401,h)
      })
    }
  })
}
function spire(d,x,z){
  d.frame(x,0,z,0,0,0,()=>{
    block(d,0,6.69,0,2.678,1.31,2.557,.083,chalk)
    block(d,0,7.97,0,2.994,.136,2.943,.076,steel)
    block(d,0,8.099,0,3.141,.128,3.081,.094,white)
    for(const [a,b,y,h] of [[2.443,1.401,8.163,1.483],[1.401,.948,9.646,1.252]]){
      d.solid(rectangle(0,y,0,a,a),rectangle(0,y+h,0,b,b),steel)
      for(const s of signs)for(const j of signs)d.beam([a*.5*s,y,a*.5*j],[b*.5*s,y+h,b*.5*j],.069,silver)
      for(let j=1;j<8;j++){
        const t=j/8,r=(a+(b-a)*t)/2
        for(const s of signs)d.line([-r,y+h*t,(r+.008)*s],[r,y+h*t,(r+.008)*s],graphite)
      }
    }
    block(d,0,10.894,0,1.014,.088,1.014,.045,graphite)
    for(let j=0;j<4;j++)d.frame(0,0,0,0,j*PI/2,0,()=>{
      for(const u of [-.87,-.434,.434,.87])lancet(d,u,7.048,j%2?1.344:1.284,.346,.767,j===0)
      d.box(0,8.446,1.25,2.554,.436,.15,white)
      for(const i of [-1,0,1]){
        for(let a=0;a<3;a++)d.box(i*1.141,8.69+a*.095,1.251,.607-.156*a,.115,.156,white)
        d.box(.451*i,11.172,.454,.043,.41,.041,graphite)
      }
      d.box(0,11.224,.454,.936,.039,.044,steel)
      d.frame(0,9.414,.821,-.313,0,0,()=>lancet(d,0,0,0,.252,.548,false,true))
    })
    d.column(0,11.339,0,.051,.814,yellow,8)
  })
}
function manor(){
  const d=new Drawing()
  const facade=1.66
  block(d,-.145,0,-.421,12.013,5.392,4.16,.135,white)
  for(const [y,h,t,c] of [[.013,.161,.4,steel],[.174,.181,.205,silver],[.372,.123,.178,fog],[2.42,.053,.123,grey],
    [3.845,.038,.062,silver],[5.267,.127,.24,grey],[5.394,.131,.434,white]]){
    block(d,-.145,y,-.421,12.013+t,h,4.16+t,.134+t*.08,c)
  }
  // 主楼前后坡与侧山墙。
  const eave=5.528,ridge=7.029
  for(const s of signs){
    const z=-.421+s*2.27
    d.face([[-6.41,eave,z],[6.123,eave,z],[6.123,ridge,-.421],[-6.41,ridge,-.421]],steel,s<0)
    d.beam([-6.41,eave,z],[6.123,eave,z],.087,graphite)
    for(let i=0;i<=55;i++){
      const x=-6.4+i*.2271
      d.beam([x,eave+.01,z],[x,ridge+.01,-.421],.026,i%8===0?silver:grey)
    }
    for(let i=1;i<9;i++){
      const a=i/9,y=eave+(ridge-eave)*a+.01
      d.line([-6.4,y,z-2.27*a*s],[6.123,y,z-2.27*a*s],graphite)
    }
  }
  d.box(-.145,ridge,-.421,12.67,.117,.19,silver)
  for(const x of [-6.157,5.864]){
    d.frame(x,0,-.421,0,x>0?PI/2:-PI/2,0,()=>{
      d.face([[-2.083,5.384,0],[2.083,5.384,0],[0,7.029,0]],fog)
      for(const u of [-1.15,0,1.15]){
        for(const y of [.621,2.729,4.11])lancet(d,u,y,.002,.543,y<1?1.517:1.033,false,y<1)
      }
      lancet(d,0,5.6,0,.522,.978)
    })
  }
  for(let j=0;j<2;j++)d.frame(-.145,0,-.421,0,j*PI,0,()=>{
    for(const x of (j?[-5.1,-3.7,-2.3,-.9,.9,2.3,3.7,5.1]:[-5.475,-2.011,-.869,3.913,4.872])){
      const w=x< -5?.471:.752
      lancet(d,x,.653,2.083,w,1.596,x===3.913,true)
      for(const y of [2.696,4.066])for(const s of signs){
        lancet(d,x+s*w*.258,y,2.084,w*.392,1.041,y>4&&x===-2.011)
      }
    }
  })
  hotelBay(d,-4.617,1.833,false)
  hotelBay(d,-3.332,1.833,true)
  hotelBay(d,5.553,1.833,false)
  spire(d,-.882,-.653)
  // 门廊偏离主塔轴线，正立面山花、凸窗和拱门逐级前出。
  d.frame(1.604,0,facade,0,0,0,()=>{
    d.box(0,2.747,.129,3.266,5.49,.442,chalk)
    for(const s of signs){
      d.face([[0,5.382,.353],[1.583*s,5.382,.353],[0,7.238,.353]],white,s<0)
      d.face([[1.584*s,5.498,.417],[1.584*s,5.498,-1.944],[0,7.323,-1.944],[0,7.323,.417]],steel,s<0)
      d.beam([0,7.359,.47],[s*1.673,5.479,.47],.155,white)
      d.beam([0,7.462,.49],[s*1.675,5.585,.49],.064,grey)
      d.box(1.651*s,2.826,.358,.166,5.62,.225,silver)
      d.box(1.651*s,5.7,.368,.224,.126,.275,white)
      d.box(1.651*s,5.874,.379,.086,.248,.09,steel)
      lancet(d,.184*s,5.392,.373,.278,1.023)
    }
    d.column(0,7.36,.548,.068,1.57,grey,12)
    d.column(0,7.884,.548,.101,.356,yellow,10,.2)
    block(d,0,.001,.758,2.205,4.258,1.266,.342,white)
    for(const [y,h,k,c] of [[0,.221,.27,grey],[.221,.18,.139,fog],[1.893,.105,.128,silver],[2.545,.071,.099,grey]]){
      block(d,0,y,.758,2.205+k,h,1.266+k,.351,c)
    }
    rampart(d,0,.758,2.205,1.266,.342,3.962,.269)
    for(let i=-2;i<=2;i++)lancet(d,i*.28,2.739,1.41,.172,1.06,i===1||i===0)
    for(const s of signs)d.frame(s*.932,0,1.22,0,s*PI/4,0,()=>{
      lancet(d,0,.45,.011,.25,1.167)
      lancet(d,0,2.714,.011,.25,1.075)
    })
    lancet(d,0,.04,1.441,.986,1.582)
    d.box(0,.607,1.564,.904,1.147,.062,graphite)
    for(let j=-4;j<=4;j++)d.box(j*.099,.629,1.604,.021,1.071,.018,j?steel:grey)
    for(let i=0;i<15;i++){
      const a=(i+.5)*PI/15
      d.box(.59*cos(a),1.11+.59*sin(a),1.537,.156,.114,.236,i===7?yellow:fog,0,0,a)
    }
    for(const s of signs){
      d.box(.598*s,.574,1.534,.156,1.117,.228,fog)
      d.box(.59*s,1.099,1.548,.231,.057,.261,grey)
      d.box(.755*s,1.141,1.572,.106,.246,.143,yellow)
    }
    // 一个人形剪影标出入口尺度。
    d.column(.055,.354,1.706,.075,.516,ink,10,.846)
    circle(d,.055,.661,1.704,.069,.09,ink)
  })
  return d.finish()
}
export function hotel(height,cut){
  const group=new T.Group(),d=new Drawing(),rng=rand(661),water=tide(cut,true)
  const house=manor()
  house.position.y=2.112
  const coast=[]
  for(let i=0;i<58;i++){
    const a=i*2*PI/58,k=.94+.06*rng()
    const u=Math.sign(sin(a))*Math.abs(sin(a))**.68,v=Math.sign(cos(a))*Math.abs(cos(a))**.7
    coast.push([-.16+7.783*k*u,4.372*k*v])
  }
  const rim=(y,k)=>coast.map(([x,z])=>[x*k,y,z*k])
  d.solid(rim(.87,1.053),rim(1.867,1),grey,steel)
  d.solid(rim(1.863,1),rim(2.112,.968),chalk,silver)
  for(let i=0;i<58;i++){
    const [x,z]=coast[i],[nx,nz]=coast[(i+1)%58]
    if(z>3.4&&x>-.62&&x<3.41)continue
    const angle=-Math.atan2(nz-z,nx-x)
    for(let j=0;j<3;j++){
      const k=1.024-.02*j
      d.box(k*(x+nx)/2,1.304+.233*j,k*(z+nz)/2,Math.hypot(x-nx,z-nz)*1.005,.216,.203,rng()<.29?grey:silver,0,angle)
    }
    const r=rng()*.408+.093
    d.column(x*1.041,1.331,z*1.054,r,r*1.614,i%3?grey:silver,5,.625,rng()-.5,angle,.302)
  }
  for(let j=0;j<7;j++){
    const w=2.016+.036*j
    d.box(1.604,2.027-.135*j,3.38+.217*j,w,.173,.228,white)
    for(const s of signs)d.box(1.604+w*s*.5,2.065-.135*j,3.38+.217*j,.11,.297,.228,grey)
  }
  if(!cut)for(let i=0;i<54;i++){
    const s=i%2?1:-1,x=s*(8.442+12.6*rng()),z=-3.2-9.239*rng()
    const size=1.61+rng()*4.316
    d.column(x,1.21,z,.915+rng()*.4,.586,grey,7,.714)
    fir(d,x,1.48,z,size)
  }
  for(const [x,z,h] of [[-6.56,-1.44,3.424],[6.304,-1.458,3.1],[6.761,.164,2.461],[-6.818,-.601,1.841]])fir(d,x,2.049,z,h)
  const boat=new Drawing()
  const shape=(y,r)=>[[-1.14,0],[-.78,.313],[.75,.313],[1.19,0],[.75,-.313],[-.78,-.313]].map(([x,z])=>[x*r,y,z*r])
  boat.solid(shape(-.092,.75),shape(.216,1),grey,graphite)
  boat.solid(shape(.216,1),shape(.254,1),ink,yellow)
  for(const x of [-.536,0,.536])boat.box(x,.265,0,.096,.054,.546,grey)
  boat.beam([-.302,.376,0],[.231,.012,.697],.052,white)
  const tender=boat.finish()
  group.add(house,d.finish(),water.model,tender)
  return {group,moving:[tender],anchors:[[-4.62,9.624,2.34],[-.883,13.623,-.65],[1.604,3.216,3.213]],
    update(t){
      water.move(t)
      tender.position.set(-1.55+.138*sin(.46*t),1.257+.022*sin(1.49*t),cut?4.59:5.017)
      tender.rotation.set(.054*cos(t),-.27+.058*sin(.42*t),.029*sin(t*1.534))
    }}
}
