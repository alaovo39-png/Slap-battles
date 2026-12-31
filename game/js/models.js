/* OBJECT SLAP BATTLE — real 3D item models.
   Every archetype gets its own hand-built silhouette from rounded boxes, lathes,
   tubes and extrusions, instead of one generic blob. Each builder receives a kit. */
(function () {
  var OB = window.OB;
  var THREE = window.THREE;
  var M = (OB.Models = {});

  /* ============================================================== geometry */
  var GEO_CACHE = {};
  function gkey() { return Array.prototype.join.call(arguments, '_'); }

  function roundedRectShape(w, h, r) {
    var s = new THREE.Shape();
    var x = -w / 2, y = -h / 2;
    r = Math.min(r, w / 2 - 0.0001, h / 2 - 0.0001);
    if (r <= 0.0001) { s.moveTo(x, y); s.lineTo(x + w, y); s.lineTo(x + w, y + h); s.lineTo(x, y + h); return s; }
    s.moveTo(x + r, y);
    s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
    s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
    return s;
  }

  /* rounded, beveled box — the workhorse of every model */
  function roundBoxGeo(w, h, d, r) {
    var key = gkey('rb', w.toFixed(3), h.toFixed(3), d.toFixed(3), r.toFixed(3));
    if (GEO_CACHE[key]) return GEO_CACHE[key];
    r = Math.max(0.0005, Math.min(r, w / 2 - 0.0005, h / 2 - 0.0005, d / 2 - 0.0005));
    var depth = Math.max(0.001, d - r * 2);
    var shape = roundedRectShape(w - r * 0.2, h - r * 0.2, r);
    var geo = new THREE.ExtrudeGeometry(shape, {
      depth: depth, bevelEnabled: true, bevelThickness: r, bevelSize: r * 0.98,
      bevelSegments: 3, curveSegments: 5, steps: 1
    });
    geo.translate(0, 0, -depth / 2);
    geo.computeVertexNormals();
    GEO_CACHE[key] = geo;
    return geo;
  }

  function latheGeo(pts, seg) {
    var key = gkey('lat', seg, pts.map(function (p) { return p[0].toFixed(3) + ':' + p[1].toFixed(3); }).join(','));
    if (GEO_CACHE[key]) return GEO_CACHE[key];
    var v = pts.map(function (p) { return new THREE.Vector2(Math.max(0.0005, p[0]), p[1]); });
    var geo = new THREE.LatheGeometry(v, seg || 24);
    geo.computeVertexNormals();
    GEO_CACHE[key] = geo;
    return geo;
  }

  function tubeGeo(pts, radius, tubular, closed) {
    var key = gkey('tb', radius.toFixed(3), tubular, closed ? 1 : 0,
      pts.map(function (p) { return p.map(function (n) { return n.toFixed(3); }).join(':'); }).join('|'));
    if (GEO_CACHE[key]) return GEO_CACHE[key];
    var curve = new THREE.CatmullRomCurve3(pts.map(function (p) { return new THREE.Vector3(p[0], p[1], p[2]); }));
    var geo = new THREE.TubeGeometry(curve, tubular || 20, radius, 10, !!closed);
    GEO_CACHE[key] = geo;
    return geo;
  }

  function shapeFromPts(pts) {
    var s = new THREE.Shape();
    s.moveTo(pts[0][0], pts[0][1]);
    for (var i = 1; i < pts.length; i++) s.lineTo(pts[i][0], pts[i][1]);
    s.closePath();
    return s;
  }

  function extrudeGeo(pts, depth, bevel) {
    var key = gkey('ex', depth.toFixed(3), bevel.toFixed(3), pts.map(function (p) { return p[0].toFixed(3) + ':' + p[1].toFixed(3); }).join(','));
    if (GEO_CACHE[key]) return GEO_CACHE[key];
    var geo = new THREE.ExtrudeGeometry(shapeFromPts(pts), {
      depth: Math.max(0.001, depth - bevel * 2), bevelEnabled: bevel > 0,
      bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: 4
    });
    geo.translate(0, 0, -depth / 2);
    geo.computeVertexNormals();
    GEO_CACHE[key] = geo;
    return geo;
  }

  M.clearGeoCache = function () {
    Object.keys(GEO_CACHE).forEach(function (k) { GEO_CACHE[k].dispose(); });
    GEO_CACHE = {};
  };

  /* ==================================================================== kit */
  var MATS = {};
  function matKey(color, o) {
    return color + '|' + (o.rough == null ? 0.7 : o.rough) + '|' + (o.metal || 0) + '|' +
      (o.emiss || 0) + '|' + (o.op == null ? 1 : o.op) + '|' + (o.flat ? 1 : 0) + '|' + (o.side || 0);
  }
  function makeMat(color, o) {
    var k = matKey(color, o);
    if (MATS[k]) return MATS[k];
    var side = o.side === 2 ? THREE.DoubleSide : THREE.FrontSide;
    var m = new THREE.MeshStandardMaterial({
      color: color,
      roughness: o.rough == null ? 0.7 : o.rough,
      metalness: o.metal == null ? 0.06 : o.metal,
      emissive: o.emiss ? (o.emissColor == null ? color : o.emissColor) : 0x000000,
      emissiveIntensity: o.emiss || 0,
      transparent: (o.op != null && o.op < 1),
      opacity: o.op == null ? 1 : o.op,
      flatShading: !!o.flat,
      side: side,
      depthWrite: !(o.op != null && o.op < 0.75)
    });
    MATS[k] = m;
    return m;
  }
  M.clearMatCache = function () {
    Object.keys(MATS).forEach(function (k) { MATS[k].dispose(); });
    MATS = {};
  };

  function Kit(arch, o) {
    this.arch = arch;
    this.s = o.s;
    this.spec = o.spec;
    this.skin = o.skin || { kind: 'standard', color: new THREE.Color(arch.color) };
    this.g = new THREE.Group();
    this.meshes = [];
    this.w = arch.w * this.s; this.h = arch.h * this.s; this.d = arch.d * this.s;
    this.faceY = this.h * 0.18;
    this.faceZ = this.d / 2;
    this.faceW = this.w;
    this.shY = this.h * 0.18;
    this.shX = this.w / 2 + 0.02 * this.s;
    this.hipY = -this.h / 2;
    this.hipX = this.w * 0.24;
    this.legLen = 0.36 * this.s;
    this.hueShift = ((this.spec && this.spec.hue) || 0) / 360 * 0.14;
    this.sideOnly = false;
    this._col = new THREE.Color();
    this._ih = { h: 0, s: 0, l: 0 };
    this._sh = { h: 0, s: 0, l: 0 };
    this.skin.color.getHSL(this._sh);
  }

  /* colour with skin applied: keeps a part's relative brightness so shapes still read */
  Kit.prototype.m = function (color, opt) {
    opt = opt || {};
    var c = this._col.setHex(color & 0xffffff);
    var kind = this.skin.kind;
    if (kind === 'gold' || kind === 'chrome' || kind === 'toaster' || kind === 'neon' ||
      kind === 'holo' || kind === 'void' || kind === 'lol') {
      c.getHSL(this._ih);
      var l = OB.clamp(this._sh.l * (0.42 + 1.25 * this._ih.l), 0.05, 0.96);
      var sa = OB.clamp(this._sh.s * (0.35 + 0.95 * this._ih.s), 0, 1);
      c.setHSL(this._sh.h, sa, l);
      if (kind === 'gold') { opt = Object.assign({}, opt, { metal: 0.95, rough: 0.24 }); }
      else if (kind === 'chrome' || kind === 'toaster') { opt = Object.assign({}, opt, { metal: 0.9, rough: 0.12 }); }
      else if (kind === 'neon' || kind === 'holo') {
        opt = Object.assign({}, opt, { emiss: Math.max(opt.emiss || 0, 0.7), emissColor: c.getHex(), rough: 0.3, metal: 0.15 });
      } else if (kind === 'void') {
        opt = Object.assign({}, opt, { emiss: Math.max(opt.emiss || 0, 0.3), emissColor: 0x7a2bff });
      } else if (kind === 'lol') {
        opt = Object.assign({}, opt, { emiss: Math.max(opt.emiss || 0, 0.22), emissColor: 0xff2d6b });
      }
    } else if (opt.noTint) {
      /* keep raw (eyes, chrome handles on standard skin) */
    } else {
      c.getHSL(this._ih);
      c.setHSL((this._ih.h + this.hueShift + 1) % 1, this._ih.s, this._ih.l);
    }
    return makeMat(c.getHex(), opt);
  };

  Kit.prototype.add = function (mesh) {
    mesh.castShadow = true;
    this.g.add(mesh);
    this.meshes.push(mesh);
    return mesh;
  };

  Kit.prototype.place = function (mesh, x, y, z, o) {
    o = o || {};
    var s = this.s;
    mesh.position.set((x || 0) * s, (y || 0) * s, (z || 0) * s);
    if (o.rx) mesh.rotation.x = o.rx;
    if (o.ry) mesh.rotation.y = o.ry;
    if (o.rz) mesh.rotation.z = o.rz;
    if (o.sx != null || o.sy != null || o.sz != null) {
      mesh.scale.set(o.sx == null ? 1 : o.sx, o.sy == null ? 1 : o.sy, o.sz == null ? 1 : o.sz);
    }
    this.add(mesh);
    return mesh;
  };

  /* --- primitives (all sizes in design units, scaled by kit.s) --- */
  Kit.prototype.box = function (w, h, d, color, x, y, z, o) {
    o = o || {};
    var s = this.s, geo = o.r
      ? roundBoxGeo(w * s, h * s, d * s, (o.r == null ? 0.04 : o.r) * s)
      : new THREE.BoxGeometry(w * s, h * s, d * s);
    return this.place(new THREE.Mesh(geo, this.m(color, o)), x, y, z, o);
  };
  Kit.prototype.sphere = function (r, color, x, y, z, o) {
    o = o || {};
    var geo;
    if (o.detail === 'ico') geo = new THREE.IcosahedronGeometry(r * this.s, o.seg || 1);
    else geo = new THREE.SphereGeometry(r * this.s, o.seg || 16, o.seg2 || 12);
    return this.place(new THREE.Mesh(geo, this.m(color, o)), x, y, z, o);
  };
  Kit.prototype.cyl = function (rt, rb, h, color, x, y, z, o) {
    o = o || {};
    var geo = new THREE.CylinderGeometry(rt * this.s, rb * this.s, h * this.s, o.seg || 20, 1, !!o.open);
    return this.place(new THREE.Mesh(geo, this.m(color, o)), x, y, z, o);
  };
  Kit.prototype.cone = function (r, h, color, x, y, z, o) {
    o = o || {};
    var geo = new THREE.ConeGeometry(r * this.s, h * this.s, o.seg || 18);
    return this.place(new THREE.Mesh(geo, this.m(color, o)), x, y, z, o);
  };
  Kit.prototype.capsule = function (r, len, color, x, y, z, o) {
    o = o || {};
    var geo = new THREE.CapsuleGeometry(r * this.s, len * this.s, 4, o.seg || 14);
    return this.place(new THREE.Mesh(geo, this.m(color, o)), x, y, z, o);
  };
  Kit.prototype.torus = function (R, r, color, x, y, z, o) {
    o = o || {};
    var geo = new THREE.TorusGeometry(R * this.s, r * this.s, o.seg2 || 10, o.seg || 24, o.arc || Math.PI * 2);
    return this.place(new THREE.Mesh(geo, this.m(color, o)), x, y, z, o);
  };
  Kit.prototype.lathe = function (pts, color, x, y, z, o) {
    o = o || {};
    var sc = pts.map(function (p) { return [p[0] * this.s, p[1] * this.s]; }, this);
    return this.place(new THREE.Mesh(latheGeo(sc, o.seg || 24), this.m(color, o)), x, y, z, o);
  };
  Kit.prototype.latheArc = function (pts, a0, aLen, color, x, y, z, o) {
    o = o || {};
    var sc = pts.map(function (p) { return [p[0] * this.s, p[1] * this.s]; }, this);
    var geo = new THREE.LatheGeometry(sc.map(function (p) { return new THREE.Vector2(Math.max(0.0004, p[0]), p[1]); }),
      o.seg || 8, a0, aLen);
    geo.computeVertexNormals();
    return this.place(new THREE.Mesh(geo, this.m(Object.assign({ side: 2 }, o), color)), x, y, z, o);
  };
  Kit.prototype.tube = function (pts, r, color, x, y, z, o) {
    o = o || {};
    var sc = pts.map(function (p) { return [p[0] * this.s, p[1] * this.s, p[2] * this.s]; }, this);
    return this.place(new THREE.Mesh(tubeGeo(sc, r * this.s, o.tubular || 24, o.closed), this.m(color, o)), x, y, z, o);
  };
  Kit.prototype.extrude = function (pts, depth, color, x, y, z, o) {
    o = o || {};
    var sc = pts.map(function (p) { return [p[0] * this.s, p[1] * this.s]; }, this);
    var geo = extrudeGeo(sc, depth * this.s, (o.bevel == null ? 0.012 : o.bevel) * this.s);
    return this.place(new THREE.Mesh(geo, this.m(color, o)), x, y, z, o);
  };
  Kit.prototype.raw = function (geo, color, x, y, z, o) {
    o = o || {};
    return this.place(new THREE.Mesh(geo, this.m(color, o)), x, y, z, o);
  };
  /* curved strip (partial cylinder) — stripes, bands over round objects */
  Kit.prototype.band = function (r, h, a0, aLen, color, x, y, z, o) {
    o = o || {};
    var geo = new THREE.CylinderGeometry(r * this.s, r * this.s, h * this.s, 10, 1, true, a0, aLen);
    return this.place(new THREE.Mesh(geo, this.m(Object.assign({ side: 2 }, o), color)), x, y, z, o);
  };
  Kit.prototype.disc = function (r, color, x, y, z, o) {
    o = o || {};
    var geo = new THREE.CircleGeometry(r * this.s, o.seg || 26);
    return this.place(new THREE.Mesh(geo, this.m(Object.assign({ side: 2 }, o), color)), x, y, z, o);
  };
  Kit.prototype.ring = function (rIn, rOut, color, x, y, z, o) {
    o = o || {};
    var geo = new THREE.RingGeometry(rIn * this.s, rOut * this.s, o.seg || 26);
    return this.place(new THREE.Mesh(geo, this.m(Object.assign({ side: 2 }, o), color)), x, y, z, o);
  };

  /* anchors */
  Kit.prototype.face = function (y, z, w) {
    if (y != null) this.faceY = y * this.s;
    if (z != null) this.faceZ = z * this.s;
    if (w != null) this.faceW = w * this.s;
  };
  Kit.prototype.shoulders = function (y, x) {
    if (y != null) this.shY = y * this.s;
    if (x != null) this.shX = x * this.s;
  };
  Kit.prototype.hips = function (y, x, legLen) {
    if (y != null) this.hipY = y * this.s;
    if (x != null) this.hipX = x * this.s;
    if (legLen != null) this.legLen = legLen * this.s;
  };

  /* palette helpers */
  Kit.prototype.hue = function (color, dh, ds, dl) {
    var c = new THREE.Color(color);
    var h = { h: 0, s: 0, l: 0 };
    c.getHSL(h);
    c.setHSL((h.h + dh + 1) % 1, OB.clamp(h.s + (ds || 0), 0, 1), OB.clamp(h.l + (dl || 0), 0, 1));
    return c.getHex();
  };

  M.Kit = Kit;
  window.__OSB_KIT = Kit;

  /* ================================================================= BUILD */
  M.build = function (arch, opts) {
    var kit = new Kit(arch, opts);
    var fn = M.shapes[arch.key] || M.shapes.generic;
    try { fn(kit); } catch (e) { if (window.console) console.warn('model', arch.key, e && e.message); }
    /* per-character material clones so hit flash / rainbow tints stay local */
    var clones = {}, list = [];
    kit.meshes.forEach(function (m) {
      if (!m.material) return;
      var k2 = m.material.uuid;
      if (!clones[k2]) { clones[k2] = m.material.clone(); list.push(clones[k2]); }
      m.material = clones[k2];
    });
    kit.mats = list;
    return kit;
  };
  M.shapes = {};
})();
