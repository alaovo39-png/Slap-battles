/* OBJECT SLAP BATTLE — game modes + session runner (tournament, survival, royale...) */
(function () {
  var OB = window.OB;

  OB.MODES = [
    { key: 'classic', name: 'Классический бой', icon: '⚔️', short: '1 на 1', desc: 'Один предмет против одного. Честно и звонко.' },
    { key: 'tournament', name: 'Турнир', icon: '🏆', short: '4 боя', desc: 'Серия из четырёх боёв. В финале — чемпион.' },
    { key: 'royale', name: 'Королевская битва', icon: '👑', short: '4 врага', desc: 'Пять предметов на одной арене. Выживает один.' },
    { key: 'survival', name: 'Выживание', icon: '🛡️', short: 'волны', desc: 'Волна за волной. Чем дальше — тем больнее.' },
    { key: 'random', name: 'Случайный предмет', icon: '🎲', short: 'рандом', desc: 'Игра сама выбирает предметы для тебя и врага.' },
    { key: 'huge', name: 'Только огромные', icon: '🦣', short: 'гиганты', desc: 'Гигантские предметы. Маленькая арена.' },
    { key: 'tiny', name: 'Только маленькие', icon: '🐜', short: 'крошки', desc: 'Миниатюрные предметы с огромными амбициями.' },
    { key: 'boss', name: 'Битва боссов', icon: '👹', short: 'боссы', desc: 'Огромный босс с тремя способностями.' },
    { key: 'mirror', name: 'Зеркальный бой', icon: '🪞', short: 'копия', desc: 'Твой предмет против своей злой копии.' },
    { key: 'noRules', name: 'Битва без правил', icon: '🎲', short: 'хаос', desc: 'Случайные события, гравитация и метеориты.' },
    { key: 'coolness', name: 'Испытание крутости', icon: '📊', short: 'крутость', desc: 'Побеждает тот, кто круче. Почти всегда.' }
  ];
  OB.modeByKey = function (k) {
    for (var i = 0; i < OB.MODES.length; i++) if (OB.MODES[i].key === k) return OB.MODES[i];
    return OB.MODES[0];
  };

  var SURVIVAL_NAMES = [
    'Волна луковых колец', 'Волна просроченных йогуртов', 'Волна злых тапков', 'Волна подозрительных пельменей',
    'Волна офисных стульев', 'Волна батареек', 'Волна носков-близнецов', 'Волна кастрюль', 'Волна микроволновок',
    'Волна диванов-мутантов', 'Волна кактусов', 'Волна боссов-неудачников'
  ];

  var Runner = (OB.Runner = function (opts) {
    this.mode = opts.mode || 'classic';
    this.difficulty = opts.difficulty || 'medium';
    this.playerSpec = opts.playerSpec;
    this.arenaKey = opts.arenaKey || 'classic';
    this.round = 0;
    this.wave = 1;
    this.history = [];
    this.maxRound = this.mode === 'tournament' ? 4 : (this.mode === 'survival' ? 30 : 1);
  });

  Runner.prototype.label = function () {
    if (this.mode === 'tournament') {
      var names = ['Четвертьфинал', 'Полуфинал', 'Финал', 'Битва с чемпионом'];
      return names[Math.min(this.round, 3)];
    }
    if (this.mode === 'survival') return 'Волна ' + this.wave + ' — ' + SURVIVAL_NAMES[(this.wave - 1) % SURVIVAL_NAMES.length];
    return OB.modeByKey(this.mode).name;
  };

  /* builds the next battle setup */
  Runner.prototype.setup = function () {
    var self = this;
    var mode = this.mode;
    var diff = OB.DIFFICULTY[this.difficulty];
    var playerSpec = this.playerSpec;
    var enemySpecs = [];
    var arenaKey = this.arenaKey;
    var modifiers = null;
    var sizeScale = 1;

    if (mode === 'random') {
      var rndName = OB.pick(OB.BOT_NOUNS);
      playerSpec = OB.makeSpec(rndName, {
        isPlayer: true, cosmetics: OB.cosmeticsFromProfile(OB.Profile.data),
        sizeScale: OB.rand(0.8, 1.3)
      });
    }

    if (mode === 'huge') sizeScale = 2.1;
    else if (mode === 'tiny') sizeScale = 0.45;
    else if (mode === 'boss') sizeScale = 1;
    else sizeScale = 1;

    function enemy(opts) {
      opts = opts || {};
      var es = OB.makeBotSpec({
        difficulty: self.difficulty,
        isBoss: opts.isBoss,
        sizeScale: opts.sizeScale || sizeScale,
        ratingBoost: opts.ratingBoost || 0,
        abilityCount: opts.abilityCount,
        weird: opts.weird
      });
      return es;
    }

    if (mode === 'classic') {
      enemySpecs = [enemy({})];
    } else if (mode === 'tournament') {
      var stage = this.round;
      var boost = stage * 0.12;
      if (stage >= 3) {
        var champ = enemy({ isBoss: true, ratingBoost: 0.35, abilityCount: 3 });
        champ.name = 'ЧЕМПИОН: ' + champ.name;
        champ.rating = Math.max(champ.rating, 880);
        champ.maxHp = Math.round(100 + champ.rating * 0.075 + 100);
        enemySpecs = [champ];
        arenaKey = 'champions';
      } else {
        enemySpecs = [enemy({ ratingBoost: boost })];
      }
    } else if (mode === 'royale') {
      enemySpecs = [enemy({}), enemy({}), enemy({}), enemy({})];
    } else if (mode === 'survival') {
      var w = this.wave;
      var boost2 = (w - 1) * 0.06;
      var count = w >= 5 && w % 3 === 0 ? 2 : 1;
      for (var i = 0; i < count; i++) enemySpecs.push(enemy({ ratingBoost: boost2, isBoss: w % 5 === 0 && i === 0, weird: w > 3 }));
      arenaKey = this.arenaKey;
    } else if (mode === 'huge') {
      enemySpecs = [enemy({ sizeScale: 2.1 })];
    } else if (mode === 'tiny') {
      enemySpecs = [enemy({ sizeScale: 0.45 })];
    } else if (mode === 'boss') {
      var b = enemy({ isBoss: true, ratingBoost: 0.25, abilityCount: 3 });
      b.rating = Math.max(b.rating, 820);
      b.maxHp = Math.round(150 + b.rating * 0.09);
      b.sizeScale = 1.7;
      enemySpecs = [b];
      arenaKey = OB.pick(['lava', 'champions', 'factory']);
    } else if (mode === 'mirror') {
      var mirror = OB.makeSpec(playerSpec.name, {
        isPlayer: false, cosmetics: playerSpec.cosmetics, abilityCount: playerSpec.abilities.length,
        sizeScale: playerSpec.sizeScale
      });
      mirror.name = playerSpec.name + ' (злая копия)';
      mirror.rating = playerSpec.rating;
      mirror.maxHp = playerSpec.maxHp;
      mirror.dmgMul = playerSpec.dmgMul;
      mirror.abilities = playerSpec.abilities.slice();
      mirror.evilTint = true;
      enemySpecs = [mirror];
    } else if (mode === 'noRules') {
      enemySpecs = [enemy({})];
      modifiers = {
        lowGravity: Math.random() < 0.4,
        dmgMul: Math.random() < 0.4 ? 1.5 : 1
      };
      arenaKey = OB.pick(['factory', 'lava', 'roof', 'space']);
    } else if (mode === 'coolness') {
      var ce = enemy({});
      ce.rating = OB.rand(500, 1000) | 0;
      ce.maxHp = Math.round(100 + ce.rating * 0.075);
      enemySpecs = [ce];
      modifiers = { coolness: true };
    } else {
      enemySpecs = [enemy({})];
    }

    if (mode === 'huge') { playerSpec = OB.makeSpec(playerSpec.name, { isPlayer: true, cosmetics: playerSpec.cosmetics, sizeScale: 2.1, abilityCount: playerSpec.abilities.length }); playerSpec.abilities = this.playerSpec.abilities.slice(); }
    if (mode === 'tiny') { playerSpec = OB.makeSpec(playerSpec.name, { isPlayer: true, cosmetics: playerSpec.cosmetics, sizeScale: 0.45, abilityCount: playerSpec.abilities.length }); playerSpec.abilities = this.playerSpec.abilities.slice(); }

    if (mode === 'huge' || mode === 'tiny' || mode === 'boss') {
      if (!OB.Profile.hasArena('champions') && Math.random() < 0.5) arenaKey = 'factory';
    }

    return {
      playerSpec: playerSpec,
      enemySpecs: enemySpecs,
      arenaKey: arenaKey,
      modifiers: modifiers,
      label: this.label(),
      round: this.round,
      wave: this.wave,
      mode: mode,
      difficulty: this.difficulty
    };
  };

  /* returns {continue: bool, sessionWon: bool, message: string} */
  Runner.prototype.report = function (result) {
    this.history.push(result);
    if (this.mode === 'tournament') {
      if (!result.won) return { continue: false, sessionWon: false, message: 'Турнир проигран в раунде ' + (this.round + 1) };
      this.round++;
      if (this.round >= 4) return { continue: false, sessionWon: true, message: 'ТЫ ЧЕМПИОН ТУРНИРА!' };
      return { continue: true, sessionWon: false, message: 'Раунд пройден! Дальше — ' + this.label() };
    }
    if (this.mode === 'survival') {
      if (!result.won) return { continue: false, sessionWon: false, message: 'Волна ' + this.wave + ' оказалась последней' };
      this.wave++;
      if (this.wave > this.maxRound) return { continue: false, sessionWon: true, message: 'Ты выжил во всех волнах!' };
      return { continue: true, sessionWon: false, message: 'Волна пройдена! Следующая — ' + this.label() };
    }
    return { continue: false, sessionWon: result.won, message: result.won ? 'Победа!' : 'Поражение' };
  };

  /* heal between waves/rounds */
  Runner.prototype.healFactor = function () {
    if (this.mode === 'survival') return 0.34;
    if (this.mode === 'tournament') return 0.55;
    return 1;
  };
})();
