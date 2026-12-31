/* OBJECT SLAP BATTLE — procedural characters: coolness, specs, 3D model, face, animation rig */
(function () {
  var OB = window.OB;
  var C = (OB.Char = {});

  /* ===================================================== ARCHETYPE PICKING */
  OB.detectArch = function (name) {
    var t = OB.lower(name);
    var best = null, bestLen = 0;
    for (var i = 0; i < OB.ARCH.length; i++) {
      var a = OB.ARCH[i];
      for (var j = 0; j < a.kw.length; j++) {
        var kw = a.kw[j];
        if (kw && t.indexOf(kw) >= 0 && kw.length > bestLen) { best = a; bestLen = kw.length; }
      }
    }
    if (best) return best;
    var keys = Object.keys(OB.ARCH_ALIAS);
    for (var k = 0; k < keys.length; k++) {
      if (t.indexOf(keys[k]) >= 0) {
        var key = OB.ARCH_ALIAS[keys[k]];
        for (var m = 0; m < OB.ARCH.length; m++) if (OB.ARCH[m].key === key) return OB.ARCH[m];
      }
    }
    /* fuzzy: any archetype keyword partially inside a long word */
    for (var n = 0; n < OB.ARCH.length; n++) {
      var ar = OB.ARCH[n];
      for (var q = 0; q < ar.kw.length; q++) {
        var word = ar.kw[q];
        if (word.length > 4 && (t.indexOf(word.substring(0, word.length - 1)) >= 0)) return ar;
      }
    }
    return OB.ARCH[OB.ARCH.length - 1]; /* generic */
  };

  /* ============================================================== COOLNESS */
  OB.coolness = function (name, arch, opts) {
    opts = opts || {};
    var t = OB.lower(name);
    var rng = OB.rngFor(name + '|' + arch.key);
    var secret = OB.SECRET_NAMES[t];

    var letters = t.replace(/[^а-яa-z0-9]/g, '');
    var words = t.split(/\s+/).filter(function (w) { return w.length > 0; });

    /* originality */
    var coolHits = 0;
    for (var i = 0; i < OB.COOL_WORDS.length; i++) if (t.indexOf(OB.COOL_WORDS[i]) >= 0) coolHits++;
    var digits = (t.match(/[0-9]/g) || []).length;
    var latinMix = /[a-z]/i.test(t) && /[а-я]/i.test(t) ? 1 : 0;
    var orig = 55 + Math.min(110, letters.length * 7) + Math.min(70, words.length * 34) +
      Math.min(90, coolHits * 42) + Math.min(40, digits * 16) + latinMix * 26;
    orig = Math.min(260, Math.round(orig));

    /* looks */
    var looks = 55 + Math.round(arch.rarity * 150) + (arch.deco ? arch.deco.length * 6 : 0) + Math.round(rng() * 20);
    looks = Math.min(220, looks);

    /* rarity */
    var rarity = 30 + Math.round(arch.rarity * 140) + Math.round(rng() * 10);
    rarity = Math.min(180, rarity);

    /* abilities */
    var abilityCount = opts.abilityCount;
    if (abilityCount == null) abilityCount = 1 + (rng() > 0.62 ? 1 : 0) + (rng() > 0.9 ? 1 : 0);
    var abil = Math.min(200, abilityCount * 62);

    /* size & details */
    var size = 40 + Math.round(OB.clamp((arch.h - 0.8) * 90, 0, 70)) + (arch.float ? 20 : 0) + (arch.glow ? 18 : 0);
    size = Math.min(140, size);

    var total = orig + looks + rarity + abil + size;
    total = Math.round(total * (0.94 + rng() * 0.12));
    if (opts.sizeBoost) total = Math.round(total * opts.sizeBoost);
    total = OB.clamp(total, 1, 1000);

    if (secret) total = Math.max(total, 880);
    if (t === 'лол' || t === 'lol') total = 1000;

    return {
      rating: total,
      breakdown: {
        'Оригинальность': orig,
        'Внешний вид': looks,
        'Редкость': rarity,
        'Способности': abil,
        'Размер и детали': size
      },
      abilityCount: abilityCount
    };
  };

  /* ================================================================ SPECS */
  var RECENT = [];
  OB.noteRecent = function (n) { RECENT.push(OB.lower(n)); if (RECENT.length > 40) RECENT.shift(); };
  OB.isRecent = function (n) { return RECENT.indexOf(OB.lower(n)) >= 0; };

  function abilitiesFor(seed, count) {
    var rng = OB.rngFor('ab' + seed);
    var pool = OB.shuffle(OB.PLAYER_ABILITIES);
    return pool.slice(0, Math.max(0, Math.min(count, pool.length)));
  }

  OB.makeSpec = function (name, opts) {
    opts = opts || {};
    name = String(name || '').trim();
    if (!name) name = 'Загадочная Штука';
    name = name.substring(0, 34);
    var arch = opts.arch || OB.detectArch(name);
    if (opts.forceArch === 'random') {
      var cands = OB.ARCH.filter(function (a) { return a.key !== 'generic'; });
      arch = OB.pick(cands);
    }
    var ratingInfo = OB.coolness(name, arch, { abilityCount: opts.abilityCount, sizeBoost: opts.sizeBoost });
    var abilityCount = opts.abilityCount != null ? opts.abilityCount : ratingInfo.abilityCount;
    var spec = {
      name: name,
      arch: arch,
      rating: ratingInfo.rating,
      breakdown: ratingInfo.breakdown,
      rarity: rarityForRating(ratingInfo.rating, arch),
      abilities: opts.abilities || abilitiesFor(name + arch.key, abilityCount),
      cosmetics: opts.cosmetics || defaultCosmetics(),
      sizeScale: opts.sizeScale || 1,
      isPlayer: !!opts.isPlayer,
      isBoss: !!opts.isBoss,
      seed: OB.hash32(name + arch.key),
      tilt: (OB.rngFor(name + 'tilt')() - 0.5) * 0.16,
      hue: OB.rngFor(name + 'hue')() * 360
    };
    spec.maxHp = Math.round(100 + spec.rating * 0.075 + (spec.isBoss ? 90 : 0));
    spec.dmgMul = 1 + (spec.rating - 500) / 1000 * 0.30;
    OB.noteRecent(name);
    return spec;
  };

  function rarityForRating(r, arch) {
    if (r >= 950) return 'mythic';
    if (r >= 840) return 'legendary';
    if (r >= 700) return 'epic';
    if (r >= 540) return 'rare';
    if (r >= 380) return 'uncommon';
    return arch.rarity > 0.7 ? 'rare' : 'common';
  }

  function defaultCosmetics() {
    return {
      skin: 'standard', eyes: 'round', hair: 'none', acc: 'none', glove: 'bare',
      slapfx: 'stars', victory: 'wave', soundPack: 'default'
    };
  }
  OB.defaultCosmetics = defaultCosmetics;

  OB.cosmeticsFromProfile = function (profile) {
    var c = defaultCosmetics();
    var eq = profile.equipped || {};
    ['skin', 'eyes', 'hair', 'acc', 'glove', 'slapfx', 'victory', 'soundPack'].forEach(function (k) {
      if (eq[k]) c[k] = eq[k];
    });
    return c;
  };

  /* ------------------------------------------------------------- bot items */
  OB.makeBotSpec = function (opts) {
    opts = opts || {};
    var diff = opts.difficulty || 'medium';
    var tries = 0, name = '', arch = null;
    var styleRoll = Math.random();
    do {
      tries++;
      if (opts.weird && Math.random() < 0.3) {
        name = OB.pick(OB.BOT_WEIRD);
      } else if (styleRoll < 0.34) {
        var base = OB.pick(OB.BOT_NOUNS);
        name = OB.pick(OB.BOT_PREFIX) + ' ' + base;
      } else if (styleRoll < 0.58) {
        name = OB.pick(OB.BOT_ADJ) + ' ' + OB.pick(OB.BOT_NOUNS);
      } else if (styleRoll < 0.78) {
        name = OB.pick(OB.BOT_NOUNS) + ' ' + OB.pick(OB.BOT_SUFFIX);
      } else {
        name = OB.pick(OB.BOT_NOUNS);
      }
      arch = OB.detectArch(name);
    } while ((OB.isRecent(name) || arch.key === 'generic') && tries < 25 && !opts.allowGeneric);
    if (arch.key === 'generic' && tries >= 25) name = OB.pick(OB.BOT_PREFIX) + ' ' + OB.pick(OB.BOT_NOUNS);

    /* difficulty raises the power ceiling */
    var diffCfg = OB.DIFFICULTY[diff] || OB.DIFFICULTY.medium;
    var boost = 1 + diffCfg.ratingBoost + (opts.ratingBoost || 0);
    var spec = OB.makeSpec(name, {
      isBoss: opts.isBoss,
      sizeScale: opts.sizeScale || 1,
      sizeBoost: opts.sizeScale ? 1 + (opts.sizeScale - 1) * 0.35 : 0,
      abilityCount: opts.abilityCount != null ? opts.abilityCount : diffCfg.botAbilities,
      cosmetics: botCosmetics(diffCfg, name)
    });
    spec.rating = OB.clamp(Math.round(spec.rating * boost), 1, 1000);
    spec.maxHp = Math.round(100 + spec.rating * 0.075 + (spec.isBoss ? 90 : 0));
    spec.dmgMul = 1 + (spec.rating - 500) / 1000 * 0.30;
    if (opts.isBoss) {
      spec.abilities = OB.pickMany(['multiSlap', 'quake', 'megaSlap', 'heal', 'shield', 'shockSlap'], 3);
    }
    spec.aiName = name;
    return spec;
  };

  function botCosmetics(diffCfg, name) {
    var c = defaultCosmetics();
    var rng = OB.rngFor('cos' + name);
    var owned = OB.SHOP.filter(function (it) { return it.payload && it.cat !== 'arena'; });
    function pickOf(catKey, chance) {
      if (rng() > chance) return;
      var list = owned.filter(function (i) {
        var k = Object.keys(i.payload)[0];
        return i.cat === catKey && OB.RARITY[i.rarity].rank <= diffCfg.cosmeticRank;
      });
      if (!list.length) return;
      var it = list[Math.floor(rng() * list.length)];
      Object.keys(it.payload).forEach(function (k) { if (k !== 'arena') c[k] = it.payload[k]; });
    }
    pickOf('skin', 0.5); pickOf('face', 0.45); pickOf('hair', 0.4);
    pickOf('acc', 0.35); pickOf('glove', 0.4); pickOf('slapfx', 0.3);
    return c;
  }

  /* ====================================================== MODEL / RIG ==== */
  var MAT_CACHE = {};
  function mat(color, opt) {
    opt = opt || {};
    var key = 'm' + color + '_' + (opt.rough || 0.7) + '_' + (opt.metal || 0) + '_' + (opt.emiss || 0) + '_' + (opt.op || 1) + '_' + (opt.flat ? 1 : 0);
    if (MAT_CACHE[key]) return MAT_CACHE[key];
    var m;
    if (opt.basic) {
      m = new THREE.MeshBasicMaterial({ color: color });
    } else {
      m = new THREE.MeshStandardMaterial({
        color: color,
        roughness: opt.rough == null ? 0.72 : opt.rough,
        metalness: opt.metal == null ? 0.05 : opt.metal,
        emissive: opt.emiss ? opt.emissColor || color : 0x000000,
        emissiveIntensity: opt.emiss || 0,
        transparent: (opt.op != null && opt.op < 1),
        opacity: opt.op == null ? 1 : opt.op,
        flatShading: !!opt.flat
      });
    }
    MAT_CACHE[key] = m;
    return m;
  }
  C.mat = mat;
  C.clearMatCache = function () {
    Object.keys(MAT_CACHE).forEach(function (k) { MAT_CACHE[k].dispose(); });
    MAT_CACHE = {};
  };

  function mesh(geo, material, x, y, z) {
    var m = new THREE.Mesh(geo, material);
    if (x != null) m.position.set(x, y, z);
    m.castShadow = true; m.receiveShadow = false;
    return m;
  }

  /* ------------------------------------------------------------ skin tint */
  function skinAppearance(spec, base) {
    var skin = (spec.cosmetics && spec.cosmetics.skin) || 'standard';
    var col = new THREE.Color(base);
    var opt = { rough: 0.7, metal: 0.08 };
    if (skin === 'gold') { col = new THREE.Color(0xffc61a); opt = { rough: 0.22, metal: 0.95 }; }
    else if (skin === 'chrome') { col = new THREE.Color(0xdfe9f2); opt = { rough: 0.08, metal: 1.0 }; }
    else if (skin === 'neon') { col = new THREE.Color(0x39ff88); opt = { rough: 0.35, metal: 0.1, emiss: 0.85, emissColor: 0x39ff88 }; }
    else if (skin === 'holo') { col = new THREE.Color(0x66e0ff); opt = { rough: 0.1, metal: 0.4, emiss: 0.5, emissColor: 0x66e0ff, op: 0.72 }; }
    else if (skin === 'glitch') { col = new THREE.Color(0xff0077); opt = { rough: 0.6, metal: 0.2, emiss: 0.25, emissColor: 0x00ffcc }; }
    else if (skin === 'rainbow') { col = new THREE.Color(0xff66cc); opt = { rough: 0.3, metal: 0.2, emiss: 0.35, emissColor: 0xffffff }; }
    else if (skin === 'void') { col = new THREE.Color(0x0a0610); opt = { rough: 0.9, metal: 0.1, emiss: 0.35, emissColor: 0x7a2bff }; }
    else if (skin === 'toaster') { col = new THREE.Color(0xc9a227); opt = { rough: 0.25, metal: 0.85 }; }
    else if (skin === 'lol') { col = new THREE.Color(0x2b0b3a); opt = { rough: 0.5, metal: 0.3, emiss: 0.3, emissColor: 0xff2d6b }; }
    else {
      /* subtle per-item hue variation so two "generic" objects differ */
      var hsl = { h: 0, s: 0, l: 0 };
      col.getHSL(hsl);
      col.setHSL((hsl.h + (spec.hue || 0) / 360 * 0.12) % 1, hsl.s, hsl.l);
    }
    return { color: col.getHex(), opt: opt, rainbow: skin === 'rainbow', glitch: skin === 'glitch' };
  }

  /* ---------------------------------------------------------------- mouths */
  var MOUTH_CACHE = {};
  function mouthTexture(emotion, color) {
    var key = emotion + '_' + (color || 0x3a1010);
    if (MOUTH_CACHE[key]) return MOUTH_CACHE[key];
    var cv = document.createElement('canvas');
    cv.width = 128; cv.height = 72;
    var g = cv.getContext('2d');
    g.clearRect(0, 0, 128, 72);
    g.lineJoin = 'round'; g.lineCap = 'round';
    var dark = '#2a0a0a', lip = '#7a1c28', tongue = '#ff6b81', teeth = '#fffdf5';
    g.strokeStyle = lip; g.lineWidth = 6;

    function smileLine(curve) {
      g.beginPath();
      g.moveTo(26, 34);
      g.quadraticCurveTo(64, 34 + curve, 102, 34);
      g.stroke();
    }
    if (emotion === 'normal') {
      g.strokeStyle = lip; g.lineWidth = 6; smileLine(14);
    } else if (emotion === 'happy' || emotion === 'laugh') {
      g.fillStyle = dark; g.beginPath();
      g.moveTo(24, 28); g.quadraticCurveTo(64, 28 + (emotion === 'laugh' ? 46 : 34), 104, 28);
      g.quadraticCurveTo(64, 22, 24, 28); g.closePath(); g.fill();
      g.fillStyle = tongue; g.beginPath(); g.ellipse(64, 50, 22, 10, 0, 0, 6.3); g.fill();
      g.fillStyle = teeth; g.beginPath(); g.moveTo(30, 29); g.lineTo(98, 29); g.lineTo(94, 36); g.quadraticCurveTo(64, 40, 34, 36); g.closePath(); g.fill();
      g.strokeStyle = lip; g.lineWidth = 4; g.stroke();
    } else if (emotion === 'angry') {
      g.fillStyle = dark; g.beginPath();
      g.moveTo(30, 44); g.quadraticCurveTo(64, 22, 98, 44); g.quadraticCurveTo(64, 36, 30, 44); g.closePath(); g.fill();
      g.fillStyle = teeth; g.beginPath(); g.moveTo(38, 40); g.lineTo(90, 40); g.lineTo(84, 46); g.lineTo(44, 46); g.closePath(); g.fill();
    } else if (emotion === 'hurt' || emotion === 'shock') {
      g.fillStyle = dark; g.beginPath(); g.ellipse(64, 40, emotion === 'shock' ? 18 : 13, emotion === 'shock' ? 22 : 16, 0, 0, 6.3); g.fill();
      g.strokeStyle = lip; g.lineWidth = 4; g.stroke();
    } else if (emotion === 'sad') {
      g.beginPath(); g.moveTo(30, 46); g.quadraticCurveTo(64, 26, 98, 46); g.stroke();
    } else if (emotion === 'smug') {
      g.beginPath(); g.moveTo(34, 38); g.quadraticCurveTo(76, 40, 100, 26); g.stroke();
    } else if (emotion === 'kiss') {
      g.fillStyle = lip; g.beginPath(); g.ellipse(64, 38, 12, 9, 0, 0, 6.3); g.fill();
      g.fillStyle = '#ff9fb0'; g.beginPath(); g.ellipse(64, 36, 7, 4, 0, 0, 6.3); g.fill();
    } else if (emotion === 'scream') {
      g.fillStyle = dark; g.beginPath(); g.ellipse(64, 40, 24, 28, 0, 0, 6.3); g.fill();
      g.fillStyle = lip; g.beginPath(); g.ellipse(64, 40, 24, 28, 0, 0, 6.3); g.stroke();
      g.fillStyle = tongue; g.beginPath(); g.ellipse(64, 56, 14, 8, 0, 0, 6.3); g.fill();
    } else {
      smileLine(12);
    }
    var tex = new THREE.CanvasTexture(cv);
    tex.needsUpdate = true;
    MOUTH_CACHE[key] = tex;
    return tex;
  }

  /* ================================================================ BUILD */
  C.build = function (spec) {
    var arch = spec.arch || OB.ARCH[OB.ARCH.length - 1];
    var s = spec.sizeScale || 1;
    var w = arch.w * s, h = arch.h * s, d = arch.d * s;
    var app = skinAppearance(spec, arch.color);
    var bodyMat = mat(app.color, app.opt);

    var group = new THREE.Group();
    var stand = new THREE.Group();          /* lifts the model so feet touch y=0 */
    var legDrop = 0.395 * s;
    stand.position.y = h / 2 + legDrop;
    group.add(stand);
    var bodyPivot = new THREE.Group();
    stand.add(bodyPivot);

    /* ---------------- body ---------------- */
    var body = new THREE.Group();
    bodyPivot.add(body);
    var bodyMeshes = [];
    var geo;
    if (arch.round) {
      geo = new THREE.SphereGeometry(Math.max(w, h) / 2, 18, 14);
      var bm = new THREE.Mesh(geo, bodyMat);
      bm.scale.set(1, h / Math.max(w, h), d / Math.max(w, h));
      bodyMeshes.push(bm);
    } else if (arch.flat) {
      geo = new THREE.CylinderGeometry(w / 2, w / 2, Math.max(0.12, h), 20);
      bodyMeshes.push(new THREE.Mesh(geo, bodyMat));
    } else {
      geo = new THREE.BoxGeometry(w, h, d, 1, 1, 1);
      bodyMeshes.push(new THREE.Mesh(geo, bodyMat));
    }
    bodyMeshes.forEach(function (m) { m.castShadow = true; m.receiveShadow = true; body.add(m); });

    /* ---------------- decorations ---------------- */
    (arch.deco || []).forEach(function (dd) {
      var kind = dd[0], m = null;
      var c = dd[dd.length - 1];
      var cn = new THREE.Color(c);
      var hsl = { h: 0, s: 0, l: 0 }; cn.getHSL(hsl);
      cn.setHSL((hsl.h + (spec.hue || 0) / 720) % 1, hsl.s, hsl.l);
      var cm = mat(cn.getHex(), { rough: 0.55, metal: 0.25 });
      if (kind === 'box') m = new THREE.Mesh(new THREE.BoxGeometry(dd[1] * s, dd[2] * s, dd[3] * s), cm);
      else if (kind === 'cyl') m = new THREE.Mesh(new THREE.CylinderGeometry(dd[1] * s, dd[1] * s, dd[2] * s, 14), cm);
      else if (kind === 'sph') m = new THREE.Mesh(new THREE.SphereGeometry(dd[1] * s, 12, 10), cm);
      else if (kind === 'cone') m = new THREE.Mesh(new THREE.ConeGeometry(dd[1] * s, dd[2] * s, 12), cm);
      else if (kind === 'torus') m = new THREE.Mesh(new THREE.TorusGeometry(dd[1] * s, dd[2] * s, 8, 18), cm);
      else if (kind === 'screen') {
        m = new THREE.Mesh(new THREE.PlaneGeometry(dd[1] * s, dd[2] * s),
          mat(c, { rough: 0.15, metal: 0.3, emiss: 0.55, emissColor: c }));
      }
      if (!m) return;
      var idx = kind === 'box' ? 4 : kind === 'screen' ? 3 : 2;
      var px = dd[idx], py = dd[idx + 1], pz = dd[idx + 2];
      m.position.set(px * s, py * s, pz * s);
      if (dd[kind === 'box' ? 8 : (kind === 'screen' ? 6 : 5)] != null) {
        var rot = dd[kind === 'box' ? 8 : (kind === 'screen' ? 6 : 5)];
        if (kind === 'torus' || kind === 'cone') m.rotation.x = rot;
      }
      m.castShadow = true;
      body.add(m);
    });

    /* ---------------- face ---------------- */
    var front = (arch.round ? Math.max(w, h) / 2 * (d / Math.max(w, h)) : d / 2);
    var faceY = h * 0.16;
    var faceGroup = new THREE.Group();
    faceGroup.position.set(0, faceY, front + 0.012 * s);
    body.add(faceGroup);

    var eyeStyle = (spec.cosmetics && spec.cosmetics.eyes) || 'round';
    var eyeGap = Math.min(w * 0.26, 0.34 * s) + 0.02 * s;
    var eyeR = Math.min(w, h * 1.15) * 0.135;
    eyeR = OB.clamp(eyeR, 0.045 * s, 0.16 * s);
    eyeR = Math.min(eyeR, h * 0.22);
    eyeGap = Math.min(eyeGap, Math.max(0, w * 0.5 - eyeR * 1.15));
    var eyes = [];

    function makeEye(sign) {
      var g = new THREE.Group();
      var whiteMat = mat(0xfdfdff, { rough: 0.25, basic: true });
      var pupilMat = mat(0x14141f, { rough: 0.2, basic: true });
      if (eyeStyle === 'mono' && sign < 0) { g.visible = false; return g; }
      var white, pupil, r = eyeR;
      if (eyeStyle === 'mono') { r = eyeR * 1.9; eyeGap = 0; }
      if (eyeStyle === 'cyber') {
        white = new THREE.Mesh(new THREE.BoxGeometry(r * 2.2, r * 1.4, r * 0.5), mat(0x39d3ff, { emiss: 1, emissColor: 0x39d3ff, basic: true }));
        pupil = new THREE.Mesh(new THREE.BoxGeometry(r * 0.5, r * 0.9, r * 0.3), pupilMat);
      } else if (eyeStyle === 'angry') {
        white = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), whiteMat);
        white.scale.set(1, 0.78, 0.7);
        pupil = new THREE.Mesh(new THREE.SphereGeometry(r * 0.45, 10, 8), pupilMat);
      } else if (eyeStyle === 'cute') {
        white = new THREE.Mesh(new THREE.SphereGeometry(r * 1.15, 14, 12), whiteMat);
        pupil = new THREE.Mesh(new THREE.SphereGeometry(r * 0.62, 10, 8), pupilMat);
      } else if (eyeStyle === 'star') {
        white = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), whiteMat);
        var star = new THREE.Shape();
        for (var i = 0; i < 10; i++) {
          var ang = (i / 10) * Math.PI * 2;
          var rad = i % 2 === 0 ? r * 0.85 : r * 0.36;
          if (i === 0) star.moveTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
          else star.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
        }
        pupil = new THREE.Mesh(new THREE.ShapeGeometry(star), mat(0xffd400, { emiss: 0.7, emissColor: 0xffd400, basic: true }));
        pupil.position.z = r * 0.82;
      } else if (eyeStyle === 'laser') {
        white = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), whiteMat);
        pupil = new THREE.Mesh(new THREE.SphereGeometry(r * 0.5, 10, 8), mat(0xff2020, { emiss: 1.2, emissColor: 0xff2020, basic: true }));
        var beam = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.12, r * 0.4, s * 2.4, 6),
          new THREE.MeshBasicMaterial({ color: 0xff3b3b, transparent: true, opacity: 0.28 }));
        beam.rotation.x = Math.PI / 2;
        beam.position.z = s * 1.2;
        g.add(beam);
      } else if (eyeStyle === 'lol') {
        white = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), whiteMat);
        pupil = new THREE.Mesh(new THREE.SphereGeometry(r * 0.4, 10, 8), pupilMat);
        white.scale.set(1.1, 0.9, 0.7);
      } else {
        white = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 12), whiteMat);
        pupil = new THREE.Mesh(new THREE.SphereGeometry(r * 0.5, 10, 8), pupilMat);
      }
      if (eyeStyle !== 'cyber') {
        var rim = new THREE.Mesh(new THREE.TorusGeometry(r * 1.02, r * 0.14, 6, 16), mat(0x15121c, { basic: true }));
        rim.position.z = r * 0.35;
        g.add(rim);
      }
      white.position.set(0, 0, 0);
      pupil.position.set(0, 0, r * 0.72);
      if (eyeStyle === 'cyber') pupil.position.z = r * 0.4;
      g.add(white); g.add(pupil);
      g.position.x = sign * eyeGap;
      /* eyebrows */
      if (eyeStyle !== 'cyber' && eyeStyle !== 'mono') {
        var brow2 = new THREE.Mesh(new THREE.BoxGeometry(r * 1.9, r * 0.34, r * 0.32), mat(0x1a1420, { basic: true }));
        brow2.position.set(sign * -r * 0.1, r * 1.16, r * 0.46);
        brow2.rotation.z = sign * 0.24;
        g.add(brow2);
      }
      if (eyeStyle === 'angry' || eyeStyle === 'lol') {
        var brow = new THREE.Mesh(new THREE.BoxGeometry(r * 2.1, r * 0.4, r * 0.4), mat(0x1a1a24, { basic: true }));
        brow.position.set(sign * -r * 0.15, r * 1.15, r * 0.3);
        brow.rotation.z = sign * 0.4;
        g.add(brow);
      }
      g.userData.pupil = pupil;
      g.userData.white = white;
      eyes.push(g);
      return g;
    }
    faceGroup.add(makeEye(-1));
    faceGroup.add(makeEye(1));

    /* mouth: canvas-textured plane */
    var mouthTex = mouthTexture('normal');
    var mouthMat = new THREE.MeshBasicMaterial({ map: mouthTex, transparent: true, depthWrite: false });
    var mouthW = Math.min(w * 0.62, 0.62 * s);
    var mouthH = Math.min(mouthW * 0.56, Math.max(0.1 * s, h * 0.42));
    var mouth = new THREE.Mesh(new THREE.PlaneGeometry(mouthW, mouthH), mouthMat);
    mouth.position.set(0, -h * 0.13, front + 0.016 * s);
    body.add(mouth);

    /* ---------------- arms ---------------- */
    var armMat = mat(app.color, app.opt);
    var gloveStyle = (spec.cosmetics && spec.cosmetics.glove) || 'bare';
    var gloveColors = { bare: app.color, boxing: 0xd93636, iron: 0x9aa8b8, oven: 0xff7ba7, neon: 0x39ff88, lava: 0xff6a00 };
    var gloveMat = mat(gloveColors[gloveStyle] || app.color, {
      rough: gloveStyle === 'iron' ? 0.2 : 0.6,
      metal: gloveStyle === 'iron' ? 0.9 : 0.05,
      emiss: gloveStyle === 'neon' || gloveStyle === 'lava' ? 0.9 : 0,
      emissColor: gloveColors[gloveStyle]
    });
    var arms = [];
    [-1, 1].forEach(function (sign) {
      var shoulder = new THREE.Group();
      shoulder.position.set(sign * (w / 2 + 0.03 * s), h * 0.2, 0);
      var upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.085 * s, 0.32 * s, 4, 10), armMat);
      upper.position.y = -0.22 * s;
      upper.castShadow = true;
      var hand = new THREE.Group();
      hand.position.y = -0.42 * s;
      var hs = gloveStyle === 'boxing' ? 0.17 : 0.125;
      var handMesh = new THREE.Mesh(new THREE.SphereGeometry(hs * s, 12, 10), gloveMat);
      handMesh.scale.set(1, gloveStyle === 'boxing' ? 1.15 : 0.95, 1);
      handMesh.castShadow = true;
      hand.add(handMesh);
      shoulder.add(upper); shoulder.add(hand);
      shoulder.userData = { sign: sign, hand: hand, baseZ: sign * 0.16 };
      shoulder.rotation.z = sign * 0.22;
      bodyPivot.add(shoulder);
      arms.push(shoulder);
    });

    /* ---------------- legs ---------------- */
    var legs = [];
    [-1, 1].forEach(function (sign) {
      var hip = new THREE.Group();
      hip.position.set(sign * w * 0.24, -h / 2 - 0.02 * s, 0);
      var leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.093 * s, 0.24 * s, 4, 9), armMat);
      leg.position.y = -0.17 * s;
      leg.castShadow = true;
      var foot = new THREE.Mesh(new THREE.BoxGeometry(0.2 * s, 0.11 * s, 0.3 * s), mat(0x25252f, { rough: 0.6 }));
      foot.position.set(0, -0.33 * s, 0.04 * s);
      foot.castShadow = true;
      hip.add(leg); hip.add(foot);
      hip.userData.sign = sign;
      stand.add(hip);
      legs.push(hip);
    });

    /* ---------------- hair / hats ---------------- */
    var hair = (spec.cosmetics && spec.cosmetics.hair) || 'none';
    var hairMat = mat(0x2b2118, { rough: 0.9 });
    if (hair === 'mohawk') {
      for (var i = 0; i < 4; i++) {
        var c1 = new THREE.Mesh(new THREE.ConeGeometry(0.07 * s, 0.26 * s, 6), mat(0xff3d81, { emiss: 0.4, emissColor: 0xff3d81 }));
        c1.position.set(0, h / 2 + 0.1 * s, -0.16 * s + i * 0.11 * s);
        body.add(c1);
      }
    } else if (hair === 'afro') {
      var af = new THREE.Mesh(new THREE.SphereGeometry(Math.min(w, h) * 0.3, 14, 12), hairMat);
      af.position.set(0, h / 2 - 0.02 * s, -0.02 * s);
      af.scale.set(1.15, 0.85, 1.1);
      body.add(af);
    } else if (hair === 'cap') {
      var capC = new THREE.Mesh(new THREE.CylinderGeometry(w * 0.34, w * 0.36, 0.12 * s, 14), mat(0xd93636, { rough: 0.7 }));
      capC.position.set(0, h / 2 + 0.02 * s, 0);
      body.add(capC);
      var visor = new THREE.Mesh(new THREE.BoxGeometry(w * 0.6, 0.04 * s, 0.24 * s), mat(0xb32b2b, { rough: 0.7 }));
      visor.position.set(0, h / 2 - 0.02 * s, d * 0.4 + 0.08 * s);
      body.add(visor);
    } else if (hair === 'crown') {
      var cr = new THREE.Mesh(new THREE.CylinderGeometry(w * 0.3, w * 0.32, 0.14 * s, 12), mat(0xffd700, { rough: 0.25, metal: 0.9 }));
      cr.position.set(0, h / 2 + 0.09 * s, 0);
      body.add(cr);
      for (var k = 0; k < 5; k++) {
        var sp = new THREE.Mesh(new THREE.ConeGeometry(0.05 * s, 0.16 * s, 6), mat(0xffe066, { rough: 0.2, metal: 0.9 }));
        var ang2 = (k / 5) * Math.PI * 2;
        sp.position.set(Math.cos(ang2) * w * 0.28, h / 2 + 0.22 * s, Math.sin(ang2) * w * 0.28 * (d / w || 1));
        body.add(sp);
      }
    } else if (hair === 'halo') {
      var halo = new THREE.Mesh(new THREE.TorusGeometry(w * 0.28, 0.022 * s, 8, 22), mat(0xfff3a0, { emiss: 1.1, emissColor: 0xfff3a0, basic: true }));
      halo.rotation.x = Math.PI / 2;
      halo.position.set(0, h / 2 + 0.3 * s, 0);
      body.add(halo);
    } else if (hair === 'pigtails') {
      [-1, 1].forEach(function (sg) {
        var pt = new THREE.Mesh(new THREE.SphereGeometry(0.11 * s, 10, 8), mat(0xff9ec4, { rough: 0.8 }));
        pt.position.set(sg * w * 0.4, h * 0.36, -0.02 * s);
        body.add(pt);
      });
    }

    /* ---------------- accessories ---------------- */
    var acc = (spec.cosmetics && spec.cosmetics.acc) || 'none';
    if (acc === 'glasses') {
      [-1, 1].forEach(function (sg) {
        var lens = new THREE.Mesh(new THREE.TorusGeometry(eyeR * 1.25, eyeR * 0.16, 6, 14), mat(0x22262f, { rough: 0.3, metal: 0.7 }));
        lens.position.set(sg * eyeGap, faceY, front + 0.05 * s);
        body.add(lens);
      });
      var bar = new THREE.Mesh(new THREE.BoxGeometry(eyeGap * 2, eyeR * 0.12, eyeR * 0.12), mat(0x22262f, { rough: 0.3, metal: 0.7 }));
      bar.position.set(0, faceY, front + 0.05 * s);
      body.add(bar);
    } else if (acc === 'chain') {
      var chain = new THREE.Mesh(new THREE.TorusGeometry(w * 0.3, 0.032 * s, 6, 20), mat(0xffd700, { rough: 0.15, metal: 1 }));
      chain.position.set(0, h * 0.36, front * 0.6);
      chain.rotation.x = Math.PI / 2.3;
      body.add(chain);
    } else if (acc === 'cape') {
      var cape = new THREE.Mesh(new THREE.PlaneGeometry(w * 1.2, h * 0.85), new THREE.MeshStandardMaterial({ color: 0xd93636, side: THREE.DoubleSide, roughness: 0.85 }));
      cape.position.set(0, -h * 0.05, -d / 2 - 0.05 * s);
      cape.rotation.x = 0.12;
      body.add(cape);
      cape.name = 'cape';
    } else if (acc === 'tie') {
      var tie = new THREE.Mesh(new THREE.BoxGeometry(0.08 * s, 0.3 * s, 0.02 * s), mat(0xd93636, { rough: 0.6 }));
      tie.position.set(0, h * 0.02, front + 0.02 * s);
      body.add(tie);
    } else if (acc === 'wings') {
      [-1, 1].forEach(function (sg) {
        var wing = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.8, h * 0.6), new THREE.MeshStandardMaterial({ color: 0xf4f8ff, side: THREE.DoubleSide, roughness: 0.6, transparent: true, opacity: 0.92 }));
        wing.position.set(sg * w * 0.55, h * 0.15, -d / 2 - 0.04 * s);
        wing.rotation.y = sg * 0.5;
        body.add(wing);
      });
    } else if (acc === 'jetpack') {
      [-1, 1].forEach(function (sg) {
        var jp = new THREE.Mesh(new THREE.CylinderGeometry(0.08 * s, 0.08 * s, 0.4 * s, 10), mat(0x9aa8b8, { rough: 0.3, metal: 0.9 }));
        jp.position.set(sg * w * 0.3, h * 0.05, -d / 2 - 0.1 * s);
        body.add(jp);
        var fl = new THREE.Mesh(new THREE.ConeGeometry(0.06 * s, 0.22 * s, 8), mat(0xffa500, { emiss: 1, emissColor: 0xff6a00, basic: true }));
        fl.position.set(sg * w * 0.3, -h * 0.18, -d / 2 - 0.1 * s);
        fl.rotation.x = Math.PI;
        fl.name = 'jetflame';
        body.add(fl);
      });
    } else if (acc === 'badge') {
      var badge = new THREE.Mesh(new THREE.BoxGeometry(0.16 * s, 0.16 * s, 0.03 * s), mat(0xff3d81, { emiss: 0.7, emissColor: 0xff3d81 }));
      badge.position.set(w * 0.22, h * 0.36, front + 0.02 * s);
      body.add(badge);
    }

    /* ---------------- marker triangle ---------------- */
    var marker = new THREE.Mesh(new THREE.ConeGeometry(0.11 * s, 0.2 * s, 4),
      new THREE.MeshBasicMaterial({ color: spec.isPlayer ? 0x39d3ff : 0xff3d81 }));
    marker.position.y = h / 2 + 0.55 * s;
    marker.rotation.x = Math.PI;
    stand.add(marker);

    /* ---------------- shadow blob ---------------- */
    var blob = new THREE.Mesh(new THREE.CircleGeometry(Math.max(w, d) * 0.55, 18),
      new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.26, depthWrite: false }));
    blob.rotation.x = -Math.PI / 2;
    blob.position.y = 0.012;
    group.add(blob);

    /* =============================== RIG / ANIMATION ===================== */
    var rig = {
      group: group,
      bodyPivot: bodyPivot,
      body: body,
      arms: arms,
      legs: legs,
      eyes: eyes,
      mouth: mouth,
      mouthMat: mouthMat,
      marker: marker,
      blob: blob,
      height: h + legDrop,
      width: w,
      depth: d,
      front: front,
      scale: s,
      spec: spec,
      state: 'idle',
      stateTime: 0,
      emotion: 'normal',
      t: 0,
      blink: 0,
      blinkTimer: OB.rand(1.5, 4),
      hurtFlash: 0,
      lookTarget: new THREE.Vector3(),
      targetPose: {},
      rainbowT: 0,
      dead: false
    };

    var baseZ = 0.2;

    function setEmotion(e) {
      if (rig.emotion === e) return;
      rig.emotion = e;
      var tex = mouthTexture(e);
      rig.mouthMat.map = tex;
      rig.mouthMat.needsUpdate = true;
      /* eyes squint on hurt/angry */
      rig.eyes.forEach(function (g) {
        if (!g.userData.white) return;
        var sy = (e === 'hurt' || e === 'angry') ? 0.55 : (e === 'laugh' || e === 'happy' ? 0.8 : 1);
        g.userData.white.scale.y = sy;
      });
    }

    rig.setEmotion = setEmotion;
    rig.play = function (state, opts) {
      rig.state = state;
      rig.stateTime = 0;
      rig.opts = opts || {};
    };

    rig.hitFlash = function () { rig.hurtFlash = 1; };

    rig.lookAtWorld = function (v) { rig.lookTarget.copy(v); };

    rig.update = function (dt) {
      rig.t += dt;
      rig.stateTime += dt;
      var t = rig.t;
      var st = rig.state;
      var stt = rig.stateTime;

      /* reset pose targets each frame */
      var py = 0, rz = 0, rx = 0, bob = 0;
      var armL = { x: 0, z: 0.2, y: 0 }, armR = { x: 0, z: -0.2, y: 0 };
      var legL = { x: 0 }, legR = { x: 0 };
      var bodyRotY = 0, bodyRotX = 0, bodyRotZ = 0;
      var squash = 1;

      if (st === 'idle') {
        bob = Math.sin(t * 2.6) * 0.035 * s;
        armL.z = 0.22 + Math.sin(t * 2.2) * 0.06;
        armR.z = -0.22 - Math.sin(t * 2.2 + 1) * 0.06;
        armL.x = Math.sin(t * 1.7) * 0.06;
        armR.x = -Math.sin(t * 1.7) * 0.06;
        bodyRotZ = Math.sin(t * 1.3) * 0.02;
      } else if (st === 'walk') {
        var sp = (rig.opts.speed || 1);
        bob = Math.abs(Math.sin(t * 8 * sp)) * 0.07 * s;
        legL.x = Math.sin(t * 8 * sp) * 0.6;
        legR.x = -Math.sin(t * 8 * sp) * 0.6;
        armL.x = -Math.sin(t * 8 * sp) * 0.5;
        armR.x = Math.sin(t * 8 * sp) * 0.5;
        bodyRotZ = Math.sin(t * 8 * sp) * 0.04;
      } else if (st === 'jump') {
        legL.x = -0.5; legR.x = -0.3;
        armL.z = 1.5; armR.z = -1.5;
        squash = 1.04;
      } else if (st === 'slapL' || st === 'slapR') {
        var dur = rig.opts.duration || 0.4;
        var p = OB.clamp(stt / dur, 0, 1);
        /* wind up then swing */
        var swing = p < 0.35 ? -(p / 0.35) * 0.9 : -0.9 + ((p - 0.35) / 0.65) * 3.2;
        if (st === 'slapL') { armL.x = -swing; armL.z = 0.1 + Math.max(0, swing) * 0.5; armR.x = 0.4; bodyRotY = -swing * 0.25; }
        else { armR.x = -swing; armR.z = -0.1 - Math.max(0, swing) * 0.5; armL.x = 0.4; bodyRotY = swing * 0.25; }
        bodyRotZ = (st === 'slapL' ? 1 : -1) * swing * 0.08;
        bob = -Math.sin(p * Math.PI) * 0.05 * s;
        if (p >= 1) rig.play('idle');
      } else if (st === 'hurt') {
        var hp = OB.clamp(stt / 0.35, 0, 1);
        bodyRotX = -0.3 * (1 - hp);
        bodyRotZ = Math.sin(stt * 40) * 0.12 * (1 - hp);
        armL.z = 1.2; armR.z = -1.2;
        legL.x = 0.3; legR.x = -0.2;
        squash = 1 - 0.12 * (1 - hp);
        if (hp >= 1) rig.play('idle');
      } else if (st === 'block') {
        armL.x = -1.15; armR.x = -1.15; armL.z = 0.5; armR.z = -0.5;
        bodyRotX = 0.12; squash = 0.96;
      } else if (st === 'dodge') {
        var dp = OB.clamp(stt / 0.4, 0, 1);
        bodyRotZ = Math.sin(dp * Math.PI) * 0.7;
        squash = 1 - Math.sin(dp * Math.PI) * 0.18;
        armL.z = 0.9; armR.z = -0.9;
        if (dp >= 1) rig.play('idle');
      } else if (st === 'special') {
        var spp = OB.clamp(stt / 0.7, 0, 1);
        armL.z = 2.4 * Math.sin(spp * Math.PI); armR.z = -2.4 * Math.sin(spp * Math.PI);
        bob = Math.sin(spp * Math.PI) * 0.22 * s;
        bodyRotY = Math.sin(stt * 18) * 0.2;
        if (spp >= 1) rig.play('idle');
      } else if (st === 'taunt') {
        bodyRotY = Math.sin(stt * 8) * 0.25;
        armL.z = 0.9 + Math.sin(stt * 12) * 0.3;
        armR.z = -0.9 - Math.sin(stt * 12) * 0.3;
        bob = Math.abs(Math.sin(stt * 6)) * 0.05 * s;
        if (stt > 1.4) rig.play('idle');
      } else if (st === 'victory') {
        var vic = (spec.cosmetics && spec.cosmetics.victory) || 'wave';
        if (vic === 'dance') {
          bodyRotY = Math.sin(stt * 6) * 0.6;
          armL.z = 1.6 + Math.sin(stt * 8) * 0.5; armR.z = -1.6 - Math.sin(stt * 8 + 1) * 0.5;
          bob = Math.abs(Math.sin(stt * 6)) * 0.16 * s;
        } else if (vic === 'flip') {
          bodyRotX = -Math.sin(stt * 2.2) * Math.PI * 2;
          bob = Math.abs(Math.sin(stt * 2.2)) * 0.5 * s;
          armL.z = 1.2; armR.z = -1.2;
        } else if (vic === 'confetti') {
          bob = Math.abs(Math.sin(stt * 4)) * 0.2 * s;
          armL.z = 2.2 + Math.sin(stt * 6) * 0.3; armR.z = -2.2 - Math.sin(stt * 6) * 0.3;
        } else if (vic === 'lol') {
          bodyRotY = Math.sin(stt * 3) * 0.8;
          armL.z = 1.2 + Math.sin(stt * 10) * 0.8; armR.z = -1.2 - Math.sin(stt * 10 + 2) * 0.8;
          legL.x = Math.sin(stt * 8) * 0.3; legR.x = -Math.sin(stt * 8) * 0.3;
        } else {
          armR.z = -2.3 + Math.sin(stt * 9) * 0.55;
          armL.z = 0.3;
          bob = Math.abs(Math.sin(stt * 5)) * 0.12 * s;
        }
      } else if (st === 'defeat') {
        bodyRotX = OB.lerp(bodyRotX, -Math.PI / 2 * 0.85, Math.min(1, stt * 3));
        armL.z = 1.9; armR.z = -1.9;
        legL.x = -0.4; legR.x = 0.4;
        squash = 1;
      } else if (st === 'fall') {
        bodyRotX = rig.opts.spin || 0;
        armL.z = 2.2; armR.z = -2.2;
      } else if (st === 'getup') {
        bodyRotX = OB.lerp(-Math.PI / 2 * 0.85, 0, Math.min(1, stt * 2.5));
      }

      /* apply smoothly */
      var k = Math.min(1, dt * 16);
      bodyPivot.position.y = OB.lerp(bodyPivot.position.y, bob + (arch.float ? 0.12 * s + Math.sin(t * 1.8) * 0.05 * s : 0), k);
      bodyPivot.rotation.y = OB.lerp(bodyPivot.rotation.y, bodyRotY, k);
      bodyPivot.rotation.x = OB.lerp(bodyPivot.rotation.x, bodyRotX, st === 'defeat' || st === 'fall' || st === 'flip' ? Math.min(1, dt * 10) : k);
      bodyPivot.rotation.z = OB.lerp(bodyPivot.rotation.z, bodyRotZ, k);
      bodyPivot.scale.y = OB.lerp(bodyPivot.scale.y, squash, k);
      bodyPivot.scale.x = OB.lerp(bodyPivot.scale.x, 2 - squash, k);

      arms.forEach(function (arm) {
        var tgt = arm.userData.sign < 0 ? armL : armR;
        arm.rotation.x = OB.lerp(arm.rotation.x, tgt.x, k);
        arm.rotation.z = OB.lerp(arm.rotation.z, arm.userData.sign * (0.18 + Math.abs(tgt.z)) * (tgt.z < 0 ? -1 : 1), k);
      });
      legs.forEach(function (leg) {
        var tgt = leg.userData.sign < 0 ? legL : legR;
        leg.rotation.x = OB.lerp(leg.rotation.x, tgt.x, k);
      });

      /* blinking */
      rig.blinkTimer -= dt;
      if (rig.blinkTimer <= 0) { rig.blink = 0.14; rig.blinkTimer = OB.rand(2, 5.5); }
      if (rig.blink > 0) {
        rig.blink -= dt;
        var bs = rig.blink > 0 ? 0.12 : 1;
        rig.eyes.forEach(function (g) { if (g.userData.white) g.userData.white.scale.y = bs * (g.userData.whiteBase || 1); });
      } else {
        rig.eyes.forEach(function (g) {
          if (!g.userData.white) return;
          var em = rig.emotion;
          var base = (em === 'hurt' || em === 'angry') ? 0.55 : (em === 'laugh' || em === 'happy' ? 0.8 : 1);
          g.userData.white.scale.y = OB.lerp(g.userData.white.scale.y, base, k);
          g.userData.pupil.position.x = OB.lerp(g.userData.pupil.position.x, OB.clamp(rig.lookX || 0, -0.5, 0.5) * (eyeR * 0.5), k);
          g.userData.pupil.position.y = OB.lerp(g.userData.pupil.position.y, OB.clamp(rig.lookY || 0, -0.5, 0.5) * (eyeR * 0.4), k);
        });
      }

      /* hit flash */
      if (rig.hurtFlash > 0) {
        rig.hurtFlash = Math.max(0, rig.hurtFlash - dt * 3.4);
        bodyMeshes.forEach(function (m) {
          if (!m.material.emissive) return;
          m.material.emissive.setHex(0xff2020);
          m.material.emissiveIntensity = rig.hurtFlash * 0.9;
          if (rig.hurtFlash <= 0) { m.material.emissive.setHex(app.opt.emiss ? (app.opt.emissColor || 0) : 0x000000); m.material.emissiveIntensity = app.opt.emiss || 0; }
        });
      }

      /* rainbow skin cycling */
      if (app.rainbow) {
        rig.rainbowT += dt;
        var hue = (rig.rainbowT * 0.25) % 1;
        bodyMat.color.setHSL(hue, 0.85, 0.6);
      }
      if (app.glitch) {
        bodyMat.emissive.setHSL((t * 2) % 1, 1, 0.5);
      }

      /* marker bob */
      marker.position.y = h / 2 + 0.55 * s + Math.sin(t * 3) * 0.05 * s;
      marker.rotation.y = t * 2;
      /* blob scale with body height off ground */
      var gp = group.position.y || 0;
      var sc = OB.clamp(1 - gp * 0.6, 0.35, 1);
      blob.scale.set(sc, sc, sc);
      blob.material.opacity = 0.26 * sc;
      blob.position.y = -group.position.y + 0.012;
    };

    rig.setMarkerVisible = function (v) { marker.visible = v; };
    rig.dispose = function () {
      group.traverse(function (o) {
        if (o.geometry && o.geometry.dispose && o.geometry !== mouth.geometry) o.geometry.dispose();
      });
    };
    return rig;
  };
})();
