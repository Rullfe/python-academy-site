# Python 学习站 2.0

一个可以直接部署在 **Cloudflare Pages + Workers + KV** 上的 Python 系统学习站：12 章教程、代码高亮、自测题、账号登录与 **TOTP 两步验证（2FA）**、跨设备进度同步。纯原生 JavaScript，无框架、无构建依赖（构建脚本只做内容打包）。

线上地址：<https://python-academy-site.pages.dev>

## 功能

- **12 章课程**：入门基础 → 语法进阶 → 工程实践，每章含目标、要点、可复制代码和自测题
- **账号体系**：注册 / 登录 / 退出，密码用 PBKDF2-SHA256 加盐哈希（只存哈希，不存明文）
- **强制 2FA**：注册时即绑定验证器（二维码 + 手动密钥），之后每次登录都要输入 6 位动态码
- **自测与错题本**：选项选中不显示对错，提交后才判分并锁定答案；答错的题自动进入错题本（保留你的选择、正确答案与解析），支持按章节回看
- **进度同步**：本地 localStorage 与 KV 双向合并（取并集），换设备接着学
- **阅读体验**：深浅主题、目录跟随、阅读进度条、章节内 TOC、全文搜索（按 `/` 聚焦）
- **响应式**：桌面三栏、移动端抽屉 + 浮动搜索，按钮文字自适应不溢出

## 目录结构

```
src/
  index.html      页面骨架
  style.css       设计系统（CSS 变量 / 玻璃顶栏 / 渐变按钮 / 深色主题）
  app.js          路由与视图、进度同步、登录与 2FA 交互
  _worker.js      Pages Functions：静态资源 + /api/* 接口
  content.mjs     站点元信息（标题、主题色、hero 文案）
  content/        课程内容分卷（part1/2/3.mjs）
scripts/build.mjs 构建：校验章节 id、清理代码块空行、产出 dist
wrangler.toml     Pages 项目与 KV 绑定（本地开发用）
```

## 本地开发

```bash
npm install
npm run build      # 生成 dist/
npm run dev        # 构建后启动 wrangler pages dev dist
```

首次本地跑需要 KV 绑定，`wrangler.toml` 里已写好 `[[kv_namespaces]] binding = "USERS"`。

## 部署到 Cloudflare Pages

```bash
npx wrangler login
npx wrangler pages project create python-academy-site --production-branch=main
npx wrangler kv namespace create USERS          # 记下返回的 id
# 把 id 填进 wrangler.toml，然后在控制台 Settings → Bindings 给
# Production / Preview 都加上 KV 绑定：变量名 USERS
npm run deploy
```

或者用 API 一次性绑定（把 `<ACCOUNT_ID>`、`<TOKEN>`、`<KV_ID>` 换成自己的）：

```bash
curl -X PATCH "https://api.cloudflare.com/client/v4/accounts/<ACCOUNT_ID>/pages/projects/python-academy-site" \
  -H "Authorization: Bearer <TOKEN>" -H "Content-Type: application/json" \
  -d '{"deployment_configs":{"production":{"kv_namespaces":{"USERS":{"namespace_id":"<KV_ID>"}}},"preview":{"kv_namespaces":{"USERS":{"namespace_id":"<KV_ID>"}}}}}'
```

## API

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET  | `/api/health` | 健康检查 |
| GET  | `/api/chapters` | 章节列表 |
| GET  | `/api/chapter/:id` | 单章内容 |
| GET  | `/api/course` | 完整课程 JSON |
| POST | `/api/auth/register` | 注册，返回 TOTP 密钥与 otpauth |
| POST | `/api/auth/bind` | 用动态码完成绑定并登录（下发 Cookie） |
| POST | `/api/auth/login` | 校验密码，返回 2FA challenge |
| POST | `/api/auth/2fa` | 校验动态码，下发会话 Cookie |
| POST | `/api/auth/resume` | 未绑定完的账号：校验密码后取回密钥继续绑定 |
| GET  | `/api/auth/me` | 当前登录用户 |
| POST | `/api/auth/logout` | 退出登录 |
| GET/PUT | `/api/progress` | 读取 / 保存学习进度（含 `sub` 提交状态与 `wrong` 错题本） |

## 安全说明

- PBKDF2-SHA256，随机 16 字节盐，迭代次数 20000（兼顾免费版 Workers 的 CPU 预算）
- TOTP：HMAC-SHA1、30 秒周期、±1 个时间窗口容错
- 会话：随机 token 存 KV，7 天 TTL，HttpOnly + Secure + SameSite=Lax Cookie
- 登录失败按用户名计数，5 分钟内超过 8 次即 429
- 进度写入做体积与结构校验（章节数、题目数、载荷上限）

## License

MIT
