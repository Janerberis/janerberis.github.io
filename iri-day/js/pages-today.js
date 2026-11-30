/* iRi_DAY Workspace v2 — 今日：精力状态 + 今日必须任务 + 今日记录 */
(function (global) {
  'use strict';

  var Core = global.Core;
  var Store = global.Store;
  var UI = global.UI;

  function renderToday(container) {
    var s = Store.getState();
    var today = Core.todayISO();
    var projectNames = {};
    s.projects.forEach(function (p) { projectNames[p.id] = p.name; });

    var mustTasks = Core.orderTasks(
      s.tasks.filter(function (t) { return t.group === 'today' && t.status !== 'done'; }),
      s.order
    );
    var doneToday = s.tasks.filter(function (t) {
      return t.status === 'done' && t.completedAt && Core.dateOf(t.completedAt) === today;
    });
    var recordsToday = s.records.filter(function (r) { return r.date === today; })
      .sort(function (a, b) { return (b.time || '').localeCompare(a.time || ''); });

    var page = UI.el('div', { class: 'page' });

    var header = UI.el('div', { class: 'page-header' });
    var hText = UI.el('div', {});
    hText.appendChild(UI.el('h2', { text: Core.greeting() + ' · 今日' }));
    hText.appendChild(UI.el('div', { class: 'sub ui', text: UI.fmtDateLabel(today) + ' · 今日必须完成 ' + mustTasks.length + ' 项 · 已完成 ' + doneToday.length + ' 项' }));
    header.appendChild(hText);
    page.appendChild(header);

    /* 精力状态卡 */
    var energyCard = UI.el('div', { class: 'glass-card' });
    energyCard.appendChild(UI.el('div', { class: 'card-title ui', html: UI.icon('sun', 15) + ' 今日精力状态（决定首页背景）' }));
    var picker = UI.el('div', {});
    picker.appendChild(UI.energyPicker(s.energy.level, function (level) {
      Store.setEnergy(level);
      global.__iRi_DAY.applyEnergy();
      UI.toast('今日精力状态：' + Core.ENERGY[level].label, 'gold');
      renderToday(container);
    }));
    energyCard.appendChild(picker);
    page.appendChild(energyCard);

    /* 快速添加今日任务 */
    var quickCard = UI.el('div', { class: 'glass-card' });
    var qForm = UI.el('form', { class: 'quick-add ui' });
    var qProject = UI.el('select', { name: 'qproject', 'aria-label': '所属项目' });
    s.projects.forEach(function (p) { qProject.appendChild(UI.el('option', { value: p.id, text: p.name })); });
    if (s.projects.length > 0) qProject.value = s.projects[0].id;
    var qTitle = UI.el('input', { type: 'text', name: 'qtitle', placeholder: '添加今日必须任务，回车保存…', 'aria-label': '添加今日任务' });
    qTitle.className = 'inline-input';
    var qBtn = UI.el('button', { class: 'btn primary', type: 'submit', html: UI.icon('plus', 14) + ' 添加' });
    var newBtn = UI.el('button', { class: 'btn', type: 'button', html: UI.icon('plus', 14) + ' 新建项目', onclick: function () { openNewProjectModal(); } });
    qForm.appendChild(qProject); qForm.appendChild(qTitle); qForm.appendChild(qBtn); qForm.appendChild(newBtn);
    qForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var title = qTitle.value.trim();
      var projectId = qProject.value;
      if (!title) { qTitle.focus(); return; }
      if (!projectId) { UI.toast('请先新建或选择一个项目', 'error'); return; }
      Store.addTask({ projectId: projectId, title: title, group: 'today', date: today });
      qTitle.value = '';
      UI.toast('已加入今日必须');
      renderToday(container);
    });
    quickCard.appendChild(qForm);
    page.appendChild(quickCard);

    function openNewProjectModal() {
      UI.formModal({
        title: '新建自定义项目',
        fields: [
          { name: 'name', label: '项目名称', type: 'text', required: true, placeholder: '例如：考研英语二' },
          { name: 'goal', label: '项目目标', type: 'textarea', rows: 2 },
          { name: 'deadline', label: '截止日期', type: 'date' }
        ],
        submitText: '创建并进入项目'
      }).then(function (values) {
        if (!values) return;
        var proj = Store.addProject(values);
        if (!proj) { UI.toast('创建失败：请填写项目名称', 'error'); return; }
        UI.toast('项目已创建，进去设置任务吧', 'gold');
        location.hash = '#/project/' + proj.id;
      });
    }

    /* 今日必须列表 */
    var listCard = UI.el('div', { class: 'glass-card' });
    listCard.appendChild(UI.el('div', { class: 'card-title ui', html: UI.icon('target', 15) + ' 今日必须' }));
    var list = UI.el('div', { class: 'task-list' });
    if (mustTasks.length === 0) {
      list.appendChild(UI.el('div', { class: 'empty ui', text: '今日必须清单是空的，可以加一个或去支线项目看看。' }));
    } else {
      mustTasks.forEach(function (t) {
        list.appendChild(buildRow(t, projectNames[t.projectId], function () { renderToday(container); }));
      });
      UI.enableDragSort(list, function (id, targetId) {
        Store.reorderTask(id, targetId);
        renderToday(container);
      });
    }
    listCard.appendChild(list);
    page.appendChild(listCard);

    /* 今日记录 */
    var recCard = UI.el('div', { class: 'glass-card' });
    var recHead = UI.el('div', { class: 'page-header', style: 'margin-bottom:0.7rem' });
    recHead.appendChild(UI.el('h3', { class: 'ui', style: 'font-size:1.1rem', text: '今日记录（' + recordsToday.length + '）' }));
    var recActs = UI.el('div', { class: 'page-actions ui' });
    recActs.appendChild(UI.el('button', { class: 'btn primary', type: 'button', html: UI.icon('plus', 14) + ' 快速记录', onclick: function () { QuickRecord.open(null, function () { renderToday(container); }); } }));
    recHead.appendChild(recActs);
    recCard.appendChild(recHead);
    if (recordsToday.length === 0) {
      recCard.appendChild(UI.el('div', { class: 'empty ui', text: '今天还没有记录。睡眠、运动、学习、心情……记一笔就算打卡。' }));
    } else {
      var rl = UI.el('div', { class: 'record-list' });
      recordsToday.forEach(function (rec) {
        rl.appendChild(QuickRecord.row(rec, function () { renderToday(container); }));
      });
      recCard.appendChild(rl);
    }
    page.appendChild(recCard);

    container.innerHTML = '';
    container.appendChild(page);
  }

  function buildRow(task, projectName, onChange) {
    return UI.taskRow(task, {
      draggable: true,
      projectName: projectName,
      groupLabel: Core.groupLabel(task.group),
      onToggle: function () { Store.toggleTask(task.id); onChange(); },
      onToggleTimer: function () { TaskActions.toggleTimer(task, onChange); },
      onAddTime: function () { TaskActions.openAddTimeModal(task.id, onChange); },
      onEdit: function () { TaskActions.openTaskModal(task.projectId, task, onChange); },
      onDelete: function () { TaskActions.confirmDeleteTask(task, onChange); }
    });
  }

  global.PagesToday = { render: renderToday };
  if (typeof module !== 'undefined' && module.exports) { module.exports = { PagesToday: renderToday }; }
})(typeof window !== 'undefined' ? window : globalThis);
