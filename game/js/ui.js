/* OBJECT SLAP BATTLE — UI: router, screens, shop, chat, achievements, HUD */
(function () {
  var OB = window.OB;
  var UI = (OB.UI = {});
  var P = OB.Profile;
  var $ = OB.$, $$ = OB.$$;
  var current = 's-title';
  var stack = [];

  /* ================================================================ ROUTER */
  UI.show = function (id, opts) {
    opts = opts || {};
    if (current === id && !opts.force) return;
    var prev = $('#' + current);
    if (prev) prev.classList.remove('active');
    var next = $('#' + id);
    if (!next) return;
    next.classList.add('active');
    if (!opts.replace && current !== id) stack.push(current);
    current = id;
    if (id !== 's-battle') $('#gl').style.opacity = id === 's-versus' ? '1' : '1';
    var scrolls = $$('#' + id + ' .scroll-area, #' + id + ' .chat-list, #' + id + ' .create-body');
    scrolls.forEach(function (s) { s.scrollTop = 0; });
    UI.refreshHeader();
    var fn = onShow[id];
    if (fn) fn(opts);
  };
  UI.current = function () { return current; };
  UI.back = function () {
    var prev = stack.pop();
    UI.show(prev && prev !== current ? prev : 's-menu', { replace: true });
  };

  UI.toast = function (text, cls) {
    var root = $('#toasts');
    var t = OB.el('div', 'toast ' + (cls || ''), text);
    root.appendChild(t);
    setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 2600);
    return t;
  };

  UI.modal = function (cfg) {
    var root = $('#modal-root');
    root.classList.remove('hidden');
    var btnHtml = '';
    (cfg.buttons || [{ label: 'ОК', cls: 'btn-primary' }]).forEach(function (b, i) {
      btnHtml += '<button class="btn ' + (b.cls || '') + '" data-i="' + i + '">' + OB.esc(b.label) + '</button>';
    });
    root.innerHTML = '<div class="modal"><h2>' + (cfg.title || '') + '</h2>' +
      '<div class="modal-content">' + (cfg.html || '') + '</div>' +
      '<div class="modal-actions">' + btnHtml + '</div></div>';
    $$('#modal-root .modal-actions .btn').forEach(function (btn) {
      OB.on(btn, 'click', function () {
        var i = parseInt(btn.getAttribute('data-i'), 10);
        var b = (cfg.buttons || [])[i];
        UI.closeModal();
        OB.Audio.sfx('click');
        if (b && b.onClick) b.onClick();
      });
    });
    OB.Audio.sfx('pop');
  };
  UI.closeModal = function () {
    var root = $('#modal-root');
    root.classList.add('hidden');
    root.innerHTML = '';
  };

  /* =============================================================== HELPERS */
  var RARITY_VAR = { common: '--r-common', uncommon: '--r-uncommon', rare: '--r-rare', epic: '--r-epic', legendary: '--r-legendary', mythic: '--r-mythic', secret: '--r-secret' };
  function rarityColor(r) { return OB.RARITY[r] ? OB.RARITY[r].color : '#b8c2d6'; }

  function rarityBadge(r) {
    if (!r) return '';
    var R = OB.RARITY[r];
    return '<span class="rarity-badge" style="background:' + R.color + '22;color:' + R.color + ';border:1px solid ' + R.color + '55">' + R.name + '</span>';
  }

  function abilityPills(ids) {
    if (!ids || !ids.length) return '<span class="ability-pill">без способностей</span>';
    return ids.map(function (id) {
      var a = OB.ABILITIES[id];
      if (!a) return '';
      return '<span class="ability-pill" title="' + OB.esc(a.desc) + '">' + a.icon + ' ' + a.name + '</span>';
    }).join('');
  }

  UI.itemCard = function (spec, opts) {
    opts = opts || {};
    var bd = spec.breakdown || {};
    var bdHtml = Object.keys(bd).map(function (k) {
      var v = bd[k], max = k === 'Оригинальность' ? 260 : k === 'Внешний вид' ? 220 : k === 'Редкость' ? 180 : k === 'Способности' ? 200 : 140;
      var pct = Math.min(100, Math.round(v / max * 100));
      return '<div class="bd-row"><span class="lab">' + k + '</span><span class="bar"><span class="fill" style="width:' + pct + '%"></span></span><span class="val">' + Math.round(v) + '</span></div>';
    }).join('');
    var col = rarityColor(spec.rarity);
    return '<div class="item-card">' +
      '<div class="rarity-glow" style="background:radial-gradient(circle at 80% 0%, ' + col + ', transparent 70%)"></div>' +
      '<div class="item-card-head">' +
      '<div><div class="item-name">' + OB.esc(spec.name) + '</div>' +
      '<div class="item-arch">' + OB.esc(spec.arch ? spec.arch.key : '') + ' • ' + rarityBadge(spec.rarity) + '</div></div>' +
      '<div class="rating-big"><div class="num">' + spec.rating + '</div><div class="lbl">крутость</div></div>' +
      '</div>' +
      (opts.showBreakdown !== false ? '<div class="breakdown">' + bdHtml + '</div>' : '') +
      '<div class="abilities-row">' + abilityPills(spec.abilities) + '</div>' +
      '</div>';
  };

  UI.refreshHeader = function () {
    var d = P.data;
    var xp = P.xpProgress();
    var ids = { '#menu-coins': d.coins, '#create-coins': d.coins, '#modes-coins': d.coins, '#shop-coins': d.coins, '#collection-coins': d.coins, '#ach-coins': d.coins };
    Object.keys(ids).forEach(function (sel) {
      var e = $(sel);
      if (e) e.textContent = OB.fmt(ids[sel]);
    });
    var lvl = $('#menu-level');
    if (lvl) lvl.textContent = 'Уровень ' + d.level;
    var xpEl = $('#menu-xp');
    if (xpEl) xpEl.style.width = Math.round(xp.ratio * 100) + '%';
    var sc = $('#secrets-count');
    if (sc) sc.textContent = d.secrets.length;
    var ml = $('#menu-mode-label');
    if (ml) {
      var m = OB.modeByKey(d.settings.mode);
      var df = OB.DIFFICULTY[d.settings.difficulty];
      ml.textContent = m.name + ' • ' + df.name;
    }
    var dchip = $('#chip-difficulty');
    if (dchip) { var df2 = OB.DIFFICULTY[d.settings.difficulty]; dchip.innerHTML = df2.icon + ' ' + df2.name; }
    var achip = $('#chip-arena');
    if (achip) achip.innerHTML = '🏟️ ' + OB.arenaByKey(d.equipped.arena).name;
    var dailyChip = $('#chip-daily .dot');
    if (dailyChip) dailyChip.style.display = P.canClaimDaily() ? 'block' : 'none';
    var ac = $('#ach-counter');
    if (ac) ac.textContent = '(' + d.achievements.length + '/' + OB.ACHIEVEMENTS.length + ')';

    /* menu stat strip */
    var wins = $('#stat-wins');
    if (wins) wins.textContent = d.wins;
    var fights = $('#stat-fights');
    if (fights) fights.textContent = d.wins + d.losses;
    var rec = $('#stat-coolest');
    if (rec) {
      var best = 0;
      (d.history || []).forEach(function (c) { if ((c.rating || 0) > best) best = c.rating; });
      rec.textContent = best ? best : '—';
    }
    var sec = $('#stat-secrets');
    if (sec) sec.textContent = d.secrets.length;
    UI.rotateTip();
  };

  var TIPS = [
    'Совет: длинные и смешные названия дают больше крутости.',
    'Совет: уклонение (L) даёт кадры неуязвимости — спасает от комбо.',
    'Совет: блок (Shift) снижает урон, но тратит энергию.',
    'Совет: серия из 3 пощёчин подряд — это КОМБО и бонусный урон.',
    'Совет: в воздухе пощёчина бьёт сильнее — прыжок + удар.',
    'Совет: ЛОЛ в чате иногда намекает на секреты. Читай внимательно.',
    'Совет: контратака сразу после уклона бьёт на 30% сильнее.',
    'Совет: скин меняет внешний вид, но крутость — от названия.',
    'Совет: режим «Королевская битва» — 4 врага и только один победитель.',
    'Совет: ежедневная награда растёт к 7-му дню. Не пропускай.'
  ];
  var tipIdx = 0;
  UI.bootQuote = function () {
    var el = document.getElementById('title-quote');
    if (!el) return;
    var pool = ['«Я тут главный тролль. Начинай уже.»', '«Твой холодильник уже боится.»',
      '«Пощёчина — лучший аргумент.»', '«Я видел, как унитаз победил тостер.»'];
    el.textContent = pool[Math.floor(Math.random() * pool.length)];
  };

  UI.rotateTip = function () {
    var el = $('#menu-tip');
    if (!el) return;
    tipIdx = (tipIdx + 1) % TIPS.length;
    el.textContent = TIPS[tipIdx];
  };

  /* ================================================================= MENU */
  function initMenu() {
    OB.on($('#btn-start'), 'click', function () {
      OB.Audio.init();
      OB.Audio.sfx('click');
      UI.show('s-menu');
      if (!P.data.seenIntro) {
        P.data.seenIntro = true;
        P.save();
        setTimeout(function () {
          UI.modal({
            title: 'ЛОЛ на связи',
            html: '<div class="loot-reveal">😼</div><p>' + OB.esc(OB.LOL.choose('greet', { nick: OB.LOL.nick() })) +
              '<br><br><span class="muted">Создай любой предмет, дай ему лицо и руки — и отправь драться. Побеждает тот, кто круче... но кнопки тоже важны.</span></p>',
            buttons: [{ label: 'Ладно, погнали', cls: 'btn-primary' }]
          });
        }, 420);
      }
    });

    OB.on($('#btn-play'), 'click', function () { OB.Audio.sfx('click'); OB.App.playCurrent(); });
    OB.on($('#btn-create'), 'click', function () { OB.Audio.sfx('click'); UI.show('s-create'); });
    OB.on($('#btn-shop'), 'click', function () { OB.Audio.sfx('click'); UI.show('s-shop'); });
    OB.on($('#btn-collection'), 'click', function () { OB.Audio.sfx('click'); UI.show('s-collection'); });
    OB.on($('#btn-achievements'), 'click', function () { OB.Audio.sfx('click'); UI.show('s-achievements'); });
    OB.on($('#btn-chat'), 'click', function () { OB.Audio.sfx('click'); UI.show('s-chat'); });
    OB.on($('#btn-modes'), 'click', function () { OB.Audio.sfx('click'); UI.show('s-modes'); });
    OB.on($('#btn-settings-quick'), 'click', function () { OB.Audio.sfx('click'); UI.show('s-settings'); });
    OB.on($('#chip-difficulty'), 'click', function () { UI.show('s-modes'); });
    OB.on($('#chip-arena'), 'click', function () { arenaPicker(); });
    OB.on($('#chip-daily'), 'click', function () { claimDaily(); });

    $$('[data-back]').forEach(function (b) {
      OB.on(b, 'click', function () { OB.Audio.sfx('click'); UI.show(b.getAttribute('data-back'), { replace: true }); });
    });

    /* LOL sprite clicking secret */
    ['#lol-sprite-menu', '#lol-sprite-title'].forEach(function (sel) {
      var el = $(sel);
      if (!el) return;
      OB.on(el, 'click', function () {
        P.data.stats.lolClicks++;
        OB.Audio.sfx('lol', 1 + Math.random() * 0.4);
        P.save();
        var n = P.data.stats.lolClicks;
        var lines = ['Ты чего меня тыкаешь?', 'Ещё раз тронешь — обижусь.', 'Прекрати. Я не кнопка.', 'Ладно, ладно. Что тебе?',
          'Ты явно скучаешь. Это уже 5 раз.', 'Меня уже тошнит от тебя.', 'ВСЁ. ХВАТИТ. Ты нашёл секрет, зануда.'];
        UI.toast('😼 ' + (lines[Math.min(n - 1, lines.length - 1)]), 'gold');
        if (n >= 7 && !P.hasAch('lol_7_clicks')) {
          P.data.flags.lolClicks = true;
          var un = P.checkAchievements();
          un.forEach(function (a) { UI.toast('🏅 ' + a.name + ' (+' + a.reward + ' 🪙)', 'good'); });
          P.addCoins(0);
          UI.refreshHeader();
        }
      });
    });
  }

  function arenaPicker() {
    var d = P.data;
    var html = '<div class="shop-grid">' + OB.ARENAS.map(function (a) {
      var owned = P.hasArena(a.key);
      return '<div class="shop-item ' + (d.equipped.arena === a.key ? 'equipped' : '') + '" data-arena="' + a.key + '">' +
        '<span class="rarity-stripe" style="background:' + (owned ? '#5ee36b' : '#666') + '"></span>' +
        '<div class="si-icon">🏟️</div><div class="si-name">' + OB.esc(a.name) + '</div>' +
        '<div class="si-desc">' + OB.esc(a.desc) + '</div>' +
        '<div class="state-tag">' + (owned ? (d.equipped.arena === a.key ? 'выбрана' : 'доступна') : 'закрыта') + '</div></div>';
    }).join('') + '</div>';
    UI.modal({ title: 'Выбор арены', html: html, buttons: [{ label: 'Закрыть' }] });
    $$('#modal-root [data-arena]').forEach(function (el) {
      OB.on(el, 'click', function () {
        var key = el.getAttribute('data-arena');
        if (!P.hasArena(key)) { UI.toast('Арена ещё не открыта — купи её в магазине', 'bad'); return; }
        P.data.equipped.arena = key;
        P.save();
        UI.closeModal();
        UI.refreshHeader();
        UI.toast('Арена выбрана: ' + OB.arenaByKey(key).name, 'good');
      });
    });
  }

  function claimDaily() {
    if (!P.canClaimDaily()) { UI.toast('Сегодня уже получено. Возвращайся завтра!', 'bad'); return; }
    var amt = P.claimDaily();
    OB.Audio.sfx('coin');
    UI.refreshHeader();
    UI.modal({
      title: 'Ежедневная награда',
      html: '<div class="loot-reveal">🎁</div><div class="loot-name">+' + amt + ' 🪙</div><p>День ' + (P.data.daily.day) + ' из 7. Не пропускай — на 7-й день дают больше.</p>',
      buttons: [{ label: 'Спасибо, ЛОЛ', cls: 'btn-primary' }]
    });
  }

  /* =============================================================== CREATE */
  var QUICK = ['Холодильник', 'Картошка', 'Унитаз', 'Арбуз', 'Телефон', 'Диван', 'Микроволновка', 'Компьютер', 'Носок', 'Тапок', 'Пельмень', 'Котлета Хаоса'];

  function initCreate() {
    var input = $('#item-input');
    var tags = $('#quick-tags');
    QUICK.forEach(function (q) {
      var b = OB.el('button', 'chip', OB.esc(q));
      OB.on(b, 'click', function () { input.value = q; makeItem(q); });
      tags.appendChild(b);
    });
    OB.on($('#btn-make'), 'click', function () { makeItem(input.value); });
    OB.on(input, 'keydown', function (e) { if (e.key === 'Enter') makeItem(input.value); });
    OB.on($('#btn-reroll'), 'click', function () {
      var n = OB.pick(OB.BOT_NOUNS);
      input.value = n;
      makeItem(n);
    });
    OB.on($('#btn-fight-now'), 'click', function () {
      OB.Audio.sfx('click');
      OB.App.playCurrent();
    });
  }

  function makeItem(name) {
    name = String(name || '').trim();
    if (!name) { UI.toast('Напиши название предмета!', 'bad'); OB.Audio.sfx('deny'); return; }
    OB.Audio.sfx('pop');
    var spec = OB.makeSpec(name, { isPlayer: true, cosmetics: OB.cosmeticsFromProfile(P.data) });
    OB.App.playerSpec = spec;
    P.addCreatedItem(spec);
    var res = $('#create-result');
    res.innerHTML = UI.itemCard(spec);
    $('#create-actions').style.display = 'flex';
    /* LOL review */
    var lolBox = $('#create-lol');
    lolBox.classList.add('show');
    lolBox.innerHTML = '<b>ЛОЛ:</b> ' + OB.esc(OB.LOL.reactCreated({ name: spec.name, rating: spec.rating, nick: OB.LOL.nick() }));
    OB.Audio.sfx('lol', 1);
    /* secret names */
    var secret = OB.SECRET_NAMES[OB.lower(name)];
    if (secret) {
      P.findSecret(OB.lower(name));
      P.data.flags.nameSecret = true;
      P.save();
      var un = P.checkAchievements();
      un.forEach(function (a) { UI.toast('🏅 ' + a.name + ' (+' + a.reward + ' 🪙)', 'good'); });
      if (secret.type === 'fightLol') {
        P.data.flags.lolFight = true;
        P.save();
        UI.modal({
          title: 'ТЫ ВЫЗВАЛ ЛОЛА',
          html: '<div class="loot-reveal">😼</div><p>ЛОЛ: «Серьёзно? Ты создал МЕНЯ? Ладно. Но я буду драться в полную силу — то есть очень лениво.»</p>',
          buttons: [
            { label: 'Драться с ЛОЛом!', cls: 'btn-primary', onClick: function () { OB.App.startLolBattle(); } },
            { label: 'Я передумал' }
          ]
        });
      } else {
        UI.modal({
          title: secret.title,
          html: '<div class="loot-reveal">✨</div><p>' + OB.esc(secret.desc) + '<br><br><span class="muted">Секрет найден! Оценка крутости поднята.</span></p>',
          buttons: [{ label: 'Круто!', cls: 'btn-primary' }]
        });
      }
      res.innerHTML = UI.itemCard(spec);
    }
    if (spec.rating >= 1000) UI.toast('ИДЕАЛЬНАЯ ОЦЕНКА 1000!', 'gold');
  }

  function renderHistory() {
    var h = P.data.history || [];
    var el = $('#history-list');
    if (!el) return;
    if (!h.length) { el.innerHTML = '<div class="history-item"><span>Пока пусто. Создай первый предмет!</span></div>'; return; }
    el.innerHTML = h.slice(0, 12).map(function (it) {
      return '<div class="history-item" data-name="' + OB.esc(it.name) + '"><b>' + OB.esc(it.name) + '</b>' +
        '<span class="cr">' + it.rating + '</span></div>';
    }).join('');
    $$('#history-list .history-item').forEach(function (row) {
      OB.on(row, 'click', function () {
        var n = row.getAttribute('data-name');
        if (n) { $('#item-input').value = n; makeItem(n); }
      });
    });
  }

  /* ================================================================ MODES */
  function initModes() { }

  function renderModes() {
    var grid = $('#mode-grid');
    grid.innerHTML = OB.MODES.map(function (m) {
      return '<button class="mode-card ' + (P.data.settings.mode === m.key ? 'selected' : '') + '" data-mode="' + m.key + '">' +
        '<span class="mi">' + m.icon + '</span><b>' + OB.esc(m.name) + '</b><i>' + OB.esc(m.desc) + '</i></button>';
    }).join('');
    $$('#mode-grid .mode-card').forEach(function (c) {
      OB.on(c, 'click', function () {
        P.data.settings.mode = c.getAttribute('data-mode');
        P.save();
        OB.Audio.sfx('click');
        renderModes(); UI.refreshHeader();
        var m = OB.modeByKey(P.data.settings.mode);
        UI.toast('Режим: ' + m.name, 'good');
      });
    });
    var dg = $('#diff-grid');
    dg.innerHTML = OB.DIFF_ORDER.map(function (k) {
      var d = OB.DIFFICULTY[k];
      return '<button class="diff-card ' + (P.data.settings.difficulty === k ? 'selected' : '') + '" data-diff="' + k + '" style="border-left:4px solid ' + d.color + '">' +
        '<span class="di">' + d.icon + '</span><span><b>' + OB.esc(d.name) + '</b><i>' + OB.esc(d.desc) + '</i></span></button>';
    }).join('');
    $$('#diff-grid .diff-card').forEach(function (c) {
      OB.on(c, 'click', function () {
        P.data.settings.difficulty = c.getAttribute('data-diff');
        P.save();
        OB.Audio.sfx('click');
        renderModes(); UI.refreshHeader();
        UI.toast('Сложность: ' + OB.DIFFICULTY[P.data.settings.difficulty].name, 'good');
      });
    });
  }

  /* =============================================================== VERSUS */
  UI.renderVersus = function (setup) {
    $('#versus-title').textContent = setup.label || 'ПОДГОТОВКА К БОЮ';
    $('#versus-player').innerHTML = UI.itemCard(setup.playerSpec);
    var enemies = setup.enemySpecs;
    var eHtml = UI.itemCard(enemies[0]);
    if (enemies.length > 1) {
      eHtml += '<div class="history-item" style="margin-top:8px"><span>И ещё ' + (enemies.length - 1) + ' противник(а)</span><span class="cr">👑</span></div>';
    }
    $('#versus-enemy').innerHTML = eHtml;
    var a = OB.arenaByKey(setup.arenaKey);
    $('#vs-arena').innerHTML = '🏟️<br>' + OB.esc(a.name);
    $('#versus-lol').innerHTML = '<b>ЛОЛ:</b> ' + OB.esc(OB.LOL.review(setup.playerSpec));
    UI.show('s-versus');
  };

  /* ================================================================== HUD */
  var hudEls = {};
  function cacheHud() {
    hudEls = {
      pName: $('#hud-p-name'), pRating: $('#hud-p-rating'), pHp: $('#hud-p-hp'), pLag: $('#hud-p-lag'),
      pEnergy: $('#hud-p-energy'), pAbil: $('#hud-p-abilities'),
      eName: $('#hud-e-name'), eRating: $('#hud-e-rating'), eHp: $('#hud-e-hp'), eLag: $('#hud-e-lag'),
      eEnergy: $('#hud-e-energy'), eAbil: $('#hud-e-abilities'),
      timer: $('#hud-timer'), mode: $('#hud-mode'), extra: $('#hud-extra'),
      combo: $('#combo-display'), announce: $('#announce'), bubble: $('#lol-bubble')
    };
  }

  UI.setHudNames = function (setup) {
    cacheHud();
    hudEls.pName.textContent = setup.playerSpec.name;
    hudEls.pRating.textContent = setup.playerSpec.rating;
    hudEls.pAbil.innerHTML = (setup.playerSpec.abilities || []).map(function (a) { return OB.ABILITIES[a] ? OB.ABILITIES[a].icon : ''; }).join('');
    var e = setup.enemySpecs[0];
    hudEls.eName.textContent = e.name;
    hudEls.eRating.textContent = e.rating;
    hudEls.eAbil.innerHTML = (e.abilities || []).map(function (a) { return OB.ABILITIES[a] ? OB.ABILITIES[a].icon : ''; }).join('');
    hudEls.mode.textContent = (setup.label || '') + ' • побед: ' + P.data.wins;
    hudEls.pHp.style.width = '100%'; hudEls.eHp.style.width = '100%';
    hudEls.pLag.style.width = '100%'; hudEls.eLag.style.width = '100%';
    hudEls.pEnergy.style.width = '0%'; hudEls.eEnergy.style.width = '0%';
    hudEls.combo.classList.remove('show');
    hudEls.bubble.classList.remove('show');
    hudEls.extra.innerHTML = '';
  };

  UI.setHud = function (st) {
    if (!hudEls.pHp) cacheHud();
    hudEls.pHp.style.width = Math.max(0, st.playerHp * 100) + '%';
    hudEls.pLag.style.width = Math.max(0, st.playerHp * 100) + '%';
    hudEls.pHp.classList.toggle('low', st.playerHp < 0.28);
    hudEls.pEnergy.style.width = st.playerEnergy + '%';
    hudEls.timer.textContent = Math.ceil(st.timeLeft);
    hudEls.timer.style.color = st.timeLeft < 15 ? '#ff3d81' : '#f4eefc';
    if (st.enemies && st.enemies[0]) {
      var e = st.enemies[0];
      hudEls.eHp.style.width = Math.max(0, e.ratio * 100) + '%';
      hudEls.eLag.style.width = Math.max(0, e.ratio * 100) + '%';
      hudEls.eHp.classList.toggle('low', e.ratio < 0.28);
      hudEls.eName.textContent = e.name;
    }
    if (st.enemies && st.enemies.length > 1) {
      hudEls.extra.innerHTML = st.enemies.slice(1).map(function (e) {
        return '<div class="extra-enemy"><span>' + OB.esc(e.name) + '</span><span class="bar"><span class="fill" style="width:' + Math.max(0, e.ratio * 100) + '%"></span></span></div>';
      }).join('');
    } else if (hudEls.extra.innerHTML) {
      hudEls.extra.innerHTML = '';
    }
    var sp = $('#btn-special');
    if (sp) sp.classList.toggle('ready', st.playerEnergy >= 100);
    if (st.combo >= 2) {
      hudEls.combo.textContent = 'x' + st.combo + ' КОМБО';
      hudEls.combo.classList.add('show');
    } else {
      hudEls.combo.classList.remove('show');
    }
  };

  UI.announce = function (text, color) {
    var a = $('#announce');
    if (!a) return;
    a.textContent = text;
    a.style.color = color || '#fff';
    a.classList.add('show');
    clearTimeout(a._t);
    a._t = setTimeout(function () { a.classList.remove('show'); }, 1700);
  };

  UI.lolSay = function (text) {
    var b = $('#lol-bubble');
    if (!b) return;
    b.innerHTML = '<b>ЛОЛ:</b> ' + OB.esc(text);
    b.classList.add('show');
    clearTimeout(b._t);
    b._t = setTimeout(function () { b.classList.remove('show'); }, 4200);
  };

  /* =============================================================== RESULT */
  UI.renderResult = function (data) {
    var res = data.result;
    var title = $('#result-title');
    title.textContent = res.won ? 'ПОБЕДА!' : 'ПОРАЖЕНИЕ';
    title.className = 'result-title ' + (res.won ? 'win' : 'lose');
    $('#result-sub').textContent = data.sessionMessage || (res.won ? 'Твой предмет оказался круче. Сегодня.' : 'Ну... бывает. Почти всегда.');
    var st = res.stats;
    $('#result-stats').innerHTML =
      '<div class="stat-box"><b>' + st.hits + '</b><span>попаданий</span></div>' +
      '<div class="stat-box"><b>' + st.slaps + '</b><span>пощёчин</span></div>' +
      '<div class="stat-box"><b>x' + st.maxCombo + '</b><span>макс. комбо</span></div>' +
      '<div class="stat-box"><b>' + st.dodges + '</b><span>уклонений</span></div>';
    var rewardHtml = '+' + data.rewards.coins + ' 🪙 • +' + Math.round(data.rewards.xp) + ' XP';
    if (data.rewards.leveled) rewardHtml += ' • НОВЫЙ УРОВЕНЬ!';
    $('#result-rewards').innerHTML = rewardHtml;

    var actions = $('#result-actions');
    actions.innerHTML = '';
    if (data.canContinue) {
      var b1 = OB.el('button', 'btn btn-primary', 'ДАЛЬШЕ →');
      OB.on(b1, 'click', function () { OB.Audio.sfx('click'); OB.App.nextSession(); });
      actions.appendChild(b1);
    }
    var b2 = OB.el('button', 'btn btn-primary', 'ИГРАТЬ СНОВА');
    OB.on(b2, 'click', function () { OB.Audio.sfx('click'); OB.App.rematch(); });
    actions.appendChild(b2);
    var b3 = OB.el('button', 'btn', 'В МЕНЮ');
    OB.on(b3, 'click', function () { OB.Audio.sfx('click'); UI.show('s-menu'); });
    actions.appendChild(b3);
    var b4 = OB.el('button', 'btn', '🛍️ В МАГАЗИН');
    OB.on(b4, 'click', function () { OB.Audio.sfx('click'); UI.show('s-shop'); });
    actions.appendChild(b4);

    $('#result-lol').innerHTML = '<b>ЛОЛ:</b> ' + OB.esc(data.lolLine || '');
    UI.show('s-result');
  };

  /* ================================================================= SHOP */
  var shopCat = 'skin';

  function renderShop() {
    var tabs = $('#shop-tabs');
    tabs.innerHTML = OB.SHOP_CATS.map(function (c) {
      return '<button class="shop-tab ' + (shopCat === c.key ? 'active' : '') + '" data-cat="' + c.key + '">' + c.icon + ' ' + c.name + '</button>';
    }).join('');
    $$('#shop-tabs .shop-tab').forEach(function (t) {
      OB.on(t, 'click', function () {
        shopCat = t.getAttribute('data-cat');
        OB.Audio.sfx('click');
        renderShop();
      });
    });
    var grid = $('#shop-grid');
    var items = OB.shopByCat(shopCat);
    grid.innerHTML = items.map(function (it) {
      var owned = P.owns(it.id);
      var equipped = isEquipped(it);
      var col = rarityColor(it.rarity);
      return '<div class="shop-item ' + (owned ? 'owned' : '') + ' ' + (equipped ? 'equipped' : '') + '" data-id="' + it.id + '">' +
        '<span class="rarity-stripe" style="background:' + col + '"></span>' +
        '<div class="si-icon">' + it.icon + '</div>' +
        '<div class="si-name">' + OB.esc(it.name) + '</div>' +
        '<div class="si-desc">' + OB.esc(it.desc) + '</div>' +
        '<div class="si-price">' + (owned ? (equipped ? '<span class="state-tag">надето</span>' : '<span class="state-tag">надеть</span>') : (it.price === 0 ? '<span class="state-tag">секрет</span>' : it.price + ' 🪙')) + '</div>' +
        '<div style="font-size:9px;color:' + col + ';letter-spacing:1px;text-transform:uppercase">' + OB.RARITY[it.rarity].name + '</div>' +
        '</div>';
    }).join('');
    $$('#shop-grid .shop-item').forEach(function (el) {
      OB.on(el, 'click', function () { shopClick(el.getAttribute('data-id')); });
    });
  }

  function isEquipped(it) {
    var eq = P.data.equipped;
    var pl = it.payload || {};
    if (pl.skin) return eq.skin === pl.skin;
    if (pl.eyes) return eq.eyes === pl.eyes;
    if (pl.hair) return eq.hair === pl.hair;
    if (pl.acc) return eq.acc === pl.acc;
    if (pl.glove) return eq.glove === pl.glove;
    if (pl.slapfx) return eq.slapfx === pl.slapfx;
    if (pl.victory) return eq.victory === pl.victory;
    if (pl.soundPack) return eq.soundPack === pl.soundPack;
    if (pl.arena) return eq.arena === pl.arena;
    return false;
  }

  function shopClick(id) {
    var it = OB.shopById(id);
    if (!it) return;
    if (P.owns(id)) {
      if (P.equip(id)) {
        OB.Audio.sfx('buy');
        UI.toast('Надето: ' + it.name, 'good');
        UI.refreshHeader();
        renderShop();
        OB.Audio.applySettings(P.data.settings);
      }
      return;
    }
    if (it.price === 0) {
      UI.modal({
        title: it.rarity === 'secret' ? 'СЕКРЕТНЫЙ предмет' : 'Бесплатно',
        html: '<div class="loot-reveal">' + it.icon + '</div><p>' + OB.esc(it.name) + ' нельзя купить. ' +
          (it.rarity === 'secret' ? 'Его можно найти только через секреты игры…' : 'Он уже должен быть у тебя.') + '</p>',
        buttons: [{ label: 'Понятно' }]
      });
      return;
    }
    UI.modal({
      title: 'Купить?',
      html: '<div class="loot-reveal">' + it.icon + '</div><div class="loot-name">' + OB.esc(it.name) + '</div>' +
        '<div class="loot-rarity" style="color:' + rarityColor(it.rarity) + '">' + OB.RARITY[it.rarity].name + '</div>' +
        '<p>' + OB.esc(it.desc) + '</p><p><b style="color:#ffd166">' + it.price + ' 🪙</b> из ' + OB.fmt(P.data.coins) + ' 🪙</p>',
      buttons: [
        {
          label: 'КУПИТЬ', cls: 'btn-primary', onClick: function () {
            var r = P.buy(id);
            if (!r.ok) {
              OB.Audio.sfx('deny');
              UI.toast(r.reason === 'coins' ? 'Не хватает монет!' : 'Уже куплено', 'bad');
              return;
            }
            OB.Audio.sfx('buy');
            P.equip(id);
            UI.toast('Куплено: ' + it.name, 'good');
            UI.refreshHeader();
            renderShop();
            var un = P.checkAchievements();
            un.forEach(function (a) { UI.toast('🏅 ' + a.name + ' (+' + a.reward + ' 🪙)', 'good'); });
            P.save();
          }
        },
        { label: 'Отмена' }
      ]
    });
  }

  function lootBox() {
    if (P.data.coins < P.OPEN_COST) {
      OB.Audio.sfx('deny');
      UI.toast('Нужно ' + P.OPEN_COST + ' 🪙', 'bad');
      return;
    }
    var r = P.openLoot();
    UI.refreshHeader();
    if (!r.ok) return;
    if (r.duplicate || !r.item) {
      OB.Audio.sfx('coin');
      UI.modal({
        title: 'Сундук ЛОЛа',
        html: '<div class="loot-reveal">🕳️</div><div class="loot-name">Пусто...</div><p>ЛОЛ положил в сундук ничего. Но вернул тебе 250 🪙 в качестве моральной компенсации.</p>',
        buttons: [{ label: 'ЛОЛ, ну ты и...' }]
      });
      return;
    }
    OB.Audio.sfx('achievement');
    var col = rarityColor(r.rarity);
    UI.modal({
      title: 'Сундук ЛОЛа',
      html: '<div class="loot-reveal">' + r.item.icon + '</div><div class="loot-name">' + OB.esc(r.item.name) + '</div>' +
        '<div class="loot-rarity" style="color:' + col + '">' + OB.RARITY[r.rarity].name + '</div>' +
        '<p>' + OB.esc(r.item.desc) + '</p>',
      buttons: [
        { label: 'Надеть', cls: 'btn-primary', onClick: function () { P.equip(r.item.id); UI.refreshHeader(); UI.toast('Надето!', 'good'); } },
        { label: 'Закрыть' }
      ]
    });
    renderShop();
  }

  function initShop() {
    OB.on($('#btn-loot'), 'click', function () { OB.Audio.sfx('click'); lootBox(); });
  }

  /* =========================================================== COLLECTION */
  function renderCollection() {
    var eq = P.data.equipped;
    var names = {
      skin: 'Скин', eyes: 'Глаза', hair: 'Причёска', acc: 'Аксессуар', glove: 'Перчатки',
      slapfx: 'Эффект удара', victory: 'Победа', soundPack: 'Звук', arena: 'Арена'
    };
    function labelOf(key, val) {
      var i, it;
      for (i = 0; i < OB.SHOP.length; i++) {
        it = OB.SHOP[i];
        if (it.payload && it.payload[key] === val) return it.name;
      }
      it = OB.shopById(val);
      return it ? it.name : String(val || '—');
    }
    $('#collection-equipped').innerHTML = Object.keys(names).map(function (k) {
      return '<span class="eq-pill">' + names[k] + ': <b>' + OB.esc(labelOf(k, eq[k])) + '</b></span>';
    }).join('');
    var grid = $('#collection-grid');
    var owned = P.data.owned.map(function (id) { return OB.shopById(id); }).filter(Boolean);
    grid.innerHTML = owned.map(function (it) {
      var col = rarityColor(it.rarity);
      return '<div class="shop-item ' + (isEquipped(it) ? 'equipped' : '') + ' owned" data-id="' + it.id + '">' +
        '<span class="rarity-stripe" style="background:' + col + '"></span>' +
        '<div class="si-icon">' + it.icon + '</div><div class="si-name">' + OB.esc(it.name) + '</div>' +
        '<div class="si-desc">' + OB.esc(it.desc) + '</div>' +
        '<div class="si-price">' + (isEquipped(it) ? '<span class="state-tag">надето</span>' : '<span class="state-tag">надеть</span>') + '</div></div>';
    }).join('');
    $$('#collection-grid .shop-item').forEach(function (el) {
      OB.on(el, 'click', function () {
        var id = el.getAttribute('data-id');
        if (P.equip(id)) {
          OB.Audio.sfx('buy');
          UI.toast('Надето', 'good');
          renderCollection();
          UI.refreshHeader();
        }
      });
    });
    var hist = P.data.history || [];
    $('#collection-history').innerHTML = hist.length ? hist.map(function (h) {
      return '<div class="history-item"><b>' + OB.esc(h.name) + '</b><span>' + (h.abilities || []).map(function (a) { return OB.ABILITIES[a] ? OB.ABILITIES[a].icon : ''; }).join('') +
        '</span><span class="cr">' + h.rating + '</span></div>';
    }).join('') : '<div class="history-item"><span>История пуста</span></div>';
  }

  /* ========================================================= ACHIEVEMENTS */
  function renderAchievements() {
    var d = P.data;
    var day = d.daily.day;
    $('#daily-block').innerHTML = '<div><b>🎁 Ежедневная награда</b><span>День ' + (day + 1) + ' из 7</span>' +
      '<div class="daily-days">' + [0, 1, 2, 3, 4, 5, 6].map(function (i) {
        return '<i class="' + (i < day ? 'on' : '') + '"></i>';
      }).join('') + '</div></div>' +
      '<button class="btn btn-primary" id="btn-daily-2">' + (P.canClaimDaily() ? 'ЗАБРАТЬ ' + OB.DAILY_REWARDS[day % 7] + ' 🪙' : 'ЗАВТРА') + '</button>';
    var bd = $('#btn-daily-2');
    if (bd) OB.on(bd, 'click', claimDaily);

    $('#quest-list').innerHTML = (d.quests.list || []).map(function (q, i) {
      var pct = Math.round(q.progress / q.target * 100);
      return '<div class="quest-row"><div class="qr-top"><span>' + OB.esc(q.desc) + '</span><b>' + q.progress + '/' + q.target + '</b></div>' +
        '<div class="qr-bar"><div class="qr-fill" style="width:' + pct + '%"></div></div>' +
        (q.claimed ? '<button class="btn" disabled>ПОЛУЧЕНО</button>' :
          (q.progress >= q.target ? '<button class="btn btn-primary" data-claim="' + i + '">+' + q.reward + ' 🪙</button>' : '')) + '</div>';
    }).join('');
    $$('#quest-list [data-claim]').forEach(function (b) {
      OB.on(b, 'click', function () {
        var i = parseInt(b.getAttribute('data-claim'), 10);
        if (P.claimQuest(i)) {
          OB.Audio.sfx('coin');
          UI.toast('Награда получена!', 'good');
          renderAchievements();
          UI.refreshHeader();
        }
      });
    });

    $('#ach-list').innerHTML = OB.ACHIEVEMENTS.map(function (a) {
      var done = P.hasAch(a.id);
      return '<div class="ach-row ' + (done ? 'done' : '') + '"><span class="ai">' + a.icon + '</span>' +
        '<span><b>' + (a.secret && !done ? '???' : OB.esc(a.name)) + '</b><span>' + (a.secret && !done ? 'Секретное достижение' : OB.esc(a.desc)) + '</span></span>' +
        '<span class="reward">' + (done ? '✅' : '+' + a.reward + ' 🪙') + '</span></div>';
    }).join('');
  }

  /* ================================================================= CHAT */
  function chatPush(who, text) {
    var log = P.data.chatLog;
    log.push({ who: who, text: text, t: Date.now() });
    if (log.length > 80) log.shift();
    P.save();
    renderChat();
  }

  function renderChat() {
    var list = $('#chat-list');
    if (!list) return;
    list.innerHTML = P.data.chatLog.map(function (m) {
      return '<div class="msg ' + (m.who === 'lol' ? 'lol' : 'me') + '"><span class="who">' + (m.who === 'lol' ? 'ЛОЛ' : 'Ты') + '</span>' + OB.esc(m.text) + '</div>';
    }).join('');
    list.scrollTop = list.scrollHeight;
  }

  var typingEl = null;
  function lolReply(text) {
    var ctx = {
      name: OB.App.playerSpec ? OB.App.playerSpec.name : 'это',
      rating: OB.App.playerSpec ? OB.App.playerSpec.rating : '?',
      nick: OB.LOL.nick(P.data.wins)
    };
    var r = OB.LOL.respond(text, ctx);
    typingEl = OB.el('div', 'msg lol typing', '<span class="who">ЛОЛ</span>печатает...');
    $('#chat-list').appendChild(typingEl);
    $('#chat-list').scrollTop = $('#chat-list').scrollHeight;
    OB.Audio.sfx('typing');
    setTimeout(function () {
      if (typingEl && typingEl.parentNode) typingEl.parentNode.removeChild(typingEl);
      typingEl = null;
      chatPush('lol', r.text);
      OB.Audio.sfx('lol', 1);
      renderChat();
    }, 420 + Math.random() * 700);
  }

  function sendChat(text) {
    text = String(text || '').trim();
    if (!text) return;
    chatPush('me', text);
    P.data.stats.chats++;
    P.track('plays', 0);
    P.save();
    var un = P.checkAchievements();
    un.forEach(function (a) { UI.toast('🏅 ' + a.name + ' (+' + a.reward + ' 🪙)', 'good'); });
    UI.refreshHeader();
    $('#chat-input').value = '';
    /* secret triggers in chat */
    var t = OB.lower(text);
    if (t.indexOf('лол') >= 0 && (t.indexOf('крут') >= 0 || t.indexOf('молодец') >= 0 || t.indexOf('люблю') >= 0)) {
      P.data.flags.praiseSecret = true; P.save();
    }
    if (t.indexOf('лаборатор') >= 0 || t.indexOf('секретн') >= 0) {
      if (!P.hasSecret('lab_hint')) {
        P.findSecret('lab_hint');
        setTimeout(function () {
          UI.modal({
            title: 'ЛОЛ проболтался',
            html: '<div class="loot-reveal">🧪</div><p>«Ладно. Есть одна дверь. Введи на клавиатуре: ↑ ↑ ↓ ↓ ← → ← → B A. Только не говори, что это я сказал.»</p>',
            buttons: [{ label: 'Спасибо!' }]
          });
        }, 1400);
      }
    }
    lolReply(text);
  }

  function initChat() {
    OB.on($('#btn-send-chat'), 'click', function () { sendChat($('#chat-input').value); });
    OB.on($('#chat-input'), 'keydown', function (e) { if (e.key === 'Enter') sendChat($('#chat-input').value); });
    var chips = ['Привет', 'Кто ты?', 'Как играть?', 'Ты крутой', 'Секреты?', 'Дай монет', 'Мой предмет круче!'];
    $('#chat-chips').innerHTML = chips.map(function (c) { return '<button class="chip">' + c + '</button>'; }).join('');
    $$('#chat-chips .chip').forEach(function (b) {
      OB.on(b, 'click', function () { sendChat(b.textContent); });
    });
  }

  /* ============================================================= SETTINGS */
  function initSettings() {
    function toggleBtn(sel, key, after) {
      var b = $(sel);
      function paint() { b.classList.toggle('on', !!P.data.settings[key]); b.textContent = P.data.settings[key] ? 'ВКЛ' : 'ВЫКЛ'; }
      paint();
      OB.on(b, 'click', function () {
        P.data.settings[key] = !P.data.settings[key];
        P.save();
        paint();
        OB.Audio.applySettings(P.data.settings);
        OB.Audio.sfx('click');
        if (after) after();
      });
    }
    toggleBtn('#tg-sfx', 'sfx');
    toggleBtn('#tg-music', 'music');
    toggleBtn('#tg-haptics', 'haptics');
    toggleBtn('#tg-lol', 'lolComments');
    toggleBtn('#tg-shake', 'shake');
    var vol = $('#rg-volume');
    vol.value = Math.round(P.data.settings.volume * 100);
    OB.on(vol, 'input', function () {
      P.data.settings.volume = vol.value / 100;
      P.save();
      OB.Audio.applySettings(P.data.settings);
    });
    $$('#seg-quality button').forEach(function (b) {
      OB.on(b, 'click', function () {
        P.data.settings.quality = b.getAttribute('data-q');
        P.save();
        OB.Audio.sfx('click');
        if (OB.GFX && OB.GFX.renderer) OB.GFX.setQuality(P.data.settings.quality === 'auto' ? 'medium' : P.data.settings.quality);
        paintQuality();
      });
    });
    function paintQuality() {
      $$('#seg-quality button').forEach(function (b) {
        b.classList.toggle('active', b.getAttribute('data-q') === P.data.settings.quality);
      });
    }
    paintQuality();
    OB.on($('#btn-reset'), 'click', function () {
      UI.modal({
        title: 'Сбросить прогресс?',
        html: '<p>Весь прогресс, монеты, скины и достижения будут удалены. ЛОЛ будет ржать над тобой вечно.</p>',
        buttons: [
          { label: 'ДА, СБРОСИТЬ', cls: 'btn-danger', onClick: function () { P.reset(); UI.refreshHeader(); UI.toast('Прогресс сброшен', 'bad'); } },
          { label: 'Отмена', cls: 'btn-primary' }
        ]
      });
    });
    OB.on($('#btn-exit-app'), 'click', function () {
      P.save();
      if (!OB.quitApp()) UI.toast('Закрой вкладку, чтобы выйти', 'bad');
    });
  }

  /* =============================================================== SECRET */
  UI.openSecretRoom = function (source) {
    P.unlockArena('lab');
    P.findSecret('lab');
    P.save();
    OB.Audio.sfx('achievement');
    var un = P.checkAchievements();
    UI.show('s-secret', { replace: true });
    $('#secret-text').innerHTML = 'Ты нашёл лабораторию ЛОЛа (' + OB.esc(source || 'секрет') + ').<br>' +
      'Здесь пахнет озоном и плохими решениями.<br><br>' +
      '<b style="color:#66ffcc">Открыто: арена «Секретная лаборатория»</b><br>' +
      '<span class="muted">Секретов найдено: ' + P.data.secrets.length + '</span>';
    var acts = $('#secret-actions');
    acts.innerHTML = '';
    var b1 = OB.el('button', 'btn btn-primary', 'Драться в лаборатории');
    OB.on(b1, 'click', function () {
      P.data.equipped.arena = 'lab';
      P.data.settings.mode = 'classic';
      P.save();
      OB.App.playCurrent();
    });
    acts.appendChild(b1);
    var b2 = OB.el('button', 'btn', 'Забрать секретный скин');
    OB.on(b2, 'click', function () {
      var r = P.buy('skin_secret_lol');
      if (!P.owns('skin_secret_lol')) {
        P.data.owned.push('skin_secret_lol');
        P.save();
      }
      P.equip('skin_secret_lol');
      OB.Audio.sfx('buy');
      UI.toast('Секретный скин «Кожа ЛОЛа» получен!', 'gold');
      UI.refreshHeader();
    });
    acts.appendChild(b2);
    var b3 = OB.el('button', 'btn', 'Уйти');
    OB.on(b3, 'click', function () { UI.show('s-menu'); });
    acts.appendChild(b3);
    un.forEach(function (a) { setTimeout(function () { UI.toast('🏅 ' + a.name + ' (+' + a.reward + ' 🪙)', 'good'); }, 900); });
  };

  /* ============================================================ KONAMI ETC */
  var konami = ['arrowup', 'arrowup', 'arrowdown', 'arrowdown', 'arrowleft', 'arrowright', 'arrowleft', 'arrowright', 'b', 'a'];
  var kIdx = 0;
  function initSecrets() {
    window.addEventListener('keydown', function (e) {
      var k = (e.key || '').toLowerCase();
      if (k === konami[kIdx]) {
        kIdx++;
        if (kIdx >= konami.length) {
          kIdx = 0;
          P.data.flags.konami = true;
          P.save();
          if (UI.current() !== 's-battle') UI.openSecretRoom('КОНАМИ-КОД');
        }
      } else {
        kIdx = k === konami[0] ? 1 : 0;
      }
    });
  }

  /* ============================================================== ON SHOW */
  var onShow = {
    's-menu': function () { UI.refreshHeader(); },
    's-create': function () { renderHistory(); UI.refreshHeader(); },
    's-modes': function () { renderModes(); },
    's-shop': function () { renderShop(); UI.refreshHeader(); },
    's-collection': function () { renderCollection(); UI.refreshHeader(); },
    's-achievements': function () { renderAchievements(); UI.refreshHeader(); },
    's-chat': function () {
      renderChat();
      if (!P.data.chatLog.length) {
        setTimeout(function () { chatPush('lol', OB.LOL.choose('greet', { nick: OB.LOL.nick() })); }, 300);
      }
    },
    's-settings': function () { UI.refreshHeader(); },
    's-battle': function () { cacheHud(); }
  };

  /* ================================================================= INIT */
  UI.init = function () {
    initMenu();
    initCreate();
    initModes();
    initShop();
    initChat();
    initSettings();
    initSecrets();
    cacheHud();
    UI.refreshHeader();

    /* pause / battle buttons */
    OB.on($('#btn-pause'), 'click', function () { OB.App.togglePause(); });
    OB.on($('#btn-resume'), 'click', function () { OB.App.togglePause(false); });
    OB.on($('#btn-exit-battle'), 'click', function () { OB.App.exitBattle(); });
    OB.on($('#btn-fight'), 'click', function () { OB.Audio.sfx('click'); OB.App.startBattle(); });
    OB.on($('#btn-change-item'), 'click', function () { UI.show('s-create', { replace: true }); });

    /* action buttons with press feedback */
    ['slapL', 'slapR', 'dodge', 'jump', 'block', 'special'].forEach(function (a) {
      var b = $('#btn-' + a);
      if (!b) return;
      OB.on(b, 'touchstart', function (e) { e.preventDefault(); OB.App.action(a); }, false);
      OB.on(b, 'mousedown', function (e) { e.preventDefault(); OB.App.action(a); });
    });

    setupJoystick();
    bindGlobalAudioClicks();
  };

  function bindGlobalAudioClicks() {
    document.addEventListener('click', function (e) {
      var t = e.target;
      if (t && (t.classList.contains('btn') || t.classList.contains('menu-card') || t.classList.contains('chip') ||
        t.classList.contains('act-btn') || t.classList.contains('icon-btn'))) {
        OB.Audio.sfx('click');
      }
    }, true);
  }

  /* ------------------------------------------------------------- joystick */
  function setupJoystick() {
    var joy = $('#joystick'), stick = $('#stick');
    if (!joy) return;
    var active = false, id = null, cx = 0, cy = 0, R = 46;

    function start(e) {
      var touch = e.touches ? e.touches[0] : e;
      active = true;
      id = touch.identifier;
      var rect = joy.getBoundingClientRect();
      cx = rect.left + rect.width / 2;
      cy = rect.top + rect.height / 2;
      R = rect.width / 2 - 18;
      move(e);
      e.preventDefault();
    }
    function move(e) {
      if (!active) return;
      var touch = e.touches ? e.touches[0] : e;
      if (e.touches && id != null) {
        for (var i = 0; i < e.touches.length; i++) if (e.touches[i].identifier === id) touch = e.touches[i];
      }
      var dx = touch.clientX - cx, dy = touch.clientY - cy;
      var len = Math.sqrt(dx * dx + dy * dy);
      if (len > R) { dx = dx / len * R; dy = dy / len * R; }
      stick.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
      OB.App.move(dx / R, dy / R);
      e.preventDefault();
    }
    function end(e) {
      active = false; id = null;
      stick.style.transform = 'translate(0,0)';
      OB.App.move(0, 0);
    }
    OB.on(joy, 'touchstart', start, { passive: false });
    OB.on(joy, 'touchmove', move, { passive: false });
    OB.on(joy, 'touchend', end);
    OB.on(joy, 'touchcancel', end);
    OB.on(joy, 'mousedown', start);
    OB.on(window, 'mousemove', function (e) { if (active) move(e); });
    OB.on(window, 'mouseup', function (e) { if (active) end(e); });
  }

  /* ------------------------------------------------------ commentary glue */
  UI.battleComment = function (key, ctx) {
    if (!P.data.settings.lolComments) return;
    var line = OB.LOL.battleComment(key, ctx);
    if (line) UI.lolSay(line);
  };
})();
