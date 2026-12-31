/* OBJECT SLAP BATTLE — 3D arenas + particle/FX system */
(function () {
  var OB = window.OB;
  var AU = (OB.Arena = {});
  var mat = OB.Char.mat;

  function box(w, h, d, color, opt) {
    var m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(color, opt));
    m.castShadow = opt && opt.shadow; m.receiveShadow = true;
    return m;
  }
  function cyl(r1, r2, h, color, opt, seg) {
    var m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg || 14), mat(color, opt));
    m.castShadow = opt && opt.shadow; m.receiveShadow = true;
    return m;
  }

  /* ================================================================ BUILD */
  AU.build = function (key, quality) {
    var cfg = OB.arenaByKey(key);
    var group = new THREE.Group();
    var updaters = [];
    var R = 9;              /* arena radius */
    var floorY = 0;
    var q = quality || 'high';

    /* scene background / fog handled by battle via cfg */

    /* --- floor --- */
    var floorColor = cfg.floor;
    var floorMat = mat(floorColor, { rough: cfg.ground === 'metal' ? 0.35 : 0.85, metal: cfg.ground === 'metal' ? 0.7 : 0.05 });
    var floor;
    if (cfg.ground === 'tile') {
      floor = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 0.3, 40), floorMat);
      floor.position.y = -0.15;
      /* tile lines */
      var lineMat = mat(0xf2f6fa, { rough: 0.9 });
      for (var ti = -3; ti <= 3; ti++) {
        var zz = ti * 2.2;
        var halfW = Math.sqrt(Math.max(0, R * R - zz * zz)) * 0.94;
        var l1 = new THREE.Mesh(new THREE.BoxGeometry(halfW * 2, 0.012, 0.045), lineMat);
        l1.position.set(0, 0.008, zz);
        group.add(l1);
        var l2 = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.012, halfW * 2), lineMat);
        l2.position.set(zz, 0.008, 0);
        group.add(l2);
      }
    } else if (cfg.ground === 'lava') {
      floor = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 0.4, 36), mat(0x2b1a14, { rough: 0.95 }));
      floor.position.y = -0.2;
      for (var li = 0; li < 9; li++) {
        var crack = new THREE.Mesh(new THREE.PlaneGeometry(OB.rand(1.6, 3.4), OB.rand(0.25, 0.6)),
          mat(0xff6a00, { emiss: 1.4, emissColor: 0xff4d00, basic: true }));
        crack.rotation.x = -Math.PI / 2;
        crack.rotation.z = OB.rand(0, 6.28);
        crack.position.set(OB.rand(-R * 0.7, R * 0.7), 0.012, OB.rand(-R * 0.7, R * 0.7));
        group.add(crack);
      }
    } else {
      floor = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 0.3, 40), floorMat);
      floor.position.y = -0.15;
    }
    floor.receiveShadow = true;
    group.add(floor);

    /* --- ring / edge --- */
    var edgeColor = cfg.accent;
    var edge = new THREE.Mesh(new THREE.TorusGeometry(R, 0.14, 8, 48),
      mat(edgeColor, { emiss: 0.8, emissColor: edgeColor, rough: 0.4, metal: 0.5 }));
    edge.rotation.x = Math.PI / 2;
    edge.position.y = 0.02;
    group.add(edge);

    /* --- corner posts + ropes --- */
    var postColor = cfg.ground === 'wood' ? 0xd94f4f : 0x8a95a8;
    for (var p = 0; p < 6; p++) {
      var ang = (p / 6) * Math.PI * 2;
      var post = cyl(0.09, 0.11, 1.5, postColor, { rough: 0.5, metal: 0.3 });
      post.position.set(Math.cos(ang) * (R - 0.1), 0.75, Math.sin(ang) * (R - 0.1));
      group.add(post);
      if (p % 2 === 0) {
        var lamp = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8),
          mat(cfg.accent, { emiss: 1.5, emissColor: cfg.accent, basic: true }));
        lamp.position.set(Math.cos(ang) * (R - 0.1), 1.6, Math.sin(ang) * (R - 0.1));
        group.add(lamp);
      }
    }
    /* rope rings */
    for (var rl = 0; rl < 2; rl++) {
      var ring = new THREE.Mesh(new THREE.TorusGeometry(R - 0.18, 0.045, 6, 60),
        mat(0xf0f4f8, { rough: 0.85 }));
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.6 + rl * 0.55;
      group.add(ring);
    }

    /* --- environment per arena --- */
    if (cfg.key === 'classic') {
      for (var c1 = 0; c1 < 26; c1++) {
        var seatAng = OB.rand(0, 6.28), rad = OB.rand(R + 2.2, R + 6.5);
        var crowd = new THREE.Mesh(new THREE.SphereGeometry(OB.rand(0.22, 0.34), 8, 6),
          mat(new THREE.Color().setHSL(Math.random(), 0.6, 0.55).getHex(), { rough: 0.8 }));
        crowd.position.set(Math.cos(seatAng) * rad, OB.rand(0.6, 2.4), Math.sin(seatAng) * rad);
        crowd.userData.bob = Math.random() * 6.28;
        group.add(crowd);
        updaters.push((function (c) {
          return function (dt, t) { c.position.y += Math.sin(t * 2 + c.userData.bob) * 0.004; };
        })(crowd));
      }
      var banner = new THREE.Mesh(new THREE.PlaneGeometry(6, 2), mat(0x1a1030, { rough: 0.9 }));
      banner.position.set(0, 4.2, -R - 4);
      group.add(banner);
    } else if (cfg.key === 'roof') {
      for (var b = 0; b < 14; b++) {
        var bh = OB.rand(4, 16), bw = OB.rand(2, 4.5);
        var bld = box(bw, bh, bw, new THREE.Color().setHSL(0.6, 0.2, OB.rand(0.08, 0.16)).getHex(), { rough: 0.9 });
        var ba = OB.rand(0, 6.28), br = OB.rand(R + 6, R + 20);
        bld.position.set(Math.cos(ba) * br, bh / 2 - 1, Math.sin(ba) * br);
        group.add(bld);
        /* windows */
        for (var wi = 0; wi < 6; wi++) {
          var win = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.5),
            mat(0xffe066, { emiss: 0.9, emissColor: 0xffd166, basic: true }));
          win.position.set(bld.position.x + OB.rand(-bw / 2, bw / 2), OB.rand(1, bh - 1), bld.position.z + bw / 2 + 0.02);
          win.rotation.y = Math.atan2(bld.position.x, bld.position.z) + Math.PI / 2;
          group.add(win);
        }
      }
      var ac = box(2.2, 1.2, 1.6, 0xb8c2d6, { rough: 0.5, metal: 0.5 });
      ac.position.set(-R - 3, 0.6, -R + 2); group.add(ac);
      var ant = cyl(0.05, 0.05, 5, 0x8a95a8, { metal: 0.8, rough: 0.3 });
      ant.position.set(R + 2.5, 2.5, -R - 1); group.add(ant);
      var antTop = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), mat(0xff3d3d, { emiss: 1.2, emissColor: 0xff2020, basic: true }));
      antTop.position.set(R + 2.5, 5.1, -R - 1); group.add(antTop);
      updaters.push(function (dt, t) { antTop.material.color.setHex(Math.sin(t * 3) > 0 ? 0xff2020 : 0x551010); });
    } else if (cfg.key === 'kitchen') {
      /* giant counter tiles + pot + cutting board */
      for (var pt = 0; pt < 3; pt++) {
        var potAng = OB.rand(0, 6.28), pr = R + 2.5;
        var pot = cyl(1.1, 0.9, 1.6, 0x9aa8b8, { rough: 0.25, metal: 0.9, shadow: true });
        pot.position.set(Math.cos(potAng) * pr, 0.8, Math.sin(potAng) * pr);
        group.add(pot);
        var lid = cyl(1.15, 1.15, 0.12, 0xcdd8e4, { rough: 0.3, metal: 0.8 });
        lid.position.set(pot.position.x, 1.66, pot.position.z); group.add(lid);
        var knob = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), mat(0x22262f, { rough: 0.5 }));
        knob.position.set(pot.position.x, 1.8, pot.position.z); group.add(knob);
      }
      /* giant spoon */
      var sp = cyl(0.1, 0.1, 6, 0xa4703c, { rough: 0.6 });
      sp.position.set(-R - 1.5, 3, -R - 1); sp.rotation.z = 0.7; group.add(sp);
      var spoon = new THREE.Mesh(new THREE.SphereGeometry(0.7, 12, 10, 0, 6.3, 0, 1.6), mat(0xb5844a, { rough: 0.5 }));
      spoon.position.set(-R - 3.6, 5.2, -R - 1); spoon.rotation.z = -0.7; group.add(spoon);
    } else if (cfg.key === 'factory') {
      for (var g = 0; g < 4; g++) {
        var gear = new THREE.Group();
        var disc = cyl(1.4, 1.4, 0.3, 0x8a95a8, { rough: 0.4, metal: 0.85 });
        disc.rotation.x = Math.PI / 2; gear.add(disc);
        for (var teeth = 0; teeth < 10; teeth++) {
          var tooth = box(0.28, 0.28, 0.34, 0x98a4b4, { metal: 0.8, rough: 0.4 });
          var ta = (teeth / 10) * 6.28;
          tooth.position.set(Math.cos(ta) * 1.5, Math.sin(ta) * 1.5, 0);
          tooth.rotation.z = ta;
          gear.add(tooth);
        }
        var ga = (g / 4) * 6.28;
        gear.position.set(Math.cos(ga) * (R + 3.5), OB.rand(1.5, 3.5), Math.sin(ga) * (R + 3.5));
        gear.rotation.y = -ga;
        group.add(gear);
        updaters.push((function (gr, spd) { return function (dt) { gr.rotation.z += dt * spd; }; })(gear, (g % 2 ? -1 : 1) * OB.rand(0.4, 0.9)));
      }
      var pipe = cyl(0.3, 0.3, R * 2, 0x6a7484, { metal: 0.7, rough: 0.5 });
      pipe.rotation.z = Math.PI / 2; pipe.position.set(0, 4.5, -R - 2); group.add(pipe);
    } else if (cfg.key === 'space') {
      var stars = new THREE.Points(
        (function () {
          var g2 = new THREE.BufferGeometry(), n = 700, arr = new Float32Array(n * 3);
          for (var i = 0; i < n; i++) {
            arr[i * 3] = OB.rand(-90, 90); arr[i * 3 + 1] = OB.rand(-30, 70); arr[i * 3 + 2] = OB.rand(-90, 90);
          }
          g2.setAttribute('position', new THREE.BufferAttribute(arr, 3));
          return g2;
        })(),
        new THREE.PointsMaterial({ color: 0xffffff, size: 0.42, sizeAttenuation: true })
      );
      group.add(stars);
      var planet = new THREE.Mesh(new THREE.SphereGeometry(6, 20, 16), mat(0x7a4de0, { rough: 0.8, emiss: 0.12, emissColor: 0x4a2bff }));
      planet.position.set(-22, 14, -34); group.add(planet);
      var ring2 = new THREE.Mesh(new THREE.TorusGeometry(8.5, 0.4, 6, 40), mat(0xffb020, { rough: 0.6 }));
      ring2.position.copy(planet.position); ring2.rotation.x = 1.2; group.add(ring2);
      updaters.push(function (dt) { planet.rotation.y += dt * 0.08; ring2.rotation.z += dt * 0.05; });
      /* station rails */
      for (var s2 = 0; s2 < 6; s2++) {
        var ra = (s2 / 6) * 6.28;
        var rail = box(2.6, 0.12, 0.12, 0x8fd8ff, { emiss: 0.5, emissColor: 0x39d3ff });
        rail.position.set(Math.cos(ra) * (R + 1.2), 1.1, Math.sin(ra) * (R + 1.2));
        rail.rotation.y = -ra; group.add(rail);
      }
    } else if (cfg.key === 'lava') {
      var rockMat = mat(0x3b2a22, { rough: 0.95 });
      for (var rc = 0; rc < 12; rc++) {
        var rock = new THREE.Mesh(new THREE.DodecahedronGeometry(OB.rand(0.5, 1.4), 0), rockMat);
        var ra2 = OB.rand(0, 6.28), rr = OB.rand(R + 1.5, R + 7);
        rock.position.set(Math.cos(ra2) * rr, OB.rand(-0.2, 0.5), Math.sin(ra2) * rr);
        rock.rotation.set(OB.rand(0, 3), OB.rand(0, 3), OB.rand(0, 3));
        group.add(rock);
      }
      /* lava pool behind */
      var pool = new THREE.Mesh(new THREE.CircleGeometry(26, 32), mat(0xff4d00, { emiss: 1.2, emissColor: 0xff2a00, basic: true }));
      pool.rotation.x = -Math.PI / 2; pool.position.y = -1.2; group.add(pool);
      /* embers */
      var emberGeo = new THREE.BufferGeometry();
      var eN = 120, eArr = new Float32Array(eN * 3);
      for (var e = 0; e < eN; e++) { eArr[e * 3] = OB.rand(-R, R); eArr[e * 3 + 1] = OB.rand(0, 8); eArr[e * 3 + 2] = OB.rand(-R, R); }
      emberGeo.setAttribute('position', new THREE.BufferAttribute(eArr, 3));
      var embers = new THREE.Points(emberGeo, new THREE.PointsMaterial({ color: 0xffa020, size: 0.16 }));
      group.add(embers);
      updaters.push(function (dt) {
        var pos = embers.geometry.attributes.position;
        for (var i = 0; i < eN; i++) {
          var y = pos.array[i * 3 + 1] + dt * (0.6 + (i % 5) * 0.2);
          if (y > 9) y = 0;
          pos.array[i * 3 + 1] = y;
        }
        pos.needsUpdate = true;
      });
    } else if (cfg.key === 'lab') {
      /* secret lab: green tubes + screens + warning stripes */
      for (var lb = 0; lb < 6; lb++) {
        var la = (lb / 6) * 6.28;
        var tube = cyl(0.45, 0.45, 3.2, 0x66ffcc, { emiss: 0.55, emissColor: 0x66ffcc, op: 0.55, rough: 0.2 });
        tube.position.set(Math.cos(la) * (R + 2.2), 1.6, Math.sin(la) * (R + 2.2));
        group.add(tube);
        var og = new THREE.Mesh(new THREE.SphereGeometry(0.3, 10, 8), mat(0x2bff9e, { emiss: 1.2, emissColor: 0x2bff9e, basic: true }));
        og.position.set(tube.position.x, OB.rand(0.6, 2.6), tube.position.z);
        group.add(og);
        updaters.push((function (o) { return function (dt, t) { o.position.y = 1.6 + Math.sin(t * 1.5 + o.position.x) * 1.1; }; })(og));
      }
      var screen = new THREE.Mesh(new THREE.PlaneGeometry(4, 2.2), mat(0x0a1a14, { emiss: 0.35, emissColor: 0x2bff9e, basic: true }));
      screen.position.set(0, 3.4, -R - 3); group.add(screen);
      var wtext = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.1), mat(0x2bff9e, { emiss: 2, basic: true }));
      wtext.position.set(0, 3.4, -R - 2.94); group.add(wtext);
    } else if (cfg.key === 'champions') {
      for (var cl = 0; cl < 8; cl++) {
        var ca = (cl / 8) * 6.28;
        var col = cyl(0.42, 0.5, 6, 0xffd700, { rough: 0.25, metal: 0.95, shadow: true });
        col.position.set(Math.cos(ca) * (R + 2.6), 3, Math.sin(ca) * (R + 2.6));
        group.add(col);
        var cap = box(1.2, 0.3, 1.2, 0xffe066, { rough: 0.2, metal: 0.95 });
        cap.position.set(col.position.x, 6.1, col.position.z);
        cap.rotation.y = ca; group.add(cap);
      }
      var beam = new THREE.Mesh(new THREE.ConeGeometry(7, 12, 20, 1, true),
        new THREE.MeshBasicMaterial({ color: 0xffd700, transparent: true, opacity: 0.07, side: THREE.DoubleSide, depthWrite: false }));
      beam.position.y = 6; group.add(beam);
    }

    /* --- lights --- */
    var hemi = new THREE.HemisphereLight(cfg.accent, 0x101018, q === 'low' ? 0.75 : 0.95);
    group.add(hemi);
    var amb = new THREE.AmbientLight(0xffffff, q === 'low' ? 0.35 : 0.25);
    group.add(amb);
    var key1 = new THREE.DirectionalLight(0xffffff, q === 'low' ? 1.0 : 1.35);
    key1.position.set(6, 12, 8);
    if (q !== 'low') {
      key1.castShadow = true;
      key1.shadow.mapSize.width = 1024; key1.shadow.mapSize.height = 1024;
      key1.shadow.camera.left = -14; key1.shadow.camera.right = 14;
      key1.shadow.camera.top = 14; key1.shadow.camera.bottom = -14;
      key1.shadow.camera.far = 40;
    }
    group.add(key1);
    var rim = new THREE.PointLight(cfg.accent, q === 'low' ? 0.7 : 1.4, 26);
    rim.position.set(0, 5, -7);
    group.add(rim);
    if (q === 'high') {
      var rim2 = new THREE.PointLight(0xffffff, 0.8, 22);
      rim2.position.set(0, 4, 8);
      group.add(rim2);
    }

    return {
      cfg: cfg,
      group: group,
      radius: R,
      lowGravity: cfg.lowgrav ? 0.65 : 1,
      damageMul: cfg.damage || 1,
      light: key1,
      update: function (dt, t) {
        for (var i = 0; i < updaters.length; i++) updaters[i](dt, t);
        if (cfg.key === 'lava') rim.intensity = 1.2 + Math.sin(t * 3) * 0.25;
      },
      dispose: function () {
        group.traverse(function (o) {
          if (o.geometry) o.geometry.dispose();
        });
      }
    };
  };

  /* ================================================================== FX == */
  var FX = (OB.FX = {});
  FX.container = null;
  FX.pool = [];
  FX.comicPool = [];
  FX.scene = null;

  FX.init = function (scene, overlay) {
    FX.scene = scene;
    FX.container = overlay;
  };

  var PARTICLE_GEO = null, PARTICLE_MATS = {};
  function pMat(color) {
    if (!PARTICLE_MATS[color]) {
      PARTICLE_MATS[color] = new THREE.MeshBasicMaterial({ color: color, transparent: true, opacity: 1, depthWrite: false });
    }
    return PARTICLE_MATS[color];
  }

  FX.burst = function (pos, color, count, opts) {
    if (!FX.scene) return;
    opts = opts || {};
    if (!PARTICLE_GEO) PARTICLE_GEO = new THREE.SphereGeometry(0.075, 6, 5);
    var n = Math.min(count || 12, 22);
    for (var i = 0; i < n; i++) {
      var p = new THREE.Mesh(PARTICLE_GEO, pMat(color));
      p.position.copy(pos);
      var speed = (opts.speed || 4) * OB.rand(0.5, 1.4);
      var dir = new THREE.Vector3(OB.rand(-1, 1), OB.rand(-0.4, 1), OB.rand(-1, 1)).normalize().multiplyScalar(speed);
      p.userData.v = dir;
      p.userData.life = OB.rand(0.3, 0.7);
      p.userData.age = 0;
      p.userData.grav = opts.gravity == null ? -9 : opts.gravity;
      p.scale.setScalar(OB.rand(0.6, 1.5));
      if (opts.star) p.scale.set(1.4, 1.4, 0.3);
      FX.scene.add(p);
      FX.pool.push(p);
    }
  };

  FX.ring = function (pos, color, size) {
    if (!FX.scene) return;
    var ring = new THREE.Mesh(new THREE.RingGeometry(0.1, 0.24, 20),
      new THREE.MeshBasicMaterial({ color: color, transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false }));
    ring.position.copy(pos);
    ring.rotation.x = -Math.PI / 2;
    ring.userData.age = 0;
    ring.userData.isRing = true;
    ring.userData.size = size || 2.6;
    FX.scene.add(ring);
    FX.pool.push(ring);
  };

  FX.update = function (dt) {
    for (var i = FX.pool.length - 1; i >= 0; i--) {
      var p = FX.pool[i];
      p.userData.age += dt;
      if (p.userData.isRing) {
        var k = p.userData.age / 0.45;
        var sc = 1 + k * p.userData.size * 4;
        p.scale.set(sc, sc, sc);
        p.material.opacity = Math.max(0, 0.9 * (1 - k));
        if (k >= 1) { FX.scene.remove(p); p.geometry.dispose(); p.material.dispose(); FX.pool.splice(i, 1); }
      } else {
        p.userData.v.y += p.userData.grav * dt;
        p.position.addScaledVector(p.userData.v, dt);
        p.material.opacity = Math.max(0, 1 - p.userData.age / p.userData.life);
        if (p.userData.age >= p.userData.life) {
          FX.scene.remove(p);
          FX.pool.splice(i, 1);
        }
      }
    }
  };

  FX.clear = function () {
    FX.pool.forEach(function (p) { if (p.parent) p.parent.remove(p); });
    FX.pool.length = 0;
    if (FX.container) FX.container.innerHTML = '';
  };

  FX.comic = function (text, worldPos, camera, color) {
    if (!FX.container || !camera) return;
    var v = worldPos.clone().project(camera);
    var x = (v.x * 0.5 + 0.5) * window.innerWidth;
    var y = (-v.y * 0.5 + 0.5) * window.innerHeight;
    var s = document.createElement('div');
    s.className = 'comic-pop';
    s.textContent = text;
    s.style.left = x + 'px';
    s.style.top = y + 'px';
    s.style.color = color || '#fff';
    FX.container.appendChild(s);
    setTimeout(function () { if (s.parentNode) s.parentNode.removeChild(s); }, 900);
  };

  FX.floating = function (text, worldPos, camera, cls) {
    if (!FX.container || !camera) return;
    var v = worldPos.clone().project(camera);
    var x = (v.x * 0.5 + 0.5) * window.innerWidth;
    var y = (-v.y * 0.5 + 0.5) * window.innerHeight;
    var s = document.createElement('div');
    s.className = 'float-pop ' + (cls || '');
    s.textContent = text;
    s.style.left = x + 'px';
    s.style.top = y + 'px';
    FX.container.appendChild(s);
    setTimeout(function () { if (s.parentNode) s.parentNode.removeChild(s); }, 1100);
  };
})();
