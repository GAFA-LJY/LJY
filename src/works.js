// 作品和发布清单共用图像顺序。图名对应上传的设计稿与镜头。
// 按故里、求学、革命、建国排列四种花色，每种依次展示 A、5、K。
const suits=[['hearts','红桃'],['diamonds','方块'],['spades','黑桃'],['clubs','梅花']]
export const cardBack=['tx-back','牌背设计']
export const motifScenes={
  'tx-motif-hearts':['tx-home','孙中山翠亨故居','维桑与梓，必恭敬止。','《诗经·小雅·小弁》'],
  'tx-motif-diamonds':['tx-voyage','远洋轮船 · 赴海外求学','长风破浪会有时，直挂云帆济沧海。','李白《行路难·其一》'],
  'tx-motif-spades':['tx-press','印刷机 · 《民报》创刊','是三大主义皆基本于民。','孙中山《民报发刊词》'],
  'tx-motif-clubs':['tx-rail','铁路 · 筹办全国铁路','大道之行也，天下为公。','《礼记·礼运》']
}
const cardGroups=[
  {slug:'faces',title:'牌面设计',images:[
    ...suits.flatMap(([key,name])=>['A','5','K'].map(rank=>['tx-'+key+'-'+rank.toLowerCase(),name+' '+rank])),
    ['tx-joker-red','大王'],['tx-joker-black','小王']
  ]},
  {slug:'portraits',title:'人物插画',images:[
    ['tx-boy','孙中山 · 发辫少年时期'],['tx-medical','孙中山 · 学医时期'],
    ['tx-youth','孙中山 · 青年时期'],['tx-republic','孙中山 · 革命建国时期']
  ]},
  {slug:'motifs',title:'场景与纹样',images:[
    ['tx-motif-hearts','红桃 A 纹样 · 故里'],['tx-motif-diamonds','方块 A 纹样 · 求学'],
    ['tx-motif-spades','黑桃 A 纹样 · 革命'],['tx-motif-clubs','梅花 A 纹样 · 建国']
  ]},
  {slug:'packaging',title:'包装设计',images:[['tx-box','牌盒设计']]},
  {slug:'display',title:'成品展示',images:[
    ['tx-cover','卡牌全景'],['tx-display-1','牌面组合'],['tx-display-3','牌盒与卡牌']
  ]}
]

export const works = [
  {
    slug: 'wanli',
    title: '万里赴戎机',
    type: '历史题材互动影游',
    summary: '第一次世界大战期间，一群华工远渡重洋，来到欧洲战场。故事从一张招工告示开始。去威海卫应募，还是去青岛？观众的选择决定了主角走上英招线还是法招线。',
    heading: '项目发起人 · 负责人',
    videos: [
      {slug:'clips',id:'enroll',title:'应招'},
      {slug:'clips/loading',id:'loading',title:'装填工作'},
      {slug:'clips/spring',id:'spring',title:'春节'},
      {slug:'clips/wedding',id:'wedding',title:'结婚与结局'},
      {slug:'clips/return',id:'return',title:'回国'}
    ],
    process: '我提出全剧创意，搜集史料，安排团队分工与执行，并独立完成「法招线」全部剧情的撰写和视频生成制作。',
    images: [
      ['wanli-shot-01','码头人群'],
      ['wanli-shot-02','灯下读报'],
      ['wanli-shot-03','招工棚'],
      ['wanli-shot-04','巷中相遇'],
      ['wanli-shot-05','家中话别'],
      ['wanli-shot-06','街巷谈话'],
      ['wanli-shot-07','合同与印泥'],
      ['wanli-shot-08','按下手印'],
      ['wanli-shot-09','停泊的客轮'],
      ['wanli-shot-10','登船前'],
      ['wanli-shot-11','甲板望海'],
      ['wanli-shot-12','低头沉思'],
      ['wanli-shot-13','厂区烟囱'],
      ['wanli-shot-14','厂房外'],
      ['wanli-shot-15','手扶木箱'],
      ['wanli-shot-16','满面尘灰'],
      ['wanli-shot-17','纸上写字'],
      ['wanli-shot-18','营地灯火'],
      ['wanli-shot-19','夜里舞龙'],
      ['wanli-shot-20','火把与人群'],
      ['wanli-shot-21','灯笼下的凝望'],
      ['wanli-shot-22','节庆中的对话'],
      ['wanli-shot-23','人群之外'],
      ['wanli-shot-24','油灯下的双手'],
      ['wanli-shot-25','手中的合影']
    ]
  },
  {
    slug: 'tianxia',
    title: '天下为公',
    type: '孙中山主题文创扑克牌',
    summary: '四种花色串起孙中山的少年求学、奔走革命、起义探索和共和建立。两张王牌分别取材于越秀公园的孙中山雕像和「天下为公」书法。',
    heading: '从史料到牌面',
    process: '团队筛选史料，确定叙事与构图，用 AI 辅助还原历史场景，再逐张校准人物、服饰与纹样，统一整副牌的色调。',
    groups: cardGroups,
    images: [
      ['cards1','天下为公扑克牌设计'],
      ['cards2','主要牌面展示'],
      ['cards3','牌背与包装设计'],
      ['cards4','卡牌组合展示']
    ]
  },
  {
    slug: 'lake',
    title: '锈色之湖',
    type: '跨媒介创作实践 · 课程作业',
    summary: '我以解谜游戏《锈湖》为蓝本，用旧录像带的视角讲述劳拉·范德布姆的故事。她的回忆在湖面与病房之间闪回，坐在身边的医生一瞬间变成了乌鸦。',
    heading: '镜头与剪辑',
    videos: [
      {slug:'clip1',id:'lake-clip1',title:'劳拉的回忆 · 节选'},
      {slug:'clip2',id:'lake-clip2',title:'医生的变形 · 节选'},
      {slug:'clip3',id:'lake-clip3',title:'审讯室 · 节选'}
    ],
    process: '从带有时间码的旧录像，到记者在白门诊所外的现场报道，观众跟着不同来源的影像拼合事件。',
    images: [
      ['lake1','事件引言'],['lake2','湖上的小船'],['lake3','病床前的医生'],
      ['lake4','月亮与窗户'],['lake5','审讯室'],['lake6','房间里的倒影'],
      ['lake7','电视里的身影'],['lake8','新闻连线'],['lake9','白门外的报道']
    ],
    cover: 2
  }
]

export const wanliEdits = [
  ['wanli-workflow','AI 生成工作流 · 从人物到镜头'],
  ['wanli-edit-photo','剪辑时间线 · 手中的合影'],
  ['wanli-edit-alley','剪辑时间线 · 街巷奔跑']
]
export const edits = [
['edit1','剪辑时间线 · 湖面'],['edit2','剪辑时间线 · 审讯'],['edit3','剪辑时间线 · 新闻']
]

export const casts = [
  ['cast1','D · 日常服'],
  ['cast2','D · 工装'],
  ['cast3','D · 正装'],
  ['cast4','F · 日常服'],
  ['cast5','F · 工装'],
  ['cast6','F · 西装'],
  ['cast7','工友 · 日常服'],
  ['cast8','工友 · 西装'],
  ['cast9','D 的母亲'],
  ['cast10','F 的母亲'],
  ['cast11','小妹 A'],
  ['cast12','工厂经理杜邦'],
  ['cast13','留学生'],
  ['cast14','逃工 A · 战损']
]

export const scenes = [
  ['scene1','青岛招工处'],
  ['scene2','一战时期的山东海港'],
  ['scene3','加来兵工厂'],
  ['scene4','加来兵工厂 · 夜间'],
  ['scene5','法国努瓦耶勒华工营地 · 夜晚'],
  ['scene6','华工学习法语的识字班'],
  ['scene7','法国街头'],
  ['scene8','塞纳河畔'],
  ['scene9','营地春节'],
  ['scene10','华工营地 · 春节深夜'],
  ['scene11','战后场景'],
  ['scene12','黄昏']
]
