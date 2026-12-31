/* OBJECT SLAP BATTLE — profile, saves, economy, achievements, quests, daily rewards */
(function () {
  var OB = window.OB;

  function todayKey() {
    var d = new Date();
    return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
  }

  function defaultProfile() {
    return {
      version: 1,
      created: Date.now(),
      coins: 300,
      wins: 0, losses: 0, streak: 0, bestStreak: 0,
      xp: 0, level: 1,
      owned: ['skin_standard', 'eyes_round', 'hair_none', 'acc_none', 'glove_bare', 'slapfx_stars', 'victory_wave', 'arena_classic', 'snd_default'],
      equipped: { skin: 'standard', eyes: 'round', hair: 'none', acc: 'none', glove: 'bare', slapfx: 'stars', victory: 'wave', soundPack: 'default', arena: 'classic' },
      arenas: ['classic', 'roof', 'kitchen', 'factory'],
      achievements: [],
      flags: {},
      stats: {
        slaps: 0, hits: 0, dodges: 0, specials: 0, blocks: 0, maxComboEver: 0,
        plays: 0, creates: 0, chats: 0, bossWins: 0, royaleWins: 0, tournamentWins: 0,
        survivalBest: 0, modesPlayed: [], lolClicks: 0, lootOpened: 0
      },
      history: [],
      secrets: [],
      chatLog: [],
      quests: { date: '', list: [] },
      daily: { last: '', day: 0 },
      settings: {
        sfx: true, music: true, volume: 0.8, quality: 'auto', haptics: true,
        lolComments: true, difficulty: 'medium', mode: 'classic', shake: true
      },
      totalBattles: 0,
      seenIntro: false
    };
  }

  var P = (OB.Profile = {
    data: defaultProfile(),
    dirty: false
  });

  P.load = function () {
    var raw = OB.Store.read();
    var d = defaultProfile();
    if (raw && typeof raw === 'object') {
      /* shallow merge with defaults so new fields survive */
      Object.keys(d).forEach(function (k) {
        if (raw[k] === undefined) return;
        if (k === 'settings' || k === 'stats' || k === 'quests' || k === 'daily' || k === 'equipped') {
          Object.keys(d[k]).forEach(function (k2) {
            if (raw[k] && raw[k][k2] !== undefined) d[k][k2] = raw[k][k2];
          });
        } else {
          d[k] = raw[k];
        }
      });
    }
    P.data = d;
    P.ensureDaily();
    P.ensureQuests();
    return P.data;
  };

  P.save = function () {
    P.dirty = false;
    var ok = OB.Store.write(P.data);
    return ok;
  };
  P.autoSave = function () { P.save(); };

  P.reset = function () {
    P.data = defaultProfile();
    P.ensureDaily(); P.ensureQuests();
    P.save();
  };

  /* ------------------------------------------------------------- economy */
  P.addCoins = function (n) {
    P.data.coins = Math.max(0, Math.round(P.data.coins + n));
    this.save();
    return P.data.coins;
  };
  P.spend = function (n) {
    if (P.data.coins < n) return false;
    P.data.coins -= n;
    this.save();
    return true;
  };

  P.addXp = function (n) {
    P.data.xp += n;
    var lvl = P.levelFromXp(P.data.xp);
    var leveled = lvl > P.data.level;
    P.data.level = lvl;
    this.save();
    return leveled;
  };
  P.levelFromXp = function (xp) { return 1 + Math.floor(Math.sqrt(Math.max(0, xp) / 55)); };
  P.xpForLevel = function (lvl) { return Math.round(Math.pow(lvl - 1, 2) * 55); };
  P.xpProgress = function () {
    var l = P.data.level;
    var cur = P.data.xp - P.xpForLevel(l);
    var need = P.xpForLevel(l + 1) - P.xpForLevel(l);
    return { cur: Math.max(0, cur), need: Math.max(1, need), ratio: OB.clamp(cur / Math.max(1, need), 0, 1) };
  };

  /* --------------------------------------------------------------- items */
  P.owns = function (id) { return P.data.owned.indexOf(id) >= 0; };
  P.buy = function (id) {
    var it = OB.shopById(id);
    if (!it) return { ok: false, reason: 'notfound' };
    if (P.owns(id)) return { ok: false, reason: 'owned' };
    if (it.price > 0 && P.data.coins < it.price) return { ok: false, reason: 'coins' };
    if (it.price > 0) P.data.coins -= it.price;
    P.data.owned.push(id);
    if (it.cat === 'arena' && it.payload && it.payload.arena) P.unlockArena(it.payload.arena);
    P.data.stats.creates = P.data.stats.creates;
    P.save();
    return { ok: true, item: it };
  };
  P.equip = function (id) {
    var it = OB.shopById(id);
    if (!it) return false;
    if (!P.owns(id)) return false;
    var payload = it.payload || {};
    Object.keys(payload).forEach(function (k) {
      if (k === 'arena') { P.data.equipped.arena = payload.arena; return; }
      if (k === 'extra') return;
      if (k === 'soundPack') { P.data.equipped.soundPack = payload.soundPack; return; }
      if (k === 'skin' || k === 'eyes' || k === 'hair' || k === 'acc' || k === 'glove' || k === 'slapfx' || k === 'victory') {
        P.data.equipped[k] = payload[k];
      }
    });
    P.save();
    return true;
  };
  P.unlockArena = function (key) {
    if (P.data.arenas.indexOf(key) < 0) P.data.arenas.push(key);
    this.save();
  };
  P.hasArena = function (key) { return P.data.arenas.indexOf(key) >= 0; };

  /* ------------------------------------------------------------ secrets */
  P.findSecret = function (id) {
    if (P.data.secrets.indexOf(id) >= 0) return false;
    P.data.secrets.push(id);
    this.save();
    return true;
  };
  P.hasSecret = function (id) { return P.data.secrets.indexOf(id) >= 0; };

  /* ------------------------------------------------------------- quests */
  P.ensureQuests = function () {
    var t = todayKey();
    if (P.data.quests.date === t && P.data.quests.list.length) return;
    var templates = OB.shuffle(OB.QUEST_TEMPLATES).slice(0, 3);
    P.data.quests = {
      date: t,
      list: templates.map(function (tpl) {
        return { id: tpl.id, desc: tpl.desc, type: tpl.type, target: tpl.target, progress: 0, reward: tpl.reward, claimed: false };
      })
    };
    this.save();
  };
  P.track = function (type, amount) {
    amount = amount == null ? 1 : amount;
    var changed = false;
    (P.data.quests.list || []).forEach(function (q) {
      if (q.type !== type || q.claimed || q.progress >= q.target) return;
      q.progress = Math.min(q.target, q.progress + amount);
      changed = true;
    });
    if (changed) this.save();
  };
  P.claimQuest = function (idx) {
    var q = P.data.quests.list[idx];
    if (!q || q.claimed || q.progress < q.target) return false;
    q.claimed = true;
    P.data.coins += q.reward;
    P.save();
    return true;
  };

  /* --------------------------------------------------------------- daily */
  P.ensureDaily = function () {
    var t = todayKey();
    if (P.data.daily.last === t) return;
    /* new day: bump streak day for rewards */
    if (P.data.daily.last) {
      var prev = new Date(P.data.daily.last.split('-').join('/'));
      var now = new Date(t.split('-').join('/'));
      var diff = Math.round((now - prev) / 86400000);
      P.data.daily.day = diff === 1 ? (P.data.daily.day + 1) % 7 : 0;
    }
    P.data.daily.last = t;
    P.data.daily.claimed = false;
    this.save();
  };
  P.canClaimDaily = function () { return P.data.daily.last === todayKey() && !P.data.daily.claimed; };
  P.claimDaily = function () {
    if (!P.canClaimDaily()) return 0;
    var amt = OB.DAILY_REWARDS[P.data.daily.day % 7];
    P.data.daily.claimed = true;
    P.data.coins += amt;
    if (P.data.daily.day % 7 === 6) P.data.daily.day = 0; else P.data.daily.day++;
    P.save();
    return amt;
  };

  /* ---------------------------------------------------------------- loot */
  P.OPEN_COST = 400;
  P.openLoot = function () {
    if (P.data.coins < P.OPEN_COST) return { ok: false, reason: 'coins' };
    P.data.coins -= P.OPEN_COST;
    P.data.stats.lootOpened++;
    var rarity = OB.weighted(OB.LOOT_TABLE.map(function (t) { return [t.rarity, t.weight]; }));
    var pool = OB.SHOP.filter(function (i) { return i.rarity === rarity && !P.owns(i.id); });
    if (!pool.length) {
      /* fall back: any rarity not fully owned */
      var orders = ['epic', 'legendary', 'rare', 'mythic', 'uncommon', 'common', 'secret'];
      for (var i = 0; i < orders.length && !pool.length; i++) {
        pool = OB.SHOP.filter(function (it) { return it.rarity === orders[i] && !P.owns(it.id); });
      }
    }
    if (!pool.length) {
      P.data.coins += P.OPEN_COST + 250;
      P.save();
      return { ok: true, item: null, coins: 250, rarity: 'common', duplicate: true };
    }
    var item = OB.pick(pool);
    P.data.owned.push(item.id);
    if (item.cat === 'arena' && item.payload && item.payload.arena) P.unlockArena(item.payload.arena);
    P.save();
    return { ok: true, item: item, rarity: item.rarity };
  };

  /* --------------------------------------------------------- achievements */
  P.hasAch = function (id) { return P.data.achievements.indexOf(id) >= 0; };

  var COND = {
    first_win: function (p) { return p.wins >= 1; },
    ten_streak: function (p) { return p.bestStreak >= 10; },
    potato_win: function (p) { return !!p.flags.potatoWin; },
    boss_win: function (p) { return p.stats.bossWins >= 1; },
    secret_room: function (p) { return p.arenas.indexOf('lab') >= 0; },
    rating_1000: function (p) { return p.stats.maxRating >= 1000; },
    beat_cooler: function (p) { return !!p.flags.beatCooler; },
    all_secrets: function (p) { return p.secrets.length >= 8; },
    impossible_win: function (p) { return !!p.flags.impossibleWin; },
    tournament_win: function (p) { return p.stats.tournamentWins >= 1; },
    survival_10: function (p) { return p.stats.survivalBest >= 10; },
    royale_win: function (p) { return p.stats.royaleWins >= 1; },
    collector: function (p) { return p.owned.length >= 15; },
    rich: function (p) { return p.coins >= 5000; },
    slap_master: function (p) { return p.stats.hits >= 500; },
    combo_10: function (p) { return p.stats.maxComboEver >= 10; },
    chatty: function (p) { return p.stats.chats >= 20; },
    lol_fight: function (p) { return !!p.flags.lolFight; },
    mode_all: function (p) { return p.stats.modesPlayed.length >= 10; },
    level_10: function (p) { return p.level >= 10; },
    huge_win: function (p) { return !!p.flags.hugeWin; },
    tiny_win: function (p) { return !!p.flags.tinyWin; },
    no_rules_win: function (p) { return !!p.flags.noRulesWin; },
    coolness_trial: function (p) { return !!p.flags.coolnessTrialWin; },
    night_owl: function (p) { var h = new Date().getHours(); return h >= 0 && h < 5; },
    konami: function (p) { return !!p.flags.konami; },
    name_secret: function (p) { return (p.secrets || []).length > 0 && !!p.flags.nameSecret; },
    lol_7_clicks: function (p) { return p.stats.lolClicks >= 7; }
  };

  P.checkAchievements = function () {
    var p = P.data, unlocked = [];
    OB.ACHIEVEMENTS.forEach(function (a) {
      if (P.hasAch(a.id)) return;
      var fn = COND[a.id];
      if (fn && fn(p)) {
        p.achievements.push(a.id);
        p.coins += a.reward;
        unlocked.push(a);
      }
    });
    if (unlocked.length) P.save();
    return unlocked;
  };

  /* ------------------------------------------------------------- battle */
  P.recordBattle = function (res) {
    var p = P.data;
    p.totalBattles++;
    p.stats.plays++;
    this.track('plays', 1);
    if (p.stats.modesPlayed.indexOf(res.mode) < 0) p.stats.modesPlayed.push(res.mode);
    p.stats.slaps += res.stats.slaps;
    p.stats.hits += res.stats.hits;
    p.stats.dodges += res.stats.dodges;
    p.stats.specials += res.stats.specials;
    p.stats.blocks += res.stats.blocks;
    p.stats.maxComboEver = Math.max(p.stats.maxComboEver, res.stats.maxCombo);
    this.track('slaps', res.stats.slaps);
    this.track('dodges', res.stats.dodges);
    this.track('specials', res.stats.specials);
    if (res.stats.maxCombo >= 5) this.track('combo5', 1);

    var diffCfg = OB.DIFFICULTY[res.difficulty] || OB.DIFFICULTY.medium;
    var coins = 0;
    if (res.won) {
      p.wins++;
      p.streak++;
      p.bestStreak = Math.max(p.bestStreak, p.streak);
      coins = diffCfg.reward + Math.round(res.playerSpec.rating * 0.12);
      if (res.mode === 'boss') { p.stats.bossWins++; p.flags.bossWin = true; coins += 200; this.track('bosswin', 1); }
      if (res.mode === 'survival') { p.stats.survivalBest = Math.max(p.stats.survivalBest || 0, res.wave || 1); }
      if (res.playerSpec.arch && (res.playerSpec.arch.key === 'potato')) p.flags.potatoWin = true;
      if (res.playerSpec.rating + 200 <= (res.enemySpecs[0] ? res.enemySpecs[0].rating : 0)) p.flags.beatCooler = true;
      if (res.difficulty === 'impossible') p.flags.impossibleWin = true;
      if (res.mode === 'huge') p.flags.hugeWin = true;
      if (res.mode === 'tiny') p.flags.tinyWin = true;
      if (res.mode === 'noRules') p.flags.noRulesWin = true;
      if (res.mode === 'coolness') p.flags.coolnessTrialWin = true;
      this.track('wins', 1);
      OB.Audio.sfx('coin');
    } else {
      p.losses++;
      p.streak = 0;
      coins = Math.round(diffCfg.reward * 0.22);
    }
    p.coins += coins;
    var xpGain = res.won ? 55 + diffCfg.reward / 4 : 18;
    var leveled = this.addXp(xpGain);
    this.save();
    var unlocked = this.checkAchievements();
    return { coins: coins, xp: xpGain, leveled: leveled, achievements: unlocked };
  };

  P.addCreatedItem = function (spec) {
    var p = P.data;
    p.stats.creates++;
    this.track('creates', 1);
    p.stats.maxRating = Math.max(p.stats.maxRating || 0, spec.rating);
    if (spec.rating >= 700) this.track('cool700', 1);
    var entry = {
      name: spec.name, rating: spec.rating, arch: spec.arch.key,
      abilities: spec.abilities.slice(), when: Date.now()
    };
    p.history.unshift(entry);
    if (p.history.length > 60) p.history.length = 60;
    this.save();
    return entry;
  };

  P.applySettings = function () {
    OB.Audio.applySettings(P.data.settings);
  };
})();
