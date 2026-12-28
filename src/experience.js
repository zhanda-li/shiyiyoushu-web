// 影片与实际技艺档案的对应关系。通用示范片只作为观察参考。
export const stepClips = {
  lanzhou: [['mix-dough-video','dough-video'],[],[],['noodle-boil-video']],
  duck: [[],[],[],[]],
  xiaolong: [['rolling-video','mix-dough-video','dough-video'],['filling-video'],['fold-video','filling-video'],['steam-video']],
  knife: [['dough-video','mix-dough-video'],[],[],['noodle-boil-video']],
  wok: [['garlic-video','wok-pexels'],['wok-close-video','wok-pexels'],['rice-wok-video','noodle-fry-video','wok-pexels'],['wok-close-video','noodle-fry-video','wok-pexels']],
  peng: [[],[],[]],
  mapo: [['tofu-cut-video','garlic-video'],['wok-close-video','wok-pexels'],['tofu-stew-video'],['tofu-stew-video']]
};

export const filmDescriptions = {
  'dough-video': {category:'面食制艺', archive:'lanzhou', step:0, title:'揉面与面团状态', observation:'观察手掌压揉与面团回弹状态。'},
  'fold-video': {category:'面点塑形', archive:'xiaolong', step:2, title:'包制与收口手法', observation:'观察指尖连续捏合、转动与收口。'},
  'wok-pexels': {category:'火候烹调', archive:'wok', step:1, title:'热锅投料与翻炒', observation:'观察食材接触锅面、翻动与受热变化。'},
  'mix-dough-video': {category:'面食制艺', archive:'lanzhou', step:0, title:'和面与水分控制', observation:'观察加水、搅拌与面粉吸水的状态变化。'},
  'steam-video': {category:'面点塑形', archive:'xiaolong', step:3, title:'面点上笼与排列', observation:'观察面点摆放间距、夹持与承托。'},
  'garlic-video': {category:'刀工成形', archive:'mapo', step:0, title:'拍蒜与刀具切配', observation:'观察刀具拍压、手部保护与切配节奏。'},
  'rolling-video': {category:'面点塑形', archive:'xiaolong', step:0, title:'擀制面皮', observation:'观察擀压方向、转动和力度控制。'},
  'filling-video': {category:'面点塑形', archive:'xiaolong', step:1, title:'面点包制近景', observation:'观察面皮、馅料与指尖操作。'},
  'noodle-boil-video': {category:'面食制艺', archive:'lanzhou', step:3, title:'面条入锅与熟化', observation:'观察入锅、拨动与锅内状态。'},
  'noodle-fry-video': {category:'火候烹调', archive:'wok', step:2, title:'面条翻炒', observation:'观察翻动幅度、锅内食材分散和受热。'},
  'tofu-stew-video': {category:'火候烹调', archive:'mapo', step:2, title:'豆腐类菜肴烧制', observation:'观察豆腐形态、汁液流动和出锅准备。'},
  'tofu-cut-video': {category:'刀工成形', archive:'mapo', step:0, title:'豆腐切块', observation:'观察刀具稳定性和块形的完整程度。'},
  'rice-wok-video': {category:'火候烹调', archive:'wok', step:2, title:'旺火翻锅', observation:'观察锅体翻动、颗粒分离与火候变化。'},
  'wok-close-video': {category:'火候烹调', archive:'wok', step:3, title:'锅中受热与翻动', observation:'观察食材色泽、翻动和汤汁状态。'}
};

// 可体验的数字研习产品方案。实际课程试学在本地完成，线下服务及机构合作是意向原型。
export const servicePlans = [
  {id:'noodle',title:'面食研习课',subtitle:'从面坯到成形',category:'个人数字研习',image:'shanghai-noodle',archives:['lanzhou','knife','peng'],audience:'面食爱好者 · 烹饪学生',benefit:'比较抻拉、削制与挤压三类成形方式，并完成动作观察记录。',delivery:'结构化档案、分步学习、观察笔记',action:'加入研习计划'},
  {id:'dumpling',title:'江南面点研习课',subtitle:'指尖之间的技艺',category:'个人数字研习',image:'hero-photo',archives:['xiaolong'],audience:'中式面点爱好者 · 研学学生',benefit:'学习面皮、包制、收口和蒸制，形成一份个人数字研习记录。',delivery:'四环节试学、视频观察、学习进度',action:'加入研习计划'},
  {id:'wok',title:'火候与传统烹调研习课',subtitle:'理解锅气与状态判断',category:'个人数字研习',image:'wok-reference',archives:['wok','mapo','duck'],audience:'烹饪专业学生 · 餐饮从业者',benefit:'通过炒制、烧制、烤制对比，积累对火候、色泽和质地的观察。',delivery:'技艺比较、慢速观摩、观察记录',action:'加入研习计划'}
];

export const serviceKinds = [
  {id:'school',title:'院校与餐饮实训',audience:'职业院校、烹饪专业、餐饮培训机构',description:'以结构化技艺档案构建实训任务、观察评价和课程素材包。',model:'课程资源与教学服务',image:'wok-reference'},
  {id:'culture',title:'文化研学与体验',audience:'文旅机构、博物馆、非遗体验空间',description:'在线了解技艺、预约意向登记，为地域体验主题设计学习路径。',model:'文化体验与活动服务',image:'steam-photo'},
  {id:'creator',title:'技艺共创与数字档案',audience:'厨师、传承人、餐饮品牌',description:'征集制作流程与真实影像，建立可更新的技艺数字档案。',model:'内容共建与数字化服务',image:'dough-photo'}
];
