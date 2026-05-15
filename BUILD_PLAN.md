# 背单词网站具体建站方案

## 1. 产品定位

建立一个面向中小学学生的听力驱动型背单词网站。核心不是“看单词”，而是“听 → 开口 → 翻转理解 → 输出拼写 → 状态回写”。

## 2. 页面结构

### 2.1 首页 / 课程页

- 顶部深色导航栏。
- 中央展示今日三色卡统计。
- 登录后先检查黄卡。
- 如果有黄卡，弹出强制复习入口，普通课程入口锁定。

### 2.2 学习页

- 全屏大卡片。
- 单词超大字体居中。
- 音标、释义、例句分层显示。
- 黄卡用橙黄背景，紫卡用浅紫背景，白卡用白色。
- 下一词按钮被强制开口锁定。

### 2.3 强制开口模块

流程：

```text
播放英语第 1 遍
播放英语第 2 遍
播放汉语释义第 1 遍
学生开口跟读
浏览器语音识别校验
通过后解锁下一词
```

失败处理：

- 识别失败自动重试。
- 最多 3 次。
- 3 次后允许“我已开口跟读完成”兜底，但仍要求用户主动确认，不能静默跳过。

### 2.4 单词本

- 单词本是控制中心。
- 筛选：全部 / 黄卡 / 紫卡 / 白卡。
- 每行显示：单词、音标、释义、状态、学习进度。
- 支持快速标记黄/紫/白。
- 支持导出 PDF。

### 2.5 听写页

- 键盘输入。
- 手写板输入。
- 语音输入。
- 任意输入方式的结果统一进入校验器。
- 正确则累计正确数，错误则降级到紫卡或黄卡。

### 2.6 数据报告

- 三色卡数量。
- 薄弱词 Top 5。
- 跟读通过率。
- PDF 导出建议。

## 3. 数据模型

前端 MVP 使用 localStorage；生产数据库建议如下：

```sql
CREATE TABLE word_status (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  user_id BIGINT NOT NULL,
  word_id BIGINT NOT NULL,
  card_color ENUM('YELLOW', 'PURPLE', 'WHITE') NOT NULL DEFAULT 'YELLOW',
  correct_count INT DEFAULT 0,
  wrong_count INT DEFAULT 0,
  learn_progress INT DEFAULT 0,
  read_passed BOOLEAN DEFAULT FALSE,
  read_count INT DEFAULT 0,
  last_review_time DATETIME,
  next_review_time DATETIME,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uk_user_word (user_id, word_id)
);
```

## 4. 技术方案

### MVP

- HTML + CSS + 原生 JavaScript。
- Python `http.server` + ReportLab PDF。
- localStorage 保存学习状态。
- Web Speech API 负责 TTS 和语音识别。
- Canvas 负责手写板。

### 生产版

- 前端：Vue 3 / React + TypeScript。
- 后端：Spring Boot / FastAPI / NestJS。
- 数据库：MySQL + Redis。
- PDF：iText7 / Flying Saucer / ReportLab。
- OCR：腾讯云或百度 OCR。
- 部署：Vercel 前端 + 后端 API 服务。

## 5. 首批开发优先级

1. 强制开口锁定链路。
2. 单词本状态管理。
3. 生词 PDF 导出。
4. 手写板 + 键盘输入。
5. 听写结果回写三色卡。
6. 报告与学习配置。
