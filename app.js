const App = (() => {
  const CARD = {
    YELLOW: { key: 'YELLOW', label: '生词', icon: '🟡', cls: 'yellow', color: 'var(--yellow-card)' },
    PURPLE: { key: 'PURPLE', label: '模糊', icon: '🟣', cls: 'purple', color: 'var(--purple-card)' },
    WHITE: { key: 'WHITE', label: '熟词', icon: '⚪', cls: 'white', color: '#98a2b3' },
  };

  const BADGES = [
    { id: 'BADGE_FIRST_LOGIN', name: '初次见面', icon: '🎉', desc: '首次进入 WordMaster。', target: 1 },
    { id: 'BADGE_7DAY_STREAK', name: '坚持一周', icon: '🔥', desc: '连续学习 7 天。', target: 7 },
    { id: 'BADGE_30DAY_STREAK', name: '月度达人', icon: '👑', desc: '连续学习 30 天。', target: 30 },
    { id: 'BADGE_100_WORDS', name: '百词斩', icon: '⚡', desc: '累计掌握 100 个白卡词。', target: 100 },
    { id: 'BADGE_500_WORDS', name: '词汇达人', icon: '💎', desc: '累计掌握 500 个白卡词。', target: 500 },
    { id: 'BADGE_1000_WORDS', name: '词汇大师', icon: '🏆', desc: '累计掌握 1000 个白卡词。', target: 1000 },
    { id: 'BADGE_UNIT_10', name: '单元终结者', icon: '🎯', desc: '完成 10 次单元测试。', target: 10 },
    { id: 'BADGE_PERFECT_TEST', name: '完美测试', icon: '⭐', desc: '单元测试获得 100 分。', target: 1 },
    { id: 'BADGE_SPEED_TYPING', name: '打字高手', icon: '⌨️', desc: '听写打字速度达到 100 字符/分钟。', target: 100 },
    { id: 'BADGE_NIGHT_OWL', name: '深夜学霸', icon: '🌙', desc: '晚上 10 点后完成一次学习动作。', target: 1 },
  ];

  const todayKey = () => new Date().toISOString().slice(0, 10);
  const ACTIVITY_LIMIT = 50;

  const seedWords = [
    { id: 'u1-w1', course: '中考核心', unit: 'Unit 1', word: 'apple', phonetic: '/ˈæp.əl/', meaning: '苹果', sentence: 'I eat an apple every morning.', card: 'YELLOW', learnProgress: 1, correctCount: 0, wrongCount: 2, readCount: 0, readPassed: false },
    { id: 'u1-w2', course: '中考核心', unit: 'Unit 1', word: 'bridge', phonetic: '/brɪdʒ/', meaning: '桥；桥梁', sentence: 'The bridge connects the two towns.', card: 'YELLOW', learnProgress: 0, correctCount: 0, wrongCount: 3, readCount: 0, readPassed: false },
    { id: 'u1-w3', course: '中考核心', unit: 'Unit 1', word: 'camera', phonetic: '/ˈkæm.rə/', meaning: '照相机；摄像机', sentence: 'She bought a new camera for the trip.', card: 'PURPLE', learnProgress: 2, correctCount: 1, wrongCount: 1, readCount: 1, readPassed: false },
    { id: 'u1-w4', course: '中考核心', unit: 'Unit 1', word: 'difficult', phonetic: '/ˈdɪf.ɪ.kəlt/', meaning: '困难的', sentence: 'This problem is difficult but important.', card: 'PURPLE', learnProgress: 1, correctCount: 1, wrongCount: 1, readCount: 2, readPassed: true },
    { id: 'u1-w5', course: '中考核心', unit: 'Unit 1', word: 'education', phonetic: '/ˌedʒ.uˈkeɪ.ʃən/', meaning: '教育', sentence: 'Education changes lives.', card: 'WHITE', learnProgress: 3, correctCount: 4, wrongCount: 0, readCount: 3, readPassed: true },
    { id: 'u2-w1', course: '中考核心', unit: 'Unit 2', word: 'festival', phonetic: '/ˈfes.tɪ.vəl/', meaning: '节日；庆典', sentence: 'The festival begins in October.', card: 'YELLOW', learnProgress: 0, correctCount: 0, wrongCount: 2, readCount: 0, readPassed: false },
    { id: 'u2-w2', course: '中考核心', unit: 'Unit 2', word: 'hospital', phonetic: '/ˈhɒs.pɪ.təl/', meaning: '医院', sentence: 'He works in a children\'s hospital.', card: 'YELLOW', learnProgress: 2, correctCount: 0, wrongCount: 4, readCount: 1, readPassed: false },
    { id: 'u2-w3', course: '中考核心', unit: 'Unit 2', word: 'important', phonetic: '/ɪmˈpɔː.tənt/', meaning: '重要的', sentence: 'It is important to review every day.', card: 'WHITE', learnProgress: 3, correctCount: 5, wrongCount: 0, readCount: 4, readPassed: true },
    { id: 'u2-w4', course: '中考核心', unit: 'Unit 2', word: 'journey', phonetic: '/ˈdʒɜː.ni/', meaning: '旅行；旅程', sentence: 'The learning journey starts today.', card: 'PURPLE', learnProgress: 1, correctCount: 1, wrongCount: 2, readCount: 1, readPassed: false },
    { id: 'u2-w5', course: '中考核心', unit: 'Unit 2', word: 'knowledge', phonetic: '/ˈnɒl.ɪdʒ/', meaning: '知识', sentence: 'Knowledge grows through practice.', card: 'WHITE', learnProgress: 3, correctCount: 6, wrongCount: 0, readCount: 5, readPassed: true },
    { id: 'u3-w1', course: '高频词组', unit: 'Unit 3', word: 'language', phonetic: '/ˈlæŋ.ɡwɪdʒ/', meaning: '语言', sentence: 'Language is a bridge between people.', card: 'YELLOW', learnProgress: 0, correctCount: 0, wrongCount: 2, readCount: 0, readPassed: false },
    { id: 'u3-w2', course: '高频词组', unit: 'Unit 3', word: 'memory', phonetic: '/ˈmem.ər.i/', meaning: '记忆；回忆', sentence: 'Good memory comes from repetition.', card: 'PURPLE', learnProgress: 2, correctCount: 1, wrongCount: 1, readCount: 2, readPassed: true },
  ];

  const defaultState = {
    route: 'dashboard',
    words: seedWords,
    selectedUnit: 'Unit 1',
    currentIndex: 0,
    dictationIndex: 0,
    wordbookFilter: 'ALL',
    inputMode: 'typing',
    typedAnswer: '',
    handwritingText: '',
    voiceText: '',
    typingStartedAt: null,
    bestTypingCpm: 0,
    forceQueue: [],
    forceMode: false,
    forcedReviewDoneDate: null,
    loginStreak: 0,
    lastLoginDate: null,
    awardedBadges: [],
    activityLog: [],
    exportHistory: [],
    testHistory: [],
    testSession: idleTestSession(),
    reading: idleReading(),
    cardAction: { audio: false, flip: false },
    showMeaning: false,
    exportScope: 'YELLOW_PURPLE',
    settings: {
      forceReading: true,
      englishReadCount: 2,
      chineseReadCount: 1,
      reviewTrigger: 'EVERY_LOGIN',
      inputMode: 'typing',
      unitTestFrequency: 'AFTER_EACH_UNIT',
      dictationFrequency: 'AFTER_EACH_UNIT',
      dictationWordCount: 30,
      superTestFrequency: 'WEEKLY',
      shortcuts: true,
      sound: true,
      animation: true,
    },
  };

  let state = loadState();
  let toastTimer = null;
  let celebrationTimer = null;
  let recognitionInstance = null;
  let readingRunId = 0;
  let readingRetryTimer = null;
  let drawing = false;
  let canvasContext = null;

  function idleReading() {
    return {
      phase: 'idle',
      englishDone: 0,
      chineseDone: 0,
      listening: false,
      transcript: '',
      confidence: 0,
      attempts: 0,
      passed: false,
      manualFallback: false,
      message: '点击“开始强制开口”后，系统播放两遍英语和一遍汉语，再要求你开口跟读。',
    };
  }

  function idleTestSession() {
    return {
      active: false,
      finished: false,
      unit: 'Unit 1',
      queue: [],
      index: 0,
      answer: '',
      correct: 0,
      results: [],
      startedAt: null,
      lastScore: null,
    };
  }

  function addDaysKey(days, from = new Date()) {
    const date = new Date(from);
    date.setDate(date.getDate() + days);
    return date.toISOString().slice(0, 10);
  }

  function nextReviewKey(card, from = new Date()) {
    const interval = { YELLOW: 0, PURPLE: 2, WHITE: 7 }[card] ?? 1;
    return addDaysKey(interval, from);
  }

  function enrichWord(word, index = 0) {
    const lastReview = word.lastReview || addDaysKey(-((index % 5) + 1));
    return {
      ...word,
      lastReview,
      nextReview: word.nextReview || nextReviewKey(word.card, lastReview),
      readCount: word.readCount || 0,
      readPassed: Boolean(word.readPassed),
      correctCount: word.correctCount || 0,
      wrongCount: word.wrongCount || 0,
      learnProgress: word.learnProgress || 0,
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem('wordmaster-state-v1');
      if (!raw) {
        const fresh = structuredClone(defaultState);
        fresh.words = fresh.words.map(enrichWord);
        return fresh;
      }
      const parsed = JSON.parse(raw);
      const merged = { ...structuredClone(defaultState), ...parsed };
      merged.words = Array.isArray(parsed.words) ? parsed.words.map(enrichWord) : structuredClone(defaultState.words).map(enrichWord);
      merged.settings = { ...defaultState.settings, ...(parsed.settings || {}) };
      merged.awardedBadges = Array.isArray(parsed.awardedBadges) ? parsed.awardedBadges : [];
      merged.activityLog = Array.isArray(parsed.activityLog) ? parsed.activityLog.slice(0, ACTIVITY_LIMIT) : [];
      merged.exportHistory = Array.isArray(parsed.exportHistory) ? parsed.exportHistory : [];
      merged.testHistory = Array.isArray(parsed.testHistory) ? parsed.testHistory : [];
      merged.testSession = { ...idleTestSession(), ...(parsed.testSession || {}) };
      merged.typingStartedAt = parsed.typingStartedAt || null;
      merged.bestTypingCpm = parsed.bestTypingCpm || 0;
      merged.reading = idleReading();
      merged.cardAction = { audio: false, flip: false };
      merged.showMeaning = false;
      return merged;
    } catch (err) {
      console.warn('State load failed, using default.', err);
      return structuredClone(defaultState);
    }
  }

  function saveState() {
    const clean = { ...state, reading: idleReading(), cardAction: { audio: false, flip: false }, showMeaning: false };
    localStorage.setItem('wordmaster-state-v1', JSON.stringify(clean));
  }

  function counts() {
    return state.words.reduce((acc, w) => {
      acc.ALL += 1;
      acc[w.card] += 1;
      return acc;
    }, { ALL: 0, YELLOW: 0, PURPLE: 0, WHITE: 0 });
  }

  function units() {
    return [...new Set(state.words.map(w => w.unit))];
  }

  function reviewQueue(limit = state.words.length) {
    return [...state.words]
      .map(word => ({ ...word, priority: reviewPriority(word) }))
      .filter(word => word.card !== 'WHITE' || word.nextReview <= todayKey())
      .sort((a, b) => b.priority - a.priority || a.word.localeCompare(b.word))
      .slice(0, limit);
  }

  function reviewPriority(word) {
    const level = { YELLOW: 100, PURPLE: 70, WHITE: 30 }[word.card] || 30;
    const last = word.lastReview ? new Date(word.lastReview) : new Date();
    const days = Math.max(0, Math.floor((Date.now() - last.getTime()) / 86400000));
    return level + days * 8 + (word.wrongCount || 0) * 15 - (word.correctCount || 0) * 2;
  }

  function latestActivity(limit = 6) {
    return [...(state.activityLog || [])].slice(0, limit);
  }

  function logActivity(type, title, meta = {}) {
    const item = {
      id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
      type,
      title,
      at: new Date().toISOString(),
      meta,
    };
    state.activityLog = [item, ...(state.activityLog || [])].slice(0, ACTIVITY_LIMIT);
    if (new Date().getHours() >= 22 && type !== 'LOGIN') {
      state.nightStudy = true;
    }
    saveState();
    checkBadges();
  }

  function needsForcedReview() {
    if (state.settings.reviewTrigger === 'MANUAL') return false;
    return counts().YELLOW > 0 && state.forcedReviewDoneDate !== todayKey();
  }

  function applyLoginStreak() {
    const today = todayKey();
    if (state.lastLoginDate === today) {
      checkBadges();
      return;
    }
    const yesterday = addDaysKey(-1);
    state.loginStreak = state.lastLoginDate === yesterday ? (state.loginStreak || 0) + 1 : 1;
    state.lastLoginDate = today;
    state.activityLog = [{
      id: `${Date.now()}-login`,
      type: 'LOGIN',
      title: '进入今日学习',
      at: new Date().toISOString(),
      meta: { streak: state.loginStreak },
    }, ...(state.activityLog || [])].slice(0, ACTIVITY_LIMIT);
    saveState();
    checkBadges();
  }

  function byUnit(unit = state.selectedUnit) {
    return state.words.filter(w => w.unit === unit);
  }

  function currentQueue() {
    if (state.forceMode) {
      return state.forceQueue.map(id => state.words.find(w => w.id === id)).filter(Boolean);
    }
    const unitWords = byUnit();
    return unitWords.length ? unitWords : state.words;
  }

  function currentWord() {
    const queue = currentQueue();
    if (!queue.length) return state.words[0];
    return queue[Math.min(state.currentIndex, queue.length - 1)];
  }

  function wordIndexById(id) {
    return state.words.findIndex(w => w.id === id);
  }

  function updateWord(id, patch) {
    const idx = wordIndexById(id);
    if (idx >= 0) {
      const before = state.words[idx];
      const updated = {
        ...before,
        ...patch,
        lastReview: todayKey(),
      };
      if (patch.card || patch.correctCount !== undefined || patch.wrongCount !== undefined || patch.learnProgress !== undefined || patch.readPassed !== undefined) {
        updated.nextReview = nextReviewKey(updated.card);
      }
      if (updated.card === 'WHITE' && before.card !== 'WHITE') {
        updated.masteredAt = new Date().toISOString();
      }
      state.words[idx] = updated;
      saveState();
      checkBadges();
      return updated;
    }
    return null;
  }

  function cardInfo(card) {
    return CARD[card] || CARD.YELLOW;
  }

  function badgeById(id) {
    return BADGES.find(b => b.id === id);
  }

  function awardedBadgeIds() {
    return new Set((state.awardedBadges || []).map(item => typeof item === 'string' ? item : item.id));
  }

  function badgeProgress(badge) {
    const c = counts();
    if (badge.id === 'BADGE_FIRST_LOGIN') return state.lastLoginDate ? 1 : 0;
    if (badge.id === 'BADGE_7DAY_STREAK') return state.loginStreak || 0;
    if (badge.id === 'BADGE_30DAY_STREAK') return state.loginStreak || 0;
    if (badge.id === 'BADGE_100_WORDS') return c.WHITE;
    if (badge.id === 'BADGE_500_WORDS') return c.WHITE;
    if (badge.id === 'BADGE_1000_WORDS') return c.WHITE;
    if (badge.id === 'BADGE_UNIT_10') return (state.testHistory || []).length;
    if (badge.id === 'BADGE_PERFECT_TEST') return (state.testHistory || []).some(t => t.score === 100) ? 1 : 0;
    if (badge.id === 'BADGE_SPEED_TYPING') return state.bestTypingCpm || 0;
    if (badge.id === 'BADGE_NIGHT_OWL') return state.nightStudy ? 1 : 0;
    return 0;
  }

  function isBadgeUnlocked(badge) {
    return badgeProgress(badge) >= badge.target;
  }

  function checkBadges() {
    BADGES.forEach(badge => {
      if (isBadgeUnlocked(badge)) awardBadge(badge.id);
    });
  }

  function awardBadge(id) {
    const awarded = awardedBadgeIds();
    if (awarded.has(id)) return;
    const badge = badgeById(id);
    if (!badge) return;
    state.awardedBadges = [...(state.awardedBadges || []), { id, awardedAt: new Date().toISOString() }];
    saveState();
    celebrate('badge', `获得徽章：${badge.name}`, badge.desc, badge.icon);
  }

  function setRouteActive() {
    document.querySelectorAll('.nav button').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.route === state.route);
    });
  }

  function render() {
    setRouteActive();
    closeRecognition();
    const app = document.getElementById('app');
    const routes = {
      dashboard: renderDashboard,
      study: renderStudy,
      dictation: renderDictation,
      test: renderTestCenter,
      wordbook: renderWordbook,
      achievements: renderAchievements,
      report: renderReport,
      settings: renderSettings,
    };
    app.innerHTML = (routes[state.route] || renderDashboard)();
    app.focus({ preventScroll: true });
    afterRender();
    if (needsForcedReview() && state.route === 'dashboard') showForceReviewModal();
  }

  function afterRender() {
    if (state.route === 'dictation' && state.inputMode === 'handwriting') setupCanvas();
  }

  function navigate(route) {
    if (needsForcedReview() && !state.forceMode && route !== 'study' && route !== 'wordbook') {
      showForceReviewModal();
      return;
    }
    if (route !== 'study') cancelReadingRun();
    state.route = route;
    if (route === 'study' && !state.forceMode) {
      state.currentIndex = clampIndex(state.currentIndex, currentQueue().length);
    }
    saveState();
    render();
  }

  function clampIndex(index, len) {
    if (!len) return 0;
    return Math.max(0, Math.min(index, len - 1));
  }

  function renderDashboard() {
    const c = counts();
    const unit1 = byUnit('Unit 1');
    const unit2 = byUnit('Unit 2');
    const unit3 = byUnit('Unit 3');
    const force = needsForcedReview();
    const due = reviewQueue(4);
    const earned = awardedBadgeIds().size;
    const latestTest = (state.testHistory || [])[0];
    return `
      <section class="page">
        ${force ? `
          <div class="force-banner">
            <div><strong>强制复习已触发：</strong><p>当前还有 ${c.YELLOW} 个黄卡生词，必须完成“开口跟读”后才能进入普通学习流程。</p></div>
            <button class="btn orange" onclick="App.startForcedReview()">开始强制开口</button>
          </div>` : ''}
        <div class="hero">
          <div class="panel panel-pad">
            <span class="eyebrow">听力驱动 · 黄紫白三色卡 · 强制开口</span>
            <h1>先听，再开口，最后拼写。</h1>
            <p class="lede">这是根据你的一秒英语文档落地的建站雏形：登录先查黄卡，学习页全屏大卡片，下一词被“强制开口”锁定；听写页支持键盘和手写板输入；单词本支持黄卡/紫卡 PDF 导出。</p>
            <div class="actions">
              <button class="btn primary" onclick="App.startForcedReview()">强制复习 / 开口</button>
              <button class="btn" onclick="App.startUnit('Unit 1')">进入 Unit 1</button>
              <button class="btn ghost" onclick="App.navigate('wordbook')">查看单词本</button>
            </div>
          </div>
          <div class="panel panel-pad">
            <h2>今日掌握状态</h2>
            <div class="stat-grid">
              <div class="stat"><b style="color:var(--yellow-card)">${c.YELLOW}</b><span>黄卡生词</span></div>
              <div class="stat"><b style="color:var(--purple-card)">${c.PURPLE}</b><span>紫卡模糊</span></div>
              <div class="stat"><b>${c.WHITE}</b><span>白卡熟词</span></div>
            </div>
            <div class="actions">
              <span class="badge ${force ? 'red' : 'green'}">${force ? '强制复习未完成' : '今日强制复习已完成'}</span>
              <span class="badge blue">${state.settings.inputMode === 'typing' ? '默认键盘' : state.settings.inputMode === 'handwriting' ? '默认手写' : '默认语音'}</span>
            </div>
          </div>
        </div>
        <div class="commerce-strip">
          <div class="commerce-card">
            <span>连续学习</span>
            <strong>${state.loginStreak || 0} 天</strong>
            <small>今日已记录进入系统</small>
          </div>
          <div class="commerce-card">
            <span>测试成绩</span>
            <strong>${latestTest ? `${latestTest.score} 分` : '待测试'}</strong>
            <small>${latestTest ? `${latestTest.unit} · ${latestTest.date}` : '完成单元测试后生成记录'}</small>
          </div>
          <div class="commerce-card">
            <span>成就徽章</span>
            <strong>${earned}/${BADGES.length}</strong>
            <small>徽章墙可展示学习动力</small>
          </div>
          <div class="commerce-card">
            <span>线下复习</span>
            <strong>${c.YELLOW + c.PURPLE} 词</strong>
            <small>黄卡 + 紫卡建议导出打印</small>
          </div>
        </div>
        <div class="mission-board">
          <section class="panel panel-pad">
            <h2>今日学习路径</h2>
            <div class="mission-list">
              ${missionItem('强制复习', force ? `${c.YELLOW} 个黄卡待开口` : '今日强制复习已完成', force ? 'orange' : 'green', 'App.startForcedReview()')}
              ${missionItem('单元测试', state.settings.unitTestFrequency === 'AFTER_EACH_UNIT' ? '每单元完成后立即检测' : state.settings.unitTestFrequency === 'AFTER_2_UNITS' ? '每 2 个单元检测一次' : '每日结束统一检测', 'blue', "App.navigate('test')")}
              ${missionItem('听写训练', state.settings.dictationFrequency === 'AFTER_N_WORDS' ? `每 ${state.settings.dictationWordCount} 词后听写` : '每单元后听写', 'blue', "App.navigate('dictation')")}
            </div>
          </section>
          <section class="panel panel-pad">
            <h2>优先复习队列</h2>
            <div class="priority-list">
              ${due.length ? due.map(w => {
                const info = cardInfo(w.card);
                return `<button onclick="App.jumpToWord('${w.id}')" class="priority-row"><span class="dot" style="--state-color:${info.color}"></span><strong>${escapeHtml(w.word)}</strong><small>${info.label} · 错 ${w.wrongCount || 0} · 下次 ${escapeHtml(w.nextReview || todayKey())}</small></button>`;
              }).join('') : '<div class="empty-state compact">暂无到期复习词。</div>'}
            </div>
          </section>
        </div>
        <div class="course-grid">
          ${courseCard('Unit 1', '新词首次接触 + 强制跟读，两遍英语 + 一遍汉语。', unit1)}
          ${courseCard('Unit 2', '单元复习与黄卡回收，所有操作同步到单词本。', unit2)}
          ${courseCard('Unit 3', '听写输出训练，键盘和手写板可自由切换。', unit3)}
        </div>
        <div class="module-grid">
          ${moduleCard('单元测试', '把学习结果回写三色卡，并生成测试记录。', "App.navigate('test')")}
          ${moduleCard('成就墙', '连续学习、满分测试、掌握词数会自动点亮徽章。', "App.navigate('achievements')")}
          ${moduleCard('单词控制中心', '黄紫白卡、PDF 导出、线下打印都从这里操作。', "App.navigate('wordbook')")}
          ${moduleCard('商业化报告', '留存、掌握率、跟读通过率、导出建议集中查看。', "App.navigate('report')")}
        </div>
      </section>
    `;
  }

  function missionItem(title, desc, tone, action) {
    return `<button class="mission-item ${tone}" onclick="${action}"><strong>${title}</strong><span>${desc}</span></button>`;
  }

  function moduleCard(title, desc, action) {
    return `<button class="module-card" onclick="${action}"><h3>${title}</h3><p>${desc}</p><span>进入</span></button>`;
  }

  function courseCard(unit, desc, words) {
    const mastered = words.filter(w => w.card === 'WHITE').length;
    const pct = words.length ? Math.round(mastered / words.length * 100) : 0;
    return `
      <button class="course-card" onclick="App.startUnit('${unit}')">
        <div><span class="badge blue">${unit}</span></div>
        <h3>${unit} · ${words.length} 词</h3>
        <small>${desc}</small>
        <div class="progress-track" aria-label="掌握进度"><div class="progress-bar" style="--progress:${pct}%"></div></div>
        <small>已掌握 ${mastered}/${words.length}</small>
      </button>
    `;
  }

  function renderStudy() {
    const word = currentWord();
    const info = cardInfo(word.card);
    const queue = currentQueue();
    const progress = Math.round((word.learnProgress || 0) / 3 * 100);
    const canNext = state.reading.passed || !state.settings.forceReading;
    const title = state.forceMode ? '强制复习队列' : `${word.course} · ${word.unit}`;
    return `
      <section class="study-page">
        <div class="study-topline">
          <div class="status-line"><span>${title}</span><span>${state.currentIndex + 1}/${queue.length}</span><span class="badge ${info.cls}">${info.icon} ${info.label}</span></div>
          <div class="status-line">快捷键：<kbd>Space</kbd>发音 <kbd>R</kbd>跟读 <kbd>N</kbd>下一词</div>
        </div>
        <div class="focus-layout">
          <article class="word-card ${info.cls}" style="--state-color:${info.color}">
            <div class="word-inner">
              <h1 class="word-text">${escapeHtml(word.word)}</h1>
              <div class="phonetic">${escapeHtml(word.phonetic)}</div>
              <div class="meaning">${state.showMeaning ? escapeHtml(word.meaning) : '••••••'}</div>
              <p class="sentence">${state.showMeaning ? escapeHtml(word.sentence) : '先听发音，再翻转释义；发音 + 翻转算 1 次学习。'}</p>
              <div class="card-toolbar">
                <button class="btn primary" onclick="App.playWord()">🔊 发音 <kbd>Space</kbd></button>
                <button class="btn" onclick="App.flipMeaning()">🔄 反转释义</button>
                <button class="btn orange" onclick="App.startReadingFlow()">🎤 开始强制开口 <kbd>R</kbd></button>
                <button class="btn success" ${word.learnProgress >= 3 && word.card !== 'WHITE' ? '' : 'disabled'} onclick="App.promoteCurrentWord()">✓ 升熟</button>
                <button class="btn" ${canNext ? '' : 'disabled'} onclick="App.nextWord()">下一词 → <kbd>N</kbd></button>
              </div>
            </div>
          </article>
          <aside class="side-panel">
            <section class="read-panel">
              <h3>强制开口锁定</h3>
              <div class="step-list">
                ${step('1', `英语发音 ${state.reading.englishDone}/${state.settings.englishReadCount}`, state.reading.englishDone >= state.settings.englishReadCount, state.reading.phase === 'english')}
                ${step('2', `汉语释义 ${state.reading.chineseDone}/${state.settings.chineseReadCount}`, state.reading.chineseDone >= state.settings.chineseReadCount, state.reading.phase === 'chinese')}
                ${step('3', '学生开口跟读', state.reading.passed, state.reading.listening)}
              </div>
              <p class="muted">${escapeHtml(state.reading.message)}</p>
              ${state.reading.transcript ? `<p><span class="badge blue">识别</span> ${escapeHtml(state.reading.transcript)} · 置信度 ${Math.round((state.reading.confidence || 0) * 100)}%</p>` : ''}
              <div class="actions">
                <button class="btn orange" onclick="App.startReadingFlow()">重新跟读</button>
                ${state.reading.manualFallback ? `<button class="btn success" onclick="App.manualPassReading()">我已开口跟读完成</button>` : ''}
              </div>
            </section>
            <section class="word-status-panel">
              <h3>学习次数</h3>
              <div class="meter" style="--state-color:${info.color}"><div class="track"><div class="fill" style="--p:${progress}%"></div></div><b>${word.learnProgress || 0}/3</b></div>
              <p class="muted">达到 3 次后，对号出现；必须由用户点击升熟，不自动变白卡。</p>
              <div class="actions">
                <button class="tiny-btn" onclick="App.markCurrent('YELLOW')">1 黄</button>
                <button class="tiny-btn" onclick="App.markCurrent('PURPLE')">2 紫</button>
                <button class="tiny-btn" onclick="App.markCurrent('WHITE')">3 白</button>
              </div>
            </section>
            <section class="shortcut-panel">
              <h3>快捷键</h3>
              <div class="shortcut-grid">
                <span><kbd>Space</kbd> 发音</span><span><kbd>R</kbd> 跟读</span>
                <span><kbd>M</kbd> 释义</span><span><kbd>N</kbd> 下一词</span>
                <span><kbd>1</kbd> 黄卡</span><span><kbd>2</kbd> 紫卡</span>
                <span><kbd>3</kbd> 白卡</span><span><kbd>Esc</kbd> 关闭</span>
              </div>
            </section>
          </aside>
        </div>
      </section>
    `;
  }

  function step(num, label, done, active) {
    return `<div class="step ${done ? 'done' : ''} ${active ? 'active' : ''}"><span>${done ? '✓' : num}</span><span>${label}</span><span>${active ? '进行中' : done ? '完成' : '等待'}</span></div>`;
  }

  function renderDictation() {
    const word = state.words[state.dictationIndex % state.words.length];
    const mode = state.inputMode;
    return `
      <section class="page">
        <div class="input-layout">
          <aside class="sidebar">
            <h2>听写训练</h2>
            <p class="lede" style="font-size:15px">先听单词，再用键盘或手写板输出。错误会自动降级到紫卡/黄卡。</p>
            <div class="menu">
              <button class="${mode === 'typing' ? 'active' : ''}" onclick="App.setInputMode('typing')">⌨️ 键盘输入 <span>Ctrl+1</span></button>
              <button class="${mode === 'handwriting' ? 'active' : ''}" onclick="App.setInputMode('handwriting')">✍️ 手写板 <span>Ctrl+2</span></button>
              <button class="${mode === 'voice' ? 'active' : ''}" onclick="App.setInputMode('voice')">🎤 语音输入 <span>Ctrl+3</span></button>
            </div>
            <div class="actions"><button class="btn ghost" onclick="App.nextDictation()">换一题</button></div>
          </aside>
          <main class="big-input-panel">
            <div class="listen-card">
              <div class="listen-icon">🎧</div>
              <div>
                <h2 style="margin-bottom:4px">听音写词</h2>
                <p style="margin:0;color:#667085">系统会播放目标单词，不默认显示答案。当前演示答案：<span class="badge ${cardInfo(word.card).cls}">${cardInfo(word.card).label}</span></p>
              </div>
              <button class="btn primary" onclick="App.speak('${word.id}', 'en')">🔊 重听</button>
            </div>
            <div class="mode-tabs">
              <button class="${mode === 'typing' ? 'active' : ''}" onclick="App.setInputMode('typing')">键盘</button>
              <button class="${mode === 'handwriting' ? 'active' : ''}" onclick="App.setInputMode('handwriting')">手写板</button>
              <button class="${mode === 'voice' ? 'active' : ''}" onclick="App.setInputMode('voice')">语音</button>
            </div>
            ${mode === 'typing' ? renderTypingInput(word) : mode === 'handwriting' ? renderHandwritingInput(word) : renderVoiceInput(word)}
            <div class="actions">
              <button class="btn primary" onclick="App.submitAnswer()">提交答案 <kbd>Enter</kbd></button>
              <button class="btn ghost" onclick="App.revealDictationAnswer()">显示答案</button>
            </div>
            <p class="muted" style="margin-top:18px">当前目标词释义提示：${escapeHtml(word.meaning)}</p>
          </main>
        </div>
      </section>
    `;
  }

  function renderTypingInput() {
    return `<input class="answer-input" id="typed-answer" value="${escapeAttr(state.typedAnswer)}" placeholder="Type the word here..." autocomplete="off" oninput="App.setTypedAnswer(this.value)" />`;
  }

  function renderHandwritingInput() {
    return `
      <div class="canvas-wrap">
        <canvas id="handwriting-canvas" class="handwriting-canvas" width="920" height="330" aria-label="手写板"></canvas>
        <div class="canvas-actions">
          <button class="btn" onclick="App.clearCanvas()">清除</button>
          <button class="btn primary" onclick="App.recognizeHandwriting()">识别手写</button>
        </div>
        <input class="answer-input" id="handwriting-text" value="${escapeAttr(state.handwritingText)}" placeholder="识别结果 / 也可手动输入" oninput="App.setHandwritingText(this.value)" />
        <p class="muted">静态模式会保留画布并提供后端接口钩子；运行 server.py 后可接入 /api/handwriting/recognize，当前无 OCR key 时支持手写后人工确认输入。</p>
      </div>
    `;
  }

  function renderVoiceInput() {
    return `
      <div class="panel panel-pad" style="box-shadow:none;background:#f8fafc">
        <h3>语音输入</h3>
        <p class="lede" style="font-size:16px">点击开始录音，说出你听到的英文单词。浏览器不支持时自动回退到键盘输入。</p>
        <div class="actions">
          <button class="btn orange" onclick="App.startVoiceAnswer()">🎤 开始识别</button>
          <button class="btn ghost" onclick="App.setInputMode('typing')">切到键盘</button>
        </div>
        <input class="answer-input" value="${escapeAttr(state.voiceText)}" placeholder="语音识别结果" oninput="App.setVoiceText(this.value)" style="margin-top:14px" />
      </div>
    `;
  }

  function renderTestCenter() {
    const session = state.testSession || idleTestSession();
    if (session.active) return renderActiveTest(session);
    const history = state.testHistory || [];
    return `
      <section class="page">
        <div class="test-layout">
          <section class="panel panel-pad">
            <h1 style="font-size:54px">单元测试</h1>
            <p class="lede">按当前测试频率生成单元检测；正确、错误都会回写到三色卡状态，满分会点亮成就徽章。</p>
            <div class="unit-test-grid">
              ${units().map(unit => {
                const words = byUnit(unit);
                const mastered = words.filter(w => w.card === 'WHITE').length;
                return `<button class="test-unit-card" onclick="App.startUnitTest('${unit}')"><span class="badge blue">${unit}</span><strong>${words.length} 词</strong><small>白卡 ${mastered}/${words.length}</small></button>`;
              }).join('')}
            </div>
          </section>
          <aside class="panel panel-pad">
            <h2>测试策略</h2>
            <div class="setting-summary">
              <span>单元测试</span><strong>${settingLabel('unitTestFrequency', state.settings.unitTestFrequency)}</strong>
              <span>超级测试</span><strong>${settingLabel('superTestFrequency', state.settings.superTestFrequency)}</strong>
              <span>最近成绩</span><strong>${history[0] ? `${history[0].score} 分` : '暂无'}</strong>
            </div>
            <div class="actions"><button class="btn ghost" onclick="App.navigate('settings')">调整频率</button></div>
          </aside>
        </div>
        <div class="panel panel-pad history-panel">
          <h2>测试记录</h2>
          ${renderTestHistory(history)}
        </div>
      </section>
    `;
  }

  function renderActiveTest(session) {
    const word = state.words.find(w => w.id === session.queue[session.index]);
    if (!word) {
      state.testSession = idleTestSession();
      saveState();
      return renderTestCenter();
    }
    const progress = Math.round((session.index) / Math.max(session.queue.length, 1) * 100);
    return `
      <section class="page">
        <div class="test-card">
          <div class="test-head">
            <div>
              <span class="badge blue">${escapeHtml(session.unit)}</span>
              <h1 style="font-size:54px">第 ${session.index + 1}/${session.queue.length} 题</h1>
            </div>
            <button class="btn ghost" onclick="App.cancelUnitTest()">退出测试</button>
          </div>
          <div class="progress-track"><div class="progress-bar" style="--progress:${progress}%"></div></div>
          <div class="test-prompt">
            <span>释义</span>
            <strong>${escapeHtml(word.meaning)}</strong>
            <small>${escapeHtml(word.sentence.replace(word.word, '_____'))}</small>
          </div>
          <div class="listen-card">
            <div class="listen-icon">🎧</div>
            <div><h2 style="margin-bottom:4px">听音拼写</h2><p style="margin:0;color:#667085">请写出对应英文单词，提交后自动进入下一题。</p></div>
            <button class="btn primary" onclick="App.speak('${word.id}', 'en')">🔊 重听</button>
          </div>
          <input class="answer-input" id="test-answer" value="${escapeAttr(session.answer)}" placeholder="Type the word..." autocomplete="off" oninput="App.setTestAnswer(this.value)" />
          <div class="actions">
            <button class="btn primary" onclick="App.submitTestAnswer()">提交本题 <kbd>Enter</kbd></button>
            <button class="btn ghost" onclick="App.revealTestAnswer()">显示答案</button>
          </div>
        </div>
      </section>
    `;
  }

  function renderTestHistory(history) {
    if (!history.length) return '<div class="empty-state compact">还没有测试记录。</div>';
    return `<div class="history-list">${history.slice(0, 8).map(item => `<div class="history-row"><strong>${escapeHtml(item.unit)}</strong><span>${item.correct}/${item.total} 题</span><b class="${item.score === 100 ? 'perfect' : ''}">${item.score} 分</b><small>${escapeHtml(item.date)}</small></div>`).join('')}</div>`;
  }

  function renderAchievements() {
    const awarded = awardedBadgeIds();
    return `
      <section class="page">
        <div class="wordbook-header">
          <div>
            <h1 style="font-size:54px">成就墙</h1>
            <p class="lede">徽章由学习事件自动触发，适合后续接入个人主页、家长端展示和分享海报。</p>
          </div>
          <div class="actions"><span class="badge green">已获得 ${awarded.size}/${BADGES.length}</span></div>
        </div>
        <div class="achievement-grid">
          ${BADGES.map(badge => {
            const unlocked = awarded.has(badge.id);
            const progress = Math.min(100, Math.round(badgeProgress(badge) / badge.target * 100));
            return `<article class="badge-card ${unlocked ? 'unlocked' : ''}">
              <div class="badge-icon">${badge.icon}</div>
              <div><h3>${badge.name}</h3><p>${badge.desc}</p></div>
              <div class="meter" style="--state-color:${unlocked ? 'var(--brand-blue)' : '#98a2b3'}"><div class="track"><div class="fill" style="--p:${progress}%"></div></div><b>${Math.min(badgeProgress(badge), badge.target)}/${badge.target}</b></div>
            </article>`;
          }).join('')}
        </div>
      </section>
    `;
  }

  function renderWordbook() {
    const c = counts();
    const tabs = [
      ['ALL', `全部 ${c.ALL}`], ['YELLOW', `🟡 生词 ${c.YELLOW}`], ['PURPLE', `🟣 模糊 ${c.PURPLE}`], ['WHITE', `⚪ 熟词 ${c.WHITE}`],
    ];
    const list = state.words
      .filter(w => state.wordbookFilter === 'ALL' || w.card === state.wordbookFilter)
      .sort((a, b) => statusRank(a.card) - statusRank(b.card) || a.word.localeCompare(b.word));
    return `
      <section class="page">
        <div class="wordbook-header">
          <div>
            <span class="eyebrow">单词表是状态控制中心</span>
            <h1 style="font-size:54px">单词本</h1>
            <p class="lede">黄卡、紫卡、白卡都在这里统一管理；学习、复习、听写和测试的结果都会回写到这里。</p>
          </div>
          <div class="actions">
            <button class="btn primary" onclick="App.openExportModal()">导出 PDF</button>
            <button class="btn ghost" onclick="App.resetDemo()">重置演示数据</button>
          </div>
        </div>
        <div class="filter-tabs">
          ${tabs.map(([key, label]) => `<button class="${state.wordbookFilter === key ? 'active' : ''}" onclick="App.setWordbookFilter('${key}')">${label}</button>`).join('')}
        </div>
        ${state.wordbookFilter === 'ALL' ? renderWordbookBoard() : `
          <div class="word-list" style="margin-top:18px">
            ${list.length ? list.map(renderWordRow).join('') : `<div class="empty-state">当前筛选下暂无单词。</div>`}
          </div>
        `}
      </section>
    `;
  }

  function renderWordbookBoard() {
    return `
      <div class="word-board">
        ${['YELLOW', 'PURPLE', 'WHITE'].map(card => {
          const info = cardInfo(card);
          const words = state.words.filter(w => w.card === card).sort((a, b) => reviewPriority(b) - reviewPriority(a) || a.word.localeCompare(b.word));
          return `<section class="word-column ${info.cls}" style="--state-color:${info.color}">
            <div class="column-head"><strong>${info.icon} ${info.label}</strong><span>${words.length}</span></div>
            ${words.length ? words.map(renderWordTile).join('') : '<div class="empty-state compact">暂无单词</div>'}
          </section>`;
        }).join('')}
      </div>
    `;
  }

  function renderWordTile(w) {
    const info = cardInfo(w.card);
    const pct = Math.round((w.learnProgress || 0) / 3 * 100);
    return `
      <article class="word-tile" style="--state-color:${info.color}">
        <div class="word-tile-main"><strong>${escapeHtml(w.word)}</strong><small>${escapeHtml(w.phonetic)} · ${escapeHtml(w.meaning)}</small></div>
        <div class="meter"><div class="track"><div class="fill" style="--p:${pct}%"></div></div><b>${w.learnProgress || 0}/3</b></div>
        <div class="row-actions">
          <button class="tiny-btn" onclick="App.speak('${w.id}', 'en')">🔊</button>
          <button class="tiny-btn" onclick="App.jumpToWord('${w.id}')">学</button>
          <button class="tiny-btn" onclick="App.markWord('${w.id}', 'YELLOW')">黄</button>
          <button class="tiny-btn" onclick="App.markWord('${w.id}', 'PURPLE')">紫</button>
          <button class="tiny-btn" onclick="App.markWord('${w.id}', 'WHITE')">白</button>
        </div>
      </article>
    `;
  }

  function renderWordRow(w) {
    const info = cardInfo(w.card);
    const pct = Math.round((w.learnProgress || 0) / 3 * 100);
    return `
      <div class="word-row" style="--state-color:${info.color}">
        <span class="dot"></span>
        <div><div class="word-name">${escapeHtml(w.word)}</div><div class="muted">${escapeHtml(w.phonetic)}</div></div>
        <div><span class="badge ${info.cls}">${info.icon} ${info.label}</span></div>
        <div>
          <strong>${escapeHtml(w.meaning)}</strong>
          <div class="meter" style="margin:8px 0 0;--state-color:${info.color}"><div class="track"><div class="fill" style="--p:${pct}%"></div></div><b>${w.learnProgress || 0}/3</b></div>
        </div>
        <div class="row-actions">
          <button class="tiny-btn" onclick="App.speak('${w.id}', 'en')">🔊</button>
          <button class="tiny-btn" onclick="App.markWord('${w.id}', 'YELLOW')">黄</button>
          <button class="tiny-btn" onclick="App.markWord('${w.id}', 'PURPLE')">紫</button>
          <button class="tiny-btn" onclick="App.markWord('${w.id}', 'WHITE')">白</button>
        </div>
      </div>
    `;
  }

  function renderReport() {
    const c = counts();
    const total = Math.max(c.ALL, 1);
    const weak = [...state.words].sort((a,b) => (b.wrongCount || 0) - (a.wrongCount || 0)).slice(0, 5);
    const readPass = Math.round(state.words.filter(w=>w.readPassed).length / total * 100);
    const mastery = Math.round(c.WHITE / total * 100);
    const exportReady = c.YELLOW + c.PURPLE;
    const activities = latestActivity(7);
    return `
      <section class="page">
        <span class="eyebrow">数据报告</span>
        <h1 style="font-size:54px">学习状态一眼看清</h1>
        <div class="insight-grid">
          <div class="insight-card"><span>掌握率</span><strong>${mastery}%</strong><small>${c.WHITE}/${c.ALL} 个白卡</small></div>
          <div class="insight-card"><span>跟读通过率</span><strong>${readPass}%</strong><small>${state.words.filter(w=>w.readPassed).length}/${c.ALL} 词已通过</small></div>
          <div class="insight-card"><span>连续学习</span><strong>${state.loginStreak || 0} 天</strong><small>留存指标可进入家长端</small></div>
          <div class="insight-card"><span>可导出词</span><strong>${exportReady}</strong><small>黄卡 + 紫卡</small></div>
        </div>
        <div class="report-grid">
          <div class="chart-card">
            <h2>三色卡分布</h2>
            ${barRow('黄卡', c.YELLOW, total, 'var(--yellow-card)')}
            ${barRow('紫卡', c.PURPLE, total, 'var(--purple-card)')}
            ${barRow('白卡', c.WHITE, total, '#98a2b3')}
          </div>
          <div class="chart-card">
            <h2>薄弱词 Top 5</h2>
            ${weak.map(w => `<div class="bar-row"><span>${escapeHtml(w.word)}</span><div class="bar"><i style="--w:${Math.min(100, (w.wrongCount || 0) * 22)}%;--state-color:var(--yellow-card)"></i></div><strong>${w.wrongCount || 0}</strong></div>`).join('')}
          </div>
          <div class="chart-card">
            <h2>强制开口记录</h2>
            <p class="lede" style="font-size:16px">已跟读次数：${state.words.reduce((sum,w)=>sum+(w.readCount||0),0)}；已通过词：${state.words.filter(w=>w.readPassed).length}/${state.words.length}</p>
            <div class="actions"><button class="btn orange" onclick="App.startForcedReview()">继续强制开口</button></div>
          </div>
          <div class="chart-card">
            <h2>导出建议</h2>
            <p class="lede" style="font-size:16px">建议默认导出黄卡 + 紫卡，用 A4 每页 60 个词位打印，做线下复习。</p>
            <div class="actions"><button class="btn primary" onclick="App.openExportModal()">导出生词 PDF</button></div>
          </div>
        </div>
        <div class="report-grid lower-report">
          <div class="chart-card">
            <h2>最近测试</h2>
            ${renderTestHistory(state.testHistory || [])}
          </div>
          <div class="chart-card">
            <h2>学习流水</h2>
            ${activities.length ? `<div class="activity-list">${activities.map(item => `<div class="activity-row"><strong>${escapeHtml(item.title)}</strong><small>${escapeHtml(item.at.slice(0, 16).replace('T', ' '))}</small></div>`).join('')}</div>` : '<div class="empty-state compact">暂无学习流水。</div>'}
          </div>
        </div>
      </section>
    `;
  }

  function barRow(label, value, total, color) {
    return `<div class="bar-row"><span>${label}</span><div class="bar"><i style="--w:${Math.round(value/total*100)}%;--state-color:${color}"></i></div><strong>${value}</strong></div>`;
  }

  function renderSettings() {
    return `
      <section class="page">
        <div class="panel panel-pad">
          <span class="eyebrow">学习设置</span>
          <h1 style="font-size:54px">把高频操作配置好</h1>
          <div class="settings-grid">
            <div class="settings-section-title">跟读与复习</div>
            ${settingToggle('强制开口', '学习与强制复习时，下一词必须等待跟读通过。', 'forceReading')}
            ${settingSelect('英语播放遍数', '默认两遍英语，对应 PRD 的强制跟读要求。', 'englishReadCount', [[1,'1遍'],[2,'2遍'],[3,'3遍']])}
            ${settingSelect('汉语播放遍数', '默认一遍汉语释义，帮助建立理解。', 'chineseReadCount', [[0,'不播放'],[1,'1遍'],[2,'2遍']])}
            ${settingSelect('强制复习触发', '默认每次登录检查黄卡，不完成不进入普通流程。', 'reviewTrigger', [['EVERY_LOGIN','每次登录'],['MAX_ONCE_PER_DAY','每天最多一次'],['MANUAL','手动触发']])}
            <div class="settings-section-title">测试频率</div>
            ${settingSelect('单元测试频率', '控制完成单元后的检测节奏。', 'unitTestFrequency', [['AFTER_EACH_UNIT','每单元立即测试'],['AFTER_2_UNITS','每2单元一测'],['DAILY_END','每天结束统一测']])}
            ${settingSelect('听写训练频率', '控制拼写输出训练的触发节奏。', 'dictationFrequency', [['AFTER_EACH_UNIT','每单元后'],['AFTER_N_WORDS','按学习词数触发']])}
            ${settingSelect('听写触发词数', '当按词数触发听写时生效。', 'dictationWordCount', [[10,'10词'],[20,'20词'],[30,'30词'],[50,'50词']])}
            ${settingSelect('超级测试频率', '跨单元综合测试节奏。', 'superTestFrequency', [['WEEKLY','每周一次'],['BIWEEKLY','每两周一次'],['MANUAL','手动触发']])}
            <div class="settings-section-title">输入与反馈</div>
            ${settingSelect('默认输入方式', '听写/智能拼写默认进入键盘或手写板。', 'inputMode', [['typing','键盘输入'],['handwriting','手写板'],['voice','语音输入']])}
            ${settingToggle('快捷键', 'Space 发音、R 跟读、N 下一词、Ctrl+1/2/3 切换输入。', 'shortcuts')}
            ${settingToggle('声音', '开启浏览器 TTS 发音。', 'sound')}
            ${settingToggle('动画', '单元完成、满分测试、获得徽章时播放可跳过动画。', 'animation')}
          </div>
        </div>
      </section>
    `;
  }

  function settingLabel(key, value) {
    const labels = {
      unitTestFrequency: { AFTER_EACH_UNIT: '每单元立即测试', AFTER_2_UNITS: '每2单元一测', DAILY_END: '每天结束统一测' },
      dictationFrequency: { AFTER_EACH_UNIT: '每单元后', AFTER_N_WORDS: '按词数触发' },
      superTestFrequency: { WEEKLY: '每周一次', BIWEEKLY: '每两周一次', MANUAL: '手动触发' },
    };
    return labels[key]?.[value] || value;
  }

  function settingToggle(title, desc, key) {
    return `<div class="setting-row"><div><strong>${title}</strong><small>${desc}</small></div><button class="toggle ${state.settings[key] ? 'on' : ''}" onclick="App.toggleSetting('${key}')" aria-label="${title}"><span></span></button></div>`;
  }

  function settingSelect(title, desc, key, options) {
    return `<div class="setting-row"><div><strong>${title}</strong><small>${desc}</small></div><select onchange="App.setSetting('${key}', this.value)">${options.map(([value,label]) => `<option value="${value}" ${String(state.settings[key]) === String(value) ? 'selected' : ''}>${label}</option>`).join('')}</select></div>`;
  }

  function startUnit(unit) {
    if (needsForcedReview() && !state.forceMode) {
      showForceReviewModal();
      return;
    }
    state.selectedUnit = unit;
    state.currentIndex = 0;
    state.forceMode = false;
    state.route = 'study';
    state.reading = idleReading();
    state.showMeaning = false;
    saveState();
    render();
  }

  function jumpToWord(id) {
    const word = state.words.find(w => w.id === id);
    if (!word) return;
    state.selectedUnit = word.unit;
    state.forceMode = false;
    const queue = byUnit(word.unit);
    state.currentIndex = Math.max(0, queue.findIndex(w => w.id === id));
    state.route = 'study';
    state.reading = idleReading();
    state.showMeaning = false;
    state.cardAction = { audio: false, flip: false };
    saveState();
    render();
  }

  function startForcedReview() {
    const queue = state.words.filter(w => w.card === 'YELLOW').map(w => w.id);
    if (!queue.length) {
      state.forcedReviewDoneDate = todayKey();
      toast('没有黄卡生词，今日强制复习已完成。');
      saveState();
      navigate('dashboard');
      return;
    }
    state.forceQueue = queue;
    state.forceMode = true;
    state.route = 'study';
    state.currentIndex = 0;
    state.reading = idleReading();
    state.showMeaning = false;
    closeModal();
    saveState();
    render();
    toast(`已进入强制复习：${queue.length} 个黄卡，必须开口跟读。`);
  }

  function showForceReviewModal() {
    const c = counts();
    document.getElementById('modal-root').innerHTML = `
      <div class="modal-backdrop" role="dialog" aria-modal="true">
        <div class="modal">
          <span class="eyebrow">强制复习不可跳过</span>
          <h2>你还有 ${c.YELLOW} 个黄卡生词需要开口复习</h2>
          <p class="lede" style="font-size:16px">按照产品要求：登录先检查黄卡；每个词必须完成两遍英语 + 一遍汉语 + 学生跟读，下一词才会解锁。</p>
          <div class="actions">
            <button class="btn orange" onclick="App.startForcedReview()">开始强制开口</button>
            <button class="btn ghost" onclick="App.navigate('wordbook')">先看单词本</button>
          </div>
        </div>
      </div>
    `;
  }

  function closeModal() {
    document.getElementById('modal-root').innerHTML = '';
  }

  function playWord() {
    const word = currentWord();
    speakText(word.word, 'en-US');
    state.cardAction.audio = true;
    maybeCountLearning();
  }

  function flipMeaning() {
    state.showMeaning = !state.showMeaning;
    if (state.showMeaning) state.cardAction.flip = true;
    maybeCountLearning();
    render();
  }

  function maybeCountLearning() {
    const word = currentWord();
    if (state.cardAction.audio && state.cardAction.flip) {
      const next = Math.min(3, (word.learnProgress || 0) + 1);
      updateWord(word.id, { learnProgress: next });
      state.cardAction = { audio: false, flip: false };
      toast(next >= 3 ? '学习次数已达标，对号已解锁。' : `已完成 1 次发音+反转，进度 ${next}/3。`);
    }
  }

  function startReadingFlow() {
    if (!state.settings.forceReading) {
      manualPassReading();
      return;
    }
    const word = currentWord();
    const runId = beginReadingRun();
    state.reading = { ...idleReading(), phase: 'english', message: '正在播放英语发音，请跟着听。' };
    render();
    playReadingSequence(word, runId);
  }

  async function playReadingSequence(word, runId) {
    try {
      for (let i = 0; i < Number(state.settings.englishReadCount); i += 1) {
        if (runId !== readingRunId) return;
        state.reading.phase = 'english';
        state.reading.englishDone = i;
        state.reading.message = `英语发音第 ${i + 1} 遍：${word.word}`;
        render();
        await speakTextAsync(word.word, 'en-US');
        if (runId !== readingRunId) return;
        state.reading.englishDone = i + 1;
      }
      for (let i = 0; i < Number(state.settings.chineseReadCount); i += 1) {
        if (runId !== readingRunId) return;
        state.reading.phase = 'chinese';
        state.reading.chineseDone = i;
        state.reading.message = `汉语释义第 ${i + 1} 遍：${word.meaning}`;
        render();
        await speakTextAsync(word.meaning, 'zh-CN');
        if (runId !== readingRunId) return;
        state.reading.chineseDone = i + 1;
      }
      if (runId !== readingRunId) return;
      state.reading.phase = 'listen';
      state.reading.listening = true;
      state.reading.message = `请开口跟读：${word.word}`;
      render();
      startSpeechRecognitionForWord(word, runId);
    } catch (err) {
      if (runId !== readingRunId) return;
      console.warn(err);
      state.reading.manualFallback = true;
      state.reading.listening = false;
      state.reading.message = '浏览器语音播放或识别异常，请开口跟读后点击“我已开口跟读完成”。';
      render();
    }
  }

  function startSpeechRecognitionForWord(word, runId = readingRunId) {
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Recognition) {
      state.reading.listening = false;
      state.reading.manualFallback = true;
      state.reading.message = '当前浏览器不支持语音识别，请大声跟读后手动确认。';
      render();
      return;
    }
    closeRecognition();
    const recognition = new Recognition();
    recognition.lang = 'en-US';
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.maxAlternatives = 3;
    recognitionInstance = recognition;
    let handled = false;
    const finishOnce = (handler) => {
      if (handled || runId !== readingRunId) return;
      handled = true;
      recognitionInstance = null;
      handler();
      render();
    };
    recognition.onresult = (event) => {
      finishOnce(() => {
        const result = event.results[0][0];
        const transcript = (result.transcript || '').trim().toLowerCase();
        const confidence = result.confidence || 0.8;
        const ok = transcript.includes(word.word.toLowerCase()) || similarity(transcript, word.word.toLowerCase()) >= 0.72;
        state.reading.transcript = transcript;
        state.reading.confidence = confidence;
        state.reading.listening = false;
        if (ok) {
          passReading(word, confidence, transcript);
        } else {
          retryReading(word, `识别为 “${transcript || '未识别'}”，请再跟读一遍。`, runId);
        }
      });
    };
    recognition.onerror = () => {
      finishOnce(() => {
        state.reading.listening = false;
        retryReading(word, '语音识别失败，请再试一次；3 次后可手动确认，避免卡住。', runId);
      });
    };
    recognition.onend = () => {
      finishOnce(() => {
        if (state.reading.listening) {
          state.reading.listening = false;
          retryReading(word, '没有收到清晰语音，请再跟读一遍。', runId);
        }
      });
    };
    try {
      recognition.start();
    } catch (err) {
      console.warn(err);
      if (runId !== readingRunId) return;
      recognitionInstance = null;
      state.reading.manualFallback = true;
      state.reading.listening = false;
      state.reading.message = '语音识别无法启动，请开口跟读后手动确认。';
      render();
    }
  }

  function retryReading(word, message, runId = readingRunId) {
    if (runId !== readingRunId || state.reading.passed) return;
    state.reading.attempts += 1;
    state.reading.phase = 'listen';
    state.reading.listening = false;
    state.reading.message = message;
    clearReadingRetryTimer();
    if (state.reading.attempts >= 3) {
      state.reading.manualFallback = true;
      state.reading.message = `${message} 已尝试 3 次，可开口跟读后手动确认。`;
      return;
    }
    state.reading.manualFallback = false;
    const nextAttempt = state.reading.attempts + 1;
    state.reading.message = `${message} 准备第 ${nextAttempt}/3 次跟读。`;
    readingRetryTimer = setTimeout(() => {
      if (runId !== readingRunId || state.reading.passed) return;
      state.reading.phase = 'listen';
      state.reading.listening = true;
      state.reading.message = `请再跟读一遍：${word.word}（第 ${nextAttempt}/3 次）`;
      render();
      startSpeechRecognitionForWord(word, runId);
    }, 700);
  }

  function beginReadingRun() {
    readingRunId += 1;
    clearReadingRetryTimer();
    closeRecognition();
    return readingRunId;
  }

  function clearReadingRetryTimer() {
    if (readingRetryTimer) {
      clearTimeout(readingRetryTimer);
      readingRetryTimer = null;
    }
  }

  function cancelReadingRun() {
    readingRunId += 1;
    clearReadingRetryTimer();
    closeRecognition();
  }

  function passReading(word, confidence = 1, transcript = word.word) {
    clearReadingRetryTimer();
    closeRecognition();
    state.reading = {
      ...state.reading,
      phase: 'passed',
      passed: true,
      listening: false,
      manualFallback: false,
      confidence,
      transcript,
      message: '跟读通过，下一词已解锁。',
    };
    updateWord(word.id, { readPassed: true, readCount: (word.readCount || 0) + 1 });
    logActivity('READING', `跟读通过：${word.word}`, { confidence });
    toast('跟读通过，已解锁下一词。');
  }

  function manualPassReading() {
    const word = currentWord();
    passReading(word, 1, 'manual confirmed');
    render();
  }

  function nextWord() {
    if (state.settings.forceReading && !state.reading.passed) {
      toast('必须完成强制开口后才能进入下一词。');
      return;
    }
    const queue = currentQueue();
    if (state.currentIndex < queue.length - 1) {
      cancelReadingRun();
      state.currentIndex += 1;
      state.reading = idleReading();
      state.showMeaning = false;
      state.cardAction = { audio: false, flip: false };
      saveState();
      render();
      return;
    }
    if (state.forceMode) {
      cancelReadingRun();
      state.forceMode = false;
      state.forceQueue = [];
      state.forcedReviewDoneDate = todayKey();
      state.currentIndex = 0;
      state.route = 'dashboard';
      state.reading = idleReading();
      saveState();
      render();
      logActivity('REVIEW', '完成今日强制复习', { count: queue.length });
      celebrate('unit_complete', '强制复习完成', '黄卡开口队列已完成', '🎊');
      toast('今日强制复习完成。');
      return;
    }
    toast('本队列已完成。');
  }

  function promoteCurrentWord() {
    const word = currentWord();
    if ((word.learnProgress || 0) < 3) return;
    markWord(word.id, 'WHITE');
    celebrate('badge', '升熟成功', `${word.word} 已进入白卡`, '✓');
    toast(`${word.word} 已升为白卡熟词。`);
  }

  function markCurrent(card) {
    const word = currentWord();
    markWord(word.id, card);
  }

  function markWord(id, card) {
    const word = state.words.find(w => w.id === id);
    if (!word) return;
    const patch = { card };
    if (card === 'YELLOW') patch.learnProgress = 0;
    if (card === 'WHITE') patch.learnProgress = 3;
    updateWord(id, patch);
    logActivity('WORD_STATUS', `${word.word} 标记为${CARD[card].label}`, { card });
    toast(`${word.word} 已标记为${CARD[card].label}。`);
    render();
  }

  function setWordbookFilter(filter) {
    state.wordbookFilter = filter;
    saveState();
    render();
  }

  function statusRank(card) {
    return { YELLOW: 1, PURPLE: 2, WHITE: 3 }[card] || 9;
  }

  function speak(id, lang) {
    const word = state.words.find(w => w.id === id);
    if (!word) return;
    speakText(lang === 'zh' ? word.meaning : word.word, lang === 'zh' ? 'zh-CN' : 'en-US');
  }

  function speakText(text, lang = 'en-US') {
    if (!state.settings.sound || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = lang;
    utter.rate = lang.startsWith('en') ? 0.82 : 0.95;
    utter.pitch = 1;
    window.speechSynthesis.speak(utter);
  }

  function speakTextAsync(text, lang = 'en-US') {
    return new Promise(resolve => {
      if (!state.settings.sound || !('speechSynthesis' in window)) {
        setTimeout(resolve, 240);
        return;
      }
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = lang;
      utter.rate = lang.startsWith('en') ? 0.82 : 0.95;
      utter.pitch = 1;
      utter.onend = () => setTimeout(resolve, 180);
      utter.onerror = () => resolve();
      window.speechSynthesis.speak(utter);
    });
  }

  function setInputMode(mode) {
    state.inputMode = mode;
    state.settings.inputMode = mode;
    saveState();
    render();
  }

  function setTypedAnswer(value) {
    state.typedAnswer = value;
    if (value && !state.typingStartedAt) state.typingStartedAt = Date.now();
    saveState();
  }
  function setHandwritingText(value) { state.handwritingText = value; saveState(); }
  function setVoiceText(value) { state.voiceText = value; saveState(); }

  function nextDictation() {
    state.dictationIndex = (state.dictationIndex + 1) % state.words.length;
    state.typedAnswer = '';
    state.handwritingText = '';
    state.voiceText = '';
    state.typingStartedAt = null;
    saveState();
    render();
  }

  function currentAnswerText() {
    if (state.inputMode === 'typing') return state.typedAnswer;
    if (state.inputMode === 'handwriting') return state.handwritingText;
    return state.voiceText;
  }

  function submitAnswer() {
    const word = state.words[state.dictationIndex % state.words.length];
    const answer = normalize(currentAnswerText());
    if (!answer) {
      toast('请先输入答案。');
      return;
    }
    const ok = similarity(answer, normalize(word.word)) >= 0.86;
    if (ok) {
      if (state.inputMode === 'typing' && state.typingStartedAt) {
        const elapsedMinutes = Math.max((Date.now() - state.typingStartedAt) / 60000, 0.02);
        state.bestTypingCpm = Math.max(state.bestTypingCpm || 0, Math.round(answer.length / elapsedMinutes));
      }
      const patch = { correctCount: (word.correctCount || 0) + 1, wrongCount: Math.max(0, (word.wrongCount || 0) - 1) };
      if (word.card === 'PURPLE' && patch.correctCount >= 2) patch.card = 'WHITE', patch.learnProgress = 3;
      if (word.card === 'YELLOW') patch.learnProgress = Math.min(3, (word.learnProgress || 0) + 1);
      updateWord(word.id, patch);
      logActivity('DICTATION', `听写正确：${word.word}`, { mode: state.inputMode });
      toast('拼写正确。');
    } else {
      const severe = similarity(answer, normalize(word.word)) < 0.55;
      updateWord(word.id, { wrongCount: (word.wrongCount || 0) + 1, correctCount: 0, card: severe ? 'YELLOW' : 'PURPLE', learnProgress: severe ? 0 : Math.min(word.learnProgress || 0, 2) });
      logActivity('DICTATION', `听写错误：${word.word}`, { mode: state.inputMode });
      toast(`拼写错误，正确答案是 ${word.word}。`);
    }
    nextDictation();
  }

  function revealDictationAnswer() {
    const word = state.words[state.dictationIndex % state.words.length];
    toast(`答案：${word.word} ${word.phonetic} · ${word.meaning}`);
  }

  function startUnitTest(unit) {
    const queue = byUnit(unit).map(w => w.id);
    if (!queue.length) {
      toast('该单元暂无单词。');
      return;
    }
    state.testSession = {
      ...idleTestSession(),
      active: true,
      unit,
      queue,
      startedAt: new Date().toISOString(),
    };
    state.route = 'test';
    saveState();
    render();
    const first = state.words.find(w => w.id === queue[0]);
    if (first) speak(first.id, 'en');
  }

  function setTestAnswer(value) {
    state.testSession.answer = value;
    saveState();
  }

  function submitTestAnswer() {
    const session = state.testSession || idleTestSession();
    if (!session.active) return;
    const word = state.words.find(w => w.id === session.queue[session.index]);
    if (!word) return;
    const answer = normalize(session.answer);
    if (!answer) {
      toast('请先输入答案。');
      return;
    }
    const ok = similarity(answer, normalize(word.word)) >= 0.86;
    session.results.push({ wordId: word.id, answer: session.answer, correct: ok });
    if (ok) {
      session.correct += 1;
      const patch = { correctCount: (word.correctCount || 0) + 1, wrongCount: Math.max(0, (word.wrongCount || 0) - 1) };
      if (word.card === 'PURPLE' && patch.correctCount >= 2) patch.card = 'WHITE', patch.learnProgress = 3;
      if (word.card === 'YELLOW') patch.card = 'PURPLE', patch.learnProgress = Math.min(3, (word.learnProgress || 0) + 1);
      updateWord(word.id, patch);
    } else {
      const severe = similarity(answer, normalize(word.word)) < 0.55;
      updateWord(word.id, { wrongCount: (word.wrongCount || 0) + 1, correctCount: 0, card: severe ? 'YELLOW' : 'PURPLE', learnProgress: severe ? 0 : Math.min(word.learnProgress || 0, 2) });
    }
    if (session.index >= session.queue.length - 1) {
      finishUnitTest();
      return;
    }
    session.index += 1;
    session.answer = '';
    state.testSession = session;
    saveState();
    render();
    const next = state.words.find(w => w.id === session.queue[session.index]);
    if (next) speak(next.id, 'en');
    toast(ok ? '本题正确。' : `本题错误，答案是 ${word.word}。`);
  }

  function finishUnitTest() {
    const session = state.testSession || idleTestSession();
    const total = Math.max(session.queue.length, 1);
    const score = Math.round(session.correct / total * 100);
    const record = {
      id: `${Date.now()}-${session.unit}`,
      unit: session.unit,
      total,
      correct: session.correct,
      score,
      date: todayKey(),
      results: session.results,
    };
    state.testHistory = [record, ...(state.testHistory || [])].slice(0, 30);
    state.testSession = { ...idleTestSession(), finished: true, unit: session.unit, lastScore: score };
    logActivity('TEST', `${session.unit} 单元测试 ${score} 分`, { score });
    saveState();
    checkBadges();
    render();
    celebrate(score === 100 ? 'perfect' : 'unit_complete', score === 100 ? '满分测试' : '单元测试完成', `${session.unit} · ${score} 分`, score === 100 ? '🏆' : '🎊');
  }

  function cancelUnitTest() {
    state.testSession = idleTestSession();
    saveState();
    render();
  }

  function revealTestAnswer() {
    const session = state.testSession || idleTestSession();
    const word = state.words.find(w => w.id === session.queue[session.index]);
    if (word) toast(`答案：${word.word} ${word.phonetic}`);
  }

  function startVoiceAnswer() {
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Recognition) {
      toast('当前浏览器不支持语音识别，已切换到键盘输入。');
      setInputMode('typing');
      return;
    }
    closeRecognition();
    const recognition = new Recognition();
    recognition.lang = 'en-US';
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.onresult = (event) => {
      state.voiceText = event.results[0][0].transcript.trim();
      saveState();
      render();
      toast(`识别到：${state.voiceText}`);
    };
    recognition.onerror = () => toast('语音识别失败，请重试或切换键盘。');
    recognitionInstance = recognition;
    recognition.start();
  }

  function setupCanvas() {
    const canvas = document.getElementById('handwriting-canvas');
    if (!canvas) return;
    canvasContext = canvas.getContext('2d');
    canvasContext.lineWidth = 8;
    canvasContext.lineCap = 'round';
    canvasContext.lineJoin = 'round';
    canvasContext.strokeStyle = '#111827';
    canvasContext.fillStyle = '#ffffff';
    canvasContext.fillRect(0, 0, canvas.width, canvas.height);

    const point = (ev) => {
      const rect = canvas.getBoundingClientRect();
      const e = ev.touches ? ev.touches[0] : ev;
      return { x: (e.clientX - rect.left) * canvas.width / rect.width, y: (e.clientY - rect.top) * canvas.height / rect.height };
    };
    const start = (ev) => { ev.preventDefault(); drawing = true; const p = point(ev); canvasContext.beginPath(); canvasContext.moveTo(p.x, p.y); };
    const move = (ev) => { if (!drawing) return; ev.preventDefault(); const p = point(ev); canvasContext.lineTo(p.x, p.y); canvasContext.stroke(); };
    const end = () => { drawing = false; };
    canvas.addEventListener('mousedown', start);
    canvas.addEventListener('mousemove', move);
    window.addEventListener('mouseup', end, { once: true });
    canvas.addEventListener('touchstart', start, { passive: false });
    canvas.addEventListener('touchmove', move, { passive: false });
    canvas.addEventListener('touchend', end);
  }

  function clearCanvas() {
    const canvas = document.getElementById('handwriting-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    state.handwritingText = '';
    saveState();
    render();
  }

  async function recognizeHandwriting() {
    const canvas = document.getElementById('handwriting-canvas');
    if (!canvas) return;
    const imageBase64 = canvas.toDataURL('image/png');
    try {
      const res = await fetch('/api/handwriting/recognize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image_base64: imageBase64, language: 'en', candidates: 3 }),
      });
      if (!res.ok) throw new Error('OCR endpoint unavailable');
      const payload = await res.json();
      const candidate = payload?.data?.candidates?.[0];
      if (!candidate) throw new Error('No OCR candidate');
      state.handwritingText = candidate;
      saveState();
      render();
      toast(`识别结果：${candidate}`);
    } catch (err) {
      console.warn(err);
      toast('当前未接入云端 OCR。请在识别结果框输入手写内容，或在 server.py 中接入识别服务。');
      const input = document.getElementById('handwriting-text');
      if (input) input.focus();
    }
  }

  function openExportModal() {
    const c = counts();
    document.getElementById('modal-root').innerHTML = `
      <div class="modal-backdrop" role="dialog" aria-modal="true">
        <div class="modal">
          <span class="eyebrow">生词导出 PDF</span>
          <h2>选择导出范围</h2>
          <p class="lede" style="font-size:16px">默认导出黄卡 + 紫卡，A4 每页 60 个词位，适合打印线下复习。</p>
          <div class="option-list">
            ${exportOption('YELLOW_PURPLE', '黄卡 + 紫卡', `默认选项，共 ${c.YELLOW + c.PURPLE} 个词`, state.exportScope)}
            ${exportOption('YELLOW', '仅黄卡生词', `共 ${c.YELLOW} 个词`, state.exportScope)}
            ${exportOption('ALL', '全部单词', `共 ${c.ALL} 个词`, state.exportScope)}
          </div>
          <div class="actions">
            <button class="btn primary" onclick="App.exportWordsPDF()">生成并下载 PDF</button>
            <button class="btn ghost" onclick="App.closeModal()">取消</button>
          </div>
        </div>
      </div>
    `;
  }

  function exportOption(value, title, desc, selected) {
    return `<label class="option"><input type="radio" name="export-scope" value="${value}" ${value === selected ? 'checked' : ''} onchange="App.setExportScope(this.value)" /><span><strong>${title}</strong><small>${desc}</small></span></label>`;
  }

  function setExportScope(scope) {
    state.exportScope = scope;
    saveState();
  }

  function exportWordsForScope(scope = state.exportScope) {
    return state.words.filter(w => {
      if (scope === 'YELLOW_PURPLE') return ['YELLOW', 'PURPLE'].includes(w.card);
      if (scope === 'YELLOW') return w.card === 'YELLOW';
      return true;
    }).sort((a, b) => statusRank(a.card) - statusRank(b.card) || a.word.localeCompare(b.word));
  }

  async function exportWordsPDF() {
    const list = exportWordsForScope();
    if (!list.length) {
      toast('当前范围没有可导出的单词。');
      return;
    }
    const fileName = `生词本_${todayKey().replaceAll('-', '')}.pdf`;
    try {
      const res = await fetch('/api/export/words-pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: 'Demo学生', scope: state.exportScope, words: list, format: 'A4_60' }),
      });
      const type = res.headers.get('content-type') || '';
      if (!res.ok || !type.includes('application/pdf')) throw new Error('PDF API unavailable');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      closeModal();
      recordExport(list.length, 'PDF');
      toast(`已生成 ${list.length} 个词的 PDF。`);
    } catch (err) {
      console.warn(err);
      closeModal();
      buildPrintExport(list);
      recordExport(list.length, 'PRINT');
      toast('未检测到 PDF 后端，已打开浏览器打印页，可选择“保存为 PDF”。');
      setTimeout(() => window.print(), 260);
    }
  }

  function recordExport(wordCount, type) {
    state.exportHistory = [{
      id: `${Date.now()}-${type}`,
      type,
      wordCount,
      date: todayKey(),
    }, ...(state.exportHistory || [])].slice(0, 20);
    logActivity('EXPORT', `导出生词本 ${wordCount} 词`, { type });
    saveState();
  }

  function buildPrintExport(list) {
    const root = document.getElementById('print-root');
    const perPage = 60;
    const pages = [];
    for (let i = 0; i < list.length; i += perPage) pages.push(list.slice(i, i + perPage));
    root.innerHTML = pages.map((page, pageIndex) => `
      <section class="print-page">
        <div class="print-header"><span>Demo学生</span><span>${todayKey()}</span></div>
        <div class="print-title">WordMaster 生词本</div>
        <div class="print-grid">
          ${Array.from({ length: perPage }).map((_, i) => {
            const w = page[i];
            if (!w) return '<div class="print-cell"></div>';
            const tagStyle = w.card === 'YELLOW' ? 'background:#fff2cc;color:#8a4b00' : w.card === 'PURPLE' ? 'background:#f1e8ff;color:#6427b4' : 'background:#f2f4f7;color:#475467';
            return `<div class="print-cell"><div class="print-word">${escapeHtml(w.word)}</div><div class="print-phonetic">${escapeHtml(w.phonetic)}</div><div class="print-meaning">${escapeHtml(w.meaning)}</div><span class="print-tag" style="${tagStyle}">${CARD[w.card].label}</span></div>`;
          }).join('')}
        </div>
        <div class="print-footer"><span>A4 · 每页60词位</span><span>第 ${pageIndex + 1}/${pages.length} 页</span></div>
      </section>`).join('');
  }

  function setSetting(key, value) {
    const numeric = ['englishReadCount', 'chineseReadCount', 'dictationWordCount'];
    state.settings[key] = numeric.includes(key) ? Number(value) : value;
    if (key === 'inputMode') state.inputMode = value;
    saveState();
    render();
  }

  function toggleSetting(key) {
    state.settings[key] = !state.settings[key];
    saveState();
    render();
  }

  function resetDemo() {
    localStorage.removeItem('wordmaster-state-v1');
    state = structuredClone(defaultState);
    render();
    toast('演示数据已重置。');
  }

  function normalize(str) {
    return String(str || '').toLowerCase().replace(/[^a-z]/g, '');
  }

  function similarity(a, b) {
    a = normalize(a);
    b = normalize(b);
    if (!a || !b) return 0;
    const maxLen = Math.max(a.length, b.length);
    return 1 - levenshtein(a, b) / maxLen;
  }

  function levenshtein(a, b) {
    const dp = Array.from({ length: a.length + 1 }, () => Array(b.length + 1).fill(0));
    for (let i = 0; i <= a.length; i++) dp[i][0] = i;
    for (let j = 0; j <= b.length; j++) dp[0][j] = j;
    for (let i = 1; i <= a.length; i++) {
      for (let j = 1; j <= b.length; j++) {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
      }
    }
    return dp[a.length][b.length];
  }

  function closeRecognition() {
    if (recognitionInstance) {
      try { recognitionInstance.abort(); } catch (_) {}
      recognitionInstance = null;
    }
  }

  function toast(message) {
    const el = document.getElementById('toast');
    el.textContent = message;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 3200);
  }

  function celebrate(type, title, subtitle, icon = '🎊') {
    if (!state.settings.animation) {
      toast(`${title}：${subtitle}`);
      return;
    }
    const root = document.getElementById('celebration-root');
    if (!root) return;
    const confetti = Array.from({ length: 18 }).map((_, i) => `<span style="--i:${i}"></span>`).join('');
    root.innerHTML = `
      <div class="celebration-layer celebration-${type}" role="status" aria-live="polite">
        <div class="confetti-field">${confetti}</div>
        <div class="celebration-card">
          <div class="celebration-icon">${icon}</div>
          <strong>${escapeHtml(title)}</strong>
          <span>${escapeHtml(subtitle)}</span>
          <button class="btn ghost" onclick="App.closeCelebration()">跳过</button>
        </div>
      </div>
    `;
    clearTimeout(celebrationTimer);
    celebrationTimer = setTimeout(closeCelebration, 2600);
  }

  function closeCelebration() {
    clearTimeout(celebrationTimer);
    const root = document.getElementById('celebration-root');
    if (root) root.innerHTML = '';
  }

  function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>'"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[ch]));
  }

  function escapeAttr(value) {
    return escapeHtml(value).replace(/`/g, '&#96;');
  }

  function onKeyDown(event) {
    if (!state.settings.shortcuts) return;
    const target = event.target;
    const inTextField = target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName);
    if (inTextField) {
      if (event.key === 'Escape') target.blur();
      if (event.key === 'Enter' && state.route === 'dictation') submitAnswer();
      if (event.key === 'Enter' && state.route === 'test') submitTestAnswer();
      return;
    }
    if (event.ctrlKey && event.key === '1') { event.preventDefault(); setInputMode('typing'); navigate('dictation'); return; }
    if (event.ctrlKey && event.key === '2') { event.preventDefault(); setInputMode('handwriting'); navigate('dictation'); return; }
    if (event.ctrlKey && event.key === '3') { event.preventDefault(); setInputMode('voice'); navigate('dictation'); return; }
    switch (event.key) {
      case ' ':
        event.preventDefault();
        if (state.route === 'study') playWord();
        else if (state.route === 'dictation') speak(state.words[state.dictationIndex % state.words.length].id, 'en');
        break;
      case 'Enter':
        if (state.route === 'dictation') { event.preventDefault(); submitAnswer(); }
        else if (state.route === 'test') { event.preventDefault(); submitTestAnswer(); }
        else if (state.route === 'study' && state.reading.manualFallback) { event.preventDefault(); manualPassReading(); }
        break;
      case 'r': case 'R':
        if (state.route === 'study') { event.preventDefault(); startReadingFlow(); }
        break;
      case 'm': case 'M':
        if (state.route === 'study') { event.preventDefault(); flipMeaning(); }
        break;
      case 'n': case 'N':
        if (state.route === 'study') { event.preventDefault(); nextWord(); }
        break;
      case '1':
        if (state.route === 'study') markCurrent('YELLOW');
        break;
      case '2':
        if (state.route === 'study') markCurrent('PURPLE');
        break;
      case '3':
        if (state.route === 'study') markCurrent('WHITE');
        break;
      case '?':
        toast('快捷键：Space发音、R跟读、M释义、N下一词、Ctrl+1/2/3切换输入。');
        break;
      case 'Escape':
        closeCelebration();
        closeModal();
        break;
    }
  }

  document.addEventListener('keydown', onKeyDown);
  window.addEventListener('beforeunload', saveState);
  applyLoginStreak();

  return {
    init: render,
    navigate,
    startUnit,
    jumpToWord,
    startForcedReview,
    closeModal,
    closeCelebration,
    playWord,
    flipMeaning,
    startReadingFlow,
    manualPassReading,
    nextWord,
    promoteCurrentWord,
    markCurrent,
    markWord,
    speak,
    setInputMode,
    setTypedAnswer,
    setHandwritingText,
    setVoiceText,
    submitAnswer,
    nextDictation,
    revealDictationAnswer,
    startUnitTest,
    setTestAnswer,
    submitTestAnswer,
    cancelUnitTest,
    revealTestAnswer,
    startVoiceAnswer,
    clearCanvas,
    recognizeHandwriting,
    setWordbookFilter,
    openExportModal,
    setExportScope,
    exportWordsPDF,
    setSetting,
    toggleSetting,
    resetDemo,
  };
})();

App.init();
