/* iRi_DAY Workspace v2 — 主线任务（OS 主线） */
(function (global) {
  'use strict';

  var Core = global.Core;
  var Store = global.Store;
  var UI = global.UI;

  function renderMainline(container) {
    var s = Store.getState();
    var today = Core.todayISO();
    var page = UI.el('div', { class: 'page' });

    var header = UI.el('div', { class: 'page-header' });
    var hText = UI.el('div', {});
    hText.appendChild(UI.el('h2', { text: '主线任务 · OS' }));
    hText.appendChild(UI.el('div', { class: 'sub ui', text: '主线上是长期想要到达的地方，把它拆成阶段和截止时间。' }));
    header.appendChild(hText);
    var acts = UI.el('div', { class: 'page-actions ui' });
    acts.appendChild(UI.el('button', { class: 'btn primary', type: 'button', html: UI.icon('plus', 15) + ' 新增主线', onclick: function () { openMainlineModal(null, function () { renderMainline(container); }); } }));
    header.appendChild(acts);
    page.appendChild(header);

    if (s.mainlines.length === 0) {
      page.appendChild(UI.el('div', { class: 'glass-card empty ui', text: '还没有主线，写下你最想抵达的那个目标吧。' }));
    } else {
      var grid = UI.el('div', { class: 'quest-grid' });
      s.mainlines.forEach(function (m) {
        grid.appendChild(buildCard(m, function () { renderMainline(container); }));
      });
      page.appendChild(grid);
    }

    container.innerHTML = '';
    container.appendChild(page);
  }

  function buildCard(m, onChange) {
    var card = UI.el('div', { class: 'quest-card' + (m.paused ? ' paused' : '') });
    var head = UI.el('div', { class: 'quest-head' });
    head.appendChild(UI.el('div', { class: 'quest-name', text: m.name }));
    head.appendChild(UI.el('span', {
      class: 'quest-status' + (m.paused ? ' paused-chip' : ''),
      text: m.paused ? '已暂停' : (m.progress >= 100 ? '已达成' : (m.stage || '进行中'))
    }));
    card.appendChild(head);
    if (m.goal) card.appendChild(UI.el('div', { class: 'quest-goal ui', text: m.goal }));

    var meta = UI.el('div', { class: 'quest-meta ui' });
    if (m.deadline) {
      var info = Core.deadlineInfo(m.deadline, Core.todayISO());
      meta.appendChild(UI.el('span', { class: 'chip' + (info.urgent ? ' deadline-urgent' : ''), text: '截止：' + m.deadline + ' · ' + info.label }));
    }
    meta.appendChild(UI.el('span', { class: 'chip', text: '进度 ' + m.progress + '%' }));
    meta.appendChild(UI.el('span', { class: 'chip', text: '完成奖励 +' + Core.MAINLINE_XP + ' XP' }));
    card.appendChild(meta);

    var prog = UI.el('div', { class: 'quest-progress-row' });
    var track = UI.el('div', { class: 'progress-track' });
    track.appendChild(UI.el('div', { class: 'progress-fill', style: 'width:' + m.progress + '%' }));
    prog.appendChild(track);
    prog.appendChild(UI.el('span', { class: 'pct ui', text: m.progress + '%' }));
    card.appendChild(prog);

    var actions = UI.el('div', { class: 'quest-actions ui' });
    if (m.progress < 100) {
      actions.appendChild(UI.el('button', { class: 'btn small', type: 'button', html: UI.icon('check', 14) + ' 标记完成', onclick: function () {
        Store.updateMainline(m.id, { progress: 100 });
        UI.toast('主线已达成，+' + Core.MAINLINE_XP + ' XP', 'gold');
        onChange();
      } }));
    }
    actions.appendChild(UI.el('button', { class: 'btn small', type: 'button', html: UI.icon(m.paused ? 'playCircle' : 'pause', 14) + (m.paused ? ' 恢复' : ' 暂停'), onclick: function () {
      Store.togglePauseMainline(m.id);
      UI.toast(m.paused ? '已恢复主线' : '主线已暂停');
      onChange();
    } }));
    actions.appendChild(UI.el('button', { class: 'btn small', type: 'button', html: UI.icon('pencil', 14) + ' 编辑', onclick: function () { openMainlineModal(m, onChange); } }));
    actions.appendChild(UI.el('button', { class: 'btn small danger', type: 'button', html: UI.icon('trash', 14) + ' 删除', onclick: function () {
      UI.confirmModal('删除主线「' + m.name + '」？', { title: '删除主线', okText: '删除', danger: true }).then(function (yes) {
        if (!yes) return;
        Store.deleteMainline(m.id);
        UI.toast('主线已删除');
        onChange();
      });
    } }));
    card.appendChild(actions);
    return card;
  }

  function openMainlineModal(existing, onChange) {
    UI.formModal({
      title: existing ? '编辑主线' : '新增主线',
      fields: [
        { name: 'name', label: '名称', type: 'text', required: true, value: existing ? existing.name : '' },
        { name: 'goal', label: '目标', type: 'textarea', rows: 2, value: existing ? existing.goal : '' },
        { name: 'stage', label: '当前阶段', type: 'text', value: existing ? existing.stage : '规划中' },
        { name: 'progress', label: '完成进度（0–100）', type: 'number', min: 0, max: 100, step: 1, value: existing ? existing.progress : 0 },
        { name: 'deadline', label: '截止日期', type: 'date', value: existing ? (existing.deadline || '') : '' }
      ],
      submitText: '保存'
    }).then(function (values) {
      if (!values) return;
      if (existing) Store.updateMainline(existing.id, values);
      else Store.addMainline(values);
      UI.toast('已保存');
      onChange();
    });
  }

  global.PagesMainline = { render: renderMainline };
  if (typeof module !== 'undefined' && module.exports) { module.exports = { PagesMainline: renderMainline }; }
})(typeof window !== 'undefined' ? window : globalThis);
