# 🦆 Duckfolio

**Duckfolio** 是一个基于 Next.js 构建的开源个人主页模板。

整体设计偏简约，带点趣味性。没有太多花哨的功能，主要用来展示个人介绍、项目作品、博客和社交链接。

技术上使用了 Next.js、TailwindCSS 和 Shadcn UI，代码结构简单，内容也方便修改。如果你正好想搭建一个自己的个人主页，可以拿去直接用，也欢迎按自己的想法改造。

---

## ✨ 项目特色

- 🚀 使用 **Next.js 16 + Turbopack**，极速开发体验
- 🎨 采用 **Tailwind CSS 4** 实现原子化、响应式布局
- 🌗 支持 **深色/浅色主题自动切换**
- 统一的短淡入与社交图标描边，支持系统减少动态效果设置
- 🧩 使用 **Shadcn UI** 构建现代交互组件
- 服务端读取个人资料与文章，列表不向浏览器发送文章正文
- 📱 完全响应式，适配移动端和大屏设备
- 🧼 结构清晰，易于维护和定制

---

## 🖼️ 页面预览

### 首页 - Profile

在后台「站点配置 → 基础资料 → 首页样式」中切换。两套主题共用个人资料和社交链接，都跟随系统的「减少动态效果」设置。

- **留白手记**（默认，`sprig`）：纯色背景，正文展示简介、第一个有名称和链接的项目，以及网站链接中 ID 为 `blog` 的随笔入口。手机上方的导航改用图标。
- **像素牧场**（`minimal`）：小鸭、小鸡、小狗、草帽村民和草芽精灵随机在草地上散步。悬停、用键盘聚焦或触碰菜单和社交图标时，角色会靠近并提示入口名称。手机上四个菜单图标分两排显示。

旧配置中的 `classic` 会自动使用「留白手记」，已选的 `minimal` 保持不变。

### 链接页 - Links
![Preview](https://blog.yorlg.it/wp-content/uploads/2025/05/Duckfolio-Links.png)

---

## 🛠️ 使用技术

| 技术                                                      | 用途         |
| --------------------------------------------------------- | ------------ |
| [Next.js](https://nextjs.org/)                            | 框架         |
| [Turbopack](https://turbo.build/pack)                     | 构建工具     |
| [Tailwind CSS](https://tailwindcss.com/)                  | 样式框架     |
| [Shadcn UI](https://ui.shadcn.com/ )                      | 无障碍组件库 |
| [Framer Motion](https://www.framer.com/motion/)           | 拖拽交互反馈 |
| [Plate](https://platejs.org/)                             | 富文本编辑   |
| [Zod](https://zod.dev/)                                   | 输入校验     |
| [next-themes](https://github.com/pacocoursey/next-themes) | 主题切换     |
| [Lucide Icons](https://lucide.dev/)                       | 图标         |

---

## 🚀 快速开始

使用 Node.js 24.21.0 或更高版本和仓库指定的 pnpm。若已安装 nvm，可在项目目录运行 `nvm use`。

```bash
git clone https://github.com/Yorlg/Duckfolio.git
cd Duckfolio
pnpm install --frozen-lockfile
pnpm dev
```

本地访问：

- 站点首页：`http://localhost:3000`
- 管理后台：`http://localhost:3000/admin`

## 后台配置

真实密钥不要提交到仓库，也不要放到 `NEXT_PUBLIC_*` 变量里。生产环境请在部署平台的 Environment Variables / Secrets 中配置：

```bash
GITHUB_TOKEN=your_github_token
GITHUB_REPO=owner/repo
GITHUB_BRANCH=deploy
ADMIN_PASSWORD=your_admin_password
```

可选 AI 配置：

```bash
AI_GATEWAY_API_KEY=your_ai_api_key
AI_BASE_URL=https://api.openai.com/v1
AI_MODEL=gpt-4o-mini
```

说明：

- `GITHUB_BRANCH` 未配置时默认使用 `deploy`。
- `GITHUB_TOKEN`（也可用 `GH_TOKEN`）建议使用 Fine-grained token，只给目标仓库 `Contents: Read and write` 权限。
- 没有 GitHub 写入配置时，后台不会在本地 `main` 工作区创建或删除 `posts` 目录。
- 本地开发可以复制 `.env.example` 为 `.env.local`，`.env*` 文件已被忽略，只有 `.env.example` 会提交。

## 多语言

- 公开页面与 /admin 后台使用 i18next/react-i18next 读取 locales/en.yaml 和 locales/zh-CN.yaml；两份词典的 key 相同。
- 顶栏语言按钮可切换中英文，选择保存在浏览器。管理员自定义的站点信息和文章内容不自动翻译。

## 站点图片与目录结构

- `src/app` 按前台、后台和独立编辑器分组；`/admin` 是管理入口，`/editor` 是独立编辑器。分组名不出现在 URL 中。
- `src/features` 按业务组织。文章、照片、媒体和设置各自包含展示、管理与服务端逻辑；Plate 节点、工具栏和插件在 `features/editor`。
- `src/components/ui` 只放通用 UI。布局、共享组件和 Provider 位于 `src/components`，通用 Hook、工具、导航配置与样式分别位于 `src/hooks`、`src/lib`、`src/config` 和 `src/styles`。
- `src/server` 负责管理员鉴权、环境变量、HTTP、GitHub 与本地存储。客户端不能导入服务端代码。
- 后台站点配置可以上传不超过 5MB 的 PNG 头像和 Logo，覆盖 public/avatar.png 和 public/logo.png。头像上传后还需保存配置；GitHub 写入模式需等待目标分支部署。

## 发布机制

点击 `/admin` 的发布或更新后，服务端接口会把文章写入：

```text
posts/{slug}.md
```

文章文件会提交到 `GITHUB_REPO` 的 `GITHUB_BRANCH`。建议你自己使用 `deploy` 分支存放文章，这样别人 fork 或使用 `main` 分支时不会同步你的个人文章。

已有站点升级无需迁移内容。同步源码时保留部署分支的 `public/platform-config.json`、头像、Logo、`posts/`、`photos/`（包括照片的 JSON 描述文件）和 `content/media/`。本地模式仍可保存配置和上传图片、照片与媒体；发布文章需要 GitHub 写入配置。

## 部署

当前支持 Vercel 和 ~~Cloudflare Workers~~。详细说明见：

- [docs/deploy-to-Vercel.md](docs/deploy-to-Vercel.md)
- ~~[docs/deploy-to-Cloudflare.md](docs/deploy-to-Cloudflare.md)~~

关键要求：

- 部署平台必须支持 Next.js 服务端 API。
- 生产分支应与 `GITHUB_BRANCH` 保持一致，例如都使用 `deploy`。
- ~~Cloudflare 不能使用纯静态导出，需要使用 Workers / OpenNext 方式部署。~~

## 常用命令

```bash
pnpm dev        # 开发服务器
pnpm typecheck  # 生成路由类型并执行 TypeScript 检查
pnpm lint       # ESLint 和模块边界检查
pnpm lint:fix   # 自动修复可修复项
pnpm format     # 格式化源码、测试与工程配置
pnpm test       # 隔离的业务回归测试，无需生产凭据
pnpm check      # typecheck、lint、test
pnpm build      # 生产构建
pnpm start      # 运行生产构建
```
