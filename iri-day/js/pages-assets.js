/* iRi_DAY Workspace — 资产负债 */
(function (global) {
  'use strict';

  var Core = global.Core;
  var Store = global.Store;
  var UI = global.UI;

  var ASSET_CATS = ['现金', '投资', '房产', '车辆', '债权', '其他'];
  var LIAB_CATS = ['贷款', '信用卡', '消费', '其他'];

  function renderAssets(container) {
    var s = Store.getState();
    var net = Core.netWorth(s.assets, s.liabilities);
    var assetsTotal = Core.sumValues(s.assets);
    var liabTotal = Core.sumValues(s.liabilities);

    var page = UI.el('div', { class: 'page' });
    var header = UI.el('div', { class: 'page-header' });
    var hText = UI.el('div', {});
    hText.appendChild(UI.el('h2', { text: '资产负债' }));
    hText.appendChild(UI.el('div', { class: 'sub ui', text: '资产 ' + UI.fmtMoney(assetsTotal) + ' − 负债 ' + UI.fmtMoney(liabTotal) }));
    header.appendChild(hText);
    var acts = UI.el('div', { class: 'page-actions ui' });
    acts.appendChild(UI.el('button', { class: 'btn', type: 'button', html: UI.icon('clock', 15) + ' 记录本月快照', onclick: function () {
      Store.snapshotNetWorth();
      UI.toast('已记录本月净资产快照', 'gold');
      renderAssets(container);
    } }));
    header.appendChild(acts);
    page.appendChild(header);

    var netCard = UI.el('div', { class: 'glass-card' });
    netCard.appendChild(UI.el('div', { class: 'card-title ui', html: UI.icon('wallet', 15) + ' 当前净资产' }));
    netCard.appendChild(UI.el('div', { class: 'stat-num accent', text: UI.fmtMoney(net) }));
    netCard.appendChild(UI.el('div', { class: 'stat-label ui', text: '月度快照 ' + s.netWorthHistory.length + ' 条' }));
    page.appendChild(netCard);

    /* 历史柱状图 */
    var histCard = UI.el('div', { class: 'glass-card' });
    histCard.appendChild(UI.el('div', { class: 'card-title ui', html: UI.icon('layers', 15) + ' 净资产走势（近 6 个月）' }));
    var months = lastMonths(6);
    var hist = {};
    s.netWorthHistory.forEach(function (h) { hist[h.date] = h.netWorth; });
    var values = months.map(function (m) { return hist[m] != null ? hist[m] : null; });
    var max = Math.max.apply(null, values.filter(function (v) { return v != null; }).concat([1]));
    var min = Math.min.apply(null, values.filter(function (v) { return v != null; }).concat([0]));
    var span = Math.max(1, max - min);
    var bars = UI.el('div', { class: 'bars ui' });
    months.forEach(function (m, i) {
      var v = values[i];
      var wrap = UI.el('div', { class: 'bar-wrap', title: m + (v != null ? ' · ' + UI.fmtMoney(v) : '') });
      var bar = UI.el('div', {
        class: 'bar' + (v == null ? ' zero' : ''),
        style: 'height:' + (v == null ? 2 : Math.max(8, Math.round((v - min) / span * 100))) + '%'
      });
      wrap.appendChild(bar);
      wrap.appendChild(UI.el('div', { class: 'bar-label', text: m.slice(2) }));
      bars.appendChild(wrap);
    });
    histCard.appendChild(bars);
    page.appendChild(histCard);

    var grid = UI.el('div', { class: 'grid cols-2' });
    grid.appendChild(moneyTable('assets', '资产', ASSET_CATS, s.assets, renderAssets, container));
    grid.appendChild(moneyTable('liabilities', '负债', LIAB_CATS, s.liabilities, renderAssets, container));
    page.appendChild(grid);

    container.innerHTML = '';
    container.appendChild(page);
  }

  function lastMonths(n) {
    var out = [];
    var now = Core.parseISO(Core.todayISO());
    for (var i = n - 1; i >= 0; i--) {
      var d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      out.push(Core.monthKey(Core.toISO(d)));
    }
    return out;
  }

  function moneyTable(key, label, cats, rows, rerender, container) {
    var card = UI.el('div', { class: 'glass-card' });
    var head = UI.el('div', { class: 'page-header', style: 'margin-bottom:0.9rem' });
    head.appendChild(UI.el('h3', { class: 'ui', style: 'font-size:1.1rem', text: label + ' · ' + UI.fmtMoney(Core.sumValues(rows)) }));
    var addBtn = UI.el('button', { class: 'btn small', type: 'button', html: UI.icon('plus', 14) + ' 新增', onclick: function () {
      openMoneyModal(key, null, cats, function () { rerender(container); });
    } });
    head.appendChild(addBtn);
    card.appendChild(head);

    if (rows.length === 0) {
      card.appendChild(UI.el('div', { class: 'empty ui', text: '暂无' + label + '记录' }));
      return card;
    }

    var wrap = UI.el('div', { class: 'table-wrap' });
    var table = UI.el('table', { class: 'table ui' });
    var thead = UI.el('thead', {});
    var hr = UI.el('tr', {});
    ['名称', '类别', '金额', '备注', ''].forEach(function (h) { hr.appendChild(UI.el('th', { text: h })); });
    thead.appendChild(hr);
    table.appendChild(thead);
    var tbody = UI.el('tbody', {});
    rows.forEach(function (row) {
      var tr = UI.el('tr', { 'data-id': row.id });
      tr.appendChild(UI.el('td', { text: row.name }));
      tr.appendChild(UI.el('td', {}, [UI.el('span', { class: 'chip', text: row.category || '其他' })]));
      tr.appendChild(UI.el('td', { class: 'num', text: UI.fmtMoney(row.value) }));
      tr.appendChild(UI.el('td', { class: 'ui', style: 'color:rgba(255,255,255,0.55)', text: row.note || '—' }));
      var actions = UI.el('td', { class: 'row-actions' });
      actions.appendChild(UI.el('button', { class: 'icon-btn small', type: 'button', 'aria-label': '编辑', html: UI.icon('pencil', 14), onclick: function () { openMoneyModal(key, row, cats, function () { rerender(container); }); } }));
      actions.appendChild(UI.el('button', { class: 'icon-btn small danger', type: 'button', 'aria-label': '删除', html: UI.icon('trash', 14), onclick: function () {
        UI.confirmModal('删除「' + row.name + '」？', { title: '删除' + label, okText: '删除', danger: true }).then(function (yes) {
          if (!yes) return;
          Store.deleteMoneyRow(key, row.id);
          UI.toast('已删除');
          rerender(container);
        });
      } }));
      tr.appendChild(actions);
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    wrap.appendChild(table);
    card.appendChild(wrap);
    return card;
  }

  function openMoneyModal(key, existing, cats, onChange) {
    var isAsset = key === 'assets';
    UI.formModal({
      title: (existing ? '编辑' : '新增') + (isAsset ? '资产' : '负债'),
      fields: [
        { name: 'name', label: '名称', type: 'text', required: true, value: existing ? existing.name : '' },
        { name: 'category', label: '类别', type: 'select', options: cats.map(function (c) { return { value: c, label: c }; }), value: existing ? existing.category : cats[0] },
        { name: 'value', label: '金额（¥）', type: 'number', required: true, min: 0, step: 100, value: existing ? existing.value : '' },
        { name: 'note', label: '备注', type: 'text', value: existing ? existing.note : '' }
      ],
      submitText: '保存'
    }).then(function (values) {
      if (!values) return;
      if (existing) Store.updateMoneyRow(key, existing.id, values);
      else if (isAsset) Store.addAsset(values);
      else Store.addLiability(values);
      UI.toast('已保存');
      onChange();
    });
  }

  global.PagesAssets = { render: renderAssets };
  if (typeof module !== 'undefined' && module.exports) { module.exports = { PagesAssets: renderAssets }; }
})(typeof window !== 'undefined' ? window : globalThis);
