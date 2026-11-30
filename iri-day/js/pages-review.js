/* iRi_DAY Workspace v2 — 复盘：统计 + 折线/柱状/圆形/热力图 + 个人记录参考 */
(function (global) {
  'use strict';

  var Core = global.Core;
  var Store = global.Store;
  var UI = global.UI;

  var view = { kind: 'week', refISO: Core.todayISO() };

  function renderReview(container) {
    var s = Store.getState();
    var r = Core.buildReview2(s, view.kind, view.refISO);

    var page = UI.el('div', { class: 'page' });
    var header = UI.el('div', { class: 'page-header' });
    var hText = UI.el('div', {});
    hText.appendChild(UI.el('h2', { text: view.kind === 'week' ? '周复盘' : '月复盘' }));
    hText.appendChild(UI.el('div', { class: 'sub ui', text: r.start + ' 至 ' + r.end + ' · 个人记录参考' }));
    header.appendChild(hText);

    var controls = UI.el('div', { class: 'page-actions ui' });
    var seg = UI.el('div', { class: 'seg' });
    [['week', '周'], ['month', '月']].forEach(function (o) {
      seg.appendChild(UI.el('button', {
        type: 'button', text: o[1],
        class: view.kind === o[0] ? 'active' : '',
        onclick: function () { view.kind = o[0]; renderReview(container); }
      }));
    });
    controls.appendChild(seg);
    var rangeNav = UI.el('div', { class: 'review-range' });
    rangeNav.appendChild(UI.el('button', { class: 'btn small', type: 'button', html: UI.icon('chevronLeft', 15), 'aria-label': '上一周期', onclick: function () { shift(-1); renderReview(container); } }));
    rangeNav.appendChild(UI.el('div', { class: 'ui', style: 'font-size:0.85rem;color:rgba(255,255,255,0.75);min-width:9rem;text-align:center', text: view.kind === 'week' ? (r.start.slice(5) + ' ~ ' + r.end.slice(5)) : r.refISO.slice(0, 7) }));
    rangeNav.appendChild(UI.el('button', { class: 'btn small', type: 'button', html: UI.icon('chevronRight', 15), 'aria-label': '下一周期', onclick: function () { shift(1); renderReview(container); } }));
    controls.appendChild(rangeNav);
    controls.appendChild(UI.el('button', { class: 'btn small', type: 'button', text: '回到本周', onclick: function () { view.refISO = Core.todayISO(); renderReview(container); } }));
    header.appendChild(controls);
    page.appendChild(header);

    /* 统计卡 */
    var grid = UI.el('div', { class: 'grid cols-5' });
    grid.appendChild(statCard('完成任务', String(r.completedTasks), '已完成的项目任务', 'check'));
    grid.appendChild(statCard('专注时长', Core.fmtHours(r.focusMinutes), '专注记录 + 计时', 'clock'));
    grid.appendChild(statCard('平均睡眠', r.avgSleep == null ? '—' : r.avgSleep.toFixed(1) + 'h', '睡眠记录 ' + r.sleepList.length + ' 条', 'moon'));
    grid.appendChild(statCard('运动次数', String(r.exerciseCount), '目标每周 ' + r.exerciseGoal + ' 次', 'flame'));
    grid.appendChild(statCard('学习时长', Core.fmtHours(r.studyMinutes), '学习记录', 'book'));
    page.appendChild(grid);

    /* 支线投入 */
    var sideCard = UI.el('div', { class: 'glass-card' });
    sideCard.appendChild(UI.el('div', { class: 'card-title ui', html: UI.icon('layers', 15) + ' 各支线投入' }));
    if (r.perSide.length === 0) {
      sideCard.appendChild(UI.el('div', { class: 'empty ui', text: '本周期还没有关联支线的记录。' }));
    } else {
      r.perSide.forEach(function (x) {
        var row = UI.el('div', { class: 'task-row', style: 'margin-bottom:0.45rem' });
        var main = UI.el('div', { class: 'task-main' });
        main.appendChild(UI.el('div', { class: 'task-title', text: x.side.name }));
        var meta = UI.el('div', { class: 'task-meta ui' });
        meta.appendChild(UI.el('span', { class: 'chip', text: x.count + ' 条记录' }));
        meta.appendChild(UI.el('span', { class: 'chip', text: '投入 ' + Core.fmtMinutes(x.minutes) }));
        main.appendChild(meta);
        row.appendChild(main);
        var pct = UI.el('div', { class: 'quest-progress-row', style: 'width:8rem' });
        var track = UI.el('div', { class: 'progress-track' });
        track.appendChild(UI.el('div', { class: 'progress-fill', style: 'width:' + Math.min(100, Math.max(4, x.minutes / 60 * 10)) + '%' }));
        pct.appendChild(track);
        row.appendChild(pct);
        sideCard.appendChild(row);
      });
    }
    page.appendChild(sideCard);

    /* 图表区 */
    var charts = UI.el('div', { class: 'grid cols-2' });
    charts.appendChild(lineCard(r));
    charts.appendChild(barCard(r));
    charts.appendChild(circleCard(r));
    charts.appendChild(heatCard(r));
    page.appendChild(charts);

    /* 参考 */
    var refCard = UI.el('div', { class: 'glass-card' });
    refCard.appendChild(UI.el('div', { class: 'card-title ui', html: UI.icon('spark', 15) + ' 简单参考（个人记录参考）' }));
    refCard.appendChild(sleepRef(r));
    refCard.appendChild(bucketRef(r));
    page.appendChild(refCard);

    var back = UI.el('div', { class: 'back-os' });
    back.appendChild(UI.el('button', {
      class: 'btn primary', type: 'button',
      html: UI.icon('target', 16) + ' 回到 OS 主线 →',
      onclick: function () { location.hash = '#/mainline'; }
    }));
    page.appendChild(back);

    container.innerHTML = '';
    container.appendChild(page);
  }

  function statCard(label, num, sub, iconName) {
    var card = UI.el('div', { class: 'glass-card' });
    card.appendChild(UI.el('div', { class: 'card-title ui', html: UI.icon(iconName, 15) + ' ' + UI.esc(label) }));
    card.appendChild(UI.el('div', { class: 'stat-num accent', text: num }));
    card.appendChild(UI.el('div', { class: 'stat-label ui', text: sub }));
    return card;
  }

  function lineCard(r) {
    var card = UI.el('div', { class: 'glass-card' });
    card.appendChild(UI.el('div', { class: 'card-title ui', html: UI.icon('moon', 15) + ' 每日睡眠（折线）' }));
    var values = r.daily.map(function (d) { return d.sleep; });
    var hasData = values.some(function (v) { return v != null; });
    if (!hasData) {
      card.appendChild(UI.el('div', { class: 'insufficient ui', text: '继续记录睡眠后才能形成参考' }));
    } else {
      card.innerHTML += svgLine(values, r.daily.map(function (d) { return String(Number(d.date.slice(8))); }));
      card.appendChild(UI.el('div', { class: 'chart-legend ui', html: '<span><span class="dot"></span>睡眠小时（个人记录参考）</span>' }));
    }
    return card;
  }

  function svgLine(values, labels) {
    var W = 560, H = 130, padL = 26, padB = 22, padT = 10;
    var max = Math.max.apply(null, values.filter(function (v) { return v != null; }).concat([1])) * 1.15;
    var step = (W - padL - 12) / Math.max(1, values.length - 1);
    var pts = [];
    var dots = '';
    values.forEach(function (v, i) {
      var x = padL + i * step;
      var y = v == null ? null : H - padB - (v / max) * (H - padB - padT);
      if (y != null) {
        pts.push(x.toFixed(1) + ',' + y.toFixed(1));
        dots += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="3.5" fill="var(--accent)"/>';
      }
    });
    var labelsSvg = '';
    labels.forEach(function (l, i) {
      if (i % 2 === 0 || i === labels.length - 1) {
        labelsSvg += '<text x="' + (padL + i * step) + '" y="' + (H - 6) + '" text-anchor="middle" fill="rgba(255,255,255,0.45)" font-size="10" font-family="system-ui">' + l + '</text>';
      }
    });
    return '<svg class="line-chart" viewBox="0 0 560 140" preserveAspectRatio="none">' +
      '<line x1="' + padL + '" y1="' + (H - padB) + '" x2="' + (W - 10) + '" y2="' + (H - padB) + '" stroke="rgba(255,255,255,0.15)"/>' +
      '<polyline points="' + pts.join(' ') + '" fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>' +
      dots + labelsSvg + '</svg>';
  }

  function barCard(r) {
    var card = UI.el('div', { class: 'glass-card' });
    card.appendChild(UI.el('div', { class: 'card-title ui', html: UI.icon('layers', 15) + ' 每日完成任务（柱状）' }));
    var max = Math.max.apply(null, r.daily.map(function (d) { return d.tasks; }).concat([1]));
    var bars = UI.el('div', { class: 'bars ui' });
    r.daily.forEach(function (d) {
      var h = d.tasks === 0 ? 2 : Math.max(8, Math.round(d.tasks / max * 100));
      var wrap = UI.el('div', { class: 'bar-wrap', title: d.date + ' · ' + d.tasks + ' 个任务' });
      wrap.appendChild(UI.el('div', { class: 'bar' + (d.tasks === 0 ? ' zero' : ''), style: 'height:' + h + '%' }));
      wrap.appendChild(UI.el('div', { class: 'bar-label', text: String(Number(d.date.slice(8))) }));
      bars.appendChild(wrap);
    });
    card.appendChild(bars);
    card.appendChild(UI.el('div', { class: 'chart-legend ui', text: '完成任务数（个人记录参考）' }));
    return card;
  }

  function circleCard(r) {
    var card = UI.el('div', { class: 'glass-card' });
    card.appendChild(UI.el('div', { class: 'card-title ui', html: UI.icon('flame', 15) + ' 运动目标（圆形进度）' }));
    var ringWrap = UI.el('div', { style: 'display:flex;justify-content:center;padding:0.6rem 0' });
    ringWrap.innerHTML = UI.progressRing(r.exercisePct, 110, 9);
    card.appendChild(ringWrap);
    card.appendChild(UI.el('div', { class: 'stat-label ui', style: 'text-align:center', text: '运动 ' + r.exerciseCount + ' / ' + r.exerciseGoal + ' 次（个人记录参考）' }));
    return card;
  }

  function heatCard(r) {
    var card = UI.el('div', { class: 'glass-card' });
    card.appendChild(UI.el('div', { class: 'card-title ui', html: UI.icon('calendar', 15) + ' 习惯热力图（近 28 天记录密度）' }));
    var grid = UI.el('div', { class: 'heatmap ui' });
    ['一', '三', '五', '日'].forEach(function (d) { grid.appendChild(UI.el('div', { class: 'heat-dow', text: d })); });
    r.heatDays.forEach(function (cell) {
      var cls = cell.count === 0 ? '' : cell.count <= 2 ? ' l1' : cell.count <= 4 ? ' l2' : ' l3';
      grid.appendChild(UI.el('div', { class: 'heat-cell' + cls, title: cell.date + ' · ' + cell.count + ' 条记录', text: cell.count ? String(cell.count) : '' }));
    });
    card.appendChild(grid);
    card.appendChild(UI.el('div', { class: 'ref-note ui', text: '颜色越深代表当天记录越多（个人记录参考）' }));
    return card;
  }

  function sleepRef(r) {
    var box = UI.el('div', { style: 'margin-bottom:1rem' });
    box.appendChild(UI.el('div', { class: 'card-title ui', html: UI.icon('moon', 15) + ' 睡眠与任务完成' }));
    if (!r.sleepVsTasks) {
      box.appendChild(UI.el('div', { class: 'insufficient ui', text: '继续记录睡眠与任务后才能形成参考' }));
    } else {
      var ref = r.sleepVsTasks;
      var text = '在记录的 ' + ref.sample + ' 天里，';
      if (ref.highSleep.n && ref.lowSleep.n) {
        text += '睡眠 ≥7h 的日子平均完成 ' + (ref.highSleep.avgTasks == null ? 0 : ref.highSleep.avgTasks.toFixed(1)) + ' 个任务，睡眠 <7h 的日子平均完成 ' + (ref.lowSleep.avgTasks == null ? 0 : ref.lowSleep.avgTasks.toFixed(1)) + ' 个任务。';
      } else if (ref.highSleep.n) {
        text += '目前样本里睡眠 ≥7h 的天数较多（' + ref.highSleep.n + ' 天），平均完成 ' + (ref.highSleep.avgTasks == null ? 0 : ref.highSleep.avgTasks.toFixed(1)) + ' 个任务。';
      } else {
        text += '目前样本里睡眠 <7h 的天数较多（' + ref.lowSleep.n + ' 天）。';
      }
      box.appendChild(UI.el('p', { class: 'ui', style: 'font-size:0.88rem;line-height:1.6;color:rgba(255,255,255,0.8)', text: text }));
    }
    return box;
  }

  function bucketRef(r) {
    var box = UI.el('div', {});
    box.appendChild(UI.el('div', { class: 'card-title ui', html: UI.icon('clock', 15) + ' 不同时间段的任务完成数量' }));
    if (!r.timeBuckets) {
      box.appendChild(UI.el('div', { class: 'insufficient ui', text: '再完成几个任务，就能看到你在哪个时间段更顺（继续记录后才能形成参考）' }));
    } else {
      var max = Math.max.apply(null, Core.TIME_BUCKETS.map(function (b) { return r.timeBuckets[b]; }).concat([1]));
      var bars = UI.el('div', { class: 'buckets-bars ui' });
      Core.TIME_BUCKETS.forEach(function (b) {
        var v = r.timeBuckets[b];
        var wrap = UI.el('div', { class: 'bucket' });
        wrap.appendChild(UI.el('div', { class: 'bar', style: 'height:' + (v === 0 ? 2 : Math.max(8, Math.round(v / max * 100))) + '%', title: b + ' ' + v + ' 个' }));
        wrap.appendChild(UI.el('div', { class: 'lbl', text: b }));
        bars.appendChild(wrap);
      });
      box.appendChild(bars);
      box.appendChild(UI.el('div', { class: 'ref-note ui', text: '个人记录参考：供你了解自己的节奏，不作为评价标准。' }));
    }
    return box;
  }

  function shift(delta) {
    var d = Core.parseISO(view.refISO);
    if (view.kind === 'week') d.setDate(d.getDate() + delta * 7);
    else d.setMonth(d.getMonth() + delta);
    view.refISO = Core.toISO(d);
  }

  global.PagesReview = { render: renderReview };
  if (typeof module !== 'undefined' && module.exports) { module.exports = { PagesReview: renderReview }; }
})(typeof window !== 'undefined' ? window : globalThis);
