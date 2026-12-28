export const originalIngredients={
 lanzhou:[['小麦粉','牛肉','汤底'],['面案','汤锅','漏勺']],duck:[['鸭肉','面饼','葱丝'],['挂炉','片鸭刀']],xiaolong:[['小麦粉','猪肉馅','皮冻'],['擀面杖','蒸笼']],knife:[['小麦粉','水'],['削面刀','煮锅']],wok:[['食材','调味汁'],['炒锅','锅铲']],peng:[['面团'],['挤压成形工具','煮锅']],mapo:[['豆腐','肉糜','辣椒','豆瓣酱'],['炒锅','锅铲']],kungpao:[['鸡肉','花生','干辣椒'],['刀具','炒锅']],dimsum:[['面皮','虾仁','馅料'],['蒸笼','擀面工具']],'fried-rice':[['米饭','鸡蛋','配菜'],['炒锅','锅铲']],'braised-pork':[['五花肉','调味汁'],['刀具','炖锅']],zongzi:[['糯米','粽叶','馅料'],['扎线','煮锅']],mooncake:[['面粉','糖浆','馅料'],['月饼模具','烤箱']],tangyuan:[['糯米粉','馅料'],['汤锅','面案']],wonton:[['面皮','肉馅','汤底'],['面案','汤锅']],buns:[['发酵面团','馅料'],['面案','蒸笼']],dumpling:[['小麦粉','馅料'],['擀面杖','煮锅']],fuzhou:[['猪肉','淀粉','馅料'],['捶打工具','擀面杖','汤锅']],yunnan:[['米线','汤底','配菜'],['汤锅','碗']],hotpot:[['汤底','肉类','蔬菜'],['火锅','漏勺']],springroll:[['春卷皮','馅料'],['炒锅','漏勺']],tanghulu:[['山楂或水果','糖'],['糖锅','竹签']],shumai:[['面皮','肉馅'],['蒸笼','面案']],'wok-prawn':[['虾','调味料'],['炒锅','锅铲']],cucumber:[['黄瓜','蒜汁'],['刀具','拌碗']],'spicy-noodle':[['面条','红油'],['煮锅','拌碗']],'braised-tofu':[['豆腐','调味汁'],['炒锅','锅铲']],'char-siu-noodle':[['叉烧','面条','汤底'],['烤炉','汤锅']],'stir-noodle':[['面条','配菜'],['炒锅','锅铲']]
};
export const cuisineTopics=[
 {id:'lu',name:'鲁菜',regions:['山东'],title:'鲁菜 · 刀工、火候与鲜香',description:'以刀工成形、爆炒、烧熘和汤汁技艺观察齐鲁风味。',image:'sweet-carp-photo'},
 {id:'chuan',name:'川菜',regions:['四川','重庆'],title:'川菜 · 多层复合味型',description:'从麻辣、鱼香等复合味型和锅内火候探索巴蜀饮食。',image:'kungpao-photo'},
 {id:'yue',name:'粤菜',regions:['广东','香港'],title:'粤菜 · 清鲜与精细',description:'探索蒸制点心、海鲜处理、烧腊以及食材本味。',image:'dimsum-photo'},
 {id:'su',name:'苏菜',regions:['江苏'],title:'苏菜 · 精致与细切',description:'关注淮扬风味的刀工、熟化和食材组合。',image:'friedrice-photo'},
 {id:'zhe',name:'浙菜',regions:['浙江'],title:'浙菜 · 江南时鲜',description:'从江南烧焖和汤汁处理认识浙地饮食。',image:'dongpo-photo'},
 {id:'min',name:'闽菜',regions:['福建'],title:'闽菜 · 山海鲜味',description:'结合海味干货、汤菜与地方面点理解福建饮食。',image:'buddha-photo'},
 {id:'xiang',name:'湘菜',regions:['湖南'],title:'湘菜 · 鲜辣浓香',description:'通过剁椒、蒸制与调味观察湖湘风味。',image:'fish-chili-photo'},
 {id:'hui',name:'徽菜',regions:['安徽'],title:'徽菜 · 徽州山野',description:'观察地方腌鲜、烧制和原料风味的结合。',image:'stinky-fish-photo'}
];
export const venues=[
 {id:'sh-old-restaurant',name:'上海老饭店',region:'上海',city:'黄浦 · 豫园一带',kind:'本帮菜文化场所',archives:['xiaolong','shengjian','braised-pork'],description:'本帮菜肴传统烹饪技艺相关文化点，适合了解上海浓油赤酱风味。',source:'https://www.meet-in-shanghai.net/cn/intangible-cultural-heritage/the-traditional-cooking-skills-of-the-old-hotel-in-shanghai-554950/',image:'braisedpork-photo'},
 {id:'sh-nanxiang',name:'南翔馒头店（豫园）',region:'上海',city:'黄浦 · 豫园商城',kind:'中华老字号',archives:['xiaolong'],description:'上海市政府英文文旅页面收录的南翔小笼体验场所。门店地址及营业时间请以官方信息为准。',source:'https://english.shanghai.gov.cn/en-GlobalTasteinShanghai2026-LocalFlavors/20260316/00b0c6d1698d406c8d532a6e169e1a1e.html',image:'xiaolong'},
 {id:'sh-guyiyuan',name:'南翔古猗园',region:'上海',city:'嘉定区南翔镇沪宜公路218号',kind:'历史园林与文化游览',archives:['xiaolong'],description:'可结合南翔镇地域文化进行园林游览和小笼文化研习。',source:'https://www.shanghai.gov.cn/nw17239/20261016/7d8c24e5ec1b4fc89e5d2e18c983d9c8.html',image:'xiaolong'},
 {id:'bj-quanjude',name:'全聚德前门店',region:'北京',city:'东城区前门大街30号',kind:'中华老字号',archives:['duck'],description:'北京市政府收录的挂炉烤鸭文化体验场所。可结合前门商圈认识传统烤鸭文化。',source:'https://www.beijing.gov.cn/fwcj/chang/094ba075819d97194f353fad1f81c4e5.html',image:'duck-reference'},
 {id:'sc-museum',name:'成都川菜博物馆',region:'四川',city:'成都市郫都区',kind:'饮食文化博物馆',archives:['mapo','kungpao','wok','dandan'],description:'文化和旅游部推荐的成都美食品鉴线路中的文化场所。可查询场馆公开体验课程。',source:'https://zhuanti.mct.gov.cn/xcss2024_xcyfw/sichuan/detail/7522.html',image:'kungpao-photo'},
 {id:'gs-linhegong',name:'兰州林和宫',region:'甘肃',city:'兰州市',kind:'拉面文化体验场所',archives:['lanzhou'],description:'甘肃公开文化活动报道记载的兰州拉面技艺体验地点。活动开放情况需联系提供方。',source:'https://www.gswbj.gov.cn/a/2026/06/26/28710.html',image:'lanzhou'},
 {id:'gd-guangzhou',name:'广州酒家（文昌总店）',region:'广东',city:'广州市荔湾区文昌南路',kind:'中华老字号',archives:['dimsum','shumai','changfen','mooncake'],description:'广州政府文化旅游推荐的传统饮食体验场所。',source:'https://gzwxb.gov.cn/context/contextId/200738',image:'dimsum-photo'},
 {id:'js-huaiyang',name:'中国淮扬菜博物馆',region:'江苏',city:'扬州康山街',kind:'饮食文化与研学',archives:['fried-rice','salted-duck'],description:'江苏公开文旅报道记录该博物馆开展烹饪文化研学活动。',source:'https://www.jsxc.gov.cn/jsfb/ztxc/202605/t20260502_92397.shtml',image:'friedrice-photo'},
 {id:'gx-luosifen',name:'柳州螺蛳粉饮食文化博物馆',region:'广西',city:'柳州市',kind:'饮食文化博物馆',archives:['luosifen'],description:'公开政府报道收录该馆的螺蛳粉历史文化、原料和制作技艺体验。',source:'https://dva.hlj.gov.cn/dva/c111601/202609/c00_31976786.shtml',image:'luosifen-photo'}
];
export const festivalLinks={zongzi:['端午节','糯米','节令裹叶'],mooncake:['中秋节','团圆','饼模'],tangyuan:['元宵节','糯米','团圆'],dumpling:['春节','家庭团聚','面食'],springroll:['立春','节令饮食'],dongpo:['杭州文化','苏东坡（命名关联）'],xiaolong:['南翔','江南面点文化'],duck:['北京传统饮食','挂炉'],mapo:['成都川菜','麻辣味型']};
