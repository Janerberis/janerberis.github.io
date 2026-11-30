/* iRi_DAY Workspace v2 — 首页：日期/天气/问候/精力/本周重点/连续记录/最后保存/金句 */
(function (global) {
  'use strict';

  var Core = global.Core;
  var Store = global.Store;
  var UI = global.UI;

  function fmtLastSaved(iso) {
    if (!iso) return '尚未保存';
    var d = new Date(iso);
    return (d.getMonth() + 1) + '月' + d.getDate() + '日 ' +
      (d.getHours() < 10 ? '0' : '') + d.getHours() + ':' +
      (d.getMinutes() < 10 ? '0' : '') + d.getMinutes();
  }

  function renderHero() {
    var s = Store.getState();
    var now = new Date();
    var today = Core.todayISO(now);
    var dates = Core.recordDates(s.records);
    var streak = Core.calcStreak(dates, today);
    var week = Core.weekRange(today);
    var doneWeek = s.tasks.filter(function (t) { return t.status === 'done' && t.completedAt && Core.dateOf(t.completedAt) >= week[0] && Core.dateOf(t.completedAt) <= week[1]; }).length;
    var xp = Core.sumXp(s.xpLog);
    var lv = Core.levelInfo(xp);

    var dateStr = (now.getMonth() + 1) + '月' + now.getDate() + '日 · ' + ['周日', '周一', '周二', '周三', '周四', '周五', '周六'][now.getDay()];
    var weather = global.__weatherText || '天气暂不可用';
    var quote = Core.dailyQuote(now);
    var quoteLine = document.getElementById('heroQuoteLine');
    quoteLine.textContent = quote.text;
    quoteLine.className = 'quote-' + Core.quoteSizeFor(quote.text);
    document.getElementById('heroQuoteSource').textContent = '—— ' + quote.source;
    var greetName = (s.settings && s.settings.name) ? s.settings.name : '今天也从容开始';
    document.getElementById('heroMeta').innerHTML =
      '<span>' + UI.esc(Core.greeting(now) + '，' + greetName) + '</span><span class="sep">·</span>' +
      '<span>' + UI.esc(dateStr) + '</span><span class="sep">·</span>' +
      '<span>' + UI.icon('cloud', 14) + ' ' + UI.esc(weather) + '</span>';

    var energyBox = document.getElementById('heroEnergy');
    energyBox.innerHTML = '';
    energyBox.appendChild(UI.energyPicker(s.energy.level, function (level) {
      Store.setEnergy(level);
      global.__iRi_DAY.applyEnergy();
      UI.toast('今日精力状态：' + Core.ENERGY[level].label, 'gold');
      renderHero();
      renderHome(document.getElementById('view'));
    }));

    document.getElementById('heroStats').innerHTML =
      '<span>连续记录 ' + streak + ' 天</span><span class="pipe">|</span>' +
      '<span>本周完成 ' + doneWeek + ' 个任务</span><span class="pipe">|</span>' +
      '<span>Lv.' + lv.level + ' · ' + lv.title + '</span>';
  }

  function renderHome(container) {
    renderHero();
    var s = Store.getState();
    var today = Core.todayISO();
    var dates = Core.recordDates(s.records);
    var streak = Core.calcStreak(dates, today);
    var week = Core.weekRange(today);
    var doneWeek = s.tasks.filter(function (t) { return t.status === 'done' && t.completedAt && Core.dateOf(t.completedAt) >= week[0] && Core.dateOf(t.completedAt) <= week[1]; }).length;
    var xp = Core.sumXp(s.xpLog);
    var lv = Core.levelInfo(xp);

    /* 本周重点：分组为 today/week 且本周内（或本周必须） */
    var projectNames = {};
    s.projects.forEach(function (p) { projectNames[p.id] = p.name; });
    var focusTasks = Core.orderTasks(
      s.tasks.filter(function (t) {
        if (t.status === 'done') return false;
        return t.group === 'today' || (t.group === 'week' && t.date && t.date <= week[1]);
      }),
      s.order
    ).slice(0, 6);

    var recentRecords = s.records.slice().sort(function (a, b) { return (b.createdAt || '').localeCompare(a.createdAt || ''); }).slice(0, 5);

    var root = UI.el('div', { class: 'home-dash' });
    var page = UI.el('div', { class: 'page', id: 'workspace' });

    /* 个人资料 */
    var profileCard = UI.el('div', { class: 'glass-card' });
    var pRow = UI.el('div', { class: 'profile-card' });
    pRow.appendChild(UI.el('div', { class: 'profile-avatar', text: (s.settings && s.settings.avatar) || '🌱' }));
    var pInfo = UI.el('div', { class: 'profile-info' });
    pInfo.appendChild(UI.el('div', { class: 'profile-name', text: (s.settings && s.settings.name) || '未命名的旅人' }));
    pInfo.appendChild(UI.el('div', { class: 'profile-sub ui', text: 'Lv.' + lv.level + ' · ' + lv.title + ' · 总经验 ' + xp + ' XP' }));
    pRow.appendChild(pInfo);
    pRow.appendChild(UI.el('button', { class: 'btn small', type: 'button', html: UI.icon('pencil', 14) + ' 编辑资料', onclick: function () { openProfileModal(function () { renderHome(container); }); } }));
    profileCard.appendChild(pRow);
    page.appendChild(profileCard);

    /* 顶行 */
    var top = UI.el('div', { class: 'grid cols-2' });
    var leftCard = UI.el('div', { class: 'glass-card' });
    leftCard.appendChild(UI.el('div', { class: 'card-title ui', html: UI.icon('target', 15) + ' 本周重点任务' }));
    if (focusTasks.length === 0) {
      leftCard.appendChild(UI.el('div', { class: 'empty ui', text: '本周还没有排上重点，去支线项目里放几个吧。' }));
    } else {
      var list = UI.el('div', { class: 'task-list' });
      focusTasks.forEach(function (t) {
        list.appendChild(UI.taskRow(t, {
          draggable: false,
          projectName: projectNames[t.projectId] || '',
          groupLabel: Core.groupLabel(t.group),
          onToggleTimer: false,
          onToggle: function () { Store.toggleTask(t.id); renderHome(container); }
        }));
      });
      leftCard.appendChild(list);
    }
    leftCard.appendChild(UI.el('div', { style: 'margin-top:0.8rem;text-align:right' }, [UI.el('a', { class: 'btn small', href: '#/today', text: '去今日安排 →' })]));
    top.appendChild(leftCard);

    var rightCard = UI.el('div', { class: 'glass-card' });
    rightCard.appendChild(UI.el('div', { class: 'card-title ui', html: UI.icon('flame', 15) + ' 我的连续记录' }));
    var row1 = UI.el('div', { class: 'grid cols-2', style: 'margin-bottom:0.6rem' });
    row1.appendChild(statBox(String(streak) + ' 天', '连续记录天数'));
    row1.appendChild(statBox(fmtLastSaved(s.lastSavedAt), '最后保存时间'));
    rightCard.appendChild(row1);
    var row2 = UI.el('div', { class: 'grid cols-2', style: 'margin-top:0.7rem' });
    row2.appendChild(statBox(String(doneWeek), '本周完成任务'));
    row2.appendChild(statBox(xp + ' XP', '累计经验值'));
    rightCard.appendChild(row2);
    rightCard.appendChild(levelBox(xp, lv));
    top.appendChild(rightCard);
    page.appendChild(top);

    /* 快捷行动 */
    var quick = UI.el('div', { class: 'glass-card' });
    quick.appendChild(UI.el('div', { class: 'card-title ui', html: UI.icon('spark', 15) + ' 快捷行动' }));
    var qa = UI.el('div', { class: 'quick-actions ui' });
    qa.appendChild(UI.el('button', { class: 'btn primary', type: 'button', html: UI.icon('plus', 15) + ' 快速记录', onclick: function () { QuickRecord.open(null, function () { renderHome(container); }); } }));
    qa.appendChild(UI.el('button', { class: 'btn', type: 'button', text: '今日安排', onclick: function () { location.hash = '#/today'; } }));
    qa.appendChild(UI.el('button', { class: 'btn', type: 'button', text: '支线探索', onclick: function () { location.hash = '#/side'; } }));
    qa.appendChild(UI.el('button', { class: 'btn', type: 'button', text: '周月复盘', onclick: function () { location.hash = '#/review'; } }));
    qa.appendChild(UI.el('button', { class: 'btn', type: 'button', html: UI.icon('target', 15) + ' 回到 OS 主线', onclick: function () { location.hash = '#/mainline'; } }));
    quick.appendChild(qa);
    page.appendChild(quick);

    /* 最近记录 + 项目概览 */
    var lower = UI.el('div', { class: 'grid cols-2' });
    var recCard = UI.el('div', { class: 'glass-card' });
    recCard.appendChild(UI.el('div', { class: 'card-title ui', html: UI.icon('book', 15) + ' 最近记录' }));
    if (recentRecords.length === 0) {
      recCard.appendChild(UI.el('div', { class: 'empty ui', text: '还没有记录，点右下角「快速记录」记下第一笔。' }));
    } else {
      var rl = UI.el('div', { class: 'record-list' });
      recentRecords.forEach(function (rec) {
        rl.appendChild(QuickRecord.row(rec, function () { renderHome(container); }));
      });
      recCard.appendChild(rl);
    }
    lower.appendChild(recCard);

    var projCard = UI.el('div', { class: 'glass-card' });
    projCard.appendChild(UI.el('div', { class: 'card-title ui', html: UI.icon('layers', 15) + ' 进行中的项目' }));
    if (s.projects.length === 0) {
      projCard.appendChild(UI.el('div', { class: 'empty ui', text: '暂无项目，去支线页把一条支线转化为项目吧。' }));
    } else {
      var pl = UI.el('div', { class: 'task-list' });
      s.projects.forEach(function (p) {
        var row = UI.el('div', { class: 'task-row', style: 'cursor:pointer' });
        var main = UI.el('div', { class: 'task-main' });
        main.appendChild(UI.el('div', { class: 'task-title', text: p.name }));
        var meta = UI.el('div', { class: 'task-meta ui' });
        meta.appendChild(UI.el('span', { class: 'chip', text: p.stage || '规划中' }));
        if (p.deadline) meta.appendChild(UI.el('span', { class: 'chip', text: '截止 ' + p.deadline }));
        main.appendChild(meta);
        row.appendChild(main);
        var pct = UI.el('div', { class: 'quest-progress-row', style: 'width:6rem' });
        pct.appendChild(UI.el('span', { class: 'pct ui', text: p.progress + '%' }));
        row.appendChild(pct);
        row.addEventListener('click', function () { location.hash = '#/project/' + p.id; });
        pl.appendChild(row);
      });
      projCard.appendChild(pl);
    }
    lower.appendChild(projCard);
    page.appendChild(lower);

    root.appendChild(page);
    container.innerHTML = '';
    container.appendChild(root);
  }

  function statBox(num, label) {
    var box = UI.el('div', {});
    box.appendChild(UI.el('div', { class: 'stat-num', text: num }));
    box.appendChild(UI.el('div', { class: 'stat-label ui', text: label }));
    return box;
  }

  function openProfileModal(afterSave) {
    var s = Store.getState();
    var avatars = ['🌱', '🌿', '🌞', '🌙', '✨', '🎵', '📚', '🧭', '🕊️', '🏔️'];
    var avatar = (s.settings && s.settings.avatar) || '🌱';
    var body = '<div class="field"><label for="pf_name">昵称</label><input id="pf_name" type="text" placeholder="你的昵称" value="' +
      UI.esc((s.settings && s.settings.name) || '') + '" /></div>' +
      '<div class="field"><label>头像</label><div class="avatar-options" id="pf_avatars">' +
      avatars.map(function (a) {
        return '<button type="button" class="avatar-option' + (a === avatar ? ' selected' : '') + '" data-avatar="' + a + '">' + a + '</button>';
      }).join('') +
      '</div></div>';
    var modal = UI.openModal({
      title: '个人资料',
      body: body,
      okText: '保存',
      onOk: function () {
        var nameInput = document.getElementById('pf_name');
        var selected = modal.overlay.querySelector('#pf_avatars .selected');
        Store.updateSettings({
          name: nameInput ? nameInput.value.trim() : '',
          avatar: selected ? selected.getAttribute('data-avatar') : avatar
        });
        modal.close();
        UI.toast('个人资料已更新', 'success');
        afterSave && afterSave();
      }
    });
    modal.overlay.addEventListener('click', function (e) {
      var btn = e.target.closest('.avatar-option');
      if (!btn) return;
      modal.overlay.querySelectorAll('.avatar-option').forEach(function (x) { x.classList.remove('selected'); });
      btn.classList.add('selected');
    });
  }

  function levelBox(xp, lv) {
    var box = UI.el('div', { class: 'level-box' });
    var head = UI.el('div', { class: 'level-head ui' });
    head.appendChild(UI.el('div', { class: 'lv', html: 'Lv.' + lv.level + ' <span class="accent">' + UI.esc(lv.title) + '</span>' }));
    head.appendChild(UI.el('div', { class: 'to-next', text: '距离 Lv.' + (lv.level + 1) + ' 还需 ' + (lv.next - xp) + ' XP' }));
    box.appendChild(head);
    var bar = UI.el('div', { class: 'level-bar' });
    var track = UI.el('div', { class: 'progress-track' });
    track.appendChild(UI.el('div', { class: 'progress-fill', style: 'width:' + lv.pct + '%' }));
    bar.appendChild(track);
    box.appendChild(bar);
    var xpRow = UI.el('div', { class: 'level-xp-row ui' });
    xpRow.appendChild(UI.el('span', { text: '经验值 ' + xp + ' / ' + lv.next }));
    xpRow.appendChild(UI.el('span', { text: lv.pct + '%' }));
    box.appendChild(xpRow);
    return box;
  }

  global.PagesHome = { render: renderHome, renderHero: renderHero };
  if (typeof module !== 'undefined' && module.exports) { module.exports = { PagesHome: renderHome }; }
})(typeof window !== 'undefined' ? window : globalThis);
