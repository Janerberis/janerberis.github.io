/* iRi_DAY Workspace v2 — 支线任务 + 项目入口 */
(function (global) {
  'use strict';

  var Core = global.Core;
  var Store = global.Store;
  var UI = global.UI;

  function renderSide(container) {
    var s = Store.getState();
    var today = Core.todayISO();
    var page = UI.el('div', { class: 'page' });

    var header = UI.el('div', { class: 'page-header' });
    var hText = UI.el('div', {});
    hText.appendChild(UI.el('h2', { text: '支线任务' }));
    hText.appendChild(UI.el('div', { class: 'sub ui', text: '支线让生活更丰富：学习、健康、创作、阅读、旅行。可暂停，也可转化为具体项目。' }));
    header.appendChild(hText);
    var acts = UI.el('div', { class: 'page-actions ui' });
    acts.appendChild(UI.el('button', { class: 'btn primary', type: 'button', html: UI.icon('plus', 15) + ' 新增支线', onclick: function () { openSideModal(null, function () { renderSide(container); }); } }));
    header.appendChild(acts);
    page.appendChild(header);

    var grid = UI.el('div', { class: 'quest-grid' });
    if (s.sidequests.length === 0) {
      page.appendChild(UI.el('div', { class: 'glass-card empty ui', text: '还没有支线，给自己加一条喜欢的支线吧。' }));
    } else {
      s.sidequests.forEach(function (q) {
        grid.appendChild(buildCard(q, function () { renderSide(container); }));
      });
      page.appendChild(grid);
    }

    /* 项目区 */
    var projCard = UI.el('div', { class: 'glass-card' });
    var projHead = UI.el('div', { class: 'page-header', style: 'margin-bottom:0.8rem' });
    projHead.appendChild(UI.el('h3', { class: 'ui', style: 'font-size:1.1rem', text: '具体项目（' + s.projects.length + '）' }));
    var projActs = UI.el('div', { class: 'page-actions ui' });
    projActs.appendChild(UI.el('button', { class: 'btn', type: 'button', html: UI.icon('plus', 14) + ' 新建项目', onclick: function () { openProjectModal(null, function () { renderSide(container); }); } }));
    projHead.appendChild(projActs);
    projCard.appendChild(projHead);
    if (s.projects.length === 0) {
      projCard.appendChild(UI.el('div', { class: 'empty ui', text: '暂无项目。可以新建，或把一条支线转化为项目。' }));
    } else {
      var pl = UI.el('div', { class: 'task-list' });
      s.projects.forEach(function (p) {
        var side = s.sidequests.find(function (x) { return x.id === p.sideId; });
        var row = UI.el('div', { class: 'project-row', style: 'cursor:pointer' });
        var main = UI.el('div', { class: 'task-main' });
        main.appendChild(UI.el('div', { class: 'task-title', text: p.name }));
        var meta = UI.el('div', { class: 'task-meta ui' });
        meta.appendChild(UI.el('span', { class: 'chip', text: p.stage || '规划中' }));
        if (side) meta.appendChild(UI.el('span', { class: 'chip', text: '来自支线 · ' + side.name }));
        if (p.deadline) {
          var info = Core.deadlineInfo(p.deadline, today);
          meta.appendChild(UI.el('span', { class: 'chip' + (info.urgent ? ' deadline-urgent' : ''), text: '截止 ' + p.deadline }));
        }
        main.appendChild(meta);
        row.appendChild(main);
        var pct = UI.el('div', { class: 'quest-progress-row', style: 'width:7rem' });
        var track = UI.el('div', { class: 'progress-track' });
        track.appendChild(UI.el('div', { class: 'progress-fill', style: 'width:' + p.progress + '%' }));
        pct.appendChild(track);
        pct.appendChild(UI.el('span', { class: 'pct ui', text: p.progress + '%' }));
        row.appendChild(pct);
        row.addEventListener('click', function () { location.hash = '#/project/' + p.id; });
        pl.appendChild(row);
      });
      projCard.appendChild(pl);
    }
    page.appendChild(projCard);

    container.innerHTML = '';
    container.appendChild(page);
  }

  function buildCard(q, onChange) {
    var s = Store.getState();
    var today = Core.todayISO();
    var consecutive = Core.sideConsecutiveDays(s.records, q.id, today);
    var last = Core.sideLastRecord(s.records, q.id);

    var card = UI.el('div', { class: 'quest-card' + (q.paused ? ' paused' : '') });
    var head = UI.el('div', { class: 'quest-head' });
    head.appendChild(UI.el('div', { class: 'quest-name', text: q.name }));
    head.appendChild(UI.el('span', {
      class: 'quest-status' + (q.paused ? ' paused-chip' : ''),
      text: q.paused ? '已暂停 · ' + (q.stage || '') : (q.progress >= 100 ? '已达成' : (q.stage || '进行中'))
    }));
    card.appendChild(head);
    if (q.goal) card.appendChild(UI.el('div', { class: 'quest-goal ui', text: q.goal }));

    var meta = UI.el('div', { class: 'quest-meta ui' });
    if (q.frequency) meta.appendChild(UI.el('span', { class: 'chip', text: '每周 ' + q.frequency }));
    meta.appendChild(UI.el('span', { class: 'chip', text: '连续推进 ' + consecutive + ' 天' }));
    meta.appendChild(UI.el('span', { class: 'chip', text: '完成奖励 +' + Core.SIDE_XP + ' XP' }));
    if (last) {
      var metaType = Core.RECORD_TYPES.find(function (t) { return t.key === last.type; });
      meta.appendChild(UI.el('span', { class: 'chip', text: '最近记录 · ' + (metaType ? metaType.label : last.type) + ' ' + (last.value || '') }));
    }
    card.appendChild(meta);

    var prog = UI.el('div', { class: 'quest-progress-row' });
    var track = UI.el('div', { class: 'progress-track' });
    track.appendChild(UI.el('div', { class: 'progress-fill', style: 'width:' + q.progress + '%' }));
    prog.appendChild(track);
    prog.appendChild(UI.el('span', { class: 'pct ui', text: q.progress + '%' }));
    card.appendChild(prog);

    if (q.nextAction) card.appendChild(UI.el('div', { class: 'quest-goal ui', html: UI.esc('下一步：' + q.nextAction) }));

    var actions = UI.el('div', { class: 'quest-actions ui' });
    if (q.progress < 100) {
      actions.appendChild(UI.el('button', { class: 'btn small', type: 'button', html: UI.icon('check', 14) + ' 标记完成', onclick: function () {
        Store.updateSide(q.id, { progress: 100 });
        UI.toast('支线已达成，+' + Core.SIDE_XP + ' XP', 'gold');
        onChange();
      } }));
    }
    actions.appendChild(UI.el('button', { class: 'btn small', type: 'button', html: UI.icon('layers', 14) + ' 转化为项目', onclick: function () {
      var proj = Store.convertSideToProject(q.id);
      if (proj) {
        UI.toast('已创建项目：' + proj.name, 'gold');
        location.hash = '#/project/' + proj.id;
      }
    } }));
    actions.appendChild(UI.el('button', { class: 'btn small', type: 'button', html: UI.icon(q.paused ? 'playCircle' : 'pause', 14) + (q.paused ? ' 恢复' : ' 暂停'), onclick: function () {
      Store.togglePauseSide(q.id);
      UI.toast(q.paused ? '已恢复支线' : '支线已暂停');
      onChange();
    } }));
    actions.appendChild(UI.el('button', { class: 'btn small', type: 'button', html: UI.icon('pencil', 14) + ' 编辑', onclick: function () { openSideModal(q, onChange); } }));
    actions.appendChild(UI.el('button', { class: 'btn small danger', type: 'button', html: UI.icon('trash', 14) + ' 删除', onclick: function () {
      UI.confirmModal('删除支线「' + q.name + '」？相关记录仍会保留。', { title: '删除支线', okText: '删除', danger: true }).then(function (yes) {
        if (!yes) return;
        Store.deleteSide(q.id);
        UI.toast('支线已删除');
        onChange();
      });
    } }));
    card.appendChild(actions);
    return card;
  }

  function openSideModal(existing, onChange) {
    UI.formModal({
      title: existing ? '编辑支线' : '新增支线',
      fields: [
        { name: 'name', label: '名称', type: 'text', required: true, value: existing ? existing.name : '' },
        { name: 'goal', label: '目标', type: 'textarea', rows: 2, value: existing ? existing.goal : '' },
        { name: 'stage', label: '当前阶段', type: 'text', value: existing ? existing.stage : '规划中' },
        { name: 'frequency', label: '每周投入频率', type: 'text', value: existing ? existing.frequency : '', placeholder: '例如：每周 3 次 / 每天 1 小时' },
        { name: 'progress', label: '完成进度（0–100）', type: 'number', min: 0, max: 100, step: 1, value: existing ? existing.progress : 0 },
        { name: 'nextAction', label: '下一步行动', type: 'text', value: existing ? existing.nextAction : '' }
      ],
      submitText: '保存'
    }).then(function (values) {
      if (!values) return;
      if (existing) Store.updateSide(existing.id, values);
      else Store.addSide(values);
      UI.toast('已保存');
      onChange();
    });
  }

  function openProjectModal(existing, onChange) {
    var sides = Store.getState().sidequests;
    UI.formModal({
      title: existing ? '编辑项目' : '新建项目',
      fields: [
        { name: 'name', label: '项目名称', type: 'text', required: true, value: existing ? existing.name : '' },
        { name: 'goal', label: '项目目标', type: 'textarea', rows: 2, value: existing ? existing.goal : '' },
        { name: 'deadline', label: '截止日期', type: 'date', value: existing ? (existing.deadline || '') : '' },
        { name: 'stage', label: '当前阶段', type: 'text', value: existing ? existing.stage : '规划中' },
        { name: 'sideId', label: '关联支线', type: 'select', options: [{ value: '', label: '（不关联）' }].concat(sides.map(function (x) { return { value: x.id, label: x.name }; })), value: existing ? (existing.sideId || '') : '' },
        { name: 'nextAction', label: '下一步行动', type: 'text', value: existing ? existing.nextAction : '' }
      ],
      submitText: '保存'
    }).then(function (values) {
      if (!values) return;
      if (existing) Store.updateProject(existing.id, values);
      else {
        var p = Store.addProject(values);
        if (p) location.hash = '#/project/' + p.id;
      }
      UI.toast('已保存');
      onChange();
    });
  }

  global.PagesSide = { render: renderSide, openProjectModal: openProjectModal };
  if (typeof module !== 'undefined' && module.exports) { module.exports = { PagesSide: renderSide }; }
})(typeof window !== 'undefined' ? window : globalThis);
