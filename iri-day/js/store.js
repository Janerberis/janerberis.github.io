/* iRi_DAY Workspace v2 — state & persistence (localStorage). Testable in Node with mock storage. */
(function (global) {
  'use strict';

  /* 内部存储键保持稳定，避免改名导致旧数据丢失 */
  var KEY = 'iri-day-public-v2';
  var Core = global.Core;
  if (!Core) throw new Error('core.js must be loaded before store.js');

  function emptyState() {
    return {
      tasks: [], records: [], mainlines: [], sidequests: [], projects: [],
      xpLog: [], timeLog: [], assets: [], liabilities: [], netWorthHistory: [],
      notes: [], order: [], activeTimer: null,
      energy: { date: '', level: 'normal' },
      settings: { name: '', avatar: '🌱', lightMode: false }, lastSavedAt: null
    };
  }

  function nowISO() { return new Date().toISOString(); }

  function seedState() {
    var s = emptyState();
    var now = new Date();
    var today = Core.todayISO(now);
    var ago = function (days) { return new Date(now.getTime() - days * 86400000).toISOString(); };
    var dayISO = function (days) { return Core.addDays(today, -days); };
    var timeAt = function (days, hhmm) { return dayISO(days) + 'T' + hhmm + ':00'; };

    /* 支线（预置 5 条） */
    var side1 = { id: Core.uid('side'), name: '学习成长', goal: '雅思 7.5，韩语 TOPIK II 通过 6 级', stage: '稳步推进', frequency: '每天 1 小时', progress: 35, paused: false, nextAction: '背 50 个雅思核心词', createdAt: ago(30), updatedAt: ago(1) };
    var side2 = { id: Core.uid('side'), name: '身体健康', goal: '每周运动四次', stage: '稳步推进', frequency: '每周 4 次', progress: 55, paused: false, nextAction: '周三晚去跑步', createdAt: ago(28), updatedAt: ago(0) };
    var side3 = { id: Core.uid('side'), name: '内容创作', goal: '每周发布一篇内容', stage: '积累素材', frequency: '每周 3 小时', progress: 20, paused: false, nextAction: '整理本周灵感素材', createdAt: ago(21), updatedAt: ago(2) };
    var side4 = { id: Core.uid('side'), name: '阅读积累', goal: '每月读完两本书', stage: '稳步推进', frequency: '每天 30 分钟', progress: 40, paused: false, nextAction: '读完《深度工作》剩余章节', createdAt: ago(18), updatedAt: ago(1) };
    var side5 = { id: Core.uid('side'), name: '旅行体验', goal: '一年去一个新城市', stage: '暂时放缓', frequency: '按季度安排', progress: 15, paused: true, nextAction: '收集秋天目的地清单', createdAt: ago(15), updatedAt: ago(6) };
    s.sidequests = [side1, side2, side3, side4, side5];

    /* 主线 */
    var main1 = { id: Core.uid('main'), name: '构建个人知识体系', goal: '把输入沉淀为可复用的知识库', stage: '搭建框架', progress: 45, deadline: Core.addDays(today, 2), paused: false, createdAt: ago(40), updatedAt: ago(0) };
    var main2 = { id: Core.uid('main'), name: '英语能力提升', goal: '听说读写均衡，为雅思做准备', stage: '词汇与听力', progress: 30, deadline: Core.addDays(today, 60), paused: false, createdAt: ago(35), updatedAt: ago(1) };
    s.mainlines = [main1, main2];

    /* 完整示例数据：两个示例项目 + 分组任务，避免首开空白页 */
    var proj1 = {
      id: Core.uid('proj'), name: '个人作品集网站', goal: '月底前上线一页作品集',
      deadline: Core.addDays(today, 21), stage: '搭建框架', progress: 0, sideId: '',
      milestones: [
        { text: '完成首页设计', done: true },
        { text: '接入内容数据', done: false },
        { text: '上线发布', done: false }
      ],
      nextAction: '完成首页初稿', createdAt: ago(9), updatedAt: ago(0)
    };
    var proj2 = {
      id: Core.uid('proj'), name: '读完《荒原狼》', goal: '本月读完黑塞《荒原狼》并写下三页笔记',
      deadline: Core.addDays(today, 14), stage: '阅读中', progress: 0, sideId: side4.id,
      milestones: [
        { text: '读完前半部', done: false },
        { text: '完成读书笔记', done: false }
      ],
      nextAction: '今晚读 30 页', createdAt: ago(6), updatedAt: ago(1)
    };
    s.projects = [proj1, proj2];

    var taskDefs = [
      { title: '搭建首页基础结构', projectId: proj1.id, group: 'today', date: today, done: true, doneAt: timeAt(0, '09:10') },
      { title: '整理作品集素材', projectId: proj1.id, group: 'today', date: today, done: false },
      { title: '完成首页初稿', projectId: proj1.id, group: 'week', date: Core.addDays(today, 1), done: false },
      { title: '接入内容数据', projectId: proj1.id, group: 'week', date: Core.addDays(today, 3), done: false },
      { title: '响应式适配与微调', projectId: proj1.id, group: 'later', date: Core.addDays(today, 6), done: false },
      { title: '读《荒原狼》30 页', projectId: proj2.id, group: 'today', date: today, done: false },
      { title: '摘录喜欢的段落', projectId: proj2.id, group: 'week', date: Core.addDays(today, 2), done: false },
      { title: '写读书笔记初稿', projectId: proj2.id, group: 'later', date: Core.addDays(today, 5), done: false }
    ];
    taskDefs.forEach(function (def) {
      s.tasks.push({
        id: Core.uid('task'), title: def.title, projectId: def.projectId, group: def.group,
        date: def.date, status: def.done ? 'done' : 'todo',
        completedAt: def.done ? def.doneAt : null,
        createdAt: ago(5), updatedAt: ago(1)
      });
      s.order.push(s.tasks[s.tasks.length - 1].id);
    });

    /* 快速记录（近一周） */
    var recDefs = [
      { type: 'sleep', days: 0, time: '07:30', value: 7, unit: '小时', note: '自然醒', sideId: '' },
      { type: 'sleep', days: 1, time: '07:10', value: 6.5, unit: '小时', note: '', sideId: '' },
      { type: 'sleep', days: 2, time: '07:45', value: 7.5, unit: '小时', note: '', sideId: '' },
      { type: 'exercise', days: 1, time: '19:20', value: 30, unit: '分钟', note: '跑步', sideId: side2.id },
      { type: 'exercise', days: 3, time: '20:00', value: 45, unit: '分钟', note: '瑜伽', sideId: side2.id },
      { type: 'study', days: 0, time: '21:00', value: 60, unit: '分钟', note: '背单词', sideId: side1.id },
      { type: 'study', days: 1, time: '21:30', value: 45, unit: '分钟', note: '听力练习', sideId: side1.id },
      { type: 'focus', days: 0, time: '09:00', value: 90, unit: '分钟', note: '搭建知识库', sideId: side1.id },
      { type: 'focus', days: 2, time: '15:00', value: 60, unit: '分钟', note: '写作', sideId: side3.id },
      { type: 'mood', days: 0, time: '22:00', value: 4, unit: '星', note: '充实', sideId: '' },
      { type: 'publish', days: 2, time: '12:00', value: 1, unit: '篇', note: '发布了读书笔记', sideId: side3.id },
      { type: 'money', days: 1, time: '18:00', value: 88, unit: '元', note: '买书', sideId: '' }
    ];
    recDefs.forEach(function (def, i) {
      s.records.push({
        id: Core.uid('rec'), type: def.type, date: dayISO(def.days), time: def.time,
        value: def.value, unit: def.unit, note: def.note, sideId: def.sideId,
        createdAt: timeAt(def.days, def.time), updatedAt: timeAt(def.days, def.time)
      });
    });

    /* XP：每日首条记录 */
    s.xpLog = [
      { id: Core.uid('xp'), date: today, amount: Core.TASK_XP, source: 'task', refId: s.tasks[0].id, label: s.tasks[0].title },
      { id: Core.uid('xp'), date: dayISO(2), amount: Core.RECORD_XP, source: 'record', refId: '', label: '每日记录' },
      { id: Core.uid('xp'), date: dayISO(1), amount: Core.RECORD_XP, source: 'record', refId: '', label: '每日记录' },
      { id: Core.uid('xp'), date: today, amount: Core.RECORD_XP, source: 'record', refId: '', label: '每日记录' }
    ];

    s.timeLog = [
      { id: Core.uid('tl'), taskId: s.tasks[0].id, date: today, minutes: 25, label: s.tasks[0].title, createdAt: ago(0) }
    ];

    s.assets = [
      { id: Core.uid('ast'), name: '活期存款', category: '现金', value: 12800, note: '应急金', createdAt: ago(20) },
      { id: Core.uid('ast'), name: '指数基金', category: '投资', value: 8600, note: '', createdAt: ago(15) }
    ];
    s.liabilities = [
      { id: Core.uid('lbt'), name: '信用卡账单', category: '消费', value: 3200, note: '本月还款', createdAt: ago(10) }
    ];
    var prevMonthEnd = Core.addDays(Core.toISO(new Date(now.getFullYear(), now.getMonth(), 1)), -1);
    s.netWorthHistory = [
      { date: Core.monthKey(prevMonthEnd), netWorth: 15600 },
      { date: Core.monthKey(today), netWorth: Core.netWorth(s.assets, s.liabilities) }
    ];

    s.notes = [
      { id: Core.uid('note'), title: '产品灵感', content: '把「回到 OS 主线」做成一个仪式按钮：每次复盘后一键回到主线任务，形成闭环。', tags: ['产品'], pinned: true, createdAt: ago(2), updatedAt: ago(2) },
      { id: Core.uid('note'), title: '读书摘抄', content: '专注力不是天赋，而是需要保护的空间。', tags: ['阅读'], pinned: false, createdAt: ago(1), updatedAt: ago(1) }
    ];
    s.settings = { name: '', avatar: '🌱', lightMode: false };
    s.energy = { date: today, level: 'normal' };
    s.lastSavedAt = nowISO();
    return s;
  }

  function createStore(storage) {
    var mem = storage || (typeof localStorage !== 'undefined' ? localStorage : null);
    var state = null;

    /* 一次性迁移：移除旧种子里的「英语四级备考」示例项目及其任务 */
    function migrate(s) {
      if (!s.settings) s.settings = {};
      if (s.settings.v21) return false;
      var projectIds = {};
      var taskIds = {};
      s.projects.forEach(function (p) {
        if (p.name === '英语四级备考') projectIds[p.id] = true;
      });
      s.tasks.forEach(function (t) {
        if (projectIds[t.projectId]) taskIds[t.id] = true;
      });
      var hasOld = Object.keys(projectIds).length > 0;
      if (hasOld) {
        s.projects = s.projects.filter(function (p) { return !projectIds[p.id]; });
        s.tasks = s.tasks.filter(function (t) { return !taskIds[t.id]; });
        s.order = s.order.filter(function (id) { return s.tasks.some(function (t) { return t.id === id; }); });
        s.xpLog = s.xpLog.filter(function (e) { return !(e.source === 'task' && taskIds[e.refId]); });
        s.timeLog = s.timeLog.filter(function (e) { return !taskIds[e.taskId]; });
        if (s.activeTimer && taskIds[s.activeTimer.taskId]) s.activeTimer = null;
      }
      s.settings.v21 = true;
      return hasOld;
    }

    function load() {
      if (state) return state;
      if (mem) {
        try {
          var raw = mem.getItem(KEY);
          if (raw) {
            var parsed = JSON.parse(raw);
            if (parsed && typeof parsed === 'object') {
              var fixed = Core.sanitizeImport(parsed);
              if (fixed.ok) {
                state = fixed.data;
                var norm = normalizeSettings(state);
                var mig = migrate(state);
                if (norm || mig) save();
                return state;
              }
            }
          }
        } catch (e) { /* fall through to seed */ }
      }
      state = seedState();
      normalizeSettings(state);
      migrate(state);
      save();
      return state;
    }

    function normalizeSettings(s) {
      if (!s.settings || typeof s.settings !== 'object') s.settings = {};
      var changed = false;
      if (s.settings.name === undefined) { s.settings.name = ''; changed = true; }
      if (s.settings.avatar === undefined) { s.settings.avatar = '🌱'; changed = true; }
      if (s.settings.lightMode === undefined) { s.settings.lightMode = false; changed = true; }
      return changed;
    }

    function save() {
      state.lastSavedAt = nowISO();
      if (mem) mem.setItem(KEY, JSON.stringify(state));
    }

    function mutate(fn) {
      var s = load();
      var r = fn(s);
      save();
      return r === undefined ? s : r;
    }

    function getState() { return load(); }

    /* ---------- 精力状态 ---------- */
    function setEnergy(level, now) {
      if (!Core.ENERGY[level]) return null;
      return mutate(function (s) {
        s.energy = { date: Core.todayISO(now || new Date()), level: level };
        return s.energy;
      });
    }

    function updateSettings(patch) {
      return mutate(function (s) {
        if (!s.settings) s.settings = {};
        if (patch.name !== undefined) s.settings.name = String(patch.name);
        if (patch.avatar !== undefined) s.settings.avatar = String(patch.avatar);
        if (patch.lightMode !== undefined) s.settings.lightMode = !!patch.lightMode;
        return s.settings;
      });
    }

    /* ---------- 主线 ---------- */
    function addMainline(data) {
      var name = String((data && data.name) || '').trim();
      if (!name) return null;
      return mutate(function (s) {
        var item = {
          id: Core.uid('main'), name: name, goal: String(data.goal || '').trim(),
          stage: String(data.stage || '规划中').trim(),
          progress: Core.clamp(Number(data.progress) || 0, 0, 100),
          deadline: data.deadline ? String(data.deadline) : '',
          paused: false, completedAt: null, createdAt: nowISO(), updatedAt: nowISO()
        };
        s.mainlines.push(item);
        return item;
      });
    }

    function syncQuestXp(s, item, amount, source) {
      if (item.progress >= 100 && !item.completedAt) {
        item.completedAt = nowISO();
        s.xpLog.push({
          id: Core.uid('xp'), date: Core.todayISO(), amount: amount,
          source: source, refId: item.id, label: item.name
        });
      } else if (item.progress < 100 && item.completedAt) {
        item.completedAt = null;
        s.xpLog = s.xpLog.filter(function (e) { return !(e.source === source && e.refId === item.id); });
      }
    }

    function updateMainline(id, patch) {
      return mutate(function (s) {
        var item = s.mainlines.find(function (x) { return x.id === id; });
        if (!item) return null;
        if (patch.name !== undefined) item.name = String(patch.name).trim() || item.name;
        if (patch.goal !== undefined) item.goal = String(patch.goal);
        if (patch.stage !== undefined) item.stage = String(patch.stage);
        if (patch.progress !== undefined) {
          item.progress = Core.clamp(Number(patch.progress) || 0, 0, 100);
          syncQuestXp(s, item, Core.MAINLINE_XP, 'mainline');
        }
        if (patch.deadline !== undefined) item.deadline = patch.deadline ? String(patch.deadline) : '';
        item.updatedAt = nowISO();
        return item;
      });
    }

    function togglePauseMainline(id) {
      return mutate(function (s) {
        var item = s.mainlines.find(function (x) { return x.id === id; });
        if (!item) return null;
        item.paused = !item.paused;
        item.updatedAt = nowISO();
        return item;
      });
    }

    function deleteMainline(id) {
      return mutate(function (s) {
        s.mainlines = s.mainlines.filter(function (x) { return x.id !== id; });
        s.xpLog = s.xpLog.filter(function (e) { return !(e.source === 'mainline' && e.refId === id); });
        return true;
      });
    }

    /* ---------- 支线 ---------- */
    function addSide(data) {
      var name = String((data && data.name) || '').trim();
      if (!name) return null;
      return mutate(function (s) {
        var item = {
          id: Core.uid('side'), name: name, goal: String(data.goal || '').trim(),
          stage: String(data.stage || '规划中').trim(),
          frequency: String(data.frequency || '').trim(),
          progress: Core.clamp(Number(data.progress) || 0, 0, 100),
          nextAction: String(data.nextAction || '').trim(),
          paused: false, completedAt: null, createdAt: nowISO(), updatedAt: nowISO()
        };
        s.sidequests.push(item);
        return item;
      });
    }

    function updateSide(id, patch) {
      return mutate(function (s) {
        var item = s.sidequests.find(function (x) { return x.id === id; });
        if (!item) return null;
        if (patch.name !== undefined) item.name = String(patch.name).trim() || item.name;
        if (patch.goal !== undefined) item.goal = String(patch.goal);
        if (patch.stage !== undefined) item.stage = String(patch.stage);
        if (patch.frequency !== undefined) item.frequency = String(patch.frequency);
        if (patch.progress !== undefined) {
          item.progress = Core.clamp(Number(patch.progress) || 0, 0, 100);
          syncQuestXp(s, item, Core.SIDE_XP, 'side');
        }
        if (patch.nextAction !== undefined) item.nextAction = String(patch.nextAction);
        item.updatedAt = nowISO();
        return item;
      });
    }

    function togglePauseSide(id) {
      return mutate(function (s) {
        var item = s.sidequests.find(function (x) { return x.id === id; });
        if (!item) return null;
        item.paused = !item.paused;
        item.updatedAt = nowISO();
        return item;
      });
    }

    function deleteSide(id) {
      return mutate(function (s) {
        s.sidequests = s.sidequests.filter(function (x) { return x.id !== id; });
        s.xpLog = s.xpLog.filter(function (e) { return !(e.source === 'side' && e.refId === id); });
        return true;
      });
    }

    function convertSideToProject(sideId) {
      return mutate(function (s) {
        var side = s.sidequests.find(function (x) { return x.id === sideId; });
        if (!side) return null;
        var proj = {
          id: Core.uid('proj'), name: side.name + ' · 项目', goal: side.goal,
          deadline: '', stage: '规划中', progress: 0, sideId: side.id,
          milestones: [], nextAction: side.nextAction,
          createdAt: nowISO(), updatedAt: nowISO()
        };
        s.projects.push(proj);
        return proj;
      });
    }

    /* ---------- 项目 ---------- */
    function addProject(data) {
      var name = String((data && data.name) || '').trim();
      if (!name) return null;
      return mutate(function (s) {
        var item = {
          id: Core.uid('proj'), name: name, goal: String(data.goal || '').trim(),
          deadline: data.deadline ? String(data.deadline) : '',
          stage: String(data.stage || '规划中').trim(),
          progress: 0, sideId: data.sideId || '',
          milestones: Array.isArray(data.milestones) ? data.milestones : [],
          nextAction: String(data.nextAction || '').trim(),
          createdAt: nowISO(), updatedAt: nowISO()
        };
        s.projects.push(item);
        return item;
      });
    }

    function updateProject(id, patch) {
      return mutate(function (s) {
        var item = s.projects.find(function (x) { return x.id === id; });
        if (!item) return null;
        if (patch.name !== undefined) item.name = String(patch.name).trim() || item.name;
        if (patch.goal !== undefined) item.goal = String(patch.goal);
        if (patch.deadline !== undefined) item.deadline = patch.deadline ? String(patch.deadline) : '';
        if (patch.stage !== undefined) item.stage = String(patch.stage);
        if (patch.nextAction !== undefined) item.nextAction = String(patch.nextAction);
        if (patch.milestones !== undefined) item.milestones = Array.isArray(patch.milestones) ? patch.milestones : item.milestones;
        item.updatedAt = nowISO();
        item.progress = Core.projectProgress(s.tasks.filter(function (t) { return t.projectId === id; }));
        return item;
      });
    }

    function toggleMilestone(projectId, index) {
      return mutate(function (s) {
        var item = s.projects.find(function (x) { return x.id === projectId; });
        if (!item || !item.milestones[index]) return null;
        item.milestones[index].done = !item.milestones[index].done;
        item.updatedAt = nowISO();
        return item;
      });
    }

    function deleteProject(id) {
      return mutate(function (s) {
        s.projects = s.projects.filter(function (x) { return x.id !== id; });
        var ids = {};
        s.tasks.forEach(function (t) { if (t.projectId === id) ids[t.id] = true; });
        s.tasks = s.tasks.filter(function (t) { return t.projectId !== id; });
        s.order = s.order.filter(function (oid) { return !ids[oid]; });
        s.xpLog = s.xpLog.filter(function (e) { return !(e.source === 'task' && ids[e.refId]); });
        s.timeLog = s.timeLog.filter(function (e) { return !ids[e.taskId]; });
        return true;
      });
    }

    /* ---------- 项目任务 ---------- */
    function addTask(data) {
      var title = String((data && data.title) || '').trim();
      if (!title || !data.projectId) return null;
      return mutate(function (s) {
        var t = {
          id: Core.uid('task'), title: title, projectId: data.projectId,
          group: Core.VALID_GROUPS.indexOf(data.group) !== -1 ? data.group : 'week',
          date: data.date ? String(data.date) : '',
          status: 'todo', completedAt: null,
          createdAt: nowISO(), updatedAt: nowISO()
        };
        s.tasks.push(t);
        s.order.push(t.id);
        var proj = s.projects.find(function (x) { return x.id === data.projectId; });
        if (proj) { proj.progress = Core.projectProgress(s.tasks.filter(function (x) { return x.projectId === proj.id; })); proj.updatedAt = nowISO(); }
        return t;
      });
    }

    function updateTask(id, patch) {
      return mutate(function (s) {
        var t = s.tasks.find(function (x) { return x.id === id; });
        if (!t) return null;
        if (patch.title !== undefined) t.title = String(patch.title).trim() || t.title;
        if (patch.group !== undefined && Core.VALID_GROUPS.indexOf(patch.group) !== -1) t.group = patch.group;
        if (patch.date !== undefined) t.date = patch.date ? String(patch.date) : '';
        t.updatedAt = nowISO();
        return t;
      });
    }

    function toggleTask(id, now) {
      return mutate(function (s) {
        var t = s.tasks.find(function (x) { return x.id === id; });
        if (!t) return null;
        var ts = now || new Date();
        if (t.status === 'done') {
          t.status = 'todo';
          t.completedAt = null;
          s.xpLog = s.xpLog.filter(function (e) { return !(e.source === 'task' && e.refId === id); });
        } else {
          t.status = 'done';
          t.completedAt = ts.toISOString();
          s.xpLog.push({ id: Core.uid('xp'), date: Core.todayISO(ts), amount: Core.TASK_XP, source: 'task', refId: id, label: t.title });
        }
        t.updatedAt = ts.toISOString();
        var proj = s.projects.find(function (x) { return x.id === t.projectId; });
        if (proj) { proj.progress = Core.projectProgress(s.tasks.filter(function (x) { return x.projectId === proj.id; })); proj.updatedAt = ts.toISOString(); }
        return t;
      });
    }

    function moveTaskGroup(id, group) {
      return mutate(function (s) {
        var t = s.tasks.find(function (x) { return x.id === id; });
        if (!t || Core.VALID_GROUPS.indexOf(group) === -1) return null;
        t.group = group;
        t.updatedAt = nowISO();
        return t;
      });
    }

    function deleteTask(id) {
      return mutate(function (s) {
        var t = s.tasks.find(function (x) { return x.id === id; });
        var projId = t ? t.projectId : null;
        s.tasks = s.tasks.filter(function (x) { return x.id !== id; });
        s.order = s.order.filter(function (oid) { return oid !== id; });
        s.xpLog = s.xpLog.filter(function (e) { return !(e.source === 'task' && e.refId === id); });
        s.timeLog = s.timeLog.filter(function (e) { return e.taskId !== id; });
        if (s.activeTimer && s.activeTimer.taskId === id) s.activeTimer = null;
        if (projId) {
          var proj = s.projects.find(function (x) { return x.id === projId; });
          if (proj) { proj.progress = Core.projectProgress(s.tasks.filter(function (x) { return x.projectId === projId; })); proj.updatedAt = nowISO(); }
        }
        return true;
      });
    }

    function reorderTask(id, targetId) {
      return mutate(function (s) {
        if (!s.tasks.some(function (t) { return t.id === id; })) return false;
        s.order = s.order.filter(function (x) { return x !== id; });
        if (!targetId || !s.tasks.some(function (t) { return t.id === targetId; })) {
          s.order.push(id);
        } else {
          var idx = s.order.indexOf(targetId);
          if (idx === -1) idx = s.order.length;
          s.order.splice(idx, 0, id);
        }
        return true;
      });
    }

    /* ---------- 时间与计时 ---------- */
    function addTimeLog(taskId, minutes, date, now) {
      var m = Math.round(Number(minutes) || 0);
      if (m <= 0) return null;
      return mutate(function (s) {
        var t = s.tasks.find(function (x) { return x.id === taskId; });
        if (!t) return null;
        var ts = now || new Date();
        var entry = {
          id: Core.uid('tl'), taskId: taskId,
          date: date || Core.todayISO(ts),
          minutes: m, label: t.title, createdAt: ts.toISOString()
        };
        s.timeLog.push(entry);
        return entry;
      });
    }

    function startTimer(taskId, now) {
      return mutate(function (s) {
        var t = s.tasks.find(function (x) { return x.id === taskId; });
        if (!t) return null;
        s.activeTimer = { taskId: taskId, startedAt: (now || new Date()).toISOString() };
        return s.activeTimer;
      });
    }

    function stopTimer(now) {
      return mutate(function (s) {
        if (!s.activeTimer) return null;
        var started = new Date(s.activeTimer.startedAt).getTime();
        var endTs = now || new Date();
        var minutes = Math.max(1, Math.round((endTs.getTime() - started) / 60000));
        var taskId = s.activeTimer.taskId;
        var t = s.tasks.find(function (x) { return x.id === taskId; });
        s.activeTimer = null;
        if (!t) return null;
        s.timeLog.push({
          id: Core.uid('tl'), taskId: taskId, date: Core.todayISO(endTs), minutes: minutes,
          label: t.title, createdAt: endTs.toISOString()
        });
        return { taskId: taskId, minutes: minutes };
      });
    }

    function activeTimerInfo() {
      var s = load();
      if (!s.activeTimer) return null;
      var t = s.tasks.find(function (x) { return x.id === s.activeTimer.taskId; });
      if (!t) { s.activeTimer = null; save(); return null; }
      return { taskId: t.id, title: t.title, startedAt: s.activeTimer.startedAt };
    }

    /* ---------- 快速记录 ---------- */
    function recordTypeMeta(type) {
      return Core.RECORD_TYPES.find(function (x) { return x.key === type; }) || Core.RECORD_TYPES[3];
    }

    function addRecord(data, now) {
      var type = Core.VALID_TYPES.indexOf(data && data.type) !== -1 ? data.type : 'focus';
      var meta = recordTypeMeta(type);
      var value = data.value === '' || data.value == null ? 0 : Number(data.value);
      if (!isFinite(value)) value = 0;
      if (type !== 'inspiration' && type !== 'mood' && !(value > 0)) return null;
      var ts = now || new Date();
      var date = data.date || Core.todayISO(ts);
      return mutate(function (s) {
        var rec = {
          id: Core.uid('rec'), type: type, date: date,
          time: data.time || ts.toTimeString().slice(0, 5),
          value: Math.round(value * 10) / 10, unit: data.unit || meta.unit,
          note: String(data.note || '').trim(),
          sideId: data.sideId || '',
          createdAt: data.createdAt || ts.toISOString(),
          updatedAt: ts.toISOString()
        };
        s.records.push(rec);
        /* 每日首条记录 +5 XP */
        var firstOfDay = !s.records.some(function (r) { return r.id !== rec.id && r.date === date; });
        if (firstOfDay) {
          s.xpLog.push({ id: Core.uid('xp'), date: date, amount: Core.RECORD_XP, source: 'record', refId: '', label: '每日记录' });
        }
        if (type === 'inspiration' && rec.note) {
          s.notes.push({
            id: Core.uid('note'), title: '', content: rec.note, tags: [],
            pinned: false, createdAt: rec.createdAt, updatedAt: rec.updatedAt
          });
        }
        return rec;
      });
    }

    function updateRecord(id, patch) {
      return mutate(function (s) {
        var rec = s.records.find(function (x) { return x.id === id; });
        if (!rec) return null;
        if (patch.type !== undefined && Core.VALID_TYPES.indexOf(patch.type) !== -1) rec.type = patch.type;
        if (patch.date !== undefined) rec.date = patch.date ? String(patch.date) : rec.date;
        if (patch.time !== undefined) rec.time = String(patch.time);
        if (patch.value !== undefined) rec.value = Math.round(Number(patch.value) * 10) / 10;
        if (patch.note !== undefined) rec.note = String(patch.note);
        if (patch.sideId !== undefined) rec.sideId = String(patch.sideId);
        rec.updatedAt = nowISO();
        return rec;
      });
    }

    function deleteRecord(id) {
      return mutate(function (s) {
        s.records = s.records.filter(function (x) { return x.id !== id; });
        return true;
      });
    }

    /* ---------- 资产负债 ---------- */
    function addMoneyRow(key, data) {
      var name = String((data && data.name) || '').trim();
      if (!name) return null;
      return mutate(function (s) {
        var row = {
          id: Core.uid(key === 'assets' ? 'ast' : 'lbt'),
          name: name, category: String(data.category || '其他'),
          value: Math.round(Number(data.value) || 0),
          note: String(data.note || ''),
          createdAt: nowISO()
        };
        s[key].push(row);
        return row;
      });
    }

    function updateMoneyRow(key, id, patch) {
      return mutate(function (s) {
        var row = s[key].find(function (x) { return x.id === id; });
        if (!row) return null;
        if (patch.name !== undefined) row.name = String(patch.name).trim() || row.name;
        if (patch.category !== undefined) row.category = String(patch.category);
        if (patch.value !== undefined) row.value = Math.round(Number(patch.value) || 0);
        if (patch.note !== undefined) row.note = String(patch.note);
        return row;
      });
    }

    function deleteMoneyRow(key, id) {
      return mutate(function (s) { s[key] = s[key].filter(function (x) { return x.id !== id; }); return true; });
    }

    function snapshotNetWorth(now) {
      return mutate(function (s) {
        var ts = now || new Date();
        s.netWorthHistory = Core.snapshotFor(s.netWorthHistory, Core.todayISO(ts), Core.netWorth(s.assets, s.liabilities));
        return s.netWorthHistory;
      });
    }

    /* ---------- 灵感 ---------- */
    function addNote(data) {
      var content = String((data && (data.title || data.content)) || '').trim();
      if (!content) return null;
      return mutate(function (s) {
        var n = {
          id: Core.uid('note'),
          title: String(data.title || '').trim(),
          content: String(data.content || '').trim(),
          tags: Array.isArray(data.tags) ? data.tags.filter(Boolean) : [],
          pinned: !!data.pinned,
          createdAt: nowISO(), updatedAt: nowISO()
        };
        s.notes.push(n);
        return n;
      });
    }

    function updateNote(id, patch) {
      return mutate(function (s) {
        var n = s.notes.find(function (x) { return x.id === id; });
        if (!n) return null;
        if (patch.title !== undefined) n.title = String(patch.title);
        if (patch.content !== undefined) n.content = String(patch.content);
        if (patch.tags !== undefined) n.tags = Array.isArray(patch.tags) ? patch.tags.filter(Boolean) : [];
        if (patch.pinned !== undefined) n.pinned = !!patch.pinned;
        n.updatedAt = nowISO();
        return n;
      });
    }

    function togglePin(id) {
      return mutate(function (s) {
        var n = s.notes.find(function (x) { return x.id === id; });
        if (!n) return null;
        n.pinned = !n.pinned;
        n.updatedAt = nowISO();
        return n;
      });
    }

    function deleteNote(id) {
      return mutate(function (s) { s.notes = s.notes.filter(function (x) { return x.id !== id; }); return true; });
    }

    /* ---------- 导入 / 导出 ---------- */
    function exportJSON() {
      return JSON.stringify({ version: 2, exportedAt: new Date().toISOString(), state: load() }, null, 2);
    }

    function importJSON(text, mode) {
      var parsed;
      try { parsed = JSON.parse(text); } catch (e) { return { ok: false, errors: ['JSON 解析失败'] }; }
      var fixed = Core.sanitizeImport(parsed);
      if (!fixed.ok) return fixed;
      var incoming = fixed.data;
      mutate(function (s) {
        if (mode === 'replace') {
          state = incoming;
          return;
        }
        mergeState(s, incoming);
      });
      return { ok: true, message: mode === 'replace' ? '已覆盖当前数据' : '已合并数据' };
    }

    function mergeState(s, incoming) {
      function byId(existing, incomingList) {
        var map = {};
        existing.forEach(function (x) { map[x.id] = x; });
        incomingList.forEach(function (x) { map[x.id] = x; });
        return Object.keys(map).map(function (k) { return map[k]; });
      }
      s.tasks = byId(s.tasks, incoming.tasks);
      s.mainlines = byId(s.mainlines, incoming.mainlines);
      s.sidequests = byId(s.sidequests, incoming.sidequests);
      s.projects = byId(s.projects, incoming.projects);
      s.assets = byId(s.assets, incoming.assets);
      s.liabilities = byId(s.liabilities, incoming.liabilities);
      s.notes = byId(s.notes, incoming.notes);
      s.xpLog = byId(s.xpLog, incoming.xpLog);
      s.timeLog = byId(s.timeLog, incoming.timeLog);
      var recMap = {};
      s.records.concat(incoming.records).forEach(function (r) { recMap[r.id] = r; });
      s.records = Object.keys(recMap).map(function (k) { return recMap[k]; });
      var hist = {};
      s.netWorthHistory.concat(incoming.netWorthHistory).forEach(function (h) { hist[h.date] = h; });
      s.netWorthHistory = Object.keys(hist).map(function (d) { return hist[d]; });
      var orderSet = new Set(s.order);
      incoming.order.forEach(function (id) { if (!orderSet.has(id)) { s.order.push(id); orderSet.add(id); } });
      if (!s.activeTimer && incoming.activeTimer) s.activeTimer = incoming.activeTimer;
      if (incoming.energy && incoming.energy.level) s.energy = incoming.energy;
    }

    function reset() {
      state = emptyState();
      save();
      return state;
    }

    return {
      KEY: KEY,
      getState: getState,
      setEnergy: setEnergy, updateSettings: updateSettings,
      addMainline: addMainline, updateMainline: updateMainline,
      togglePauseMainline: togglePauseMainline, deleteMainline: deleteMainline,
      addSide: addSide, updateSide: updateSide,
      togglePauseSide: togglePauseSide, deleteSide: deleteSide,
      convertSideToProject: convertSideToProject,
      addProject: addProject, updateProject: updateProject,
      toggleMilestone: toggleMilestone, deleteProject: deleteProject,
      addTask: addTask, updateTask: updateTask, toggleTask: toggleTask,
      moveTaskGroup: moveTaskGroup, deleteTask: deleteTask, reorderTask: reorderTask,
      addTimeLog: addTimeLog, startTimer: startTimer, stopTimer: stopTimer, activeTimerInfo: activeTimerInfo,
      addRecord: addRecord, updateRecord: updateRecord, deleteRecord: deleteRecord,
      addAsset: function (d) { return addMoneyRow('assets', d); },
      addLiability: function (d) { return addMoneyRow('liabilities', d); },
      updateMoneyRow: updateMoneyRow, deleteMoneyRow: deleteMoneyRow,
      snapshotNetWorth: snapshotNetWorth,
      addNote: addNote, updateNote: updateNote, togglePin: togglePin, deleteNote: deleteNote,
      exportJSON: exportJSON, importJSON: importJSON, reset: reset
    };
  }

  var defaultStorage = typeof localStorage !== 'undefined' ? localStorage : null;
  var singleton = createStore(defaultStorage);
  singleton.create = createStore;
  singleton.KEY = KEY;
  global.Store = singleton;
  if (typeof module !== 'undefined' && module.exports) { module.exports = { Store: singleton }; }
})(typeof window !== 'undefined' ? window : globalThis);
