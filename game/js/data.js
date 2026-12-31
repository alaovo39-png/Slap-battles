/* OBJECT SLAP BATTLE — game data: archetypes, abilities, rarity, shop, achievements, arenas */
(function () {
  var OB = window.OB;

  /* ============================================================== RARITY == */
  OB.RARITY = {
    common: { key: 'common', name: 'Обычный', color: '#b8c2d6', rank: 1, mul: 1.0 },
    uncommon: { key: 'uncommon', name: 'Необычный', color: '#5ee36b', rank: 2, mul: 1.25 },
    rare: { key: 'rare', name: 'Редкий', color: '#4aa8ff', rank: 3, mul: 1.6 },
    epic: { key: 'epic', name: 'Эпический', color: '#bb6bff', rank: 4, mul: 2.1 },
    legendary: { key: 'legendary', name: 'Легендарный', color: '#ffb020', rank: 5, mul: 2.8 },
    mythic: { key: 'mythic', name: 'Мифический', color: '#ff3d81', rank: 6, mul: 3.6 },
    secret: { key: 'secret', name: 'СЕКРЕТНЫЙ', color: '#00ffd0', rank: 7, mul: 5.0 }
  };
  OB.RARITY_ORDER = ['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythic', 'secret'];

  /* ============================================================= ABILITIES */
  OB.ABILITIES = {
    fireSlap: { id: 'fireSlap', name: 'Огненная пощёчина', icon: '🔥', desc: '+30% урона, поджигает противника', color: 0xff6a00, power: 0.30 },
    shockSlap: { id: 'shockSlap', name: 'Электрическая пощёчина', icon: '⚡', desc: 'Оглушает врага на 1.2 сек', color: 0x66ccff, power: 0.18 },
    megaSlap: { id: 'megaSlap', name: 'Мега-пощёчина', icon: '💥', desc: 'Огромный урон и отбрасывание', color: 0xff2d6b, power: 0.55 },
    superJump: { id: 'superJump', name: 'Мощный прыжок', icon: '🦘', desc: 'Прыгает вдвое выше', color: 0x9cff3d, power: 0.1 },
    superDodge: { id: 'superDodge', name: 'Суперуклонение', icon: '💨', desc: 'Уклонение без перезарядки', color: 0x7cf6ff, power: 0.1 },
    slow: { id: 'slow', name: 'Замедление', icon: '🐌', desc: 'Замедляет противника при попадании', color: 0xb38cff, power: 0.2 },
    shield: { id: 'shield', name: 'Временная защита', icon: '🛡️', desc: 'Щит поглощает урон', color: 0x66ffcc, power: 0.1 },
    speed: { id: 'speed', name: 'Ускорение', icon: '🏃', desc: '+35% к скорости передвижения', color: 0xffe066, power: 0.1 },
    knockback: { id: 'knockback', name: 'Сильное отбрасывание', icon: '🌪️', desc: 'Враг улетает дальше', color: 0xffa07a, power: 0.22 },
    heal: { id: 'heal', name: 'Ремонт', icon: '🩹', desc: 'Восстанавливает здоровье', color: 0x66ff88, power: 0.15 },
    quake: { id: 'quake', name: 'Землетрясение', icon: '🪨', desc: 'Удар по всей арене', color: 0xc58a4a, power: 0.4 },
    multiSlap: { id: 'multiSlap', name: 'Серия пощёчин', icon: '👏', desc: 'Три пощёчины подряд', color: 0xff66cc, power: 0.35 }
  };
  OB.ABILITY_LIST = Object.keys(OB.ABILITIES).map(function (k) { return OB.ABILITIES[k]; });
  OB.PLAYER_ABILITIES = ['fireSlap', 'shockSlap', 'megaSlap', 'superJump', 'superDodge', 'slow', 'shield', 'speed', 'knockback'];

  /* ============================================================ ARCHETYPES */
  /* w,h,d in "world units" (1 unit ~ 1 metre). deco uses normalised coords. */
  /* deco prims: ['box',w,h,d,x,y,z,color] ['cyl',r,h,x,y,z,color] ['sph',r,x,y,z,color]
     ['torus',r,tube,x,y,z,color,rx] ['cone',r,h,x,y,z,color] ['screen',w,h,x,y,z,color]   */
  OB.ARCH = [
    { key: 'fridge', kw: ['холодильник', 'fridge', 'рефрижератор', 'морозилка'], w: 0.95, h: 1.65, d: 0.8, color: 0xe8eef5, rarity: 0.15, shin: 0.7,
      deco: [['box', 0.06, 0.5, 0.06, 0.34, 0.28, 0.41, 0xa9b6c6], ['box', 0.06, 0.3, 0.06, -0.34, -0.15, 0.41, 0xa9b6c6], ['box', 0.8, 0.03, 0.03, 0, 0.02, 0.41, 0x9aa8ba], ['sph', 0.05, 0.2, 0.68, 0.3, 0xff4d6d]] },
    { key: 'phone', kw: ['телефон', 'phone', 'смартфон', 'айфон', 'iphone', 'мобильник'], w: 0.62, h: 1.15, d: 0.16, color: 0x22283a, rarity: 0.4, shin: 0.9,
      deco: [['screen', 0.5, 0.86, 0, 0.05, 0.09, 0x1d3f5e], ['sph', 0.03, 0, -0.62, 0.09, 0x44506b]] },
    { key: 'watermelon', kw: ['арбуз', 'watermelon'], w: 1.15, h: 1.0, d: 1.0, color: 0x2f9e44, rarity: 0.3, shin: 0.35, round: true,
      deco: [['box', 0.5, 0.06, 0.1, -0.1, 0.1, 0.46, 0x1b6f30]] },
    { key: 'toilet', kw: ['унитаз', 'туалет', 'toilet', 'биде'], w: 0.9, h: 1.15, d: 0.95, color: 0xf7fbff, rarity: 0.5, shin: 0.9,
      deco: [['box', 0.85, 0.5, 0.3, 0, 0.42, -0.3, 0xf2f7fb], ['torus', 0.34, 0.06, 0, 0.06, 0.1, 0xdbe7f0, 1.57], ['cyl', 0.07, 0.12, 0.3, 0.62, -0.42, 0xc9d6e2]] },
    { key: 'potato', kw: ['картошка', 'картофель', 'potato', 'картоха', 'картошечка'], w: 0.95, h: 0.85, d: 0.8, color: 0xc9a227, rarity: 0.1, shin: 0.2, round: true,
      deco: [['sph', 0.07, 0.16, 0.3, 0.42, 0x8a6b16], ['sph', 0.05, -0.3, -0.1, 0.42, 0x8a6b16], ['sph', 0.06, 0.05, 0.44, 0.3, 0x8a6b16]] },
    { key: 'computer', kw: ['компьютер', 'пк', 'computer', 'пк-блок', 'системник', 'пк master'], w: 0.75, h: 1.5, d: 0.85, color: 0x2b3040, rarity: 0.45, shin: 0.8,
      deco: [['screen', 0.5, 0.4, 0, 0.4, 0.43, 0x39d3ff], ['box', 0.6, 0.06, 0.06, 0, -0.1, 0.44, 0x151a24], ['sph', 0.04, -0.25, 0.72, 0.44, 0x67ff8a], ['sph', 0.04, -0.12, 0.72, 0.44, 0xffb84d]] },
    { key: 'sofa', kw: ['диван', 'sofa', 'кушетка', 'кресло'], w: 1.7, h: 0.95, d: 1.1, color: 0x8b5cf6, rarity: 0.3, shin: 0.25,
      deco: [['box', 1.6, 0.55, 0.25, 0, 0.42, -0.4, 0x7c4de0], ['box', 0.2, 0.5, 1.0, -0.78, 0.1, 0, 0x7c4de0], ['box', 0.2, 0.5, 1.0, 0.78, 0.1, 0, 0x7c4de0]] },
    { key: 'microwave', kw: ['микроволновка', 'микроволновая', 'microwave', 'печь'], w: 1.1, h: 0.7, d: 0.75, color: 0xd7dde6, rarity: 0.25, shin: 0.75,
      deco: [['screen', 0.6, 0.4, -0.15, 0.02, 0.39, 0x1b2733], ['sph', 0.05, 0.4, -0.18, 0.39, 0x3a4657], ['cyl', 0.05, 0.06, 0.4, 0.2, 0.39, 0x3a4657]] },
    { key: 'kettle', kw: ['чайник', 'kettle', 'электрочайник'], w: 0.8, h: 0.85, d: 0.8, color: 0x9fb8c9, rarity: 0.25, shin: 0.95, round: true,
      deco: [['torus', 0.22, 0.04, 0.44, 0.18, 0, 0x6f8a99, 0], ['cyl', 0.07, 0.3, -0.3, 0.3, 0.25, 0x6f8a99]] },
    { key: 'teapot', kw: ['заварник', 'teapot', 'кофейник'], w: 0.85, h: 0.8, d: 0.85, color: 0xf5f0e6, rarity: 0.35, shin: 0.8, round: true,
      deco: [['cone', 0.1, 0.35, -0.42, 0.1, 0.15, 0xe8e1d3, 1.2], ['torus', 0.2, 0.04, 0.4, 0.12, 0, 0xe8e1d3, 0]] },
    { key: 'book', kw: ['книга', 'book', 'учебник', 'том'], w: 0.9, h: 1.25, d: 0.28, color: 0x9b2c2c, rarity: 0.35, shin: 0.3,
      deco: [['box', 0.06, 1.1, 0.06, -0.42, 0, 0.1, 0xf0e6cf], ['box', 0.5, 0.16, 0.03, 0, 0.3, 0.15, 0xffd166]] },
    { key: 'chair', kw: ['стул', 'chair', 'табурет'], w: 0.85, h: 1.2, d: 0.85, color: 0xb5651d, rarity: 0.2, shin: 0.3,
      deco: [['box', 0.8, 0.6, 0.1, 0, 0.28, -0.36, 0xa0551a], ['box', 0.75, 0.08, 0.7, 0, -0.1, 0.02, 0x8f4a16]] },
    { key: 'table', kw: ['стол', 'table', 'парта'], w: 1.5, h: 0.95, d: 0.9, color: 0xa4703c, rarity: 0.15, shin: 0.3,
      deco: [['box', 1.45, 0.1, 0.85, 0, 0.28, 0, 0x8c5d31], ['cyl', 0.08, 0.75, -0.6, -0.2, 0.3, 0x7a4f28], ['cyl', 0.08, 0.75, 0.6, -0.2, 0.3, 0x7a4f28]] },
    { key: 'guitar', kw: ['гитара', 'guitar', 'бас-гитара'], w: 0.7, h: 1.5, d: 0.28, color: 0xc0392b, rarity: 0.6, shin: 0.85,
      deco: [['box', 0.1, 0.8, 0.06, 0, 0.5, 0.05, 0x6e2a20], ['sph', 0.14, 0, 0.85, 0.05, 0x2a1a14], ['box', 0.4, 0.04, 0.02, 0, -0.2, 0.15, 0xf1e3c8]] },
    { key: 'balloon', kw: ['шарик', 'шар', 'balloon', 'воздушный шар'], w: 0.95, h: 1.15, d: 0.95, color: 0xff4d6d, rarity: 0.4, shin: 0.6, round: true, float: 0.12,
      deco: [['cyl', 0.015, 0.4, 0, -0.7, 0, 0xfafafa]] },
    { key: 'robot', kw: ['робот', 'robot', 'киборг', 'андроид'], w: 0.85, h: 1.4, d: 0.65, color: 0xa7b6c9, rarity: 0.65, shin: 1.0,
      deco: [['cyl', 0.02, 0.35, 0, 0.78, 0, 0x66788c], ['sph', 0.07, 0, 0.98, 0, 0xff3b3b], ['box', 0.5, 0.12, 0.06, 0, 0.3, 0.34, 0x3a4a5e], ['sph', 0.06, 0.3, 0.62, 0, 0x39d3ff]] },
    { key: 'tv', kw: ['телевизор', 'tv', 'телик', 'плазма'], w: 1.35, h: 0.95, d: 0.3, color: 0x1b2430, rarity: 0.35, shin: 0.8,
      deco: [['screen', 1.15, 0.72, 0, 0.02, 0.16, 0x2b6cb0], ['box', 0.1, 0.5, 0.1, -0.3, -0.7, 0.05, 0x101820], ['box', 0.1, 0.5, 0.1, 0.3, -0.7, 0.05, 0x101820]] },
    { key: 'washer', kw: ['стиральная', 'washer', 'стиралка'], w: 0.95, h: 1.05, d: 0.9, color: 0xeef3f8, rarity: 0.3, shin: 0.85,
      deco: [['torus', 0.28, 0.05, 0, 0.02, 0.46, 0x9aa8b8, 0], ['sph', 0.15, 0, 0.02, 0.44, 0x2b4a63], ['box', 0.6, 0.08, 0.04, 0, 0.45, 0.47, 0xbcc8d6]] },
    { key: 'pizza', kw: ['пицца', 'pizza'], w: 1.2, h: 0.28, d: 1.2, color: 0xe8b04b, rarity: 0.4, shin: 0.3, flat: true,
      deco: [['cyl', 0.5, 0.04, 0, 0.16, 0, 0xd94f3d], ['sph', 0.07, 0.2, 0.16, 0.25, 0x8b1e1e], ['sph', 0.07, -0.25, 0.16, 0.1, 0x8b1e1e], ['sph', 0.06, 0.05, 0.16, -0.25, 0x6aa84f]] },
    { key: 'burger', kw: ['бургер', 'burger', 'гамбургер', 'чизбургер'], w: 1.0, h: 0.85, d: 1.0, color: 0xd9a353, rarity: 0.4, shin: 0.2,
      deco: [['cyl', 0.45, 0.1, 0, 0.28, 0, 0x8fc93a], ['cyl', 0.46, 0.08, 0, 0.12, 0, 0xe8b04b], ['box', 0.7, 0.14, 0.7, 0, -0.05, 0, 0x6b3f1d], ['cyl', 0.44, 0.12, 0, -0.3, 0, 0xd9a353]] },
    { key: 'banana', kw: ['банан', 'banana'], w: 0.55, h: 1.2, d: 0.55, color: 0xf7d54b, rarity: 0.25, shin: 0.5, curved: true,
      deco: [['cone', 0.05, 0.18, 0, 0.62, 0, 0x6b5a1a]] },
    { key: 'cucumber', kw: ['огурец', 'cucumber', 'цукини'], w: 0.5, h: 1.3, d: 0.5, color: 0x3f8f3f, rarity: 0.2, shin: 0.6,
      deco: [['sph', 0.06, 0.1, 0.4, 0.22, 0x2f6f2f], ['sph', 0.05, -0.12, -0.2, 0.25, 0x2f6f2f]] },
    { key: 'tomato', kw: ['помидор', 'томат', 'tomato'], w: 0.9, h: 0.9, d: 0.9, color: 0xd93636, rarity: 0.25, shin: 0.7, round: true,
      deco: [['cone', 0.06, 0.22, 0, 0.5, 0, 0x3f8f3f], ['sph', 0.05, 0, 0.46, 0, 0x3f8f3f]] },
    { key: 'cheese', kw: ['сыр', 'cheese'], w: 1.0, h: 0.7, d: 1.0, color: 0xffcf40, rarity: 0.3, shin: 0.4,
      deco: [['cyl', 0.12, 0.1, 0.25, 0.3, 0.2, 0xe0b520], ['cyl', 0.09, 0.1, -0.2, 0.3, -0.15, 0xe0b520]] },
    { key: 'sausage', kw: ['сосиска', 'колбаса', 'sausage', 'сарделька'], w: 0.55, h: 1.15, d: 0.55, color: 0xc46a4a, rarity: 0.2, shin: 0.6,
      deco: [['torus', 0.2, 0.05, 0, 0.5, 0, 0xa85338, 1.57]] },
    { key: 'dumpling', kw: ['пельмень', 'dumpling', 'вареник'], w: 0.85, h: 0.75, d: 0.8, color: 0xf3e9d2, rarity: 0.35, shin: 0.35, round: true },
    { key: 'sushi', kw: ['суши', 'ролл', 'sushi'], w: 0.85, h: 0.6, d: 0.85, color: 0xf6f7f2, rarity: 0.4, shin: 0.5,
      deco: [['cyl', 0.42, 0.06, 0, 0.3, 0, 0xff7b54], ['sph', 0.06, 0, 0.34, 0, 0x2f6f2f]] },
    { key: 'icecream', kw: ['мороженое', 'icecream', 'ice cream', 'эскимо'], w: 0.6, h: 1.3, d: 0.6, color: 0xfff1d6, rarity: 0.45, shin: 0.4,
      deco: [['cone', 0.3, 0.7, 0, -0.45, 0, 0xd9a353, 3.14], ['sph', 0.2, 0, 0.55, 0, 0xff7ba7]] },
    { key: 'cake', kw: ['торт', 'cake', 'пирожное'], w: 1.0, h: 0.9, d: 1.0, color: 0xffc0d4, rarity: 0.5, shin: 0.5,
      deco: [['cyl', 0.44, 0.08, 0, 0.36, 0, 0xffffff], ['cyl', 0.03, 0.2, 0.2, 0.6, 0, 0xff6a00], ['sph', 0.04, 0.2, 0.74, 0, 0xffe066]] },
    { key: 'coffee', kw: ['кофе', 'coffee', 'латте', 'стакан'], w: 0.7, h: 1.0, d: 0.7, color: 0xf0e6d6, rarity: 0.3, shin: 0.6,
      deco: [['cyl', 0.33, 0.1, 0, 0.44, 0, 0x6b3f1d], ['torus', 0.16, 0.03, 0, 0.55, 0, 0xffffff, 1.57]] },
    { key: 'bottle', kw: ['бутылка', 'bottle', 'пиво'], w: 0.55, h: 1.35, d: 0.55, color: 0x2f6f3f, rarity: 0.3, shin: 0.95,
      deco: [['cyl', 0.14, 0.3, 0, 0.62, 0, 0x245530], ['cyl', 0.1, 0.1, 0, 0.84, 0, 0xd4af37], ['box', 0.3, 0.3, 0.02, 0, 0.05, 0.28, 0xf3e9d2]] },
    { key: 'vacuum', kw: ['пылесос', 'vacuum'], w: 0.95, h: 1.0, d: 0.9, color: 0xd94f8a, rarity: 0.35, shin: 0.7,
      deco: [['cyl', 0.07, 0.5, 0.2, 0.6, -0.2, 0x9a2c5e], ['torus', 0.26, 0.06, 0, 0.12, 0.42, 0x333333, 0]] },
    { key: 'fan', kw: ['вентилятор', 'fan'], w: 0.95, h: 1.2, d: 0.5, color: 0x9fd3e8, rarity: 0.35, shin: 0.7,
      deco: [['torus', 0.38, 0.05, 0, 0.3, 0.16, 0xaed6e8, 0], ['cyl', 0.06, 0.5, 0, -0.5, 0, 0x7fb6cc]] },
    { key: 'lamp', kw: ['лампа', 'lamp', 'торшер', 'светильник'], w: 0.7, h: 1.55, d: 0.7, color: 0xfff3b0, rarity: 0.4, shin: 0.5,
      deco: [['cone', 0.4, 0.45, 0, 0.55, 0, 0xffd166, 0], ['cyl', 0.05, 1.0, 0, -0.3, 0, 0x8a8a8a]], glow: true },
    { key: 'printer', kw: ['принтер', 'printer', 'сканер', 'мфу'], w: 1.05, h: 0.8, d: 0.9, color: 0xcfd6de, rarity: 0.3, shin: 0.6,
      deco: [['box', 0.9, 0.04, 0.6, 0, 0.32, 0.1, 0x9aa8b8], ['box', 0.5, 0.02, 0.35, 0, 0.36, 0.2, 0xfafafa], ['sph', 0.04, -0.35, 0.3, 0.46, 0x67ff8a]] },
    { key: 'teddy', kw: ['мишка', 'медведь', 'teddy', 'плюш'], w: 0.9, h: 1.3, d: 0.7, color: 0xb98a5b, rarity: 0.5, shin: 0.2, round: true,
      deco: [['sph', 0.16, -0.3, 0.7, 0, 0x9c6f45], ['sph', 0.16, 0.3, 0.7, 0, 0x9c6f45], ['sph', 0.1, 0, 0.55, 0.3, 0xe8c9a5]] },
    { key: 'dice', kw: ['кубик', 'dice', 'кость'], w: 1.0, h: 1.0, d: 1.0, color: 0xfafafa, rarity: 0.45, shin: 0.5,
      deco: [['sph', 0.08, 0, 0.3, 0.5, 0x222222], ['sph', 0.08, 0.28, 0.3, 0.5, 0x222222], ['sph', 0.08, -0.28, 0.3, 0.5, 0x222222]] },
    { key: 'sock', kw: ['носок', 'sock', 'носk'], w: 0.6, h: 1.1, d: 0.55, color: 0xf0f0f0, rarity: 0.25, shin: 0.2,
      deco: [['box', 0.55, 0.2, 0.5, 0.05, -0.5, 0.1, 0xe0e0e0], ['box', 0.58, 0.1, 0.58, 0, -0.38, 0.1, 0xd94f4f]] },
    { key: 'boot', kw: ['ботинок', 'сапог', 'boot', 'тапок', 'тапки'], w: 0.7, h: 0.95, d: 0.85, color: 0x4a3b2f, rarity: 0.3, shin: 0.6,
      deco: [['box', 0.75, 0.2, 1.0, 0, -0.42, 0.2, 0x33302c], ['box', 0.1, 0.4, 0.1, 0, 0.3, 0.36, 0xd4af37]] },
    { key: 'hat', kw: ['шляпа', 'hat', 'кепка', 'шапка', 'колпак'], w: 1.1, h: 0.85, d: 1.1, color: 0x2f2f3f, rarity: 0.4, shin: 0.4,
      deco: [['cyl', 0.5, 0.3, 0, 0.3, 0, 0x1f1f2f], ['torus', 0.55, 0.06, 0, -0.1, 0, 0xd4af37, 1.57]] },
    { key: 'hammer', kw: ['молоток', 'кувалда', 'hammer', 'молот'], w: 0.75, h: 1.4, d: 0.55, color: 0x8a6034, rarity: 0.5, shin: 0.5,
      deco: [['box', 0.9, 0.3, 0.35, 0, 0.7, 0, 0x9aa8b8], ['box', 0.45, 0.5, 0.4, 0, 0.85, 0, 0x7f8c9a]] },
    { key: 'screwdriver', kw: ['отвёртка', 'отвертка', 'screwdriver', 'шуруповерт'], w: 0.5, h: 1.35, d: 0.5, color: 0xd94f4f, rarity: 0.35, shin: 0.8,
      deco: [['cyl', 0.05, 0.5, 0, 0.8, 0, 0x9aa8b8], ['box', 0.3, 0.08, 0.1, 0, 0.55, 0, 0x333333]] },
    { key: 'clock', kw: ['часы', 'clock', 'будильник'], w: 0.95, h: 0.95, d: 0.4, color: 0xdfe7ef, rarity: 0.45, shin: 0.7,
      deco: [['cyl', 0.4, 0.06, 0, 0.1, 0.2, 0xfafafa], ['box', 0.04, 0.28, 0.02, 0, 0.22, 0.26, 0x222222], ['box', 0.2, 0.04, 0.02, 0.08, 0.1, 0.26, 0x222222]] },
    { key: 'cactus', kw: ['кактус', 'cactus'], w: 0.65, h: 1.25, d: 0.65, color: 0x3f8f56, rarity: 0.45, shin: 0.3,
      deco: [['cyl', 0.12, 0.3, 0.3, 0.1, 0, 0x357a49], ['sph', 0.12, 0.42, 0.35, 0, 0x357a49], ['cyl', 0.03, 0.1, 0, 0.6, 0, 0xffd166]] },
    { key: 'flower', kw: ['цветок', 'flower', 'роза', 'ромашка'], w: 0.75, h: 1.2, d: 0.75, color: 0x3f8f56, rarity: 0.5, shin: 0.4,
      deco: [['sph', 0.26, 0, 0.6, 0, 0xff7ba7], ['sph', 0.12, 0, 0.62, 0, 0xffe066], ['sph', 0.2, 0.24, 0.62, 0, 0xff5c8f]] },
    { key: 'bomb', kw: ['бомба', 'bomb', 'граната'], w: 0.9, h: 0.9, d: 0.9, color: 0x22262f, rarity: 0.75, shin: 0.8, round: true,
      deco: [['cyl', 0.06, 0.2, 0, 0.5, 0, 0x8a8a8a], ['sph', 0.07, 0.06, 0.66, 0, 0xff6a00]] },
    { key: 'skull', kw: ['череп', 'skull', 'скелет'], w: 0.85, h: 0.9, d: 0.8, color: 0xf0ead6, rarity: 0.8, shin: 0.4, round: true,
      deco: [['box', 0.5, 0.1, 0.3, 0, -0.3, 0.2, 0xe0d8c0]] },
    { key: 'ninja', kw: ['ниндзя', 'ninja', 'самурай'], w: 0.8, h: 1.35, d: 0.6, color: 0x1b1f2a, rarity: 0.85, shin: 0.5,
      deco: [['box', 1.0, 0.12, 0.08, 0, 0.35, 0, 0xd94f4f], ['box', 0.6, 0.2, 0.02, 0, 0.5, 0.32, 0xd94f4f]] },
    { key: 'car', kw: ['машина', 'авто', 'car', 'тачка', 'бмв'], w: 1.9, h: 0.9, d: 1.0, color: 0xd94f4f, rarity: 0.6, shin: 0.95,
      deco: [['cyl', 0.22, 0.16, -0.6, -0.35, 0.45, 0x222222, 1.57], ['cyl', 0.22, 0.16, 0.6, -0.35, 0.45, 0x222222, 1.57], ['box', 0.9, 0.3, 0.9, -0.1, 0.35, 0, 0x333333]] },
    { key: 'cone', kw: ['конус', 'cone', 'ограждение'], w: 0.75, h: 1.2, d: 0.75, color: 0xff6a00, rarity: 0.25, shin: 0.4,
      deco: [['cyl', 0.34, 0.08, 0, -0.55, 0, 0xe0e0e0], ['cyl', 0.3, 0.1, 0, -0.2, 0, 0xfafafa]] },
    { key: 'laptop', kw: ['ноутбук', 'laptop', 'макбук'], w: 1.2, h: 0.85, d: 0.8, color: 0xb9c3cf, rarity: 0.4, shin: 0.9,
      deco: [['screen', 0.9, 0.5, 0, 0.35, 0.4, 0x2b6cb0], ['box', 1.1, 0.06, 0.6, 0, -0.35, 0.15, 0x8f9aa6]] },
    { key: 'keyboard', kw: ['клавиатура', 'keyboard'], w: 1.3, h: 0.35, d: 0.7, color: 0x2b3040, rarity: 0.3, shin: 0.5, flat: true,
      deco: [['box', 0.07, 0.05, 0.07, -0.4, 0.16, 0, 0x39d3ff], ['box', 0.07, 0.05, 0.07, 0, 0.16, 0, 0xff3b81]] },
    { key: 'washing powder', kw: ['порошок', 'powder'], w: 0.8, h: 1.1, d: 0.5, color: 0x4aa8ff, rarity: 0.25, shin: 0.4 },
    { key: 'pencil', kw: ['карандаш', 'pencil', 'ручка', 'pen'], w: 0.4, h: 1.4, d: 0.4, color: 0xffd166, rarity: 0.25, shin: 0.5,
      deco: [['cone', 0.2, 0.3, 0, 0.85, 0, 0xf3e9d2, 0], ['sph', 0.03, 0, 0.98, 0, 0x222222]] },
    { key: 'mushroom', kw: ['гриб', 'mushroom', 'мухомор'], w: 0.9, h: 1.0, d: 0.9, color: 0xf3e9d2, rarity: 0.45, shin: 0.3,
      deco: [['cyl', 0.55, 0.25, 0, 0.4, 0, 0xd93636], ['sph', 0.08, 0.2, 0.55, 0.2, 0xfafafa], ['sph', 0.07, -0.25, 0.5, 0.1, 0xfafafa]] },
    { key: 'ghost', kw: ['призрак', 'ghost', 'дух'], w: 0.95, h: 1.25, d: 0.95, color: 0xeaf6ff, rarity: 0.85, shin: 0.2, float: 0.25,
      deco: [['sph', 0.18, -0.2, -0.5, 0, 0xdfeeff], ['sph', 0.18, 0.2, -0.5, 0, 0xdfeeff]] },
    { key: 'snowman', kw: ['снеговик', 'snowman'], w: 0.95, h: 1.4, d: 0.95, color: 0xf7fbff, rarity: 0.55, shin: 0.35,
      deco: [['cone', 0.06, 0.2, 0, 0.05, 0.45, 0xff6a00, 1.57], ['cyl', 0.22, 0.08, 0, 0.75, 0, 0x22262f]] },
    { key: 'pumpkin', kw: ['тыква', 'pumpkin', 'хэллоуин'], w: 1.1, h: 0.95, d: 1.1, color: 0xff8c1a, rarity: 0.55, shin: 0.4, round: true,
      deco: [['cyl', 0.08, 0.16, 0, 0.5, 0, 0x4a6b1f]] },
    { key: 'shoe', kw: ['кроссовок', 'shoe', 'ботинки', 'кеды'], w: 0.8, h: 0.9, d: 1.0, color: 0xf0f0f0, rarity: 0.3, shin: 0.6,
      deco: [['box', 0.85, 0.16, 1.05, 0, -0.4, 0.1, 0xd94f4f], ['box', 0.5, 0.1, 0.3, 0, 0.15, 0.4, 0x4aa8ff]] },
    { key: 'lava', kw: ['лава', 'lava', 'магма'], w: 0.95, h: 1.1, d: 0.95, color: 0xff4d1a, rarity: 0.9, shin: 0.5, round: true, glow: true },
    { key: 'coin', kw: ['монета', 'coin', 'доллар', 'рубль'], w: 0.9, h: 0.9, d: 0.15, color: 0xffd166, rarity: 0.5, shin: 1.0,
      deco: [['cyl', 0.3, 0.02, 0, 0.1, 0.1, 0xe0a020, 1.57]] },
    { key: 'plant', kw: ['растение', 'plant', 'куст', 'дерево'], w: 0.85, h: 1.35, d: 0.85, color: 0x3f8f56, rarity: 0.35, shin: 0.3,
      deco: [['cyl', 0.3, 0.2, 0, -0.55, 0, 0xa4703c], ['sph', 0.3, 0.2, 0.5, 0, 0x3f8f56]] },
    { key: 'hamburger bun', kw: ['булка', 'bun'], w: 1.0, h: 0.7, d: 1.0, color: 0xd9a353, rarity: 0.2, shin: 0.2 },
    { key: 'generic', kw: [], w: 1.0, h: 1.3, d: 0.9, color: 0x9aa8b8, rarity: 0.2, shin: 0.5 }
  ];

  /* keyword aliases for things that should map onto another shape */
  OB.ARCH_ALIAS = {
    'холодильник': 'fridge', 'айфон': 'phone', 'сотовый': 'phone', 'арбузик': 'watermelon',
    'комп': 'computer', 'ноут': 'laptop', 'телек': 'tv', 'телик': 'tv', 'плойка': 'tv',
    'сосиска': 'sausage', 'пельмени': 'dumpling', 'кофе': 'coffee', 'чашка': 'coffee',
    'тапок': 'boot', 'тапочки': 'boot', 'носок': 'sock', 'носки': 'sock',
    'пк': 'computer', 'системный блок': 'computer', 'монитор': 'tv', 'микроволновка': 'microwave',
    'свч': 'microwave', 'пылесос': 'vacuum', 'наушники': 'phone', 'колонка': 'washer',
    'батон': 'sausage', 'хлеб': 'burger', 'сырок': 'cheese', 'огурец': 'cucumber'
  };

  /* ============================================================ WORD BANKS */
  OB.BOT_PREFIX = ['Мега', 'Турбо', 'Гипер', 'Ультра', 'Супер', 'Квантовый', 'Космический', 'Токсичный', 'Легендарный', 'Злой',
    'Великий', 'Кибер', 'Бешеный', 'Древний', 'Проклятый', 'Вечный', 'Алмазный', 'Радиоактивный', 'Подозрительный', 'Бюджетный',
    'Премиум', 'Дерзкий', 'Мстительный', 'Обиженный', 'Голодный', 'Сонный', 'Танцующий', 'Кричащий', 'Ниндзя', 'Дракон'];
  OB.BOT_ADJ = ['Кровавый', 'Святой', 'Тёмный', 'Светлый', 'Стальной', 'Хрустальный', 'Огненный', 'Ледяной', 'Электрический', 'Плазменный',
    'Бетонный', 'Резиновый', 'Пластиковый', 'Золотой', 'Серебряный', 'Бронзовый', 'Магнитный', 'Бархатный', 'Скандальный', 'Нервный'];
  OB.BOT_SUFFIX = ['3000', '5000', 'XT', 'PRO', 'MAX', 'ULTRA', '2.0', 'из Ада', 'в Квадрате', 'с Пропеллером', 'на Колёсах',
    'Версии Зло', 'Делюкс', 'Эдишн', 'Реванш', 'Овердрайв', 'Мега Бластер', 'Плюс'];
  OB.BOT_NOUNS = ['Холодильник', 'Телефон', 'Арбуз', 'Унитаз', 'Картошка', 'Компьютер', 'Диван', 'Микроволновка', 'Чайник', 'Пылесос',
    'Стиральная Машина', 'Телевизор', 'Робот', 'Банан', 'Огурец', 'Помидор', 'Сыр', 'Сосиска', 'Пельмень', 'Суши', 'Мороженое', 'Торт',
    'Кофе', 'Бутылка', 'Вентилятор', 'Лампа', 'Принтер', 'Мишка', 'Кубик', 'Носок', 'Ботинок', 'Шляпа', 'Молоток', 'Отвёртка', 'Часы',
    'Кактус', 'Цветок', 'Бомба', 'Череп', 'Ниндзя', 'Машина', 'Конус', 'Ноутбук', 'Клавиатура', 'Карандаш', 'Гриб', 'Призрак', 'Снеговик',
    'Тыква', 'Кроссовок', 'Лава', 'Монета', 'Стул', 'Стол', 'Гитара', 'Шарик', 'Книга', 'Табурет', 'Растение', 'Булка', 'Руль', 'Кастрюля',
    'Сковорода', 'Тарелка', 'Ложка', 'Вилка', 'Зубная Щётка', 'Мыло', 'Тапок', 'Подушка', 'Одеяло', 'Батарея', 'Грабли', 'Ведро', 'Швабра',
    'Термос', 'Дрон', 'Самокат', 'Гантель', 'Скакалка', 'Барабан', 'Труба', 'Матрёшка', 'Кактус-Ниндзя', 'Пельмень-Терминатор'];
  OB.BOT_WEIRD = ['Пельмень Судьбы', 'Бюджетный Холодильник', 'Арбуз Возмездия', 'Токсичный Носок', 'Унитаз Правосудия', 'Картошка Апокалипсиса',
    'Диван Бездны', 'Чайник Мщения', 'Сыр Судного Дня', 'Молоток Скромности', 'Котлета Хаоса', 'Ноутбук Бабушки', 'Тапок Титанов'];

  /* Coolness keywords — rare / creative words get bonus points */
  OB.COOL_WORDS = ['мега', 'ультра', 'турбо', 'гипер', 'кибер', 'легенд', 'бог', 'божеств', 'хаос', 'адск', 'космич', 'квант', 'нео',
    'титан', 'дракон', 'ниндзя', 'призрак', 'демон', 'ангел', 'вечн', 'бесконечн', 'алмаз', 'золот', 'плазм', 'радиоактив', 'проклят',
    'меч', 'огон', 'лёд', 'лед', 'молн', 'гром', 'шторм', 'буря', 'смерт', 'судьб', 'абсолют', 'макс', 'х', 'z', 'x', '3000', '1000'];

  /* ============================================================ ARENAS ==== */
  OB.ARENAS = [
    { key: 'classic', name: 'Классическая арена', desc: 'Стандартный ринг для честных пощёчин', floor: 0x3a3f52, accent: 0xff3d81, sky: 0x1a1030, fog: [0x1a1030, 18, 46], ground: 'wood', unlock: true },
    { key: 'roof', name: 'Городская крыша', desc: 'Ветер, антенны и небоскрёбы', floor: 0x4a4f5e, accent: 0x39d3ff, sky: 0x18233f, fog: [0x18233f, 20, 60], ground: 'concrete', unlock: true },
    { key: 'kitchen', name: 'Огромная кухня', desc: 'Сражайся среди гигантских кастрюль', floor: 0xd9c9a8, accent: 0xffb020, sky: 0x2a1f14, fog: [0x2a1f14, 16, 40], ground: 'tile', unlock: true },
    { key: 'factory', name: 'Фабрика', desc: 'Шестерёнки, пар и конвейеры', floor: 0x565b66, accent: 0xffe066, sky: 0x1c2028, fog: [0x1c2028, 18, 52], ground: 'metal', unlock: true },
    { key: 'space', name: 'Космическая станция', desc: 'Невесомость и звёзды', floor: 0x2b3a55, accent: 0x7cf6ff, sky: 0x05060f, fog: [0x05060f, 24, 80], ground: 'metal', lowgrav: 0.6, unlock: false, price: 900 },
    { key: 'lava', name: 'Лава-арена', desc: 'Горячо! Не задерживайся', floor: 0x3b2018, accent: 0xff6a00, sky: 0x2a0a06, fog: [0x2a0a06, 14, 40], ground: 'lava', damage: 1.5, unlock: false, price: 1400 },
    { key: 'lab', name: 'Секретная лаборатория', desc: 'Тут ЛОЛ проводит свои опыты', floor: 0x2a3b34, accent: 0x66ffcc, sky: 0x0a1a14, fog: [0x0a1a14, 12, 34], ground: 'tile', unlock: false, secret: true },
    { key: 'champions', name: 'Арена чемпионов', desc: 'Только для легенд', floor: 0x2b2233, accent: 0xffd700, sky: 0x120a1c, fog: [0x120a1c, 20, 62], ground: 'gold', unlock: false, price: 2200 }
  ];
  OB.arenaByKey = function (k) {
    for (var i = 0; i < OB.ARENAS.length; i++) if (OB.ARENAS[i].key === k) return OB.ARENAS[i];
    return OB.ARENAS[0];
  };

  /* ============================================================== SHOP ==== */
  /* [id, name, desc, price, rarity, cat, icon, payload] */
  var S = [];
  function add(cat, id, name, desc, price, rarity, icon, payload) {
    S.push({ id: id, cat: cat, name: name, desc: desc, price: price, rarity: rarity, icon: icon, payload: payload || null });
  }

  /* --- skins (body materials / colour schemes) --- */
  add('skin', 'skin_standard', 'Стандарт', 'Обычный заводской вид', 0, 'common', '📦', { skin: 'standard' });
  add('skin', 'skin_gold', 'Золотой', 'Дорого-богато, дёшево не выглядит', 700, 'rare', '🥇', { skin: 'gold' });
  add('skin', 'skin_neon', 'Неон', 'Светится в темноте и в глазах врага', 900, 'epic', '🟢', { skin: 'neon' });
  add('skin', 'skin_holo', 'Голограмма', 'Наполовину предмет, наполовину идея', 1300, 'epic', '🔷', { skin: 'holo' });
  add('skin', 'skin_glitch', 'Глитч', 'Ошибка 404: страх не найден', 1800, 'legendary', '📺', { skin: 'glitch' });
  add('skin', 'skin_rainbow', 'Радужный', 'Кто-то перекрасил твой предмет. Спасибо?', 2600, 'mythic', '🌈', { skin: 'rainbow' });
  add('skin', 'skin_chrome', 'Хромированный', 'Отражает твои поражения', 600, 'rare', '🪞', { skin: 'chrome' });
  add('skin', 'skin_secret_lol', 'Кожа ЛОЛа', 'Секретная. Пахнет сарказмом', 0, 'secret', '😈', { skin: 'lol' });

  /* --- faces / eyes --- */
  add('face', 'eyes_round', 'Круглые глаза', 'Классика жанра', 0, 'common', '👀', { eyes: 'round' });
  add('face', 'eyes_angry', 'Злые глаза', 'Взгляд человека, которого разбудили', 220, 'uncommon', '😠', { eyes: 'angry' });
  add('face', 'eyes_star', 'Звёздные глаза', 'Когда видишь скидку', 480, 'rare', '⭐', { eyes: 'star' });
  add('face', 'eyes_laser', 'Лазерные глаза', 'Не спрашивай, как это работает', 950, 'epic', '🔴', { eyes: 'laser' });
  add('face', 'eyes_cute', 'Милые глаза', 'Слишком мило для этой игры', 350, 'uncommon', '🥺', { eyes: 'cute' });
  add('face', 'eyes_mono', 'Один глаз', 'Минимализм. Экономия полигонов', 640, 'rare', '👁️', { eyes: 'mono' });
  add('face', 'eyes_cyber', 'Кибер-оптика', 'Терминатор одобряет', 1500, 'legendary', '🤖', { eyes: 'cyber' });
  add('face', 'eyes_secret', 'Глаза ЛОЛа', 'Они смотрят прямо в душу', 0, 'secret', '😼', { eyes: 'lol' });

  /* --- hair --- */
  add('hair', 'hair_none', 'Без причёски', 'Лысый и гордый', 0, 'common', '🚫', { hair: 'none' });
  add('hair', 'hair_mohawk', 'Ирокез', 'Панк-рок в мире предметов', 400, 'rare', '🤘', { hair: 'mohawk' });
  add('hair', 'hair_afro', 'Афро', 'Объём — это сила', 380, 'uncommon', '🕺', { hair: 'afro' });
  add('hair', 'hair_cap', 'Кепка', 'Козырёк для наездов', 260, 'uncommon', '🧢', { hair: 'cap' });
  add('hair', 'hair_crown', 'Корона', 'Победитель по жизни', 1600, 'legendary', '👑', { hair: 'crown' });
  add('hair', 'hair_halo', 'Нимб', 'Святой предмет (по документам)', 2000, 'legendary', '😇', { hair: 'halo' });
  add('hair', 'hair_pigtails', 'Хвостики', 'Милые, но опасные', 320, 'uncommon', '🎀', { hair: 'pigtails' });

  /* --- accessories --- */
  add('acc', 'acc_none', 'Без аксессуаров', 'Аскетично', 0, 'common', '🚫', { acc: 'none' });
  add('acc', 'acc_glasses', 'Очки', 'Интеллект +10, зрение -5', 300, 'uncommon', '🕶️', { acc: 'glasses' });
  add('acc', 'acc_chain', 'Золотая цепь', 'Толщина цепи = толщина кошелька', 700, 'rare', '⛓️', { acc: 'chain' });
  add('acc', 'acc_cape', 'Плащ', 'Под плащом — только швабра', 800, 'rare', '🦸', { acc: 'cape' });
  add('acc', 'acc_tie', 'Галстук', 'Деловой подход к пощёчинам', 350, 'uncommon', '👔', { acc: 'tie' });
  add('acc', 'acc_wings', 'Крылья', 'Прыжок с грацией кирпича', 1700, 'legendary', '🪽', { acc: 'wings' });
  add('acc', 'acc_jetpack', 'Джетпак', 'Экологически грязный', 1900, 'epic', '🚀', { acc: 'jetpack' });

  /* --- gloves --- */
  add('glove', 'glove_bare', 'Голые руки', 'Кожа: натуральная', 0, 'common', '✋', { glove: 'bare' });
  add('glove', 'glove_boxing', 'Боксёрские перчатки', 'Профессиональный подход', 450, 'rare', '🥊', { glove: 'boxing' });
  add('glove', 'glove_iron', 'Железные перчатки', 'Гладить больше нельзя', 750, 'rare', '🤖', { glove: 'iron' });
  add('glove', 'glove_oven', 'Прихватки', 'Печь погладишь — не обожжёшься', 280, 'uncommon', '🧤', { glove: 'oven' });
  add('glove', 'glove_neon', 'Неоновые перчатки', 'Светятся при ударе', 1100, 'epic', '💡', { glove: 'neon' });
  add('glove', 'glove_lava', 'Лавовые руки', 'Не рекомендуется для пожатия руки', 1900, 'legendary', '🌋', { glove: 'lava' });

  /* --- slap effects --- */
  add('slapfx', 'fx_stars', 'Звёзды', 'Классические мультяшные звёздочки', 0, 'common', '✨', { slapfx: 'stars' });
  add('slapfx', 'fx_fire', 'Искры', 'Жарко!', 400, 'rare', '🔥', { slapfx: 'fire' });
  add('slapfx', 'fx_shock', 'Молнии', '220 вольт пощёчины', 560, 'rare', '⚡', { slapfx: 'shock' });
  add('slapfx', 'fx_hearts', 'Сердечки', 'Пассивно-агрессивная любовь', 320, 'uncommon', '💖', { slapfx: 'hearts' });
  add('slapfx', 'fx_boom', 'Взрыв', 'Бум! И всё', 1200, 'epic', '💥', { slapfx: 'boom' });
  add('slapfx', 'fx_rainbow', 'Радуга', 'Поразительно красиво', 1600, 'legendary', '🌈', { slapfx: 'rainbow' });

  /* --- victory animations --- */
  add('victory', 'vic_wave', 'Победная волна', 'Машет рукой как дурак', 0, 'common', '👋', { victory: 'wave' });
  add('victory', 'vic_dance', 'Танец', 'Танцует, пока враг рыдает', 500, 'rare', '💃', { victory: 'dance' });
  add('victory', 'vic_flip', 'Сальто', 'Может закончиться переломом', 800, 'epic', '🤸', { victory: 'flip' });
  add('victory', 'vic_confetti', 'Конфетти', 'Праздник за счёт заведения', 1400, 'legendary', '🎉', { victory: 'confetti' });
  add('victory', 'vic_lol', 'Танец ЛОЛа', 'Он разрешил. Один раз', 2600, 'mythic', '😼', { victory: 'lol' });

  /* --- arenas --- */
  add('arena', 'arena_classic', 'Классическая арена', 'Открыта с самого начала', 0, 'common', '🏟️', { arena: 'classic' });
  add('arena', 'arena_roof', 'Городская крыша', 'Вид на город', 0, 'common', '🏙️', { arena: 'roof' });
  add('arena', 'arena_kitchen', 'Огромная кухня', 'Пахнет борщом', 0, 'common', '🍳', { arena: 'kitchen' });
  add('arena', 'arena_factory', 'Фабрика', 'Здесь делают пощёчины', 0, 'common', '🏭', { arena: 'factory' });
  add('arena', 'arena_space', 'Космическая станция', 'Низкая гравитация (-40% к прыжку... шутка, наоборот)', 900, 'epic', '🛰️', { arena: 'space' });
  add('arena', 'arena_lava', 'Лава-арена', 'Урон повышен на 50%', 1400, 'legendary', '🌋', { arena: 'lava' });
  add('arena', 'arena_champions', 'Арена чемпионов', 'Золото, свет и боль', 2200, 'mythic', '👑', { arena: 'champions' });
  add('arena', 'arena_lab', 'Секретная лаборатория', '??', 0, 'secret', '🧪', { arena: 'lab' });

  /* --- sounds --- */
  add('sound', 'snd_default', 'Обычные шлепки', 'Как мама по попе', 0, 'common', '🔊', { soundPack: 'default' });
  add('sound', 'snd_metal', 'Металлический лязг', 'Звук как у ведра', 450, 'rare', '🔔', { soundPack: 'metal' });
  add('sound', 'snd_cartoon', 'Мультяшный "БОЙНГ"', 'Идеально для этой игры', 300, 'uncommon', '🎈', { soundPack: 'cartoon' });
  add('sound', 'snd_wet', 'Мокрый шлепок', 'Пожалуйста, не спрашивай', 550, 'rare', '💧', { soundPack: 'wet' });
  add('sound', 'snd_epic', 'Эпичный удар', 'Ощущается как в кино', 1300, 'epic', '🎬', { soundPack: 'epic' });

  /* --- rare items --- */
  add('rare', 'rare_crown_extra', 'Гигантская корона', 'Для тех, кто не понял намёка', 3200, 'mythic', '👑', { hair: 'crown', extra: 1 });
  add('rare', 'rare_lol_badge', 'Значок ЛОЛа', 'Официально одобрен ЛОЛом', 2400, 'legendary', '🏅', { acc: 'badge' });
  add('rare', 'rare_secret_toaster', 'Тостер-легенда', 'Секретный скин тостера', 0, 'secret', '🍞', { skin: 'toaster' });
  add('rare', 'rare_void', 'Пустота', 'Ничего. Но эпичное', 5000, 'mythic', '🕳️', { skin: 'void' });

  OB.SHOP = S;
  OB.SHOP_CATS = [
    { key: 'skin', name: 'Скины', icon: '🎨' },
    { key: 'face', name: 'Глаза и лица', icon: '👀' },
    { key: 'hair', name: 'Причёски', icon: '💇' },
    { key: 'acc', name: 'Аксессуары', icon: '🕶️' },
    { key: 'glove', name: 'Перчатки', icon: '🥊' },
    { key: 'slapfx', name: 'Эффекты', icon: '✨' },
    { key: 'victory', name: 'Победа', icon: '🎉' },
    { key: 'arena', name: 'Арены', icon: '🏟️' },
    { key: 'sound', name: 'Звуки', icon: '🔊' },
    { key: 'rare', name: 'Редкие', icon: '💎' }
  ];
  OB.shopById = function (id) {
    for (var i = 0; i < OB.SHOP.length; i++) if (OB.SHOP[i].id === id) return OB.SHOP[i];
    return null;
  };
  OB.shopByCat = function (cat) {
    return OB.SHOP.filter(function (i) { return i.cat === cat; });
  };

  /* ========================================================= ACHIEVEMENTS */
  OB.ACHIEVEMENTS = [
    { id: 'first_win', name: 'Первая победа', desc: 'Выиграй свой первый бой', reward: 150, icon: '🥇' },
    { id: 'ten_streak', name: '10 побед подряд', desc: 'Серия из 10 побед', reward: 800, icon: '🔥' },
    { id: 'potato_win', name: 'Победил картошкой', desc: 'Выиграй бой, создав картошку', reward: 300, icon: '🥔' },
    { id: 'boss_win', name: 'Победил босса', desc: 'Одолей босса', reward: 600, icon: '👹' },
    { id: 'secret_room', name: 'Нашёл секретную комнату', desc: 'Открой лабораторию ЛОЛа', reward: 500, icon: '🚪' },
    { id: 'rating_1000', name: 'Создал предмет с оценкой 1000', desc: 'Идеальный предмет', reward: 1000, icon: '⭐' },
    { id: 'beat_cooler', name: 'Победил более крутой предмет', desc: 'Победа при разнице оценок 200+', reward: 400, icon: '💪' },
    { id: 'all_secrets', name: 'Нашёл все пасхалки', desc: 'Все секреты игры', reward: 2000, icon: '🕵️' },
    { id: 'impossible_win', name: 'Победа на невозможной сложности', desc: 'Сложность "Невозможный"', reward: 2500, icon: '💀' },
    { id: 'tournament_win', name: 'Чемпион турнира', desc: 'Выиграй турнир', reward: 900, icon: '🏆' },
    { id: 'survival_10', name: 'Выжил 10 волн', desc: 'Режим выживания', reward: 700, icon: '🛡️' },
    { id: 'royale_win', name: 'Король арены', desc: 'Победи в королевской битве', reward: 500, icon: '👑' },
    { id: 'collector', name: 'Коллекционер', desc: 'Купи 15 предметов в магазине', reward: 600, icon: '🛍️' },
    { id: 'rich', name: 'Богач', desc: 'Накопи 5000 монет', reward: 400, icon: '💰' },
    { id: 'slap_master', name: 'Мастер пощёчин', desc: 'Нанеси 500 пощёчин', reward: 600, icon: '👏' },
    { id: 'combo_10', name: 'Комбо x10', desc: 'Сделай комбо из 10 ударов', reward: 350, icon: '🌀' },
    { id: 'chatty', name: 'Поговори с ЛОЛом', desc: '20 сообщений в чате', reward: 200, icon: '💬' },
    { id: 'lol_fight', name: 'Дрался с ЛОЛом', desc: 'Найди бой с самим ЛОЛом', reward: 1200, icon: '😈' },
    { id: 'mode_all', name: 'Все режимы', desc: 'Сыграй во все режимы', reward: 800, icon: '🎮' },
    { id: 'level_10', name: 'Уровень 10', desc: 'Прокачайся до 10 уровня', reward: 700, icon: '📈' },
    { id: 'huge_win', name: 'Победил гигантом', desc: 'Выиграй режим "Только огромные"', reward: 300, icon: '🦣' },
    { id: 'tiny_win', name: 'Победил крошкой', desc: 'Выиграй режим "Только маленькие"', reward: 300, icon: '🐜' },
    { id: 'no_rules_win', name: 'Победил без правил', desc: 'Выиграй режим "Битва без правил"', reward: 400, icon: '🎲' },
    { id: 'coolness_trial', name: 'Испытание крутости', desc: 'Выиграй режим "Испытание крутости"', reward: 400, icon: '📊' },
    { id: 'night_owl', name: 'Ночной житель', desc: 'Секретный: играй после полуночи', reward: 250, icon: '🌙', secret: true },
    { id: 'konami', name: 'Конами-код', desc: 'Секретный: введи код', reward: 777, icon: '🎮', secret: true },
    { id: 'name_secret', name: 'Странное имя', desc: 'Секретный: создай предмет с секретным именем', reward: 888, icon: '🤫', secret: true },
    { id: 'lol_7_clicks', name: 'Нажми на ЛОЛа 7 раз', desc: 'Секретный: он это запомнит', reward: 300, icon: '🖱️', secret: true }
  ];

  /* ============================================================== QUESTS == */
  OB.QUEST_TEMPLATES = [
    { id: 'q_win3', desc: 'Выиграй 3 боя', type: 'wins', target: 3, reward: 250 },
    { id: 'q_slap30', desc: 'Нанеси 30 пощёчин', type: 'slaps', target: 30, reward: 200 },
    { id: 'q_play5', desc: 'Сыграй 5 боёв', type: 'plays', target: 5, reward: 180 },
    { id: 'q_combo', desc: 'Сделай комбо из 5 ударов', type: 'combo5', target: 1, reward: 220 },
    { id: 'q_dodge10', desc: 'Уклонись 10 раз', type: 'dodges', target: 10, reward: 200 },
    { id: 'q_cool', desc: 'Создай предмет с оценкой 700+', type: 'cool700', target: 1, reward: 300 },
    { id: 'q_special', desc: 'Используй способность 5 раз', type: 'specials', target: 5, reward: 240 },
    { id: 'q_winboss', desc: 'Победи босса', type: 'bosswin', target: 1, reward: 500 },
    { id: 'q_create3', desc: 'Создай 3 непохожих предмета', type: 'creates', target: 3, reward: 200 }
  ];

  /* ======================================================== DAILY / LOOT == */
  OB.DAILY_REWARDS = [120, 180, 250, 320, 400, 500, 800];
  OB.LOOT_TABLE = [
    { rarity: 'common', weight: 44 },
    { rarity: 'uncommon', weight: 26 },
    { rarity: 'rare', weight: 16 },
    { rarity: 'epic', weight: 8 },
    { rarity: 'legendary', weight: 4 },
    { rarity: 'mythic', weight: 1.6 },
    { rarity: 'secret', weight: 0.4 }
  ];

  /* ============================================================ SECRETS == */
  OB.SECRET_NAMES = {
    'лол': { type: 'fightLol', title: 'ТЫ ВЫЗВАЛ ЛОЛА', desc: 'Он не оценил. Готовься.' },
    'lol': { type: 'fightLol', title: 'ТЫ ВЫЗВАЛ ЛОЛА', desc: 'Он не оценил. Готовься.' },
    'картошка': { type: 'potato', title: 'КАРТОШКА', desc: 'Секретная картошка с глазами.' },
    'холодильник любви': { type: 'loveFridge', title: 'ХОЛОДИЛЬНИК ЛЮБВИ', desc: 'Внутри — только разбитое сердце и кола.' },
    'тостер': { type: 'toaster', title: 'ТОСТЕР-ЛЕГЕНДА', desc: 'Он жарит не только хлеб.' },
    'унитаз 3000': { type: 'toilet3000', title: 'УНИТАЗ 3000', desc: 'Будущее уже наступило, и оно смывается.' },
    'носок': { type: 'sock', title: 'НОСОК СУДЬБЫ', desc: 'Один. Второй потерялся во времени.' },
    'котлета': { type: 'kotleta', title: 'КОТЛЕТА ХАОСА', desc: 'Пахнет ужасом и луком.' },
    'тапок': { type: 'tapok', title: 'ТАПОК ТИТАНОВ', desc: 'Самый быстрый тапок на районе.' },
    'пельмень': { type: 'pelmen', title: 'ПЕЛЬМЕНЬ-ТЕРМИНАТОР', desc: 'Он вернулся из кастрюли.' },
    'смерть': { type: 'death', title: '...', desc: 'Ты правда это сделал?' },
    'лол крутой': { type: 'praise', title: 'ЛОЛ ПОХВАЛИЛ ТЕБЯ', desc: 'Немного, но он это сделал.' }
  };
})();
