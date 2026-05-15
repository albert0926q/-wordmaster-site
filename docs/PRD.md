# 词汇记忆系统 — 产品需求文档（PRD）
> 版本：v1.1  
> 日期：2026-05-10  
> 目标读者：前端/后端/测试开发人员  
> 产品参考：一秒英语（保留核心机制，新增差异化功能）

---

## 一、产品概述

### 1.1 产品定位

面向中小学学生的**听力驱动型词汇记忆系统**，在一秒英语核心机制基础上，新增多输入方式、数据导出、游戏化等差异化功能。

### 1.2 核心设计原则

| 原则 | 说明 |
|------|------|
| **系统决策代替用户决策** | 复习时间/内容由系统判断，用户只需按流程操作 |
| **强制复习不可跳过** | 登录即触发，保障记忆效果 |
| **多输入方式并行** | 支持键盘打字 / 手写板 / 语音输入 |
| **三色状态精细化管理** | 黄卡（生词）→ 紫卡（模糊词）→ 白卡（熟词） |
| **数据开放** | 学习数据可导出，用户拥有自己的数据 |
| **强制跟读** | 每个单词必须跟读：两遍英语 + 一遍汉语，强化发音记忆 |
| **快捷键优先** | 所有高频操作支持键盘快捷键，减少鼠标依赖 |

### 1.3 核心流程

```
登录 → 强制复习（不可跳过） → 主功能界面
                                    ├── 单元学习（新词首次接触 + 强制跟读：两遍英语+一遍汉语）
                                    ├── 单元复习（二次巩固 + 强制跟读）
                                    ├── 单元测试（验证掌握）
                                    ├── 听写训练（拼写输出 + 快捷键支持）
                                    ├── 智能拼写（多输入方式 + 快捷键支持）
                                    └── 单词本（三色卡管理 + 快捷键支持）
```

---

## 二、功能需求

---

### 功能模块一：三色卡状态管理

#### 2.1.1 需求概述

在一秒英语「黄卡/白卡」双状态基础上，新增**紫卡（模糊词）**中间状态，实现更精细的记忆状态管理。

#### 2.1.2 状态定义

| 卡片颜色 | 状态名称 | 定义 | 复习优先级 |
|---------|---------|------|-----------|
| 🟡 黄卡 | 生词 | 完全不认识或错误率 > 70% | **最高**，每次强制复习必出现 |
| 🟣 紫卡 | 模糊词 | 认识但不熟练，错误率 30%~70% | **中**，降低出现频率 |
| ⚪ 白卡 | 熟词 | 熟练掌握，错误率 < 30% | **低**，按遗忘曲线周期性出现 |

#### 2.1.3 状态转换规则

```
        ┌────────── 拼写正确 + 点击"对号" ──────────┐
        ▼                                          │
   🟡黄卡 ── 拼写正确但不确定 ──► 🟣紫卡         │
        ▲                                          ▼
        └── 拼写错误 ───────────────┘          ⚪白卡
                                                     │
                                             拼写错误 ──► 🟣紫卡 或 🟡黄卡
                                                     │
                                             （根据错误频率判定目标状态）
```

**详细转换逻辑：**

| 当前状态 | 触发条件 | 目标状态 |
|---------|---------|---------|
| 黄卡 | 拼写正确 + 用户点击"对号"确认 | → 白卡（直接毕业） |
| 黄卡 | 拼写正确但用户未点"对号"（系统判断模糊） | → 紫卡 |
| 黄卡 | 拼写错误 | → 黄卡（保持） |
| 紫卡 | 拼写正确 + 连续2次通过 | → 白卡 |
| 紫卡 | 拼写错误 | → 黄卡（降级） |
| 白卡 | 听写/测试错误 | → 紫卡（轻微错误）或黄卡（严重错误） |
| 白卡 | 超过N天未复习（遗忘曲线触发） | → 紫卡（召回） |

#### 2.1.4 数据模型

```sql
-- 单词状态表
CREATE TABLE word_status (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    word_id BIGINT NOT NULL,
    card_color ENUM('YELLOW', 'PURPLE', 'WHITE') NOT NULL DEFAULT 'YELLOW',
    correct_count INT DEFAULT 0,       -- 连续正确次数
    wrong_count INT DEFAULT 0,         -- 近期错误次数
    last_review_time DATETIME,        -- 上次复习时间
    next_review_time DATETIME,        -- 下次应复习时间（遗忘曲线计算）
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uk_user_word (user_id, word_id)
);
```

#### 2.1.5 前端展示要求

- 单词本页面**三栏布局**：黄卡区 / 紫卡区 / 白卡区
- 每个卡片显示：单词原文、音标、释义、状态标签
- 支持拖拽切换状态（高级交互，可选）
- 各区顶部显示词汇数量统计

---

### 功能模块二：生词导出（PDF）

#### 2.2.1 需求概述

用户可将当前生词（黄卡+紫卡）导出为PDF文件，用于打印或离线复习。

#### 2.2.2 功能规格

**导出范围选项：**
- [ ] 仅导出黄卡（生词）
- [x] 导出黄卡 + 紫卡（默认）
- [ ] 自定义选择单词

**PDF规格：**
- 页面尺寸：A4
- 布局：每页最多 **60个单词位**（与WordMaster生词本规格一致）
- 每个单词位包含：单词、音标、释义、状态标签（黄/紫）
- 页眉：用户名 + 导出日期 + "生词本"标题
- 页脚：页码

**导出触发方式：**
1. 单词本页面 → 点击"导出PDF"按钮
2. 选择导出范围 → 点击确认
3. 系统生成PDF → 自动下载

#### 2.2.3 API设计

```
POST /api/export/words-pdf
Request:
{
    "user_id": 123,
    "scope": "YELLOW_PURPLE" | "YELLOW" | "CUSTOM",
    "word_ids": [1, 2, 3],  // scope=CUSTOM时必填
    "format": "A4_60"        // A4纸，每页60词位
}

Response:
{
    "code": 0,
    "data": {
        "file_url": "https://cdn.example.com/exports/words_20260510.pdf",
        "file_name": "生词本_20260510.pdf",
        "word_count": 47
    }
}
```

#### 2.2.4 后端实现要点

- 使用 **iText7** 或 **Flying Saucer** 生成PDF（Java/Spring Boot）
- **中文乱码问题**：务必嵌入中文字体（SimHei或Noto Sans CJK），参考WordMaster已有解决方案
- 生成后上传至CDN，返回下载链接
- 文件保留7天，自动清理

---

### 功能模块三：成就徽章系统

#### 2.3.1 需求概述

通过成就徽章激励学生持续学习，增加游戏化和成就感。

#### 2.3.2 徽章定义

| 徽章ID | 名称 | 触发条件 | 图标描述 |
|--------|------|---------|---------|
| BADGE_FIRST_LOGIN | 初次见面 | 首次登录 | 🎉 笑脸图标 |
| BADGE_7DAY_STREAK | 坚持一周 | 连续登录7天 | 🔥 火焰图标 |
| BADGE_30DAY_STREAK | 月度达人 | 连续登录30天 | 👑 皇冠图标 |
| BADGE_100_WORDS | 百词斩 | 累计掌握100词（白卡） | ⚡ 闪电图标 |
| BADGE_500_WORDS | 词汇达人 | 累计掌握500词 | 💎 钻石图标 |
| BADGE_1000_WORDS | 词汇大师 | 累计掌握1000词 | 🏆 奖杯图标 |
| BADGE_UNIT_10 | 单元终结者 | 完成10个单元测试 | 🎯 靶心图标 |
| BADGE_PERFECT_TEST | 完美测试 | 单元测试100分 | ⭐ 星星图标 |
| BADGE_SPEED_TYPING | 打字高手 | 打字速度达100字符/分钟 | ⌨️ 键盘图标 |
| BADGE_NIGHT_OWL | 深夜学霸 | 晚上10点后完成学习 | 🌙 月亮图标 |

#### 2.3.3 触发机制

```java
// 伪代码：徽章检查服务
public class BadgeService {
    public void checkAndAwardBadges(User user, LearningEvent event) {
        switch (event.getType()) {
            case LOGIN:
                checkStreakBadges(user);
                break;
            case WORD_MASTERED:  // 黄卡→白卡
                checkWordCountBadges(user);
                break;
            case UNIT_TEST_PASSED:
                checkUnitBadges(user, event);
                if (event.getScore() == 100) awardBadge(user, "BADGE_PERFECT_TEST");
                break;
        }
    }
}
```

#### 2.3.4 数据模型

```sql
-- 徽章定义表
CREATE TABLE badge_definition (
    badge_id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description VARCHAR(255),
    icon_url VARCHAR(255),
    trigger_condition JSON       -- 触发条件配置
);

-- 用户徽章记录表
CREATE TABLE user_badge (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    badge_id VARCHAR(50) NOT NULL,
    awarded_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    displayed BOOLEAN DEFAULT TRUE,  -- 是否在个人主页展示
    UNIQUE KEY uk_user_badge (user_id, badge_id),
    FOREIGN KEY (badge_id) REFERENCES badge_definition(badge_id)
);
```

#### 2.3.5 前端展示

- **成就墙**：个人中心页面，网格展示所有徽章（已获得的高亮，未获得的灰度）
- **新徽章弹窗**：获得新徽章时，弹出动画提示（配合过关动画系统）
- **分享功能**：可将成就墙截图分享至社交媒体

---

### 功能模块四：过关动画

#### 2.4.1 需求概述

在关键学习节点播放动画效果，增强成就感与学习动力。

#### 2.4.2 动画触发节点

| 触发节点 | 动画类型 | 说明 |
|---------|---------|------|
| 完成一个单元学习 | 🎊 撒花动画 | 轻量级庆祝 |
| 单元测试满分 | 🏆 奖杯动画 | 高级庆祝，带音效 |
| 连续登录 streak 增加 | 🔥 火焰动画 | streak数字动态增长 |
| 获得新徽章 | 🎉 徽章弹出动画 | 徽章飞来+发光效果 |
| 升级（如：白卡数达100） | ⭐ 升级光效 | 全屏闪光效果 |
| 拼写正确（每次） | ✅ 对号闪烁 | 轻量反馈，不打断节奏 |
| 拼写错误（每次） | ❌ 错号抖动 | 红色抖动提示 |

#### 2.4.3 技术实现建议

**前端（Vue3）：**
```vue
<!-- 过关动画组件 -->
<template>
  <Transition name="celebrate">
    <div v-if="show" class="celebration-overlay">
      <canvas ref="confettiCanvas"></canvas>
      <div class="badge-popup">
        <img :src="badgeIcon" />
        <p>{{ badgeName }}</p>
      </div>
    </div>
  </Transition>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import confetti from 'canvas-confetti';  // 推荐库

const props = defineProps({
  type: String,  // 'unit_complete' | 'perfect_test' | 'badge'
});

const playAnimation = () => {
  if (props.type === 'perfect_test') {
    confetti({ particleCount: 150, spread: 70, origin: { y: 0.6 } });
  }
  // ...
};
</script>
```

**推荐库：**
- `canvas-confetti`：撒花/纸屑效果（轻量，推荐）
- `lottie-web`：播放AE导出的JSON动画（高质量，适合徽章弹出）
- 自制CSS动画：对号/错号闪烁（轻量反馈）

#### 2.4.4 动画配置

```json
// animation-config.json
{
  "unit_complete": {
    "type": "confetti",
    "duration": 1500,
    "can_skip": true
  },
  "perfect_test": {
    "type": "confetti + trophy",
    "duration": 3000,
    "can_skip": true,
    "sound": "trophy.mp3"
  },
  "badge_earned": {
    "type": "lottie",
    "animation_path": "/animations/badge_popup.json",
    "duration": 2000,
    "can_skip": true
  }
}
```

**重要原则：**
- 所有动画**可跳过**（按ESC或点击跳过）
- 动画时长不超过3秒（不中断学习节奏）
- 提供"关闭动画"设置选项（用户偏好）

---

### 功能模块五：测试频率设置

#### 2.5.1 需求概述

允许用户或老师配置测试频率，适配不同学习节奏的需求。

#### 2.5.2 频率配置项

| 配置项 | 选项 | 说明 |
|--------|------|------|
| 单元测试频率 | 每单元学完立即测试（默认） / 每2单元一测 / 每天结束时统一测 | 控制测试节奏 |
| 强制复习频率 | 每次登录（默认） / 每天最多1次 / 手动触发 | 复习提醒强度 |
| 全测试范围 | 整本书（默认） / 自定义单元范围 | 测试范围选择 |
| 超级测试频率 | 每周一次（默认） / 每两周 / 手动 | 跨书本综合测试 |
| 听写训练频率 | 每单元后（默认） / 每学习目标词数后 | 拼写训练节奏 |

#### 2.5.3 数据模型

```sql
-- 用户学习配置表
CREATE TABLE user_learning_config (
    user_id BIGINT PRIMARY KEY,
    unit_test_frequency ENUM('AFTER_EACH_UNIT', 'AFTER_2_UNITS', 'DAILY_END') DEFAULT 'AFTER_EACH_UNIT',
    review_trigger ENUM('EVERY_LOGIN', 'MAX_ONCE_PER_DAY', 'MANUAL') DEFAULT 'EVERY_LOGIN',
    dictation_frequency ENUM('AFTER_EACH_UNIT', 'AFTER_N_WORDS') DEFAULT 'AFTER_EACH_UNIT',
    dictation_word_count INT DEFAULT 30,  -- frequency=AFTER_N_WORDS时生效
    super_test_frequency ENUM('WEEKLY', 'BIWEEKLY', 'MANUAL') DEFAULT 'WEEKLY',
    animation_enabled BOOLEAN DEFAULT TRUE,
    sound_enabled BOOLEAN DEFAULT TRUE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES user(id)
);
```

#### 2.5.4 前端配置界面

```
┌──────────────────────────────────────┐
│  ⚙️ 学习设置                           │
├──────────────────────────────────────┤
│  单元测试频率：                         │
│  ● 每单元学完立即测试（默认）            │
│  ○ 每2个单元测试一次                  │
│  ○ 每天学习结束时统一测试              │
├──────────────────────────────────────┤
│  强制复习触发：                         │
│  ● 每次登录时（默认）                   │
│  ○ 每天最多一次                       │
│  ○ 手动触发                          │
├──────────────────────────────────────┤
│  动画效果： ☑️ 开启（可取消）          │
│  声音效果： ☑️ 开启（可取消）          │
└──────────────────────────────────────┘
```

---

### 功能模块六：手写输入支持

#### 2.6.1 需求概述

在听写/拼写训练中，支持手写板（触屏）输入，适配不会打字或偏好手写的用户。

#### 2.6.2 功能规格

**支持设备：**
- 触屏笔记本电脑（Windows Touch / iPad / Android平板）
- 数位板（Wacom等）
- 鼠标绘制（降级方案，体验较差）

**手写识别流程：**
```
系统朗读单词
    │
    ▼
用户在画布上手写拼写
    │
    ▼
点击"确认"按钮
    │
    ▼
前端将画布图像发送至识别API
    │
    ▼
识别API返回识别结果（候选词列表）
    │
    ▼
系统比对候选词与正确答案
    │
    ├── 匹配成功 → 视为拼写正确 → 状态转换
    └── 匹配失败 → 视为拼写错误 → 保持生词
```

#### 2.6.3 技术实现方案

**方案一：调用云端手写识别API（推荐）**

| API | 优势 | 劣势 |
|-----|------|------|
| 腾讯云手写识别 | 中文/英文均支持，准确率高 | 需要API费用 |
| 百度OCR手写识别 | 中文强，英文一般 | 需要API费用 |
| Google Vision API | 英文识别准确率高 | 需要翻墙，延迟较高 |

**方案二：前端本地识别（高级，可选）**
- 使用 `MyScript` 或 `TensorFlow.js` 手写识别模型
- 优点：无网络延迟，无API费用
- 缺点：英文识别准确率较低，模型文件较大

**推荐方案：腾讯云API（英文手写识别）+ 本地简单匹配兜底**

#### 2.6.4 前端实现（Vue3）

```vue
<template>
  <div class="handwriting-input">
    <!-- 模式切换 -->
    <div class="mode-switch">
      <button :class="{active: mode==='typing'}" @click="mode='typing'">⌨️ 打字</button>
      <button :class="{active: mode==='handwriting'}" @click="mode='handwriting'">✍️ 手写</button>
      <button :class="{active: mode==='voice'}" @click="mode='voice'">🎤 语音</button>
    </div>

    <!-- 手写画布 -->
    <div v-if="mode==='handwriting'" class="canvas-container">
      <canvas ref="handwritingCanvas" 
              @mousedown="startDraw" 
              @mousemove="draw"
              @mouseup="endDraw"
              @touchstart="startDraw"
              @touchmove="draw"
              @touchend="endDraw">
      </canvas>
      <div class="canvas-actions">
        <button @click="clearCanvas">清除</button>
        <button @click="submitHandwriting" class="primary">确认</button>
      </div>
    </div>

    <!-- 识别结果确认 -->
    <div v-if="recognitionResult" class="recognition-result">
      <p>识别结果：{{ recognitionResult }}</p>
      <button @click="confirmResult(true)">✅ 正确</button>
      <button @click="confirmResult(false)">❌ 错误</button>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { recognizeHandwriting } from '@/api/handwriting';

const mode = ref('typing');  // 'typing' | 'handwriting' | 'voice'
const handwritingCanvas = ref(null);
const recognitionResult = ref('');

const submitHandwriting = async () => {
  const canvas = handwritingCanvas.value;
  const imageData = canvas.toDataURL('image/png');
  
  // 调用识别API
  const result = await recognizeHandwriting(imageData);
  recognitionResult.value = result.candidates[0];  // 取最高置信度结果
};

const confirmResult = (isCorrect) => {
  if (isCorrect) {
    // 拼写正确，状态转换
    emit('spelling-correct');
  } else {
    // 拼写错误，保持生词
    emit('spelling-wrong');
  }
  recognitionResult.value = '';
  clearCanvas();
};
</script>
```

#### 2.6.5 后端API

```
POST /api/handwriting/recognize
Request:
{
    "image_base64": "iVBORw0KGgo...",  // Canvas图像Base64
    "language": "en",                  // 识别语言
    "candidates": 3                   // 返回候选词数量
}

Response:
{
    "code": 0,
    "data": {
        "candidates": ["apple", "apply", "appla"],
        "confidence": [0.92, 0.75, 0.31]
    }
}
```

**后端实现要点：**
- 调用腾讯云/百度OCR API
- 设置超时（≤3秒），超时则降级为"识别失败，请重新书写"
- 缓存常见单词的识别结果（Redis），减少API调用

#### 2.6.6 语音输入（补充）

语音输入作为手写输入的并行方案，流程类似：

```
系统朗读单词 → 用户跟读 → 浏览器Web Speech API识别 → 比对答案 → 状态转换
```

**技术要点：**
- 使用浏览器原生 `Web Speech API`（免费，无需后端）
- 兼容性：Chrome/Edge支持良好，Safari部分支持
- 降级方案：不支持的浏览器自动切换到打字模式

```javascript
// 前端语音识别
const recognition = new webkitSpeechRecognition();
recognition.lang = 'en-US';
recognition.onresult = (event) => {
  const spokenWord = event.results[0][0].transcript.trim();
  checkSpelling(spokenWord);
};
recognition.start();
```

---

### 功能模块七：强制跟读设置

#### 2.7.1 需求概述

每个单词在学习过程中，**必须完成跟读**才能进入下一个词。系统依次播放：**两遍英语发音 + 一遍汉语释义**，学生需要跟读，系统通过语音识别校验发音。

> 基于语言习得理论：听 → 跟读 → 输出，是最自然的语言记忆路径。

#### 2.7.2 跟读流程

```
系统显示单词 + 释义
    │
    ▼
[英语发音 × 2]  ← 系统自动播放，学生跟读
    │
    ▼
[汉语释义 × 1]  ← 系统播放汉语，帮助理解
    │
    ▼
[学生跟读]  ← 学生大声跟读
    │
    ▼
[语音识别校验]  ← 浏览器Web Speech API识别跟读内容
    │
    ├── 识别成功 + 置信度 > 70% → ✅ 通过，进入下一词
    └── 识别失败或置信度低 → ❌ 提示"请再跟读一遍"，重新播放
```

#### 2.7.3 强制机制

- **不可跳过**：跟读未完成，按钮置灰，不能进入下一词
- **最多重试3次**：3次跟读未通过，系统标记该词为"需重点练习"，但仍允许进入下一词（避免卡住）
- **跟读次数记录**：每个词的跟读次数计入学习数据

#### 2.7.4 语音识别校验

**技术方案：浏览器Web Speech API（免费，无需后端）**

```javascript
// 前端跟读识别
const recognition = new webkitSpeechRecognition();
recognition.lang = 'en-US';
recognition.continuous = false;
recognition.interimResults = false;

recognition.onresult = (event) => {
  const spoken = event.results[0][0].transcript.trim().toLowerCase();
  const targetWord = currentWord.toLowerCase();
  const confidence = event.results[0][0].confidence;
  
  if (confidence > 0.7 && spoken.includes(targetWord)) {
    markReadingPassed();
  } else {
    promptRetry();
  }
};

recognition.onerror = () => {
  // 识别失败，允许手动确认（降级方案）
  showManualConfirmButton();
};

// 触发跟读
function startReading() {
  playSound(2);  // 播放2遍英语
  setTimeout(() => playMeaning(1), 2000);  // 播放1遍汉语
  setTimeout(() => recognition.start(), 3000);  // 开始识别跟读
}
```

**降级方案：**
- 浏览器不支持Web Speech API → 显示"跟读完成"按钮，学生自行确认
- 环境嘈杂识别失败 → 允许点击"跳过跟读"（但记录为"未跟读"）

#### 2.7.5 数据模型

```sql
-- 跟读记录表（新增）
CREATE TABLE word_reading_record (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    word_id BIGINT NOT NULL,
    read_count INT DEFAULT 0,          -- 跟读次数
    last_confidence DECIMAL(3,2),      -- 最后一次跟读置信度
    passed BOOLEAN DEFAULT FALSE,       -- 是否通过跟读
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uk_user_word (user_id, word_id),
    FOREIGN KEY (user_id) REFERENCES user(id),
    FOREIGN KEY (word_id) REFERENCES word(id)
);

-- 在 word_status 表中新增字段
ALTER TABLE word_status 
    ADD COLUMN read_passed BOOLEAN DEFAULT FALSE COMMENT '跟读是否通过',
    ADD COLUMN read_count INT DEFAULT 0 COMMENT '跟读次数';
```

#### 2.7.6 前端界面

```
┌──────────────────────────────────────┐
│  🔊 apple   /ˈæp.əl/    [🔊发音]  │
│  释义：苹果                            │
├──────────────────────────────────────┤
│  🎤 跟读进度                         │
│  [英语×2] ✅ ✅  [汉语×1] ✅        │
│                                      │
│  🎤 请跟读：apple                   │
│  [正在识别...]                       │
│                                      │
│  ✅ 跟读通过！                       │
│  [进入下一词 → ]                     │
└──────────────────────────────────────┘
```

---

### 功能模块八：快捷键支持

#### 2.8.1 需求概述

鼠标点击效率低下，尤其在高频重复的词汇记忆场景中。**所有高频操作必须支持键盘快捷键**，让用户手不离开键盘完成整个学习流程。

#### 2.8.2 快捷键映射表

**全局快捷键：**

| 快捷键 | 功能 | 适用场景 |
|--------|------|---------|
| `Space` | 播放/重播当前单词发音 | 所有页面 |
| `Enter` | 确认输入/提交答案 | 听写/拼写页面 |
| `Escape` | 跳过当前动画/返回上一页 | 所有页面 |
| `↑` `↓` | 切换单词卡片 | 单词本页面 |
| `1` | 标记为生词（黄卡） | 单词本页面 |
| `2` | 标记为模糊词（紫卡） | 单词本页面 |
| `3` | 标记为熟词（白卡） | 单词本页面 |
| `Ctrl + Enter` | 快速提交（不点按钮） | 所有输入页面 |

**学习页面专属快捷键：**

| 快捷键 | 功能 |
|--------|------|
| `Space` | 跟读：播放发音（按一次播放一遍，快速按两次=播放两遍） |
| `R` | 重播：重新播放当前单词 |
| `M` | 播放汉语释义 |
| `Enter` | 跟读完成确认 |
| `N` | 下一词（跟读通过后） |
| `B` | 上一词 |

**输入模式切换快捷键：**

| 快捷键 | 功能 |
|--------|------|
| `Ctrl + 1` | 切换到打字输入 |
| `Ctrl + 2` | 切换到手写输入 |
| `Ctrl + 3` | 切换到语音输入 |

#### 2.8.3 前端实现（Vue3）

```vue
<template>
  <div class="learning-page" @keydown="handleKeyDown" tabindex="0">
    <!-- 页面内容 -->
    <word-card :word="currentWord" />
    
    <!-- 快捷键提示条 -->
    <div class="shortcut-hint-bar">
      <span>💡 快捷键：Space 发音 | Enter 确认 | N 下一词</span>
      <button @click="toggleHint">{{ showHint ? '隐藏提示' : '显示快捷键' }}</button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';

const handleKeyDown = (event) => {
  // 如果当前在输入框中，不拦截快捷键
  if (event.target.tagName === 'INPUT' || event.target.tagName === 'TEXTAREA') {
    if (event.key === 'Escape') {
      event.target.blur();  // 输入框失焦
    }
    return;
  }
  
  switch(event.key) {
    case ' ':
      event.preventDefault();
      playWordSound();
      break;
    case 'Enter':
      event.preventDefault();
      confirmInput();
      break;
    case 'Escape':
      event.preventDefault();
      skipAnimationOrGoBack();
      break;
    case 'n':
    case 'N':
      if (readPassed.value) nextWord();
      break;
    case 'r':
    case 'R':
      replaySound();
      break;
    case 'm':
    case 'M':
      playMeaning();
      break;
    case '1':
      markAsYellow();
      break;
    case '2':
      markAsPurple();
      break;
    case '3':
      markAsWhite();
      break;
  }
};

onMounted(() => {
  window.addEventListener('keydown', handleKeyDown);
});

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeyDown);
});
</script>
```

#### 2.8.4 快捷键提示系统

**设计原则：**
- 新手模式：页面底部常驻快捷键提示条
- 熟练模式：提示条可隐藏，按 `?` 键唤出快捷键帮助面板
- 快捷键帮助面板：

```
┌──────────────────────────────────────┐
│  ❓ 快捷键帮助                        │
├──────────────────────────────────────┤
│  全局                                │
│  Space       播放发音                 │
│  Enter       确认/提交                │
│  Escape     返回/跳过动画             │
│  Ctrl+1     打字输入                 │
│  Ctrl+2     手写输入                 │
│  Ctrl+3     语音输入                 │
│                                      │
│  学习页面                            │
│  R           重播                     │
│  M           播放释义                 │
│  N           下一词                   │
│  1/2/3       标记黄/紫/白卡          │
│                                      │
│  [关闭]                             │
└──────────────────────────────────────┘
```

#### 2.8.5 快捷键冲突处理

| 冲突场景 | 处理方案 |
|---------|---------|
| 输入框获得焦点时 | 快捷键不触发，仅 `Escape` 生效（失焦） |
| 动画播放时按快捷键 | 先跳过动画，再执行快捷键功能 |
| 多个快捷键同时按 | 按优先级：`Escape` > `Space` > `Enter` |

---

## 三、数据库设计总览

```sql
-- 用户表（已有，示意）
CREATE TABLE user (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) NOT NULL UNIQUE,
    -- ... 其他字段
);

-- 单词表（已有，示意）
CREATE TABLE word (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    word VARCHAR(100) NOT NULL,
    phonetic VARCHAR(100),
    meaning TEXT,
    unit_id BIGINT,
    -- ...
);

-- 单词状态表（新增字段）
CREATE TABLE word_status (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    word_id BIGINT NOT NULL,
    card_color ENUM('YELLOW', 'PURPLE', 'WHITE') NOT NULL DEFAULT 'YELLOW',
    correct_count INT DEFAULT 0,
    wrong_count INT DEFAULT 0,
    read_passed BOOLEAN DEFAULT FALSE COMMENT '跟读是否通过',
    read_count INT DEFAULT 0 COMMENT '跟读次数',
    last_review_time DATETIME,
    next_review_time DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uk_user_word (user_id, word_id)
);

-- 跟读记录表（新增）
CREATE TABLE word_reading_record (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    word_id BIGINT NOT NULL,
    read_count INT DEFAULT 0 COMMENT '跟读次数',
    last_confidence DECIMAL(3,2) COMMENT '最后一次跟读置信度',
    passed BOOLEAN DEFAULT FALSE COMMENT '是否通过跟读',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uk_user_word (user_id, word_id),
    FOREIGN KEY (user_id) REFERENCES user(id),
    FOREIGN KEY (word_id) REFERENCES word(id)
);

-- 用户学习配置表（新增）
CREATE TABLE user_learning_config (
    user_id BIGINT PRIMARY KEY,
    unit_test_frequency ENUM('AFTER_EACH_UNIT', 'AFTER_2_UNITS', 'DAILY_END') DEFAULT 'AFTER_EACH_UNIT',
    review_trigger ENUM('EVERY_LOGIN', 'MAX_ONCE_PER_DAY', 'MANUAL') DEFAULT 'EVERY_LOGIN',
    dictation_frequency ENUM('AFTER_EACH_UNIT', 'AFTER_N_WORDS') DEFAULT 'AFTER_EACH_UNIT',
    dictation_word_count INT DEFAULT 30,
    super_test_frequency ENUM('WEEKLY', 'BIWEEKLY', 'MANUAL') DEFAULT 'WEEKLY',
    force_reading BOOLEAN DEFAULT TRUE COMMENT '是否启用强制跟读',
    reading_english_count INT DEFAULT 2 COMMENT '跟读英语遍数',
    reading_chinese_count INT DEFAULT 1 COMMENT '跟读汉语遍数',
    shortcut_enabled BOOLEAN DEFAULT TRUE COMMENT '是否启用快捷键',
    animation_enabled BOOLEAN DEFAULT TRUE,
    sound_enabled BOOLEAN DEFAULT TRUE,
    input_mode ENUM('TYPING', 'HANDWRITING', 'VOICE', 'AUTO') DEFAULT 'AUTO',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES user(id)
);

-- 徽章定义表（新增）
CREATE TABLE badge_definition (
    badge_id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description VARCHAR(255),
    icon_url VARCHAR(255),
    trigger_condition JSON,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 用户徽章记录表（新增）
CREATE TABLE user_badge (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    badge_id VARCHAR(50) NOT NULL,
    awarded_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    displayed BOOLEAN DEFAULT TRUE,
    UNIQUE KEY uk_user_badge (user_id, badge_id),
    FOREIGN KEY (badge_id) REFERENCES badge_definition(badge_id),
    FOREIGN KEY (user_id) REFERENCES user(id)
);

-- 导出记录表（新增）
CREATE TABLE export_record (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    export_type ENUM('PDF', 'EXCEL', 'IMAGE') NOT NULL,
    scope VARCHAR(50) NOT NULL,
    file_url VARCHAR(255),
    word_count INT,
    expires_at DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES user(id)
);
```

---

## 四、非功能需求

### 4.1 性能要求

| 指标 | 要求 |
|------|------|
| 页面加载时间 | ≤ 2秒（首次），≤ 1秒（二次） |
| 手写识别响应 | ≤ 3秒 |
| 语音识别响应 | ≤ 2秒 |
| PDF生成时间 | ≤ 5秒 |
| 并发用户 | 支持1000+ 同时在线 |

### 4.2 兼容性要求

| 平台 | 支持版本 |
|------|---------|
| 浏览器 | Chrome 90+ / Edge 90+ / Safari 14+ |
| 移动端 | iOS 14+ Safari / Android 10+ Chrome |
| 触屏设备 | Windows Touch / iPad / Android平板 |

### 4.3 安全性要求

- 用户数据隔离：不同用户的数据严格隔离
- API鉴权：所有API需携带JWT Token
- 手写图像传输：Base64编码，HTTPS传输
- PDF导出：文件带过期时间，防止CDN滥用

---

## 五、开发排期建议

| 阶段 | 内容 | 预估工期 |
|------|------|---------|
| Phase 1 | 三色卡状态管理（数据库+后端+前端） | 5天 |
| Phase 2 | 手写输入支持（前端画布+后端API对接） | 5天 |
| Phase 3 | 生词导出PDF（后端生成+前端下载） | 3天 |
| Phase 4 | 成就徽章系统（定义+触发+展示） | 4天 |
| Phase 5 | 过关动画（前端动画组件） | 3天 |
| Phase 6 | 测试频率设置（配置界面+逻辑适配） | 3天 |
| Phase 7 | 强制跟读设置（前端跟读+语音识别+数据记录） | 4天 |
| Phase 8 | 快捷键支持（全局快捷键+冲突处理+提示系统） | 3天 |
| — | **合计** | **约30天** |

---

## 六、附录

### 6.1 参考文档

- `一秒英语分析报告.md` — 核心机制分析
- `一秒英语产品细节分析.md` — 页面布局/颜色/流程分析
- WordMaster现有代码 — 生词本PDF导出参考实现

### 6.2 关键决策记录

| 决策 | 理由 |
|------|------|
| 保留强制复习不可跳过 | 这是系统记忆效果的核心保障 |
| 三色卡而非双色卡 | 紫卡作为中间状态，更精细管理记忆程度 |
| 手写识别用云端API而非本地 | 准确率优先，成本可控 |
| 动画可跳过 | 不打断高效学习者的节奏 |
| 强制跟读：两遍英语+一遍汉语 | 强化发音记忆，听→跟读→输出是最自然的语言习得路径 |
| 快捷键全覆盖 | 减少鼠标依赖，高频场景手不离开键盘 |
| 动画可跳过 | 不打断高效学习者的节奏 |

---

*文档版本：v1.1 | 更新日期：2026-05-10 | 作者：产品组*
