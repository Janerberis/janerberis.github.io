/* iRi_DAY Workspace v2 — UI helpers: icons, toasts, modals, task rows, drag & drop. */
(function (global) {
  'use strict';

  var Core = global.Core;
  var Store = global.Store;

  var ICONS = {
    play: '<polygon points="6 4 20 12 6 20 6 4"></polygon>',
    stop: '<rect x="5" y="5" width="14" height="14" rx="2"></rect>',
    clock: '<circle cx="12" cy="12" r="9"></circle><polyline points="12 7 12 12 15.5 14"></polyline>',
    plus: '<line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line>',
    pencil: '<path d="M17 3a2.85 2.85 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"></path>',
    trash: '<polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>',
    check: '<polyline points="20 6 9 17 4 12"></polyline>',
    x: '<line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line>',
    calendar: '<rect x="3" y="4" width="18" height="18" rx="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line>',
    target: '<circle cx="12" cy="12" r="9"></circle><circle cx="12" cy="12" r="5"></circle><circle cx="12" cy="12" r="1"></circle>',
    spark: '<path d="M12 3l1.9 5.8L20 10.5l-6.1 1.7L12 18l-1.9-5.8L4 10.5l6.1-1.7Z"></path>',
    layers: '<polygon points="12 2 2 7 12 12 22 7 12 2"></polygon><polyline points="2 17 12 22 22 17"></polyline><polyline points="2 12 12 17 22 12"></polyline>',
    wallet: '<path d="M20 7H5a2 2 0 0 1 0-4h13v4"></path><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1V8a1 1 0 0 0-1-1H5a2 2 0 0 1 0-4"></path>',
    book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>',
    refresh: '<polyline points="23 4 23 10 17 10"></polyline><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"></path>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line>',
    upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line>',
    flame: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"></path>',
    arrowRight: '<line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline>',
    chevronLeft: '<polyline points="15 18 9 12 15 6"></polyline>',
    chevronRight: '<polyline points="9 18 15 12 9 6"></polyline>',
    grip: '<circle cx="9" cy="6" r="1"></circle><circle cx="15" cy="6" r="1"></circle><circle cx="9" cy="12" r="1"></circle><circle cx="15" cy="12" r="1"></circle><circle cx="9" cy="18" r="1"></circle><circle cx="15" cy="18" r="1"></circle>',
    pin: '<path d="M12 17v5"></path><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 0 15 10.76V6h1a2 2 0 0 0 0-4H8a2 2 0 0 0 0 4h1z"></path>',
    search: '<circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line>',
    trophy: '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"></path><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"></path><path d="M4 22h16"></path><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"></path><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"></path><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"></path>',
    pause: '<rect x="6" y="4" width="4" height="16" rx="1"></rect><rect x="14" y="4" width="4" height="16" rx="1"></rect>',
    playCircle: '<circle cx="12" cy="12" r="10"></circle><polygon points="10 8 16 12 10 16 10 8"></polygon>',
    moon: '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>',
    sun: '<circle cx="12" cy="12" r="4"></circle><line x1="12" y1="2" x2="12" y2="5"></line><line x1="12" y1="19" x2="12" y2="22"></line><line x1="4.93" y1="4.93" x2="7.05" y2="7.05"></line><line x1="16.95" y1="16.95" x2="19.07" y2="19.07"></line><line x1="2" y1="12" x2="5" y2="12"></line><line x1="19" y1="12" x2="22" y2="12"></line><line x1="4.93" y1="19.07" x2="7.05" y2="16.95"></line><line x1="16.95" y1="7.05" x2="19.07" y2="4.93"></line>',
    cloud: '<path d="M17.5 19a4.5 4.5 0 0 0 .42-8.97 6 6 0 0 0-11.6 1.74A4 4 0 0 0 7 19h10.5z"></path>',
    list: '<line x1="8" y1="6" x2="21" y2="6"></line><line x1="8" y1="12" x2="21" y2="12"></line><line x1="8" y1="18" x2="21" y2="18"></line><line x1="3" y1="6" x2="3.01" y2="6"></line><line x1="3" y1="12" x2="3.01" y2="12"></line><line x1="3" y1="18" x2="3.01" y2="18"></line>'
  };

  function icon(name, size) {
    var s = size || 16;
    return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[name] || '') + '</svg>';
  }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        if (k === 'class') node.className = attrs[k];
        else if (k === 'html') node.innerHTML = attrs[k];
        else if (k === 'text') node.textContent = attrs[k];
        else if (k.indexOf('on') === 0 && typeof attrs[k] === 'function') node.addEventListener(k.slice(2), attrs[k]);
        else if (attrs[k] !== false && attrs[k] != null) node.setAttribute(k, attrs[k]);
      });
    }
    (children || []).forEach(function (c) {
      if (c == null) return;
      node.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
    });
    return node;
  }

  function fmtMoney(v) {
    return '¥' + Number(v || 0).toLocaleString('zh-CN', { maximumFractionDigits: 0 });
  }

  var WEEK_CN = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];

  function fmtDateLabel(iso, today) {
    if (!iso) return '未安排';
    var t = today || Core.todayISO();
    if (iso === t) return '今天';
    if (iso === Core.addDays(t, 1)) return '明天';
    if (iso === Core.addDays(t, -1)) return '昨天';
    var d = Core.parseISO(iso);
    return (d.getMonth() + 1) + '月' + d.getDate() + '日 ' + WEEK_CN[d.getDay()];
  }

  function fmtDateTime(isoTime) {
    if (!isoTime) return '';
    var m = String(isoTime).match(/^(\d{4}-\d{2}-\d{2})T?(\d{2}:\d{2})?/);
    if (!m) return String(isoTime);
    var dateLabel = fmtDateLabel(m[1]);
    return m[2] ? dateLabel + ' ' + m[2] : dateLabel;
  }

  function toast(msg, type) {
    var root = document.getElementById('toastRoot');
    if (!root) return;
    var node = el('div', { class: 'toast ' + (type || ''), text: msg });
    root.appendChild(node);
    setTimeout(function () {
      node.style.opacity = '0';
      node.style.transform = 'translateY(6px)';
      setTimeout(function () { if (node.parentNode) node.parentNode.removeChild(node); }, 260);
    }, 2400);
  }

  /* ---------- Modal ---------- */
  function closeModal(overlay) {
    if (overlay && overlay.parentNode) overlay.parentNode.removeChild(overlay);
  }

  function openModal(opts) {
    var overlay = el('div', { class: 'modal-overlay', 'data-modal': '' });
    var modal = el('div', { class: 'modal ui' });
    if (opts.title) modal.appendChild(el('h3', { text: opts.title }));
    if (opts.body) modal.appendChild(el('div', { class: 'modal-body', html: opts.body }));
    var actions = el('div', { class: 'modal-actions' });
    (opts.actions || []).forEach(function (a) {
      actions.appendChild(el('button', {
        class: 'btn ' + (a.class || ''), type: 'button', text: a.label,
        onclick: function () { a.onclick && a.onclick(); }
      }));
    });
    if (opts.cancelText !== false) {
      actions.appendChild(el('button', { class: 'btn', type: 'button', text: opts.cancelText || '取消', onclick: function () { closeModal(overlay); opts.onClose && opts.onClose(); } }));
    }
    if (opts.okText) {
      actions.appendChild(el('button', { class: 'btn ' + (opts.okClass || 'primary'), type: 'button', text: opts.okText, onclick: function () { opts.onOk && opts.onOk(); } }));
    }
    modal.appendChild(actions);
    overlay.appendChild(modal);
    document.getElementById('modalRoot').appendChild(overlay);
    return { overlay: overlay, close: function () { closeModal(overlay); } };
  }

  function confirmModal(message, opts) {
    return new Promise(function (resolve) {
      var box = openModal({
        title: opts && opts.title || '确认操作',
        body: esc(message),
        cancelText: '取消',
        okText: opts && opts.okText || '确定',
        okClass: opts && opts.danger ? 'danger' : 'primary',
        onOk: function () { box.close(); resolve(true); },
        onClose: function () { resolve(false); }
      });
    });
  }

  function formModal(opts) {
    return new Promise(function (resolve) {
      var overlay = el('div', { class: 'modal-overlay', 'data-modal': '' });
      var modal = el('div', { class: 'modal ui' });
      modal.appendChild(el('h3', { text: opts.title }));
      var form = el('form', {});
      (opts.fields || []).forEach(function (f) {
        var wrap = el('div', { class: 'field' });
        wrap.appendChild(el('label', { text: f.label, 'for': 'f_' + f.name }));
        if (f.type === 'select') {
          var sel = el('select', { id: 'f_' + f.name, name: f.name, required: !!f.required });
          (f.options || []).forEach(function (o) {
            sel.appendChild(el('option', { value: o.value, text: o.label }));
          });
          sel.value = f.value || '';
          wrap.appendChild(sel);
        } else if (f.type === 'textarea') {
          wrap.appendChild(el('textarea', { id: 'f_' + f.name, name: f.name, rows: f.rows || 4, required: !!f.required, placeholder: f.placeholder || '' }));
          wrap.querySelector('textarea').value = f.value || '';
        } else {
          var input = el('input', {
            id: 'f_' + f.name, name: f.name, type: f.type || 'text',
            required: !!f.required, placeholder: f.placeholder || '', min: f.min, max: f.max, step: f.step
          });
          if (f.type === 'date') input.value = f.value || '';
          else if (f.type === 'number') input.value = f.value != null ? f.value : '';
          else input.value = f.value || '';
          wrap.appendChild(input);
        }
        if (f.hint) wrap.appendChild(el('div', { class: 'hint', text: f.hint }));
        form.appendChild(wrap);
      });
      var actions = el('div', { class: 'modal-actions' });
      actions.appendChild(el('button', { class: 'btn', type: 'button', text: '取消', onclick: function () { closeModal(overlay); resolve(null); } }));
      actions.appendChild(el('button', { class: 'btn primary', type: 'submit', text: opts.submitText || '保存' }));
      form.appendChild(actions);
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var data = {};
        var ok = true;
        (opts.fields || []).forEach(function (f) {
          var input = form.querySelector('[name="' + f.name + '"]');
          var raw = input ? input.value : '';
          if (f.required && !String(raw).trim()) { ok = false; if (input) input.focus(); return; }
          if (f.type === 'number') data[f.name] = raw === '' ? '' : Number(raw);
          else data[f.name] = raw;
        });
        if (!ok) return;
        if (opts.onSubmit) opts.onSubmit(data, function () { closeModal(overlay); resolve(data); });
        else { closeModal(overlay); resolve(data); }
      });
      modal.appendChild(form);
      overlay.appendChild(modal);
      document.getElementById('modalRoot').appendChild(overlay);
      var first = modal.querySelector('input, select, textarea');
      if (first) setTimeout(function () { first.focus(); }, 30);
    });
  }

  /* ---------- 任务行（项目任务） ---------- */
  function taskRow(task, api) {
    var minutes = Core.taskMinutes(Store.getState().timeLog, task.id);
    var timerOn = Store.getState().activeTimer && Store.getState().activeTimer.taskId === task.id;
    var isOverdue = task.status !== 'done' && task.date && task.date < Core.todayISO();

    var row = el('div', {
      class: 'task-row' + (task.status === 'done' ? ' done' : ''),
      'data-id': task.id,
      draggable: api.draggable ? 'true' : 'false'
    });
    if (api.draggable) {
      row.appendChild(el('span', { class: 'drag-handle ui', html: icon('grip', 18), title: '拖动排序或换组' }));
    }
    var check = el('button', {
      class: 'round-check' + (task.status === 'done' ? ' checked' : ''),
      type: 'button',
      'aria-label': task.status === 'done' ? '标记为未完成' : '标记为完成',
      html: icon('check', 12),
      onclick: function () { api.onToggle && api.onToggle(task.id); }
    });
    row.appendChild(check);

    var meta = el('div', { class: 'task-meta ui' });
    if (api.groupLabel) meta.appendChild(el('span', { class: 'chip', text: api.groupLabel }));
    if (api.projectName) meta.appendChild(el('span', { class: 'chip project-chip', text: api.projectName }));
    if (task.date) meta.appendChild(el('span', { class: 'chip' + (isOverdue ? ' overdue' : ''), text: fmtDateLabel(task.date) }));
    if (minutes > 0) meta.appendChild(el('span', { class: 'time-badge', html: icon('clock', 12) + esc(Core.fmtMinutes(minutes)) }));

    var main = el('div', { class: 'task-main' });
    main.appendChild(el('div', { class: 'task-title', text: task.title }));
    main.appendChild(meta);
    row.appendChild(main);

    var actions = el('div', { class: 'task-actions ui' });
    if (api.onToggleTimer !== false) {
      actions.appendChild(el('button', {
        class: 'icon-btn' + (timerOn ? ' timer-on' : ''),
        type: 'button', title: timerOn ? '停止计时' : '开始计时',
        'aria-label': timerOn ? '停止计时' : '开始计时',
        html: icon(timerOn ? 'stop' : 'play', 15),
        onclick: function () { api.onToggleTimer && api.onToggleTimer(task.id); }
      }));
    }
    if (api.onAddTime) {
      actions.appendChild(el('button', {
        class: 'icon-btn', type: 'button', title: '记录投入时间', 'aria-label': '记录投入时间',
        html: icon('clock', 15),
        onclick: function () { api.onAddTime(task.id); }
      }));
    }
    if (api.onEdit) {
      actions.appendChild(el('button', {
        class: 'icon-btn', type: 'button', title: '编辑', 'aria-label': '编辑任务',
        html: icon('pencil', 15),
        onclick: function () { api.onEdit(task.id); }
      }));
    }
    if (api.onDelete) {
      actions.appendChild(el('button', {
        class: 'icon-btn danger', type: 'button', title: '删除', 'aria-label': '删除任务',
        html: icon('trash', 15),
        onclick: function () { api.onDelete(task.id); }
      }));
    }
    row.appendChild(actions);
    return row;
  }

  /* ---------- 拖拽排序 ---------- */
  function enableDragSort(container, onReorder) {
    var dragging = null;
    container.addEventListener('dragstart', function (e) {
      var row = e.target.closest('.task-row');
      if (!row || row.getAttribute('draggable') !== 'true') return;
      dragging = row;
      row.classList.add('dragging');
      try { e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', row.dataset.id); } catch (err) { /* ignore */ }
    });
    container.addEventListener('dragover', function (e) {
      if (!dragging) return;
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
      var after = getAfterElement(container, e.clientY);
      if (after == null) container.appendChild(dragging);
      else if (after !== dragging.nextSibling) container.insertBefore(dragging, after);
    });
    container.addEventListener('drop', function (e) {
      e.preventDefault();
      if (!dragging) return;
      var ids = Array.prototype.map.call(container.querySelectorAll('.task-row'), function (r) { return r.dataset.id; });
      var id = dragging.dataset.id;
      var idx = ids.indexOf(id);
      var targetId = ids[idx + 1] || null;
      dragging.classList.remove('dragging');
      dragging = null;
      if (onReorder) onReorder(id, targetId);
    });
    container.addEventListener('dragend', function () {
      if (dragging) dragging.classList.remove('dragging');
      dragging = null;
    });
  }

  function getAfterElement(container, y) {
    var rows = Array.prototype.slice.call(container.querySelectorAll('.task-row:not(.dragging)'));
    return rows.reduce(function (closest, child) {
      var box = child.getBoundingClientRect();
      var offset = y - box.top - box.height / 2;
      if (offset < 0 && offset > (closest.offset || -Infinity)) {
        return { offset: offset, element: child };
      }
      return closest;
    }, { offset: -Infinity }).element || null;
  }

  /* ---------- 进度环 ---------- */
  function progressRing(pct, size, stroke) {
    var s = size || 72;
    var sw = stroke || 6;
    var r = (s - sw) / 2;
    var circ = 2 * Math.PI * r;
    return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 ' + s + ' ' + s + '">' +
      '<circle cx="' + s / 2 + '" cy="' + s / 2 + '" r="' + r + '" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="' + sw + '"/>' +
      '<circle cx="' + s / 2 + '" cy="' + s / 2 + '" r="' + r + '" fill="none" stroke="var(--accent, #f2ce8c)" stroke-width="' + sw + '" stroke-linecap="round" stroke-dasharray="' + circ + '" stroke-dashoffset="' + (circ * (1 - pct / 100)) + '" transform="rotate(-90 ' + s / 2 + ' ' + s / 2 + ')"/>' +
      '<text x="' + s / 2 + '" y="' + (s / 2 + 5) + '" text-anchor="middle" fill="currentColor" font-size="' + Math.round(s / 5) + '" font-family="system-ui">' + pct + '%</text></svg>';
  }

  /* ---------- 能量选择器 ---------- */
  function energyPicker(activeLevel, onChange) {
    var wrap = el('div', { class: 'energy-picker ui' });
    Object.keys(Core.ENERGY).forEach(function (key) {
      var e = Core.ENERGY[key];
      wrap.appendChild(el('button', {
        class: 'energy-option' + (key === activeLevel ? ' active' : ''),
        type: 'button', 'data-energy': key,
        html: '<span class="energy-emoji">' + e.emoji + '</span><span>' + e.label + '</span>',
        onclick: function () { onChange && onChange(key); }
      }));
    });
    return wrap;
  }

  function parseTags(raw) {
    return String(raw || '').split(/[,，]/).map(function (s) { return s.trim(); }).filter(Boolean);
  }

  var UI = {
    icon: icon, esc: esc, el: el, fmtMoney: fmtMoney, fmtDateLabel: fmtDateLabel, fmtDateTime: fmtDateTime,
    toast: toast, openModal: openModal, confirmModal: confirmModal, formModal: formModal,
    taskRow: taskRow, enableDragSort: enableDragSort, progressRing: progressRing,
    energyPicker: energyPicker, parseTags: parseTags
  };

  global.UI = UI;
  if (typeof module !== 'undefined' && module.exports) { module.exports = { UI: UI }; }
})(typeof window !== 'undefined' ? window : globalThis);
