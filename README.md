# WordMaster 一秒背词网站 MVP

这是根据上传的三份建站文档和 25 张一秒英语参考截图整理并落地的首版可运行网站雏形。

## 已实现的核心能力

1. **强制开口 / 强制复习**
   - 登录/进入首页时检查黄卡生词。
   - 黄卡未完成时弹出强制复习提示。
   - 每个词必须完成：英语发音 2 遍 + 汉语释义 1 遍 + 学生开口跟读。
   - 下一词按钮默认锁定，跟读通过或手动兜底确认后才解锁。
   - 浏览器支持 Web Speech API 时自动识别跟读；不支持时要求学生开口后手动确认。

2. **三色卡状态管理**
   - 黄卡：生词，最高优先级。
   - 紫卡：模糊词，听写/测试错误或不熟练进入。
   - 白卡：熟词。
   - 单词本支持快速切换黄/紫/白状态。
   - 学习页中“发音 + 反转释义”算 1 次学习，累计 3 次后出现升熟按钮。

3. **生词导出 PDF**
   - 单词本页面点击“导出 PDF”。
   - 默认导出黄卡 + 紫卡。
   - 后端接口 `POST /api/export/words-pdf` 使用 ReportLab 生成 A4 PDF。
   - A4 每页 60 个词位，包含单词、音标、释义、状态标签、页眉、页脚。
   - 如果只用静态服务器打开，前端会自动降级到浏览器打印页，可保存为 PDF。

4. **键盘 + 手写板可选输入**
   - 听写页支持键盘输入、手写板 Canvas、语音输入三种模式。
   - 快捷键：`Ctrl+1` 键盘、`Ctrl+2` 手写、`Ctrl+3` 语音。
   - 手写板已完成前端画布与接口钩子；`/api/handwriting/recognize` 预留给腾讯云/百度 OCR。
   - 当前未配置 OCR key 时，可手写后在识别结果框人工确认。

5. **快捷键优先**
   - `Space`：发音。
   - `R`：开始强制跟读。
   - `M`：反转释义。
   - `N`：下一词。
   - `1/2/3`：标记黄/紫/白卡。
   - `Enter`：提交听写答案。

6. **商业化扩展模块**
   - 首页新增今日学习路径、优先复习队列、留存/测试/成就/导出指标。
   - 新增单元测试中心：测试结果自动回写三色卡，并沉淀测试记录。
   - 新增成就墙：首次登录、连续学习、满分测试、掌握词数等徽章自动触发。
   - 新增可跳过过关动画：强制复习完成、升熟、满分、徽章获得时反馈。
   - 单词本升级为黄/紫/白三栏控制中心，支持直接学习、标记、发音和 PDF 导出。
   - 设置页补齐测试频率、听写频率、超级测试频率、动画/声音/快捷键开关。

## 运行方式

### 推荐：带 SQLite + PDF 后端运行

```bash
cd wordmaster-site
python3 -m pip install -r requirements.txt
python3 server.py
```

打开：

```text
http://127.0.0.1:8000
```

首次启动会自动创建本地 SQLite 数据库：

```text
wordmaster.sqlite3
```

可用环境变量覆盖：

```bash
WORDMASTER_DB=/path/to/wordmaster.sqlite3 python3 server.py
WORDMASTER_PORT=8010 python3 server.py
```

### 纯静态运行

```bash
cd wordmaster-site
python3 -m http.server 8000
```

纯静态模式下，PDF 导出会降级为浏览器打印并保存为 PDF。

## 项目结构

```text
wordmaster-site/
├── index.html              # SPA 入口
├── styles.css              # 全站样式，复刻一秒英语克制配色与大卡片布局
├── app.js                  # 前端状态、路由、强制跟读、听写、单词本、导出逻辑
├── server.py               # SQLite 后端 API + 静态服务器 + PDF 导出 + 手写 OCR 预留
├── requirements.txt        # Python 后端依赖
├── tests/                  # 后端数据层与 HTTP API 测试
└── docs/                   # 上传的需求文档副本
```

## 已搭建后端能力

当前 `server.py` 已从单纯 PDF 服务升级为轻量后端：

- SQLite 持久化：用户、单词、三色卡状态、跟读记录、学习事件、设置、徽章、测试记录、导出记录。
- 登录接口：`POST /api/auth/login`，返回 HMAC 签名 token；未带 token 时保留 Demo 学生兜底，方便本地前端渐进迁移。
- 启动数据：自动种子 12 个演示单词和徽章定义。
- 学习 API：支持单词状态更新、跟读记录、听写提交、单元测试提交，并自动回写黄/紫/白卡。
- 报告 API：输出三色卡统计、薄弱词、跟读通过率、最近活动和最近测试。
- PDF 导出：继续支持 `POST /api/export/words-pdf`，可直接使用请求里的 words，也可按数据库状态导出。

### 核心 API

```text
GET  /healthz
POST /api/auth/login
GET  /api/bootstrap
GET  /api/me
GET  /api/units
GET  /api/words?unit=Unit%201&card=YELLOW
POST /api/word-status
POST /api/reading/record
POST /api/dictation/submit
POST /api/tests/submit
GET  /api/test-history
GET  /api/settings
PATCH /api/settings
GET  /api/achievements
GET  /api/report/overview
POST /api/export/words-pdf
POST /api/handwriting/recognize
```

鉴权方式：

```text
Authorization: Bearer <token>
```

### 测试

```bash
python -m unittest discover -s tests -v
```

## 下一步生产化建议

### Phase 1：前端接入后端状态

后端本地版已具备 SQLite 持久化。下一步建议让前端启动时调用 `/api/bootstrap`，再把 `updateWord`、听写提交、跟读提交、设置保存逐步切到 API。

### Phase 2：生产认证与部署形态

当前 token 是本地开发用 HMAC token。生产环境建议升级为正式 JWT、HTTPS、密码重置、账号隔离策略，以及 FastAPI / Spring Boot / NestJS 等更完整的服务框架。

### Phase 3：手写识别接入

`server.py` 中 `/api/handwriting/recognize` 当前是集成占位。生产实现建议：

- 腾讯云 OCR：英文手写识别优先。
- 百度 OCR：中文解释、混合文本备用。
- 超时阈值：3 秒。
- 失败时回退到键盘输入。

### Phase 4：部署

- 前端可以部署到 Vercel / Netlify。
- PDF 与 OCR 后端需要部署为 Python/FastAPI、Node/NestJS 或 Java/Spring Boot 服务。
- 若用 Vercel，需要把 PDF 生成改为 Serverless Function，注意字体文件不要直接公开暴露。

## 设计说明

- 学习界面采用全屏大卡片：隐藏单词本和报表等干扰项。
- 黄卡使用橙黄背景而不是仅边框，强化“生词”状态提醒。
- 强制开口不是单纯播放音频，而是锁住“下一词”操作。
- 单词本不是普通列表，而是全系统状态控制中心。
- PDF 导出默认只导出生词和模糊词，避免熟词占据打印空间。
