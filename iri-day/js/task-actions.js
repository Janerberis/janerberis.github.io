/* iRi_DAY Workspace v2 — shared task interactions (add/edit/delete/time/timer). */
(function (global) {
  'use strict';

  var Core = global.Core;
  var Store = global.Store;
  var UI = global.UI;

  function groupOptions() {
    return Core.TASK_GROUPS.map(function (g) { return { value: g.key, label: g.label }; });
  }

  function openTaskModal(projectId, existing, onChange, presetGroup) {
    var groupValue = existing ? existing.group : (presetGroup || 'week');
    return UI.formModal({
      title: existing ? '编辑任务' : '新增任务',
      fields: [
        { name: 'title', label: '任务标题', type: 'text', required: true, value: existing ? existing.title : '' },
        { name: 'group', label: '分组', type: 'select', options: groupOptions(), value: groupValue },
        { name: 'date', label: '日期（可留空）', type: 'date', value: existing ? (existing.date || '') : '' }
      ],
      submitText: '保存'
    }).then(function (values) {
      if (!values) return;
      if (existing) {
        Store.updateTask(existing.id, { title: values.title, group: values.group, date: values.date });
        UI.toast('任务已更新');
      } else {
        Store.addTask({ projectId: projectId, title: values.title, group: values.group, date: values.date });
        UI.toast('已添加任务');
      }
      onChange && onChange();
    });
  }

  function openAddTimeModal(taskId, onChange) {
    return UI.formModal({
      title: '记录投入时间',
      fields: [
        { name: 'minutes', label: '分钟数', type: 'number', required: true, min: 1, step: 1, placeholder: '例如 45' },
        { name: 'date', label: '日期', type: 'date', value: Core.todayISO() }
      ],
      submitText: '记录'
    }).then(function (values) {
      if (!values) return;
      var m = Math.round(Number(values.minutes));
      if (!(m > 0)) { UI.toast('分钟数需大于 0', 'error'); return; }
      Store.addTimeLog(taskId, m, values.date || Core.todayISO());
      UI.toast('已记录 ' + Core.fmtMinutes(m));
      onChange && onChange();
    });
  }

  function confirmDeleteTask(task, onChange) {
    return UI.confirmModal('确定删除任务「' + task.title + '」？相关 XP 与时间记录会一并移除。', {
      title: '删除任务', okText: '删除', danger: true
    }).then(function (yes) {
      if (!yes) return;
      Store.deleteTask(task.id);
      UI.toast('任务已删除');
      onChange && onChange();
    });
  }

  function toggleTimer(task, onChange) {
    var timer = Store.getState().activeTimer;
    if (timer && timer.taskId === task.id) {
      var res = Store.stopTimer();
      if (res) UI.toast('已停止计时，记录 ' + Core.fmtMinutes(res.minutes), 'gold');
      else UI.toast('计时已停止');
    } else {
      if (timer) Store.stopTimer();
      Store.startTimer(task.id);
      UI.toast('开始计时：' + task.title, 'gold');
    }
    onChange && onChange();
  }

  function fmtElapsed(startedAt, now) {
    var ms = Math.max(0, (now || Date.now()) - new Date(startedAt).getTime());
    var s = Math.floor(ms / 1000);
    var h = Math.floor(s / 3600);
    var m = Math.floor((s % 3600) / 60);
    var sec = s % 60;
    return (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m + ':' + (sec < 10 ? '0' : '') + sec;
  }

  var TaskActions = {
    openTaskModal: openTaskModal,
    openAddTimeModal: openAddTimeModal,
    confirmDeleteTask: confirmDeleteTask,
    toggleTimer: toggleTimer,
    fmtElapsed: fmtElapsed
  };

  global.TaskActions = TaskActions;
  if (typeof module !== 'undefined' && module.exports) { module.exports = { TaskActions: TaskActions }; }
})(typeof window !== 'undefined' ? window : globalThis);
