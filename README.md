<div align="center">

<img src="./brand-mark.svg" width="64" alt="食艺有数的碗形印记">

# 食艺有数

**掌中技艺，智享中华**

从一张面皮、一双手开始，跟着厨师看懂中餐里的细微动作。

[打开网站](https://shiyiyoushu.top/)　·　[走进数字工坊](https://shiyiyoushu.top/#/workshop)　·　[与小食匠交流](https://shiyiyoushu.top/#/assistant)　·　[本地预览](#本地预览)

</div>

[![食艺有数首页，手工中式面点制作现场](./docs/images/home.png)](https://shiyiyoushu.top/)

## 一笼小笼，怎么学？

包小笼时，明明把口捏紧了，为什么蒸出来顶上还是一团厚面？带着这个问题，回到擀皮的那一步。先看厨师的手指落在哪里，再看面皮边缘随着擀面杖的移动发生了什么。

### 01　看手法

进入 [南翔小笼馒头制作技艺](https://shiyiyoushu.top/#/workshop/xiaolong)，从「面皮制胚」开始。选中一个环节，画面、讲解和观察重点会一起切换。第一次看动作，第二次留意面皮边缘的厚薄，再跳到「捏褶收口」看它带来的变化。

[![南翔小笼数字工坊，左侧选择工序，中间观看实拍，右侧对照动作与判断依据](./docs/images/workshop.png)](https://shiyiyoushu.top/#/workshop/xiaolong)

### 02　试着捏一圈

在 [小笼褶皱与收口](https://shiyiyoushu.top/#/simulator/fold) 里沿面皮边缘逐次捏褶。观察相邻两褶的间距和收拢方向。需要对照时，从操作台返回真实制作影像。练习结束后，可以把这次观察存入研习记录。

[![交互式研习操作台，观察小笼面皮和馅料，逐次完成捏褶](./docs/images/simulator.png)](https://shiyiyoushu.top/#/simulator/fold)

### 03　带着问题去问

<table>
<tr>
<td width="52%"><a href="https://shiyiyoushu.top/#/assistant"><img src="./docs/images/assistant.png" alt="小食匠的对话、图片和练习视频入口"></a></td>
<td width="48%">

**把自己的观察告诉 [小食匠](https://shiyiyoushu.top/#/assistant)**

「我擀出来的皮中间和边缘一样厚，收口时面堆在一起，该怎么调整？」

还可以上传一张成品照片，或一段手部动作清晰的练习视频，把问题具体到一个步骤。

</td>
</tr>
</table>

## 沿着一道菜，走进一座城

[![中餐技艺数字档案，可按地域、类型和关键词检索](./docs/images/archive.png)](https://shiyiyoushu.top/#/archives)

| 想了解什么 | 从这里开始 | 观察重点 |
| --- | --- | --- |
| 兰州牛肉面的面条如何越拉越细？ | [兰州牛肉面工坊](https://shiyiyoushu.top/#/workshop/lanzhou) | 对折后的手距与抻拉节奏 |
| 同一种手法还能用在哪些菜里？ | [技艺档案](https://shiyiyoushu.top/#/archives) · [知识图谱](https://shiyiyoushu.top/#/graph) | 从原料、工具与地域寻找关联 |
| 想单独看一段操作？ | [技艺影像](https://shiyiyoushu.top/#/films) | 逐段回看关键动作 |
| 下一次从哪里接着练？ | [我的研习](https://shiyiyoushu.top/#/learning) | 查看已保存的进度与观察 |

## 网页如何工作

![网页架构图，展示浏览器本地检索、云端模型、匿名事件库与站长只读运营台的关系](./docs/images/system.svg)

**工序与影像**　60 项技艺档案拆分为 186 个研习环节。每个环节通过工序索引关联视频片段与语音讲解。可从 [工序索引](./src/step-segments.js) 追踪片段，也可以查看 [影像资料](./media/) 和 [逐步讲解](./voice/steps/)。

**检索与对话**　浏览器从 [807 个知识片段](./knowledge-index.json) 中检索相关材料。BM25 负责关键词匹配，BGE 加载完成后参与语义检索。小食匠结合对话上下文与检索结果生成回答。模型服务需要联网。

**图像与动作**　[视觉模块](./src/platform/vision.js) 在浏览器侧使用 CLIP 提供相似候选，通过 MediaPipe 观察动作轨迹。选择云端视觉分析时，网页会将图片或选取的视频帧发送给模型。画面角度、遮挡与光线都会影响分析结果。

**运营与隐私**　访问趋势按匿名浏览器标识去重，跨设备会分开统计。模型调用统计包括结果、耗时和 Token 用量。首次发起云端问答时，你可以选择是否把提问和回复提供给站长，用于改进回答。不同意也能使用 AI。选择同意后，问答文字单独加密保存，站长可在 30 天内查看。问答记录不含原图、视频或完整历史。可在页脚的「问答记录设置」修改当前标签页后续的选择。

<details>
<summary><strong>开发者导览 · 源码与资源目录</strong></summary>

| 路径 | 用途 |
| --- | --- |
| [`index.html`](./index.html) · [`src/main.js`](./src/main.js) | 页面入口、路由与工坊视图 |
| [`src/archives.js`](./src/archives.js) · [`src/step-segments.js`](./src/step-segments.js) | 技艺资料、工序与片段对应关系 |
| [`src/platform/simulator.js`](./src/platform/simulator.js) · [`workshop3d/`](./workshop3d/) | 交互练习与三维场景资源 |
| [`src/web-service.js`](./src/web-service.js) · [`src/bge-search.js`](./src/bge-search.js) | 网页服务适配、关键词与语义检索 |
| [`src/platform/assistant.js`](./src/platform/assistant.js) · [`src/platform/vision.js`](./src/platform/vision.js) | 对话、图片与视频辅助分析 |
| [`src/platform/persistence.js`](./src/platform/persistence.js) | 本机进度与匿名事件上报 |

</details>

## 本地预览

此仓库包含公开网页、模型和音视频资源。首次克隆需要下载媒体文件。安装 Git 和 Python 3 后，在终端执行以下命令。

```bash
git clone --depth 1 https://github.com/zhanda-li/shiyiyoushu-web.git
cd shiyiyoushu-web
python -m http.server 8080 --bind 127.0.0.1
```

打开 [本地首页](http://127.0.0.1:8080/)。建议先试 [小笼工坊](http://127.0.0.1:8080/#/workshop/xiaolong)，检查视频、语音和步骤切换。

本地预览可使用静态资料与浏览器端功能。线上模型和运营台由独立服务提供，本地启动不会获得生产环境访问权限。请勿将模型密钥、数据库凭据或管理员口令写入前端。

---

<div align="center">

**食艺有数**　·　[在线体验](https://shiyiyoushu.top/)　·　[素材来源](https://shiyiyoushu.top/#/sources)

影像、字体、模型等资源的使用范围以各自来源与授权为准。

</div>
