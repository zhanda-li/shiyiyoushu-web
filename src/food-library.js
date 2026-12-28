// 地域菜式与节令食品观察档案。在未核实名录身份时使用“地方技法档案”。
function archive({id,name,short,region,city,area,cuisine,category,image,description,background,steps,status='地方技法档案',reference,extraImages=[],videos=[]}){
  return {id,name,short,region,city,area,cuisine,category,image,description,background,status,reference,
    images:[image,...extraImages],videos,skills:steps.map(step=>step[0]),
    steps:steps.map(([name,action,key,judgment,issue,media])=>({name,action,key,judgment,issue,media:media||image}))};
}

export const additionalArchives = [
  archive({id:'kungpao',name:'川菜炒制 · 宫保鸡丁',short:'宫保鸡丁',region:'四川',city:'成都（菜式文化）',area:'西南',cuisine:'川菜',category:'火候烹调',image:'kungpao-photo',videos:['wok-pexels','wok-close-video'],description:'以鸡丁、花生与调味汁之间的配合，观察旺火快炒和味汁附着。',background:'宫保鸡丁是川菜中常见的代表菜式，经过不同地区的传播形成多种风味。本档案记录切配、炒制与收汁三类可观察的通用技法。',steps:[
    ['切丁与备料','整理主料和辅料，观察鸡丁和配料的形态及大小。','均匀切配、主辅料区分','形态一致有利于受热均匀。','切配大小差异过大影响成熟节奏。','garlic-video'],
    ['快炒与翻动','观察投料顺序、锅铲拨动及鸡丁表面状态的变化。','火候调整、快速翻动','食材受热均匀，确认肉类熟化。','投料过多可能影响锅温。','wok-pexels'],
    ['调味与成形','观察味汁与鸡丁的附着以及辅料质地。','汁液变化、翻拌','成品汁液适度，辅料保持质感。','过度收汁容易影响口感。','kungpao-photo']]}),
  archive({id:'dimsum',name:'广式茶点 · 蒸制与塑形',short:'广式茶点',region:'广东',city:'广州',area:'华南',cuisine:'粤菜',category:'面点塑形',image:'dimsum-photo',videos:['rolling-video','fold-video','steam-video'],description:'从茶点造型、皮馅配合到竹笼蒸制，探索广式早茶的细致制作。',background:'饮茶与点心是岭南饮食生活的一种重要形式，茶点通过多种蒸制、烤制和炸制工艺呈现多样口感。本档案关注通用蒸制面点手法。',steps:[
    ['制皮与备馅','观察茶点面皮与馅料的细致配合。','制皮、馅料组织','皮坯具有适合包制的延展性。','面皮过薄易破，过厚影响口感。','rolling-video'],
    ['捏合与塑形','练习托胚、包馅与收口动作，辨识不同点心形态。','指尖捏合、塑形','外形完整、收口稳定。','馅料沾边易造成开口。','fold-video'],
    ['上笼与蒸制','观察蒸笼摆放、蒸汽流动和成品表面。','间距、蒸制状态','成品形态稳定，确认熟化状态。','摆放过密易粘连。','steam-video']]}),
  archive({id:'fried-rice',name:'苏式炒饭 · 颗粒与火候',short:'扬州风味炒饭',region:'江苏',city:'扬州（菜式文化）',area:'华东',cuisine:'淮扬风味',category:'火候烹调',image:'friedrice-photo',videos:['rice-wok-video','wok-close-video'],description:'以扬州风味炒饭的配料组织和锅内米粒变化为观察对象。',background:'扬州炒饭是扬州有代表性的饮食名片。此档案以通用中式炒饭影像记录米粒分散与翻动，成品照片用于工艺参考。',steps:[
    ['配料整理','观察饭粒状态和配料切配大小。','配料粒度、饭粒分散','米粒松散，配料形状相对均匀。','湿重米饭会影响炒制质地。','friedrice-photo'],
    ['入锅翻炒','观察锅铲拨散米粒、锅体与食材的运动。','翻动、拨散、受热','饭粒和配料均匀分布。','锅内堆积过多导致翻动困难。','rice-wok-video'],
    ['出锅判断','关注饭粒表面、配料色泽和成品状态。','混合均匀、离火','米粒颗粒清楚，配料熟化。','长时间翻炒可能影响水分。','friedrice-photo']]}),
  archive({id:'braised-pork',name:'江南烧制 · 红烧肉',short:'红烧肉',region:'浙江',city:'江南地区（风味代表）',area:'华东',cuisine:'江南风味',category:'火候烹调',image:'braisedpork-photo',videos:['wok-close-video'],description:'观察肉块形态、烧汁颜色和焖煮后的质地变化。',background:'红烧类菜式在中国多地均有流传，江南饮食中常可见酱色鲜亮、汁液浓郁的烧制料理。档案记录通用的切块、上色与焖烧观察。',steps:[
    ['整形与预处理','按所需形态整理五花肉块，关注层次和大小。','切块、形态保持','肉块大小接近，层次完整。','大小差异影响熟化一致性。','braisedpork-photo'],
    ['烧制上色','观察调味液与肉块接触、汁液色泽及锅内状态。','上色、热量调节','颜色逐步均匀，避免明显焦糊。','过度上色影响成品风味。','wok-close-video'],
    ['焖煮与收汁','观察焖煮后肉块保持状况和汁液附着。','焖煮状态、收汁','肉块完整并确认熟化，汁液适度附着。','仅凭外观不能确认内部熟度。','braisedpork-photo']]}),
  archive({id:'zongzi',name:'江南粽子 · 裹叶与扎线',short:'粽子包制',region:'浙江',city:'嘉兴（粽子文化）',area:'华东',cuisine:'江南节令食品',category:'面点塑形',image:'zongzi-photo',description:'以糯米、粽叶、馅料与扎束动作，记录节令食品的手工成形。',background:'粽子与端午节令饮食紧密相关，各地有不同包裹形态和咸甜风味。嘉兴五芳斋粽子制作技艺于2011年进入国家级代表性项目名录。此处为通用粽子包制观察档案。',reference:{title:'相关国家级项目：五芳斋粽子制作技艺（Ⅷ-207）',url:'https://www.ihchina.cn/Article/Index/detail?id=14728'},steps:[
    ['备米与整叶','观察糯米、粽叶和馅料的准备。','叶片柔韧、糯米状态','叶片完整，便于折叠。','破损叶片易导致漏米。','zongzi-photo'],
    ['折叶与填料','按粽体形态折出容器，放入米与馅料。','折叠角度、填料量','粽体形态紧凑，留有封口空间。','过量填料使封口困难。','zongzi-photo'],
    ['包裹扎束','收拢叶片并固定，观察粽体密合状态。','手指压合、绑扎力度','粽体稳定且无明显漏口。','扎束过松易散开。','zongzi-photo']]}),
  archive({id:'mooncake',name:'中秋月饼 · 饼模压印',short:'月饼制作',region:'广东',city:'岭南地区（风味代表）',area:'华南',cuisine:'节令面点',category:'面点塑形',image:'mooncake-photo',description:'从皮馅包合、饼模压印到烘制，观察节令面点的形与纹。',background:'月饼是中秋节的重要饮食象征，广式、苏式等流派有不同工艺。安琪广式月饼制作技艺列入国家级代表性项目名录，档案学习内容为通用成形观察。',reference:{title:'相关国家级项目：月饼传统制作技艺（安琪广式月饼制作技艺）',url:'https://www.ihchina.cn/project_details/14651/'},steps:[
    ['制坯与包馅','观察面皮、馅料的分份与包合。','份量均匀、收口','坯体饱满，表面平整。','包馅偏心可能导致局部破皮。','mooncake-photo'],
    ['入模压印','观察饼坯放入模具、施压与脱模动作。','施压分布、脱模','纹样清楚，外形完整。','施力不均易使纹样不清。','mooncake-photo'],
    ['烘制观察','辨识不同烘制阶段的色泽与饼体形态。','色泽、饼体稳定','表面着色均匀，形态保持。','局部上色过快需注意受热。','mooncake-photo']]}),
  archive({id:'tangyuan',name:'汤圆 · 糯米面团包制',short:'汤圆',region:'通用',city:'多地节令饮食',area:'跨地域',cuisine:'节令面点',category:'面点塑形',image:'tangyuan-photo',description:'观察糯米面团揉合、包馅、搓圆和传统节令造型。',background:'汤圆在元宵等节庆的团圆饮食中广泛出现，各地有不同馅料、形态和制作方式。照片为现代创意造型汤圆，档案按通用成形技法记录。',steps:[
    ['粉团调制','观察糯米粉团揉合和含水状态。','揉合、粉团柔软度','面团能保持形状且不散裂。','干裂或过度粘手提示需调整状态。','tangyuan-photo'],
    ['包馅搓圆','托住粉皮放馅，合口后搓圆。','轻压、收口','外形连贯，无明显裂口。','外皮过薄可能出现破馅。','tangyuan-photo'],
    ['煮制状态','观察汤圆浮沉、外皮变化与馅料熟化。','温和煮制、形态观察','汤圆完整，内部按规范熟化。','强烈滚动可能破坏粉皮。','tangyuan-photo']]}),
  archive({id:'wonton',name:'清汤馄饨 · 皮馅包合',short:'馄饨',region:'四川',city:'川渝面点文化',area:'西南',cuisine:'川渝面点',category:'面点塑形',image:'wonton-photo',videos:['filling-video','fold-video'],description:'从薄皮与小份馅料配合，观察折合、封口及煮制。',background:'馄饨在中国多个地区流传，川渝地区常见相关面点抄手。此档案记录清汤馄饨通用包制，不将成品照片归为特定店铺或流派。',steps:[
    ['备皮与备馅','观察面皮的薄厚、馅料状态及用量。','薄皮控制、小份馅料','皮面完整，馅料适量。','馅料过多影响合口。','filling-video'],
    ['折合与封口','将皮馅折拢并封合，观察手指施力。','折叠、轻捏','封口紧密且不破皮。','用力过度可能造成撕裂。','fold-video'],
    ['煮制与装碗','观察馄饨在汤水中的形态和熟化后装碗。','煮制、捞取','皮馅保持完整，熟化充分。','久煮可能导致皮面破损。','wonton-photo']]}),
  archive({id:'buns',name:'中式包子 · 发面与蒸制',short:'发面包子',region:'通用',city:'多地面点',area:'跨地域',cuisine:'通用面点',category:'面食制艺',image:'buns-photo',videos:['mix-dough-video','dough-video','steam-video'],description:'观察面团醒发、包馅成形及蒸制过程中坯体的变化。',background:'包子是中国日常面点之一，发面皮与多样馅料形成不同流派。档案记录发面包子的通用状态观察方法。',steps:[
    ['面团准备','观察面团加水、混合、揉合和醒发状态。','揉合、面团气孔','面团柔软并具有支撑。','醒发不足或过度会影响质地。','mix-dough-video'],
    ['包馅收口','取剂、擀皮并包入馅料，观察封口状态。','擀皮、收褶','坯体成形稳定，收口完整。','面坯不均易造成局部厚薄差。','fold-video'],
    ['排笼与蒸熟','留适当间距摆放面坯，观察蒸汽与形态。','间距、蒸汽状态','面皮膨松，内部熟化。','摆放过密影响成形。','steam-video']]}),
  archive({id:'dumpling',name:'北方面食 · 手工水饺',short:'手工水饺',region:'通用',city:'北方及多地',area:'跨地域',cuisine:'北方面点',category:'面点塑形',image:'dumpling-photo',videos:['rolling-video','fold-video','noodle-boil-video'],description:'观察饺子皮边、馅料组织、手指捏合与入锅煮制。',background:'饺子广泛出现在北方日常及节庆家庭餐桌中，形态和馅料随地域、季节与家庭习惯变化。本档案围绕手工包制形成学习记录。',steps:[
    ['擀皮','将面剂擀成适合包馅的圆皮，观察中心与边缘。','擀压、旋转面剂','皮张连贯，边缘适合封口。','边缘过厚影响捏合。','rolling-video'],
    ['包制与捏合','托皮放馅，按所选形态连续捏合。','托、捏、收口','封口紧实，饺体形态完整。','馅料沾到封口处易漏馅。','fold-video'],
    ['下锅与捞取','观察入锅分散、皮面变化与熟化状态。','分散投放、熟化确认','饺体无明显破损，馅料熟化。','沸水翻动过强可能破皮。','dumpling-photo']]}),
  archive({id:'fuzhou',name:'福州肉燕 · 燕皮制艺与包制',short:'福州肉燕',region:'福建',city:'福州',area:'华东',cuisine:'闽菜面点',category:'面点塑形',image:'rouyan-photo',videos:['dish-fuzhou-video','dish-rouyan-shaping-video'],description:'肉燕以猪肉捶制、掺粉形成燕皮，再包入馅料。观察肉质原料变为可塑薄皮的关键动作。',background:'肉燕是福州地方饮食中的传统小吃，连江等地也有制作和食用传统。捶打、擀制燕皮与包制体现食材状态判断及手工成形经验。',steps:[
    ['捶制肉坯与燕皮','观察肉料捶打成泥、与粉料配合及擀制燕皮的过程。','捶打、擀压、薄片成形','肉坯质地均匀，燕皮可延展、薄而完整。','肉坯颗粒过大或燕皮厚薄不匀影响包制。','dish-fuzhou-video'],
    ['包馅与折合','将准备好的燕皮包入馅料，观察边缘折合及收口。','托皮、折合、包馅','皮张包合完整，馅料集中，边缘不破损。','燕皮干燥或馅量过多容易破皮。','dish-rouyan-shaping-video'],
    ['煮制与呈现','将包好的肉燕入汤熟化，观察皮张及馅料状态。','入汤、熟化、捞取','皮张保持完整，按肉馅安全熟化要求确认。','仅凭外皮色泽判断内部熟化。','dish-rouyan-shaping-video']]}),
  archive({id:'yunnan',name:'蒙自过桥米线制作技艺',short:'过桥米线',region:'云南',city:'红河·蒙自',area:'西南',cuisine:'滇菜',category:'面食制艺',status:'国家级非遗',image:'yunnan-photo',extraImages:['noodle-yunnan'],videos:['noodle-boil-video'],description:'围绕米线、汤料和佐菜配料三个工序，理解云南米食制作和食用方式。',background:'蒙自过桥米线制作技艺以云南蒙自为主要流布地，2014年列入第四批国家级非物质文化遗产代表性项目名录。照片为云南当地米线制作现场，具体项目身份未核实。',reference:{title:'蒙自过桥米线制作技艺 · Ⅷ-235 · 2014年',url:'https://www.ihchina.cn/Article/Index/detail?id=14760'},steps:[
    ['米线整理','观察米线的粗细、连续性及装盘状态。','米线形态、分散','米线连续、相互分离。','粘连可能影响后续食用。','yunnan-photo'],
    ['汤料准备','观察汤料的色泽、热量及器皿状态。','汤料状态、温度控制','汤料与配料按规范配合。','不可仅靠外观判断食材熟化。','noodle-yunnan'],
    ['配料与呈现','观察米线、汤料和佐菜的组织与装碗。','分配、浇汤、状态确认','米线、汤和配料层次清楚，食材确认熟化。','不同食材熟化要求需分别关注。','noodle-yunnan']]}),
  archive({id:'hotpot',name:'川渝火锅 · 汤锅与涮煮',short:'火锅',region:'重庆',city:'重庆（饮食文化）',area:'西南',cuisine:'川渝风味',category:'火候烹调',image:'hotpot-photo',videos:['tofu-stew-video','wok-close-video'],description:'观察底料与汤锅变化、分食材涮煮的顺序和共享餐桌文化。',background:'火锅在中国不同地区有多种风味，川渝火锅以丰富底料与共食方式为特色。此处记录通用火锅操作观察，影像为相关烹调参考。',steps:[
    ['底料与汤锅','观察底料与汤液的混合、加热状态。','汤汁、受热变化','汤锅状态稳定，底料分散均匀。','剧烈沸腾可能飞溅。','tofu-stew-video'],
    ['食材切配','根据不同食材整理片、块等形态。','刀工、大小控制','形态适于分别熟化。','生熟食材需要分开处理。','garlic-video'],
    ['涮煮与食用','观察不同食材的涮煮节奏和熟化状态。','投料量、熟化判断','按规范确认食材熟透。','不能以相同时间判断所有食材。','hotpot-photo']]}),
  archive({id:'springroll',name:'春卷 · 卷制与炸制',short:'春卷',region:'上海',city:'江南（节令风味）',area:'华东',cuisine:'江南面点',category:'面点塑形',image:'springroll-photo',videos:['rolling-video','wok-close-video'],description:'观察薄皮卷裹、封边和表面炸制状态。',background:'春卷是多地都可见的面点小吃，江南地区有相关节令饮食习俗。此档案记录通用卷制与炸制工艺。',steps:[
    ['制皮与理馅','观察卷皮和馅料准备状态。','皮张柔韧、馅料控水','皮张连续，馅料便于卷裹。','馅料含水过多会影响成形。','rolling-video'],
    ['卷裹与封边','放馅后依次折边、卷起并封合。','折边、卷裹力度','外形紧凑，封边稳定。','卷裹过松易散开。','springroll-photo'],
    ['炸制观察','观察春卷表皮色泽及出锅外形。','色泽、炸制状态','外皮完整，均匀着色并确认熟化。','油炸操作需避免水分溅油。','springroll-photo']]})
];
additionalArchives.push(
  archive({id:'tanghulu',name:'北方小吃 · 冰糖葫芦',short:'冰糖葫芦',region:'北京',city:'北京（街巷饮食）',area:'华北',cuisine:'京味小吃',category:'火候烹调',image:'tanghulu-photo',description:'观察串果、熬糖与裹糖成形中的材料状态变化。',background:'糖葫芦是北方常见的街头甜食，果实与糖衣形成鲜明的形态和口感。照片用于街市食用情境参考。',steps:[['水果整理','选择并整理适合串制的果实。','选择、清洁、果面状态','果实完整，表面处理得当。','果面水分会影响糖衣附着。'],['串制成形','观察竹签穿串方向和间距。','持串、间距与形态','果实排列稳定。','施力过大可能伤及果肉。'],['裹糖观察','观察糖液流动与冷却成膜状态。','糖液状态、裹覆均匀','糖衣成形、外观完整。','高温糖液需由有经验人员安全操作。']]}),
  archive({id:'shumai',name:'广式烧卖 · 开口捏塑',short:'烧卖',region:'广东',city:'广州（茶点文化）',area:'华南',cuisine:'粤式面点',category:'面点塑形',image:'shumai-photo',videos:['filling-video','fold-video','steam-video'],description:'通过皮薄馅饱和开口塑形，观察蒸制面点的指尖动作。',background:'烧卖在中国多地有不同类型。广式茶点中常见开口形制的烧卖，本档案按通用蒸制点心技法观察。',steps:[['备皮与备馅','观察薄皮与馅料组织。','皮张、馅料状态','皮有韧性，馅料集中。','皮张干裂造成包制困难。','filling-video'],['开口塑形','托皮成形并整理边缘。','托、聚拢、捏塑','开口保持，坯体站立稳定。','压得过重易破皮。','fold-video'],['上笼观察','观察摆放姿态和蒸制熟化。','排列、蒸制状态','成品形态完整。','需确认馅料熟化。','steam-video']]}),
  archive({id:'wok-prawn',name:'中式海鲜 · 炒虾',short:'海鲜炒虾',region:'广东',city:'岭南沿海风味',area:'华南',cuisine:'海鲜烹调',category:'火候烹调',image:'prawn-photo',videos:['wok-pexels','wok-close-video'],description:'关注虾类预处理、受热变色和调味汁附着。',background:'沿海饮食常利用丰富水产，以蒸、炒、烧等方式体现食材风味。本档案记录通用炒虾工艺的状态观察。',steps:[['食材整理','观察虾形态和配料准备。','形态完整、切配适配','食材状态适于后续处理。','需注意生熟食材分离。','prawn-photo'],['入锅炒制','观察虾类受热过程和翻动。','翻动、色泽、受热均匀','结合规范确认熟化。','长时间受热影响质地。','wok-close-video'],['调味出锅','观察味汁附着与成品完整性。','汁液分布、装盘','成品结构清楚。','过度翻动可能破坏食材形态。','prawn-photo']]}),
  archive({id:'cucumber',name:'中式凉拌 · 黄瓜切配',short:'凉拌黄瓜',region:'通用',city:'多地家庭餐桌',area:'跨地域',cuisine:'通用凉菜',category:'刀工成形',image:'cucumber-photo',videos:['garlic-video'],description:'以黄瓜切配、调味拌合为例观察刀工和成品质地。',background:'凉拌菜广泛见于中国日常饮食，切配、调味和食材状态控制构成重要基础技法。',steps:[['整理食材','关注黄瓜及配料的清洁与状态。','清洁、沥水','食材完整清爽。','需保持生食处理卫生。','cucumber-photo'],['刀工处理','切段或切块，观察尺寸与断面。','刀口方向、均匀性','断面整齐，形态一致。','尺寸差异影响调味均匀。','garlic-video'],['拌合呈现','观察调味汁与食材的附着。','轻拌、调味分布','配料和汁液均匀。','过度翻拌可能影响形态。','cucumber-photo']]}),
  archive({id:'spicy-noodle',name:'川味红油拌面',short:'红油拌面',region:'四川',city:'成都（风味代表）',area:'西南',cuisine:'川渝风味',category:'面食制艺',image:'spicy-noodle-photo',videos:['noodle-boil-video'],description:'通过煮面、沥水与红油调味观察面条和味汁的状态配合。',background:'四川面食常见多种调味方式。辣油、配菜与面条形态的组织反映地域风味差异，此处以通用红油拌面为观察样例。',steps:[['面食整理','观察面条粗细与入锅前状态。','分散、面条连续性','面条形态清楚。','粘连可能影响熟化。','spicy-noodle-photo'],['煮制与承接','观察面条入锅和捞取动作。','时间、熟化状态','确认面条熟化。','面条过久煮制影响弹性。','noodle-boil-video'],['拌合调味','观察红油和其他配料与面条的混合。','拌合、汁液附着','色泽分布与成品形态协调。','局部调味过重可重新整理。','spicy-noodle-photo']]}),
  archive({id:'braised-tofu',name:'中式酱烧豆腐',short:'红烧豆腐',region:'通用',city:'多地烧制菜式',area:'跨地域',cuisine:'中式通用',category:'火候烹调',image:'braised-tofu-photo',videos:['tofu-cut-video','tofu-stew-video'],description:'记录豆腐切块、酱汁烧制与轻推收汁的通用技法。',background:'豆腐是中餐中常见的食材，烧制技法能够通过调味与热处理形成不同质地与味道。',steps:[['切配','观察豆腐的支撑性和刀口运动。','轻稳切配','豆腐块完整。','粗暴挤压易破碎。','tofu-cut-video'],['酱汁烧制','观察豆腐浸润和汤汁变化。','轻推、汤汁状态','豆腐块保持形态并熟化。','大幅翻炒易破碎。','tofu-stew-video'],['成品观察','观察酱汁附着状态及豆腐表面。','汁液、离火状态','色泽均匀，豆腐完整。','过度收汁影响口感。','braised-tofu-photo']]}),
  archive({id:'char-siu-noodle',name:'粤式风味 · 叉烧汤面',short:'叉烧汤面',region:'广东',city:'岭南风味',area:'华南',cuisine:'粤菜风味',category:'面食制艺',image:'char-siu-photo',videos:['noodle-boil-video'],description:'观察烧味片制、面条熟化与汤料组合。',background:'叉烧是岭南烧味文化中的一类常见食品，可与面、饭等主食组合。本档案以公开的叉烧汤面成品为观察参考。',steps:[['烧味与配料整理','观察肉片厚度及配料形态。','片厚、层次','切片形态相近。','粗细不一影响呈现。','char-siu-photo'],['面条煮制','观察面条入锅后舒展和熟化。','拨散、煮制','面条分散，确认熟化。','久煮影响质地。','noodle-boil-video'],['汤面组配','观察面、汤及烧味配料的摆放。','组配、汤汁','各组分层次清楚。','配料堆积影响呈现。','char-siu-photo']]}),
  archive({id:'stir-noodle',name:'中式面食 · 锅炒面条',short:'炒面',region:'通用',city:'多地街巷与家庭',area:'跨地域',cuisine:'中式通用',category:'火候烹调',image:'stir-noodle-photo',videos:['noodle-fry-video','wok-close-video'],description:'记录面条和配菜在锅中翻炒、分散与汁液变化。',background:'炒面在中餐面食实践中广泛存在，不同地区的面条、配菜和调味各有特色，本档案聚焦通用炒制工序。',steps:[['配料整理','观察面条状态和配料粒度。','沥水、切配','面条分离，配料适于炒制。','水分过多影响锅内状态。','stir-noodle-photo'],['锅内翻炒','观察锅具、铲具与面条的作用路径。','拨散、翻动','食材受热均匀。','大幅翻动可能造成断条。','noodle-fry-video'],['装盘判断','观察成品的色泽和料汁状态。','色泽、汁液附着','面条与配料分布均匀。','长时间高温可能影响质地。','stir-noodle-photo']]})
);
