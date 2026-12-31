/* OBJECT SLAP BATTLE — battle engine, physics, combat, AI */
(function () {
  var OB = window.OB;

  /* =========================================================== DIFFICULTY */
  OB.DIFFICULTY = {
    novice: {
      key: 'novice', name: 'Новичок', icon: '🍼', color: '#7bd88f',
      desc: 'Редко атакует, почти не уклоняется',
      reaction: 0.85, aggression: 0.35, dodgeChance: 0.06, blockChance: 0.04, comboRate: 0.05,
      speed: 0.72, dmgMul: 0.78, attackCd: [1.5, 2.4], specialChance: 0.04,
      ratingBoost: -0.28, botAbilities: 1, cosmeticRank: 1, reward: 60
    },
    easy: {
      key: 'easy', name: 'Лёгкий', icon: '🙂', color: '#a0d8ef',
      desc: 'Простые атаки и несложное поведение',
      reaction: 0.55, aggression: 0.5, dodgeChance: 0.14, blockChance: 0.1, comboRate: 0.14,
      speed: 0.86, dmgMul: 0.9, attackCd: [1.1, 1.8], specialChance: 0.1,
      ratingBoost: -0.12, botAbilities: 1, cosmeticRank: 2, reward: 90
    },
    medium: {
      key: 'medium', name: 'Средний', icon: '😐', color: '#ffd166',
      desc: 'Использует комбинации и уклонения',
      reaction: 0.34, aggression: 0.66, dodgeChance: 0.28, blockChance: 0.2, comboRate: 0.3,
      speed: 1.0, dmgMul: 1.0, attackCd: [0.75, 1.3], specialChance: 0.2,
      ratingBoost: 0.05, botAbilities: 2, cosmeticRank: 3, reward: 140
    },
    hard: {
      key: 'hard', name: 'Сложный', icon: '😠', color: '#ff8a4c',
      desc: 'Контратакует и анализирует твои действия',
      reaction: 0.19, aggression: 0.82, dodgeChance: 0.44, blockChance: 0.3, comboRate: 0.48,
      speed: 1.08, dmgMul: 1.12, attackCd: [0.5, 0.95], specialChance: 0.34,
      ratingBoost: 0.2, botAbilities: 2, cosmeticRank: 5, reward: 220
    },
    impossible: {
      key: 'impossible', name: 'Невозможный', icon: '💀', color: '#ff3d81',
      desc: 'Очень быстрый, умный и тактически сильный',
      reaction: 0.11, aggression: 0.96, dodgeChance: 0.62, blockChance: 0.38, comboRate: 0.68,
      speed: 1.18, dmgMul: 1.24, attackCd: [0.34, 0.66], specialChance: 0.5,
      ratingBoost: 0.42, botAbilities: 3, cosmeticRank: 7, reward: 420
    }
  };
  OB.DIFF_ORDER = ['novice', 'easy', 'medium', 'hard', 'impossible'];

  /* ============================================================= RENDERER */
  var GFX = (OB.GFX = { renderer: null, canvas: null, quality: 'high' });
  GFX.initRenderer = function (canvas, quality) {
    if (GFX.renderer && GFX.canvas === canvas) { GFX.setQuality(quality); return GFX.renderer; }
    GFX.canvas = canvas;
    var opts = { canvas: canvas, antialias: quality !== 'low', alpha: false, powerPreference: 'high-performance' };
    try {
      GFX.renderer = new THREE.WebGLRenderer(opts);
    } catch (e) {
      try { GFX.renderer = new THREE.WebGLRenderer({ canvas: canvas }); } catch (e2) { return null; }
    }
    GFX.renderer.shadowMap.enabled = quality === 'high';
    GFX.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    GFX.renderer.outputColorSpace = THREE.SRGBColorSpace;
    GFX.setQuality(quality);
    return GFX.renderer;
  };
  GFX.setQuality = function (q) {
    if (q === 'auto') q = 'medium';
    GFX.quality = q;
    if (!GFX.renderer) return;
    var cap = q === 'high' ? 2 : q === 'medium' ? 1.5 : 1;
    GFX.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, cap));
    GFX.renderer.shadowMap.enabled = q === 'high';
    GFX.resize();
  };
  GFX.resize = function () {
    if (!GFX.renderer) return;
    var w = window.innerWidth, h = window.innerHeight;
    GFX.renderer.setSize(w, h, false);
  };
  window.addEventListener('resize', function () { GFX.resize(); });

  /* ================================================================= RK */
  function rand(a, b) { return a + Math.random() * (b - a); }

  var Entity = function (spec, battle, isPlayer) {
    this.spec = spec;
    this.battle = battle;
    this.isPlayer = isPlayer;
    this.char = OB.Char.build(spec);
    this.maxHp = spec.maxHp;
    this.hp = spec.maxHp;
    this.energy = 0;
    this.x = 0; this.z = 0; this.y = 0;
    this.vx = 0; this.vz = 0; this.vy = 0;
    this.facing = isPlayer ? 0 : Math.PI;
    this.alive = true;
    this.state = 'idle';
    this.attackT = -1;
    this.attackType = null;
    this.attackHit = false;
    this.dodgeT = 0; this.dodgeCd = 0;
    this.blockT = 0;
    this.hurtT = 0;
    this.stunT = 0;
    this.specialCd = 0;
    this.invuln = 0;
    this.combo = 0; this.comboT = 0;
    this.airborne = false;
    this.slowT = 0;
    this.shieldT = 0;
    this.speedT = 0;
    this.attackCd = 0;
    this.hits = 0; this.slaps = 0; this.dodges = 0; this.specials = 0; this.maxCombo = 0;
    this.kos = 0;
    this.target = null;
    this.animWalk = 0;
    this.glowFx = null;
    this.deathT = 0;
  };

  Entity.prototype.pos = function () { return new THREE.Vector3(this.x, this.char.height * 0.5 + this.y, this.z); };
  Entity.prototype.center = function () { return new THREE.Vector3(this.x, this.char.height * 0.55 + this.y, this.z); };
  Entity.prototype.headPos = function () { return new THREE.Vector3(this.x, this.char.height * 0.8 + this.y, this.z); };

  Entity.prototype.setEmotion = function (e) { this.char.setEmotion(e); };
  Entity.prototype.play = function (s, o) { this.char.play(s, o); };

  Entity.prototype.hasAbility = function (a) { return this.spec.abilities && this.spec.abilities.indexOf(a) >= 0; };

  Entity.prototype.hurt = function (dmg, from, opts) {
    if (!this.alive) return;
    if (this.invuln > 0 || this.dodgeT > 0) return;
    opts = opts || {};
    var blocked = this.blockT > 0 && !opts.unblockable;
    if (this.shieldT > 0) { dmg *= 0.35; }
    if (blocked) dmg *= 0.22;
    dmg = Math.max(1, Math.round(dmg));
    this.hp -= dmg;
    this.combo = 0;
    this.hurtT = blocked ? 0.14 : 0.32;
    this.char.hitFlash();
    if (!blocked) {
      this.play('hurt');
      this.setEmotion(opts.element === 'fire' ? 'shock' : (Math.random() < 0.5 ? 'hurt' : 'scream'));
      var dir = new THREE.Vector3(this.x - from.x, 0, this.z - from.z);
      if (dir.lengthSq() < 0.0001) dir.set(0, 0, 1);
      dir.normalize();
      var kb = (opts.knockback || 3.2) * (blocked ? 0.2 : 1);
      this.vx += dir.x * kb;
      this.vz += dir.z * kb;
      if (opts.launch) { this.vy = 4.4; this.airborne = true; }
      if (opts.stun) this.stunT = Math.max(this.stunT, opts.stun);
      if (opts.slow) this.slowT = Math.max(this.slowT, opts.slow);
      this.word = opts.word;
    } else {
      this.setEmotion('angry');
      this.vx += (this.x - from.x) * 0.6;
      this.vz += (this.z - from.z) * 0.6;
    }
    if (this.hp <= 0) {
      this.hp = 0;
      this.alive = false;
      this.state = 'ko';
      this.play('defeat');
      this.setEmotion('scream');
      this.deathT = 0;
      this.vx = 0; this.vz = 0;
    }
    return dmg;
  };

  /* ============================================================== BATTLE */
  var Battle = (OB.Battle = function (opts) {
    this.opts = opts || {};
    this.canvas = this.opts.canvas;
    this.diff = OB.DIFFICULTY[this.opts.difficulty] || OB.DIFFICULTY.medium;
    this.mode = this.opts.mode || 'classic';
    this.quality = this.opts.quality || 'high';
    this.arenaKey = this.opts.arenaKey || 'classic';
    this.entities = [];
    this.player = null;
    this.time = 0;
    this.timeLeft = this.opts.timeLimit || 95;
    this.running = false;
    this.paused = false;
    this.ended = false;
    this.shake = 0;
    this.hitstop = 0;
    this.timeScale = 1;
    this.pointer = new THREE.Vector2();
    this.moveVec = new THREE.Vector2();
    this.keys = {};
    this.modifiers = this.opts.modifiers || null;
    this.eventT = 0;
    this.lolCommentT = 0;
    this.stats = { slaps: 0, hits: 0, dodges: 0, specials: 0, maxCombo: 0, blocks: 0 };
  });

  Battle.prototype.init = function () {
    var self = this;
    var renderer = GFX.initRenderer(this.canvas, this.quality);
    if (!renderer) { if (this.opts.onError) this.opts.onError('WebGL недоступен'); return false; }
    this.renderer = renderer;

    this.scene = new THREE.Scene();
    var cfg = OB.arenaByKey(this.arenaKey);
    this.scene.background = new THREE.Color(cfg.sky);
    this.scene.fog = new THREE.Fog(cfg.fog[0], cfg.fog[1], cfg.fog[2]);

    this.camera = new THREE.PerspectiveCamera(52, window.innerWidth / window.innerHeight, 0.1, 320);
    this.camera.position.set(0, 5, 11);
    this.camera.lookAt(0, 1.2, 0);

    this.arena = OB.Arena.build(this.arenaKey, this.quality);
    this.scene.add(this.arena.group);

    /* FX overlay */
    var overlay = this.opts.fxLayer || null;
    OB.FX.init(this.scene, overlay);

    /* player */
    var pSpec = this.opts.playerSpec;
    var player = new Entity(pSpec, this, true);
    player.x = -3.4; player.z = 0;
    player.facing = Math.PI / 2;
    this.player = player;
    this.entities.push(player);
    this.scene.add(player.char.group);

    /* enemies */
    var eSpecs = this.opts.enemySpecs || [];
    eSpecs.forEach(function (es, i) {
      var e = new Entity(es, self, false);
      var ang = eSpecs.length === 1 ? 0 : (i / eSpecs.length) * Math.PI * 2;
      var rad = eSpecs.length === 1 ? 3.4 : 5.2;
      e.x = Math.cos(ang) * rad + (eSpecs.length === 1 ? 3.4 : 0);
      e.z = Math.sin(ang) * rad;
      e.facing = Math.PI;
      e.ai = new OB.AI(e, self, self.diff);
      self.entities.push(e);
      self.scene.add(e.char.group);
    });

    /* arena modifiers */
    this.applyModifiers();
    if (this.opts.playerHpRatio != null) {
      player.hp = Math.max(1, Math.round(player.maxHp * OB.clamp(this.opts.playerHpRatio, 0.05, 1)));
    }

    this.running = true;
    this.bindInput();
    if (OB.Audio.settings.music) OB.Audio.startMusic('battle');
    this.lastT = OB.now();
    this.loop();
    return true;
  };

  Battle.prototype.applyModifiers = function () {
    var m = this.modifiers || {};
    if (m.lowGravity) this.gravityMul = 0.55;
    if (m.dmgMul) this.dmgMul = m.dmgMul;
    if (m.speedMul) this.speedMul = m.speedMul;
    this.gravityMul = this.gravityMul || 1 * (this.arena.lowGravity || 1);
    this.dmgMul = this.dmgMul || 1;
    this.speedMul = this.speedMul || 1;
  };

  /* ------------------------------------------------------------- input */
  Battle.prototype.bindInput = function () {
    var self = this;
    if (this._bound) return;
    this._bound = true;
    this._kdown = function (ev) {
      var k = ev.key ? ev.key.toLowerCase() : '';
      self.keys[k] = true;
      if (k === 'j' || k === 'a' || k === 'ф') { self.action('slapL'); ev.preventDefault(); }
      else if (k === 'k' || k === 'd' || k === 'в') { self.action('slapR'); ev.preventDefault(); }
      else if (k === 'l' || k === 's') { self.action('dodge'); ev.preventDefault(); }
      else if (k === ' ') { self.action('jump'); ev.preventDefault(); }
      else if (k === 'e' || k === 'у') { self.action('special'); ev.preventDefault(); }
      else if (k === 'shift' || k === 'b') { self.action('block'); ev.preventDefault(); }
      else if (k === 'escape' || k === 'p') { if (self.opts.onPauseToggle) self.opts.onPauseToggle(); }
    };
    this._kup = function (ev) {
      var k = ev.key ? ev.key.toLowerCase() : '';
      self.keys[k] = false;
    };
    window.addEventListener('keydown', this._kdown);
    window.addEventListener('keyup', this._kup);
  };

  Battle.prototype.unbindInput = function () {
    if (this._kdown) window.removeEventListener('keydown', this._kdown);
    if (this._kup) window.removeEventListener('keyup', this._kup);
    this._bound = false;
  };

  Battle.prototype.move = function (x, y) { this.moveVec.set(x, y); };

  Battle.prototype.action = function (name) {
    if (!this.running || this.paused || this.ended) return;
    var p = this.player;
    if (!p.alive) return;
    var self = this;
    if (name === 'slapL' || name === 'slapR') {
      if (p.attackT >= 0 || p.attackCd > 0 || p.hurtT > 0 || p.stunT > 0) return;
      if (p.blockT > 0) return;
      p.attackType = name;
      p.attackT = 0;
      p.attackHit = false;
      p.attackDur = 0.36;
      if (p.airborne) p.attackDur = 0.3;
      p.play(name, { duration: p.attackDur * 0.95 });
      p.slaps++;
      this.stats.slaps++;
      OB.Audio.sfx('whoosh', 0.5);
    } else if (name === 'dodge') {
      if (p.dodgeCd > 0 || p.hurtT > 0) return;
      p.dodgeT = 0.34;
      p.dodgeCd = p.hasAbility('superDodge') ? 0.2 : 0.62;
      p.dodges++;
      this.stats.dodges++;
      p.play('dodge');
      OB.Audio.sfx('dodge');
      OB.vibrate(12);
    } else if (name === 'jump') {
      if (p.airborne || p.y > 0.02) return;
      var jp = p.hasAbility('superJump') ? 10.4 : 7.4;
      p.vy = jp;
      p.airborne = true;
      p.play('jump');
      OB.Audio.sfx('jump');
    } else if (name === 'block') {
      p.blockT = 0.55;
      p.play('block');
      OB.Audio.sfx('block');
    } else if (name === 'special') {
      this.useSpecial(p);
    }
  };

  Battle.prototype.doSpecial = function (ent, abilityId) {
    var self = this;
    var ab = OB.ABILITIES[abilityId];
    if (!ab) return;
    ent.specials++;
    ent.energy -= 100;
    ent.specialCd = 1.1;
    ent.play('special');
    ent.setEmotion('angry');
    OB.Audio.sfx('special');
    this.shake = Math.max(this.shake, 0.35);
    OB.FX.ring(ent.center(), ab.color || 0xffffff, 2.2);
    if (this.opts.onEvent) this.opts.onEvent('special', { ent: ent, ability: ab });

    var target = this.nearestEnemy(ent);
    if (!target) return;
    setTimeout(function () {
      if (!self.running || self.ended) return;
      var dist = self.dist(ent, target);
      if (abilityId === 'shield') { ent.shieldT = 5; return; }
      if (abilityId === 'speed') { ent.speedT = 5; return; }
      if (abilityId === 'heal') { ent.hp = Math.min(ent.maxHp, ent.hp + 22); return; }
      if (abilityId === 'quake') {
        self.shake = 0.8;
        self.entities.forEach(function (o) {
          if (o !== ent && o.alive && self.dist(ent, o) < 9) self.applyHit(ent, o, { power: ab.power, ability: ab, unblockable: true });
        });
        OB.Audio.sfx('explode');
        return;
      }
      if (dist < 4.2) {
        if (abilityId === 'multiSlap') {
          for (var i = 0; i < 3; i++) {
            (function (k) {
              setTimeout(function () { if (self.running && target.alive) self.applyHit(ent, target, { power: ab.power, ability: ab }); }, k * 160);
            })(i);
          }
        } else {
          self.applyHit(ent, target, { power: ab.power, ability: ab });
        }
      }
    }, 240);
  };

  Battle.prototype.useSpecial = function (ent) {
    if (ent.specialCd > 0) return;
    if (ent.energy < 100) { OB.Audio.sfx('deny'); return; }
    var pool = ent.spec.abilities && ent.spec.abilities.length ? ent.spec.abilities : ['megaSlap'];
    var id = pool[Math.floor(Math.random() * pool.length)];
    this.doSpecial(ent, id);
  };

  /* ------------------------------------------------------------ helpers */
  Battle.prototype.dist = function (a, b) {
    var dx = a.x - b.x, dz = a.z - b.z;
    return Math.sqrt(dx * dx + dz * dz);
  };

  Battle.prototype.nearestEnemy = function (ent) {
    var best = null, bd = 1e9;
    for (var i = 0; i < this.entities.length; i++) {
      var o = this.entities[i];
      if (o === ent || !o.alive) continue;
      if (ent.isPlayer && o.isPlayer) continue;
      var d = this.dist(ent, o);
      if (d < bd) { bd = d; best = o; }
    }
    return best;
  };

  Battle.prototype.attackRange = function (a, b) {
    return (a.char.width + b.char.width) * 0.5 + 0.95;
  };

  Battle.prototype.applyHit = function (attacker, target, opts) {
    opts = opts || {};
    if (!target.alive || !attacker.alive) return;
    var ability = opts.ability;
    var base = 6.4 * this.dmgMul * (this.arena.damageMul || 1);
    var comboMul = 1 + Math.min(0.6, attacker.combo * 0.11);
    var coolW = (this.modifiers && this.modifiers.coolness) ? 1.05 : 0.34;
    var ratingMul = OB.clamp(1 + (attacker.spec.rating - target.spec.rating) / 1000 * coolW, 0.5, 1.75);
    var dmg = base * attacker.spec.dmgMul * comboMul * ratingMul * (this.diff && !attacker.isPlayer ? this.diff.dmgMul : 1);
    var word = 'ХЛОП!';
    var element = null;
    var knock = 3.0;
    var launch = false, stun = 0, slow = 0;

    if (opts.power) dmg *= 1 + opts.power;
    if (attacker.airborne) { dmg *= 1.32; word = 'БАМ!'; launch = true; }
    if (ability) {
      word = OB.pick(['БУМ!', 'БАБАХ!', 'ХРЯСЬ!', 'ШЛЁП!']);
      knock += ability.power * 4;
      element = ability.id === 'fireSlap' ? 'fire' : ability.id === 'shockSlap' ? 'shock' : null;
      if (ability.id === 'shockSlap') stun = 1.2;
      if (ability.id === 'slow') slow = 2.4;
      if (ability.id === 'knockback') knock += 5;
      if (ability.id === 'megaSlap') launch = true;
      if (ability.id === 'fireSlap') launch = true;
    } else if (attacker.combo >= 3) { word = 'КОМБО!'; }
    else if (Math.random() < 0.3) word = OB.pick(['ХЛОП!', 'ШЛЁП!', 'ХЛОПОК!', 'ПОЩЁЧИНА!', 'ШМЯК!']);

    /* counter-attack bonus: hitting a target that is mid-attack or just dodged */
    if (target.state === 'hurt' || (target.combo > 0 && target.hurtT > 0)) dmg *= 1.1;

    var crit = Math.random() < OB.clamp(0.05 + (attacker.spec.rating - target.spec.rating) / 3000, 0.02, 0.25);
    if (crit) { dmg *= 1.7; word = 'КРИТ!'; }

    var dealt = target.hurt(Math.round(dmg), attacker, {
      knockback: knock, launch: launch, stun: stun, slow: slow, element: element, word: word
    });
    if (dealt == null) {
      /* dodged */
      if (target.isPlayer) OB.Audio.sfx('dodge');
      if (this.opts.onEvent) this.opts.onEvent('miss', { attacker: attacker, target: target });
      return;
    }
    var blocked = target.blockT > 0 && !opts.unblockable;
    attacker.combo++;
    attacker.comboT = 2.4;
    attacker.maxCombo = Math.max(attacker.maxCombo, attacker.combo);
    this.stats.maxCombo = Math.max(this.stats.maxCombo, attacker.combo);
    attacker.energy = Math.min(100, attacker.energy + (attacker.isPlayer ? 13 : 10));
    target.energy = Math.min(100, target.energy + 6);
    attacker.hits++;
    if (attacker.isPlayer) this.stats.hits++;

    /* audio + fx */
    var impactPos = target.center();
    if (!blocked) {
      OB.Audio.slap(crit || ability ? 1.7 : 1.0);
      var color = 0xffffff;
      var fxType = (attacker.isPlayer ? (attacker.spec.cosmetics.slapfx || 'stars') : 'stars');
      if (opts.ability) color = ability.color;
      else if (fxType === 'fire') color = 0xff6a00;
      else if (fxType === 'shock') color = 0x66ccff;
      else if (fxType === 'hearts') color = 0xff6b9d;
      else if (fxType === 'boom') color = 0xffb020;
      else if (fxType === 'rainbow') color = new THREE.Color().setHSL(Math.random(), 1, 0.6).getHex();
      else color = 0xffe066;
      OB.FX.burst(impactPos, color, crit ? 20 : 12, { speed: 5, star: fxType === 'stars' });
      OB.FX.ring(impactPos, color, 1.4);
      OB.FX.comic(word, impactPos.clone().add(new THREE.Vector3(0, 0.35, 0)), this.camera, crit ? '#ffe066' : '#fff');
      this.shake = Math.max(this.shake, crit ? 0.5 : 0.26);
      if (crit || ability) { this.hitstop = 0.055; }
      OB.vibrate(crit ? 40 : 18);
    } else {
      OB.Audio.sfx('block');
      OB.FX.burst(impactPos, 0x9ad8ff, 8, { speed: 3 });
      this.shake = Math.max(this.shake, 0.14);
      this.stats.blocks++;
    }
    if (this.opts.onEvent) {
      this.opts.onEvent('hit', {
        attacker: attacker, target: target, dmg: dealt, crit: crit, blocked: blocked,
        combo: attacker.combo, ability: ability, word: word
      });
    }
    /* combo remarks */
    if (attacker.isPlayer && attacker.combo === 3 && this.opts.onEvent) {
      this.opts.onEvent('comment', { key: 'commentCombo', ctx: { combo: 3, name: target.spec.name } });
    }
  };

  /* ------------------------------------------------------------- update */
  Battle.prototype.loop = function () {
    if (!this.running) return;
    var self = this;
    var now = OB.now();
    var dt = Math.min(0.05, (now - this.lastT) / 1000);
    this.lastT = now;
    if (!this.paused && !this.ended) this.update(dt);
    this.render(dt);
    this._raf = requestAnimationFrame(function () { self.loop(); });
  };

  Battle.prototype.update = function (dt) {
    if (this.hitstop > 0) { this.hitstop -= dt; dt *= 0.25; }
    this.time += dt;
    this.timeLeft = Math.max(0, this.timeLeft - dt);
    if (this.timeLeft <= 0) this.finishByTime();
    if (this.ended) return;

    var self = this;
    var allies = this.entities.filter(function (e) { return e.alive; });
    var aliveEnemies = this.entities.filter(function (e) { return e.alive && !e.isPlayer; });

    /* --- player input movement (camera relative) --- */
    var p = this.player;
    if (p.alive) {
      var mx = this.moveVec.x, mz = this.moveVec.y;
      var kx = 0, kz = 0;
      if (this.keys['a'] || this.keys['ф']) kx -= 1;
      if (this.keys['d'] || this.keys['в']) kx += 1;
      if (this.keys['w'] || this.keys['ц']) kz -= 1;
      if (this.keys['s'] || this.keys['ы']) kz += 1;
      if (kx || kz) { mx = kx; mz = kz; }
      if ((mx || mz) && p.hurtT <= 0 && p.stunT <= 0 && p.state !== 'hurt') {
        var cf = new THREE.Vector3();
        this.camera.getWorldDirection(cf);
        cf.y = 0;
        if (cf.lengthSq() < 0.0001) cf.set(0, 0, 1);
        cf.normalize();
        var cr = new THREE.Vector3().crossVectors(cf, new THREE.Vector3(0, 1, 0)).normalize();
        var wx = cf.x * (-mz) + cr.x * mx;
        var wz = cf.z * (-mz) + cr.z * mx;
        this.moveEntity(p, wx, wz, dt, 1);
      }
    }

    /* --- entities --- */
    this.entities.forEach(function (e) {
      if (e.alive && !e.isPlayer && e.ai) e.ai.update(dt);
      self.updateEntity(e, dt);
    });

    /* --- win/lose --- */
    if (!this.ended && aliveEnemies.length === 0) this.finish(true);
    if (!this.ended && !this.player.alive) this.finish(false);
    /* royale: last one standing */
    if (!this.ended && this.mode === 'royale' && aliveEnemies.length === 1 && false) { }

    /* --- random events for "no rules" --- */
    if (this.mode === 'noRules') {
      this.eventT -= dt;
      if (this.eventT <= 0) { this.eventT = rand(7, 12); this.randomEvent(); }
    }

    /* --- camera --- */
    this.updateCamera(dt);
    /* --- fx --- */
    OB.FX.update(dt);
    this.arena.update(dt, this.time);
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 1.6);

    /* --- low hp remarks --- */
    if (this.opts.onEvent && this.time - (this._lowHpT || 0) > 12) {
      var pr = this.player.hp / this.player.maxHp;
      if (pr < 0.3 && pr > 0) {
        this._lowHpT = this.time;
        this.opts.onEvent('comment', { key: 'commentLowHP', ctx: {} });
      }
    }

    /* --- hud callback --- */
    if (this.opts.onFrame) {
      this.opts.onFrame({
        playerHp: this.player.hp / this.player.maxHp,
        playerHpVal: Math.ceil(this.player.hp),
        playerMaxHp: this.player.maxHp,
        playerEnergy: this.player.energy,
        combo: this.player.combo,
        timeLeft: this.timeLeft,
        enemies: this.entities.filter(function (e) { return !e.isPlayer; }).map(function (e) {
          return { name: e.spec.name, hp: Math.max(0, e.hp), maxHp: e.maxHp, ratio: Math.max(0, e.hp / e.maxHp), alive: e.alive, rating: e.spec.rating, abilities: e.spec.abilities };
        }),
        playerRating: this.player.spec.rating,
        playerName: this.player.spec.name,
        playerAbilities: this.player.spec.abilities
      });
    }
  };

  Battle.prototype.moveEntity = function (e, mx, mz, dt, mul) {
    var len = Math.sqrt(mx * mx + mz * mz);
    var speed = 3.5 * (this.speedMul || 1) * (e.speedT > 0 ? 1.35 : 1) * (e.slowT > 0 ? 0.55 : 1);
    if (e.devSpeed) speed *= e.devSpeed;
    if (len > 0.001) {
      mx /= len; mz /= len;
      e.vx += mx * speed * 9 * dt * (mul || 1);
      e.vz += mz * speed * 9 * dt * (mul || 1);
      if (e.state !== 'walk' && e.attackT < 0 && e.hurtT <= 0) e.play('walk', { speed: 1 });
      e.animWalk = 1;
    } else {
      e.animWalk = 0;
    }
  };

  Battle.prototype.updateEntity = function (e, dt) {
    var self = this;
    /* timers */
    if (e.attackCd > 0) e.attackCd -= dt;
    if (e.dodgeCd > 0) e.dodgeCd -= dt;
    if (e.dodgeT > 0) e.dodgeT -= dt;
    if (e.blockT > 0) e.blockT -= dt;
    if (e.hurtT > 0) e.hurtT -= dt;
    if (e.stunT > 0) e.stunT -= dt;
    if (e.specialCd > 0) e.specialCd -= dt;
    if (e.invuln > 0) e.invuln -= dt;
    if (e.slowT > 0) e.slowT -= dt;
    if (e.shieldT > 0) e.shieldT -= dt;
    if (e.speedT > 0) e.speedT -= dt;
    if (e.comboT > 0) { e.comboT -= dt; if (e.comboT <= 0) e.combo = 0; }
    if (e.energy < 100) e.energy = Math.min(100, e.energy + dt * 4.2);

    /* facing toward nearest enemy */
    var target = this.nearestEnemy(e);
    if (target && (e.hurtT <= 0 || !e.alive)) {
      var ang = Math.atan2(target.x - e.x, target.z - e.z);
      var diff = ((ang - e.facing + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
      e.facing += diff * Math.min(1, dt * 7);
    }

    /* attack lifecycle */
    if (e.attackT >= 0) {
      e.attackT += dt;
      var hitTime = OB.clamp(e.attackDur * 0.42, 0.08, 0.2);
      if (!e.attackHit && e.attackT >= hitTime) {
        e.attackHit = true;
        this.resolveMelee(e);
      }
      if (e.attackT >= e.attackDur) {
        e.attackT = -1;
        e.attackCd = e.isPlayer ? 0.06 : rand(0.05, 0.16);
        if (e.hurtT <= 0) e.play('idle');
      }
    }

    /* physics */
    var friction = e.airborne ? 0.985 : 0.86;
    e.x += e.vx * dt;
    e.z += e.vz * dt;
    e.vx *= Math.pow(friction, dt * 60);
    e.vz *= Math.pow(friction, dt * 60);

    /* gravity / jumping */
    var grav = -24 * (this.gravityMul || 1);
    if (e.airborne || e.y > 0) {
      e.vy += grav * dt;
      e.y += e.vy * dt;
      if (e.y <= 0) {
        e.y = 0; e.vy = 0;
        if (e.airborne) {
          e.airborne = false;
          OB.Audio.sfx('land', 0.6);
          OB.FX.burst(new THREE.Vector3(e.x, 0.1, e.z), 0xcfd8e3, 6, { speed: 2.4 });
          if (e.state === 'jump') e.play('idle');
        }
      }
    }

    /* clamp to arena */
    var R = this.arena.radius - 0.9;
    var d = Math.sqrt(e.x * e.x + e.z * e.z);
    if (d > R) {
      e.x = e.x / d * R;
      e.z = e.z / d * R;
      e.vx *= -0.25; e.vz *= -0.25;
    }

    /* between-fighter separation */
    for (var i = 0; i < this.entities.length; i++) {
      var o = this.entities[i];
      if (o === e || !o.alive) continue;
      var dx = e.x - o.x, dz = e.z - o.z;
      var minD = (e.char.width + o.char.width) * 0.45 + 0.28;
      var dd = Math.sqrt(dx * dx + dz * dz);
      if (dd < minD && dd > 0.001) {
        var push = (minD - dd) * 0.5;
        e.x += dx / dd * push; e.z += dz / dd * push;
      }
    }

    /* walk vs idle animation */
    if (e.alive && e.attackT < 0 && e.hurtT <= 0 && e.state !== 'dodge' && e.state !== 'special' && !e.airborne) {
      var moving = Math.abs(e.vx) + Math.abs(e.vz) > 0.6;
      if (moving && e.state !== 'walk') e.play('walk', { speed: 1 });
      else if (!moving && (e.state === 'walk')) e.play('idle');
      else if (!moving && e.state !== 'idle' && e.state !== 'block' && e.state !== 'taunt') {
        if (e.state !== 'idle') e.play('idle');
      }
    }
    /* emotions */
    if (e.alive && e.hurtT <= 0 && e.attackT < 0) {
      if (e.hp / e.maxHp < 0.25) e.setEmotion('hurt');
      else if (e.combo >= 2) e.setEmotion('smug');
      else if (e.state === 'block') e.setEmotion('angry');
      else e.setEmotion('normal');
    }
    /* ko tumble */
    if (!e.alive) {
      e.deathT += dt;
      e.y = Math.max(0, e.y - dt * 2);
    }

    /* transform */
    var g = e.char.group;
    g.position.set(e.x, e.y, e.z);
    g.rotation.y = e.facing;
    e.char.update(dt);
  };

  Battle.prototype.resolveMelee = function (e) {
    var self = this;
    var target = this.nearestEnemy(e);
    if (!target) return;
    var d = this.dist(e, target);
    var range = this.attackRange(e, target);
    /* facing check */
    var ang = Math.atan2(target.x - e.x, target.z - e.z);
    var diff = Math.abs(((ang - e.facing + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
    if (d <= range && diff < 1.25) {
      var abilityChance = e.isPlayer ? 0.32 : 0.4;
      var abil = null;
      if (e.spec.abilities && e.spec.abilities.length && Math.random() < abilityChance) {
        var pool = e.spec.abilities.filter(function (a) {
          return ['fireSlap', 'shockSlap', 'megaSlap', 'slow', 'knockback', 'multiSlap'].indexOf(a) >= 0;
        });
        if (pool.length) abil = OB.ABILITIES[OB.pick(pool)];
      }
      this.applyHit(e, target, { ability: abil });
    } else {
      OB.Audio.sfx('whiff');
      if (e.isPlayer && Math.random() < 0.2 && this.opts.onEvent) {
        this.opts.onEvent('comment', { key: 'taunt', ctx: { name: target.spec.name } });
      }
    }
  };

  Battle.prototype.randomEvent = function () {
    var events = [
      function () { this.modifiers = { dmgMul: 2 }; this.dmgMul = 2; this.announce('ВСЁ ВДВОЕ БОЛЬНЕЕ!', '#ff6a00'); },
      function () { this.modifiers = { lowGravity: true }; this.gravityMul = 0.5; this.announce('НИЗКАЯ ГРАВИТАЦИЯ!', '#7cf6ff'); },
      function () { this.gravityMul = 1; this.dmgMul = 1; this.speedMul = 1.6; this.announce('ВСЕ УСКОРИЛИСЬ!', '#ffe066'); },
      function () {
        this.announce('МЕТЕОРИТ!', '#ff3d81');
        var self = this;
        this.entities.forEach(function (e) {
          if (e.alive) {
            var pos = new THREE.Vector3(e.x, 0.4, e.z);
            OB.FX.burst(pos, 0xff6a00, 16, { speed: 7 });
            OB.Audio.sfx('explode');
            e.hurt(9, { x: e.x + 1, z: e.z }, { knockback: 5, launch: true });
          }
        });
      },
      function () { this.announce('ЛОЛ ВМЕШАЛСЯ!', '#00ffd0'); this.entities.forEach(function (e) { if (e.alive) e.play('taunt'); }); },
      function () { this.speedMul = 1; this.dmgMul = 1; this.gravityMul = 1; this.announce('ПРАВИЛА ВЕРНУЛИСЬ (НЕТ)', '#bb6bff'); }
    ];
    var ev = OB.pick(events).bind(this);
    try { ev(); } catch (err) { }
    if (this.opts.onEvent) this.opts.onEvent('modifier', {});
  };

  Battle.prototype.announce = function (text, color) {
    if (this.opts.onAnnounce) this.opts.onAnnounce(text, color || '#fff');
    OB.Audio.sfx('pop');
  };

  Battle.prototype.finishByTime = function () {
    var pHp = this.player.hp / this.player.maxHp;
    var best = 0;
    this.entities.forEach(function (e) { if (!e.isPlayer && e.alive) best = Math.max(best, e.hp / e.maxHp); });
    this.finish(pHp >= best);
  };

  Battle.prototype.finish = function (won) {
    if (this.ended) return;
    this.ended = true;
    var self = this;
    this.player.play(won ? 'victory' : 'defeat');
    this.player.setEmotion(won ? 'laugh' : 'scream');
    this.entities.forEach(function (e) {
      if (!e.isPlayer) {
        if (won && e.alive) { e.alive = false; e.play('defeat'); e.setEmotion('scream'); }
        else if (!won && e.alive) { e.play('victory'); e.setEmotion('laugh'); }
      }
    });
    if (won) {
      OB.Audio.sfx('win');
      var self2 = this;
      for (var i = 0; i < 3; i++) {
        (function (k) {
          setTimeout(function () {
            if (!self2.running) return;
            var pos = new THREE.Vector3(self2.player.x + rand(-1.5, 1.5), 2 + Math.random() * 2, self2.player.z + rand(-1.5, 1.5));
            OB.FX.burst(pos, new THREE.Color().setHSL(Math.random(), 1, 0.6).getHex(), 14, { speed: 3, gravity: -3 });
          }, k * 260);
        })(i);
      }
    } else {
      OB.Audio.sfx('lose');
    }
    setTimeout(function () {
      if (self.opts.onEnd) self.opts.onEnd(self.result(won));
    }, 1700);
  };

  Battle.prototype.result = function (won) {
    return {
      won: won,
      playerSpec: this.player.spec,
      enemySpecs: this.entities.filter(function (e) { return !e.isPlayer; }).map(function (e) { return e.spec; }),
      playerHp: Math.max(0, Math.round(this.player.hp)),
      playerMaxHp: this.player.maxHp,
      stats: {
        slaps: this.stats.slaps, hits: this.stats.hits, dodges: this.stats.dodges,
        specials: this.stats.specials, maxCombo: this.stats.maxCombo, blocks: this.stats.blocks
      },
      duration: Math.round(this.time),
      mode: this.mode,
      difficulty: this.diff.key
    };
  };

  /* -------------------------------------------------------------- camera */
  Battle.prototype.updateCamera = function (dt) {
    var p = this.player;
    var target = this.nearestEnemy(p);
    var cam = this.camera;

    var wantAspect = window.innerWidth / Math.max(1, window.innerHeight);
    var portrait = wantAspect < 0.95;
    var wantFov = portrait ? 64 : 52;
    if (Math.abs(cam.aspect - wantAspect) > 0.001 || Math.abs(cam.fov - wantFov) > 0.01) {
      cam.aspect = wantAspect;
      cam.fov = wantFov;
      cam.updateProjectionMatrix();
    }

    var mid = new THREE.Vector3(p.x, 0, p.z);
    if (target) mid.lerp(new THREE.Vector3(target.x, 0, target.z), 0.5);

    var dir = new THREE.Vector3(0, 0, 1);          /* player -> enemy */
    var sep = 4;
    if (target) {
      dir.set(target.x - p.x, 0, target.z - p.z);
      sep = dir.length();
      if (sep < 0.001) dir.set(0, 0, 1); else dir.normalize();
    }

    var desired, look;
    if (portrait) {
      /* phones: over-the-shoulder view so both fighters fit the narrow frame */
      var back = 6.2 + sep * 0.30;
      var side = OB.clamp(1.9 + sep * 0.06, 1.9, 2.6);
      var perpP = new THREE.Vector3(-dir.z, 0, dir.x);
      desired = new THREE.Vector3(
        p.x - dir.x * back + perpP.x * side,
        4.4 + sep * 0.10,
        p.z - dir.z * back + perpP.z * side
      );
      look = new THREE.Vector3(mid.x + dir.x * 0.9, 0.85, mid.z + dir.z * 0.9);
    } else {
      /* desktop / landscape: classic side view, slightly behind the player */
      var perp = new THREE.Vector3(-dir.z, 0, dir.x);
      var camBack = OB.clamp(sep * 0.05, 0.22, 0.52);
      var offset = perp.clone().multiplyScalar(1).add(dir.clone().multiplyScalar(-camBack)).normalize();
      var dist = OB.clamp(5.7 + sep * 0.36, 5.7, 9.6);
      var height = OB.clamp(2.9 + sep * 0.15, 2.9, 4.5);
      desired = new THREE.Vector3(mid.x + offset.x * dist, height, mid.z + offset.z * dist);
      look = new THREE.Vector3(mid.x, 1.35, mid.z);
    }

    cam.position.lerp(desired, Math.min(1, dt * (portrait ? 3.6 : 3.0)));
    cam.lookAt(look);

    if (this.shake > 0) {
      cam.position.x += rand(-1, 1) * this.shake * 0.34;
      cam.position.y += rand(-1, 1) * this.shake * 0.28;
      cam.position.z += rand(-1, 1) * this.shake * 0.34;
    }
  };

  Battle.prototype.render = function () {
    if (this.renderer && this.scene && this.camera) {
      this.renderer.render(this.scene, this.camera);
    }
  };

  Battle.prototype.setPaused = function (p) {
    this.paused = p;
    this.lastT = OB.now();
  };

  Battle.prototype.stop = function () {
    this.running = false;
    this.unbindInput();
    if (this._raf) cancelAnimationFrame(this._raf);
    OB.FX.clear();
    if (this.arena) this.arena.dispose();
    this.entities.forEach(function (e) { if (e.char && e.char.dispose) e.char.dispose(); });
    this.scene = null;
  };

  /* ================================================================= AI == */
  var AI = (OB.AI = function (ent, battle, diff) {
    this.e = ent;
    this.b = battle;
    this.d = diff;
    this.thinkT = 0;
    this.dodgeReact = 0;
    this.planT = rand(0.2, 0.6);
    this.aggro = rand(0.8, 1.2);
    this.lastPlayerAttackT = -1;
    this.strafeDir = Math.random() < 0.5 ? 1 : -1;
    this.strafeT = rand(1, 2.5);
    this.comboLeft = 0;
    this.specialWait = rand(2, 6);
  });

  AI.prototype.update = function (dt) {
    var e = this.e, b = this.b, d = this.d;
    if (!e.alive) return;
    var target = b.nearestEnemy(e);
    if (!target) return;
    if (e.hurtT > 0 || e.stunT > 0) return;

    var dist = b.dist(e, target);
    var range = b.attackRange(e, target);
    var player = b.player;

    this.strafeT -= dt;
    if (this.strafeT <= 0) { this.strafeDir *= -1; this.strafeT = rand(1.1, 2.6); }

    /* --- reaction to player's incoming attack --- */
    if (player && player.attackT >= 0 && player.attackT < 0.12 && target === player) {
      if (this.lastPlayerAttackT < 0) {
        this.lastPlayerAttackT = b.time;
        this.dodgeReact = d.reaction * rand(0.7, 1.3);
        this.pendingReaction = Math.random() < d.dodgeChance ? 'dodge' : (Math.random() < d.blockChance ? 'block' : 'counter');
      }
    } else if (!player || player.attackT < 0) {
      this.lastPlayerAttackT = -1;
    }
    if (this.pendingReaction) {
      this.dodgeReact -= dt;
      if (this.dodgeReact <= 0) {
        var act = this.pendingReaction;
        this.pendingReaction = null;
        if (dist < range + 1.4) {
          if (act === 'dodge' && e.dodgeCd <= 0) {
            e.dodgeT = 0.34; e.dodgeCd = 0.7; e.dodges++; e.play('dodge');
            /* dodging sideways */
            var side = this.strafeDir;
            e.vx += Math.cos(e.facing) * side * 8;
            e.vz += -Math.sin(e.facing) * side * 8;
          } else if (act === 'block' && e.blockT <= 0) {
            e.blockT = 0.6; e.play('block');
          } else if (act === 'counter' && e.attackCd <= 0) {
            this.attack();
          }
        }
      }
      return;
    }

    /* --- special ability --- */
    this.specialWait -= dt;
    if (e.energy >= 100 && e.specialCd <= 0 && this.specialWait <= 0 && Math.random() < d.specialChance * dt * 4) {
      b.useSpecial(e);
      this.specialWait = rand(3, 7);
      return;
    }

    /* --- movement & attacks --- */
    this.thinkT -= dt;
    var moveX = 0, moveZ = 0;
    var ideal = range * 0.72;
    if (dist > range * 0.95) {
      var dx = target.x - e.x, dz = target.z - e.z;
      var len = Math.sqrt(dx * dx + dz * dz) || 1;
      moveX = dx / len; moveZ = dz / len;
      /* strafe a bit while approaching */
      moveX += -dz / len * 0.25 * this.strafeDir;
      moveZ += dx / len * 0.25 * this.strafeDir;
    } else if (dist < ideal) {
      var bx = e.x - target.x, bz = e.z - target.z;
      var bl = Math.sqrt(bx * bx + bz * bz) || 1;
      moveX = bx / bl * 0.5; moveZ = bz / bl * 0.5;
      moveX += -bz / bl * 0.5 * this.strafeDir;
      moveZ += bx / bl * 0.5 * this.strafeDir;
    } else {
      /* in range: circle around */
      var cx = target.x - e.x, cz = target.z - e.z;
      var cl = Math.sqrt(cx * cx + cz * cz) || 1;
      moveX = -cz / cl * this.strafeDir * 0.8;
      moveZ = cx / cl * this.strafeDir * 0.8;
      if (Math.random() < 0.4) { moveX *= 1.4; moveZ *= 1.4; }
    }
    b.moveEntity(e, moveX, moveZ, dt, 1);
    if (moveX || moveZ) {
      if (e.state !== 'walk' && e.attackT < 0 && e.hurtT <= 0) e.play('walk', { speed: 1 });
    }

    if (this.thinkT <= 0) {
      this.thinkT = d.attackCd[0] + Math.random() * (d.attackCd[1] - d.attackCd[0]);
      var aggressionRoll = Math.random() * this.aggro;
      if (dist <= range * 1.02 && e.attackCd <= 0 && aggressionRoll < d.aggression) {
        this.attack();
        /* combos */
        if (Math.random() < d.comboRate) {
          var self = this;
          setTimeout(function () {
            if (self.b.running && e.alive && e.attackCd <= 0) self.attack();
          }, rand(320, 460));
        }
      } else if (dist > range && Math.random() < 0.08) {
        /* jump attack */
        if (!e.airborne && e.y <= 0.02) { e.vy = 7.4; e.airborne = true; e.play('jump'); }
      }
    }
  };

  AI.prototype.attack = function () {
    var e = this.e;
    if (!e.alive || e.attackT >= 0 || e.attackCd > 0 || e.hurtT > 0 || e.stunT > 0) return;
    var side = Math.random() < 0.5 ? 'slapL' : 'slapR';
    e.attackType = side;
    e.attackT = 0;
    e.attackHit = false;
    e.attackDur = 0.3 * (2 - this.d.speed);
    e.play(side, { duration: e.attackDur * 0.95 });
    e.slaps++;
    if (Math.random() < 0.4) OB.Audio.sfx('whoosh', 0.35);
  };
})();
