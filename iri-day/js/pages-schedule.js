/* iRi_DAY Workspace v2 — 日程表（月历 + 拖拽改期） */
(function (global) {
  'use strict';

  var Core = global.Core;
  var Store = global.Store;
  var UI = global.UI;

  var DOW = ['一', '二', '三', '四', '五', '六', '日'];
  var view = { year: 0, month: 0, selected: '' };

  function renderSchedule(container) {
    var s = Store.getState();
    var today = Core.todayISO();
    if (!view.year) {
      var t = Core.parseISO(today);
      view.year = t.getFullYear();
      view.month = t.getMonth() + 1;
      view.selected = today;
    }

    var page = UI.el('div', { class: 'page' });
    var header = UI.el('div', { class: 'page-header' });
    var hText = UI.el('div', {});
    hText.appendChild(UI.el('h2', { text: '日程表' }));
    hText.appendChild(UI.el('div', { class: 'sub ui', text: '点击日期查看当天任务，拖拽任务到其他日期即可改期。' }));
    header.appendChild(hText);
    page.appendChild(header);

    var calCard = UI.el('div', { class: 'glass-card' });
    var calHeader = UI.el('div', { class: 'cal-header ui' });
    var nav = UI.el('div', { class: 'page-actions' });
    nav.appendChild(UI.el('button', { class: 'btn small', type: 'button', html: UI.icon('chevronLeft', 15), 'aria-label': '上个月', onclick: function () { shiftMonth(-1); renderSchedule(container); } }));
    nav.appendChild(UI.el('button', { class: 'btn small', type: 'button', html: UI.icon('chevronRight', 15), 'aria-label': '下个月', onclick: function () { shiftMonth(1); renderSchedule(container); } }));
    nav.appendChild(UI.el('button', { class: 'btn small', type: 'button', text: '回到今天', onclick: function () {
      var t = Core.parseISO(today);
      view.year = t.getFullYear(); view.month = t.getMonth() + 1; view.selected = today;
      renderSchedule(container);
    } }));
    calHeader.appendChild(UI.el('h3', { text: view.year + ' 年 ' + view.month + ' 月' }));
    calHeader.appendChild(nav);
    calCard.appendChild(calHeader);

    var grid = UI.el('div', { class: 'cal-grid ui' });
    DOW.forEach(function (d) { grid.appendChild(UI.el('div', { class: 'cal-dow', text: d })); });

    var byDate = {};
    s.tasks.forEach(function (t) {
      if (!t.date) return;
      if (!byDate[t.date]) byDate[t.date] = [];
      byDate[t.date].push(t);
    });

    var first = new Date(view.year, view.month - 1, 1);
    var offset = (first.getDay() + 6) % 7;
    var daysInMonth = new Date(view.year, view.month, 0).getDate();
    var cells = [];
    for (var i = 0; i < offset; i++) cells.push({ iso: Core.addDays(Core.toISO(new Date(view.year, view.month - 1, 1)), i - offset), other: true });
    for (var d = 1; d <= daysInMonth; d++) cells.push({ iso: Core.toISO(new Date(view.year, view.month - 1, d)), other: false });
    while (cells.length % 7 !== 0) cells.push({ iso: Core.addDays(cells[cells.length - 1].iso, 1), other: true });

    cells.forEach(function (cell) {
      var node = UI.el('div', {
        class: 'cal-cell' + (cell.iso === today ? ' today' : '') + (cell.iso === view.selected ? ' selected' : '') + (cell.other ? ' other-month' : ''),
        'data-iso': cell.iso,
        onclick: function () { view.selected = cell.iso; renderSchedule(container); }
      });
      var numWrap = UI.el('div', { class: 'cal-day-num' });
      numWrap.appendChild(UI.el('span', { text: cell.iso.slice(8) }));
      var dayTasks = (byDate[cell.iso] || []).slice().sort(function (a, b) {
        return (a.status === 'done' ? 1 : 0) - (b.status === 'done' ? 1 : 0);
      });
      dayTasks.slice(0, 3).forEach(function (t) { numWrap.appendChild(buildPill(t)); });
      if (dayTasks.length > 3) numWrap.appendChild(UI.el('div', { class: 'cal-more', text: '+' + (dayTasks.length - 3) + ' 更多' }));
      node.appendChild(numWrap);
      node.addEventListener('dragover', function (e) {
        e.preventDefault();
        node.classList.add('drag-over');
      });
      node.addEventListener('dragleave', function () { node.classList.remove('drag-over'); });
      node.addEventListener('drop', function (e) {
        e.preventDefault();
        node.classList.remove('drag-over');
        var id = dragId(e);
        if (!id) return;
        Store.updateTask(id, { date: cell.iso });
        UI.toast('任务已改期到 ' + UI.fmtDateLabel(cell.iso));
        renderSchedule(container);
      });
      grid.appendChild(node);
    });
    calCard.appendChild(grid);
    page.appendChild(calCard);

    /* 选中日期详情 */
    var dayCard = UI.el('div', { class: 'glass-card' });
    var dayHeader = UI.el('div', { class: 'page-header', style: 'margin-bottom:0.8rem' });
    dayHeader.appendChild(UI.el('h3', { class: 'ui', style: 'font-size:1.15rem', text: UI.fmtDateLabel(view.selected) + ' 的任务' }));
    var dayActs = UI.el('div', { class: 'page-actions ui' });
    dayActs.appendChild(UI.el('button', { class: 'btn small', type: 'button', html: UI.icon('plus', 14) + ' 添加任务', onclick: function () { addScheduledTask(view.selected, function () { renderSchedule(container); }); } }));
    dayHeader.appendChild(dayActs);
    dayCard.appendChild(dayHeader);

    var dayTasks = (byDate[view.selected] || []).slice().sort(function (a, b) {
      return (a.status === 'done' ? 1 : 0) - (b.status === 'done' ? 1 : 0);
    });
    var projectNames = {};
    s.projects.forEach(function (p) { projectNames[p.id] = p.name; });
    var dayList = UI.el('div', { class: 'task-list' });
    if (dayTasks.length === 0) {
      dayList.appendChild(UI.el('div', { class: 'empty ui', text: '这一天还没有任务。' }));
    } else {
      dayTasks.forEach(function (t) {
        dayList.appendChild(buildRow(t, projectNames[t.projectId], function () { renderSchedule(container); }));
      });
    }
    dayCard.appendChild(dayList);
    page.appendChild(dayCard);

    var noDate = s.tasks.filter(function (t) { return !t.date; });
    if (noDate.length) {
      var noCard = UI.el('div', { class: 'glass-card' });
      noCard.appendChild(UI.el('div', { class: 'card-title ui', html: UI.icon('clock', 15) + ' 未排期任务（拖到日历上即可排期）' }));
      var noList = UI.el('div', { class: 'task-list' });
      noDate.forEach(function (t) {
        noList.appendChild(buildRow(t, projectNames[t.projectId], function () { renderSchedule(container); }));
      });
      noCard.appendChild(noList);
      page.appendChild(noCard);
    }

    page.addEventListener('dragstart', function (e) {
      var source = e.target.closest('[data-task-id]');
      if (!source) return;
      source.classList.add('dragging');
      try {
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', source.dataset.taskId);
      } catch (err) { /* ignore */ }
    });
    page.addEventListener('dragend', function (e) {
      var source = e.target.closest('[data-task-id]');
      if (source) source.classList.remove('dragging');
    });

    container.innerHTML = '';
    container.appendChild(page);
  }

  function dragId(e) {
    try { return e.dataTransfer.getData('text/plain') || null; } catch (err) { return null; }
  }

  function shiftMonth(delta) {
    var d = new Date(view.year, view.month - 1 + delta, 1);
    view.year = d.getFullYear();
    view.month = d.getMonth() + 1;
  }

  function buildPill(task) {
    return UI.el('div', {
      class: 'cal-pill' + (task.group === 'today' ? ' mainline' : '') + (task.status === 'done' ? ' done' : ''),
      'data-task-id': task.id,
      title: task.title,
      text: task.title
    });
  }

  function buildRow(task, projectName, onChange) {
    var row = UI.taskRow(task, {
      draggable: false,
      projectName: projectName,
      groupLabel: Core.groupLabel(task.group),
      onToggle: function () { Store.toggleTask(task.id); onChange(); },
      onToggleTimer: function () { TaskActions.toggleTimer(task, onChange); },
      onAddTime: function () { TaskActions.openAddTimeModal(task.id, onChange); },
      onEdit: function () { TaskActions.openTaskModal(task.projectId, task, onChange); },
      onDelete: function () { TaskActions.confirmDeleteTask(task, onChange); }
    });
    row.setAttribute('draggable', 'true');
    row.setAttribute('data-task-id', task.id);
    return row;
  }

  function addScheduledTask(date, onChange) {
    var s = Store.getState();
    var projectOptions = s.projects.map(function (p) { return { value: p.id, label: p.name }; });
    if (projectOptions.length === 0) { UI.toast('请先在支线页创建项目', 'error'); return; }
    UI.formModal({
      title: '添加任务到 ' + UI.fmtDateLabel(date),
      fields: [
        { name: 'projectId', label: '所属项目', type: 'select', options: projectOptions, value: projectOptions[0].value },
        { name: 'title', label: '任务标题', type: 'text', required: true },
        { name: 'group', label: '分组', type: 'select', options: Core.TASK_GROUPS.map(function (g) { return { value: g.key, label: g.label }; }), value: date === Core.todayISO() ? 'today' : 'week' }
      ],
      submitText: '添加'
    }).then(function (values) {
      if (!values) return;
      Store.addTask({ projectId: values.projectId, title: values.title, group: values.group, date: date });
      UI.toast('已添加任务');
      onChange();
    });
  }

  global.PagesSchedule = { render: renderSchedule };
  if (typeof module !== 'undefined' && module.exports) { module.exports = { PagesSchedule: renderSchedule }; }
})(typeof window !== 'undefined' ? window : globalThis);
