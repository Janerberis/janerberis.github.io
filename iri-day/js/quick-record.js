/* iRi_DAY Workspace v2 — 快速记录（FAB）：分类 + 快捷输入解析 + 编辑删除 */
(function (global) {
  'use strict';

  var Core = global.Core;
  var Store = global.Store;
  var UI = global.UI;

  function openQuickRecord(existing, afterSave) {
    var typeOptions = Core.RECORD_TYPES.map(function (t) { return { value: t.key, label: t.label }; });
    var sides = Store.getState().sidequests.filter(function (s) { return !s.paused; });
    var sideOptions = [{ value: '', label: '（不关联支线）' }].concat(
      sides.map(function (s) { return { value: s.id, label: s.name }; })
    );
    var now = new Date();
    var nowTime = now.toTimeString().slice(0, 5);

    var fields = [
      { name: 'type', label: '分类', type: 'select', options: typeOptions, value: existing ? existing.type : 'focus' },
      { name: 'quick', label: '快捷输入（可选）', type: 'text', value: '', placeholder: '例如：跑步 30 分钟 / 昨晚睡了 6.5 小时' },
      { name: 'date', label: '日期', type: 'date', value: existing ? existing.date : Core.todayISO() },
      { name: 'time', label: '时间', type: 'time', value: existing ? (existing.time || nowTime) : nowTime },
      { name: 'value', label: '数值', type: 'number', step: 0.1, value: existing ? existing.value : '', placeholder: '输入数字' },
      { name: 'unit', label: '单位', type: 'text', value: existing ? existing.unit : '', placeholder: '分钟 / 小时 / 元…' },
      { name: 'note', label: '备注', type: 'text', value: existing ? existing.note : '' },
      { name: 'sideId', label: '所属支线', type: 'select', options: sideOptions, value: existing ? (existing.sideId || '') : '' }
    ];

    UI.formModal({
      title: existing ? '编辑记录' : '快速记录',
      fields: fields,
      submitText: '保存'
    }).then(function (values) {
      if (!values) return;
      var parsed = Core.parseRecordText(values.quick);
      var meta = Core.RECORD_TYPES.find(function (t) { return t.key === values.type; });
      var value = values.value;
      var note = values.note;
      if (parsed.value !== '' && parsed.value > 0) {
        value = parsed.value;
        if (!note) note = parsed.note;
      }
      if (values.type === 'mood') value = Core.clamp(Number(value) || 3, 1, 5);
      if (values.type === 'inspiration') value = 0;
      if (values.type !== 'mood' && values.type !== 'inspiration' && !(Number(value) > 0)) {
        UI.toast('请填写有效的数值（或使用快捷输入）', 'error');
        return;
      }
      var data = {
        type: values.type, date: values.date, time: values.time,
        value: value, unit: values.unit || meta.unit,
        note: note, sideId: values.sideId
      };
      if (existing) {
        Store.updateRecord(existing.id, data);
        UI.toast('记录已更新');
      } else {
        Store.addRecord(data);
        UI.toast('已记录 ' + meta.label + (value ? ' ' + value + (values.unit || meta.unit) : ''), 'gold');
      }
      afterSave && afterSave();
    });
  }

  function recordRow(rec, onChange) {
    var meta = Core.RECORD_TYPES.find(function (t) { return t.key === rec.type; }) || { label: rec.type };
    var side = Store.getState().sidequests.find(function (s) { return s.id === rec.sideId; });
    var row = UI.el('div', { class: 'record-row' });
    var main = UI.el('div', { class: 'record-main' });
    var title = rec.note || meta.label;
    var unit = rec.unit ? rec.unit : (meta.unit || '');
    var titleEl = UI.el('div', { class: 'record-title', text: title });
    var metaLine = UI.el('div', { class: 'record-meta ui' });
    metaLine.appendChild(UI.el('span', { class: 'chip', text: meta.label }));
    if (side) metaLine.appendChild(UI.el('span', { class: 'chip', text: side.name }));
    metaLine.appendChild(UI.el('span', { text: rec.date + (rec.time ? ' ' + rec.time : '') }));
    main.appendChild(titleEl);
    main.appendChild(metaLine);
    row.appendChild(main);
    if (rec.type !== 'inspiration') {
      row.appendChild(UI.el('div', { class: 'record-value ui', text: rec.value + (unit ? ' ' + unit : '') }));
    }
    var actions = UI.el('div', { class: 'task-actions ui' });
    actions.appendChild(UI.el('button', { class: 'icon-btn', type: 'button', title: '编辑', 'aria-label': '编辑记录', html: UI.icon('pencil', 14), onclick: function () { openQuickRecord(rec, onChange); } }));
    actions.appendChild(UI.el('button', { class: 'icon-btn danger', type: 'button', title: '删除', 'aria-label': '删除记录', html: UI.icon('trash', 14), onclick: function () {
      UI.confirmModal('删除这条记录？', { title: '删除记录', okText: '删除', danger: true }).then(function (yes) {
        if (!yes) return;
        Store.deleteRecord(rec.id);
        UI.toast('记录已删除');
        onChange();
      });
    } }));
    row.appendChild(actions);
    return row;
  }

  var QuickRecord = {
    open: openQuickRecord,
    row: recordRow
  };

  global.QuickRecord = QuickRecord;
  if (typeof module !== 'undefined' && module.exports) { module.exports = { QuickRecord: QuickRecord }; }
})(typeof window !== 'undefined' ? window : globalThis);
