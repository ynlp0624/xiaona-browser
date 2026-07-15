# 🐱 小雫浏览器 (Xiaona Browser) — 二改方案

> 基于 Zen Browser (Firefox 152.0.5) 的完全独立品牌 Fork
> 看板娘：猫羽雫 (Nekoha Shizuku) · 甘城なつき原创角色

---

## 一、品牌信息

| 项目 | 值 |
|------|------|
| 应用名称 | 小雫浏览器 |
| 英文名 | Xiaona Browser |
| 缩写 | xiaona |
| 基础名称 `MOZ_APP_BASENAME` | Xiaona |
| 应用名 `--with-app-name` | xiaona |
| 分发 ID | app.xiaona.browser |
| 域名 | https://xiaona.cc.cd |
| 后台地址 | https://ht.xiaona.cc.cd |
| 默认主页 | https://xiaona.cc.cd |
| 品牌目录 | `configs/branding/release/` |

## 二、配色方案（基于猫羽雫角色卡）

| 颜色 | HEX | 用途 |
|------|-----|------|
| 主色调 (Primary) | `#4A90D9` | 雫代表的蓝色系 · 强调色 |
| 浅蓝 (Light) | `#7BB8F0` | 高光/悬浮态 |
| 深蓝 (Dark) | `#2C5F8A` | 深色强调 |
| 背景蓝 (Bg) | `#1A2332` | 深色模式背景 |
| 卡片蓝 (Card) | `#243447` | 深色模式卡片 |
| 猫耳粉 (Accent) | `#F4A7B9` | 粉色点缀（猫耳内侧色） |
| 白色 (White) | `#F0F4F8` | 文字/浅色背景 |

CSS 变量映射：
```css
--zen-primary-color: #4A90D9;
--xiaona-color-blue: #4A90D9;
--xiaona-color-blue-light: #7BB8F0;
--xiaona-color-blue-dark: #2C5F8A;
--xiaona-color-bg: #1A2332;
--xiaona-color-card: #243447;
--xiaona-color-accent: #F4A7B9;
```

## 二改进度

### 第一阶段：品牌替换
- [ ] 替换所有 Logo 图标（使用 071.jpg）
- [ ] 修改构建配置（mozconfig）
- [ ] 修改品牌名称/分发 ID
- [ ] 替换 about 页面 Logo

### 第二阶段：配色方案
- [ ] 重写 `/src/zen/common/styles/zen-theme.css`
- [ ] 更新深色/浅色方案
- [ ] 更新主题色变量

### 第三阶段：功能定制
- [ ] 欢迎页改造（指向 xiaona.cc.cd）
- [ ] 自定义背景图功能（Bing 随机 + 自定义上传）
- [ ] 后端 API 集成（后台通信）
- [ ] 管理员功能（强制更新、公告）
- [ ] 登录验证模块

### 第四阶段：高级功能
- [ ] C++ 后端连接后台 API
- [ ] 版本更新检查逻辑
- [ ] HTML 注入模块
- [ ] SDK 集成（xnht.js）

## 三、API 后端集成

API 地址：`https://ht.xiaona.cc.cd`

### 核心接口：
1. **认证** — `/api/auth/login`, `/api/auth/register`, `/api/auth/change-password`
2. **更新** — `/api/updates` (GET/POST), `/api/sdk/check-update`
3. **公告** — `/api/announcements`, `/api/sdk/announcements`
4. **卡密** — `/api/cards/generate`, `/api/cards/redeem`, `/api/cards/list`
5. **配置** — `/api/admin/config` (GET/PUT)
6. **调试** — `/api/admin/logs` (POST/GET/DELETE)
7. **用户管理** — `/api/admin/users`, `/api/admin/reset-password`
8. **域名管理** — `/api/admin/domains` (GET/POST/PUT/DELETE)
9. **HTML 注入** — `/api/upload-html`
10. **SDK 公开** — `/api/sdk/check-update`, `/api/sdk/announcements`

### 浏览器端 SDK：
- 文件位置：`- `${ProfD}/chrome/xnht.js`- `${ProfD}/chrome/xiaona-sdk.sys.mjs`
- 功能：自动拉取公告、检查更新、强制锁死、用户认证

## 四、用户认证流程

1. 首次启动 → 弹出登录窗口（chrome 页面）
2. 用户输入账号密码 → POST `/api/auth/login`
3. 获取 JWT token → 存储在 `xiaona.auth.token` pref
4. 后续请求携带 Authorization header
5. 每次启动检查 token 有效性
6. 支持卡密兑换延长有效期

## 五、更新策略

1. 启动时调用 `/api/updates?current=<version>`
2. 对比版本号
3. 有更新 → 弹出公告提示
4. forceUpdate=true → 全屏锁死，禁止浏览
5. 版本号可在后台动态配置

## 六、文件修改清单

```
configs/
├── branding/release/        → 替换图标集
├── common/mozconfig         → 品牌名/分发ID
└── windows/mozconfig       → Windows特定配置

src/zen/
├── common/
│   ├── styles/zen-theme.css    → 主配色
│   ├── styles/schemes/         → 深浅色方案
│   └── zenThemeModifier.js     → 主题逻辑
├── welcome/
│   ├── ZenWelcome.mjs          → 欢迎页逻辑
│   └── zen-welcome.css          → 欢迎页样式
├── mods/ZenMods.mjs            → 主题商店URL
└── [新增] xiaona/              → 小雫专属模块
    ├── XiaonaSDK.sys.mjs       → 后台通信 SDK
    ├── XiaonaAuth.mjs          → 认证模块
    ├── XiaonaBackground.mjs     → 背景图功能
    ├── XiaonaUpdate.mjs         → 更新检查
    ├── XiaonaAnnouncements.mjs  → 公告推送
    └── XiaonaAdminPanel.mjs     → 管理面板
```

## 七、构建命令

```bash
npm run init        # 初始化
npm run build       # 构建
npm run package     # 打包
npm run start       # 运行（开发模式）
```

> 本文件由猫羽雫整理喵~ · 2026-07-15
