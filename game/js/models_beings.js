/* OBJECT SLAP BATTLE — item shape library, part 3: creatures, vehicles & odd stuff. */
(function () {
  var OB = window.OB, M = OB.Models, S = M.shapes;

  S.robot = function (k) {
    var W = k.w / 0.85, H = k.h / 1.4, D = k.d / 0.65;
    k.box(0.92 * W, 0.90 * H, 0.86 * D, 0xa7b6c9, 0, -0.06 * H, 0, { r: 0.10, metal: 0.45, rough: 0.42 });
    /* chest plate + vents */
    k.box(0.62 * W, 0.36 * H, 0.04, 0x8a9aad, 0, 0.04 * H, 0.45 * D, { r: 0.04, metal: 0.5, rough: 0.35 });
    for (var i = 0; i < 3; i++) {
      k.box(0.46 * W, 0.03 * H, 0.03, 0x5a6a7d, 0, -0.06 * H - i * 0.08 * H, 0.47 * D, { r: 0.01 });
    }
    k.sphere(0.07 * W, 0xff3b3b, 0.22 * W, 0.12 * H, 0.47 * D, { sz: 0.5, emiss: 1.2, emissColor: 0xff3b3b });
    k.sphere(0.05 * W, 0x39d3ff, 0.22 * W, -0.04 * H, 0.47 * D, { sz: 0.5, emiss: 1.2, emissColor: 0x39d3ff });
    /* head */
    k.box(0.62 * W, 0.34 * H, 0.62 * D, 0xb9c6d6, 0, 0.44 * H, 0, { r: 0.09, metal: 0.45, rough: 0.4 });
    k.box(0.52 * W, 0.16 * H, 0.04, 0x2b3a4a, 0, 0.45 * H, 0.32 * D, { r: 0.03, emiss: 0.35, emissColor: 0x39d3ff });
    /* antenna */
    k.cyl(0.02, 0.02, 0.22 * H, 0x66788c, 0, 0.66 * H, 0, { seg: 8, metal: 0.7, rough: 0.3 });
    k.sphere(0.05 * W, 0xff3b3b, 0, 0.79 * H, 0, { emiss: 1.3, emissColor: 0xff3b3b, seg: 10 });
    /* ears / shoulders */
    [-1, 1].forEach(function (sg) {
      k.cyl(0.05 * W, 0.05 * W, 0.10 * W, 0x66788c, sg * 0.33 * W, 0.45 * H, 0, { rz: Math.PI / 2, seg: 10, metal: 0.6, rough: 0.3 });
      k.box(0.16 * W, 0.16 * H, 0.30 * D, 0x8a9aad, sg * 0.50 * W, 0.20 * H, 0, { r: 0.05, metal: 0.5, rough: 0.4 });
    });
    /* joints */
    k.sphere(0.08 * W, 0x66788c, -0.30 * W, -0.34 * H, 0.10 * D, { metal: 0.6, rough: 0.3, seg: 12 });
    k.sphere(0.08 * W, 0x66788c, 0.30 * W, -0.34 * H, 0.10 * D, { metal: 0.6, rough: 0.3, seg: 12 });
    k.box(0.66 * W, 0.10 * H, 0.70 * D, 0x5a6a7d, 0, -0.50 * H, 0, { r: 0.04, metal: 0.6, rough: 0.35 });
    k.face(0.44 * H, 0.34 * D, 0.58 * W);
    k.shoulders(0.24 * H, 0.50 * W);
    k.hips(-0.46 * H, 0.26 * W, 0.2);
  };

  S.teddy = function (k) {
    var W = k.w / 0.9, H = k.h / 1.3, D = k.d / 0.7;
    k.sphere(0.5, 0xb98a5b, 0, -0.08 * H, 0, { sx: 0.86 * W, sy: 0.70 * H, sz: 0.92 * D, seg: 20 });
    k.sphere(0.30, 0xd7ab74, 0, -0.14 * H, 0.40 * D, { sx: 0.62 * W, sy: 0.44 * H, sz: 0.28, seg: 16 });
    /* head */
    var hy = 0.34 * H, hr = 0.27 * H + 0.14 * W;
    k.sphere(hr, 0xb98a5b, 0, hy, 0, { sx: W * 0.72, sy: H * 0.52, sz: D * 0.86, seg: 20 });
    [-1, 1].forEach(function (sg) {
      k.sphere(0.13 * W, 0xa87a4d, sg * 0.30 * W, hy + 0.20 * H, -0.03 * D, { sy: 0.9, seg: 12 });
      k.sphere(0.07 * W, 0xd7ab74, sg * 0.28 * W, hy + 0.19 * H, 0.03 * D, { sy: 0.9, seg: 10 });
    });
    k.sphere(0.15 * W, 0xe8c9a5, 0, hy - 0.10 * H, 0.28 * D, { sx: 1.2, sy: 0.85, sz: 0.7, seg: 14 });
    k.sphere(0.055 * W, 0x4a3123, 0, hy - 0.04 * H, 0.40 * D, { sy: 0.8, seg: 10 });
    /* stitched seams */
    for (var i = 0; i < 4; i++) {
      k.box(0.02, 0.05 * H, 0.02, 0x8a6034, 0, -0.34 * H + i * 0.11 * H, 0.46 * D);
    }
    k.sphere(0.12 * W, 0xa87a4d, -0.34 * W, -0.30 * H, 0.16 * D, { sy: 1.2, seg: 12 });
    k.sphere(0.12 * W, 0xa87a4d, 0.34 * W, -0.30 * H, 0.16 * D, { sy: 1.2, seg: 12 });
    k.face(hy + 0.04 * H, 0.46 * D, 0.58 * W);
    k.shoulders(0.06 * H, 0.44 * W);
    k.hips(-0.40 * H, 0.22 * W, 0.22);
  };

  S.skull = function (k) {
    var W = k.w / 0.85, H = k.h / 0.9, D = k.d / 0.8;
    k.sphere(0.5, 0xf0ead6, 0, 0.06 * H, 0, { sx: W, sy: H * 0.92, sz: D, seg: 20 });
    k.sphere(0.5, 0xe6dfc8, 0, -0.14 * H, 0.02 * D, { sx: 0.78 * W, sy: H * 0.46, sz: D * 0.86, seg: 18 });
    /* eye sockets */
    [-1, 1].forEach(function (sg) {
      k.sphere(0.15 * W, 0x2b2620, sg * 0.20 * W, 0.14 * H, 0.40 * D, { sz: 0.42, sy: 1.15, seg: 14 });
    });
    /* nose + teeth */
    k.cone(0.06 * W, 0.12 * H, 0x2b2620, 0, -0.06 * H, 0.45 * D, { rx: Math.PI });
    for (var i = 0; i < 6; i++) {
      k.box(0.055 * W, 0.09 * H, 0.04, 0xfaf5e6, (-0.16 + i * 0.064) * W, -0.30 * H, 0.42 * D, { r: 0.01 });
    }
    k.box(0.55 * W, 0.10 * H, 0.30 * D, 0xe8e0c8, 0, -0.38 * H, 0.16 * D, { r: 0.03 });
    k.face(0.14 * H, 0.45 * D, 0.62 * W);
    k.shoulders(-0.04 * H, 0.48 * W);
    k.hips(-0.44 * H, 0.24 * W, 0.2);
  };

  S.ninja = function (k) {
    var W = k.w / 0.8, H = k.h / 1.35, D = k.d / 0.6;
    k.box(0.86 * W, 0.86 * H, 0.80 * D, 0x333c56, 0, -0.10 * H, 0, { r: 0.12 });
    k.box(0.90 * W, 0.30 * H, 0.06, 0x141a28, 0, 0.30 * H, 0.42 * D, { r: 0.05 });
    /* head wrap */
    k.sphere(0.34, 0x2b3247, 0, 0.44 * H, 0, { sx: 0.78 * W, sy: 0.42 * H, sz: D * 0.92, seg: 18 });
    k.box(0.70 * W, 0.14 * H, 0.10, 0x0e131d, 0, 0.44 * H, 0.36 * D, { r: 0.03 });
    k.box(0.74 * W, 0.05 * H, 0.04, 0xd94f4f, 0, 0.53 * H, 0.38 * D, { r: 0.01 });
    /* scarf */
    k.torus(0.30 * W, 0.05 * W, 0xb83a3a, 0, 0.26 * H, 0, { rx: Math.PI / 2, seg: 20, sz: D / W });
    k.box(0.14 * W, 0.34 * H, 0.04, 0xb83a3a, -0.34 * W, 0.10 * H, -0.36 * D, { rz: 0.3 });
    /* sash + belt */
    k.box(0.90 * W, 0.10 * H, 0.84 * D, 0x8a2f2f, 0, -0.02 * H, 0, { r: 0.02 });
    k.box(0.16 * W, 0.14 * H, 0.06, 0xd4af37, 0, -0.02 * H, 0.44 * D, { r: 0.02, metal: 0.7, rough: 0.3 });
    /* shoulder guards */
    [-1, 1].forEach(function (sg) {
      k.sphere(0.14 * W, 0x2f3a4d, sg * 0.44 * W, 0.20 * H, 0, { sy: 0.7, sz: 1.1, metal: 0.4, rough: 0.5, seg: 12 });
    });
    /* shuriken */
    var star = [];
    for (var i = 0; i < 8; i++) {
      var a = i / 8 * Math.PI * 2, rr = i % 2 ? 0.05 : 0.13;
      star.push([Math.cos(a) * rr * W, Math.sin(a) * rr * W]);
    }
    k.extrude(star, 0.02, 0x9aa8b8, 0.30 * W, -0.28 * H, 0.42 * D, { metal: 0.9, rough: 0.2, bevel: 0.004 });
    k.face(0.44 * H, 0.40 * D, 0.62 * W);
    k.shoulders(0.20 * H, 0.46 * W);
    k.hips(-0.46 * H, 0.24 * W, 0.2);
  };

  S.ghost = function (k) {
    var H = k.h / 1.25, R = Math.min(k.w, k.d) * 0.5;
    var pts = [[0, -0.50 * H], [R * 0.55, -0.48 * H], [R * 0.92, -0.30 * H], [R * 1.0, 0.0],
    [R * 0.92, 0.24 * H], [R * 0.60, 0.44 * H], [0, 0.50 * H]];
    k.lathe(pts, 0xeaf6ff, 0, 0, 0, { seg: 24, op: 0.88, sz: k.d / k.w });
    /* wavy skirt */
    for (var i = 0; i < 7; i++) {
      var a = i / 7 * Math.PI * 2;
      k.sphere(0.14, 0xdfeeff, Math.cos(a) * R * 0.80, -0.50 * H, Math.sin(a) * R * 0.80 * (k.d / k.w),
        { sy: 0.8, seg: 12, op: 0.88 });
    }
    for (var j = 0; j < 4; j++) {
      var b = j / 4 * Math.PI * 2 + 0.6;
      k.sphere(0.10, 0xf2faff, Math.cos(b) * R * 0.95, -0.34 * H, Math.sin(b) * R * 0.95 * (k.d / k.w),
        { sy: 1.4, seg: 10, op: 0.8 });
    }
    k.face(0.10 * H, R * 0.92, k.w * 0.8);
    k.shoulders(0.02 * H, k.w * 0.48);
    k.hips(-0.40 * H, 0.3 * k.w, 0.12);
  };

  S.snowman = function (k) {
    var W = k.w / 0.95, H = k.h / 1.4;
    k.sphere(0.44, 0xf7fbff, 0, -0.34 * H, 0, { sx: W, sy: H * 0.92, sz: k.d, seg: 20 });
    k.sphere(0.34, 0xfafdff, 0, 0.06 * H, 0, { sx: W * 0.80, sy: H * 0.72, sz: k.d * 0.80, seg: 18 });
    k.sphere(0.26, 0xfdfeff, 0, 0.40 * H, 0, { sx: W * 0.64, sy: H * 0.58, sz: k.d * 0.64, seg: 18 });
    /* buttons */
    for (var i = 0; i < 3; i++) {
      k.sphere(0.035 * W, 0x22262f, 0, (-0.20 + i * 0.16) * H, 0.36 * k.d, { sz: 0.5, seg: 10 });
    }
    /* scarf */
    k.torus(0.28 * W, 0.06 * W, 0xd93636, 0, 0.25 * H, 0, { rx: Math.PI / 2, seg: 20, sz: k.d / (k.w) });
    k.box(0.14 * W, 0.34 * H, 0.05, 0xd93636, 0.24 * W, 0.08 * H, 0.34 * k.d, { rz: 0.18 });
    /* carrot nose */
    k.cone(0.045 * W, 0.18 * W, 0xff8c1a, 0, 0.40 * H, 0.30 * k.d, { rx: Math.PI / 2 });
    /* hat */
    k.cyl(0.30 * W, 0.30 * W, 0.03, 0x22262f, 0, 0.56 * H, 0, { seg: 18 });
    k.cyl(0.18 * W, 0.20 * W, 0.22 * H, 0x2b3040, 0, 0.66 * H, 0, { seg: 16 });
    k.face(0.42 * H, 0.30 * k.d, 0.55 * W);
    k.shoulders(0.06 * H, 0.40 * W);
    k.hips(-0.55 * H, 0.26 * W, 0.18);
  };

  S.cactus = function (k) {
    var W = k.w / 0.65, H = k.h / 1.25;
    k.capsule(0.42, 1.10 * H, 0x3f8f56, 0, 0, 0, { seg: 18, sx: W, sz: k.d / 0.65 });
    /* ribs */
    for (var i = 0; i < 6; i++) {
      var a = i / 6 * Math.PI * 2;
      k.capsule(0.03, 1.05 * H, 0x357a49, Math.cos(a) * 0.40 * W, 0, Math.sin(a) * 0.40 * k.d, { seg: 8 });
    }
    /* arms */
    [-1, 1].forEach(function (sg) {
      var y0 = (sg < 0 ? 0.05 : -0.10) * H;
      k.tube([[sg * 0.30 * W, y0, 0], [sg * 0.62 * W, y0, 0], [sg * 0.70 * W, y0 + 0.26 * H, 0]],
        0.15, 0x3f8f56, 0, 0, 0, { tubular: 14 });
      k.sphere(0.15, 0x3f8f56, sg * 0.70 * W, y0 + 0.30 * H, 0, { seg: 12 });
    });
    /* spines */
    for (var j = 0; j < 14; j++) {
      var b = j * 1.3, yy = -0.5 + (j % 7) * 0.16;
      k.cone(0.014, 0.06, 0xfff3c4, Math.cos(b) * 0.44 * W, yy * H, Math.sin(b) * 0.44 * k.d,
        { rx: Math.PI / 2, ry: -b, seg: 6 });
    }
    /* flower on top */
    for (var p = 0; p < 6; p++) {
      var c = p / 6 * Math.PI * 2;
      k.sphere(0.08, 0xff7ba7, Math.cos(c) * 0.14 * W, 0.60 * H, Math.sin(c) * 0.14 * k.d, { sy: 0.7, seg: 10 });
    }
    k.sphere(0.06, 0xffe066, 0, 0.62 * H, 0, { seg: 10 });
    k.face(0.14 * H, 0.42 * k.d, 0.7 * W);
    k.shoulders(0.10 * H, 0.42 * W);
    k.hips(-0.52 * H, 0.2 * W, 0.18);
  };

  S.car = function (k) {
    var W = k.w / 1.9, H = k.h / 0.9, D = k.d / 1.0;
    k.box(1.86 * W, 0.44 * H, 0.94 * D, 0xd94f4f, 0, -0.10 * H, 0, { r: 0.12, metal: 0.5, rough: 0.28 });
    k.box(1.10 * W, 0.40 * H, 0.84 * D, 0xc94343, -0.06 * W, 0.24 * H, 0, { r: 0.14, metal: 0.4, rough: 0.3 });
    /* windows */
    k.box(1.00 * W, 0.30 * H, 0.02, 0x2b3a4a, -0.06 * W, 0.26 * H, 0.43 * D, { r: 0.05, metal: 0.3, rough: 0.1, emiss: 0.2, emissColor: 0x2b3a4a });
    k.box(1.00 * W, 0.30 * H, 0.02, 0x2b3a4a, -0.06 * W, 0.26 * H, -0.43 * D, { r: 0.05, metal: 0.3, rough: 0.1 });
    /* wheels */
    [[-0.62, 1], [-0.62, -1], [0.64, 1], [0.64, -1]].forEach(function (p) {
      k.cyl(0.24 * H, 0.24 * H, 0.16 * D, 0x1c1f26, p[0] * W, -0.32 * H, p[1] * 0.46 * D,
        { rz: Math.PI / 2, seg: 18, rough: 0.85 });
      k.cyl(0.11 * H, 0.11 * H, 0.18 * D, 0xb9c6d4, p[0] * W, -0.32 * H, p[1] * 0.46 * D,
        { rz: Math.PI / 2, seg: 12, metal: 0.85, rough: 0.25 });
    });
    /* lights + grille */
    [-1, 1].forEach(function (sg) {
      k.box(0.16 * W, 0.12 * H, 0.04, 0xfff3c4, 0.90 * W, -0.06 * H, sg * 0.30 * D,
        { r: 0.03, emiss: 0.9, emissColor: 0xfff3c4 });
      k.box(0.10 * W, 0.08 * H, 0.04, 0xd93636, -0.92 * W, -0.06 * H, sg * 0.30 * D,
        { r: 0.02, emiss: 0.7, emissColor: 0xd93636 });
    });
    k.box(0.06, 0.16 * H, 0.60 * D, 0x2b2f38, 0.94 * W, -0.14 * H, 0, { r: 0.02, metal: 0.6, rough: 0.4 });
    k.box(0.24 * W, 0.05 * H, 0.80 * D, 0xc94343, -0.90 * W, 0.16 * H, 0, { r: 0.02 });
    k.face(-0.08 * H, 0.48 * D, 0.9 * W);
    k.shoulders(-0.06 * H, 0.94 * W);
    k.hips(-0.30 * H, 0.5 * W, 0.14);
  };

  S.guitar = function (k) {
    var H = k.h / 1.5, W = k.w / 0.7;
    var body = [[-0.30 * W, -0.52 * H], [-0.36 * W, -0.34 * H], [-0.30 * W, -0.16 * H], [-0.36 * W, 0.0],
    [-0.30 * W, 0.14 * H], [-0.16 * W, 0.20 * H], [0.16 * W, 0.20 * H], [0.30 * W, 0.14 * H],
    [0.36 * W, 0.0], [0.30 * W, -0.16 * H], [0.36 * W, -0.34 * H], [0.30 * W, -0.52 * H],
    [0.12 * W, -0.56 * H], [-0.12 * W, -0.56 * H]];
    k.extrude(body, k.d * 0.85, 0xc0392b, 0, 0, 0, { bevel: 0.03, rough: 0.35, metal: 0.15 });
    k.disc(0.11 * W, 0x1a0f0c, 0, 0.02 * H, k.d * 0.45);
    k.torus(0.11 * W, 0.015, 0xe8dcc0, 0, 0.02 * H, k.d * 0.45, { seg: 20, seg2: 5 });
    /* neck + headstock */
    k.box(0.10 * W, 0.80 * H, 0.10, 0x5a2a20, 0, 0.58 * H, 0, { r: 0.02, rough: 0.45 });
    k.box(0.20 * W, 0.16 * H, 0.07, 0x3a1a14, 0, 0.98 * H, 0, { r: 0.03 });
    for (var i = 0; i < 3; i++) {
      k.cyl(0.015, 0.015, 0.12, 0xb9c6d4, (i - 1) * 0.07 * W, 0.98 * H, 0.02, { rz: Math.PI / 2, seg: 8, metal: 0.9, rough: 0.2 });
    }
    /* frets + strings */
    for (var f = 0; f < 6; f++) {
      k.box(0.10 * W, 0.012, 0.11, 0xd8cdb4, 0, 0.30 * H + f * 0.11 * H, 0);
    }
    for (var s2 = 0; s2 < 4; s2++) {
      k.box(0.006, 1.44 * H, 0.006, 0xe8e2d0, (-0.045 + s2 * 0.03) * W, 0.24 * H, 0.07 * k.d,
        { metal: 0.9, rough: 0.25 });
    }
    k.box(0.24 * W, 0.05, 0.03, 0x2a1a14, 0, -0.44 * H, k.d * 0.42);
    k.face(-0.10 * H, k.d * 0.48, 0.6 * W);
    k.shoulders(-0.22 * H, 0.34 * W);
    k.hips(-0.50 * H, 0.14 * W, 0.28);
  };

  S['washing powder'] = function (k) {
    var W = k.w / 0.8, H = k.h / 1.1, D = k.d / 0.5;
    k.box(0.98 * W, 0.98 * H, 0.96 * D, 0x4aa8ff, 0, 0, 0, { r: 0.05 });
    k.box(1.0 * W, 0.36 * H, 0.06, 0xf3f8ff, 0, -0.10 * H, 0.50 * D, { r: 0.02 });
    k.box(0.50 * W, 0.10 * H, 0.03, 0x1b2733, 0, -0.10 * H, 0.53 * D, { r: 0.01 });
    k.box(0.60 * W, 0.08 * H, 0.03, 0x2b6cb0, 0, -0.02 * H, 0.53 * D, { r: 0.01 });
    /* handle cut-out */
    k.torus(0.12 * W, 0.035, 0x1b2733, 0, 0.34 * H, 0.0, { sx: 1, sy: 0.8, rx: Math.PI / 2, seg: 16, seg2: 6 });
    k.cyl(0.14 * W, 0.14 * W, 0.02, 0x1b2733, 0, 0.42 * H, 0.0, { rx: Math.PI / 2, seg: 14 });
    /* scoop */
    k.sphere(0.11 * W, 0xfafdff, 0.60 * W, 0.34 * H, 0.10 * D, { sy: 0.7, sz: 1.2, seg: 12 });
    k.face(0.12 * H, 0.50 * D, 0.85 * W);
    k.shoulders(0.10 * H, 0.5 * W);
    k.hips(-0.46 * H, 0.26 * W, 0.2);
  };

  S.generic = function (k) {
    var W = k.w / 0.95, H = k.h / 0.95;
    k.sphere(0.5, 0x8e7db8, 0, 0, 0, { sx: W, sy: H * 0.92, sz: k.d, seg: 18, rough: 0.5, metal: 0.18 });
    /* studs */
    for (var i = 0; i < 8; i++) {
      var a = i / 8 * Math.PI * 2;
      k.sphere(0.06 * W, 0x6a5a92, Math.cos(a) * 0.44 * W, 0.10 * H, Math.sin(a) * 0.44 * k.d, { seg: 8 });
    }
    k.torus(0.30 * W, 0.03, 0xffd166, 0, -0.10 * H, 0.42 * k.d, { seg: 20, seg2: 6, metal: 0.85, rough: 0.25 });
    k.box(0.22 * W, 0.16 * H, 0.03, 0xf3e9d2, 0.20 * W, 0.26 * H, 0.40 * k.d, { rz: 0.2 });
    k.face(0.12 * H, k.d * 0.46, k.w * 0.82);
    k.shoulders(0.02 * H, k.w * 0.5);
    k.hips(-0.44 * H, 0.26 * W, 0.22);
  };
})();
