/* OBJECT SLAP BATTLE — core utils, storage bridge, audio engine (ES6-safe for old WebView) */
(function () {
  var OB = (window.OB = window.OB || {});

  /* ---------------------------------------------------------------- utils */
  OB.clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  OB.lerp = function (a, b, t) { return a + (b - a) * t; };
  OB.rand = function (a, b) { return a + Math.random() * (b - a); };
  OB.rint = function (a, b) { return Math.floor(a + Math.random() * (b - a + 1)); };
  OB.pick = function (arr) { return arr[Math.floor(Math.random() * arr.length)]; };
  OB.chance = function (p) { return Math.random() < p; };
  OB.pickMany = function (arr, n) {
    var copy = arr.slice(), out = [];
    n = Math.min(n, copy.length);
    for (var i = 0; i < n; i++) out.push(copy.splice(Math.floor(Math.random() * copy.length), 1)[0]);
    return out;
  };
  OB.shuffle = function (arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  };
  OB.fmt = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); };
  OB.lower = function (s) { return String(s == null ? '' : s).toLowerCase().trim(); };
  OB.cap = function (s) { return s ? s.charAt(0).toUpperCase() + s.substring(1) : ''; };
  OB.now = function () { return (window.performance && performance.now) ? performance.now() : Date.now(); };
  OB.uid = function () { return Math.random().toString(36).slice(2, 10); };

  OB.hash32 = function (str) {
    var h = 0x811c9dc5;
    str = String(str);
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
    return h >>> 0;
  };
  OB.mulberry32 = function (seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
  OB.rngFor = function (seedString) { return OB.mulberry32(OB.hash32(seedString)); };
  OB.weighted = function (pairs) { // [[value, weight], ...]
    var total = 0, i;
    for (i = 0; i < pairs.length; i++) total += pairs[i][1];
    var r = Math.random() * total;
    for (i = 0; i < pairs.length; i++) { r -= pairs[i][1]; if (r <= 0) return pairs[i][0]; }
    return pairs[pairs.length - 1][0];
  };

  /* ---------------------------------------------------------------- DOM */
  OB.$ = function (sel, root) { return (root || document).querySelector(sel); };
  OB.$$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  OB.el = function (tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  };
  OB.esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  OB.on = function (target, ev, fn) { if (target) target.addEventListener(ev, fn, false); return fn; };

  /* ---------------------------------------------------------- storage bridge */
  /* Persistence: native SharedPreferences (guaranteed) -> localStorage fallback */
  OB.Store = {
    key: 'osb_save_v1',
    _native: function () {
      var h = window.AndroidHost;
      return (h && typeof h.saveProgress === 'function') ? h : null;
    },
    read: function () {
      try {
        var n = this._native();
        if (n) {
          var s = n.loadProgress();
          if (s && s.length > 2) return JSON.parse(s);
        }
      } catch (e) { console.warn('native read fail', e); }
      try {
        var raw = window.localStorage.getItem(this.key);
        if (raw) return JSON.parse(raw);
      } catch (e) { console.warn('ls read fail', e); }
      return null;
    },
    write: function (obj) {
      var s = JSON.stringify(obj);
      var ok = false;
      try {
        var n = this._native();
        if (n) { n.saveProgress(s); ok = true; }
      } catch (e) { console.warn('native write fail', e); }
      try { window.localStorage.setItem(this.key, s); ok = true; } catch (e) { }
      return ok;
    },
    clear: function () {
      try { var n = this._native(); if (n && n.wipeProgress) n.wipeProgress(); } catch (e) { }
      try { window.localStorage.removeItem(this.key); } catch (e) { }
    }
  };

  OB.vibrate = function (ms) {
    try {
      var n = window.AndroidHost;
      if (n && typeof n.vibrate === 'function') { n.vibrate(ms | 0); return; }
      if (navigator.vibrate) navigator.vibrate(ms | 0);
    } catch (e) { }
  };

  OB.quitApp = function () {
    try {
      var n = window.AndroidHost;
      if (n && typeof n.quit === 'function') { n.quit(); return true; }
    } catch (e) { }
    return false;
  };

  /* ----------------------------------------------------------------- AUDIO */
  /* Everything is synthesised with WebAudio — no external audio assets. */
  var A = (OB.Audio = {
    ctx: null,
    master: null,
    sfxGain: null,
    musicGain: null,
    ready: false,
    settings: { sfx: true, music: true, volume: 0.8 },
    pack: 'default',
    _musicTimer: null,
    _musicStep: 0,
    _noiseBuf: null
  });

  A.init = function () {
    if (A.ctx) { if (A.ctx.state === 'suspended') A.ctx.resume(); return; }
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try { A.ctx = new AC(); } catch (e) { return; }
    A.master = A.ctx.createGain();
    A.sfxGain = A.ctx.createGain();
    A.musicGain = A.ctx.createGain();
    A.master.gain.value = A.settings.volume;
    A.sfxGain.gain.value = A.settings.sfx ? 1 : 0;
    A.musicGain.gain.value = A.settings.music ? 0.55 : 0;
    A.sfxGain.connect(A.master);
    A.musicGain.connect(A.master);
    A.master.connect(A.ctx.destination);
    // pre-rendered noise buffer
    var len = Math.floor(A.ctx.sampleRate * 0.7);
    var buf = A.ctx.createBuffer(1, len, A.ctx.sampleRate);
    var d = buf.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    A._noiseBuf = buf;
    A.ready = true;
    if (A.settings.music) A.startMusic();
  };

  A.applySettings = function (s) {
    A.settings.sfx = s.sfx !== false;
    A.settings.music = s.music !== false;
    A.settings.volume = typeof s.volume === 'number' ? s.volume : 0.8;
    A.pack = s.soundPack || 'default';
    if (!A.ctx) return;
    A.master.gain.value = A.settings.volume;
    A.sfxGain.gain.value = A.settings.sfx ? 1 : 0;
    A.musicGain.gain.value = A.settings.music ? 0.55 : 0;
    if (A.settings.music) A.startMusic(); else A.stopMusic();
  };

  A._env = function (node, t0, a, d, peak) {
    var g = node.gain;
    g.cancelScheduledValues(t0);
    g.setValueAtTime(0.0001, t0);
    g.exponentialRampToValueAtTime(Math.max(0.0001, peak), t0 + a);
    g.exponentialRampToValueAtTime(0.0001, t0 + a + d);
  };

  A._tone = function (opt) {
    if (!A.ready || !A.settings.sfx) return;
    var c = A.ctx, t0 = c.currentTime + (opt.delay || 0);
    var o = c.createOscillator(), g = c.createGain();
    o.type = opt.type || 'sine';
    o.frequency.setValueAtTime(opt.f0, t0);
    if (opt.f1) o.frequency.exponentialRampToValueAtTime(Math.max(20, opt.f1), t0 + (opt.dur || 0.2));
    A._env(g, t0, opt.attack || 0.005, opt.dur || 0.2, opt.gain == null ? 0.3 : opt.gain);
    o.connect(g); g.connect(opt.bus || A.sfxGain);
    o.start(t0); o.stop(t0 + (opt.dur || 0.2) + (opt.attack || 0.005) + 0.05);
  };

  A._noise = function (opt) {
    if (!A.ready || !A.settings.sfx) return;
    var c = A.ctx, t0 = c.currentTime + (opt.delay || 0);
    var src = c.createBufferSource();
    src.buffer = A._noiseBuf;
    src.playbackRate.value = opt.rate || 1;
    var f = c.createBiquadFilter();
    f.type = opt.filter || 'bandpass';
    f.frequency.setValueAtTime(opt.f0 || 1200, t0);
    if (opt.f1) f.frequency.exponentialRampToValueAtTime(Math.max(60, opt.f1), t0 + (opt.dur || 0.15));
    f.Q.value = opt.q == null ? 1.2 : opt.q;
    var g = c.createGain();
    A._env(g, t0, opt.attack || 0.003, opt.dur || 0.15, opt.gain == null ? 0.45 : opt.gain);
    src.connect(f); f.connect(g); g.connect(opt.bus || A.sfxGain);
    src.start(t0); src.stop(t0 + (opt.dur || 0.15) + 0.2);
  };

  var SFX = {
    slap: function (v) {
      A._noise({ f0: 2400, f1: 320, q: 0.9, dur: 0.14, gain: 0.55 * v });
      A._tone({ type: 'triangle', f0: 260, f1: 90, dur: 0.16, gain: 0.3 * v });
    },
    slapHeavy: function (v) {
      A._noise({ f0: 1500, f1: 120, q: 0.7, dur: 0.28, gain: 0.7 * v });
      A._tone({ type: 'square', f0: 150, f1: 45, dur: 0.3, gain: 0.35 * v });
      A._tone({ type: 'sine', f0: 70, f1: 30, dur: 0.38, gain: 0.5 * v, delay: 0.02 });
    },
    slapCartoon: function (v) {
      A._tone({ type: 'sine', f0: 900, f1: 220, dur: 0.12, gain: 0.35 * v });
      A._noise({ f0: 3200, f1: 700, dur: 0.1, gain: 0.4 * v });
    },
    slapMetal: function (v) {
      A._noise({ f0: 4200, f1: 900, q: 3.0, dur: 0.22, gain: 0.5 * v });
      A._tone({ type: 'triangle', f0: 1400, f1: 420, dur: 0.3, gain: 0.22 * v });
    },
    slapWet: function (v) {
      A._noise({ f0: 700, f1: 180, q: 0.5, dur: 0.18, gain: 0.55 * v, filter: 'lowpass' });
    },
    whiff: function () { A._noise({ f0: 1400, f1: 3400, q: 0.8, dur: 0.12, gain: 0.18 }); },
    jump: function () { A._tone({ type: 'sine', f0: 220, f1: 620, dur: 0.16, gain: 0.22 }); },
    land: function () { A._noise({ f0: 420, f1: 90, dur: 0.14, gain: 0.3, filter: 'lowpass' }); },
    dodge: function () { A._noise({ f0: 600, f1: 2600, q: 0.6, dur: 0.18, gain: 0.2 }); },
    block: function () { A._tone({ type: 'square', f0: 420, f1: 300, dur: 0.12, gain: 0.22 }); A._noise({ f0: 2600, q: 2.5, dur: 0.08, gain: 0.25 }); },
    hurt: function () { A._tone({ type: 'sawtooth', f0: 340, f1: 120, dur: 0.2, gain: 0.2 }); },
    ko: function () {
      A._tone({ type: 'sine', f0: 420, f1: 60, dur: 0.7, gain: 0.35 });
      A._noise({ f0: 900, f1: 60, dur: 0.6, gain: 0.35, filter: 'lowpass' });
    },
    coin: function () { A._tone({ type: 'square', f0: 1180, dur: 0.07, gain: 0.16 }); A._tone({ type: 'square', f0: 1560, dur: 0.12, gain: 0.14, delay: 0.06 }); },
    buy: function () { A._tone({ type: 'triangle', f0: 660, f1: 990, dur: 0.14, gain: 0.2 }); A._tone({ type: 'triangle', f0: 990, f1: 1320, dur: 0.16, gain: 0.18, delay: 0.1 }); },
    deny: function () { A._tone({ type: 'square', f0: 220, f1: 110, dur: 0.22, gain: 0.2 }); },
    click: function () { A._tone({ type: 'square', f0: 720, f1: 520, dur: 0.05, gain: 0.12 }); },
    hover: function () { A._tone({ type: 'sine', f0: 900, dur: 0.04, gain: 0.05 }); },
    pop: function () { A._tone({ type: 'sine', f0: 700, f1: 1400, dur: 0.08, gain: 0.16 }); },
    special: function () {
      A._tone({ type: 'sawtooth', f0: 120, f1: 900, dur: 0.4, gain: 0.25 });
      A._tone({ type: 'square', f0: 300, f1: 1200, dur: 0.35, gain: 0.15, delay: 0.05 });
      A._noise({ f0: 800, f1: 4000, dur: 0.4, gain: 0.25 });
    },
    explode: function () {
      A._noise({ f0: 900, f1: 40, dur: 0.7, gain: 0.6, filter: 'lowpass', q: 0.6 });
      A._tone({ type: 'sine', f0: 120, f1: 30, dur: 0.7, gain: 0.4 });
    },
    win: function () {
      var notes = [523, 659, 784, 1047];
      for (var i = 0; i < notes.length; i++) A._tone({ type: 'triangle', f0: notes[i], dur: 0.22, gain: 0.22, delay: i * 0.11 });
    },
    lose: function () {
      var notes = [440, 392, 330, 247];
      for (var i = 0; i < notes.length; i++) A._tone({ type: 'sawtooth', f0: notes[i], dur: 0.26, gain: 0.16, delay: i * 0.14 });
    },
    achievement: function () {
      [784, 988, 1175, 1568].forEach(function (f, i) { A._tone({ type: 'triangle', f0: f, dur: 0.3, gain: 0.2, delay: i * 0.09 }); });
    },
    lol: function (pitch) {
      A._tone({ type: 'square', f0: 300 * (pitch || 1), f1: 500 * (pitch || 1), dur: 0.07, gain: 0.14 });
      A._tone({ type: 'square', f0: 420 * (pitch || 1), f1: 260 * (pitch || 1), dur: 0.09, gain: 0.12, delay: 0.07 });
    },
    typing: function () { A._tone({ type: 'square', f0: 1400 + Math.random() * 400, dur: 0.025, gain: 0.05 }); },
    whoosh: function () { A._noise({ f0: 400, f1: 2200, q: 0.5, dur: 0.22, gain: 0.16 }); }
  };

  A.sfx = function (name, v) {
    if (!A.ready || !A.settings.sfx) return;
    var fn = SFX[name];
    if (!fn) return;
    try { fn(typeof v === 'number' ? OB.clamp(v, 0.1, 2) : 1); } catch (e) { }
  };
  /* slap sound affected by equipped sound pack */
  A.slap = function (power) {
    var p = A.pack || 'default';
    var map = { default: 'slap', metal: 'slapMetal', cartoon: 'slapCartoon', wet: 'slapWet', epic: 'slapHeavy' };
    var n = map[p] || 'slap';
    if (power > 1.4 && n === 'slap') n = 'slapHeavy';
    A.sfx(n, OB.clamp(power, 0.6, 1.9));
  };

  /* --- simple chiptune loop -------------------------------------------------- */
  var SCALES = [
    [0, 3, 5, 7, 10], // minor pentatonic
    [0, 2, 3, 7, 8]
  ];
  A.startMusic = function (intensity) {
    if (!A.ready || !A.settings.music) return;
    A.stopMusic();
    var scale = SCALES[intensity === 'battle' ? 1 : 0];
    var root = intensity === 'battle' ? 138.6 : 110;
    var step = 0;
    var tick = function () {
      if (!A.ready || !A.settings.music) return;
      var t = A.ctx.currentTime;
      var beat = step % 16;
      // bass
      if (beat % 4 === 0) {
        A._tone({ type: 'triangle', f0: root * (scale[(beat / 4) % scale.length] === 0 ? 1 : 1) / (beat % 8 === 0 ? 1 : 1.5), dur: 0.32, gain: 0.16, bus: A.musicGain });
      }
      // arp
      if (beat % 2 === 0) {
        var n = scale[(step >> 1) % scale.length];
        var f = root * 4 * Math.pow(2, n / 12);
        A._tone({ type: 'square', f0: f, dur: 0.12, gain: 0.05, bus: A.musicGain });
      }
      if (beat % 8 === 4) A._noise({ f0: 3200, q: 1.5, dur: 0.09, gain: 0.05, bus: A.musicGain });
      step++;
      A._musicTimer = setTimeout(tick, 145);
    };
    tick();
  };
  A.stopMusic = function () {
    if (A._musicTimer) { clearTimeout(A._musicTimer); A._musicTimer = null; }
  };

  /* --- unlock audio on first gesture ---------------------------------------- */
  OB.installAudioUnlock = function () {
    var unlock = function () {
      A.init();
      if (A.ctx && A.ctx.state === 'suspended') A.ctx.resume();
      document.removeEventListener('touchstart', unlock, true);
      document.removeEventListener('mousedown', unlock, true);
      document.removeEventListener('keydown', unlock, true);
    };
    document.addEventListener('touchstart', unlock, true);
    document.addEventListener('mousedown', unlock, true);
    document.addEventListener('keydown', unlock, true);
  };
})();
