/* iRi_DAY Workspace v2 — 应用入口：路由、精力主题、天气、快速记录、数据管理 */
(function (global) {
  'use strict';

  var Core = global.Core;
  var Store = global.Store;
  var UI = global.UI;

  var ROUTES = {
    home: { title: 'iRi_DAY · 我的能量台', hero: true, nav: 'home', render: function (c) { PagesHome.render(c); } },
    today: { title: '今日 · iRi_DAY', hero: false, nav: 'today', render: function (c) { PagesToday.render(c); } },
    schedule: { title: '日程表 · iRi_DAY', hero: false, nav: 'schedule', render: function (c) { PagesSchedule.render(c); } },
    assets: { title: '资产负债 · iRi_DAY', hero: false, nav: 'assets', render: function (c) { PagesAssets.render(c); } },
    mainline: { title: '主线任务 · iRi_DAY', hero: false, nav: 'mainline', render: function (c) { PagesMainline.render(c); } },
    side: { title: '支线任务 · iRi_DAY', hero: false, nav: 'side', render: function (c) { PagesSide.render(c); } },
    project: { title: '项目 · iRi_DAY', hero: false, nav: 'side', render: function (c, p) { PagesProject.render(c, p.id); } },
    notes: { title: '灵感 · iRi_DAY', hero: false, nav: 'notes', render: function (c) { PagesNotes.render(c); } },
    review: { title: '复盘 · iRi_DAY', hero: false, nav: 'review', render: function (c) { PagesReview.render(c); } }
  };

  function parseHash() {
    var h = location.hash || '#/home';
    var parts = h.replace(/^#\//, '').split('/');
    var key = parts[0] || 'home';
    return { key: ROUTES[key] ? key : 'home', params: { id: parts[1] || '' } };
  }

  function render() {
    var route = parseHash();
    var view = document.getElementById('view');
    var hero = document.getElementById('heroSection');
    document.title = ROUTES[route.key].title;
    hero.style.display = ROUTES[route.key].hero ? '' : 'none';
    view.classList.toggle('home', ROUTES[route.key].hero);
    view.innerHTML = '';
    ROUTES[route.key].render(view, route.params);
    document.querySelectorAll('[data-route]').forEach(function (a) {
      a.classList.toggle('active', a.dataset.route === ROUTES[route.key].nav);
    });
    applyLightMode();
    window.scrollTo(0, 0);
  }

  /* ---------- 精力状态 → Hero 视频 + 主题配色 ---------- */
  function applyEnergy(level) {
    var s = Store.getState();
    var meta = Core.ENERGY[level || s.energy.level] || Core.ENERGY.normal;
    /* 同时同步 Hero 与模糊背景视频：仅播放当前状态对应视频，其余暂停，
       避免浏览器对不可见视频节流导致切换后黑屏/不播放 */
    function syncGroup(selector) {
      Array.prototype.slice.call(document.querySelectorAll(selector)).forEach(function (v, i) {
        var on = i === meta.video;
        v.classList.toggle('active', on);
        if (on) {
          var p = v.play();
          if (p && p.catch) p.catch(function () { /* 数据未就绪时静默，稍后由 canplay 再触发 */ });
          if (!v._autoplayBound && v.addEventListener) {
            v._autoplayBound = true;
            v.addEventListener('canplay', function () {
              if (v.classList.contains('active') && v.paused) {
                var pp = v.play();
                if (pp && pp.catch) pp.catch(function () {});
              }
            });
          }
        } else if (!v.paused) {
          v.pause();
        }
      });
    }
    syncGroup('.video-layer video');
    syncGroup('.bg-blur video');
    document.getElementById('heroContent').classList.toggle('dark', meta.theme === 'tired');
    document.body.classList.remove('theme-energetic', 'theme-normal', 'theme-tired', 'theme-rest');
    document.body.classList.add('theme-' + meta.theme);
    syncLayers();
  }

  /* 按当前页面决定播放哪一层：首页播 Hero，工作台页播模糊背景；低负担模式全部暂停 */
  function setLayerPlayback(selector, enabled) {
    Array.prototype.slice.call(document.querySelectorAll(selector)).forEach(function (v) {
      var on = enabled && v.classList.contains('active');
      if (on) {
        var p = v.play();
        if (p && p.catch) p.catch(function () {});
      } else if (!v.paused) {
        v.pause();
      }
    });
  }

  function syncLayers() {
    if (Store.getState().settings.lightMode) {
      setLayerPlayback('.video-layer video', false);
      setLayerPlayback('.bg-blur video', false);
      return;
    }
    var home = ROUTES[parseHash().key].hero;
    setLayerPlayback('.video-layer video', home);
    setLayerPlayback('.bg-blur video', !home);
  }

  function applyLightMode() {
    var lm = !!Store.getState().settings.lightMode;
    document.body.classList.toggle('light-mode', lm);
    syncLayers();
  }

  function ensureEnergyFresh() {
    var s = Store.getState();
    if (!s.energy.date || s.energy.date !== Core.todayISO()) {
      Store.setEnergy(s.energy.level || 'normal');
    }
    if (global.__preEnergy && Core.ENERGY[global.__preEnergy]) {
      Store.setEnergy(global.__preEnergy);
    }
    applyEnergy();
  }

  /* ---------- 天气 ---------- */
  var WEATHER_CODES = [
    [0, '晴'], [[1, 2], '多云'], [3, '阴'], [[45, 48], '雾'],
    [[51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82], '雨'],
    [[71, 73, 75, 77, 85, 86], '雪'], [[95, 96, 99], '雷雨']
  ];

  function weatherLabel(code) {
    for (var i = 0; i < WEATHER_CODES.length; i++) {
      var item = WEATHER_CODES[i];
      var codes = Array.isArray(item[0]) ? item[0] : [item[0]];
      if (codes.indexOf(code) !== -1) return item[1];
    }
    return '多云';
  }

  function initWeather() {
    var fallback = function () {
      global.__weatherText = '天气暂不可用';
      if (PagesHome.renderHero) PagesHome.renderHero();
    };
    if (!navigator.geolocation) { fallback(); return; }
    navigator.geolocation.getCurrentPosition(function (pos) {
      var lat = pos.coords.latitude.toFixed(2);
      var lon = pos.coords.longitude.toFixed(2);
      fetch('https://api.open-meteo.com/v1/forecast?latitude=' + lat + '&longitude=' + lon +
        '&current_weather=true&hourly=temperature_2m,weathercode&forecast_days=1')
        .then(function (res) { return res.json(); })
        .then(function (data) {
          if (data && data.current_weather) {
            var t = Math.round(data.current_weather.temperature);
            global.__weatherText = weatherLabel(data.current_weather.weathercode) + ' ' + t + '°C';
          } else {
            global.__weatherText = '天气暂不可用';
          }
          if (PagesHome.renderHero) PagesHome.renderHero();
        })
        .catch(fallback);
    }, fallback, { timeout: 6000, maximumAge: 600000 });
  }

  /* ---------- Hero ---------- */
  function initHero() {
    document.getElementById('enterWorkspace').addEventListener('click', function () {
      var ws = document.getElementById('workspace');
      if (ws) ws.scrollIntoView({ behavior: 'smooth' });
    });
    document.getElementById('navGetStarted').addEventListener('click', function () { location.hash = '#/today'; });
  }

  /* ---------- 歌单播放器 ---------- */
  /* ---------- 快速记录 FAB ---------- */
  function initFab() {
    document.getElementById('fabQuick').addEventListener('click', function () {
      QuickRecord.open(null, function () { render(); });
    });
  }

  /* ---------- 移动端菜单 ---------- */
  function initMenu() {
    var btn = document.getElementById('menuBtn');
    var overlay = document.getElementById('menuOverlay');
    var open = false;
    function set(flag) {
      open = flag;
      btn.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.setAttribute('aria-label', open ? '关闭菜单' : '打开菜单');
      overlay.classList.toggle('open', open);
      overlay.setAttribute('aria-hidden', open ? 'false' : 'true');
    }
    btn.addEventListener('click', function () { set(!open); });
    Array.prototype.slice.call(overlay.querySelectorAll('a')).forEach(function (a) {
      a.addEventListener('click', function () { set(false); });
    });
    document.getElementById('menuDataBtn').addEventListener('click', function () { set(false); openDataModal(); });
  }

  /* ---------- 全局计时器 ---------- */
  function initTimerChip() {
    var chip = document.getElementById('timerChip');
    var pulse, titleSpan, timeSpan, stopBtn;

    function build() {
      chip.innerHTML = '';
      pulse = UI.el('span', { class: 'pulse' });
      titleSpan = UI.el('span', { style: 'max-width:180px;overflow:hidden;text-overflow:ellipsis' });
      timeSpan = UI.el('span', { style: 'font-variant-numeric:tabular-nums' });
      stopBtn = UI.el('button', { type: 'button', text: '停止' });
      chip.appendChild(pulse);
      chip.appendChild(titleSpan);
      chip.appendChild(timeSpan);
      chip.appendChild(stopBtn);
      stopBtn.addEventListener('click', function () {
        var res = Store.stopTimer();
        UI.toast(res ? '已停止计时，记录 ' + Core.fmtMinutes(res.minutes) : '计时已停止', 'gold');
        sync(true);
        render();
      });
    }

    function sync(force) {
      var info = Store.activeTimerInfo();
      if (!info) { chip.hidden = true; return; }
      if (force || chip.dataset.task !== info.taskId) {
        chip.hidden = false;
        chip.dataset.task = info.taskId;
        build();
        titleSpan.textContent = '计时 · ' + info.title;
      } else {
        chip.hidden = false;
      }
      timeSpan.textContent = TaskActions.fmtElapsed(info.startedAt);
    }

    sync(true);
    setInterval(function () { sync(false); }, 1000);
  }

  /* ---------- 数据与设置 ---------- */
  function openDataModal() {
    var lm = !!Store.getState().settings.lightMode;
    var modal = UI.openModal({
      title: '数据与设置',
      body: '<p>所有数据保存在本机浏览器 localStorage 中。</p><p>建议定期导出备份，或在不同设备间迁移。</p>',
      cancelText: '关闭',
      actions: [
        { label: '导出 JSON', class: 'primary', onclick: function () { exportData(); } },
        { label: '导入 JSON', onclick: function () { document.getElementById('importFile').click(); } },
        {
          label: lm ? '低负担模式：开' : '低负担模式：关',
          onclick: function () {
            modal.close();
            Store.updateSettings({ lightMode: !lm });
            applyLightMode();
            UI.toast(lm ? '已退出低负担模式' : '低负担模式已开启（暂停背景视频、降低动效）', 'gold');
            openDataModal();
          }
        },
        { label: '重置数据', class: 'danger', onclick: function () { resetData(modal); } }
      ]
    });
    return modal;
  }

  function exportData() {
    var json = Store.exportJSON();
    var blob = new Blob([json], { type: 'application/json' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'iRi_DAY-backup-' + Core.todayISO() + '.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1200);
    UI.toast('备份已导出', 'success');
  }

  function initImport() {
    var fileInput = document.getElementById('importFile');
    fileInput.addEventListener('change', function () {
      var file = fileInput.files && fileInput.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        var text = String(reader.result || '');
        UI.formModal({
          title: '导入数据',
          fields: [{
            name: 'mode', label: '导入方式', type: 'select',
            options: [
              { value: 'merge', label: '合并（保留现有数据，按 ID 覆盖冲突项）' },
              { value: 'replace', label: '覆盖（清空并替换为备份内容）' }
            ],
            value: 'merge'
          }],
          submitText: '导入'
        }).then(function (values) {
          if (!values) return;
          var res = Store.importJSON(text, values.mode);
          if (res.ok) UI.toast(res.message, 'success');
          else UI.toast('导入失败：' + (res.errors || ['未知错误']).join('；'), 'error');
          render();
          applyEnergy();
        });
      };
      reader.readAsText(file);
      fileInput.value = '';
    });
  }

  function resetData(modal) {
    UI.confirmModal('确定重置所有数据？当前任务、记录、资产与灵感都会被清空，且无法恢复。建议先导出备份。', {
      title: '重置数据', okText: '全部清空', danger: true
    }).then(function (yes) {
      if (!yes) return;
      Store.reset();
      modal.close();
      location.hash = '#/home';
      render();
      applyEnergy();
      UI.toast('数据已重置', 'success');
    });
  }

  /* ---------- 键盘 ---------- */
  function initKeys() {
    window.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        var overlay = document.getElementById('menuOverlay');
        if (overlay.classList.contains('open')) {
          document.getElementById('menuBtn').click();
          return;
        }
        var modal = document.querySelector('.modal-overlay[data-modal]');
        if (modal) modal.remove();
      }
    });
  }

  function init() {
    ensureEnergyFresh();
    applyLightMode();
    initHero();
    initMenu();
    initTimerChip();
    initImport();
    initFab();
    initKeys();
    initWeather();
    document.getElementById('settingsBtn').addEventListener('click', openDataModal);
    window.addEventListener('hashchange', render);
    if (!location.hash) location.hash = '#/home';
    render();
  }

  /* 测试接口 */
  global.__iRi_DAY = {
    Core: Core, Store: Store, UI: UI, TaskActions: TaskActions, QuickRecord: QuickRecord,
    render: render, applyEnergy: applyEnergy,
    exportJSON: function () { return Store.exportJSON(); },
    importJSON: function (text, mode) { return Store.importJSON(text, mode); }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})(typeof window !== 'undefined' ? window : globalThis);
