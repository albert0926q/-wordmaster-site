const App = (() => {
  const todayKey = () => new Date().toISOString().slice(0, 10);
  const money = value => `￥${Number(value).toFixed(2)}`;

  const systems = {
    study: {
      id: 'study',
      name: '记忆力训练',
      title: '欢迎登录记忆力训练系统',
      mic: true,
      accent: '#0f766e',
      nav: ['选课', '帮助', '关于我们', '排行榜'],
      loginLinks: ['管理后台C', '管理后台B', '管理后台A'],
    },
    listen: {
      id: 'listen',
      name: '听力系统',
      title: '欢迎登录听力系统',
      mic: true,
      accent: '#2563eb',
      nav: ['帮助', '关于我们'],
      loginLinks: ['管理后台C', '管理后台B', '管理后台A'],
    },
    text: {
      id: 'text',
      name: '课文系统',
      title: '欢迎登录课文系统',
      mic: true,
      accent: '#7c3aed',
      nav: ['选课', '帮助', '关于我们', '排行榜'],
      loginLinks: ['管理后台C', '管理后台B', '管理后台A'],
    },
    huiben: {
      id: 'huiben',
      name: '绘本系统',
      title: '欢迎登录绘本系统',
      mic: false,
      accent: '#db2777',
      nav: ['选课', '帮助', '关于我们', '排行榜'],
      loginLinks: ['管理后台C', '管理后台B', '管理后台A'],
    },
  };

  const publicNav = [
    ['home', '首页'],
    ['eye', '眼动训练'],
    ['login:study', '记忆力训练'],
    ['login:listen', '听力系统'],
    ['login:text', '课文系统'],
    ['login:huiben', '绘本系统'],
    ['vocab', '单词量测试'],
    ['courses', '课程购买'],
    ['about', '关于我们'],
    ['news', '新闻动态'],
    ['help', '帮助中心'],
    ['contact', '联系我们'],
  ];

  const courseCategories = ['全部', '英语', '韩语', '日语', '数字记忆', '数字转码', '扑克记忆', '扑克转码', '词语记忆', '默写记忆', '背诵记忆', '中文'];
  const courseStages = ['全部', '一阶', '二阶', '三阶', '四六阶', '考研', '雅思', '托福', 'GRE', 'GMAT', 'SAT', '无敌基础', '体验课程', 'PETS', '國中', '中文一阶'];
  const courses = [
    ['c01', '26小学外研版 五下(教材)15', '英语', '一阶', 1600, 36],
    ['c02', '26小学外研版 五下(教材)', '英语', '一阶', 1600, 36],
    ['c03', '26高考定制精华词组a', '英语', '四阶八阶', 2000, 48],
    ['c04', 'sight words', '英语', '无敌基础', 1600, 42],
    ['c05', '常春藤-Level 3 4-4', '英语', '三阶', 2000, 40],
    ['c06', '常春藤-Level 3 4-3', '英语', '三阶', 2000, 40],
    ['c07', '常春藤-Level 3 4-2', '英语', '三阶', 2000, 40],
    ['c08', '常春藤-Level 3 4-1', '英语', '三阶', 2000, 40],
    ['c09', '26初中人教版九上（教材）', '英语', '國中', 1800, 44],
    ['c10', '高考核心688词 2', '英语', '四阶八阶', 2000, 50],
    ['c11', '高考核心688词 1', '英语', '四阶八阶', 2000, 50],
    ['c12', 'PTE 1', '英语', '其它', 9800, 72],
    ['c13', '数字桩一阶训练', '数字记忆', '一阶', 1280, 24],
    ['c14', '扑克快速转码课', '扑克转码', '二阶', 1680, 28],
    ['c15', '中文背诵记忆入门', '中文', '中文一阶', 1500, 30],
    ['c16', '日语假名快速记忆', '日语', '体验课程', 980, 18],
    ['c17', '韩语发音记忆课', '韩语', '体验课程', 980, 18],
    ['c18', '考研核心词汇冲刺', '英语', '考研', 2600, 56],
    ['c19', '托福基础词汇', '英语', '托福', 3200, 64],
    ['c20', '雅思听说专项', '英语', '雅思', 3600, 60],
  ].map(([id, title, category, stage, price, lessons]) => ({ id, title, category, stage, price, lessons }));

  const words = [
    { id: 'w1', word: 'apple', phonetic: '/ˈæp.əl/', meaning: '苹果', sentence: 'I eat an apple every morning.', card: 'YELLOW', progress: 1, wrong: 2, right: 0 },
    { id: 'w2', word: 'bridge', phonetic: '/brɪdʒ/', meaning: '桥；桥梁', sentence: 'The bridge connects two towns.', card: 'YELLOW', progress: 0, wrong: 3, right: 0 },
    { id: 'w3', word: 'camera', phonetic: '/ˈkæm.rə/', meaning: '照相机；摄像机', sentence: 'She bought a camera.', card: 'PURPLE', progress: 2, wrong: 1, right: 1 },
    { id: 'w4', word: 'difficult', phonetic: '/ˈdɪf.ɪ.kəlt/', meaning: '困难的', sentence: 'This problem is difficult.', card: 'PURPLE', progress: 1, wrong: 1, right: 1 },
    { id: 'w5', word: 'education', phonetic: '/ˌedʒ.uˈkeɪ.ʃən/', meaning: '教育', sentence: 'Education changes lives.', card: 'WHITE', progress: 3, wrong: 0, right: 4 },
    { id: 'w6', word: 'festival', phonetic: '/ˈfes.tɪ.vəl/', meaning: '节日；庆典', sentence: 'The festival begins in October.', card: 'YELLOW', progress: 0, wrong: 2, right: 0 },
    { id: 'w7', word: 'hospital', phonetic: '/ˈhɒs.pɪ.təl/', meaning: '医院', sentence: 'He works in a hospital.', card: 'YELLOW', progress: 2, wrong: 4, right: 0 },
    { id: 'w8', word: 'important', phonetic: '/ɪmˈpɔː.tənt/', meaning: '重要的', sentence: 'Review is important.', card: 'WHITE', progress: 3, wrong: 0, right: 5 },
    { id: 'w9', word: 'journey', phonetic: '/ˈdʒɜː.ni/', meaning: '旅行；旅程', sentence: 'The journey starts today.', card: 'PURPLE', progress: 1, wrong: 2, right: 1 },
    { id: 'w10', word: 'knowledge', phonetic: '/ˈnɒl.ɪdʒ/', meaning: '知识', sentence: 'Knowledge grows through practice.', card: 'WHITE', progress: 3, wrong: 0, right: 6 },
  ];

  const news = [
    ['n1', '展示时代风采 构建时代精神', '央视《影响力时代》栏目访谈嘉宾-孟小霞女士', '2021-02-06'],
    ['n2', '2020年第一届海智诺全国进修培训会圆满结束', '多地校长与老师共同探讨教育行业未来，学习新思维与新模式。', '2021-02-06'],
    ['n3', '加盟合作及服务支持', '联营办学深度合作，覆盖师资、生源、运营与持续扶持。', '2021-02-06'],
  ].map(([id, title, summary, date]) => ({ id, title, summary, date }));

  const faqs = [
    ['如何完成课程购买？', '进入课程购买页，筛选课程后打开详情，确认订单即可记录本地购买结果。'],
    ['学习系统账号如何注册？', '在任意学习系统登录页点击注册账号，填写用户名和手机号即可创建演示账号。'],
    ['麦克风检测在哪里？', '记忆力、听力、课文系统登录页都保留麦克风检测入口，学习页也可直接跟读识别。'],
    ['单词量测试报告如何生成？', '选择学段、填写信息并完成题目后，系统会按正确率估算词汇量并给出学习建议。'],
    ['如何联系校区咨询？', '首页、页脚、免费试听和联系我们页面都提供咨询表单。'],
  ];

  const aboutTabs = [
    ['impact', '品牌影响', '革新传统教育模式，助力学子建立记忆力、专注力与表达力。'],
    ['growth', '品牌发展', '课程体系从线下训练扩展到线上学习中心，覆盖多学科与多年龄段。'],
    ['promise', '品牌承诺', '坚持课程研发、过程反馈和结果追踪，让训练更可视。'],
    ['honor', '品牌荣誉', '沉淀课程版权、校区服务经验与公开课成果。'],
    ['social', '社会责任', '通过公益体验课和家庭教育支持，让更多学生找到适合自己的学习方法。'],
  ];

  const vocabQuestions = [
    { word: 'accurate', options: ['准确的', '遥远的', '便宜的', '勇敢的'], answer: 0 },
    { word: 'journey', options: ['旅程', '仪器', '湖泊', '药物'], answer: 0 },
    { word: 'compare', options: ['比较', '隐藏', '庆祝', '修理'], answer: 0 },
    { word: 'increase', options: ['减少', '增加', '讨论', '预订'], answer: 1 },
    { word: 'ordinary', options: ['普通的', '危险的', '国际的', '潮湿的'], answer: 0 },
    { word: 'solution', options: ['答案；解决办法', '邀请', '边界', '温度'], answer: 0 },
    { word: 'valuable', options: ['有价值的', '吵闹的', '私人的', '空闲的'], answer: 0 },
    { word: 'translate', options: ['翻译', '拥抱', '提醒', '投票'], answer: 0 },
  ];

  const defaultState = {
    courseCategory: '全部',
    courseStage: '全部',
    courseSearch: '',
    coursePage: 1,
    modal: null,
    modalData: null,
    loggedIn: {},
    remembered: {},
    activeSystem: 'study',
    systemTab: 'allLesson',
    lessonView: 'unit',
    currentWordIndex: 0,
    showMeaning: false,
    words,
    orders: [],
    inquiries: [],
    messages: [],
    selectedAbout: 'impact',
    openFaq: 0,
    eyeMode: 'saccade',
    eyeRunning: false,
    vocab: { step: 'home', grade: null, agreed: false, info: {}, index: 0, answers: [], done: false },
    test: { index: 0, answer: '', history: [] },
    readerPage: 0,
  };

  let state = loadState();
  let route = parseHash();
  let toastTimer = null;

  function loadState() {
    try {
      const raw = localStorage.getItem('yms-platform-state-v1');
      if (!raw) return structuredClone(defaultState);
      const parsed = JSON.parse(raw);
      return { ...structuredClone(defaultState), ...parsed, words: parsed.words || structuredClone(words) };
    } catch {
      return structuredClone(defaultState);
    }
  }

  function saveState() {
    localStorage.setItem('yms-platform-state-v1', JSON.stringify(state));
  }

  function parseHash() {
    const raw = location.hash.replace(/^#\/?/, '');
    const parts = raw.split('/').filter(Boolean);
    if (!parts.length) return { name: 'home' };
    if (parts[0] === 'index') return { name: 'home' };
    if (parts[0] === 'lesson') return { name: 'courses' };
    if (parts[0] === 'advTest') return { name: 'vocab' };
    if (['study', 'listen', 'text', 'huiben'].includes(parts[0])) {
      const system = parts[0];
      if (parts[1] === 'login' || !state.loggedIn[system]) return { name: 'login', system };
      return { name: 'system', system };
    }
    if (parts[0] === 'system') return { name: 'system', system: parts[1] || 'study' };
    if (parts[0] === 'login') return { name: 'login', system: parts[1] || 'study' };
    if (parts[0] === 'news' && parts[1]) return { name: 'newsDetail', id: parts[1] };
    return { name: parts[0] };
  }

  function go(name, param) {
    if (name === 'login') location.hash = `#/login/${param || 'study'}`;
    else if (name === 'system') location.hash = `#/system/${param || state.activeSystem || 'study'}`;
    else if (name === 'newsDetail') location.hash = `#/news/${param}`;
    else location.hash = `#/${name}`;
  }

  function setModal(modal, data = null) {
    state.modal = modal;
    state.modalData = data;
    saveState();
    renderModal();
  }

  function closeModal() {
    state.modal = null;
    state.modalData = null;
    saveState();
    renderModal();
  }

  function toast(message) {
    const el = document.getElementById('toast');
    el.textContent = message;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
  }

  function counts() {
    return state.words.reduce((acc, w) => {
      acc[w.card] += 1;
      acc.ALL += 1;
      return acc;
    }, { ALL: 0, YELLOW: 0, PURPLE: 0, WHITE: 0 });
  }

  function cardInfo(card) {
    return {
      YELLOW: { label: '生词', cls: 'yellow', color: '#f59e0b' },
      PURPLE: { label: '模糊', cls: 'purple', color: '#7c3aed' },
      WHITE: { label: '熟词', cls: 'white', color: '#94a3b8' },
    }[card] || { label: '单词', cls: 'white', color: '#94a3b8' };
  }

  function filteredCourses() {
    const search = state.courseSearch.trim().toLowerCase();
    return courses.filter(course => {
      const catOk = state.courseCategory === '全部' || course.category === state.courseCategory;
      const stageOk = state.courseStage === '全部' || course.stage === state.courseStage;
      const searchOk = !search || course.title.toLowerCase().includes(search);
      return catOk && stageOk && searchOk;
    });
  }

  function render() {
    route = parseHash();
    const app = document.getElementById('app');
    const views = {
      home: renderHome,
      courses: renderCourses,
      about: renderAbout,
      news: renderNews,
      newsDetail: renderNewsDetail,
      help: renderHelp,
      contact: renderContact,
      login: () => renderLogin(route.system || 'study'),
      system: () => renderSystem(route.system || 'study'),
      vocab: renderVocabTest,
      eye: renderEyeTraining,
    };
    app.innerHTML = `
      ${renderHeader()}
      <main class="app-main">${(views[route.name] || renderHome)()}</main>
      ${route.name === 'system' ? '' : renderFooter()}
    `;
    renderModal();
    app.focus({ preventScroll: true });
  }

  function renderHeader() {
    const active = item => {
      const [target, param] = item.split(':');
      if (target === 'login') return (route.name === 'login' || route.name === 'system') && (route.system || state.activeSystem) === param;
      return route.name === target;
    };
    return `
      <header class="site-header">
        <button class="brand" onclick="App.go('home')" aria-label="返回首页">
          <span class="brand-mark">1S</span>
          <span><strong>一秒思维</strong><small>学习平台</small></span>
        </button>
        <nav class="site-nav" aria-label="主导航">
          ${publicNav.map(([key, label]) => {
            const [name, param] = key.split(':');
            return `<button class="${active(key) ? 'active' : ''}" onclick="App.go('${name}', '${param || ''}')">${label}</button>`;
          }).join('')}
        </nav>
        <div class="header-actions">
          <button class="plain-link" onclick="App.setModal('trial')">免费试听</button>
          <button class="campus-btn" onclick="App.go('login','study')">校园版</button>
        </div>
      </header>
    `;
  }

  function renderHome() {
    const c = counts();
    return `
      <section class="hero-section">
        <div class="hero-copy">
          <h1>一秒思维<br>学习平台</h1>
          <p>把课程购买、在线训练、听说跟读、绘本阅读与单词量测评放在同一个学习入口里。学生专注练习，老师和家长能快速看到过程反馈。</p>
          <div class="hero-actions">
            <button class="primary-action" onclick="App.setModal('trial')">预约试听</button>
            <button class="secondary-action" onclick="App.go('courses')">浏览课程</button>
            <button class="secondary-action" onclick="App.go('vocab')">开始单词量测试</button>
          </div>
        </div>
        <div class="hero-media" aria-label="学习平台场景">
          <img src="assets/learning-hero.jpg" alt="学生围坐学习讨论" />
          <div class="hero-dashboard">
            <div><span>今日重点</span><strong>${c.YELLOW + c.PURPLE}</strong><small>黄卡 + 紫卡</small></div>
            <div><span>课程库</span><strong>${courses.length}</strong><small>可筛选购买</small></div>
            <div><span>测评入口</span><strong>4</strong><small>小学/初中/高中/其他</small></div>
          </div>
        </div>
      </section>
      <section class="section">
        <div class="section-head">
          <h2>训练系统入口</h2>
          <p>和参考站一致，四个学习系统各自登录，保留选课、帮助、排行榜、后台入口等操作。</p>
        </div>
        <div class="system-grid">
          ${Object.values(systems).map(system => `
            <button class="system-card" style="--accent:${system.accent}" onclick="App.go('login','${system.id}')">
              <span>${system.name}</span>
              <strong>${system.title}</strong>
              <small>${system.mic ? '含麦克风检测与跟读流程' : '绘本阅读与录音流程'}</small>
            </button>
          `).join('')}
        </div>
      </section>
      <section class="section split-section">
        <div>
          <h2>可购买课程</h2>
          <p>按学科和阶段筛选、搜索、分页、查看详情与下单，保留参考站课程购买页的操作路径。</p>
          <button class="primary-action compact" onclick="App.go('courses')">查看全部课程</button>
        </div>
        <div class="mini-course-list">
          ${courses.slice(0, 4).map(course => `<button onclick="App.openCourse('${course.id}')"><span>${course.stage}</span><strong>${course.title}</strong><b>${money(course.price)}</b></button>`).join('')}
        </div>
      </section>
      <section class="section home-news">
        <div class="section-head">
          <h2>新闻与服务</h2>
          <button class="text-action" onclick="App.go('news')">更多新闻</button>
        </div>
        <div class="news-grid">${news.map(renderNewsCard).join('')}</div>
      </section>
    `;
  }

  function renderCourses() {
    const list = filteredCourses();
    const pageSize = 12;
    const pageCount = Math.max(1, Math.ceil(list.length / pageSize));
    state.coursePage = Math.min(state.coursePage, pageCount);
    const page = list.slice((state.coursePage - 1) * pageSize, state.coursePage * pageSize);
    return `
      <section class="page">
        <div class="section-head page-title">
          <div><h1>课程购买</h1><p>自主研发课件，线上线下同步更新。</p></div>
          <input class="search-input" value="${escapeAttr(state.courseSearch)}" placeholder="请输入关键字搜索" oninput="App.setCourseSearch(this.value)" />
        </div>
        <div class="filter-block">
          <div>${courseCategories.map(item => filterButton('category', item, state.courseCategory)).join('')}</div>
          <div>${courseStages.map(item => filterButton('stage', item, state.courseStage)).join('')}</div>
        </div>
        <div class="course-store-grid">
          ${page.map(course => `
            <button class="store-card" onclick="App.openCourse('${course.id}')">
              <span>${course.category} · ${course.stage}</span>
              <strong>${course.title}</strong>
              <small>${course.lessons} 课时 · 在线学习中心开通</small>
              <b>${money(course.price)}</b>
            </button>
          `).join('')}
        </div>
        <div class="pager">
          <button onclick="App.setCoursePage(${state.coursePage - 1})" ${state.coursePage <= 1 ? 'disabled' : ''}>上页</button>
          ${Array.from({ length: Math.min(pageCount, 10) }).map((_, i) => `<button class="${state.coursePage === i + 1 ? 'active' : ''}" onclick="App.setCoursePage(${i + 1})">${i + 1}</button>`).join('')}
          <button onclick="App.setCoursePage(${state.coursePage + 1})" ${state.coursePage >= pageCount ? 'disabled' : ''}>下页</button>
          <span>跳至页</span><input value="${state.coursePage}" onchange="App.setCoursePage(this.value)" />
        </div>
      </section>
    `;
  }

  function filterButton(type, value, active) {
    return `<button class="${value === active ? 'active' : ''}" onclick="App.setCourseFilter('${type}','${escapeAttr(value)}')">${value}</button>`;
  }

  function renderAbout() {
    const current = aboutTabs.find(([id]) => id === state.selectedAbout) || aboutTabs[0];
    return `
      <section class="page narrow">
        <div class="tab-strip">${aboutTabs.map(([id, label]) => `<button class="${state.selectedAbout === id ? 'active' : ''}" onclick="App.setAbout('${id}')">${label}</button>`).join('')}</div>
        <article class="article-panel">
          <span>About us</span>
          <h1>关于我们-${current[1]}</h1>
          <h2>革新传统教育模式，助力学子伟大梦想。</h2>
          <p>${current[2]}</p>
          <p>本地重构版保留参考站的品牌栏目结构，同时换成更轻量的分栏阅读体验。咨询、新闻、帮助和课程购买路径都能从这里继续进入。</p>
        </article>
      </section>
    `;
  }

  function renderNews() {
    return `
      <section class="page">
        <div class="section-head page-title"><div><h1>新闻动态</h1><p>列表、详情、分页入口完整保留。</p></div></div>
        <div class="news-list">${news.map(item => `
          <button class="news-row" onclick="App.go('newsDetail','${item.id}')">
            <time>${item.date}</time>
            <strong>${item.title}</strong>
            <span>${item.summary}</span>
            <b>查看详情</b>
          </button>
        `).join('')}</div>
        <div class="pager"><button disabled>上页</button><button class="active">1</button><button disabled>下页</button><span>跳至页</span><input value="1" /></div>
      </section>
    `;
  }

  function renderNewsCard(item) {
    return `<button class="news-card" onclick="App.go('newsDetail','${item.id}')"><time>${item.date}</time><strong>${item.title}</strong><span>${item.summary}</span></button>`;
  }

  function renderNewsDetail() {
    const item = news.find(n => n.id === route.id) || news[0];
    return `
      <section class="page narrow">
        <article class="article-panel">
          <button class="text-action" onclick="App.go('news')">返回新闻</button>
          <time>${item.date}</time>
          <h1>${item.title}</h1>
          <p>${item.summary}</p>
          <p>本页复刻参考站新闻详情的进入方式，保留标题、日期、正文和返回列表操作。内容已改写为本地演示文案。</p>
        </article>
      </section>
    `;
  }

  function renderHelp() {
    const q = (state.helpSearch || '').trim();
    const list = faqs.filter(([title, answer]) => !q || `${title}${answer}`.includes(q));
    return `
      <section class="page narrow">
        <div class="help-hero">
          <h1>Hi，我们可以帮到你什么？</h1>
          <input value="${escapeAttr(state.helpSearch || '')}" placeholder="请输入关键词搜索" oninput="App.setHelpSearch(this.value)" />
        </div>
        <div class="faq-list">${list.map(([title, answer], index) => `
          <button class="faq-item ${state.openFaq === index ? 'open' : ''}" onclick="App.toggleFaq(${index})">
            <span>Q</span><strong>${title}</strong>
            <em>A</em><p>${answer}</p>
          </button>
        `).join('')}</div>
      </section>
    `;
  }

  function renderContact() {
    return `
      <section class="page contact-layout">
        <div class="article-panel">
          <span>ContactUS</span>
          <h1>联系我们</h1>
          <dl class="contact-list">
            <dt>公司地址</dt><dd>辽宁省大连市开发区知润山校区110号楼</dd>
            <dt>公司电话</dt><dd>13332275913</dd>
            <dt>咨询热线</dt><dd>4000933391</dd>
            <dt>公司网址</dt><dd>https://www.yimiaosiwei.com</dd>
          </dl>
        </div>
        <form class="form-panel" id="contact-form" onsubmit="App.submitContact(event)">
          <h2>发送邮件</h2>
          <label>姓名<input name="name" required /></label>
          <label>电话<input name="phone" required /></label>
          <label>邮箱<input name="email" type="email" /></label>
          <label>学校<input name="school" /></label>
          <label>内容<textarea name="message" rows="5"></textarea></label>
          <button class="primary-action" type="submit">发送</button>
        </form>
      </section>
    `;
  }

  function renderEyeTraining() {
    return `
      <section class="page eye-layout">
        <div class="article-panel">
          <span>Eye training</span>
          <h1>眼动训练</h1>
          <p>参考站通过自定义协议唤起客户端；本地版保留唤起按钮，并提供可直接体验的网页版眼动训练。</p>
          <div class="segmented">
            ${[['saccade','跳读'], ['tracking','追踪'], ['span','视幅']].map(([id,label]) => `<button class="${state.eyeMode === id ? 'active' : ''}" onclick="App.setEyeMode('${id}')">${label}</button>`).join('')}
          </div>
          <div class="hero-actions">
            <button class="primary-action compact" onclick="App.startEyeTraining()">开始训练</button>
            <button class="secondary-action compact" onclick="App.launchEyeClient()">唤起客户端</button>
          </div>
        </div>
        <div class="eye-stage ${state.eyeRunning ? 'running' : ''} ${state.eyeMode}">
          <span class="eye-dot"></span>
          <div class="eye-grid-lines"></div>
          <button onclick="App.finishEyeTraining()" ${state.eyeRunning ? '' : 'disabled'}>完成本轮</button>
        </div>
      </section>
    `;
  }

  function renderLogin(systemId) {
    const system = systems[systemId] || systems.study;
    const remembered = state.remembered[systemId] || {};
    return `
      <section class="login-shell" style="--accent:${system.accent}">
        <div class="login-aside">
          <div class="system-mini-nav">${system.nav.map(item => `<button>${item}</button>`).join('')}</div>
          <h1>${system.name}</h1>
          <p>首页 在线学习 课程购买 关于我们 新闻动态 帮助中心 联系我们</p>
        </div>
        <form class="login-panel" id="login-form" onsubmit="App.login(event,'${systemId}')">
          <h2>Hi~</h2>
          <h3>${system.title}</h3>
          ${system.mic ? `<a class="mic-link" href="https://www.yimiaosiwei.com/ceshi/micCheck/example/ise/" target="_blank" rel="noreferrer">使用前请先进行麦克风检测</a>` : ''}
          <input name="username" placeholder="请输入用户名" value="${escapeAttr(remembered.username || '')}" required />
          <input name="password" type="password" placeholder="请输入密码" value="${escapeAttr(remembered.password || '')}" required />
          <label class="check-line"><input type="checkbox" name="remember" ${remembered.username ? 'checked' : ''} />记住密码</label>
          <button class="primary-action" type="submit">登录</button>
          <div class="login-links">
            <button type="button" onclick="App.setModal('reset',{system:'${systemId}'})">找回密码?</button>
            <button type="button" onclick="App.setModal('register',{system:'${systemId}'})">注册账号</button>
          </div>
          <div class="admin-links">${system.loginLinks.map(item => `<button type="button" onclick="App.toast('${item} 已打开演示入口')">${item}</button>`).join('')}</div>
        </form>
      </section>
    `;
  }

  function renderSystem(systemId) {
    const system = systems[systemId] || systems.study;
    state.activeSystem = systemId;
    if (!state.loggedIn[systemId]) return renderLogin(systemId);
    const tabs = [
      ['allLesson', '选课'],
      ['studying', '学习中'],
      ['review', '复习'],
      ['test', '测试'],
      ['report', '报告'],
      ['vocabTag', '单词标签'],
      ['message', '消息'],
      ['password', '密码'],
      ['system', '系统'],
      ['custom', '自定义'],
      ['mySignIn', '签到'],
      ['myCoin', '积分'],
    ];
    return `
      <section class="learning-app" style="--accent:${system.accent}">
        <aside class="learning-side">
          <button class="learning-brand" onclick="App.go('home')"><span>1S</span><strong>${system.name}</strong></button>
          ${tabs.map(([id,label]) => `<button class="${state.systemTab === id ? 'active' : ''}" onclick="App.setSystemTab('${id}')">${label}</button>`).join('')}
          <button onclick="App.logout('${systemId}')">退出登录</button>
        </aside>
        <div class="learning-main">
          <header class="learning-top">
            <div>${system.nav.map(item => `<button>${item}</button>`).join('')}</div>
            <strong>${state.loggedIn[systemId]} · ${system.title}</strong>
          </header>
          ${renderSystemTab(systemId)}
        </div>
      </section>
    `;
  }

  function renderSystemTab(systemId) {
    const system = systems[systemId] || systems.study;
    if (state.systemTab === 'allLesson') return renderAllLesson(system);
    if (state.systemTab === 'studying') return renderStudying(system);
    if (state.systemTab === 'review') return renderReview();
    if (state.systemTab === 'test') return renderSystemTest();
    if (state.systemTab === 'report') return renderLearningReport();
    if (state.systemTab === 'vocabTag') return renderWordTags();
    return renderUtilityTab(state.systemTab);
  }

  function renderAllLesson(system) {
    return `
      <div class="workspace">
        <div class="workspace-head"><h1>课程选择</h1><p>${system.name}课程与购买页同步，可直接加入学习。</p></div>
        <div class="lesson-grid">
          ${courses.slice(0, 9).map(course => `<button class="lesson-card" onclick="App.enroll('${course.id}')"><span>${course.category}</span><strong>${course.title}</strong><small>${course.lessons}课时 · ${money(course.price)}</small></button>`).join('')}
        </div>
      </div>
    `;
  }

  function renderStudying(system) {
    if (system.id === 'listen') return renderListenStudy();
    if (system.id === 'text') return renderTextStudy();
    if (system.id === 'huiben') return renderBookStudy();
    return renderMemoryStudy();
  }

  function renderMemoryStudy() {
    const word = state.words[state.currentWordIndex % state.words.length];
    const info = cardInfo(word.card);
    return `
      <div class="focus-study">
        <div class="study-card ${info.cls}" style="--card:${info.color}">
          <span>${info.label} · ${state.currentWordIndex + 1}/${state.words.length}</span>
          <h1>${escapeHtml(word.word)}</h1>
          <h2>${escapeHtml(word.phonetic)}</h2>
          <p>${state.showMeaning ? `${escapeHtml(word.meaning)} · ${escapeHtml(word.sentence)}` : '••••••'}</p>
          <div class="study-actions">
            <button onclick="App.playWord()">发音</button>
            <button onclick="App.flipWord()">反转</button>
            <button onclick="App.markCurrent('WHITE')" ${word.progress >= 3 ? '' : 'disabled'}>对号升熟</button>
            <button onclick="App.nextWord()">下一个</button>
          </div>
        </div>
        <aside class="study-status">
          <h3>学习进度</h3>
          <div class="progress-line"><i style="--w:${Math.round(word.progress / 3 * 100)}%"></i></div>
          <strong>${word.progress}/3</strong>
          <p>发音与反转会累计学习次数，达到3次后解锁对号。</p>
          <div class="tag-actions">
            <button onclick="App.markCurrent('YELLOW')">黄卡</button>
            <button onclick="App.markCurrent('PURPLE')">紫卡</button>
            <button onclick="App.markCurrent('WHITE')">白卡</button>
          </div>
        </aside>
      </div>
    `;
  }

  function renderListenStudy() {
    return `
      <div class="workspace">
        <div class="workspace-head"><h1>听力训练</h1><p>听原音、录跟读、提交判定，报告页同步记录。</p></div>
        <div class="practice-panel">
          <button onclick="App.speakText('The festival begins in October.')">播放原音</button>
          <button onclick="App.toast('录音已开始，演示环境将以手动通过记录')">开始录音</button>
          <button onclick="App.toast('听力跟读已通过')">提交判定</button>
        </div>
      </div>
    `;
  }

  function renderTextStudy() {
    return `
      <div class="workspace text-reader">
        <div class="workspace-head"><h1>课文跟读</h1><p>段落播放、逐句跟读、完成打卡。</p></div>
        <article>
          <h2>A Good Learning Day</h2>
          <p>Every morning, I read aloud and listen carefully. Small practice makes a big change.</p>
        </article>
        <div class="practice-panel">
          <button onclick="App.speakText('Every morning, I read aloud and listen carefully.')">播放段落</button>
          <button onclick="App.toast('本段已完成')">完成本段</button>
        </div>
      </div>
    `;
  }

  function renderBookStudy() {
    const pages = [
      ['The Little Map', 'A small map helps the child find a bright classroom.'],
      ['A New Word', 'The child reads one new word and says it three times.'],
      ['A Happy Finish', 'The book ends with a clear voice and a smile.'],
    ];
    const page = pages[state.readerPage % pages.length];
    return `
      <div class="workspace book-reader">
        <div class="book-art"><span>${state.readerPage + 1}</span></div>
        <article><h1>${page[0]}</h1><p>${page[1]}</p></article>
        <div class="practice-panel">
          <button onclick="App.speakText('${escapeAttr(page[1])}')">朗读本页</button>
          <button onclick="App.nextReaderPage()">下一页</button>
        </div>
      </div>
    `;
  }

  function renderReview() {
    const list = state.words.filter(w => w.card !== 'WHITE');
    return `<div class="workspace"><div class="workspace-head"><h1>复习队列</h1><p>黄卡优先，紫卡加强。</p></div><div class="review-list">${list.map(renderWordRow).join('')}</div></div>`;
  }

  function renderSystemTest() {
    const word = state.words[state.test.index % state.words.length];
    return `
      <div class="workspace">
        <div class="workspace-head"><h1>单元测试</h1><p>听音拼写，结果自动回写单词标签。</p></div>
        <div class="test-panel">
          <button onclick="App.playTestWord()">播放题目</button>
          <strong>${escapeHtml(word.meaning)}</strong>
          <input value="${escapeAttr(state.test.answer)}" placeholder="Type the word..." oninput="App.setTestAnswer(this.value)" />
          <button onclick="App.submitSystemTest()">提交</button>
        </div>
      </div>
    `;
  }

  function renderLearningReport() {
    const c = counts();
    return `
      <div class="workspace">
        <div class="workspace-head"><h1>学习报告</h1><p>训练、复习、测试统一汇总。</p></div>
        <div class="metric-grid">
          <div><span>黄卡</span><strong>${c.YELLOW}</strong></div>
          <div><span>紫卡</span><strong>${c.PURPLE}</strong></div>
          <div><span>白卡</span><strong>${c.WHITE}</strong></div>
          <div><span>测试记录</span><strong>${state.test.history.length}</strong></div>
        </div>
      </div>
    `;
  }

  function renderWordTags() {
    return `
      <div class="workspace">
        <div class="workspace-head"><h1>单词标签</h1><button class="primary-action compact" onclick="App.exportWordsPdf()">导出PDF</button></div>
        <div class="word-board">${['YELLOW','PURPLE','WHITE'].map(card => {
          const info = cardInfo(card);
          const list = state.words.filter(w => w.card === card);
          return `<section style="--card:${info.color}"><h3>${info.label} ${list.length}</h3>${list.map(renderWordRow).join('')}</section>`;
        }).join('')}</div>
      </div>
    `;
  }

  function renderWordRow(word) {
    const info = cardInfo(word.card);
    return `<div class="word-row" style="--card:${info.color}"><b>${escapeHtml(word.word)}</b><span>${escapeHtml(word.meaning)}</span><em>${info.label}</em><button onclick="App.jumpWord('${word.id}')">学习</button></div>`;
  }

  function renderUtilityTab(tab) {
    const labels = { message: '消息中心', password: '修改密码', system: '系统设置', custom: '自定义学习', mySignIn: '我的签到', myCoin: '我的积分' };
    return `<div class="workspace"><div class="workspace-head"><h1>${labels[tab] || '功能页'}</h1><p>该入口与参考站学习中心菜单一致，当前为本地演示状态。</p></div><div class="empty-panel">暂无新内容</div></div>`;
  }

  function renderVocabTest() {
    const v = state.vocab;
    if (v.step === 'info') return renderVocabInfo();
    if (v.step === 'question') return renderVocabQuestion();
    if (v.step === 'report') return renderVocabReport();
    return `
      <section class="vocab-home">
        <div class="vocab-title"><h1>欢迎参加<br>一秒思维·单词量测试</h1><p>精准评估英语词汇掌握程度。</p></div>
        <div class="grade-grid">
          ${[['primary','小学','适合 6-12 岁学生'],['middle','初中','适合 12-15 岁学生'],['high','高中','适合 15-18 岁学生'],['other','其他','适合其他人群']].map(([id,title,desc]) => `<button class="${v.grade === id ? 'active' : ''}" onclick="App.selectVocabGrade('${id}')"><strong>${title}</strong><span>${desc}</span><b>快速测试</b></button>`).join('')}
          <button disabled><strong>中文</strong><span>中文巩固</span><b>待开启</b></button>
          <button disabled><strong>日语练习</strong><span>小语种</span><b>待开启</b></button>
        </div>
        <article class="notice-panel">
          <h2>单词量测试考前须知</h2>
          <p>请准确填写姓名、年级及手机号码；认真作答；测试报告仅作为学习评估参考。</p>
          <label class="check-line"><input type="checkbox" ${v.agreed ? 'checked' : ''} onchange="App.toggleVocabAgree()" />我已阅读并同意</label>
          <button class="primary-action compact" onclick="App.startVocabInfo()" ${v.grade && v.agreed ? '' : 'disabled'}>开始测试</button>
        </article>
      </section>
    `;
  }

  function renderVocabInfo() {
    return `
      <section class="page narrow">
        <form class="form-panel" id="vocab-info" onsubmit="App.startVocabQuestions(event)">
          <h1>填写测试信息</h1>
          <label>姓名<input name="name" required /></label>
          <label>当前年级<input name="grade" required /></label>
          <label>手机号码<input name="phone" required /></label>
          <button class="primary-action" type="submit">进入答题</button>
        </form>
      </section>
    `;
  }

  function renderVocabQuestion() {
    const q = vocabQuestions[state.vocab.index];
    return `
      <section class="page narrow">
        <div class="quiz-panel">
          <span>第 ${state.vocab.index + 1}/${vocabQuestions.length} 题</span>
          <h1>${q.word}</h1>
          <div class="option-grid">${q.options.map((option, index) => `<button onclick="App.answerVocab(${index})">${option}</button>`).join('')}</div>
        </div>
      </section>
    `;
  }

  function renderVocabReport() {
    const correct = state.vocab.answers.filter((answer, index) => answer === vocabQuestions[index].answer).length;
    const estimate = 800 + correct * 420;
    return `
      <section class="page narrow">
        <div class="report-card">
          <span>测试报告</span>
          <h1>估算词汇量 ${estimate}</h1>
          <p>答对 ${correct}/${vocabQuestions.length} 题。建议进入记忆力训练系统补强黄卡词，再按周复测。</p>
          <div class="hero-actions"><button class="primary-action compact" onclick="App.go('login','study')">进入学习系统</button><button class="secondary-action compact" onclick="App.resetVocab()">重新测试</button></div>
        </div>
      </section>
    `;
  }

  function renderFooter() {
    return `
      <footer class="site-footer">
        <div><strong>THE TOP OF THE TOP WEALTH</strong><span>携手一秒思维，登顶学习之巅</span></div>
        <button class="primary-action compact" onclick="App.setModal('trial')">一键咨询</button>
        <p>公司地址：辽宁省大连市开发区知润山校区110号楼 · 招商热线：13332275913 · 服务热线：4000933391</p>
      </footer>
    `;
  }

  function renderModal() {
    const root = document.getElementById('modal-root');
    if (!state.modal) {
      root.innerHTML = '';
      return;
    }
    const content = {
      trial: renderTrialModal,
      course: renderCourseModal,
      register: renderRegisterModal,
      reset: renderResetModal,
    }[state.modal]?.() || '';
    root.innerHTML = `<div class="modal-backdrop" onclick="App.closeModal()"><div class="modal-card" onclick="event.stopPropagation()">${content}</div></div>`;
  }

  function renderTrialModal() {
    return `
      <form id="trial-form" onsubmit="App.submitTrial(event)">
        <h2>免费试听</h2>
        <input name="name" placeholder="请输入您的称呼" required />
        <input name="phone" placeholder="请输入您的电话" required />
        <input name="org" placeholder="请输入单位名称" />
        <select name="system">${Object.values(systems).map(s => `<option value="${s.id}">${s.name}</option>`).join('')}</select>
        <div class="modal-actions"><button type="button" onclick="App.closeModal()">取消</button><button class="primary-action compact" type="submit">确定</button></div>
      </form>
    `;
  }

  function renderCourseModal() {
    const course = courses.find(c => c.id === state.modalData?.id) || courses[0];
    return `
      <div>
        <span>${course.category} · ${course.stage}</span>
        <h2>${course.title}</h2>
        <p>${course.lessons} 课时，购买后可在学习系统选课页加入课程。</p>
        <strong class="modal-price">${money(course.price)}</strong>
        <div class="modal-actions"><button onclick="App.closeModal()">取消</button><button class="primary-action compact" onclick="App.buyCourse('${course.id}')">确认购买</button></div>
      </div>
    `;
  }

  function renderRegisterModal() {
    return `<form id="register-form" onsubmit="App.submitRegister(event)"><h2>注册账号</h2><input name="username" placeholder="请输入用户名" required /><input name="phone" placeholder="请输入电话" required /><input name="password" type="password" placeholder="设置密码" required /><div class="modal-actions"><button type="button" onclick="App.closeModal()">取消</button><button class="primary-action compact" type="submit">确定</button></div></form>`;
  }

  function renderResetModal() {
    return `<form id="reset-form" onsubmit="App.submitReset(event)"><h2>找回密码</h2><input name="phone" placeholder="请输入绑定电话" required /><input name="code" placeholder="验证码（演示任意填写）" required /><div class="modal-actions"><button type="button" onclick="App.closeModal()">取消</button><button class="primary-action compact" type="submit">确定</button></div></form>`;
  }

  function setCourseFilter(type, value) {
    if (type === 'category') state.courseCategory = value;
    if (type === 'stage') state.courseStage = value;
    state.coursePage = 1;
    saveState();
    render();
  }

  function setCourseSearch(value) {
    state.courseSearch = value;
    state.coursePage = 1;
    saveState();
    render();
  }

  function setCoursePage(value) {
    const page = Number(value);
    if (!Number.isFinite(page)) return;
    state.coursePage = Math.max(1, page);
    saveState();
    render();
  }

  function openCourse(id) {
    setModal('course', { id });
  }

  function buyCourse(id) {
    const course = courses.find(c => c.id === id);
    state.orders.unshift({ id: `o-${Date.now()}`, courseId: id, title: course.title, at: todayKey(), paid: true });
    closeModal();
    toast('购买成功，课程已加入订单');
  }

  function submitTrial(event) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.target).entries());
    state.inquiries.unshift({ ...data, type: 'trial', at: new Date().toISOString() });
    closeModal();
    toast('试听申请已提交');
  }

  function submitContact(event) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.target).entries());
    state.messages.unshift({ ...data, at: new Date().toISOString() });
    event.target.reset();
    saveState();
    toast('邮件已发送');
  }

  function submitRegister(event) {
    event.preventDefault();
    closeModal();
    toast('账号已注册，可直接登录');
  }

  function submitReset(event) {
    event.preventDefault();
    closeModal();
    toast('密码重置流程已完成');
  }

  function login(event, systemId) {
    event.preventDefault();
    const form = Object.fromEntries(new FormData(event.target).entries());
    state.loggedIn[systemId] = form.username;
    if (form.remember) state.remembered[systemId] = { username: form.username, password: form.password };
    else delete state.remembered[systemId];
    state.activeSystem = systemId;
    state.systemTab = 'allLesson';
    saveState();
    go('system', systemId);
  }

  function logout(systemId) {
    delete state.loggedIn[systemId];
    saveState();
    go('login', systemId);
  }

  function setSystemTab(tab) {
    state.systemTab = tab;
    saveState();
    render();
  }

  function enroll(id) {
    const course = courses.find(c => c.id === id);
    toast(`${course.title} 已加入学习`);
    state.systemTab = 'studying';
    saveState();
    render();
  }

  function playWord() {
    const word = state.words[state.currentWordIndex % state.words.length];
    speakText(word.word, 'en-US');
    word.progress = Math.min(3, (word.progress || 0) + 1);
    saveState();
    render();
  }

  function flipWord() {
    const word = state.words[state.currentWordIndex % state.words.length];
    state.showMeaning = !state.showMeaning;
    if (state.showMeaning) word.progress = Math.min(3, (word.progress || 0) + 1);
    saveState();
    render();
  }

  function nextWord() {
    state.currentWordIndex = (state.currentWordIndex + 1) % state.words.length;
    state.showMeaning = false;
    saveState();
    render();
  }

  function markCurrent(card) {
    const word = state.words[state.currentWordIndex % state.words.length];
    markWord(word.id, card);
  }

  function markWord(id, card) {
    const word = state.words.find(w => w.id === id);
    if (!word) return;
    word.card = card;
    if (card === 'WHITE') word.progress = 3;
    if (card === 'YELLOW') word.progress = 0;
    saveState();
    render();
  }

  function jumpWord(id) {
    const index = state.words.findIndex(w => w.id === id);
    if (index >= 0) {
      state.currentWordIndex = index;
      state.systemTab = 'studying';
      saveState();
      render();
    }
  }

  function setTestAnswer(value) {
    state.test.answer = value;
    saveState();
  }

  function playTestWord() {
    const word = state.words[state.test.index % state.words.length];
    speakText(word.word, 'en-US');
  }

  function submitSystemTest() {
    const word = state.words[state.test.index % state.words.length];
    const ok = normalize(state.test.answer) === normalize(word.word);
    if (ok) {
      word.right += 1;
      if (word.card === 'YELLOW') word.card = 'PURPLE';
      else if (word.card === 'PURPLE') word.card = 'WHITE';
    } else {
      word.wrong += 1;
      word.card = word.card === 'WHITE' ? 'PURPLE' : 'YELLOW';
    }
    state.test.history.unshift({ word: word.word, ok, at: todayKey() });
    state.test.index = (state.test.index + 1) % state.words.length;
    state.test.answer = '';
    saveState();
    render();
    toast(ok ? '回答正确' : `回答错误：${word.word}`);
  }

  function speakText(text, lang = 'zh-CN') {
    if (!('speechSynthesis' in window)) {
      toast('当前浏览器不支持语音播放');
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = lang;
    window.speechSynthesis.speak(utter);
  }

  function nextReaderPage() {
    state.readerPage = (state.readerPage + 1) % 3;
    saveState();
    render();
  }

  async function exportWordsPdf() {
    const list = state.words.filter(w => w.card !== 'WHITE');
    try {
      const res = await fetch('/api/export/words-pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ words: list, scope: 'YELLOW_PURPLE' }),
      });
      if (!res.ok) throw new Error('PDF API unavailable');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `生词本_${todayKey().replaceAll('-', '')}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      const root = document.getElementById('print-root');
      root.innerHTML = `<h1>生词本</h1>${list.map(w => `<p>${escapeHtml(w.word)} ${escapeHtml(w.phonetic)} ${escapeHtml(w.meaning)}</p>`).join('')}`;
      window.print();
    }
  }

  function setAbout(id) {
    state.selectedAbout = id;
    saveState();
    render();
  }

  function setHelpSearch(value) {
    state.helpSearch = value;
    saveState();
    render();
  }

  function toggleFaq(index) {
    state.openFaq = state.openFaq === index ? -1 : index;
    saveState();
    render();
  }

  function setEyeMode(mode) {
    state.eyeMode = mode;
    saveState();
    render();
  }

  function startEyeTraining() {
    state.eyeRunning = true;
    saveState();
    render();
  }

  function finishEyeTraining() {
    state.eyeRunning = false;
    saveState();
    render();
    toast('眼动训练已完成');
  }

  function launchEyeClient() {
    toast('正在尝试唤起眼动训练客户端');
    setTimeout(() => { window.location.href = 'testq://'; }, 100);
  }

  function selectVocabGrade(grade) {
    state.vocab.grade = grade;
    saveState();
    render();
  }

  function toggleVocabAgree() {
    state.vocab.agreed = !state.vocab.agreed;
    saveState();
    render();
  }

  function startVocabInfo() {
    if (!state.vocab.grade || !state.vocab.agreed) return;
    state.vocab.step = 'info';
    saveState();
    render();
  }

  function startVocabQuestions(event) {
    event.preventDefault();
    state.vocab.info = Object.fromEntries(new FormData(event.target).entries());
    state.vocab.step = 'question';
    state.vocab.index = 0;
    state.vocab.answers = [];
    saveState();
    render();
  }

  function answerVocab(index) {
    state.vocab.answers[state.vocab.index] = index;
    if (state.vocab.index >= vocabQuestions.length - 1) state.vocab.step = 'report';
    else state.vocab.index += 1;
    saveState();
    render();
  }

  function resetVocab() {
    state.vocab = structuredClone(defaultState.vocab);
    saveState();
    render();
  }

  function normalize(text) {
    return String(text || '').trim().toLowerCase();
  }

  function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[ch]));
  }

  function escapeAttr(value) {
    return escapeHtml(value).replace(/`/g, '&#096;');
  }

  window.addEventListener('hashchange', render);
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && state.modal) closeModal();
    if (route.name === 'system' && state.systemTab === 'studying' && !['INPUT', 'TEXTAREA'].includes(event.target.tagName)) {
      if (event.key === ' ') { event.preventDefault(); playWord(); }
      if (event.key.toLowerCase() === 'm') flipWord();
      if (event.key.toLowerCase() === 'n') nextWord();
      if (event.key === '1') markCurrent('YELLOW');
      if (event.key === '2') markCurrent('PURPLE');
      if (event.key === '3') markCurrent('WHITE');
    }
  });

  if (!location.hash) location.hash = '#/home';
  else render();

  return {
    go,
    setModal,
    closeModal,
    toast,
    setCourseFilter,
    setCourseSearch,
    setCoursePage,
    openCourse,
    buyCourse,
    submitTrial,
    submitContact,
    submitRegister,
    submitReset,
    login,
    logout,
    setSystemTab,
    enroll,
    playWord,
    flipWord,
    nextWord,
    markCurrent,
    markWord,
    jumpWord,
    setTestAnswer,
    playTestWord,
    submitSystemTest,
    speakText,
    nextReaderPage,
    exportWordsPdf,
    setAbout,
    setHelpSearch,
    toggleFaq,
    setEyeMode,
    startEyeTraining,
    finishEyeTraining,
    launchEyeClient,
    selectVocabGrade,
    toggleVocabAgree,
    startVocabInfo,
    startVocabQuestions,
    answerVocab,
    resetVocab,
  };
})();
