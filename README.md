# AI 产品经理个人网站

一个面向 AI 产品经理求职、合作与长期个人品牌建设的静态作品集网站。

## Commands

- `npm install`
- `npm run dev`
- `npm run test`
- `npm run build:main`：生成主站产物（可被收录，含 sitemap；`build:aliyun` 为兼容旧命令的别名）。
- `npm run build:pages`：生成备用站产物（全页 `noindex`，不生成 sitemap），当前主站不使用。
- `npm run verify:static -- aliyun` 或 `npm run verify:static -- pages`：检查实体 HTML、robots 与 sitemap 产物。

## Routes, navigation and theme

- 主站使用真实路径：`/`、`/work/`、`/words/`、`/now/`、`/contact/`；旧的 `/#work` 等 hash 地址会在浏览器中兼容跳转。
- URL 统一以尾斜杠结尾。
- 详情页按项目粒度受 `detail.isReady` 门控：文案未确认时不生成 HTML、不进 sitemap，作品列表保持不可点击。
- The first visit follows the operating-system color scheme.
- A manual theme choice is stored under `portfolio-theme` in local storage.

## Content and local resources

- `src/data/portfolio.ts`：个人姓名、项目内容与量化结果。
- `src/assets/hero-portrait.png`：首页与联系页使用的本地人物主视觉。
- `src/assets/hero-portrait-natural.png`：首页悬停揭示使用的本地自然色人物图。
- `src/components/Contact.tsx`：真实邮箱、联系方式和社媒链接。
- `public/resume.pdf`：顶部桌面与移动菜单提供下载的简历文件。
- `public/social-cover.png`：站点和未来详情页使用的 1200×630 分享图，页面中的 `og:image` 使用绝对 URL。

## 部署

主站 zhangnanai.com 由 GitHub Pages 托管（自定义域名）。推送到 `codex/portfolio-v1` 后，`.github/workflows/deploy-pages.yml` 会自动运行 `build:main`、静态产物校验并发布；无需阿里云密钥。发布后确认 HTTPS、canonical 与 `sitemap.xml` 正常，并在 Google Search Console 提交 sitemap。

## AI 前沿简报每日同步

- `/now/` 页面下方的「AI 前沿简报」读取 `src/data/aiBriefing.json`（归档格式 `{ issues: [...] }`，最新一期在前；类型与容错归一化在 `src/data/aiBriefing.ts`，也兼容旧的单期格式）。Now 页以二级菜单呈现：默认打开「AI 前沿简报」（按日期归档、按标题索引，可按分类筛选与搜索），可切换到「现在在做」。每日同步把新一期并入归档（同日期覆盖、保留最近 60 期）后推送到 `codex/portfolio-v1`，GitHub Pages 随即自动重新部署主站；文件为空或字段不全时页面显示「今日简报尚未同步」，不会编造内容。
- 推送后打开 `https://zhangnanai.com/now/` 确认简报已更新。

## 1.0 assistant boundary

当前 AI 助手仅使用本地预设问题与答案，不调用外部模型、不读取个人数据，也不保存会话。
