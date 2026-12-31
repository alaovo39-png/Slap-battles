/* OBJECT SLAP BATTLE — app bootstrap, session flow, 3D showcase */
(function () {
  var OB = window.OB;
  var P = OB.Profile;
  var $ = OB.$;

  /* ============================================================= SHOWCASE */
  var Show = (OB.Showcase = {
    scene: null, camera: null, chars: [], t: 0, active: false, quality: 'high'
  });

  Show.init = function () {
    Show.scene = new THREE.Scene();
    Show.scene.background = null;
    Show.camera = new THREE.PerspectiveCamera(46, window.innerWidth / window.innerHeight, 0.1, 120);
    Show.camera.position.set(0, 1.7, 4.6);
    Show.camera.lookAt(0, 1.0, 0);
    var hemi = new THREE.HemisphereLight(0xff8ad4, 0x201030, 1.05);
    Show.scene.add(hemi);
    var key = new THREE.DirectionalLight(0xffffff, 1.5);
    key.position.set(3, 6, 5);
    Show.scene.add(key);
    var rim = new THREE.PointLight(0x39d3ff, 1.6, 24);
    rim.position.set(-3, 2.4, -3);
    Show.scene.add(rim);
    var rim2 = new THREE.PointLight(0xff3d81, 1.2, 20);
    rim2.position.set(3, 1.6, -2);
    Show.scene.add(rim2);
    var floor = new THREE.Mesh(new THREE.CircleGeometry(9, 32),
      new THREE.MeshBasicMaterial({ color: 0x1b0f2b, transparent: true, opacity: 0.85 }));
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.01;
    Show.scene.add(floor);
    Show.floor = floor;
    Show.active = true;
    Show.loop();
  };

  Show.set = function (items) {
    Show.chars.forEach(function (c) {
      Show.scene.remove(c.char.group);
      if (c.char.dispose) c.char.dispose();
    });
    Show.chars = [];
    if (!items || !items.length) return;
    var narrow = window.innerWidth / window.innerHeight < 0.95;
    var many = items.length > 1;
    var built = items.map(function (it) { return OB.Char.build(it.spec); });
    var maxW = 0.8;
    built.forEach(function (c) { maxW = Math.max(maxW, c.width || 0.8); });
    /* side by side: keep a gap that scales with the widest item */
    var spread = many ? (narrow ? Math.min(1.15, Math.max(0.34, maxW * 0.55)) : 1.45) : 0;
    var depth = (narrow && many) ? 0.5 : 0;
    items.forEach(function (it, i) {
      var char = built[i];
      var x = many ? (i === 0 ? -spread : spread) : 0;
      var z = many ? (i === 0 ? depth : -depth) : 0;
      char.group.position.set(x, 0, z);
      char.group.rotation.y = many ? (i === 0 ? (narrow ? 0.55 : 0.5) : (narrow ? -0.55 : -0.5)) : 0;
      Show.scene.add(char.group);
      char.play('idle');
      char.setEmotion(it.spec.isBoss ? 'angry' : 'normal');
      if (char.setMarkerVisible) char.setMarkerVisible(false);
      char.group.updateMatrixWorld(true);
      var bb = new THREE.Box3().setFromObject(char.group);
      var bs = bb.getSize(new THREE.Vector3());
      Show.chars.push({
        char: char, baseRot: char.group.rotation.y, x: x, z: z, flip: !!it.flip,
        bw: Math.max(0.35, bs.x), bh: Math.max(0.35, bs.y), bd: Math.max(0.3, bs.z)
      });
    });
    Show.fit();
  };

  Show.fit = function () {
    if (!Show.camera) return;
    var aspect = window.innerWidth / window.innerHeight;
    var vfov = Show.camera.fov * Math.PI / 180;
    var tanV = Math.tan(vfov / 2);
    var tanH = tanV * aspect;
    var many = Show.chars.length > 1;
    var tall = 1.4, needD = 0;
    Show.chars.forEach(function (c) {
      var bh = c.bh || c.char.height || 1.4;
      var bw = c.bw || 0.9;
      var bd = c.bd || 0.6;
      tall = Math.max(tall, bh * (c.char.group.scale.y || 1));
      /* distance that keeps the whole silhouette inside the frame (8% margin) */
      var cand = (Math.abs(c.x) + bw * 0.5) / (0.92 * tanH) + (c.z || 0) + bd * 0.5;
      needD = Math.max(needD, cand);
    });
    if (aspect < 0.95) {
      /* portrait: a pair sits in the stage band under the cards (~1/3 of the
         screen), a single item is the hero of the menu (~45%) */
      var dH = tall * (many ? 3.7 : 2.6);
      var dp = Math.max(dH, many ? needD : Math.max(needD, 3.3), 3.6);
      if (many) {
        Show.camera.position.set(0, dp * 0.28, dp);
        Show.camera.lookAt(0, dp * 0.18, 0);
      } else {
        Show.camera.position.set(0, dp * 0.51, dp);
        Show.camera.lookAt(0, dp * 0.37, 0);
      }
    } else {
      var d = Math.max(2.6 + tall * 1.15 + (many ? 1.1 : 0), needD * 0.85);
      Show.camera.position.set(0, tall * 0.85 + 0.9, d);
      Show.camera.lookAt(0, tall * 0.5, 0);
    }
    Show.camera.updateProjectionMatrix();
  };

  Show.loop = function () {
    if (!Show.active) return;
    var now = OB.now();
    var dt = Math.min(0.05, (now - (Show._last || now)) / 1000);
    Show._last = now;
    Show.t += dt;
    if (!App.battle || !App.battle.running) {
      Show.chars.forEach(function (c, i) {
        c.char.update(dt);
        c.char.group.position.y = 0;
        if (Show.chars.length > 1) {
          c.char.group.rotation.y = c.baseRot + Math.sin(Show.t * 1.2 + i) * 0.16;
          c.char.group.position.x = c.x + Math.sin(Show.t * 0.8 + i * 2) * 0.1;
          c.char.group.position.z = c.z || 0;
        } else {
          c.char.group.rotation.y = Math.sin(Show.t * 0.5) * 0.55;
        }
        c.char.lookX = Math.sin(Show.t * 0.7 + i) * 0.6;
      });
      var r = OB.GFX.renderer;
      if (r && Show.scene && Show.camera) {
        var wasAuto = r.autoClear;
        r.render(Show.scene, Show.camera);
        r.autoClear = wasAuto;
      }
    }
    requestAnimationFrame(Show.loop);
  };

  /* ================================================================== APP */
  var App = (OB.App = {
    playerSpec: null,
    setup: null,
    runner: null,
    battle: null,
    paused: false,
    pendingNext: false,
    sessionMessage: ''
  });

  App.ensureSpec = function () {
    if (App.playerSpec) return true;
    var hist = P.data.history;
    if (hist && hist.length) {
      App.playerSpec = OB.makeSpec(hist[0].name, { isPlayer: true, cosmetics: OB.cosmeticsFromProfile(P.data) });
      return true;
    }
    return false;
  };

  App.playCurrent = function () {
    if (!App.ensureSpec()) {
      OB.UI.toast('Сначала создай предмет!', 'bad');
      OB.UI.show('s-create');
      return;
    }
    App.beginVersus(P.data.settings.mode, P.data.settings.difficulty);
  };

  App.stopBattle = function () {
    if (App.battle) { App.battle.stop(); App.battle = null; }
    App.paused = false;
    var ov = $('#pause-overlay');
    if (ov) ov.style.display = 'none';
  };

  App.beginVersus = function (mode, difficulty) {
    App.stopBattle();
    var arenaKey = P.data.equipped.arena;
    if (!P.hasArena(arenaKey)) arenaKey = 'classic';
    App.runner = new OB.Runner({ mode: mode, difficulty: difficulty, playerSpec: App.playerSpec, arenaKey: arenaKey });
    App.setup = App.runner.setup();
    App.pendingNext = false;
    App.sessionMessage = '';
    OB.Showcase.set([
      { spec: App.setup.playerSpec },
      { spec: App.setup.enemySpecs[0] }
    ]);
    OB.UI.renderVersus(App.setup);
  };

  App.startLolBattle = function () {
    var lolSpec = OB.makeSpec('ЛОЛ', { isPlayer: false, isBoss: true, abilityCount: 3 });
    lolSpec.name = 'ЛОЛ';
    lolSpec.rating = 1000;
    lolSpec.maxHp = 210;
    lolSpec.dmgMul = 1.35;
    lolSpec.abilities = ['megaSlap', 'shockSlap', 'quake', 'multiSlap'];
    lolSpec.cosmetics = { skin: 'lol', eyes: 'lol', hair: 'crown', acc: 'chain', glove: 'lava', slapfx: 'boom', victory: 'lol', soundPack: 'epic' };
    if (!App.ensureSpec()) { OB.UI.show('s-create'); return; }
    App.stopBattle();
    App.runner = new OB.Runner({ mode: 'classic', difficulty: 'hard', playerSpec: App.playerSpec, arenaKey: 'lab' });
    App.setup = App.runner.setup();
    App.setup.enemySpecs = [lolSpec];
    App.setup.label = 'БОЙ С ЛОЛом';
    App.setup.arenaKey = P.hasArena('lab') ? 'lab' : 'classic';
    App.setup.isLolBattle = true;
    OB.Showcase.set([{ spec: App.setup.playerSpec }, { spec: lolSpec }]);
    OB.UI.renderVersus(App.setup);
  };

  App.startBattle = function (opts) {
    opts = opts || {};
    if (!App.setup) return;
    if (App.battle) { App.battle.stop(); App.battle = null; }
    var setup = App.setup;
    OB.UI.show('s-battle');
    OB.UI.setHudNames(setup);
    var quality = P.data.settings.quality;
    if (!quality || quality === 'auto') {
      var cores = navigator.hardwareConcurrency || 4;
      var big = Math.max(window.innerWidth, window.innerHeight) * (window.devicePixelRatio || 1);
      quality = (cores >= 6 && big <= 2600) ? 'high' : 'medium';
    }

    var battle = new OB.Battle({
      canvas: $('#gl'),
      playerSpec: setup.playerSpec,
      enemySpecs: setup.enemySpecs,
      arenaKey: setup.arenaKey,
      difficulty: setup.difficulty,
      mode: setup.mode,
      quality: quality,
      modifiers: setup.modifiers,
      fxLayer: $('#fx-layer'),
      playerHpRatio: opts.playerHpRatio,
      onError: function (msg) {
        OB.UI.toast('Ошибка графики: ' + msg, 'bad');
        OB.UI.show('s-menu');
      },
      onFrame: function (st) { OB.UI.setHud(st); },
      onAnnounce: function (text, color) { OB.UI.announce(text, color); },
      onPauseToggle: function () { App.togglePause(); },
      onEvent: function (type, data) {
        if (type === 'comment') {
          OB.UI.battleComment(data.key, data.ctx || {});
        } else if (type === 'hit') {
          if (data.crit && P.data.settings.haptics) OB.vibrate(50);
          if (data.target.isPlayer) {
            OB.UI.battleComment('commentHit', { name: data.attacker.spec.name });
            var st = data.attacker.battle.player;
          }
        } else if (type === 'special') {
          OB.UI.battleComment('commentSpecial', { name: data.ability.name });
          OB.UI.announce(data.ability.icon + ' ' + data.ability.name.toUpperCase() + '!', '#ffe066');
        } else if (type === 'miss') {
          if (data.target.isPlayer) OB.UI.battleComment('commentDodge', {});
        } else if (type === 'modifier') {
          /* handled via onAnnounce */
        }
      },
      onEnd: function (result) { App.onBattleEnd(result); }
    });
    App.battle = battle;
    if (!battle.init()) { App.battle = null; return; }
    /* first-time control hint */
    if (!P.data.flags.tut) {
      P.data.flags.tut = true;
      P.save();
      setTimeout(function () {
        OB.UI.announce('J / K — пощёчины • L — уклон • E — способность', '#7cf6ff');
      }, 600);
      setTimeout(function () {
        OB.UI.battleComment('taunt', { name: setup.enemySpecs[0] ? setup.enemySpecs[0].name : '' });
      }, 3200);
    }
    App.hpWarned = false;
    OB.Audio.sfx('whoosh');
  };

  App.move = function (x, y) { if (App.battle) App.battle.move(x, y); };
  App.action = function (a) {
    if (!App.battle || !App.battle.running) return;
    if (App.paused) return;
    App.battle.action(a);
    var btn = $('#btn-' + a);
    if (btn) {
      btn.style.filter = 'brightness(1.6)';
      setTimeout(function () { btn.style.filter = ''; }, 90);
    }
  };

  App.togglePause = function (force) {
    if (!App.battle || !App.battle.running) return;
    App.paused = force == null ? !App.paused : force;
    App.battle.setPaused(App.paused);
    $('#pause-overlay').style.display = App.paused ? 'flex' : 'none';
  };

  App.exitBattle = function () {
    App.paused = false;
    $('#pause-overlay').style.display = 'none';
    if (App.battle) { App.battle.stop(); App.battle = null; }
    OB.UI.show('s-menu');
    if (App.playerSpec) OB.Showcase.set([{ spec: App.playerSpec }]);
  };

  App.onBattleEnd = function (result) {
    var setup = App.setup;
    result.mode = setup.mode;
    result.difficulty = setup.difficulty;
    result.wave = App.runner ? App.runner.wave : 1;
    if (setup.isLolBattle && result.won) {
      P.data.flags.lolFight = true;
      if (!P.hasSecret('beat_lol')) P.findSecret('beat_lol');
      P.save();
    }
    var rewards = P.recordBattle(result);
    var report = App.runner ? App.runner.report(result) : { continue: false, sessionWon: result.won, message: '' };
    App.pendingNext = report.continue;
    App.sessionMessage = report.message;

    if (setup.mode === 'tournament' && report.sessionWon) {
      P.data.stats.tournamentWins = (P.data.stats.tournamentWins || 0) + 1;
      P.save();
    }
    if (setup.mode === 'royale' && result.won) {
      P.data.stats.royaleWins = (P.data.stats.royaleWins || 0) + 1;
      P.save();
    }
    var un = P.checkAchievements();
    un.forEach(function (a) {
      setTimeout(function () { OB.UI.toast('🏅 ' + a.name + ' (+' + a.reward + ' 🪙)', 'good'); }, 700);
    });

    var ctx = { name: setup.enemySpecs[0] ? setup.enemySpecs[0].name : 'предмет', rating: setup.playerSpec.rating, nick: OB.LOL.nick(P.data.wins) };
    var lolLine = result.won ? OB.LOL.reactWin(ctx) : OB.LOL.reactLose(ctx);
    if (setup.mode === 'survival' && !result.won) {
      lolLine = 'Ты продержался ' + App.runner.wave + ' волн(ы). Я бы сказал "неплохо", но не скажу.';
    }
    if (report.sessionWon) lolLine = 'Ты выиграл турнир! Я в шоке. Не показывай никому моё лицо.';

    OB.UI.renderResult({
      result: result,
      rewards: rewards,
      sessionMessage: App.sessionMessage,
      canContinue: App.pendingNext,
      lolLine: lolLine
    });
    /* show 3D behind result */
    if (result.won) OB.Showcase.set([{ spec: setup.playerSpec }]);
    else OB.Showcase.set([{ spec: setup.enemySpecs[0] }]);
    OB.Audio.startMusic('menu');
  };

  App.nextSession = function () {
    if (!App.runner) return;
    var heal = App.runner.healFactor();
    var prev = App.setup;
    App.setup = App.runner.setup();
    App.setup.difficulty = prev.difficulty;
    App.setup.mode = prev.mode;
    /* keep some damage between waves */
    var hpRatio = Math.min(1, (App.lastHpRatio || 0.6) + (1 - App.lastHpRatio || 0.6) * heal);
    var battle = App.battle;
    var startRatio = 1;
    if (battle && battle.player) {
      startRatio = Math.min(1, battle.player.hp / battle.player.maxHp + heal * 0.45);
    }
    if (App.battle) { App.battle.stop(); App.battle = null; }
    OB.Showcase.set([{ spec: App.setup.playerSpec }, { spec: App.setup.enemySpecs[0] }]);
    OB.UI.renderVersus(App.setup);
    /* auto-continue after a short beat */
    App.autoStartRatio = startRatio;
    var btn = $('#btn-fight');
    if (btn) btn.textContent = 'ПРОДОЛЖИТЬ!';
  };

  App.rematch = function () {
    if (App.battle) { App.battle.stop(); App.battle = null; }
    App.beginVersus(P.data.settings.mode, P.data.settings.difficulty);
  };

  /* ================================================================= BOOT */
  function boot() {
    P.load();
    P.applySettings();
    OB.installAudioUnlock();
    OB.UI.init();
    if (OB.UI.bootQuote) OB.UI.bootQuote();
    /* renderer is shared by showcase and battles — create it once */
    try {
      var bootQuality = P.data.settings.quality;
      if (!bootQuality || bootQuality === 'auto') bootQuality = ((navigator.hardwareConcurrency || 4) >= 6) ? 'high' : 'medium';
      OB.GFX.initRenderer($('#gl'), bootQuality);
    } catch (e) { console.warn('renderer init failed', e); }
    OB.Showcase.init();

    /* leaving the arena stops the running battle so menus aren't a 3D mess */
    var origShow = OB.UI.show;
    OB.UI.show = function (id, opts) {
      if (id !== 's-battle' && id !== 's-result' && App.battle && App.battle.running) {
        App.stopBattle();
        if (App.playerSpec) OB.Showcase.set([{ spec: App.playerSpec }]);
      }
      return origShow.call(OB.UI, id, opts);
    };

    var startSpec = null;
    if (P.data.history && P.data.history.length) {
      startSpec = OB.makeSpec(P.data.history[0].name, { isPlayer: true, cosmetics: OB.cosmeticsFromProfile(P.data) });
      App.playerSpec = startSpec;
      OB.Showcase.set([{ spec: startSpec }]);
    } else {
      var demo = OB.makeSpec('Загадочный Носок', { isPlayer: true });
      OB.Showcase.set([{ spec: demo }]);
    }

    /* patch startBattle for heal ratio from session */
    var origStart = App.startBattle;
    App.startBattle = function (extra) {
      extra = extra || {};
      if (App.autoStartRatio != null) { extra.playerHpRatio = App.autoStartRatio; App.autoStartRatio = null; }
      origStart(extra);
      var btn = $('#btn-fight');
      if (btn) btn.textContent = 'В БОЙ!';
    };

    window.addEventListener('resize', function () {
      if (OB.Showcase.camera) {
        OB.Showcase.camera.aspect = window.innerWidth / window.innerHeight;
        OB.Showcase.camera.updateProjectionMatrix();
        OB.Showcase.fit();
      }
    });

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        if (App.battle && App.battle.running && !App.paused) App.togglePause(true);
        P.save();
      }
    });
    window.addEventListener('beforeunload', function () { P.save(); });

    /* ---- native Android integration ---- */
    window.handleAndroidBack = function () {
      var cur = OB.UI.current();
      if (cur === 's-battle') {
        if (App.paused) { App.togglePause(false); } else { App.togglePause(true); }
        return;
      }
      if (cur === 's-menu' || cur === 's-title') {
        P.save();
        OB.quitApp();
        return;
      }
      if (cur === 's-result') { OB.UI.show('s-menu', { replace: true }); return; }
      if (OB.$('#modal-root') && !OB.$('#modal-root').classList.contains('hidden')) { OB.UI.closeModal(); return; }
      OB.UI.show('s-menu', { replace: true });
    };
    window.handleAndroidHide = function () {
      P.save();
      if (App.battle && App.battle.running && !App.paused) App.togglePause(true);
    };
    /* auto-save every 20s */
    setInterval(function () { P.save(); }, 20000);

    console.log('OBJECT SLAP BATTLE ready');
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
