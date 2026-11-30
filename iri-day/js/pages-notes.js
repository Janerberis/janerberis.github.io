/* iRi_DAY Workspace — 灵感记录 */
(function (global) {
  'use strict';

  var Core = global.Core;
  var Store = global.Store;
  var UI = global.UI;

  var view = { search: '', tag: '' };

  function renderNotes(container) {
    var s = Store.getState();
    var notes = s.notes.slice().sort(function (a, b) {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      return (b.updatedAt || b.createdAt || '').localeCompare(a.updatedAt || a.createdAt || '');
    });
    var allTags = {};
    notes.forEach(function (n) { (n.tags || []).forEach(function (t) { allTags[t] = true; }); });
    var tags = Object.keys(allTags).sort();

    var q = view.search.trim().toLowerCase();
    if (q || view.tag) {
      notes = notes.filter(function (n) {
        var matchTag = !view.tag || (n.tags || []).indexOf(view.tag) !== -1;
        var matchQ = !q || (n.title || '').toLowerCase().indexOf(q) !== -1 ||
          (n.content || '').toLowerCase().indexOf(q) !== -1 ||
          (n.tags || []).some(function (t) { return t.toLowerCase().indexOf(q) !== -1; });
        return matchTag && matchQ;
      });
    }

    var page = UI.el('div', { class: 'page' });
    var header = UI.el('div', { class: 'page-header' });
    var hText = UI.el('div', {});
    hText.appendChild(UI.el('h2', { text: '灵感记录' }));
    hText.appendChild(UI.el('div', { class: 'sub ui', text: '随手捕捉想法，置顶重要的，回头再来整理。' }));
    header.appendChild(hText);
    var acts = UI.el('div', { class: 'page-actions ui' });
    acts.appendChild(UI.el('button', { class: 'btn primary', type: 'button', html: UI.icon('plus', 15) + ' 记录灵感', onclick: function () { openNoteModal(null, function () { renderNotes(container); }); } }));
    header.appendChild(acts);
    page.appendChild(header);

    var filterCard = UI.el('div', { class: 'glass-card', style: 'padding:0.9rem 1.1rem' });
    var bar = UI.el('div', { class: 'filter-bar ui' });
    var search = UI.el('input', { type: 'search', placeholder: '搜索标题 / 内容 / 标签…', value: view.search, 'aria-label': '搜索灵感' });
    search.addEventListener('input', function () { view.search = search.value; renderNotes(container); });
    bar.appendChild(search);
    if (tags.length) {
      var tagWrap = UI.el('div', { style: 'display:flex;gap:0.35rem;flex-wrap:wrap' });
      tags.forEach(function (t) {
        var chip = UI.el('button', {
          class: 'chip' + (view.tag === t ? ' tag-active' : ''),
          type: 'button', text: '#' + t,
          onclick: function () { view.tag = view.tag === t ? '' : t; renderNotes(container); }
        });
        tagWrap.appendChild(chip);
      });
      bar.appendChild(tagWrap);
    }
    filterCard.appendChild(bar);
    page.appendChild(filterCard);

    var grid = UI.el('div', { class: 'notes-grid' });
    if (notes.length === 0) {
      page.appendChild(UI.el('div', { class: 'glass-card empty ui', text: '没有匹配的灵感，写一条新的吧。' }));
    } else {
      notes.forEach(function (n) {
        grid.appendChild(buildNoteCard(n, function () { renderNotes(container); }));
      });
      page.appendChild(grid);
    }

    container.innerHTML = '';
    container.appendChild(page);
  }

  function buildNoteCard(n, onChange) {
    var card = UI.el('div', { class: 'note-card' + (n.pinned ? ' pinned' : '') });
    if (n.title) card.appendChild(UI.el('div', { class: 'note-title ui', text: n.title }));
    if (n.content) card.appendChild(UI.el('div', { class: 'note-content ui', text: n.content }));
    if (n.tags && n.tags.length) {
      var tags = UI.el('div', { class: 'note-tags ui' });
      n.tags.forEach(function (t) { tags.appendChild(UI.el('span', { class: 'chip', text: '#' + t })); });
      card.appendChild(tags);
    }
    var actions = UI.el('div', { class: 'note-actions ui' });
    actions.appendChild(UI.el('button', {
      class: 'icon-btn small', type: 'button', title: n.pinned ? '取消置顶' : '置顶',
      'aria-label': n.pinned ? '取消置顶' : '置顶',
      html: UI.icon('pin', 14),
      onclick: function () { Store.togglePin(n.id); onChange(); }
    }));
    actions.appendChild(UI.el('button', {
      class: 'icon-btn small', type: 'button', title: '编辑', 'aria-label': '编辑灵感',
      html: UI.icon('pencil', 14),
      onclick: function () { openNoteModal(n, onChange); }
    }));
    actions.appendChild(UI.el('button', {
      class: 'icon-btn small danger', type: 'button', title: '删除', 'aria-label': '删除灵感',
      html: UI.icon('trash', 14),
      onclick: function () {
        UI.confirmModal('删除这条灵感？', { title: '删除灵感', okText: '删除', danger: true }).then(function (yes) {
          if (!yes) return;
          Store.deleteNote(n.id);
          UI.toast('灵感已删除');
          onChange();
        });
      }
    }));
    card.appendChild(actions);
    return card;
  }

  function openNoteModal(existing, onChange) {
    UI.formModal({
      title: existing ? '编辑灵感' : '记录灵感',
      fields: [
        { name: 'title', label: '标题（可留空）', type: 'text', value: existing ? existing.title : '' },
        { name: 'content', label: '内容', type: 'textarea', rows: 5, value: existing ? existing.content : '' },
        { name: 'tags', label: '标签（逗号分隔）', type: 'text', value: existing ? (existing.tags || []).join(', ') : '' }
      ],
      submitText: '保存'
    }).then(function (values) {
      if (!values) return;
      var data = {
        title: values.title.trim(),
        content: values.content.trim(),
        tags: UI.parseTags(values.tags)
      };
      if (!data.title && !data.content) { UI.toast('标题或内容不能同时为空', 'error'); return; }
      if (existing) Store.updateNote(existing.id, data);
      else Store.addNote(data);
      UI.toast('已保存');
      onChange();
    });
  }

  global.PagesNotes = { render: renderNotes };
  if (typeof module !== 'undefined' && module.exports) { module.exports = { PagesNotes: renderNotes }; }
})(typeof window !== 'undefined' ? window : globalThis);
