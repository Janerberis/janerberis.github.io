/* iRi_DAY Workspace v2 — core pure logic (no DOM). Testable in Node. */
(function (global) {
  'use strict';

  var DAY_MS = 86400000;

  function pad2(n) { return String(n).padStart(2, '0'); }

  function toISO(d) {
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }

  function parseISO(s) {
    var p = String(s).split('-').map(Number);
    return new Date(p[0], p[1] - 1, p[2]);
  }

  function todayISO(now) { return toISO(now || new Date()); }

  function addDays(iso, n) {
    var d = parseISO(iso);
    d.setDate(d.getDate() + n);
    return toISO(d);
  }

  function daysBetween(a, b) { return Math.round((parseISO(b) - parseISO(a)) / DAY_MS); }

  function clamp(v, min, max) { return Math.min(max, Math.max(min, v)); }

  function uid(prefix) {
    return (prefix || 'id') + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }

  function monthKey(iso) { return String(iso || '').slice(0, 7); }

  function weekRange(iso, mondayStart) {
    var monday = mondayStart !== false;
    var d = parseISO(iso);
    var day = d.getDay();
    var diff = monday ? (day === 0 ? 6 : day - 1) : day;
    var start = new Date(d);
    start.setDate(start.getDate() - diff);
    var s = toISO(start);
    return [s, addDays(s, 6)];
  }

  function monthRange(iso) {
    var p = String(iso).split('-').map(Number);
    return [toISO(new Date(p[0], p[1] - 1, 1)), toISO(new Date(p[0], p[1], 0))];
  }

  function rangeDays(startISO, endISO) {
    var out = [];
    var d = startISO;
    while (d <= endISO) { out.push(d); d = addDays(d, 1); }
    return out;
  }

  /* ---------- 精力状态 ---------- */
  var ENERGY = {
    energetic: { label: '充沛', emoji: '✦', video: 0, theme: 'energetic' },
    normal: { label: '正常', emoji: '◇', video: 1, theme: 'normal' },
    tired: { label: '疲惫', emoji: '◌', video: 2, theme: 'tired' },
    rest: { label: '休息', emoji: '☾', video: 3, theme: 'rest' }
  };

  /* ---------- 小众 · 微信读书每日一句风格金句库（黑塞风：关爱 / 人生 / 自我 / 自由，每 12 小时轮换） ---------- */
  var QUOTES = [
    { text: '世界越来越美了。我独自一人，却很自在。', source: '黑塞《克林索尔的最后夏天》' },
    { text: '当一个人有所求时，往往只看得见所求之物。', source: '黑塞《悉达多》' },
    { text: '世界上任何书籍都不能带给你好运，但它们能让你悄悄成为你自己。', source: '黑塞' },
    { text: '鸟要挣脱出壳。蛋就是世界。', source: '黑塞《德米安》' },
    { text: '一个人能使自己成为自己，比什么都重要。', source: '伍尔夫《一间自己的房间》' },
    { text: '不必行色匆匆，不必光芒四射，不必成为别人，只需做自己。', source: '伍尔夫《一间自己的房间》' },
    { text: '爱是想触碰又收回手。', source: '塞林格《破碎故事之心》' },
    { text: '不必太纠结于当下，也不必太忧虑未来，当你经历过一些事情，眼前的风景已经和从前不一样了。', source: '村上春树《1Q84》' },
    { text: '你要做一个不动声色的大人了。不准情绪化，不准偷偷想念，不准回头看。', source: '村上春树《舞！舞！舞！》' },
    { text: '对未来的真正慷慨，是把一切都献给现在。', source: '加缪《反抗者》' },
    { text: '在隆冬，我终于知道，我身上有一个不可战胜的夏天。', source: '加缪《重返蒂巴萨》' },
    { text: '我永恒的灵魂，注视着你的心，纵然黑夜孤寂，白昼如焚。', source: '兰波《地狱一季》' },
    { text: '月亮是夜晚的伤口。', source: '罗伯特·瓦尔泽《散步》' },
    { text: '如果春天要来，大地会使它一点一点地完成。', source: '里尔克《给青年诗人的信》' },
    { text: '做诗人不是我的雄心，而是我独处的方式。', source: '佩索阿《不安之书》' },
    { text: '我们活过的刹那，前后皆是暗夜。', source: '佩索阿《不安之书》' },
    { text: '生命中曾经有过的所有灿烂，原来终究，都需要用寂寞来偿还。', source: '马尔克斯《百年孤独》' },
    { text: '一个人的行走范围，就是他的世界。', source: '北岛《青灯》' },
    { text: '我本可以忍受黑暗，如果我不曾见过太阳。', source: '艾米莉·狄金森' },
    { text: '让懂的人懂，让不懂的人不懂，让世界是世界，我甘心是我的茧。', source: '简嫃《水问》' },
    { text: '山是温柔，雾是温柔，樱花是温柔，心是一切温柔的起点。', source: '简嫃《微晕的树林》' },
    { text: '一定要爱着点什么，恰似草木对光阴的钟情。', source: '汪曾祺' },
    { text: '人生忽如寄，莫负茶、汤、好天气。', source: '汪曾祺' },
    { text: '一个人，要活得像一支队伍，对着自己的头脑和心灵招兵买马。', source: '刘瑜《送你一颗子弹》' },
    { text: '愿你被很多人爱，如果没有，希望你在寂寞中学会宽容。', source: '刘瑜《愿你慢慢长大》' },
    { text: '我们这一生，遇到爱，遇到性，都不稀罕，稀罕的是遇到了解。', source: '廖一梅《柔软》' },
    { text: '一个人只拥有此生此世是不够的，他还应该拥有诗意的世界。', source: '王小波《万寿寺》' },
    { text: '生命就是这样一个过程，一个不断超越自身局限的过程。', source: '史铁生《病隙碎笔》' },
    { text: '所谓无底深渊，下去，也是前程万里。', source: '木心《素履之往》' },
    { text: '生活的最佳状态是冷冷清清的风风火火。', source: '木心《云雀叫了一整天》' },
    { text: '我是雨和雪的老熟人了，我有九十岁了。雨雪看老了我，我也把它们给看老了。', source: '迟子建《额尔古纳河右岸》' },
    { text: '世界这么大，又这么深，令人不知如何是好。', source: '李娟《我的阿勒泰》' },
    { text: '心里有花，处处开。', source: '庆山《月童度河》' },
    { text: '任何命运，无论多么漫长复杂，其实只反映于一个瞬间：人明白自己究竟是谁的瞬间。', source: '博尔赫斯《阿莱夫》' }
  ];

  /* 每 12 小时换一次：本地 00:00 与 12:00 切换 */
  function dailyQuote(now) {
    var d = now || new Date();
    var day = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY_MS);
    var half = d.getHours() < 12 ? 0 : 1;
    var idx = (day * 2 + half) % QUOTES.length;
    return QUOTES[Math.abs(idx)];
  }

  /* 按句子长短返回字号档位：lg / md / sm */
  function quoteSizeFor(text) {
    var len = String(text || '').length;
    if (len <= 12) return 'lg';
    if (len <= 24) return 'md';
    return 'sm';
  }

  function greeting(now) {
    var h = (now || new Date()).getHours();
    if (h >= 5 && h < 11) return '早上好';
    if (h >= 11 && h < 14) return '中午好';
    if (h >= 14 && h < 18) return '下午好';
    if (h >= 18 && h < 23) return '晚上好';
    return '夜深了';
  }

  /* ---------- XP & 等级 ---------- */
  var TASK_XP = 5;
  var RECORD_XP = 5;
  var MAINLINE_XP = 50;
  var SIDE_XP = 30;
  /* 模仿黑塞（Hermann Hesse）用词风格的人生阶段称谓 */
  var LEVEL_TITLES = [
    '初醒的旅人',
    '林间小径的行者',
    '河畔的求道者',
    '荒原上的孤狼',
    '琉璃珠戏的学徒',
    '圆融的园丁',
    '晨光中的觉者',
    '无尽之路的完满者'
  ];

  function levelFromXP(xp) {
    var l = 1;
    while (xp >= 50 * l * (l - 1)) { l += 1; }
    return l - 1;
  }

  function levelInfo(xp) {
    var level = levelFromXP(xp);
    var need = 50 * level * (level - 1);
    var next = 50 * (level + 1) * level;
    var pct = next === need ? 100 : clamp(Math.round(((xp - need) / (next - need)) * 100), 0, 100);
    return {
      level: level,
      title: LEVEL_TITLES[Math.min(level - 1, LEVEL_TITLES.length - 1)],
      need: need, next: next, pct: pct
    };
  }

  function sumXp(xpLog) {
    return (xpLog || []).reduce(function (s, e) { return s + (Number(e.amount) || 0); }, 0);
  }

  /* ---------- 连续记录天数 ---------- */
  function calcStreak(dateList, today) {
    var set = new Set(dateList || []);
    var count = 0;
    var d = today || todayISO();
    if (!set.has(d)) { d = addDays(d, -1); }
    while (set.has(d)) { count += 1; d = addDays(d, -1); }
    return count;
  }

  function recordDates(records) {
    var out = {};
    (records || []).forEach(function (r) { out[r.date] = true; });
    return Object.keys(out);
  }

  /* ---------- 快速记录 ---------- */
  var RECORD_TYPES = [
    { key: 'sleep', label: '睡眠', unit: '小时', placeholder: '例如：昨晚睡了 7 小时' },
    { key: 'exercise', label: '运动', unit: '分钟', placeholder: '例如：跑步 30 分钟' },
    { key: 'study', label: '学习', unit: '分钟', placeholder: '例如：背了 20 个单词' },
    { key: 'focus', label: '专注', unit: '分钟', placeholder: '例如：专注写作 60 分钟' },
    { key: 'money', label: '收支', unit: '元', placeholder: '例如：买书 88 元' },
    { key: 'mood', label: '心情', unit: '星', placeholder: '例如：今天心情 4 星' },
    { key: 'inspiration', label: '灵感', unit: '', placeholder: '例如：突然想到一个好点子…' },
    { key: 'publish', label: '内容发布', unit: '篇', placeholder: '例如：发布了一篇笔记' }
  ];

  var UNIT_RE = /(小时|分钟|分|个|次|篇|元|天|公里|km|小时半|半小时)/i;

  function parseRecordText(text) {
    var raw = String(text || '').trim();
    if (!raw) return { value: '', note: '' };
    var m = raw.match(/(\d+(?:\.\d+)?)/);
    var value = '';
    var note = raw;
    if (m) {
      value = parseFloat(m[1]);
      note = raw.slice(0, m.index) + raw.slice(m.index + m[0].length);
      note = note.replace(UNIT_RE, '').replace(/[，,。.\s]+/g, ' ').trim();
    }
    return { value: value, note: note || raw };
  }

  function timeBucket(timeStr) {
    var h = 12;
    if (timeStr) {
      var m = String(timeStr).match(/(\d{1,2}):/);
      if (m) h = parseInt(m[1], 10);
    }
    if (h >= 5 && h < 9) return '清晨';
    if (h >= 9 && h < 12) return '上午';
    if (h >= 12 && h < 18) return '下午';
    if (h >= 18 && h < 23) return '晚上';
    return '深夜';
  }

  var TIME_BUCKETS = ['清晨', '上午', '下午', '晚上', '深夜'];

  /* ---------- 任务与项目 ---------- */
  var TASK_GROUPS = [
    { key: 'today', label: '今日必须' },
    { key: 'week', label: '本周推进' },
    { key: 'later', label: '可以延后' }
  ];

  function groupLabel(key) {
    var g = TASK_GROUPS.find(function (x) { return x.key === key; });
    return g ? g.label : '未分组';
  }

  function filterTasks(tasks, filter, search) {
    var list = tasks || [];
    if (filter === 'todo') list = list.filter(function (t) { return t.status !== 'done'; });
    else if (filter === 'done') list = list.filter(function (t) { return t.status === 'done'; });
    var q = (search || '').trim().toLowerCase();
    if (q) {
      list = list.filter(function (t) {
        return (t.title || '').toLowerCase().indexOf(q) !== -1;
      });
    }
    return list;
  }

  function orderTasks(tasks, order) {
    var idx = {};
    (order || []).forEach(function (id, i) { idx[id] = i; });
    return (tasks || []).slice().sort(function (a, b) {
      var ia = idx[a.id] !== undefined ? idx[a.id] : 1e9;
      var ib = idx[b.id] !== undefined ? idx[b.id] : 1e9;
      return ia - ib;
    });
  }

  function taskMinutes(log, taskId) {
    return (log || []).filter(function (e) { return e.taskId === taskId; })
      .reduce(function (s, e) { return s + (Number(e.minutes) || 0); }, 0);
  }

  function sumMinutes(log, startISO, endISO) {
    return (log || []).filter(function (e) { return e.date >= startISO && e.date <= endISO; })
      .reduce(function (s, e) { return s + (Number(e.minutes) || 0); }, 0);
  }

  function fmtMinutes(min) {
    var m = Math.max(0, Math.round(min || 0));
    if (m < 60) return m + ' 分钟';
    var h = Math.floor(m / 60);
    var r = m % 60;
    return r ? h + ' 小时 ' + r + ' 分' : h + ' 小时';
  }

  function fmtHours(min) { return (Math.round((min || 0) / 6) / 10).toFixed(1) + 'h'; }

  function projectProgress(tasks) {
    var list = tasks || [];
    if (!list.length) return 0;
    return Math.round(list.filter(function (t) { return t.status === 'done'; }).length / list.length * 100);
  }

  function sideConsecutiveDays(records, sideId, today) {
    var set = new Set();
    (records || []).forEach(function (r) {
      if (r.sideId === sideId) set.add(r.date);
    });
    return calcStreak(Array.from(set), today);
  }

  function sideLastRecord(records, sideId) {
    var list = (records || []).filter(function (r) { return r.sideId === sideId; });
    if (!list.length) return null;
    return list.slice().sort(function (a, b) { return (b.createdAt || '').localeCompare(a.createdAt || ''); })[0];
  }

  function deadlineInfo(deadline, today) {
    if (!deadline) return null;
    var left = daysBetween(today, deadline);
    if (left < 0) return { left: left, label: '已到截止时间', urgent: false, past: true };
    if (left === 0) return { left: 0, label: '今天截止', urgent: true, past: false };
    if (left <= 3) return { left: left, label: left + ' 天后截止', urgent: true, past: false };
    return { left: left, label: left + ' 天后截止', urgent: false, past: false };
  }

  function dateOf(iso) { return toISO(new Date(iso)); }

  /* ---------- 复盘 v2 ---------- */
  function buildReview2(input, kind, refISO) {
    var isMonth = kind === 'month';
    var r = isMonth ? monthRange(refISO) : weekRange(refISO);
    var start = r[0], end = r[1];
    var days = rangeDays(start, end);
    var inRange = function (iso) { return iso >= start && iso <= end; };

    var doneTasks = (input.tasks || []).filter(function (t) {
      return t.status === 'done' && t.completedAt && inRange(dateOf(t.completedAt));
    });
    var records = (input.records || []).filter(function (rec) { return inRange(rec.date); });
    var sleepList = records.filter(function (rec) { return rec.type === 'sleep'; });
    var exerciseList = records.filter(function (rec) { return rec.type === 'exercise'; });
    var studyMinutes = records.filter(function (rec) { return rec.type === 'study'; })
      .reduce(function (s, rec) { return s + (Number(rec.value) || 0); }, 0);
    var focusMinutes = records.filter(function (rec) { return rec.type === 'focus'; })
      .reduce(function (s, rec) { return s + (Number(rec.value) || 0); }, 0);
    focusMinutes += sumMinutes(input.timeLog, start, end);
    var avgSleep = sleepList.length
      ? sleepList.reduce(function (s, rec) { return s + (Number(rec.value) || 0); }, 0) / sleepList.length
      : null;

    var perSide = (input.sidequests || []).map(function (side) {
      var sideRecords = records.filter(function (rec) { return rec.sideId === side.id; });
      return {
        side: side,
        count: sideRecords.length,
        minutes: sideRecords.filter(function (rec) { return rec.type === 'study' || rec.type === 'focus' || rec.type === 'exercise'; })
          .reduce(function (s, rec) { return s + (Number(rec.value) || 0); }, 0)
      };
    }).filter(function (x) { return x.count > 0; });

    var daily = days.map(function (d) {
      var dayRecs = records.filter(function (rec) { return rec.date === d; });
      var sleep = dayRecs.find(function (rec) { return rec.type === 'sleep'; });
      var taskDone = doneTasks.filter(function (t) { return dateOf(t.completedAt) === d; }).length;
      return {
        date: d,
        tasks: taskDone,
        sleep: sleep ? Number(sleep.value) || 0 : null,
        focus: dayRecs.filter(function (rec) { return rec.type === 'focus'; }).reduce(function (s, rec) { return s + (Number(rec.value) || 0); }, 0),
        exercise: dayRecs.filter(function (rec) { return rec.type === 'exercise'; }).length,
        records: dayRecs.length
      };
    });

    var exerciseGoal = 4;
    var exercisePct = Math.min(100, Math.round(exerciseList.length / exerciseGoal * 100));

    var heatDays = [];
    for (var i = 27; i >= 0; i--) {
      var d = addDays(end, -i);
      heatDays.push({ date: d, count: (input.records || []).filter(function (rec) { return rec.date === d; }).length });
    }

    var sleepVsTasks = null;
    var paired = days.map(function (d) { return daily.find(function (x) { return x.date === d; }); })
      .filter(function (x) { return x && x.sleep != null; });
    if (paired.length >= 3) {
      var high = paired.filter(function (x) { return x.sleep >= 7; });
      var low = paired.filter(function (x) { return x.sleep < 7; });
      var avg = function (list) { return list.length ? list.reduce(function (s, x) { return s + x.tasks; }, 0) / list.length : null; };
      sleepVsTasks = {
        sample: paired.length,
        highSleep: { n: high.length, avgTasks: avg(high) },
        lowSleep: { n: low.length, avgTasks: avg(low) }
      };
    }

    var buckets = {};
    TIME_BUCKETS.forEach(function (b) { buckets[b] = 0; });
    doneTasks.forEach(function (t) {
      var b = timeBucket(t.completedAt);
      buckets[b] = (buckets[b] || 0) + 1;
    });
    var timeBuckets = doneTasks.length >= 3 ? buckets : null;

    return {
      kind: kind, refISO: refISO, start: start, end: end, days: days,
      doneTasks: doneTasks, records: records,
      completedTasks: doneTasks.length,
      focusMinutes: focusMinutes,
      avgSleep: avgSleep,
      exerciseCount: exerciseList.length,
      exerciseGoal: exerciseGoal,
      exercisePct: exercisePct,
      studyMinutes: studyMinutes,
      sleepList: sleepList,
      perSide: perSide,
      daily: daily,
      heatDays: heatDays,
      sleepVsTasks: sleepVsTasks,
      timeBuckets: timeBuckets,
      sampleDays: days.length
    };
  }

  /* ---------- 金钱 ---------- */
  function sumValues(list) {
    return (list || []).reduce(function (s, item) { return s + (Number(item.value) || 0); }, 0);
  }

  function netWorth(assets, liabilities) {
    return Math.round((sumValues(assets) - sumValues(liabilities)) * 100) / 100;
  }

  function snapshotFor(history, iso, net) {
    var key = monthKey(iso);
    var has = (history || []).some(function (h) { return monthKey(h.date) === key; });
    if (has) return history || [];
    return (history || []).concat([{ date: key, netWorth: Math.round(net) }]);
  }

  /* ---------- 导入校验 v2 ---------- */
  function cleanString(v) { return typeof v === 'string' ? v : ''; }
  function cleanNumber(v) { var n = Number(v); return isFinite(n) ? n : 0; }
  var VALID_TYPES = ['sleep', 'exercise', 'study', 'focus', 'money', 'mood', 'inspiration', 'publish'];
  var VALID_GROUPS = ['today', 'week', 'later'];

  function sanitizeImport(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
      return { ok: false, errors: ['数据不是有效的 JSON 对象'] };
    }
    var state = raw.state && typeof raw.state === 'object' ? raw.state : raw;
    var errors = [];
    var clean = {
      tasks: [], records: [], mainlines: [], sidequests: [], projects: [],
      xpLog: [], timeLog: [], assets: [], liabilities: [], netWorthHistory: [],
      notes: [], order: [], activeTimer: null, energy: null, settings: {}, lastSavedAt: null
    };

    (Array.isArray(state.tasks) ? state.tasks : []).forEach(function (t) {
      if (!t || !t.id || !t.title) { errors.push('任务缺少 id 或标题'); return; }
      clean.tasks.push({
        id: cleanString(t.id), title: cleanString(t.title),
        projectId: cleanString(t.projectId),
        group: VALID_GROUPS.indexOf(t.group) !== -1 ? t.group : 'week',
        date: cleanString(t.date), status: t.status === 'done' ? 'done' : 'todo',
        completedAt: t.completedAt ? cleanString(t.completedAt) : null,
        createdAt: cleanString(t.createdAt), updatedAt: cleanString(t.updatedAt)
      });
    });
    (Array.isArray(state.records) ? state.records : []).forEach(function (rec) {
      if (!rec || !rec.id || !rec.date) { errors.push('记录缺少 id 或日期'); return; }
      clean.records.push({
        id: cleanString(rec.id), type: VALID_TYPES.indexOf(rec.type) !== -1 ? rec.type : 'focus',
        date: cleanString(rec.date), time: cleanString(rec.time),
        value: cleanNumber(rec.value), unit: cleanString(rec.unit),
        note: cleanString(rec.note), sideId: cleanString(rec.sideId),
        createdAt: cleanString(rec.createdAt), updatedAt: cleanString(rec.updatedAt)
      });
    });
    ['mainlines', 'sidequests', 'projects'].forEach(function (key) {
      (Array.isArray(state[key]) ? state[key] : []).forEach(function (q) {
        if (!q || !q.id || !q.name) { errors.push(key + ' 缺少 id 或名称'); return; }
        var item = {
          id: cleanString(q.id), name: cleanString(q.name), goal: cleanString(q.goal),
          stage: cleanString(q.stage), progress: clamp(cleanNumber(q.progress), 0, 100),
          paused: !!q.paused, completedAt: q.completedAt ? cleanString(q.completedAt) : null,
          createdAt: cleanString(q.createdAt), updatedAt: cleanString(q.updatedAt)
        };
        if (key === 'mainlines') { item.deadline = cleanString(q.deadline); }
        if (key === 'sidequests') {
          item.frequency = cleanString(q.frequency);
          item.nextAction = cleanString(q.nextAction);
        }
        if (key === 'projects') {
          item.deadline = cleanString(q.deadline);
          item.sideId = cleanString(q.sideId);
          item.milestones = Array.isArray(q.milestones) ? q.milestones.map(function (ms) {
            return { text: cleanString(ms && ms.text), done: !!(ms && ms.done) };
          }).filter(function (ms) { return ms.text; }) : [];
          item.nextAction = cleanString(q.nextAction);
        }
        clean[key].push(item);
      });
    });
    (Array.isArray(state.xpLog) ? state.xpLog : []).forEach(function (e) {
      if (!e || !e.id || !e.date) { errors.push('XP 记录缺少 id 或日期'); return; }
      var src = e.source === 'record' ? 'record' : (e.source === 'mainline' || e.source === 'side' ? e.source : 'task');
      clean.xpLog.push({
        id: cleanString(e.id), date: cleanString(e.date), amount: cleanNumber(e.amount),
        source: src,
        refId: cleanString(e.refId), label: cleanString(e.label)
      });
    });
    (Array.isArray(state.timeLog) ? state.timeLog : []).forEach(function (e) {
      if (!e || !e.id || !e.taskId || !e.date) { errors.push('时间记录缺少 id/taskId/日期'); return; }
      clean.timeLog.push({
        id: cleanString(e.id), taskId: cleanString(e.taskId), date: cleanString(e.date),
        minutes: cleanNumber(e.minutes), label: cleanString(e.label), createdAt: cleanString(e.createdAt)
      });
    });
    ['assets', 'liabilities'].forEach(function (key) {
      (Array.isArray(state[key]) ? state[key] : []).forEach(function (a) {
        if (!a || !a.id || !a.name) { errors.push(key + ' 缺少 id 或名称'); return; }
        clean[key].push({ id: cleanString(a.id), name: cleanString(a.name), category: cleanString(a.category), value: cleanNumber(a.value), note: cleanString(a.note), createdAt: cleanString(a.createdAt) });
      });
    });
    (Array.isArray(state.netWorthHistory) ? state.netWorthHistory : []).forEach(function (h) {
      if (!h || !h.date) return;
      clean.netWorthHistory.push({ date: cleanString(h.date), netWorth: cleanNumber(h.netWorth) });
    });
    (Array.isArray(state.notes) ? state.notes : []).forEach(function (n) {
      if (!n || !n.id || (!n.title && !n.content)) { errors.push('灵感缺少 id 或内容'); return; }
      clean.notes.push({
        id: cleanString(n.id), title: cleanString(n.title), content: cleanString(n.content),
        tags: Array.isArray(n.tags) ? n.tags.map(cleanString).filter(Boolean) : [],
        pinned: !!n.pinned, createdAt: cleanString(n.createdAt), updatedAt: cleanString(n.updatedAt)
      });
    });
    if (Array.isArray(state.order)) clean.order = state.order.map(cleanString).filter(Boolean);
    if (state.activeTimer && state.activeTimer.taskId) clean.activeTimer = { taskId: cleanString(state.activeTimer.taskId), startedAt: cleanString(state.activeTimer.startedAt) };
    if (state.energy && ENERGY[state.energy.level]) clean.energy = { date: cleanString(state.energy.date), level: state.energy.level };
    if (state.settings && typeof state.settings === 'object') clean.settings = state.settings;
    clean.lastSavedAt = cleanString(state.lastSavedAt) || null;

    if (errors.length) return { ok: false, errors: errors.slice(0, 5) };
    return { ok: true, data: clean };
  }

  var Core = {
    DAY_MS: DAY_MS,
    pad2: pad2, toISO: toISO, parseISO: parseISO, todayISO: todayISO,
    addDays: addDays, daysBetween: daysBetween, clamp: clamp, uid: uid,
    monthKey: monthKey, weekRange: weekRange, monthRange: monthRange, rangeDays: rangeDays,
    ENERGY: ENERGY, QUOTES: QUOTES,
    dailyQuote: dailyQuote, quoteSizeFor: quoteSizeFor, greeting: greeting,
    TASK_XP: TASK_XP, RECORD_XP: RECORD_XP, MAINLINE_XP: MAINLINE_XP, SIDE_XP: SIDE_XP,
    levelFromXP: levelFromXP, levelInfo: levelInfo, sumXp: sumXp, LEVEL_TITLES: LEVEL_TITLES,
    calcStreak: calcStreak, recordDates: recordDates,
    RECORD_TYPES: RECORD_TYPES, parseRecordText: parseRecordText,
    timeBucket: timeBucket, TIME_BUCKETS: TIME_BUCKETS,
    TASK_GROUPS: TASK_GROUPS, groupLabel: groupLabel,
    filterTasks: filterTasks, orderTasks: orderTasks,
    taskMinutes: taskMinutes, sumMinutes: sumMinutes,
    fmtMinutes: fmtMinutes, fmtHours: fmtHours,
    projectProgress: projectProgress, sideConsecutiveDays: sideConsecutiveDays,
    sideLastRecord: sideLastRecord, deadlineInfo: deadlineInfo, dateOf: dateOf,
    buildReview2: buildReview2,
    sumValues: sumValues, netWorth: netWorth, snapshotFor: snapshotFor,
    sanitizeImport: sanitizeImport, VALID_TYPES: VALID_TYPES, VALID_GROUPS: VALID_GROUPS
  };

  global.Core = Core;
  if (typeof module !== 'undefined' && module.exports) { module.exports = { Core: Core }; }
})(typeof window !== 'undefined' ? window : globalThis);
