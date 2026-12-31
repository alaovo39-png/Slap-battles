/* OBJECT SLAP BATTLE — item shape library, part 2: home, tech & tools. */
(function () {
  var OB = window.OB, M = OB.Models, S = M.shapes;

  /* ================================================================ HOME */
  S.fridge = function (k) {
    var W = k.w / 0.95, D = k.d / 0.8, H = k.h / 1.65;
    k.box(0.96 * W, 1.62 * H, 0.92 * D, 0xeef4fa, 0, 0, 0, { r: 0.07 });
    k.box(0.90 * W, 0.62 * H, 0.06, 0xe2eaf3, 0, 0.30 * H, 0.48 * D, { r: 0.03 });
    k.box(0.90 * W, 0.94 * H, 0.06, 0xe8eef6, 0, -0.30 * H, 0.48 * D, { r: 0.03 });
    /* divider */
    k.box(0.94 * W, 0.035, 0.86 * D, 0xb8c4d2, 0, 0.0, 0, { r: 0.01 });
    /* handles */
    k.box(0.05, 0.34 * H, 0.07, 0xb9c6d4, 0.36 * W, 0.36 * H, 0.54 * D, { r: 0.02, metal: 0.8, rough: 0.3 });
    k.box(0.05, 0.34 * H, 0.07, 0xb9c6d4, 0.36 * W, -0.20 * H, 0.54 * D, { r: 0.02, metal: 0.8, rough: 0.3 });
    /* magnets, notes, sticker */
    k.box(0.10, 0.10, 0.02, 0xff4d6d, -0.22 * W, 0.52 * H, 0.50 * D, { r: 0.01 });
    k.box(0.13, 0.16, 0.012, 0xffe9a8, -0.20 * W, 0.30 * H, 0.50 * D, { rz: 0.12 });
    k.sphere(0.05, 0x39d3ff, 0.12 * W, 0.46 * H, 0.50 * D, { sz: 0.4 });
    k.box(0.03, 0.16, 0.03, 0x8fa3b8, -0.44 * W, -0.70 * H, 0.42 * D, { r: 0.01 });
    k.box(0.03, 0.16, 0.03, 0x8fa3b8, 0.42 * W, -0.70 * H, 0.42 * D, { r: 0.01 });
    k.face(0.30 * H, 0.55 * D, 0.9 * W);
    k.shoulders(0.10 * H, 0.5 * W);
    k.hips(-0.78 * H, 0.24 * W, 0.2);
  };

  S.microwave = function (k) {
    var W = k.w / 1.1, D = k.d / 0.75, H = k.h / 0.7;
    k.box(1.0 * W, 0.98 * H, 0.98 * D, 0xdfe6ee, 0, 0, 0, { r: 0.07 });
    k.box(0.62 * W, 0.70 * H, 0.05, 0x18242e, -0.16 * W, 0.02 * H, 0.50 * D, { r: 0.03 });
    k.box(0.56 * W, 0.62 * H, 0.03, 0x2f4a5e, -0.16 * W, 0.02 * H, 0.515 * D, { r: 0.02, emiss: 0.35, emissColor: 0x2f4a5e });
    /* door handle */
    k.box(0.045, 0.66 * H, 0.06, 0xb9c6d4, 0.16 * W, 0.02 * H, 0.55 * D, { r: 0.02, metal: 0.8, rough: 0.28 });
    /* control column */
    k.box(0.30 * W, 0.90 * H, 0.04, 0xcdd6e0, 0.34 * W, 0, 0.50 * D, { r: 0.03 });
    k.box(0.22 * W, 0.16 * H, 0.02, 0x1b2733, 0.34 * W, 0.30 * H, 0.525 * D, { r: 0.02, emiss: 0.8, emissColor: 0x39d3ff });
    for (var i = 0; i < 6; i++) {
      k.cyl(0.026, 0.026, 0.03, 0x8fa3b8, 0.26 * W + (i % 3) * 0.08 * W, 0.02 * H - Math.floor(i / 3) * 0.12 * H, 0.525 * D, { rx: Math.PI / 2, seg: 10 });
    }
    k.cyl(0.055, 0.055, 0.05, 0x3a4657, 0.34 * W, -0.34 * H, 0.53 * D, { rx: Math.PI / 2, seg: 14 });
    k.face(0.0, 0.53 * D, 0.72 * W);
    k.shoulders(-0.05 * H, 0.5 * W);
    k.hips(-0.46 * H, 0.26 * W, 0.18);
  };

  S.kettle = function (k) {
    var R = Math.min(k.w, k.d) * 0.46 * (k.w / 0.8);
    k.lathe([[0, 0.34], [R * 0.62, 0.32], [R * 0.98, 0.10], [R * 1.05, -0.12], [R * 0.92, -0.30], [R * 0.6, -0.34], [0, -0.34]],
      0xa8c0d0, 0, 0, 0, { seg: 24, metal: 0.55, rough: 0.28, sx: k.w / 0.8, sz: k.d / 0.8 });
    k.cyl(R * 0.62, R * 0.66, 0.04, 0x8ba6b8, 0, 0.35, 0, { seg: 20, metal: 0.7, rough: 0.25 });
    k.sphere(0.05, 0x33404d, 0, 0.39, 0, { sy: 0.8, seg: 12 });
    /* spout */
    k.tube([[R * 0.85, 0.12, 0], [R * 1.35, 0.26, 0], [R * 1.62, 0.40, 0]], 0.055, 0x9cb4c6, 0, 0, 0, { tubular: 14 });
    /* handle */
    k.torus(R * 0.78, 0.045, 0x2c3742, R * 1.15, 0.06, 0, { seg: 16, seg2: 7, arc: Math.PI * 1.15, rz: -1.4 });
    /* base */
    k.cyl(R * 0.8, R * 0.86, 0.05, 0x1f2933, 0, -0.37, 0, { seg: 22 });
    k.face(-0.02, R * 1.02, k.w * 0.86);
    k.shoulders(0.0, k.w * 0.5);
  };

  S.teapot = function (k) {
    var R = Math.min(k.w, k.d) * 0.5 * (k.w / 0.85);
    k.lathe([[0, 0.36], [R * 0.55, 0.34], [R * 0.9, 0.16], [R * 1.0, -0.06], [R * 0.82, -0.26], [R * 0.5, -0.32], [0, -0.32]],
      0xf6f1e6, 0, 0, 0, { seg: 24, sx: k.w / 0.85, sz: k.d / 0.85 });
    k.cyl(R * 0.52, R * 0.58, 0.05, 0xe8e1d3, 0, 0.37, 0, { seg: 20 });
    k.sphere(0.055, 0xbfae8f, 0, 0.42, 0, { sy: 0.8, seg: 12 });
    k.tube([[R * 0.8, 0.10, 0], [R * 1.35, 0.24, 0], [R * 1.55, 0.34, 0]], 0.06, 0xf6f1e6, 0, 0, 0, { tubular: 14 });
    k.torus(R * 0.7, 0.045, 0xe8e1d3, -R * 1.05, 0.08, 0, { seg: 16, seg2: 7, arc: Math.PI * 1.1, rz: 1.3 });
    for (var i = 0; i < 3; i++) {
      var a = i / 3 * Math.PI * 2;
      k.sphere(0.05, 0xc9bda6, Math.cos(a) * R * 0.5, -0.33, Math.sin(a) * R * 0.5, { sy: 0.6, seg: 8 });
    }
    k.face(-0.04, R * 1.0, k.w * 0.8);
    k.shoulders(-0.02, k.w * 0.48);
  };

  S.toilet = function (k) {
    var W = k.w / 0.9, D = k.d / 0.95;
    /* tank */
    k.box(0.86 * W, 0.52 * W, 0.30 * D, 0xf7fbff, 0, 0.46 * W, -0.28 * D, { r: 0.06 });
    k.box(0.90 * W, 0.06, 0.34 * D, 0xe8f0f6, 0, 0.73 * W, -0.28 * D, { r: 0.03 });
    k.cyl(0.055, 0.055, 0.04, 0xb9c6d4, 0.26 * W, 0.74 * W, -0.28 * D, { seg: 12, metal: 0.7, rough: 0.3 });
    /* bowl */
    k.lathe([[0, -0.30], [0.20 * W, -0.28], [0.34 * W, -0.10], [0.44 * W, 0.16], [0.46 * W, 0.30], [0.40 * W, 0.32], [0, 0.32]],
      0xf2f8fc, 0, 0, 0, { seg: 24, sz: D });
    k.torus(0.44 * W, 0.055 * W, 0xfafdff, 0, 0.33, 0, { rx: Math.PI / 2, seg: 24, sz: D });
    k.sphere(0.34 * W, 0xdbe7f0, 0, 0.26, 0, { sy: 0.25, sz: D, seg: 18 });
    /* base */
    k.cyl(0.20 * W, 0.26 * W, 0.10, 0xe8f0f6, 0, -0.38, 0, { seg: 18, sz: D });
    k.face(0.10, 0.42 * k.d, 0.8 * k.w);
    k.shoulders(0.02, 0.5 * k.w);
    k.hips(-0.42, 0.24 * k.w, 0.2);
  };

  S.sofa = function (k) {
    var W = k.w / 1.7, H = k.h / 0.95, D = k.d / 1.1;
    k.box(1.66 * W, 0.34 * H, 1.02 * D, 0x8b5cf6, 0, -0.12 * H, 0, { r: 0.10 });
    k.box(1.44 * W, 0.42 * H, 0.30 * D, 0x7c4de0, 0, 0.20 * H, -0.36 * D, { r: 0.10 });
    k.box(0.22 * W, 0.44 * H, 1.0 * D, 0x7c4de0, -0.72 * W, 0.06 * H, 0, { r: 0.09 });
    k.box(0.22 * W, 0.44 * H, 1.0 * D, 0x7c4de0, 0.72 * W, 0.06 * H, 0, { r: 0.09 });
    [-1, 1].forEach(function (sg) {
      k.box(0.62 * W, 0.16 * H, 0.72 * D, 0x9a6bf8, sg * 0.34 * W, 0.04 * H, 0.08 * D, { r: 0.08 });
      k.box(0.10 * W, 0.22 * H, 0.14 * D, 0x5c3ba8, sg * 0.62 * W, -0.30 * H, 0.34 * D, { r: 0.03 });
    });
    for (var i = 0; i < 4; i++) {
      k.cyl(0.05, 0.05, 0.18 * H, 0x5c3ba8, (i < 2 ? -1 : 1) * 0.66 * W, -0.38 * H, (i % 2 ? 0.34 : -0.34) * D, { seg: 10 });
    }
    k.face(0.06 * H, 0.53 * D, 1.2 * W);
    k.shoulders(-0.06 * H, 0.86 * W);
    k.hips(-0.36 * H, 0.4 * W, 0.2);
  };

  S.chair = function (k) {
    var W = k.w / 0.85, H = k.h / 1.2, D = k.d / 0.85;
    k.box(0.84 * W, 0.10, 0.80 * D, 0xa2591a, 0, -0.14 * H, 0.02 * D, { r: 0.03 });
    k.box(0.80 * W, 0.52 * H, 0.09, 0xa85c1c, 0, 0.26 * H, -0.36 * D, { r: 0.03 });
    for (var i = 0; i < 3; i++) {
      k.box(0.62 * W, 0.05, 0.03, 0xa2591a, 0, (0.08 + i * 0.16) * H, -0.32 * D, { r: 0.01 });
    }
    k.box(0.08, 0.10, 0.10, 0x6e3a10, -0.34 * W, 0.5 * H, -0.36 * D, { r: 0.02 });
    k.box(0.08, 0.10, 0.10, 0x6e3a10, 0.34 * W, 0.5 * H, -0.36 * D, { r: 0.02 });
    [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(function (c) {
      k.cyl(0.035, 0.045, 0.44 * H, 0x8f4a16, c[0] * 0.34 * W, -0.36 * H, c[1] * 0.30 * D, { seg: 10 });
    });
    k.box(0.66 * W, 0.04, 0.04, 0x8f4a16, 0, -0.44 * H, 0.30 * D, { r: 0.01 });
    k.face(-0.10 * H, 0.42 * D, 0.8 * W);
    k.shoulders(-0.10 * H, 0.46 * W);
    k.hips(-0.20 * H, 0.3 * W, 0.24);
  };

  S.table = function (k) {
    var W = k.w / 1.5, H = k.h / 0.95, D = k.d / 0.9;
    k.box(1.5 * W, 0.10, 0.9 * D, 0xa4703c, 0, 0.30 * H, 0, { r: 0.03 });
    k.box(1.44 * W, 0.05, 0.84 * D, 0x8c5d31, 0, 0.24 * H, 0, { r: 0.02 });
    k.box(1.36 * W, 0.10, 0.06, 0x8c5d31, 0, 0.18 * H, 0.40 * D, { r: 0.01 });
    [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(function (c) {
      k.cyl(0.045, 0.06, 0.62 * H, 0x7a4f28, c[0] * 0.66 * W, -0.14 * H, c[1] * 0.36 * D, { seg: 10 });
    });
    k.box(0.9 * W, 0.05, 0.06, 0x7a4f28, 0, -0.30 * H, 0.36 * D, { r: 0.01 });
    k.face(0.18 * H, 0.42 * D, 0.7 * W);
    k.shoulders(0.14 * H, 0.78 * W);
    k.hips(-0.36 * H, 0.4 * W, 0.2);
  };

  S.book = function (k) {
    var W = k.w / 0.9, H = k.h / 1.25, D = k.d / 0.28;
    k.box(0.92 * W, 1.0 * H, 0.94 * D, 0x9b2c2c, 0, 0, 0, { r: 0.02 });
    k.box(0.80 * W, 0.94 * H, 0.80 * D, 0xf1e7cd, 0.05 * W, 0, 0.06, { r: 0.01 });
    for (var i = 0; i < 9; i++) {
      k.box(0.78 * W, 0.012, 0.03, 0xd8c9a8, 0.06 * W, -0.42 * H + i * 0.10 * H, 0.51 * D);
    }
    k.box(0.10 * W, 1.0 * H, 0.94 * D, 0x8a2020, 0.44 * W, 0, 0, { r: 0.02 });
    k.box(0.30 * W, 0.14 * H, 0.03, 0xffd166, 0, 0.26 * H, 0.49 * D, { r: 0.01 });
    k.box(0.22 * W, 0.05 * H, 0.02, 0xffe7a3, 0, 0.10 * H, 0.49 * D, { r: 0.01 });
    k.box(0.05 * W, 0.30 * H, 0.01, 0xd93636, -0.10 * W, -0.55 * H, 0.50 * D);
    k.face(0.0, 0.50 * D, 0.8 * W);
    k.shoulders(0.0, 0.48 * W);
    k.hips(-0.5 * H, 0.22 * W, 0.3);
  };

  /* ================================================================ TECH */
  S.phone = function (k) {
    var W = k.w / 0.62, H = k.h / 1.15, D = k.d / 0.16;
    k.box(0.98 * W, 0.99 * H, 0.94 * D, 0x28303f, 0, 0, 0, { r: 0.10 });
    k.box(0.90 * W, 0.94 * H, 0.06, 0x0b1622, 0, 0, 0.50 * D, { r: 0.06 });
    k.box(0.84 * W, 0.86 * H, 0.03, 0x1d4f7a, 0, 0.0, 0.53 * D, { r: 0.05, emiss: 0.5, emissColor: 0x2a7fbf });
    k.box(0.80 * W, 0.20 * H, 0.02, 0x39d3ff, 0, 0.32 * H, 0.545 * D, { r: 0.04, emiss: 0.7, emissColor: 0x39d3ff, op: 0.55 });
    k.box(0.30 * W, 0.02, 0.02, 0xc9d6e2, 0, 0.44 * H, 0.52 * D);
    k.cyl(0.035, 0.035, 0.02, 0x0b1622, 0.22 * W, 0.44 * H, 0.52 * D, { rx: Math.PI / 2, seg: 10 });
    k.box(0.10 * W, 0.02, 0.02, 0xc9d6e2, 0, -0.46 * H, 0.52 * D);
    /* side buttons */
    k.box(0.02, 0.10 * H, 0.05, 0x8fa3b8, 0.50 * W, 0.30 * H, 0, { r: 0.01 });
    k.box(0.02, 0.16 * H, 0.05, 0x8fa3b8, -0.50 * W, 0.30 * H, 0, { r: 0.01 });
    /* back camera */
    k.box(0.34 * W, 0.20 * H, 0.04, 0x1d2530, -0.20 * W, 0.36 * H, -0.52 * D, { r: 0.04 });
    k.cyl(0.07 * W, 0.07 * W, 0.03, 0x0b1622, -0.26 * W, 0.40 * H, -0.55 * D, { rx: Math.PI / 2, seg: 12 });
    k.cyl(0.07 * W, 0.07 * W, 0.03, 0x0b1622, -0.10 * W, 0.32 * H, -0.55 * D, { rx: Math.PI / 2, seg: 12 });
    k.face(0.04, 0.55 * D, 0.84 * W);
    k.shoulders(-0.16 * H, 0.5 * W);
    k.hips(-0.48 * H, 0.2 * W, 0.26);
  };

  S.computer = function (k) {
    var W = k.w / 0.75, H = k.h / 1.5, D = k.d / 0.85;
    k.box(0.98 * W, 0.99 * H, 0.96 * D, 0x6a7a9c, 0, 0, 0, { r: 0.05 });
    k.box(0.82 * W, 0.92 * H, 0.04, 0x2b3648, 0.03 * W, 0, -0.49 * D, { r: 0.02 });
    /* front panel */
    k.box(0.92 * W, 0.94 * H, 0.05, 0x54628a, 0, 0, 0.49 * D, { r: 0.03 });
    k.box(0.70 * W, 0.06, 0.06, 0x232b3a, 0, 0.10 * H, 0.52 * D);
    k.box(0.70 * W, 0.06, 0.06, 0x232b3a, 0, 0.02 * H, 0.52 * D);
    k.cyl(0.10 * W, 0.10 * W, 0.03, 0x18202c, -0.16 * W, 0.30 * H, 0.52 * D, { rx: Math.PI / 2, seg: 16 });
    k.cyl(0.09 * W, 0.09 * W, 0.03, 0x0f1620, -0.16 * W, -0.26 * H, 0.52 * D, { rx: Math.PI / 2, seg: 16 });
    k.torus(0.10 * W, 0.012, 0x39d3ff, -0.16 * W, -0.26 * H, 0.52 * D, { seg: 16, seg2: 5, emiss: 1.1, emissColor: 0x39d3ff });
    /* rgb strip */
    k.box(0.05, 0.80 * H, 0.03, 0xff2d6b, 0.40 * W, 0, 0.52 * D, { emiss: 1.2, emissColor: 0xff2d6b });
    k.cyl(0.035, 0.035, 0.02, 0x39d3ff, 0.40 * W, 0.42 * H, 0.53 * D, { rx: Math.PI / 2, seg: 10, emiss: 1, emissColor: 0x39d3ff });
    /* side glass */
    k.box(0.02, 0.78 * H, 0.80 * D, 0x6fa8c8, 0.50 * W, 0, 0, { r: 0.02, op: 0.35, metal: 0.4, rough: 0.15 });
    k.sphere(0.06, 0x39d3ff, 0.46 * W, 0.0, 0.1 * D, { emiss: 1, emissColor: 0x39d3ff });
    /* feet */
    k.box(0.06, 0.04, 0.06, 0x151a24, -0.38 * W, -0.50 * H, 0.40 * D);
    k.box(0.06, 0.04, 0.06, 0x151a24, 0.38 * W, -0.50 * H, 0.40 * D);
    k.face(0.10 * H, 0.53 * D, 0.8 * W);
    k.shoulders(0.05 * H, 0.5 * W);
    k.hips(-0.50 * H, 0.24 * W, 0.16);
  };

  S.laptop = function (k) {
    var W = k.w / 1.2, H = k.h / 0.85, D = k.d / 0.8;
    k.box(1.0 * W, 0.07, 0.98 * D, 0xb9c3cf, 0, -0.40 * H, 0.05 * D, { r: 0.02, metal: 0.55, rough: 0.3 });
    k.box(0.92 * W, 0.02, 0.60 * D, 0x2b3040, 0, -0.355 * H, 0.10 * D, { r: 0.01 });
    for (var r = 0; r < 4; r++) {
      for (var c = 0; c < 8; c++) {
        k.box(0.080 * W, 0.012, 0.066 * D, 0x8890ad, -0.35 * W + c * 0.10 * W, -0.352 * H, -0.16 * D + r * 0.088 * D);
      }
    }
    k.box(0.30 * W, 0.012, 0.16 * D, 0x3a4155, 0, -0.352 * H, 0.26 * D, { r: 0.01 });
    /* screen */
    k.box(0.98 * W, 0.62 * H, 0.05, 0xb9c3cf, 0, 0.06 * H, -0.42 * D, { r: 0.02, metal: 0.5, rough: 0.3, rx: -0.22 });
    k.box(0.92 * W, 0.56 * H, 0.03, 0x1b3a5e, 0, 0.06 * H, -0.385 * D, { r: 0.02, rx: -0.22, emiss: 0.55, emissColor: 0x2a6fb0 });
    k.box(0.30 * W, 0.16 * H, 0.01, 0x39d3ff, -0.18 * W, 0.10 * H, -0.368 * D, { r: 0.02, rx: -0.22, emiss: 0.9, emissColor: 0x39d3ff, op: 0.6 });
    k.face(0.05 * H, 0.42 * D, 0.85 * W);
    k.shoulders(-0.10 * H, 0.5 * W);
    k.hips(-0.40 * H, 0.3 * W, 0.22);
  };

  S.keyboard = function (k) {
    var W = k.w / 1.3, H = k.h / 0.35, D = k.d / 0.7;
    k.box(1.0 * W, 0.80 * H, 1.0 * D, 0x737e9e, 0, 0, 0, { r: 0.05 });
    k.box(0.96 * W, 0.06, 0.94 * D, 0x5b6585, 0, 0.40 * H, 0, { r: 0.02 });
    for (var r = 0; r < 4; r++) {
      for (var c = 0; c < 9; c++) {
        k.box(0.075 * W, 0.16 * H, 0.10 * D, 0x9aa3bd, -0.42 * W + c * 0.105 * W, 0.42 * H, -0.34 * D + r * 0.22 * D);
      }
    }
    k.box(0.40 * W, 0.16 * H, 0.10 * D, 0x9aa3bd, 0, 0.42 * H, 0.50 * D);
    k.box(0.07 * W, 0.05, 0.07 * D, 0x39d3ff, -0.44 * W, 0.42 * H, -0.46 * D, { emiss: 1.1, emissColor: 0x39d3ff });
    k.box(0.07 * W, 0.05, 0.07 * D, 0xff3d81, 0.44 * W, 0.42 * H, -0.46 * D, { emiss: 1.1, emissColor: 0xff3d81 });
    k.tube([[0.48 * W, 0, -0.2 * D], [0.60 * W, -0.1, -0.3 * D], [0.62 * W, -0.4 * H, -0.4 * D]], 0.02, 0x1f2430, 0, 0, 0, { tubular: 12 });
    k.face(0.45 * H, 0.10 * D, 0.9 * W);
    k.shoulders(0.10 * H, 0.52 * W);
    k.hips(-0.35 * H, 0.4 * W, 0.14);
  };

  S.tv = function (k) {
    var W = k.w / 1.35, H = k.h / 0.95, D = k.d / 0.3;
    k.box(1.0 * W, 0.98 * H, 0.94 * D, 0x1b2430, 0, 0.06 * H, 0, { r: 0.05 });
    k.box(0.94 * W, 0.86 * H, 0.05, 0x0c1219, 0, 0.08 * H, 0.48 * D, { r: 0.03 });
    k.box(0.88 * W, 0.80 * H, 0.03, 0x2b6cb0, 0, 0.08 * H, 0.50 * D, { r: 0.02, emiss: 0.45, emissColor: 0x3f8fd6 });
    k.box(0.55 * W, 0.24 * H, 0.01, 0x7fd8ff, -0.15 * W, 0.20 * H, 0.515 * D, { r: 0.02, emiss: 0.8, emissColor: 0x7fd8ff, op: 0.5 });
    k.box(0.60 * W, 0.10 * H, 0.02, 0x0c1219, 0, -0.34 * H, 0.50 * D, { r: 0.02 });
    k.cyl(0.03, 0.03, 0.02, 0x8fa3b8, 0.34 * W, -0.34 * H, 0.51 * D, { rx: Math.PI / 2, seg: 8 });
    /* stand */
    k.box(0.16 * W, 0.10 * H, 0.10 * D, 0x121820, 0, -0.52 * H, -0.05 * D, { r: 0.02 });
    k.box(0.50 * W, 0.05 * H, 0.50 * D, 0x1b2430, 0, -0.57 * H, -0.05 * D, { r: 0.02 });
    k.face(0.06, 0.52 * D, 0.9 * W);
    k.shoulders(-0.10 * H, 0.52 * W);
    k.hips(-0.52 * H, 0.3 * W, 0.2);
  };

  S.washer = function (k) {
    var W = k.w / 0.95, H = k.h / 1.05, D = k.d / 0.9;
    k.box(0.98 * W, 0.98 * H, 0.96 * D, 0xf1f6fb, 0, 0, 0, { r: 0.06 });
    k.box(0.96 * W, 0.22 * H, 0.06, 0xdfe8f1, 0, 0.38 * H, 0.48 * D, { r: 0.03 });
    k.torus(0.30 * W, 0.05 * W, 0xd2dde8, 0, -0.06 * H, 0.49 * D, { seg: 24, seg2: 8 });
    k.sphere(0.28 * W, 0x22384a, 0, -0.06 * H, 0.47 * D, { sz: 0.35, seg: 20 });
    k.sphere(0.22 * W, 0x2f6f8f, 0, -0.06 * H, 0.44 * D, { sz: 0.5, seg: 18, op: 0.8, emiss: 0.2, emissColor: 0x2f6f8f });
    k.cyl(0.06 * W, 0.06 * W, 0.04, 0xb9c6d4, 0.30 * W, -0.06 * H, 0.52 * D, { rx: Math.PI / 2, seg: 12, metal: 0.8, rough: 0.3 });
    k.box(0.28 * W, 0.10 * H, 0.02, 0x1b2733, 0.28 * W, 0.40 * H, 0.51 * D, { r: 0.02, emiss: 0.7, emissColor: 0x39d3ff });
    k.cyl(0.055 * W, 0.055 * W, 0.05, 0x3a4657, -0.24 * W, 0.40 * H, 0.51 * D, { rx: Math.PI / 2, seg: 14 });
    for (var i = 0; i < 4; i++) {
      k.box(0.05, 0.05, 0.05, 0x8fa3b8, (i < 2 ? -1 : 1) * 0.40 * W, -0.50 * H, (i % 2 ? 0.35 : -0.35) * D);
    }
    k.face(-0.06 * H, 0.52 * D, 0.75 * W);
    k.shoulders(0.1 * H, 0.52 * W);
    k.hips(-0.50 * H, 0.26 * W, 0.16);
  };

  S.printer = function (k) {
    var W = k.w / 1.05, H = k.h / 0.8, D = k.d / 0.9;
    k.box(1.0 * W, 0.92 * H, 0.98 * D, 0xd6dde5, 0, 0, 0, { r: 0.06 });
    k.box(0.92 * W, 0.10 * H, 0.86 * D, 0xc2cbd6, 0, 0.46 * H, 0, { r: 0.03 });
    k.box(0.70 * W, 0.02, 0.60 * D, 0xfdfefe, 0, 0.52 * H, 0.10 * D);
    k.box(0.84 * W, 0.05, 0.20 * D, 0x2f3b4a, 0, -0.10 * H, 0.42 * D, { r: 0.02 });
    k.box(0.62 * W, 0.02, 0.34 * D, 0xfdfefe, 0.02 * W, -0.02 * H, 0.34 * D, { rz: 0.03 });
    k.box(0.26 * W, 0.18 * H, 0.03, 0x1b2733, -0.30 * W, 0.28 * H, 0.50 * D, { r: 0.02, emiss: 0.6, emissColor: 0x39d3ff });
    k.cyl(0.04 * W, 0.04 * W, 0.02, 0x67ff8a, -0.02 * W, 0.28 * H, 0.51 * D, { rx: Math.PI / 2, seg: 10, emiss: 1, emissColor: 0x67ff8a });
    k.box(0.20 * W, 0.10 * H, 0.02, 0x9aa8b8, 0.28 * W, 0.28 * H, 0.50 * D, { r: 0.01 });
    k.face(0.10 * H, 0.50 * D, 0.85 * W);
    k.shoulders(0.0, 0.5 * W);
    k.hips(-0.46 * H, 0.3 * W, 0.2);
  };

  /* ================================================================= STUFF */
  S.balloon = function (k) {
    var H = k.h / 1.15, R = Math.min(k.w, k.d) * 0.5;
    k.lathe([[0, -0.44 * H], [R * 0.45, -0.36 * H], [R * 0.85, -0.12 * H], [R, 0.10 * H], [R * 0.86, 0.32 * H], [R * 0.45, 0.42 * H], [0, 0.44 * H]],
      0xff4d6d, 0, 0, 0, { seg: 24, sz: k.d / k.w, rough: 0.35 });
    k.cone(0.05, 0.07, 0xc9304f, 0, -0.47 * H, 0, { rx: Math.PI });
    k.tube([[0, -0.50 * H, 0], [0.02, -0.70 * H, 0.03], [0.05, -0.95 * H, 0.0]], 0.01, 0xfafafa, 0, 0, 0, { tubular: 14 });
    k.sphere(R * 0.24, 0xffd0da, -R * 0.32, 0.18 * H, R * 0.72, { sz: 0.35, seg: 10, noTint: true });
    k.face(0.06 * H, R * 0.94, k.w * 0.8);
    k.shoulders(0.0, k.w * 0.46);
  };

  S.dice = function (k) {
    var W = k.w / 1.0;
    k.box(0.96 * W, 0.96 * W, 0.96 * W, 0xfbfbf7, 0, 0, 0, { r: 0.12 });
    function pip(x, y, z, face) {
      var o = { seg: 10 };
      if (face === 'z') k.sphere(0.075 * W, 0x22262f, x, y, z, { sz: 0.45, seg: 10 });
      else if (face === 'x') k.sphere(0.075 * W, 0x22262f, z, y, x, { sx: 0.45, seg: 10 });
      else k.sphere(0.075 * W, 0x22262f, x, z, y, { sy: 0.45, seg: 10 });
    }
    [[-0.24, 0.24], [0, 0], [0.24, -0.24]].forEach(function (p) { pip(p[0] * W, p[1] * W, 0.485 * W, 'z'); });
    [[-0.24, 0.24], [0.24, -0.24]].forEach(function (p) { pip(p[0] * W, p[1] * W, -0.485 * W, 'z'); });
    pip(-0.24 * W, 0, 0.485 * W, 'x');
    pip(0.24 * W, 0.24 * W, 0.485 * W, 'x');
    pip(0.24 * W, -0.24 * W, 0.485 * W, 'x');
    pip(0.24 * W, 0.0, 0.485 * W, 'y');
    k.face(0.0, 0.49 * W, 0.8 * W);
    k.shoulders(-0.05 * W, 0.5 * W);
  };

  S.sock = function (k) {
    var W = k.w / 0.6, H = k.h / 1.1;
    k.cyl(0.30 * W, 0.26 * W, 0.96 * H, 0xf2f2f2, 0, 0.02 * H, 0, { seg: 18 });
    k.box(0.56 * W, 0.30 * H, 0.90 * W, 0xf7f7f7, 0.10 * W, -0.46 * H, 0, { r: 0.14 });
    k.cyl(0.32 * W, 0.32 * W, 0.10 * H, 0xe2e2e2, 0, 0.50 * H, 0, { seg: 18 });
    k.cyl(0.315 * W, 0.315 * W, 0.06 * H, 0xd94f4f, 0, 0.40 * H, 0, { seg: 18 });
    k.cyl(0.31 * W, 0.31 * W, 0.05 * H, 0xd94f4f, 0, 0.30 * H, 0, { seg: 18 });
    k.sphere(0.24 * W, 0xe6e6e6, 0.06 * W, -0.50 * H, 0, { sx: 1.2, sy: 0.6, sz: 1.1, seg: 14 });
    k.face(0.0, 0.30 * W, 0.32 * W);
    k.shoulders(0.10 * H, 0.32 * W);
    k.hips(-0.44 * H, 0.16 * W, 0.22);
  };

  S.boot = function (k) {
    var W = k.w / 0.7, H = k.h / 0.95;
    k.cyl(0.34 * W, 0.32 * W, 0.80 * H, 0x6b5540, 0, 0.10 * H, 0, { seg: 18, rough: 0.6 });
    k.box(0.62 * W, 0.26 * H, 1.10 * W, 0x5c4a37, 0, -0.36 * H, 0.16 * W, { r: 0.10 });
    k.box(0.66 * W, 0.12 * H, 1.14 * W, 0x35302a, 0, -0.48 * H, 0.16 * W, { r: 0.05 });
    k.cyl(0.35 * W, 0.35 * W, 0.10 * H, 0x584633, 0, 0.50 * H, 0, { seg: 18 });
    for (var i = 0; i < 4; i++) {
      k.box(0.10 * W, 0.02, 0.24 * W, 0xd4af37, 0.0, -0.02 * H + i * 0.12 * H, 0.30 * W, { r: 0.01 });
      k.sphere(0.02 * W, 0xb9a37a, 0.08 * W, -0.02 * H + i * 0.12 * H, 0.30 * W, { seg: 8 });
    }
    k.box(0.12 * W, 0.05 * H, 0.05, 0xd4af37, 0.0, 0.34 * H, 0.31 * W, { r: 0.01 });
    k.face(0.12 * H, 0.30 * W, 0.55 * W);
    k.shoulders(0.10 * H, 0.36 * W);
    k.hips(-0.30 * H, 0.2 * W, 0.2);
  };

  S.shoe = function (k) {
    var W = k.w / 0.8, H = k.h / 0.9;
    k.box(0.94 * W, 0.16 * H, 0.96 * W, 0xf7f7f7, 0, -0.42 * H, 0.10 * W, { r: 0.07 });
    k.box(0.90 * W, 0.10 * H, 0.98 * W, 0xd94f4f, 0, -0.50 * H, 0.10 * W, { r: 0.04 });
    k.box(0.80 * W, 0.34 * H, 0.80 * W, 0xfbfbfb, 0, -0.20 * H, 0.10 * W, { r: 0.14 });
    k.box(0.60 * W, 0.36 * H, 0.42 * W, 0xf0f0f0, -0.05 * W, 0.02 * H, -0.22 * W, { r: 0.10 });
    k.box(0.84 * W, 0.10 * H, 0.16 * W, 0x4aa8ff, 0, -0.06 * H, 0.34 * W, { r: 0.03, rz: 0.2 });
    for (var i = 0; i < 4; i++) {
      k.box(0.36 * W, 0.02, 0.05 * W, 0xdedede, -0.02 * W, 0.10 * H - i * 0.07 * H, 0.02 * W, { rz: 0.1 });
    }
    k.face(-0.10 * H, 0.44 * W, 0.62 * W);
    k.shoulders(-0.10 * H, 0.44 * W);
    k.hips(-0.40 * H, 0.22 * W, 0.18);
  };

  S.hat = function (k) {
    var W = k.w / 1.1, H = k.h / 0.85, R = 0.5 * W;
    k.lathe([[0, -0.06 * H], [R * 1.05, -0.05 * H], [R * 1.10, 0.0], [R * 1.05, 0.04 * H], [0, 0.04 * H]], 0x5c5c80, 0, 0, 0, { seg: 26 });
    k.lathe([[0, 0.04 * H], [R * 0.72, 0.04 * H], [R * 0.68, 0.42 * H], [R * 0.60, 0.52 * H], [0, 0.53 * H]], 0x6a6a93, 0, 0, 0, { seg: 24 });
    k.cyl(R * 0.73, R * 0.73, 0.10 * H, 0xd4af37, 0, 0.10 * H, 0, { seg: 24, metal: 0.7, rough: 0.3 });
    k.box(0.10 * W, 0.03, 0.30 * W, 0xc0392b, R * 0.55, 0.16 * H, -0.10 * W, { rz: -0.3, ry: 0.4 });
    k.face(0.0, R * 0.62, 0.9 * W);
    k.shoulders(-0.04 * H, 0.55 * W);
    k.hips(-0.10 * H, 0.3 * W, 0.3);
  };

  S.hammer = function (k) {
    var H = k.h / 1.4, W = k.w / 0.75;
    k.cyl(0.075 * W, 0.09 * W, 1.05 * H, 0x8a6034, 0, -0.10 * H, 0, { seg: 14 });
    k.cyl(0.105 * W, 0.105 * W, 0.10 * H, 0x5a3d1f, 0, -0.58 * H, 0, { seg: 14 });
    k.box(0.30 * W, 0.34 * H, 0.24 * W, 0x9aa8b8, -0.04 * W, 0.46 * H, 0, { r: 0.03, metal: 0.85, rough: 0.28 });
    k.cyl(0.13 * W, 0.13 * W, 0.32 * W, 0x8b98a8, 0.16 * W, 0.46 * H, 0, { rz: Math.PI / 2, seg: 14, metal: 0.85, rough: 0.28 });
    k.extrude([[-0.30 * W, 0.36 * H], [0.02 * W, 0.36 * H], [-0.10 * W, 0.10 * H], [-0.30 * W, 0.18 * H]], 0.20 * W, 0x8492a2, -0.16 * W, 0, 0, { metal: 0.85, rough: 0.3 });
    k.box(0.32 * W, 0.05 * H, 0.26 * W, 0x6f7d8c, -0.04 * W, 0.28 * H, 0, { r: 0.01, metal: 0.8, rough: 0.35 });
    k.face(0.02 * H, 0.16 * W, 0.55 * W);
    k.shoulders(0.05 * H, 0.24 * W);
    k.hips(-0.52 * H, 0.14 * W, 0.24);
  };

  S.screwdriver = function (k) {
    var H = k.h / 1.35, W = k.w / 0.5;
    k.lathe([[0, -0.52 * H], [0.22 * W, -0.50 * H], [0.26 * W, -0.30 * H], [0.24 * W, 0.0], [0.20 * W, 0.10 * H], [0, 0.10 * H]],
      0xd94f4f, 0, 0, 0, { seg: 18 });
    for (var i = 0; i < 6; i++) {
      k.torus(0.25 * W, 0.018 * W, 0xb93a3a, 0, -0.44 * H + i * 0.09 * H, 0, { rx: Math.PI / 2, seg: 14, seg2: 4 });
    }
    k.cyl(0.045 * W, 0.045 * W, 0.55 * H, 0x9aa8b8, 0, 0.38 * H, 0, { seg: 14, metal: 0.9, rough: 0.2 });
    k.box(0.09 * W, 0.10 * H, 0.03 * W, 0xb9c6d4, 0, 0.66 * H, 0, { metal: 0.9, rough: 0.15 });
    k.cyl(0.06 * W, 0.06 * W, 0.04, 0x333333, 0, 0.09 * H, 0, { seg: 12 });
    k.face(-0.18 * H, 0.26 * W, 0.5 * W);
    k.shoulders(-0.10 * H, 0.28 * W);
    k.hips(-0.50 * H, 0.14 * W, 0.3);
  };

  S.pencil = function (k) {
    var H = k.h / 1.4, W = k.w / 0.4;
    k.cyl(0.20 * W, 0.20 * W, 0.86 * H, 0xffd166, 0, -0.04 * H, 0, { seg: 6 });
    k.cone(0.20 * W, 0.24 * H, 0xf3e9d2, 0, 0.50 * H, 0, { seg: 6 });
    k.cone(0.10 * W, 0.10 * H, 0x2a2a33, 0, 0.63 * H, 0, { seg: 10 });
    k.cyl(0.205 * W, 0.205 * W, 0.06 * H, 0xc0c8d0, 0, -0.48 * H, 0, { seg: 12, metal: 0.85, rough: 0.25 });
    k.cyl(0.19 * W, 0.19 * W, 0.08 * H, 0xff9ec4, 0, -0.55 * H, 0, { seg: 12 });
    k.face(0.06 * H, 0.20 * W, 0.4 * W);
    k.shoulders(0.02 * H, 0.22 * W);
    k.hips(-0.50 * H, 0.12 * W, 0.3);
  };

  S.clock = function (k) {
    var W = k.w / 0.95, H = k.h / 0.95, R = 0.5 * W;
    k.cyl(R, R, 0.30 * W, 0xdfe7ef, 0, 0, 0, { rx: Math.PI / 2, seg: 24, metal: 0.3, rough: 0.4 });
    k.cyl(R * 0.94, R * 0.94, 0.06, 0xfafdff, 0, 0, 0.16 * W, { rx: Math.PI / 2, seg: 24 });
    k.torus(R * 0.94, 0.05 * W, 0xb9c6d4, 0, 0, 0.19 * W, { seg: 24, seg2: 7, metal: 0.7, rough: 0.3 });
    for (var i = 0; i < 12; i++) {
      var a = i / 12 * Math.PI * 2;
      k.box(0.03 * W, (i % 3 === 0 ? 0.10 : 0.06) * W, 0.02, 0x2a2f3a, Math.sin(a) * R * 0.78, Math.cos(a) * R * 0.78, 0.205 * W, { rz: -a });
    }
    k.box(0.035 * W, R * 0.52, 0.02, 0x1f2430, 0, R * 0.22, 0.215 * W, { rz: 0.3 });
    k.box(0.03 * W, R * 0.66, 0.02, 0x1f2430, 0.06 * W, R * 0.26, 0.22 * W, { rz: -1.9 });
    k.sphere(0.04 * W, 0xd93636, 0, 0, 0.225 * W, { sz: 0.4 });
    /* bells + legs */
    [-1, 1].forEach(function (sg) {
      k.sphere(0.14 * W, 0xb9c6d4, sg * R * 0.62, R * 0.86, 0, { sy: 0.85, metal: 0.75, rough: 0.25 });
      k.box(0.05 * W, 0.20 * W, 0.05, 0x8fa3b8, sg * R * 0.68, -R * 0.86, 0.02 * W, { rz: sg * 0.25 });
    });
    k.face(0.0, 0.22 * W, 0.85 * W);
    k.shoulders(-0.20 * W, 0.52 * W);
    k.hips(-0.55 * W, 0.26 * W, 0.2);
  };

  S.cone = function (k) {
    var W = k.w / 0.75, H = k.h / 1.2;
    k.box(1.02 * W, 0.12 * H, 1.02 * W, 0xe8730f, 0, -0.50 * H, 0, { r: 0.04 });
    k.cone(0.42 * W, 1.05 * H, 0xff6a00, 0, 0.02 * H, 0, { seg: 22 });
    /* reflective bands */
    k.lathe([[0.30 * W, 0.10 * H], [0.34 * W, 0.16 * H], [0.34 * W, 0.24 * H], [0.30 * W, 0.30 * H]], 0xfafafa, 0, 0, 0, { seg: 22 });
    k.lathe([[0.20 * W, 0.34 * H], [0.24 * W, 0.40 * H], [0.24 * W, 0.46 * H], [0.20 * W, 0.51 * H]], 0xfafafa, 0, 0, 0, { seg: 20 });
    k.face(-0.04 * H, 0.38 * W, 0.7 * W);
    k.shoulders(-0.12 * H, 0.36 * W);
    k.hips(-0.44 * H, 0.18 * W, 0.2);
  };

  S.coin = function (k) {
    var R = Math.min(k.w, k.h) * 0.5;
    k.cyl(R, R, k.d * 1.6, 0xffd166, 0, 0, 0, { rx: Math.PI / 2, seg: 28, metal: 0.95, rough: 0.2 });
    k.torus(R * 0.99, R * 0.06, 0xe8b53c, 0, 0, k.d * 0.8, { seg: 28, seg2: 6, metal: 0.9, rough: 0.25 });
    k.torus(R * 0.99, R * 0.06, 0xe8b53c, 0, 0, -k.d * 0.8, { seg: 28, seg2: 6, metal: 0.9, rough: 0.25 });
    /* knurled edge */
    for (var i = 0; i < 24; i++) {
      var a = i / 24 * Math.PI * 2;
      k.box(0.02, R * 0.10, k.d * 1.5, 0xe8b53c, Math.sin(a) * R * 0.99, Math.cos(a) * R * 0.99, 0, { rz: -a, r: 0 });
    }
    /* relief star */
    var star = [];
    for (var s2 = 0; s2 < 10; s2++) {
      var ang = s2 / 10 * Math.PI * 2 + Math.PI / 2, rr = s2 % 2 ? R * 0.32 : R * 0.62;
      star.push([Math.cos(ang) * rr, Math.sin(ang) * rr]);
    }
    k.extrude(star, k.d * 0.5, 0xfff0b8, 0, 0, k.d * 0.75, { bevel: 0.01, metal: 0.9, rough: 0.15 });
    k.face(0.02, k.d * 0.9, k.w * 0.7);
    k.shoulders(-0.16, R * 0.92);
    k.hips(-R * 0.9, R * 0.3, 0.22);
  };

  S.bomb = function (k) {
    k.sphere(0.5, 0x262b33, 0, 0, 0, { sx: k.w, sy: k.h, sz: k.d, seg: 22, metal: 0.55, rough: 0.35 });
    k.torus(0.28, 0.03, 0x6f7d8c, 0, 0.05 * k.h, 0.44 * k.d, { seg: 20, seg2: 6, metal: 0.8, rough: 0.3 });
    k.cyl(0.09, 0.11, 0.14, 0x5a6675, 0, k.h * 0.46, 0, { seg: 14, metal: 0.8, rough: 0.3 });
    k.tube([[0, k.h * 0.52, 0], [0.06, k.h * 0.62, 0.02], [0.16, k.h * 0.68, 0.04], [0.24, k.h * 0.62, 0.02]],
      0.02, 0x8a7a5a, 0, 0, 0, { tubular: 14 });
    k.sphere(0.05, 0xffb02e, 0.25, k.h * 0.62, 0.02, { emiss: 1.4, emissColor: 0xff6a00, basic: true, seg: 10 });
    k.sphere(0.10, 0x8fa3b8, -0.18 * k.w, 0.18 * k.h, 0.44 * k.d, { sz: 0.25, seg: 10, noTint: true, op: 0.8 });
    k.face(0.10 * k.h, k.d * 0.47, k.w * 0.8);
  };
})();
/* ---- the three that were missing ---- */
(function () {
  var OB = window.OB, M = OB.Models, S = M.shapes;
  S.vacuum = function (k) {
    var W = k.w / 0.95, H = k.h / 1.0, D = k.d / 0.9;
    k.sphere(0.5, 0xd94f8a, 0, -0.10 * H, 0, { sx: 0.92 * W, sy: 0.62 * H, sz: 0.86 * D, seg: 20 });
    k.box(0.86 * W, 0.30 * H, 0.20 * D, 0xb83f72, 0, -0.10 * H, 0.42 * D, { r: 0.05 });
    /* hose */
    k.tube([[0.30 * W, 0.20 * H, -0.10 * D], [0.55 * W, 0.42 * H, -0.05 * D], [0.48 * W, 0.66 * H, 0.10 * D],
    [0.20 * W, 0.62 * H, 0.30 * D]], 0.055, 0x3a3342, 0, 0, 0, { tubular: 22 });
    k.cyl(0.055, 0.075, 0.34 * H, 0x9aa0ad, 0.10 * W, 0.50 * H, 0.42 * D, { rx: -0.5, seg: 12, metal: 0.6, rough: 0.35 });
    k.box(0.36 * W, 0.07 * H, 0.34 * D, 0x3a3342, 0.10 * W, 0.34 * H, 0.55 * D, { r: 0.03 });
    /* wheels */
    [-1, 1].forEach(function (sg) {
      k.cyl(0.14 * H, 0.14 * H, 0.10 * D, 0x2b2733, sg * 0.42 * W, -0.36 * H, -0.16 * D, { rz: Math.PI / 2, seg: 14 });
      k.cyl(0.12 * H, 0.12 * H, 0.10 * D, 0x2b2733, sg * 0.30 * W, -0.44 * H, 0.30 * D, { rz: Math.PI / 2, seg: 14 });
    });
    k.box(0.60 * W, 0.08 * H, 0.10 * D, 0x9aa0ad, 0, 0.24 * H, -0.20 * D, { r: 0.03, metal: 0.6, rough: 0.3 });
    k.sphere(0.05 * W, 0x67ff8a, 0.30 * W, 0.05 * H, 0.46 * D, { emiss: 1, emissColor: 0x67ff8a });
    k.face(0.02 * H, 0.45 * D, 0.72 * W);
    k.shoulders(0.06 * H, 0.48 * W);
    k.hips(-0.34 * H, 0.24 * W, 0.2);
  };
  S.fan = function (k) {
    var W = k.w / 0.95, H = k.h / 1.2, D = k.d / 0.5;
    k.cyl(0.34 * W, 0.40 * W, 0.08 * H, 0x8fb9cc, 0, -0.52 * H, 0, { seg: 20 });
    k.cyl(0.05 * W, 0.06 * W, 0.60 * H, 0x9fd3e8, 0, -0.22 * H, 0, { seg: 12, metal: 0.4, rough: 0.4 });
    /* motor + blades */
    k.cyl(0.16 * W, 0.16 * W, 0.22 * D, 0x7fb6cc, 0, 0.16 * H, 0, { rx: Math.PI / 2, seg: 16 });
    for (var i = 0; i < 3; i++) {
      var a = i / 3 * Math.PI * 2;
      k.box(0.16 * W, 0.52 * H, 0.03, 0xbfe2f0, Math.cos(a + 0.5) * 0.16 * W, 0.16 * H + Math.sin(a + 0.5) * 0.20 * H, 0.2 * D,
        { rz: a, r: 0.05, metal: 0.3, rough: 0.35 });
    }
    /* cage */
    k.torus(0.46 * W, 0.022, 0xaed6e8, 0, 0.16 * H, 0.16 * D, { seg: 26, seg2: 6, metal: 0.5, rough: 0.3 });
    k.torus(0.30 * W, 0.014, 0xaed6e8, 0, 0.16 * H, 0.24 * D, { seg: 22, seg2: 5, metal: 0.5, rough: 0.3 });
    for (var j = 0; j < 10; j++) {
      var b = j / 10 * Math.PI * 2;
      k.box(0.014, 0.86 * W, 0.014, 0xaed6e8, Math.cos(b) * 0.44 * W, 0.16 * H + Math.sin(b) * 0.44 * W, 0.20 * D, { rz: b, metal: 0.5, rough: 0.3 });
    }
    k.sphere(0.05 * W, 0xff3d81, 0, 0.16 * H, 0.30 * D, { emiss: 0.8, emissColor: 0xff3d81 });
    k.face(0.10 * H, 0.28 * D, 0.55 * W);
    k.shoulders(0.04 * H, 0.30 * W);
    k.hips(-0.44 * H, 0.22 * W, 0.2);
  };
  S.lamp = function (k) {
    var W = k.w / 0.7, H = k.h / 1.55;
    k.cyl(0.44 * W, 0.50 * W, 0.09 * H, 0x6f6f78, 0, -0.50 * H, 0, { seg: 22, metal: 0.6, rough: 0.35 });
    k.cyl(0.05 * W, 0.06 * W, 0.86 * H, 0x8a8a92, 0, -0.06 * H, 0, { seg: 12, metal: 0.7, rough: 0.3 });
    /* shade */
    k.lathe([[0.16 * W, 0.34 * H], [0.42 * W, 0.52 * H], [0.44 * W, 0.58 * H], [0.40 * W, 0.60 * H], [0.20 * W, 0.44 * H]],
      0xffd166, 0, 0, 0, { seg: 22, side: 2, emiss: 0.35, emissColor: 0xffd166 });
    k.sphere(0.12 * W, 0xfff3b0, 0, 0.30 * H, 0, { emiss: 1.3, emissColor: 0xfff3b0, basic: true, seg: 12 });
    k.sphere(0.30, 0xfff3b0, 0, 0.30 * H, 0, { emiss: 0.5, emissColor: 0xffd166, basic: true, op: 0.18, seg: 12 });
    k.cyl(0.05 * W, 0.05 * W, 0.10 * H, 0xd8b25a, 0, 0.62 * H, 0, { seg: 10, metal: 0.6, rough: 0.3 });
    k.face(-0.10 * H, 0.10 * (k.d / 0.7), 0.7 * W);
    k.shoulders(0.0 * H, 0.26 * W);
    k.hips(-0.48 * H, 0.20 * W, 0.18);
  };
})();
