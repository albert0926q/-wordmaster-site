# Codex 建站任务说明

你正在接手 WordMaster 背单词网站 MVP。请基于当前项目继续工程化开发。

## 必须保留的产品要求

1. 强制开口：
   - 有黄卡时，登录后必须进入强制复习。
   - 每个词播放英语 2 遍、汉语 1 遍。
   - 学生必须开口跟读，未通过时下一词禁用。
   - 语音识别失败最多重试 3 次，之后允许手动确认但必须记录兜底。

2. 生词导出 PDF：
   - 默认导出黄卡 + 紫卡。
   - 支持只导出黄卡。
   - A4，每页最多 60 个词位。
   - 每个词位包含单词、音标、释义、状态标签。
   - 页眉包含用户名、导出日期、生词本标题。
   - 页脚包含页码。

3. 手写板 + 键盘可选输入：
   - 听写页支持键盘输入和手写 Canvas 输入。
   - 输入模式可用 Ctrl+1 / Ctrl+2 / Ctrl+3 切换。
   - 手写识别接口为 /api/handwriting/recognize，后续接腾讯云/百度 OCR。

## 当前技术实现

- 前端：原生 HTML/CSS/JS SPA。
- 后端：Python `http.server` + ReportLab PDF。
- 数据：localStorage 演示数据。
- 语音：浏览器 SpeechSynthesis + Web Speech API。

## 建议下一步

1. 拆成 Vue 3 / React + TypeScript 项目。
2. 引入后端数据库，迁移 localStorage 状态。
3. 实现真实账号体系和 JWT。
4. 接入 OCR。
5. 增加单元测试和 E2E 测试。
6. 上 Vercel/后端云服务部署。
