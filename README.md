# 数学探险号

[进入选课首页](https://leverly.github.io/math-explorer/)

小学数学互动课。学生先在场景中猜想和动手实验，再用算式解释发现。每课都有六个环节，教师可以从顶部导航直接跳转。

| 课程 | 课堂任务 | 源码 | 教学资料 |
| --- | --- | --- | --- |
| [火车过桥](https://leverly.github.io/math-explorer/train-bridge/) | 判断车尾离桥的时刻，解释为什么路程还要加上车长 | [制作/six](制作/six) | [课堂设计与实验单](交付/火车过桥·课堂设计与实验单.pdf) |
| [鸡兔同笼](https://leverly.github.io/math-explorer/chicken-rabbit/) | 用替换和遮脚印找出鸡兔只数，再挑战自行车和三轮车 | [制作/farm](制作/farm) | [实验单与教师提问页](六步互动课/鸡兔同笼·实验单与教师提问页.pdf) |
| [牛吃草问题](https://leverly.github.io/math-explorer/cow-grass/) | 比较两次放牧记录，用每天新长和净减少的草量推算天数，再挑战水池抽水 | [制作/pasture](制作/pasture) | [实验单与教师提问页](六步互动课/牛吃草问题·实验单与教师提问页.pdf) |
| [蜗牛爬井](https://leverly.github.io/math-explorer/snail-well/) | 二年级，观察白天爬、夜里滑，比较 7 米和 8 米的井，挑战爬花茎 | [制作/snail](制作/snail) | [实验单与教师提问页](六步互动课/蜗牛爬井·实验单与教师提问页.pdf) |
| [相遇问题](https://leverly.github.io/math-explorer/meeting/) | 对比救护船原地等和迎上去，判断能否在断电前接到电池，再为绿道交旗选位置 | [制作/journey](制作/journey) | [实验单与教师提问页](六步互动课/相遇问题·实验单与教师提问页.pdf) |
| [追击问题](https://leverly.github.io/math-explorer/pursuit/) | 观察骑行赛中两队的差距，定格前轮判定赛果，再追赶海湾里的无人艇 | [制作/journey](制作/journey) | [实验单与教师提问页](六步互动课/追击问题·实验单与教师提问页.pdf) |

## 离线上课

从 [六步互动课](六步互动课) 下载对应的 HTML 文件，用浏览器打开。文件内含语音、动画与互动场景。课堂操作只在当前页面保留。

## 目录

- `site/index.html` 是选课首页，每行两课、每页最多五行。第 11 张卡片起自动分页，页码可通过 `?page=2` 等地址直接访问。
- `site/covers/` 保存不含课件操作栏的场景封面。若要重绘封面，安装下方依赖及 Chromium 后运行 `node site/covers.cjs`，再构建站点。
- `制作/six`、`制作/farm`、`制作/pasture` 和 `制作/snail` 分别保存四课的源文件、录音、动画、依赖锁文件和自动化测试。
- `制作/journey` 保存相遇与追击两课共用的运动模型、互动场景和测试，复用 farm 的构建工具和 snail 的课堂界面、音频控制与浏览器工具。
- `六步互动课` 保存学生可打开的六步版单文件、预览图和资料。
- `制作` 第一层及 `交付` 保留早期四站版《火车过桥》和短片制作资料。火车课堂设计 PDF 沿用四站版实验单，线上课程为六步版。

## 构建

使用 Node.js 20 或更高版本，在仓库根目录运行以下命令。

```sh
npm ci --prefix 制作/six
npm ci --prefix 制作/farm
npm ci --prefix 制作/pasture
npm ci --prefix 制作/snail
node build-site.cjs
```

生成的 `dist/` 可直接部署为静态网站，包含选课首页、六节互动课、离线版、视频和实验单。站点使用 `gh-pages` 分支根目录，更新时同步整个 `dist/` 的内容并保留 `.nojekyll`。源码保存在 `main` 分支。

## 验证

在已安装 Chromium 的环境中执行下列测试。首次运行时可在 `制作/snail` 执行 `npx playwright install chromium`。也可用 `CHROMIUM_PATH` 指定浏览器程序。

```sh
npm test --prefix 制作/six
npm test --prefix 制作/farm
npm test --prefix 制作/pasture
npm test --prefix 制作/snail
node 制作/journey/check.cjs
node site/check.cjs
```
