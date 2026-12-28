import {originalIngredients} from './knowledge-data.js';
import {nationwideArchives} from './nationwide-archives.js';
import {additionalArchives} from './food-library.js';
import {stepSegments} from './step-segments.js';
// 展示档案：教学环节为通用观察提纲，尚未经过传承人实地口述确认。
export const archives = [
  {
    id: 'lanzhou', name: '兰州牛肉面制作技艺', short: '兰州拉面', region: '甘肃', city: '兰州', area: '西北', cuisine: '西北风味', category: '面食制艺', status: '国家级非遗',
    reference: {title:'传统面食制作技艺（兰州牛肉面制作技艺） · Ⅷ-160 · 2021年', url:'https://www.ihchina.cn/project_details/23794.html'},
    image: 'lanzhou', images: ['lanzhou','shanghai-noodle'], videos: ['lamian-video','lamian-cctv','dough-video'], description: '面团在掌间反复抻拉与对折，从粗条变作细长而均匀的面丝。手感、节奏与力度共同决定成形效果。',
    background: '兰州地处黄河流域，麦作与牛羊肉饮食在此相遇。当地牛肉面文化以面条制作、汤底和配料为核心，存在多种面型。2021年，兰州牛肉面制作技艺进入第五批国家级非物质文化遗产代表性项目名录的扩展项目。',
    skills: ['面团延展性','抻拉与对折','均匀受力','面型控制'],
    steps: [
      {name:'和面与饧面', action:'将面粉与水充分混合，揉至面团连贯，静置让面筋松弛。', key:'按压回弹、表面光滑、拉伸阻力', judgment:'取小块试抻，面团能延伸且不易撕裂。', issue:'面团干硬或一抻就断时，需检查水分和饧面状态。', media:'lanzhou'},
      {name:'溜条整理', action:'双手交替抻长和回折面团，整理成粗细一致的面条坯。', key:'双手同步、面条坯长度与厚度一致', judgment:'拉伸时条体匀整，局部没有明显颈缩。', issue:'粗细不匀时重新整理面坯，避免只在最细处继续牵拉。', media:'lanzhou'},
      {name:'抻拉出扣', action:'双手持面两端横向拉长，对折后再次均匀抻拉。', key:'双臂开合、折叠、均匀用力', judgment:'面丝逐次增加，粗细大体一致，分丝清楚。', issue:'粘连或断条时降低拉伸速度，检查台面与面团状态。', media:'lamian-video'},
      {name:'下锅与出面', action:'将成形面条散开入锅，轻轻拨动使其分离，观察熟化状态。', key:'投放方向、分散动作、熟化观察', judgment:'面条均匀舒展，无明显生硬面芯。', issue:'面条结团时检查投料方式与锅内水量。', media:'lamian-cctv'}
    ]
  },
  {
    id:'duck', name:'全聚德挂炉烤鸭技艺', short:'北京挂炉烤鸭', region:'北京', city:'北京', area:'华北', cuisine:'京菜', category:'火候烹调', status:'国家级非遗',
    reference:{title:'烤鸭技艺（全聚德挂炉烤鸭技艺） · Ⅷ-167 · 2008年', url:'https://www.ihchina.cn/project_details/14657'},
    image:'duck-roasting', images:['duck-roasting','duck-carving','duck-reference'], videos:['duck-cctv'], description:'从制坯、晾皮到挂炉烤炙与片鸭，火候、色泽判断和刀工串联起一套完整的技艺。',
    background:'北京烤鸭在长期餐饮发展中形成挂炉与焖炉等不同制作流派。全聚德挂炉烤鸭技艺于2008年列入第二批国家级非物质文化遗产名录。档案关注公开记录中的烤炙与片制操作。',
    skills:['鸭坯完整性','烤制色泽','挂炉火候','片制刀法'],
    steps:[
      {name:'制坯与晾皮', action:'完成鸭坯整理、上色等前处理，晾至皮表状态适于入炉。', key:'皮面完整、表面水分状态', judgment:'表面干爽且色泽较均匀。', issue:'皮表局部积液或破损会影响后续着色。', media:'duck-cctv'},
      {name:'挂炉烤炙', action:'在挂炉中悬挂鸭坯，照看受热位置与烤炙进程。', key:'观察热源、转动与受热分布', judgment:'皮面逐步着色，观察局部颜色与出油变化。', issue:'局部上色过快时需要调整受热位置。', media:'duck-roasting'},
      {name:'出炉判断', action:'结合色泽、质地与熟化情况判断出炉时机。', key:'皮色、出油、熟化确认', judgment:'受热均匀并经规范方式确认熟度。', issue:'仅凭表面颜色无法判断内部是否熟透。', media:'duck-cctv'},
      {name:'片鸭成形', action:'稳定鸭身，持刀顺着部位分片，处理皮肉层次。', key:'持刀角度、片厚、皮肉连续性', judgment:'片面完整、厚薄相近，具有清楚的层次。', issue:'肉片破碎时检查刀刃与走刀角度。', media:'duck-carving'}
    ]
  },
  {
    id:'xiaolong', name:'南翔小笼馒头制作技艺', short:'南翔小笼', region:'上海', city:'嘉定·南翔', area:'华东', cuisine:'本帮菜', category:'面点塑形', status:'国家级非遗',
    reference:{title:'传统面食制作技艺（南翔小笼馒头制作技艺） · Ⅷ-160 · 2014年', url:'https://www.ihchina.cn/Article/Index/detail?id=14647'},
    image:'xiaolong', images:['xiaolong'], videos:['bao-cctv','dough-video','fold-video'], description:'以薄皮、饱满汤汁和精细褶皱为特色，制皮、包制、收口与蒸制之间讲究配合。',
    background:'这项技艺发源于上海嘉定南翔镇，体现江南面点对尺度、形态与口感的细致讲究。2014年入选第四批国家级非物质文化遗产代表性项目名录扩展项目。现场照片摄于东京南翔馒头店门店。',
    skills:['擀皮厚薄','指尖捏褶','收口密合','蒸制状态'],
    steps:[
      {name:'面皮制胚', action:'揉面、分剂并将剂子擀为适于包馅的圆皮。', key:'指掌力度、边缘厚薄', judgment:'皮张有韧性，边缘能够自然收褶。', issue:'边缘过厚易在收口处叠积面皮。', media:'xiaolong'},
      {name:'制馅与包馅', action:'按适当比例整理馅料和汤冻，置于面皮中央。', key:'馅量控制、皮面留边', judgment:'皮边有足够余量，馅料集中。', issue:'馅料沾到皮边会影响封口。', media:'bao-cctv'},
      {name:'捏褶收口', action:'一手托住坯体，另一手循周边连续捏褶并收拢。', key:'捏、提、转、合的指尖配合', judgment:'褶皱分布均匀，收口紧实且坯体不破。', issue:'皮张撕裂时检查厚薄、牵拉力度和馅量。', media:'xiaolong'},
      {name:'上笼蒸制', action:'按坯体大小与笼屉状态安排蒸制，观察熟化。', key:'摆放间距、蒸汽、皮面状态', judgment:'馒头形态稳定，馅料熟化，皮面无明显破漏。', issue:'蒸制不足或收口不严会影响成品。', media:'bao-cctv'}
    ]
  },
  {
    id:'knife', name:'山西刀削面', short:'山西刀削面', region:'山西', city:'大同', area:'华北', cuisine:'晋风味', category:'刀工成形', status:'地方技法档案',
    image:'knife', images:['knife'], videos:['knife-cctv'], description:'面坯与削刀配合，连贯削出厚中薄边的面片。落点、角度与速度是观察核心。',
    background:'刀削面广泛见于山西城乡饮食，以削刀取面直接入锅的手法著称。此处记录大同公开照片展现的削面操作。山西省级名录有特定刀削面项目，照片对应项目身份未核实。',
    reference:{title:'山西省级非遗代表性项目扩展名录：大同勾刀削面制作技艺（相关名录）',url:'https://sxgp.gov.cn/xwzx_358/szfwj_1327/202305/P020230522324012088594.pdf#page=4'},
    skills:['压实面坯','削刀角度','落点控制','面片厚薄'],
    steps:[
      {name:'揉制面坯', action:'将面团揉成表面平整的长条坯，静置后复揉。', key:'面坯硬度和整体支撑', judgment:'能被削出连续薄片而不塌陷。', issue:'过软粘刀、过硬容易削断。', media:'knife-cctv'},
      {name:'持坯与持刀', action:'稳定面坯，调整削刀方向并保持刀口与面坯距离。', key:'支撑稳定、持刀姿态', judgment:'面坯不明显晃动，削刀运行路径稳定。', issue:'学习时避免模仿高风险的肩托姿势。', media:'knife'},
      {name:'连续削面', action:'沿面坯表面连续走刀，使削出的面片落入锅中。', key:'刀角、行程、节奏与落点', judgment:'面片中段较厚，边缘较薄，大小相近。', issue:'面片长短不齐时检查削刀行程。', media:'knife'},
      {name:'煮制观察', action:'观察面片舒展和熟化，分批捞取。', key:'锅内空间、煮制状态', judgment:'面片无明显生硬面芯，厚薄处质地协调。', issue:'面片叠粘时减少同时下锅量。', media:'knife-cctv'}
    ]
  },
  {
    id:'wok', name:'中式炒制技法', short:'中式炒制', region:'通用', city:'多地', area:'跨地域', cuisine:'中式通用', category:'火候烹调', status:'通用烹饪技法',
    image:'wok-photo', images:['wok-photo','wok-reference'], videos:['wok-video','wok-pexels'], description:'观察炒锅中的食材变化，从投料到翻动与收汁，记录火候控制及状态判断。',
    background:'炒制广泛存在于中餐烹饪中。食材形态、锅具、投料先后与热量传递共同影响质地。本档案使用公开的西兰花牛肉炒制影像作学习参考，锅具照片摄于深圳的另一制作场景。',
    skills:['锅具预热','投料顺序','翻动与受热','汁液状态'],
    steps:[
      {name:'备料与预热', action:'预先准备食材、调味与工具，观察锅具热状态。', key:'切配均匀、沥水、温度控制', judgment:'食材大小适于同步受热，锅内无多余积水。', issue:'表面水分过多会让热油飞溅。', media:'wok-video'},
      {name:'投料与初炒', action:'根据食材熟化差异分次投入锅中，及时拨散。', key:'投料节奏、食材接触锅面', judgment:'食材逐步改变色泽，锅内热状态稳定。', issue:'一次投料过多可能降低锅温。', media:'wok-video'},
      {name:'翻动与调味', action:'用锅铲翻动食材，使其均匀接触锅面并融合调味。', key:'拨、翻、推与观察汁液', judgment:'食材受热分布均匀，汤汁附着适当。', issue:'过度翻动易破坏易碎食材形态。', media:'wok-video'},
      {name:'收汁与装盘', action:'观察熟化、汁液浓度与食材质地，适时离火。', key:'终点判断、离火时机', judgment:'汁液能附着食材，确认肉类熟透。', issue:'长时间高温可能影响爽脆质地。', media:'wok-video'}
    ]
  },
  {
    id:'peng', name:'彭州面食挤压成形', short:'彭州面食', region:'四川', city:'成都·彭州', area:'西南', cuisine:'川味面食', category:'面食制艺', status:'地方技法档案',
    image:'peng-video', images:['noodle-yunnan'], videos:['peng-video'], description:'从彭州真实制作影像观察面食挤压过程，关注面料状态、孔口成形和连续出条。',
    background:'四川饮食文化中的面食制作方式多样。2010年在彭州拍摄的公开影像记录了面条挤压成形，具体品种与师承尚无可靠材料，故按可观察工序建立档案。',
    skills:['面料状态','施力与挤压','孔口成形','出条连续性'],
    steps:[
      {name:'装置与面料观察', action:'观察影像中成形设备和面料处理方式。', key:'装料口、成形孔与作业位置', judgment:'辨认工具结构与材料进入路径。', issue:'公开短片未展示完整备料，配方细节待征集。', media:'peng-video'},
      {name:'施力成形', action:'观察操作者向成形装置施力，面条从孔口连续挤出。', key:'受力方向、施力节奏、面条状态', judgment:'面条连续出条，粗细与孔口形状对应。', issue:'影像未提供可测量压力数据。', media:'peng-video'},
      {name:'出条与承接', action:'关注挤出面条的落点和承接过程。', key:'出条方向、承接位置', judgment:'辨认面条的连续性与相互分离情况。', issue:'完整的后续处理未被记录。', media:'peng-video'}
    ]
  },
  {
    id:'mapo', name:'川菜烧制技法 · 麻婆豆腐', short:'麻婆豆腐烧制', region:'四川', city:'成都（菜式文化）', area:'西南', cuisine:'川菜', category:'火候烹调', status:'地方技法档案',
    image:'mapo', images:['mapo','mapo-pexels'], videos:['mapo-video','sichuan-cctv'], description:'以豆腐烧制为例，观察香味释放、轻推入味、分次勾芡与成品状态。',
    background:'麻婆豆腐是四川饮食文化中有代表性的菜式。此档案以公开的家常制作影像研究烧制与勾芡的手法，并记录成品照片。名录身份与具体传承体系需另行核实。',
    skills:['刀切豆腐','炒香底料','轻推入味','勾芡附着'],
    steps:[
      {name:'切配与预处理', action:'将豆腐切成近似大小的块，按教学影像进行预处理。', key:'切块齐整、动作轻稳', judgment:'豆腐边缘完整、大小较均。', issue:'大力挤压或粗暴翻动容易破碎。', media:'mapo-video'},
      {name:'底料炒香', action:'炒制肉末与调味底料，关注香气、色泽及油脂状态。', key:'煸炒、火候、香味释放', judgment:'底料逐渐融合且无明显焦糊。', issue:'底料焦化会影响整体风味。', media:'mapo-video'},
      {name:'烧制入味', action:'将处理好的豆腐加入烧汁，轻推使其均匀浸润。', key:'轻推、保持形态、汤汁流动', judgment:'豆腐块整体完整，与汤汁充分接触。', issue:'大幅翻炒会加重破碎。', media:'mapo-video'},
      {name:'勾芡与出锅', action:'观察汤汁浓度，逐步调整芡汁并完成出锅。', key:'少量分次、汁液附着、撒料', judgment:'汁液能薄薄包裹豆腐，成品层次清楚。', issue:'芡汁过厚会使质地显得黏重。', media:'mapo'}
    ]
  }
  ,...additionalArchives,...nationwideArchives
];

for(const a of archives){
  if(originalIngredients[a.id]){a.ingredients=originalIngredients[a.id][0];a.tools=originalIngredients[a.id][1];}
  const clips=a.steps.map((s,i)=>stepSegments(a,i)[0]?.media);
  a.fullVideo=clips.find(Boolean)||'';
  a.videos=clips.filter(Boolean);
  for(const [i,s] of a.steps.entries())s.media=clips[i]||'';
}
export const categories = ['面食制艺','刀工成形','面点塑形','火候烹调'];
export const regions = [...new Set(archives.map(archive=>archive.region))];
export const areas = [
  {name:'西北',subtitle:'面与麦的传统',regions:['陕西','甘肃','青海','宁夏','新疆'],image:'roujiamo-photo'},
  {name:'华北',subtitle:'刀工、炉火与市井小吃',regions:['北京','天津','河北','山西','内蒙古'],image:'jianbing-photo'},
  {name:'东北',subtitle:'鲜香暖食与手工面点',regions:['辽宁','吉林','黑龙江'],image:'guobaorou-photo'},
  {name:'华东',subtitle:'江南精作与多样地方风味',regions:['上海','江苏','浙江','安徽','福建','江西','山东','台湾'],image:'dongpo-photo'},
  {name:'华中',subtitle:'汤食、麦面与鲜辣风味',regions:['河南','湖北','湖南'],image:'reganmian-photo'},
  {name:'华南',subtitle:'岭南茶点与沿海饮食',regions:['广东','广西','海南','香港','澳门'],image:'changfen-photo'},
  {name:'西南',subtitle:'米面、高原与川渝风味',regions:['四川','云南','重庆','贵州','西藏'],image:'kungpao-photo'},
  {name:'跨地域',subtitle:'共享的生活与节令技艺',regions:['通用'],image:'dumpling-photo'}
];

