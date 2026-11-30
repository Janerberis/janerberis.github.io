/* iRi_DAY Workspace v2 — 项目详情：里程碑 + 任务三组拖拽 */
(function (global) {
  'use strict';

  var Core = global.Core;
  var Store = global.Store;
  var UI = global.UI;

  function renderProject(container, projectId) {
    var s = Store.getState();
    var project = s.projects.find(function (p) { return p.id === projectId; });
    if (!project) {
      container.innerHTML = '';
      container.appendChild(UI.el('div', { class: 'page' }, [UI.el('div', { class: 'glass-card empty ui', text: '项目不存在或已删除。' })]));
      return;
    }

    var page = UI.el('div', { class: 'page' });
    var topBar = UI.el('div', { class: 'ui' });
    topBar.appendChild(UI.el('a', { class: 'btn small', href: '#/side', html: UI.icon('chevronLeft', 14) + ' 返回支线' }));
    page.appendChild(topBar);

    var header = UI.el('div', { class: 'page-header' });
    var hText = UI.el('div', {});
    hText.appendChild(UI.el('h2', { text: project.name }));
    hText.appendChild(UI.el('div', { class: 'sub ui', text: project.goal || '暂无目标描述' }));
    header.appendChild(hText);
    var acts = UI.el('div', { class: 'page-actions ui' });
    acts.appendChild(UI.el('button', { class: 'btn', type: 'button', html: UI.icon('pencil', 14) + ' 编辑项目', onclick: function () { PagesSide.openProjectModal(project, function () { renderProject(container, projectId); }); } }));
    acts.appendChild(UI.el('button', { class: 'btn danger', type: 'button', html: UI.icon('trash', 14) + ' 删除', onclick: function () {
      UI.confirmModal('删除项目「' + project.name + '」？项目内所有任务会一并移除。', { title: '删除项目', okText: '删除', danger: true }).then(function (yes) {
        if (!yes) return;
        Store.deleteProject(project.id);
        UI.toast('项目已删除');
        location.hash = '#/side';
      });
    } }));
    header.appendChild(acts);
    page.appendChild(header);

    /* 项目概要 */
    var infoCard = UI.el('div', { class: 'glass-card' });
    var headRow = UI.el('div', { class: 'project-head' });
    var ringWrap = UI.el('div', { class: 'ring-num' });
    ringWrap.innerHTML = UI.progressRing(project.progress, 84, 7);
    ringWrap.appendChild(UI.el('span', { class: 'lbl ui', text: '总体进度' }));
    headRow.appendChild(ringWrap);
    var infoMain = UI.el('div', { class: 'task-main' });
    var meta = UI.el('div', { class: 'task-meta ui' });
    meta.appendChild(UI.el('span', { class: 'chip', text: '阶段：' + (project.stage || '规划中') }));
    if (project.deadline) {
      var info = Core.deadlineInfo(project.deadline, Core.todayISO());
      meta.appendChild(UI.el('span', { class: 'chip' + (info.urgent ? ' deadline-urgent' : ''), text: '截止 ' + project.deadline + ' · ' + info.label }));
    }
    if (project.nextAction) meta.appendChild(UI.el('span', { class: 'chip', text: '下一步：' + project.nextAction }));
    infoMain.appendChild(meta);
    headRow.appendChild(infoMain);
    infoCard.appendChild(headRow);
    page.appendChild(infoCard);

    /* 里程碑 */
    var mileCard = UI.el('div', { class: 'glass-card' });
    var mileHead = UI.el('div', { class: 'page-header', style: 'margin-bottom:0.5rem' });
    mileHead.appendChild(UI.el('h3', { class: 'ui', style: 'font-size:1.05rem', text: '阶段里程碑' }));
    var mileActs = UI.el('div', { class: 'page-actions ui' });
    mileActs.appendChild(UI.el('button', { class: 'btn small', type: 'button', html: UI.icon('plus', 14) + ' 里程碑', onclick: function () { addMilestone(project, function () { renderProject(container, projectId); }); } }));
    mileHead.appendChild(mileActs);
    mileCard.appendChild(mileHead);
    if (project.milestones.length === 0) {
      mileCard.appendChild(UI.el('div', { class: 'empty ui', style: 'padding:0.6rem 0', text: '还没有里程碑，添加几个关键节点吧。' }));
    } else {
      project.milestones.forEach(function (ms, i) {
        var row = UI.el('div', { class: 'milestone-row' + (ms.done ? ' done' : '') });
        row.appendChild(UI.el('button', {
          class: 'round-check' + (ms.done ? ' checked' : ''), type: 'button',
          'aria-label': ms.done ? '标记未完成' : '标记完成',
          html: UI.icon('check', 11),
          onclick: function () { Store.toggleMilestone(project.id, i); renderProject(container, projectId); }
        }));
        row.appendChild(UI.el('span', { style: 'flex:1', text: ms.text }));
        row.appendChild(UI.el('button', { class: 'icon-btn small danger', type: 'button', 'aria-label': '删除里程碑', html: UI.icon('x', 13), onclick: function () {
          var milestones = project.milestones.filter(function (_, j) { return j !== i; });
          Store.updateProject(project.id, { milestones: milestones });
          renderProject(container, projectId);
        } }));
        mileCard.appendChild(row);
      });
    }
    page.appendChild(mileCard);

    /* 任务三组 */
    var board = UI.el('div', { class: 'group-board' });
    var projectTasks = s.tasks.filter(function (t) { return t.projectId === project.id; });
    Core.TASK_GROUPS.forEach(function (g) {
      board.appendChild(buildGroup(g, project, projectTasks, function () { renderProject(container, projectId); }));
    });
    page.appendChild(board);

    container.innerHTML = '';
    container.appendChild(page);
    bindGroupDrag(board, project.id, function () { renderProject(container, projectId); });
  }

  function buildGroup(group, project, projectTasks, onChange) {
    var col = UI.el('div', { class: 'group-col', 'data-group': group.key });
    var tasks = Core.orderTasks(projectTasks.filter(function (t) { return t.group === group.key; }), Store.getState().order);
    var head = UI.el('div', { class: 'group-head ui' });
    head.appendChild(UI.el('span', { text: group.label }));
    head.appendChild(UI.el('span', { class: 'count', text: tasks.filter(function (t) { return t.status !== 'done'; }).length + ' 进行中' }));
    col.appendChild(head);
    var list = UI.el('div', { class: 'task-list', 'data-list': group.key });
    if (tasks.length === 0) {
      list.appendChild(UI.el('div', { class: 'empty ui', style: 'padding:0.8rem 0.3rem', text: '空' }));
    } else {
      tasks.forEach(function (t) {
        list.appendChild(UI.taskRow(t, {
          draggable: true,
          'data-group': group.key,
          groupLabel: group.label,
          onToggle: function () { Store.toggleTask(t.id); onChange(); },
          onToggleTimer: function () { TaskActions.toggleTimer(t, onChange); },
          onAddTime: function () { TaskActions.openAddTimeModal(t.id, onChange); },
          onEdit: function () { TaskActions.openTaskModal(project.id, t, onChange); },
          onDelete: function () { TaskActions.confirmDeleteTask(t, onChange); }
        }));
      });
    }
    col.appendChild(list);
    col.appendChild(UI.el('button', { class: 'group-add ui', type: 'button', html: UI.icon('plus', 13) + ' 添加任务', onclick: function () { TaskActions.openTaskModal(project.id, null, onChange, group.key); } }));
    return col;
  }

  function bindGroupDrag(board, projectId, onChange) {
    var dragState = null;
    board.addEventListener('dragstart', function (e) {
      var row = e.target.closest('.task-row');
      if (!row) return;
      dragState = { id: row.dataset.id, group: row.getAttribute('data-group') || row.closest('[data-group]').dataset.group };
      row.classList.add('dragging');
      try { e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', dragState.id); } catch (err) { /* ignore */ }
    });
    board.addEventListener('dragend', function () {
      if (dragState) {
        var row = board.querySelector('.task-row.dragging');
        if (row) row.classList.remove('dragging');
      }
      dragState = null;
      board.querySelectorAll('.group-col').forEach(function (c) { c.classList.remove('drag-over'); });
    });
    board.addEventListener('dragover', function (e) {
      if (!dragState) return;
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
      var col = e.target.closest('.group-col');
      board.querySelectorAll('.group-col').forEach(function (c) { c.classList.remove('drag-over'); });
      if (col) col.classList.add('drag-over');
    });
    board.addEventListener('drop', function (e) {
      e.preventDefault();
      if (!dragState) return;
      var col = e.target.closest('.group-col');
      var targetGroup = col ? col.dataset.group : dragState.group;
      if (targetGroup !== dragState.group) {
        Store.moveTaskGroup(dragState.id, targetGroup);
        UI.toast('已移动到「' + Core.groupLabel(targetGroup) + '」');
      } else {
        var list = board.querySelector('[data-list="' + targetGroup + '"] .task-row');
        var listEl = board.querySelector('[data-list="' + targetGroup + '"]');
        if (listEl) {
          var ids = Array.prototype.map.call(listEl.querySelectorAll('.task-row'), function (r) { return r.dataset.id; });
          var idx = ids.indexOf(dragState.id);
          Store.reorderTask(dragState.id, idx >= 0 ? ids[idx + 1] || null : null);
        }
      }
      dragState = null;
      board.querySelectorAll('.group-col').forEach(function (c) { c.classList.remove('drag-over'); });
      onChange();
    });
  }

  function addMilestone(project, onChange) {
    UI.formModal({
      title: '添加里程碑',
      fields: [{ name: 'text', label: '里程碑内容', type: 'text', required: true, placeholder: '例如：完成核心词汇一轮' }],
      submitText: '添加'
    }).then(function (values) {
      if (!values) return;
      Store.updateProject(project.id, { milestones: project.milestones.concat([{ text: values.text, done: false }]) });
      UI.toast('里程碑已添加');
      onChange();
    });
  }

  global.PagesProject = { render: renderProject };
  if (typeof module !== 'undefined' && module.exports) { module.exports = { PagesProject: renderProject }; }
})(typeof window !== 'undefined' ? window : globalThis);
