# 火车过桥 · 早期四站版

最新六步互动课见 [火车过桥](six) 和 [鸡兔同笼](farm)。

学生版和教师资料都在上一级的「交付」文件夹。HTML 是单文件，运行时不依赖制作环境。

## 修改课件

- `scene.js` 生成模型与相机。桥的两个端点位于世界坐标 −15 和 15。车头坐标为 30 × 已走距离 ÷ 桥长 − 15。车尾在车头左侧一个车长。
- `app.js` 组织课程、操作和计时。前四站使用同一组固定数据与相应的中文语音。自由实验可以调整三个条件。改编主例题时需同步改动题目、配音及图示。
- `overlay.js` 用相机投影绘制标尺。没有 WebGL 2 时提供简化的平面视图。
- `page.html`、`styles.css`、`icons.js` 管理课件界面。语音与交互音效分别见 `voice/` 和 `audio.js`。
- 可使用 Node.js 安装 package.json 中的依赖，再执行 `npm run build`。脚本把本地语音、音乐、Three.js、版权声明和样式全部写入交付 HTML。

## 影视与印刷

- `voice.json` 保存普通话讲解词。已附全部合成音频，不需要联网重新生成。`record.py` 使用在线语音服务，仅用于另外制作缺失的音频。
- `movie.js` 是动画的镜头与字幕时间线。`node movie.cjs --film` 输出 24 帧每秒的无声视频。`python3 compose.py` 使用 NumPy 和 FFmpeg 生成音乐、音效和混音。最终用 FFmpeg 合并 movie.mp4 与 film.wav。
- `handout.html` 和 `f16.jpg` 是手册源稿和插图。以 A4、无页边距、打印背景图形的选项导出 PDF。
- `browser.cjs`、`qa.cjs`、`mobile.cjs` 和 `print.cjs` 为本机 Chromium 制作和测试脚本，共用 six 目录的 Playwright 配置。浏览器测试前请先在 six 目录安装依赖和 Chromium。

## 验收

桌面端点击、拖动、键盘调节、错误重试、回放、自由实验及平面模式通过本机 Chromium 检查。移动版使用 Chromium 模拟触屏和不同窗口尺寸，未在独立手机、平板硬件上验证。
