# Chenghao Tian
Open index.html directly for offline preview. Edit index.html for both builds. Its two inline PNGs supply the grain and light. Replace public/resume.pdf to change the download.
For Astro with TypeScript and Tailwind use Node 22. npm install then npm run dev. npm run build produces dist.
For GitHub Pages, place these files including .github at the root of alext1an.github.io. Select Settings > Pages > GitHub Actions. Push main or run Portfolio manually.
Alternatively publish main / (root) directly for the standalone HTML version without npm.
## Codex 接续说明

中文沟通，网站内容使用英文。保留无照片的黑白颗粒光影、极简排版和移动端适配。首页内容和样式在 index.html，src/pages/index.astro 复用该文件。直接打开 index.html 可预览。
字体由 public/fonts/fonts.css 加载，标题用 Inter Tight 400，姓名与页脚强调字用 Instrument Serif Italic 400，正文用 DM Sans 400，导航用 DM Sans 500，辅助字段用 IBM Plex Mono Italic 400。使用的五个 WOFF2 文件来自 Fontsource 的 Latin 字符集，各字体许可证保存在同一目录。离线预览时请将 public 目录与 index.html 放在一起。
public/motion.js 控制首页黑白光带、点阵地球、技术图解、滚动入场和多伦多时间。public/land.js 为 Natural Earth 1:110m 陆地轮廓的离线采样。首屏底部中央按钮控制全页动效。系统启用减少动态效果时默认暂停。
已使用 Node 22 安装依赖并通过 npm run build。Chrome 下已检查直接打开的离线静态版与本地 HTTP 提供的 Astro 构建版，320、390、1440 像素宽度下字体加载正常，标题保持两行，页面无横向溢出，四个主项目和 More projects 均可展开。
GitHub Pages 目标为 alext1an.github.io，公开简历 public/resume.pdf 已移除联系电话。
