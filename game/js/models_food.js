/* OBJECT SLAP BATTLE — item shape library, part 1: food & kitchen.
   Each builder draws a recognisable silhouette and sets face / shoulder / hip anchors. */
(function () {
  var OB = window.OB, M = OB.Models, S = M.shapes;

  /* ------------------------------------------------------------ helpers */
  function ell(k) { return { sx: k.w, sy: k.h, sz: k.d }; }
  function domePts(rx, ry, seg, up) {
    var p = [];
    for (var i = 0; i <= seg; i++) {
      var a = i / seg * Math.PI * 0.5;
      p.push([Math.sin(a) * rx, (up === false ? -1 : 1) * Math.cos(a) * ry]);
    }
    return p;
  }
  function lunePts(seg) {
    var p = [];
    for (var i = 0; i <= seg; i++) {
      var a = i / seg * Math.PI;
      p.push([Math.sin(a) * 0.501, Math.cos(a) * 0.501]);
    }
    return p;
  }

  /* ============================================================== FRUIT & VEG */
  S.watermelon = function (k) {
    k.sphere(0.5, 0x3fae54, 0, 0, 0, ell(k));
    var lp = lunePts(8);
    for (var i = 0; i < 8; i++) {
      k.latheArc(lp, i / 8 * Math.PI * 2 + 0.12, 0.30, 0x1d6b2c, 0, 0, 0, { sx: k.w, sy: k.h, sz: k.d, seg: 5 });
    }
    k.tube([[0, 0.46, 0], [0.04, 0.56, 0.02], [0.10, 0.60, 0.05], [0.16, 0.57, 0.02]], 0.022, 0x6b5a1a, 0, 0, 0);
    k.face(0.14, k.d * 0.47, k.w * 0.78);
    k.shoulders(0.04, k.w * 0.48);
    k.hips(-k.h * 0.42, k.w * 0.22);
  };

  S.potato = function (k) {
    k.sphere(0.5, 0xc9a227, 0, 0, 0, { sx: k.w, sy: k.h, sz: k.d, seg: 20 });
    /* lumps so the silhouette is not a perfect ball */
    k.sphere(0.22, 0xc9a227, 0.26, 0.16, 0.12, { sx: 1.1, sy: 0.9, sz: 1 });
    k.sphere(0.18, 0xb8901f, -0.28, -0.14, 0.05, { sx: 1.2, sy: 0.85, sz: 1 });
    k.sphere(0.16, 0xc9a227, 0.02, -0.26, -0.16, { sy: 1.2 });
    /* eyes of the tuber */
    k.sphere(0.035, 0x8a6b16, 0.18, 0.3, 0.38);
    k.sphere(0.03, 0x8a6b16, -0.24, 0.1, 0.4);
    k.sphere(0.028, 0x8a6b16, 0.05, -0.18, 0.43);
    k.face(0.13, k.d * 0.46, k.w * 0.8);
  };

  S.tomato = function (k) {
    k.sphere(0.5, 0xd93636, 0, 0, 0, { sx: k.w, sy: k.h * 0.96, sz: k.d, seg: 22 });
    var lp = lunePts(7);
    for (var i = 0; i < 5; i++) k.latheArc(lp, i / 5 * Math.PI * 2, 0.26, 0xc12b2b, 0, 0, 0, { sx: k.w, sy: k.h, sz: k.d, seg: 4 });
    /* calyx */
    for (var j = 0; j < 6; j++) {
      var a = j / 6 * Math.PI * 2;
      k.box(0.20, 0.03, 0.055, 0x2f7d38, Math.cos(a) * 0.10, 0.44, Math.sin(a) * 0.10, { rz: Math.PI / 2, ry: -a, r: 0.02 });
    }
    k.cyl(0.035, 0.05, 0.14, 0x2f7d38, 0, 0.50, 0);
    k.face(0.10, k.d * 0.47, k.w * 0.8);
  };

  S.cucumber = function (k) {
    var pts = [[0, -0.65], [0.15, -0.62], [0.24, -0.45], [0.25, 0], [0.24, 0.45], [0.15, 0.62], [0, 0.65]];
    k.lathe(pts.map(function (p) { return [p[0] * (k.w / 0.5), p[1] * (k.h / 1.3)]; }), 0x3f8f3f, 0, 0, 0, { seg: 20 });
    for (var i = 0; i < 12; i++) {
      var a = i * 1.7, yy = -0.45 + (i % 6) * 0.18;
      k.sphere(0.028, 0x2f6f2f, Math.cos(a) * k.w * 0.47, yy * (k.h / 1.3), Math.sin(a) * k.d * 0.47);
    }
    k.cone(0.045, 0.10, 0x2f6f2f, 0, k.h * 0.52, 0);
    k.face(0.12, k.d * 0.44, k.w * 0.7);
    k.shoulders(0.1, k.w * 0.42);
  };

  S.banana = function (k) {
    var H = k.h / 1.2, W = k.w / 0.55;
    var path = [[-0.02, -0.56, 0], [-0.10, -0.30, 0.01], [-0.09, 0.02, 0.02], [0.05, 0.34, 0.01], [0.30, 0.50, 0]];
    var p = path.map(function (q) { return [q[0] * W, q[1] * H, q[2] * W]; });
    k.tube(p, 0.155, 0xf7d54b, 0, 0, 0, { tubular: 26 });
    /* ridges */
    k.tube(p.map(function (q) { return [q[0] + 0.05 * W, q[1], q[2] + 0.13 * W]; }), 0.022, 0xe8c235, 0, 0, 0, { tubular: 20 });
    /* tips */
    k.cone(0.10, 0.18, 0x6b5a1a, p[0][0], p[0][1] - 0.07, 0, { rx: Math.PI, sz: 0.7 });
    k.cone(0.08, 0.14, 0x4f4312, p[4][0] + 0.03, p[4][1] + 0.06, 0, { rz: -1.1 });
    k.face(0.10, k.d * 0.5, k.w * 0.75);
    k.shoulders(0.05, k.w * 0.5);
    k.hips(-k.h * 0.4, k.w * 0.2);
  };

  S.sausage = function (k) {
    var H = k.h / 1.15;
    k.capsule(0.24 * (k.w / 0.55), (H - 0.5) * 0.9, 0xc46a4a, 0, 0, 0, { seg: 18 });
    /* tied ends */
    k.cone(0.10, 0.14, 0xa85338, 0, -H * 0.52, 0, { rx: Math.PI });
    k.cone(0.10, 0.13, 0xa85338, 0, H * 0.52, 0);
    k.torus(0.20, 0.02, 0xa85338, 0, H * 0.40, 0, { rx: Math.PI / 2 });
    k.torus(0.20, 0.02, 0xa85338, 0, -H * 0.40, 0, { rx: Math.PI / 2 });
    k.face(0.10, k.d * 0.46, k.w * 0.8);
    k.shoulders(0.06, k.w * 0.5);
  };

  S.dumpling = function (k) {
    var R = Math.min(k.w, k.d) * 0.5;
    k.lathe(domePts(R, k.h * 0.62, 10), 0xf3e9d2, 0, -k.h * 0.12, 0, { seg: 22, sz: k.d / k.w });
    k.cyl(R * 0.92, R * 0.86, 0.05, 0xe8dcc0, 0, -k.h * 0.12, 0, { seg: 22, sx: 1, sz: k.d / k.w });
    /* pleats around the rim */
    for (var i = 0; i < 10; i++) {
      var a = i / 10 * Math.PI * 2;
      k.sphere(0.055, 0xf7efdd, Math.cos(a) * R * 0.88, -k.h * 0.10, Math.sin(a) * R * 0.88 * (k.d / k.w),
        { sx: 1, sy: 0.7, sz: 1, seg: 10 });
    }
    k.face(0.06, k.d * 0.42, k.w * 0.7);
  };

  S.sushi = function (k) {
    var W = k.w / 0.85, H = k.h / 0.6;
    k.box(0.72 * W, 0.34 * H, 0.62 * W, 0xf6f7f2, 0, -0.10 * H, 0, { r: 0.14 });
    /* rice grains */
    for (var i = 0; i < 9; i++) {
      k.sphere(0.028, 0xffffff, -0.28 * W + (i % 3) * 0.28 * W, -0.10 * H, 0.32 * W, { sx: 1.4, sy: 0.7, sz: 0.5, seg: 8 });
      k.sphere(0.026, 0xe8ebdf, -0.20 * W + (i % 4) * 0.18 * W, -0.22 * H, 0.31 * W, { sx: 1.3, sy: 0.7, sz: 0.5, seg: 8 });
    }
    /* salmon slab with fat lines */
    k.box(0.78 * W, 0.16 * H, 0.72 * W, 0xff7b54, 0, 0.17 * H, 0, { r: 0.07 });
    for (var j = 0; j < 3; j++) k.box(0.80 * W, 0.022, 0.74 * W, 0xffd0bc, 0, 0.13 * H + j * 0.045 * H, 0.001, { r: 0.01 });
    /* nori belt */
    k.box(0.20 * W, 0.56 * H, 0.80 * W, 0x22352c, 0.02 * W, 0.02 * H, 0, { r: 0.03 });
    k.face(0.10 * H, k.d * 0.52, k.w * 0.72);
  };

  S.pizza = function (k) {
    var R = Math.min(k.w, k.d) * 0.5, T = k.d * 0.22;
    /* base dough */
    k.cyl(R * 0.96, R * 0.96, T, 0xd8a04a, 0, 0, 0, { seg: 28, rx: Math.PI / 2 });
    /* crust ring */
    k.torus(R * 0.93, R * 0.075, 0xd9a53c, 0, 0, 0, { seg: 28, seg2: 9 });
    /* cheese face */
    k.cyl(R * 0.90, R * 0.90, T * 0.55, 0xffd47a, 0, 0, T * 0.42, { seg: 28, rx: Math.PI / 2 });
    k.disc(R * 0.90, 0xffe09a, 0, 0, T * 0.72);
    /* sauce peeking through */
    for (var i = 0; i < 5; i++) {
      var a = i / 5 * Math.PI * 2 + 0.4;
      k.sphere(R * 0.075, 0xd8452f, Math.cos(a) * R * 0.66, Math.sin(a) * R * 0.66, T * 0.74, { sz: 0.18, seg: 10 });
    }
    /* pepperoni */
    var top = [[0.30, 0.22], [-0.34, 0.10], [0.06, -0.34], [0.42, -0.26], [-0.20, 0.44], [-0.44, -0.20]];
    for (var j = 0; j < top.length; j++) {
      k.cyl(R * 0.14, R * 0.15, 0.025, 0xcf4a38, top[j][0] * R, top[j][1] * R, T * 0.80, { rx: Math.PI / 2, seg: 14 });
      k.sphere(R * 0.045, 0xa8362a, top[j][0] * R, top[j][1] * R, T * 0.82, { sz: 0.3, seg: 8 });
    }
    /* basil */
    for (var b = 0; b < 4; b++) {
      var a2 = b / 4 * Math.PI * 2 + 1.1;
      k.sphere(R * 0.12, 0x4e9b3d, Math.cos(a2) * R * 0.52, Math.sin(a2) * R * 0.52, T * 0.78,
        { sy: 0.45, sz: 0.22, ry: -a2, seg: 10 });
    }
    /* thin cut lines */
    for (var c = 0; c < 4; c++) {
      k.box(R * 1.72, 0.012, 0.010, 0xd8a04a, 0, 0, T * 0.80, { rz: c / 4 * Math.PI, r: 0 });
    }
    k.face(0.0, T * 0.86, k.w * 0.72);
    k.shoulders(0.0, k.w * 0.46);
    k.hips(-k.h * 0.42, k.w * 0.2, 0.3);
  };

  S.burger = function (k) {
    var W = k.w / 1.0, H = k.h / 0.85, R = 0.5 * W;
    /* bottom bun */
    k.lathe([[0, -0.42 * H], [R * 0.55, -0.43 * H], [R * 0.92, -0.36 * H], [R, -0.26 * H], [R * 0.98, -0.20 * H], [0, -0.20 * H]], 0xce9650, 0, 0, 0, { seg: 22 });
    /* patty */
    k.cyl(R * 1.02, R * 0.98, 0.16 * H, 0x5a3218, 0, -0.13 * H, 0, { seg: 22 });
    /* cheese with drips */
    k.box(R * 1.9, 0.05, R * 1.9, 0xffc02e, 0, -0.02 * H, 0, { r: 0.02 });
    for (var i = 0; i < 5; i++) {
      var a = i / 5 * Math.PI * 2;
      k.sphere(0.05, 0xffc02e, Math.cos(a) * R * 0.85, -0.07 * H, Math.sin(a) * R * 0.85, { sy: 1.5, seg: 10 });
    }
    /* lettuce ring */
    k.torus(R * 0.9, 0.06, 0x6fbf43, 0, 0.05 * H, 0, { rx: Math.PI / 2, seg: 22 });
    for (var j = 0; j < 6; j++) {
      var b = j / 6 * Math.PI * 2;
      k.sphere(0.07, 0x5aa838, Math.cos(b) * R * 0.95, 0.04 * H, Math.sin(b) * R * 0.95, { sy: 0.6, seg: 10 });
    }
    /* tomato slice */
    k.cyl(R * 0.92, R * 0.92, 0.07 * H, 0xd0362d, 0, 0.12 * H, 0, { seg: 22 });
    /* top bun */
    k.lathe([[0, 0.20 * H], [R * 0.96, 0.20 * H], [R, 0.27 * H], [R * 0.86, 0.40 * H], [R * 0.5, 0.46 * H], [0, 0.47 * H]], 0xe0a659, 0, 0, 0, { seg: 22 });
    for (var s2 = 0; s2 < 10; s2++) {
      var ang = s2 / 10 * Math.PI * 2, rr = R * 0.55 * (0.4 + (s2 % 3) * 0.25);
      k.sphere(0.025, 0xfff0cf, Math.cos(ang) * rr, 0.38 * H, Math.sin(ang) * rr, { sx: 1.5, sy: 0.7, sz: 1, seg: 8 });
    }
    k.face(0.06, k.d * 0.47, k.w * 0.78);
    k.shoulders(-0.02, k.w * 0.5);
  };

  S['hamburger bun'] = function (k) { S.burger(k); };

  S.cheese = function (k) {
    var W = k.w / 1.0, H = k.h / 0.7, T = k.d * 0.85;
    var tri = [[-0.44 * W, -0.44 * H], [0.44 * W, -0.44 * H], [0.10 * W, 0.44 * H]];
    k.extrude(tri, T, 0xffc93a, 0, 0, 0, { bevel: 0.025, rough: 0.42 });
    /* rind along the top slope */
    k.extrude([[-0.44 * W, -0.44 * H], [-0.34 * W, -0.44 * H], [0.06 * W, 0.40 * H], [0.02 * W, 0.44 * H]], T * 1.02, 0xe8a91c, 0, 0, 0, { bevel: 0.01 });
    /* holes, front and back */
    var holes = [[-0.18, -0.24, 0.11], [0.14, -0.26, 0.09], [0.02, 0.06, 0.07], [-0.26, 0.02, 0.05], [0.20, -0.06, 0.06]];
    for (var i = 0; i < holes.length; i++) {
      k.sphere(holes[i][2] * W, 0xe0b520, holes[i][0] * W, holes[i][1] * H, T * 0.5, { sz: 0.30 });
      k.sphere(holes[i][2] * W, 0xe0b520, holes[i][0] * W, holes[i][1] * H, -T * 0.5, { sz: 0.30 });
    }
    k.face(-0.10 * H, T * 0.56, k.w * 0.55);
    k.shoulders(-0.06 * H, k.w * 0.44);
    k.hips(-k.h * 0.42, k.w * 0.22, 0.3);
  };

  S.icecream = function (k) {
    var H = k.h / 1.3;
    k.cone(0.30, H * 0.72, 0xd9a353, 0, -H * 0.22, 0, { rx: Math.PI, seg: 18 });
    for (var i = 0; i < 5; i++) {
      k.torus(0.29 - i * 0.05, 0.012, 0xc08b3c, 0, -H * 0.52 + i * H * 0.12, 0, { rx: Math.PI / 2, seg: 14, seg2: 5 });
    }
    k.sphere(0.32, 0xfff1d6, 0, H * 0.20, 0, { seg: 20 });
    k.sphere(0.27, 0xff7ba7, 0.03, H * 0.44, 0.02, { seg: 18 });
    k.sphere(0.24, 0xf7f0dc, -0.05, H * 0.60, 0, { seg: 16 });
    k.sphere(0.08, 0xd9303d, 0.06, H * 0.66, 0.12, { seg: 12 });
    k.tube([[0.06, H * 0.68, 0.12], [0.10, H * 0.78, 0.14], [0.16, H * 0.82, 0.10]], 0.014, 0x3f8f56, 0, 0, 0, { tubular: 10 });
    /* drip */
    k.sphere(0.07, 0xffe4ee, 0.24, -H * 0.02, 0.16, { sy: 1.6, seg: 10 });
    k.face(0.16 * H, k.d * 0.42, k.w * 0.72);
    k.shoulders(0.05, k.w * 0.45);
    k.hips(-k.h * 0.34, k.w * 0.2);
  };

  S.cake = function (k) {
    var W = k.w / 1.0, H = k.h / 0.9, R = 0.5 * W;
    k.cyl(R, R * 1.02, H * 0.24, 0xf2d9a8, 0, -H * 0.30, 0, { seg: 24 });
    k.cyl(R * 0.98, R, H * 0.30, 0xffc0d4, 0, 0.0, 0, { seg: 24 });
    k.cyl(R * 0.94, R * 0.98, H * 0.16, 0xf2d9a8, 0, H * 0.23, 0, { seg: 24 });
    k.cyl(R * 0.90, R * 0.92, H * 0.10, 0xffffff, 0, H * 0.35, 0, { seg: 24 });
    /* frosting drips */
    for (var i = 0; i < 12; i++) {
      var a = i / 12 * Math.PI * 2;
      k.sphere(0.055, 0xfff7fb, Math.cos(a) * R * 0.97, H * 0.26 + (i % 3) * 0.02, Math.sin(a) * R * 0.97,
        { sy: 1.5 + (i % 3) * 0.5, seg: 10 });
    }
    /* cherry + candle */
    k.cyl(0.03, 0.03, H * 0.32, 0xfff3e0, -0.10 * W, H * 0.58, 0.04 * W);
    k.sphere(0.035, 0xffb02e, -0.10 * W, H * 0.76, 0.04 * W, { emiss: 1.1, emissColor: 0xffb02e, basic: true, seg: 10 });
    k.sphere(0.085, 0xd9303d, 0.16 * W, H * 0.46, 0.02 * W, { seg: 12 });
    k.tube([[0.16 * W, H * 0.52, 0], [0.20 * W, H * 0.62, 0.02], [0.24 * W, H * 0.60, 0.04]], 0.012, 0x3f8f56, 0, 0, 0, { tubular: 10 });
    k.face(0.02, k.d * 0.47, k.w * 0.72);
    k.shoulders(-0.02, k.w * 0.5);
  };

  S.coffee = function (k) {
    var H = k.h / 1.0, R = Math.min(k.w, k.d) * 0.44;
    k.cyl(R * 0.80, R * 0.62, 0.05, 0xe8dfd0, 0, -H * 0.48, 0, { seg: 24 });
    k.lathe([[0, -H * 0.44], [R * 0.68, -H * 0.44], [R * 0.86, -H * 0.10], [R, H * 0.34], [R * 0.99, H * 0.42], [0, H * 0.42]], 0xf3ece0, 0, 0, 0, { seg: 24 });
    k.cyl(R * 0.94, R * 0.94, H * 0.03, 0x6b3f1d, 0, H * 0.36, 0, { seg: 24 });
    /* latte swirl */
    k.torus(R * 0.42, 0.02, 0xf7ead6, 0, H * 0.37, 0, { rx: Math.PI / 2, seg: 18, seg2: 6 });
    k.sphere(R * 0.22, 0xf7ead6, 0, H * 0.37, 0, { sy: 0.25, seg: 14 });
    /* handle */
    k.torus(R * 0.52, 0.055, 0xf3ece0, R * 0.92, H * 0.06, 0, { seg: 16, seg2: 7, arc: Math.PI * 1.1, rz: -0.35 });
    /* sleeve */
    k.cyl(R * 0.95, R * 0.85, H * 0.20, 0xb46b3c, 0, H * 0.02, 0, { seg: 24, open: true });
    k.face(0.0, k.d * 0.46, k.w * 0.72);
    k.shoulders(-0.04, k.w * 0.48);
  };

  S.bottle = function (k) {
    var H = k.h / 1.35, R = Math.min(k.w, k.d) * 0.42;
    k.lathe([
      [0, -0.50 * H], [R * 0.9, -0.50 * H], [R, -0.42 * H], [R, 0.12 * H],
      [R * 0.86, 0.28 * H], [R * 0.40, 0.40 * H], [R * 0.34, 0.50 * H], [0, 0.50 * H]
    ], 0x2f6f3f, 0, 0, 0, { seg: 22, op: 0.96 });
    k.cyl(R * 0.36, R * 0.36, 0.10 * H, 0xd4af37, 0, 0.52 * H, 0, { seg: 16, metal: 0.85, rough: 0.25 });
    k.cyl(R * 0.30, R * 0.30, 0.06 * H, 0xc9a227, 0, 0.58 * H, 0, { seg: 16, metal: 0.9, rough: 0.2 });
    /* label */
    k.cyl(R * 1.02, R * 1.02, H * 0.34, 0xf3e9d2, 0, -0.06 * H, 0, { seg: 22, open: true, side: 2 });
    k.cyl(R * 1.03, R * 1.03, H * 0.03, 0xc0392b, 0, 0.10 * H, 0, { seg: 22, open: true, side: 2 });
    k.cyl(R * 1.03, R * 1.03, H * 0.03, 0xc0392b, 0, -0.22 * H, 0, { seg: 22, open: true, side: 2 });
    k.face(-0.02 * H, k.d * 0.47, k.w * 0.8);
    k.shoulders(0.02, k.w * 0.5);
  };

  S.mushroom = function (k) {
    var H = k.h / 1.0, R = Math.min(k.w, k.d) * 0.5;
    k.lathe([[0, -0.44 * H], [R * 0.42, -0.43 * H], [R * 0.36, -0.10 * H], [R * 0.34, 0.10 * H], [0, 0.10 * H]], 0xf3e9d2, 0, 0, 0, { seg: 20 });
    k.lathe(domePts(R, H * 0.42, 10).map(function (p) { return [p[0], p[1] * 0.9]; }), 0xd93636, 0, 0.06 * H, 0, { seg: 24 });
    k.torus(R * 0.92, R * 0.10, 0xc72f2f, 0, 0.06 * H, 0, { rx: Math.PI / 2, seg: 24 });
    /* gills */
    for (var i = 0; i < 5; i++) k.torus(R * (0.30 + i * 0.12), 0.012, 0xe8c9a5, 0, 0.02 * H, 0, { rx: Math.PI / 2, seg: 20, seg2: 4 });
    /* spots */
    var spots = [[0.28, 0.34], [-0.30, 0.30], [0.05, 0.46], [0.42, 0.16], [-0.10, 0.20]];
    for (var j = 0; j < spots.length; j++) {
      k.sphere(0.062, 0xfafafa, spots[j][0] * R * 1.7, 0.06 * H + spots[j][1] * H * 0.55, 0.18 * R, { sy: 0.35, seg: 10 });
    }
    k.face(-0.06 * H, k.d * 0.42, k.w * 0.66);
    k.shoulders(-0.04, k.w * 0.46);
  };

  S.pumpkin = function (k) {
    var W = k.w / 1.1, R = 0.5;
    k.sphere(R, 0xff8c1a, 0, 0, 0, { sx: W, sy: k.h, sz: k.d / 1.1, seg: 20 });
    var lp = lunePts(8);
    for (var i = 0; i < 8; i++) {
      k.latheArc(lp, i / 8 * Math.PI * 2, 0.34, 0xe8760f, 0, 0, 0, { sx: W, sy: k.h, sz: k.d / 1.1, seg: 4 });
    }
    /* stem */
    k.tube([[0, 0.44, 0], [0.02, 0.54, 0.02], [0.08, 0.58, 0.06]], 0.045, 0x4a6b1f, 0, 0, 0, { tubular: 10 });
    /* tendril */
    k.tube([[0.06, 0.56, 0.04], [0.20, 0.60, 0.10], [0.26, 0.52, 0.16], [0.20, 0.46, 0.20]], 0.016, 0x5f8a28, 0, 0, 0, { tubular: 14 });
    k.face(0.10, k.d * 0.47, k.w * 0.8);
  };

  S.plant = function (k) {
    var H = k.h / 1.35, R = Math.min(k.w, k.d) * 0.42;
    k.lathe([[0, -H * 0.52], [R * 0.78, -H * 0.52], [R * 1.10, -H * 0.10], [R * 1.16, H * 0.10], [R * 1.10, H * 0.12], [0, H * 0.12]],
      0xa4703c, 0, 0, 0, { seg: 20 });
    k.cyl(R * 1.06, R * 1.06, 0.06, 0x3a2a1c, 0, H * 0.10, 0, { seg: 20 });
    k.cyl(R * 0.12, R * 0.14, H * 0.55, 0x4f7a35, 0, H * 0.35, 0, { seg: 12 });
    for (var i = 0; i < 7; i++) {
      var a = i / 7 * Math.PI * 2;
      k.sphere(0.20, i % 2 ? 0x3f8f56 : 0x4a9e5f, Math.cos(a) * R * 0.7, H * (0.34 + (i % 3) * 0.10), Math.sin(a) * R * 0.7,
        { sx: 1.5, sy: 0.7, sz: 0.5, ry: -a, seg: 12 });
    }
    for (var j = 0; j < 5; j++) {
      var b = j / 5 * Math.PI * 2 + 0.4;
      k.sphere(0.14, 0x357a49, Math.cos(b) * R * 0.55, H * (0.55 + (j % 2) * 0.10), Math.sin(b) * R * 0.55,
        { sx: 1.4, sy: 0.6, sz: 0.45, ry: -b, seg: 10 });
    }
    k.face(-H * 0.24, k.d * 0.46, k.w * 0.8);
    k.shoulders(-H * 0.2, k.w * 0.5);
    k.hips(-H * 0.46, k.w * 0.2);
  };

  S.flower = function (k) {
    var H = k.h / 1.2, R = Math.min(k.w, k.d) * 0.5;
    k.cyl(0.055, 0.075, H * 1.05, 0x3f8f56, 0, -H * 0.02, 0, { seg: 12 });
    for (var i = 0; i < 2; i++) {
      var sg = i ? 1 : -1;
      k.sphere(0.16, 0x4a9e5f, sg * R * 0.55, -H * 0.18 + i * 0.10, 0, { sx: 1.6, sy: 0.55, sz: 0.4, rz: sg * 0.4, seg: 12 });
    }
    for (var p = 0; p < 8; p++) {
      var a = p / 8 * Math.PI * 2;
      k.sphere(0.15, p % 2 ? 0xff7ba7 : 0xff5c8f, Math.cos(a) * R * 0.62, H * 0.46 + Math.sin(a) * R * 0.20, Math.sin(a) * R * 0.30,
        { sx: 1.5, sy: 0.75, sz: 0.6, ry: -a, seg: 12 });
    }
    k.sphere(R * 0.36, 0xffe066, 0, H * 0.46, 0, { sy: 0.8, seg: 14 });
    k.face(-H * 0.12, k.d * 0.44, k.w * 0.7);
    k.shoulders(-H * 0.05, k.w * 0.42);
  };

  S['lava'] = function (k) {
    k.sphere(0.5, 0x2a1410, 0, 0, 0, { sx: k.w, sy: k.h, sz: k.d, seg: 14, detail: 'ico' });
    k.sphere(0.5, 0xff4d1a, 0, 0, 0, { sx: k.w * 0.97, sy: k.h * 0.97, sz: k.d * 0.97, seg: 20, emiss: 0.85, emissColor: 0xff4d1a });
    /* crust plates */
    for (var i = 0; i < 9; i++) {
      var a = i * 2.1, yy = -0.3 + (i % 5) * 0.16;
      k.sphere(0.13, 0x1c0f0b, Math.cos(a) * k.w * 0.44, yy * k.h, Math.sin(a) * k.d * 0.44,
        { sx: 1.3, sy: 0.8, sz: 0.5, ry: -a, seg: 8 });
    }
    /* glowing cracks */
    for (var j = 0; j < 4; j++) {
      var b = j * 1.6;
      k.tube([[Math.cos(b) * k.w * 0.30, -0.3 * k.h, Math.sin(b) * k.d * 0.42],
      [Math.cos(b + 0.4) * k.w * 0.46, 0.0, Math.sin(b + 0.4) * k.d * 0.50],
      [Math.cos(b + 0.8) * k.w * 0.36, 0.32 * k.h, Math.sin(b + 0.8) * k.d * 0.40]],
        0.014, 0xffb02e, 0, 0, 0, { tubular: 10, emiss: 1.4, emissColor: 0xff6a00 });
    }
    k.face(0.14, k.d * 0.47, k.w * 0.8);
  };
})();
