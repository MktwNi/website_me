// การเคลื่อนไหวของเมืองในเส้นทางอาชีพ
// A deterministic miniature scene, shared by the offline page and the movie export.
// Mobile and movie exports use the island. Wide screens use the riverfront.
function islandScene(ctx, sky = '#f0fbff', wide = false) {
  const cycle = 24,
    TAU = 2 * Math.PI,
    { sin, cos, abs, hypot, PI } = Math;
  const night = sky === '#102632';
  const slope = 0.49,
    vertical = Math.sqrt(1 - slope * slope);
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
  const wrap = (a, b) => ((a % b) + b) % b;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  function path(points) {
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    for (let j = 1; j < points.length; j++) ctx.lineTo(...points[j]);
  }
  function poly(points, color) {
    path(points);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }
  function line(points, color, width = 1) {
    path(points);
    ctx.lineWidth = width;
    ctx.strokeStyle = color;
    ctx.stroke();
  }
  function dot(x, y, rx, ry, color, angle = 0) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, angle, 0, TAU);
    ctx.fillStyle = color;
    ctx.fill();
  }
  function draw(d, color, width = 0) {
    const shape = typeof d === 'string' ? new Path2D(d) : d;
    if (width) {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.stroke(shape);
    } else {
      ctx.fillStyle = color;
      ctx.fill(shape);
    }
  }
  function gradient(x, y, x2, y2, ...colors) {
    const g = ctx.createLinearGradient(x, y, x2, y2);
    colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
    return g;
  }
  // Curved lanes and bridge approaches. Arc length in the ground plane
  // controls the wheels. Bends have a higher travel cost than the straight runs.
  function route(start, segments, lane = 0, walking = false) {
    let samples = [start];
    for (const [a, b, c, d, x2, y2] of segments) {
      const [x1, y1] = samples.at(-1);
      for (let j = 1; j <= 64; j++) {
        const t = j / 64,
          u = 1 - t;
        samples.push([
          u ** 3 * x1 + 3 * u * u * t * a + 3 * u * t * t * c + t ** 3 * x2,
          u ** 3 * y1 + 3 * u * u * t * b + 3 * u * t * t * d + t ** 3 * y2,
        ]);
      }
    }
    // Offset the sampled centreline along its normal, then measure the lane itself.
    // Reversing only the inbound lane keeps both directions on the left.
    if (lane) {
      samples = samples.map(([x, y], i) => {
        const [x0, y0] = samples[Math.max(0, i - 1)];
        const [x1, y1] = samples[Math.min(samples.length - 1, i + 1)];
        const dx = x1 - x0;
        const dy = y1 - y0;
        const offset = lane / hypot(dx, dy);
        return [x + dy * offset, y - dx * offset];
      });
      if (lane < 0) samples.reverse();
    }
    const projection = walking ? 1 : slope;
    const distance = [0],
      time = [0];
    for (let j = 1; j < samples.length; j++) {
      const [x, y] = samples[j],
        [px, py] = samples[j - 1];
      distance.push(distance[j - 1] + hypot(x - px, (y - py) / projection));
    }
    function between(scale, v) {
      let a = 0,
        b = scale.length - 1;
      v = Math.max(0, Math.min(v, scale[b]));
      while (a + 1 < b) {
        const m = (a + b) >> 1;
        if (scale[m] > v) b = m;
        else a = m;
      }
      return [a, (v - scale[a]) / (scale[b] - scale[a])];
    }
    function at(d) {
      const [a, t] = between(distance, d);
      return [mix(samples[a][0], samples[a + 1][0], t), mix(samples[a][1], samples[a + 1][1], t)];
    }
    function direction(d) {
      const [x, y] = at(d - 11),
        [u, v] = at(d + 11);
      return Math.atan2((v - y) / projection, u - x);
    }
    for (let i = 1; i < distance.length; i++) {
      const d = distance[i],
        bend = walking ? 0 : 1 - cos(direction(d - 16) - direction(d + 16));
      time.push(time[i - 1] + (d - distance[i - 1]) * (1 + Math.min(2.7, 2.6 * bend)));
    }
    return (phase) => {
      const [i, t] = between(time, time.at(-1) * phase),
        d = mix(distance[i], distance[i + 1], t);
      const [x, y] = at(d);
      return {
        x,
        y,
        yaw: direction(d),
        distance: d,
        roll: (d / distance.at(-1)) * TAU * Math.round(distance.at(-1) / (TAU * 6)),
      };
    };
  }

  // Follow the two approaches in the city artwork. The lanes split around the garden.
  const farLane = route(
    [202, 650],
    [
      [126, 630, 70, 650, 70, 700],
      [70, 803, 260, 892, 476, 838],
      [636, 798, 715, 788, 829, 782],
      [888, 779, 902, 756, 965, 756],
      [1028, 756, 1044, 777, 1104, 779],
      [1314, 786, 1458, 741, 1458, 649],
      [1458, 600, 1414, 594, 1344, 616],
    ],
  );
  const nearLane = route(
    [1340, 598],
    [
      [1417, 574, 1482, 576, 1482, 649],
      [1482, 759, 1314, 806, 1104, 799],
      [1044, 797, 1028, 818, 965, 818],
      [902, 818, 890, 799, 831, 802],
      [717, 808, 640, 818, 480, 858],
      [256, 914, 46, 821, 46, 700],
      [46, 620, 142, 602, 237, 639],
    ],
  );
  // Campus → junction → bridge → factory. The curves after the fork match #river-road.
  const campus = [225, 646];
  const riverRoad = [
    [136, 617, 58, 633, 58, 700],
    [58, 795, 202, 875, 381, 863],
    [492, 856, 550, 805, 550, 704],
    [550, 590, 610, 544, 705, 504],
    [800, 464, 865, 439, 946, 423],
    [1108, 391, 1321, 455, 1446, 407],
    [1469, 398, 1480, 387, 1480, 373],
    [1480, 343, 1432, 341, 1331, 343],
  ];
  const toFactory = route(campus, riverRoad, 10);
  const toCampus = route(campus, riverRoad, -10);
  // Keep vehicles behind the buildings, trees, shrubs and bridge towers.
  const occlusion = new Path2D(
    [
      'M282 908q12-76 84-11v10Z M589 878q29-86 112-10v12Z M1299 839q29-63 90-4v10Z',
      'M137 647L182 597H255V748H156V654H143V647Z M1211 570Q1323 482 1413 507V535L1404 533V558L1396 557V703H1406V716H1211Z',
      'M110 598c17 0 29 30 29 54a29 29 0 0 1-58 0c0-24 12-54 29-54Z M118 651a27 27 0 1 1 54 0a27 27 0 1 1-54 0',
      'M1395 629a27 27 0 1 1 54 0a27 27 0 1 1-54 0 M1360 654a30 30 0 1 1 60 0a30 30 0 1 1-60 0',
      'M1307 306H1375V318Q1402 296 1429 318V364Q1429 374 1402 374H1341Q1307 374 1307 365Z',
      'M680 510l6-133h8l24 155-14 6-13-115-1 84Z M830 449l4-137h9l25 154-15 7-14-117 1 88Z',
    ].join(' '),
  );
  function traffic(t) {
    // A single vehicle keeps its colour and wheel rotation over both landings.
    // Scale gradually with distance and draw nearer vehicles last when passing.
    const cars = [];
    function run(road, phase, size, paint, truck = false) {
      const p = road(wrap(phase, 1));
      const scale = size * mix(0.66, 1, ease((p.y - 420) / 400));
      cars.push({ p, truck, scale, paint });
    }
    const gold = ['#ffb619', '#de7408', '#ffed86'],
      teal = ['#008298', '#066476', '#8fe5e6'];
    const mint = ['#50b69e', '#126f77', '#c9ec98'],
      navy = ['#23619e', '#113f6a', '#b8e3ff'];
    // Each departure repeats every 12 seconds. Stagger the routes at the fork.
    const phase = (2 * t) / cycle;
    run(toFactory, phase + 0.64, 0.94, gold);
    run(toFactory, phase + 0.14, 0.9, navy, true);
    run(toCampus, phase + 0.61, 0.95, mint);
    run(toCampus, phase + 0.11, 0.88, teal, true);
    run(farLane, phase + 0.725, 0.94, teal);
    run(nearLane, phase + 0.685, 0.96, navy, true);
    cars.sort((a, b) => a.p.y - b.p.y);
    for (const car of cars) vehicle(car.p, car.truck, car.scale, car.paint);
    ctx.save();
    ctx.clip(occlusion);
    ctx.clearRect(0, 0, 1536, 1024);
    ctx.restore();
  }
  function light(x, y, r, color = '#ffe28b', strength = 1) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, color + '00');
    ctx.save();
    ctx.globalAlpha *= strength;
    dot(x, y, r, r, g);
    dot(x, y, r * 0.18, r * 0.18, '#fffbe0');
    ctx.restore();
  }

  // Orthographic vehicle model. All panels, glass and wheel faces are projected
  // separately, including the ends revealed as each vehicle rounds a bend.
  function vehicle(p, truck, scale, body) {
    const { x, y, yaw, roll } = p,
      cs = cos(yaw),
      sn = sin(yaw);
    const view = (a, b, z = 0) => [
      x + scale * (cs * a - sn * b),
      y + scale * (slope * (sn * a + cs * b) - vertical * z),
    ];
    const face = (points, color) =>
      poly(
        points.map((q) => view(...q)),
        color,
      );
    const edge = (points, color, w) =>
      line(
        points.map((q) => view(...q)),
        color,
        w * scale,
      );
    const side = cs >= 0 ? 1 : -1,
      end = sn >= 0 ? 1 : -1;
    const panel = (l, h, w, base, top, short, tint, front, roof) => {
      const r = l + short,
        f = h - short,
        z = base + Math.min(10, top - base);
      face(
        [
          [l, w * side, base],
          [h, w * side, base],
          [h, w * side, z],
          [f, w * side, top],
          [r, w * side, top],
          [l, w * side, z],
        ],
        tint,
      );
      const x0 = end === 1 ? h : l,
        x1 = end === 1 ? f : r;
      face(
        [
          [x0, -w, base],
          [x0, w, base],
          [x0, w, z],
          [x1, w, top],
          [x1, -w, top],
          [x0, -w, z],
        ],
        front,
      );
      face(
        [
          [r, -w, top],
          [f, -w, top],
          [f, w, top],
          [r, w, top],
        ],
        roof,
      );
      edge(
        [
          [r, w * side, top],
          [f, w * side, top],
          [f, -w * side, top],
        ],
        '#fff8cdd6',
        1,
      );
    };
    function wheel(a, b, near) {
      const ring = (offset, r, color) => {
        const arc = [];
        for (let i = 0; i < 24; i++)
          arc.push(view(a + r * cos((i * TAU) / 24), b + offset, 6.1 + r * sin((i * TAU) / 24)));
        poly(arc, color);
      };
      const inside = b - Math.sign(b) * 4;
      for (let j = 0; j < 5; j++) ring(mix(inside, b, j / 4) - b, 6.2, '#233347');
      if (!near) return;
      ring(0, 5.6, '#182537');
      ring(0.2 * side, 3.5, '#aab8bb');
      ring(0.3 * side, 2.4, '#647581');
      edge(
        [
          [a - 2.4 * cos(roll), b, 6.1 - 2.4 * sin(roll)],
          [a + 2.4 * cos(roll), b, 6.1 + 2.4 * sin(roll)],
        ],
        '#e5e4ce',
        1.25,
      );
      ring(0.4 * side, 1.2, '#f8f2d9');
    }
    const axles = truck ? [-21, 21] : [-18.5, 18.5];
    face(
      [
        [-30, -10, 0],
        [27, -11, 0],
        [35, -6, 0],
        [36, 14, 0],
        [-23, 15, 0],
        [-30, 11, 0],
      ],
      '#35343b40',
    );
    for (const a of axles) wheel(a, -side * 10, false);
    panel(-29, 29, 10, 5, 10, 0, '#243849', '#384c56', '#506069');
    const glass = gradient(x, y - 31 * scale, x, y - 9 * scale, '#173c55', '#225a78', '#5c9bb4');
    const l = truck ? 6 : -30,
      h = 30,
      top = truck ? 29 : 28;
    const s = 12 * side;
    if (truck && end > 0) cargo();
    panel(l, h, 12, 8, top, 3.6, body[0], body[1], body[2]);
    const windows = truck
      ? [[10, 25]]
      : [
          [-26, -11],
          [-9, 5],
          [8, 25],
        ];
    for (const [a, b] of windows) {
      face(
        [
          [a, s, 15],
          [b, s, 15],
          [b - 1.8, s, top - 2],
          [a + 1.2, s, top - 2],
        ],
        glass,
      );
      edge(
        [
          [a + 3, s, top - 3],
          [a + 1.5, s, 17],
        ],
        '#b9eafa80',
        1.3,
      );
    }
    edge(
      [
        [l + 1, s, 10],
        [h - 1, s, 10],
      ],
      truck ? '#98eedd' : '#fff598',
      1.8,
    );
    edge(
      [
        [6, s, 10],
        [6, s, top - 1],
      ],
      '#6d473055',
      1,
    );
    edge(
      [
        [10, s, 13],
        [13, s, 13],
      ],
      '#485769',
      1.5,
    );
    const nose = end > 0 ? h : l;
    face(
      [
        [nose, -10, 17],
        [nose, 10, 17],
        [nose - end * 3, 9.6, top - 2.1],
        [nose - end * 3, -9.6, top - 2.1],
      ],
      end > 0 ? glass : '#23526a',
    );
    edge(
      [
        [nose - end * 2, -9, top - 3],
        [nose - end * 2, 3, top - 3],
      ],
      '#b6ecfe85',
      1.5,
    );
    edge(
      [
        [nose, -11, 7.5],
        [nose, 11, 7.5],
      ],
      '#354e5b',
      3.6,
    );
    for (const b of [-8.7, 8.7])
      edge(
        [
          [nose, b - 1.5, 12],
          [nose, b + 1.5, 12],
        ],
        end > 0 ? '#fff9d0' : '#c94321',
        3.2,
      );
    edge(
      [
        [nose, -4, 10.7],
        [nose, 4, 10.7],
      ],
      end > 0 ? '#253e50' : '#fff6d6',
      2.6,
    );
    if (truck && end < 0) cargo();
    if (night) {
      for (const b of [-8.7, 8.7]) {
        if (end > 0 || !truck)
          light(...view(nose, b, 12), scale * 8, end > 0 ? '#fff794' : '#ff5833');
        const [bx, by] = view(43, b, 0);
        const cone = ctx.createRadialGradient(bx, by, 0, bx, by, 17 * scale);
        cone.addColorStop(0, '#ffeb92a6');
        cone.addColorStop(1, '#ffeb9200');
        dot(bx, by, 17 * scale, 7 * scale, cone, Math.atan2(sn * slope, cs));
      }
    }
    function cargo() {
      panel(-32, 4, 12, 9, 30, 0, '#eaf0e9', '#a5bec9', '#fffced');
      for (let i = -27; i < 4; i += 6)
        edge(
          [
            [i, s, 11],
            [i, s, 28],
          ],
          '#b6cbd0',
          1.1,
        );
      edge(
        [
          [-31, s, 14],
          [3, s, 14],
        ],
        '#0c8d9f',
        4.2,
      );
      if (end < 0) {
        edge(
          [
            [-32, 0, 10],
            [-32, 0, 30],
          ],
          '#658597',
          1.5,
        );
        for (const a of [-8, 8])
          edge(
            [
              [-32, a, 9],
              [-32, a, 11],
            ],
            '#f56641',
            3,
          );
      }
    }
    for (const a of axles) wheel(a, side * 12.4, true);
  }

  // The crane shuttles two loads between three landing spots. Each move ends
  // with the blocks at rest; the unloaded hook then travels to the next sling.
  const spots = [
    [1157, 326],
    [1190, 308],
    [1224, 318],
  ];
  const lifts = [
    [0, 0, 1, 2],
    [1, 2, 0, 1],
    [1, 0, 2, 1],
    [0, 1, 0, 2],
  ];
  function loadAt(kind, left, bottom, z, tilt) {
    const w = kind ? 18 : 14,
      h = kind ? 15 : 22;
    ctx.save();
    ctx.translate(left, bottom - z);
    ctx.rotate(tilt);
    const dark = kind ? '#225372' : '#97461c',
      mid = kind ? '#4782a1' : '#d67d34',
      light = kind ? '#b7d4dd' : '#ffc774';
    // Two cable legs meet at the eye above each bundle.
    line(
      [
        [-w + 2, -h - 4],
        [0, -h - 20],
        [w - 2, -h - 2],
      ],
      '#283e45',
      2.1,
    );
    dot(0, -h - 20, 3, 3, '#2a3e4e');
    dot(0, -h - 20, 1.4, 1.4, '#f7c13a');
    poly(
      [
        [-w, -6],
        [-w, -h - 6],
        [w - 7, -h - 3],
        [w - 7, 0],
      ],
      mid,
    );
    poly(
      [
        [w - 7, 0],
        [w, -5],
        [w, -h - 8],
        [w - 7, -h - 3],
      ],
      dark,
    );
    poly(
      [
        [-w, -h - 6],
        [-w + 7, -h - 11],
        [w, -h - 8],
        [w - 7, -h - 3],
      ],
      light,
    );
    if (kind) {
      for (const yy of [-15, -10, -5])
        line(
          [
            [-w, yy - 4],
            [w - 7, yy],
            [w, yy - 5],
          ],
          '#163f58',
          1.5,
        );
      for (const k of [-10, 4])
        line(
          [
            [k, -3],
            [k, -20],
            [k + 8, -25],
          ],
          '#ffb53b',
          2.1,
        );
    } else {
      line(
        [
          [-13, -25],
          [6, -4],
          [-12, -8],
          [-13, -26],
          [6, -24],
          [6, -4],
        ],
        '#8e411c',
        1.9,
      );
      line(
        [
          [-12, -8],
          [6, -24],
        ],
        '#f4b556',
        2,
      );
      line(
        [
          [-14, -27],
          [7, -25],
          [13, -30],
        ],
        '#ffe29d',
        2,
      );
    }
    ctx.restore();
  }
  function crane(t) {
    const n = Math.floor(t / 6),
      u = t - 6 * n;
    const [kind, a, b, idle] = lifts[n],
      next = lifts[(n + 1) % 4][1];
    const [x1, y1] = spots[a],
      [x2, y2] = spots[b],
      [x3, y3] = spots[next];
    const h = kind ? 35 : 42,
      nh = lifts[(n + 1) % 4][0] ? 35 : 42;
    const up = ease((u - 0.22) / 1.23),
      sweep = ease((u - 1.4) / 1.33),
      down = ease((u - 2.72) / 1.24);
    const fly = ease((u - 4.43) / 1.04);
    const baseY = mix(y1, y2, sweep),
      loadZ = (up - down) * (baseY - (kind ? 254 : 248));
    const lateral = mix(x1, x2, sweep),
      reach = mix(lateral, x3, fly);
    const waitY =
      mix(y2 - h, y3 - nh, fly) - 35 * (ease((u - 4.07) / 0.48) - ease((u - 5.42) / 0.52));
    const hookY = u < 4 ? baseY - h - loadZ : waitY;
    const sway = -sin(TAU * sweep) * Math.sign(x2 - x1) * 2.1 * up * (1 - down);
    const loadX = lateral + sway,
      hookX = reach + sway - sin(TAU * fly) * Math.sign(x3 - x2) * 2.1;
    // Stable outriggers, a swivel, a hydraulic ram and a telescopic outer arm.
    draw(
      'M1144 312 L1167 292 L1224 295 L1243 311 L1225 325 L1189 331 L1145 326Z',
      night ? '#27555d' : '#b4dfd5',
    );
    for (const [x, y] of spots)
      line(
        [
          [x - 12, y - 3],
          [x + 12, y - 1],
        ],
        '#68b2af',
        3,
      );
    const boomY = 151 + (reach - 1153) * 0.31;
    const pivot = [1068, 272];
    const length = hypot(reach - pivot[0], boomY - pivot[1]);
    const angle = Math.atan2(boomY - pivot[1], reach - pivot[0]);
    const ram = [
      pivot[0] + cos(angle) * 83 - 8 * sin(angle),
      pivot[1] + sin(angle) * 83 + 8 * cos(angle),
    ];
    line([[1082, 267], ram], '#324756', 6);
    line([[1082, 267], ram], '#bed2d2', 2.5);
    line(
      [
        [1082, 267],
        [mix(1082, ram[0], 0.52), mix(267, ram[1], 0.52)],
      ],
      '#455568',
      7,
    );
    ctx.save();
    ctx.translate(...pivot);
    ctx.rotate(angle);
    const section = (begin, end, r, top, wall, base) => {
      poly(
        [
          [begin, -r],
          [end, -r],
          [end, r],
          [begin, r],
        ],
        base,
      );
      poly(
        [
          [begin, -r],
          [end, -r],
          [end, r * 0.48],
          [begin, r * 0.48],
        ],
        wall,
      );
      line(
        [
          [begin, -r],
          [end, -r],
        ],
        top,
        2.5,
      );
      line(
        [
          [end, -r - 1],
          [end, r + 1],
        ],
        base,
        4,
      );
    };
    section(78, length, 5.3, '#dce7e6', '#466079', '#293849');
    section(44, 135, 7.5, '#ffef8d', '#f3aa14', '#99562a');
    section(-2, 92, 10, '#ffef89', '#ffca1c', '#bb7006');
    for (const d of [21, 46, 71, 104, 123])
      line(
        [
          [d, -6],
          [d + 3, 2],
        ],
        '#dc8909',
        1.6,
      );
    dot(0, 0, 9, 9, '#ffcd21');
    dot(0, 0, 4, 4, '#9e6313');
    ctx.restore();
    // Crane carrier, hydraulic supports, driver's cabin and rotating deck.
    dot(1078, 318, 68, 11, '#5d442448');
    poly(
      [
        [1018, 311],
        [1023, 284],
        [1123, 290],
        [1139, 303],
        [1139, 312],
        [1116, 322],
      ],
      '#28374a',
    );
    poly(
      [
        [1019, 292],
        [1097, 301],
        [1134, 295],
        [1129, 284],
        [1042, 276],
        [1019, 281],
      ],
      '#ffcd35',
    );
    poly(
      [
        [1019, 283],
        [1105, 291],
        [1106, 306],
        [1019, 299],
      ],
      '#e48a09',
    );
    for (const x of [1036, 1057, 1099, 1118]) {
      const y = 308 + (x - 1036) * 0.09;
      dot(x, y, 10, 10, '#1f2b35');
      dot(x, y, 6, 6, '#8d9aa0');
      dot(x, y, 3, 3, '#323f4b');
    }
    for (const x of [1018, 1079]) {
      const y = x === 1018 ? 310 : 318;
      line(
        [
          [x, 298],
          [x, y],
        ],
        '#253544',
        5,
      );
      line(
        [
          [x - 7, y],
          [x + 6, y],
        ],
        '#27333d',
        4,
      );
    }
    poly(
      [
        [1022, 281],
        [1023, 263],
        [1057, 259],
        [1086, 271],
        [1085, 290],
      ],
      '#f7b007',
    );
    poly(
      [
        [1023, 264],
        [1046, 259],
        [1074, 264],
        [1053, 268],
      ],
      '#ffe079',
    );
    for (let x = 1031; x < 1048; x += 5)
      line(
        [
          [x, 270],
          [x, 279],
        ],
        '#875116',
        2,
      );
    poly(
      [
        [1091, 295],
        [1093, 269],
        [1110, 269],
        [1118, 289],
        [1119, 304],
      ],
      '#ffb608',
    );
    poly(
      [
        [1110, 269],
        [1126, 266],
        [1138, 286],
        [1139, 300],
        [1119, 304],
      ],
      '#ba7008',
    );
    poly(
      [
        [1092, 269],
        [1109, 266],
        [1126, 266],
        [1110, 270],
      ],
      '#ffec8b',
    );
    poly(
      [
        [1097, 272],
        [1108, 272],
        [1114, 286],
        [1096, 285],
      ],
      '#154968',
    );
    poly(
      [
        [1114, 272],
        [1125, 270],
        [1134, 284],
        [1120, 286],
      ],
      '#245d7c',
    );
    line(
      [
        [1120, 295],
        [1138, 292],
      ],
      '#ffe580',
      3,
    );
    dot(1099, 264, 3.5, 3, '#ee5b1e');
    if (night) light(1099, 264, 10, '#ff7e2c', 0.5 + 0.4 * cos(PI * t * 2));
    const shade = (x, y, z) =>
      dot(x + 4 + z * 0.12, y - 3, 20, 7, 'rgba(56,48,37,' + (0.27 - z * 0.0022) + ')');
    shade(loadX, baseY, loadZ);
    shade(...spots[idle], 0);
    loadAt(1 - kind, ...spots[idle], 0, 0);
    loadAt(kind, loadX, baseY, loadZ, -sway * 0.025);
    for (const off of [-3, 3])
      line(
        [
          [reach + off, boomY],
          [hookX + off, hookY - 11],
        ],
        '#283842',
        1.9,
      );
    dot(reach, boomY, 9.4, 9.4, '#ba770c');
    dot(reach - 1, boomY - 1, 8.3, 8.3, '#ffcf1f');
    dot(reach, boomY, 4, 4, '#60492d');
    ctx.save();
    ctx.translate(hookX, hookY);
    draw('M-7 -18 L7 -18 L7 -10 L3 -6 L-3 -6 L-7 -10Z', '#263648');
    line(
      [
        [-5, -12],
        [-1, -16],
      ],
      '#ffcb21',
      3,
    );
    line(
      [
        [0, -9],
        [5, -14],
      ],
      '#ffcb21',
      3,
    );
    draw('M0 -7 V-4 Q-5 0 0 1 Q4 1 4 -2', '#25333b', 2.6);
    ctx.restore();
  }
  // Restore the near side of the bridge above the ferry, including its cables.
  const crossing = new Path2D(
    [
      'M524 599L572 584L684 377L689 354L699 377L763 447L830 312L843 311L966 407L954 453Q842 472 718 537L708 547V555H723V568H657V555H673V550Q605 582 581 627Z',
      'M704 496 L851 438 L872 467 L872 483 L883 485 L881 495 L850 500 L802 488 L803 481 L716 524 Z',
      'M1206 564Q1320 478 1415 505V710H1206Z M984 556Q1095 491 1200 526V712H984Z',
    ].join(' '),
  );
  const riverEdge = new Path2D(
    'M12 422 Q45 488 384 472 L677 463 L790 430 L963 468 Q1453 491 1524 427 L1510 592 Q1400 480 842 581 Q637 611 528 585 Q397 559 241 547 Q46 542 16 623Z',
  );
  function ferry(t, express) {
    const p = wrap(t / cycle + (express ? 0.87 : 0.292), 1);
    const x = (wide ? 1130 : 7) + (wide ? 380 : 1522) * (express ? 1 - p : p);
    const y = wide ? (express ? 458 : 504) + 3 * sin(t * PI) :
      express ? 485 + 5 * sin(x / 405) : 516 + 13 * sin(x / 297);
    const step = t * TAU;
    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha = ease(p * 12) * ease((1 - p) * 12);
    ctx.scale(express ? -0.59 : 0.96, express ? 0.42 : 0.9);
    for (let side of [-1, 1]) {
      for (let j = 0; j < 3; j++) {
        const u = wrap(t / 2 + j / 3, 1);
        ctx.save();
        ctx.globalAlpha *= 0.85 * sin(u * PI);
        const a = -25 - 115 * u,
          b = side * (3 + 11 * u);
        draw('M' + a + ' ' + b + ' q23 ' + -side * 4 + ' 48 ' + -side * 4.6, '#e1fffb', 2.5);
        dot(a + 18, b + 3, 11, 1.2, '#9af3f7');
        ctx.restore();
      }
    }
    draw('M-118 3 Q-50 -10 45 -4 L38 2 Q-14 0 -118 8Z', '#7bded999');
    draw('M-55 8 Q-28 4 6 7 T50 4 Q17 17 -55 8Z', '#04517085');
    for (let i = 0; i < 5; i++)
      dot(-25 + i * 13, 9 + sin(step + i) * 3, 11, 1.8, i % 2 ? '#fff6cc8f' : '#2c73948a');
    ctx.translate(0, 1.55 * sin(step / 2));
    ctx.rotate(0.022 * sin(step));
    const paint = express ? '#006b91' : '#137d82';
    poly(
      [
        [-56, -12],
        [30, -13],
        [63, -18],
        [47, -1],
        [-42, 4],
      ],
      '#183048',
    );
    poly(
      [
        [-57, -14],
        [31, -14],
        [63, -18],
        [50, -5],
        [-50, 0],
      ],
      paint,
    );
    poly(
      [
        [-57, -14],
        [-42, -21],
        [46, -20],
        [63, -18],
        [32, -12],
      ],
      '#eef6dc',
    );
    line(
      [
        [-54, -10],
        [31, -12],
        [60, -16],
      ],
      '#fff7e6',
      3,
    );
    poly(
      [
        [-41, -14],
        [-38, -30],
        [22, -31],
        [34, -14],
      ],
      '#fdf9e9',
    );
    for (let j = 0; j < 6; j++) {
      const v = -36 + 10 * j;
      poly(
        [
          [v, -18],
          [v + 8, -18],
          [v + 7, -28],
          [v, -28],
        ],
        night ? '#ffca76' : '#1c5468',
      );
    }
    poly(
      [
        [24, -27],
        [31, -17],
        [26, -17],
        [22, -27],
      ],
      '#296880',
    );
    poly(
      [
        [-44, -30],
        [-34, -36],
        [28, -36],
        [36, -32],
        [25, -29],
      ],
      express ? '#58cfde' : '#ffbc38',
    );
    line(
      [
        [-44, -30],
        [25, -30],
        [36, -32],
      ],
      paint,
      3.2,
    );
    line(
      [
        [-13, -35],
        [-13, -43],
      ],
      '#1d4253',
      2,
    );
    line(
      [
        [-13, -43],
        [-27, -41 + sin(step)],
      ],
      '#ffbd3b',
      3.6,
    );
    if (night) {
      light(49, -17, 9);
      light(-13, -43, 7, '#ff8354');
    }
    draw('M-53 2 Q37 7 56 -3', '#e9ffff', 2.8);
    ctx.restore();
  }
  function water(t) {
    ctx.save();
    ctx.clip(riverEdge);
    for (let i = 0; i < 92; i++) {
      const p = wrap(t / 3 + i * 0.081, 1),
        x = 31 + ((i * 233) % 1455) + p * 27,
        y = 456 + ((i * 47) % 122) + sin(t * PI + i) * 2;
      ctx.save();
      ctx.globalAlpha = 0.56 * sin(p * PI);
      dot(x, y, 3 + (i % 10), 1.5, night && i % 3 ? '#ffde8a' : '#f6ffff');
      dot(x + 7, y + 4, 3, 1, '#dafbff');
      ctx.restore();
    }
    ctx.restore();
    ferry(t, true);
    ferry(t, false);
    ctx.save();
    ctx.clip(crossing);
    ctx.clearRect(0, 0, 1536, 1024);
    ctx.restore();
  }

  // The illustrated base includes the towers and the complete hillside.
  // Draw only the blades and the hub at each tower's pivot.
  const rotors = [
    [1238, 155, 57, 1.38, 4],
    [1345, 188, 50, 1.12, 5],
  ];
  function wind(t) {
    for (const [x, y, r, a, turns] of rotors) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(0.96, 1);
      ctx.rotate(a + (t * turns * TAU) / cycle);
      for (let i = 0; i < 3; i++) {
        ctx.rotate(TAU / 3);
        poly(
          [
            [1, -2],
            [r * 0.28, -5],
            [r, -0.6],
            [r, 0.9],
            [r * 0.21, 3],
            [1, 1],
          ],
          night ? '#84c1c9' : '#145164',
        );
        poly(
          [
            [1, -2],
            [r * 0.28, -5],
            [r, -0.6],
            [r * 0.28, 1],
            [1, 1],
          ],
          night ? '#eefffa' : '#40b5b6',
        );
      }
      dot(0, 0, 8, 8, '#145164');
      dot(-1, -1, 6.7, 6.7, '#fffef0');
      dot(-1, -1, 2.9, 2.9, '#fdba48');
      ctx.restore();
    }
  }
  const glassRoofs = new Path2D(
    'M1004 590Q1090 550 1130 565V700H1004Z M1266 601Q1346 544 1393 565V699H1266Z',
  );
  function officeGlass(t) {
    ctx.save();
    ctx.clip(glassRoofs);
    const x = 799 + wrap(t / 8 + 0.41, 1) * 850;
    ctx.fillStyle = gradient(x, 460, x + 116, 501, '#fff0', '#dcf9ff99', '#fff0');
    ctx.fillRect(995, 545, 410, 165);
    ctx.restore();
  }
  function steam(t) {
    for (const [x0, y0, shift] of [
      [1103, 176, 0],
      [1137, 176, 0.43],
    ]) {
      for (let i = 0; i < 6; i++) {
        const p = wrap(t / 4 + i / 6 + shift, 1),
          r = 4 + 19 * p;
        const x = x0 + p * p * 35 + sin(TAU * p + shift) * 3,
          y = y0 - 4 - 81 * p;
        const g = ctx.createRadialGradient(x, y, 1, x, y, r);
        g.addColorStop(0, 'rgba(255,255,255,' + (1 - p) * 0.54 + ')');
        g.addColorStop(1, '#ffffff00');
        dot(x, y, r, r, g);
      }
    }
  }
  function birds(t) {
    for (let i = 0; i < 3; i++) {
      const p = wrap(t / 12 + i * 0.033 + 0.16, 1);
      const x = 287 + 851 * p,
        y = 112 - 81 * sin(p * PI) + (i === 1 ? 12 : -i * 4) + 7 * sin(4 * PI * p);
      const wing = 3 + sin(36 * TAU * p + i) * 5 * (0.5 + 0.5 * cos(6 * TAU * p));
      ctx.save();
      ctx.translate(x, y);
      ctx.globalAlpha = 0.8 * ease(p * 8) * ease((1 - p) * 8);
      draw('M-14 ' + -wing + ' Q-6 -5 0 2 Q6 -5 14 ' + -wing, night ? '#b5deea' : '#31687a', 2.7);
      ctx.restore();
    }
  }
  // Light the actual lamp heads, skylights and bridge tips on the vector map.
  const lamps = [
    [225, 780],
    [418, 782],
    [860, 715],
    [1143, 725],
    [690, 356],
    [838, 291],
  ];
  function evening(t) {
    for (const [x, y] of lamps) light(x, y, 15);
    for (const [x, y] of [
      [140, 165],
      [423, 198],
      [1103, 176],
      [1137, 176],
    ]) {
      light(x, y, 10, '#ff915a', 0.25 + 0.72 * Math.pow(0.5 + 0.5 * cos(PI * t + x), 3));
    }
    cityLights(t);
  }
  function cityLights(t) {
    for (const [x, y, cols, rows] of [
      [497, 214, 3, 2],
      [605, 199, 4, 6],
      [705, 217, 3, 5],
      [748, 101, 2, 4],
      [765, 182, 2, 8],
      [845, 226, 3, 4],
      [932, 202, 3, 4],
    ]) {
      for (let i = 0; i < cols; i++)
        for (let j = 0; j < rows; j++) {
          const n = sin(72 * i + 31 * j + x);
          if (n < 0.06) continue;
          ctx.save();
          ctx.globalAlpha = 0.72 + 0.16 * cos((t * PI) / 3 + x + n * 24);
          ctx.fillStyle = n > 0.67 ? '#ffdb8f' : '#92e4e0';
          ctx.fillRect(x + i * 11, y + j * 11, 5, 6);
          ctx.restore();
        }
    }
  }
  function lift(t) {
    ctx.save();
    ctx.translate(206, 335);
    ctx.scale(0.99, 0.99);
    ctx.translate(-1068, -272);
    crane(wrap(t + 1.76, cycle));
    ctx.restore();
  }

  // ตัวมกรใช้หน่วยพิกัดเดียวกับแผนที่ จุดกำเนิดอยู่บนพื้นระหว่างรองเท้า
  // วาดแยกศีรษะ แขน ขา และเครื่องมือ เพื่อให้แต่ละอาชีพมีท่าทางของตัวเอง
  const ink = '#122b42', skin = '#ffcb94', white = '#fffefa';
  // Only the static outlines are cached. Limb positions change on every frame.
  const paths = new Map();
  function shape(d, fill, stroke = ink, width = 2.6) {
    if (!paths.has(d)) paths.set(d, new Path2D(d));
    const p = paths.get(d);
    if (fill) draw(p, fill);
    if (stroke) draw(p, stroke, width);
  }
  function limb(points, color, size) {
    line(points, ink, size + 4);
    line(points, color, size);
  }
  function hand(x, y) {
    dot(x, y, 6.4, 6.5, ink);
    dot(x, y, 4.4, 4.5, skin);
  }
  function head(job, t, working) {
    const helmet = job === 1 || job === 2;
    const glance = working && job !== 1;
    ctx.save();
    ctx.translate(1, -85);
    ctx.rotate(working ? (glance ? .085 : -.13) + .045 * sin(3.1*t) : .025);
    // Side part, tortoiseshell glasses and smile shared by all outfits.
    shape('M-27 3Q-39-37-5-39Q32-43 28 1L23 12H-20Z', '#172036');
    shape('M-23 0C-34-9-34 12-22 11Q-16 23 2 24Q24 23 27 8L26-12Q15-28-5-24Q-23-24-23 0Z', skin);
    shape('M-24 5L-29-10Q-35-34-9-37Q18-43 27-21L29-10Q18-12 9-22L13-15Q0-17-7-26Q-13-17-20-14Z', '#172036');
    shape('M-25-16Q-22-33 0-34Q-19-29-18-19L-12-26Q-13-18-25-16Z', '#3b4860', null);
    shape('M-4-33Q13-35 22-20Q11-29-4-33Z', '#39465a', null);
    if (helmet) {
      const shell = job === 1 ? '#ffbd24' : white;
      const shade = job === 1 ? '#e68612' : '#aeced7';
      shape('M-30-14Q-29-42-4-43Q22-45 29-20L27-15Z', shell);
      shape('M-27-16Q-27-34-15-36L-19-24L16-24L25-17Z', shade, null);
      shape('M-5-42Q-1-48 8-44L12-25H2Z', shell, ink, 2);
      shape('M-32-20Q-1-26 31-21L37-16Q34-12-1-13L-31-12Q-36-14-32-20Z', shell);
      line([[-25,-17],[-8,-19],[22,-18]],white,2.3);
    }
    for (const x of [-8, 16]) {
      dot(x, 10, 5.5, 2.8, '#f49472');
      dot(x, 1, 10, 7.6, '#ffdeba');
      const eye = glance ? 4 : job === 1 && working ? -1 : 1;
      if (wrap(t,3.5) > 3.35) line([[x-2,eye],[x+3,eye]],ink,2);
      else {
        dot(x+1, eye, 2.9, 3.9, '#161529');
        dot(x+2, eye-1.5, .95, .95, white);
      }
    }
    shape('M-18-4Q-9-8 1-4Q3 9-7 9Q-18 9-18-4ZM7-4Q17-8 26-4Q26 9 16 9Q6 9 7-4ZM1 0Q4-2 7 0M-18-2L-25-4',null,'#172032',2.4);
    shape('M-16-9Q-10-13-4-10M10-10Q15-13 22-10',null,ink,2.4);
    shape('M-3 13Q4 16 11 12Q5 23-3 13Z','#d56452','#903a32',1.5);
    ctx.restore();
  }

  function uniform(job) {
    const shirt = ['#84d9fa', '#f8772b', '#c1e83c', '#29456b'][job];
    shape('M-17-53Q-14-63 0-64Q14-63 17-53L19-26Q1-22-18-26Z',shirt);
    if (job === 0) {
      shape('M-12-60L0-51L11-60L9-52L1-48L-8-51Z','#155387',null);
      line([[0,-52],[0,-43]],ink,2);
      line([[-9,-47],[-9,-39]],'#067969',3.6);
      line([[-13,-43],[-5,-43]],'#067969',3.6);
    } else if (job === 3) {
      shape('M-8-61L1-33L9-60Z','#101f32',null);
      shape('M-12-58L-7-55L-11-50L1-33L-6-59M11-57L8-53L11-50L1-34L7-58','#547198',null);
      shape('M6-46Q7-54 16-52Q15-44 6-46','#85f1a8',null);
    } else {
      shape('M-9-61L0-41L9-61Z',ink,null);
      line([[-10,-54],[-11,-32]],white,4);
      line([[11,-54],[12,-32]],white,4);
      line([[-16,-34],[16,-34]],white,4.5);
      line([[0,-43],[0,-25]],ink,2);
    }
  }

  // A lifted heel and a bending knee on the swing leg keep the other foot planted.
  function leg(side, phase, walking, boots) {
    const a = phase + (side < 0 ? PI : 0);
    const lift = walking ? Math.max(0, -sin(a)) : 0;
    const x = walking ? 15*cos(a) : side*9;
    const y = -5 - 9*lift;
    limb([[side*6,-28],[x*.5+side*3+lift*8,-17-lift*4],[x,y]],side<0?'#1d3048':'#354f71',9);
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(lift*.38);
    shape('M-6-3Q-1-7 4-4L10 0L10 4H-6Z',boots?'#754427':white,ink,2.5);
    line([[-5,3],[9,3]],boots?'#dd9655':'#9dcadd',1.8);
    ctx.restore();
  }

  const sleeves = ['#84d9fa', '#213d5b', '#1a4461', '#29456b'];
  function arms(job, t, walking, phase) {
    const arm = (points) => limb(points, sleeves[job], 9.5);
    if (walking) {
      const swing = 17*cos(phase);
      const y = -32 - 5*abs(cos(phase));
      arm([[-13,-52],[-14-swing*.6,-41],[-7-swing,y]]);
      hand(-7-swing,y);
    } else if (job === 1) {
      // Signal a lift with one arm and hold the radio in the other.
      const y = -64 + 9*sin(t*3);
      arm([[15,-52],[26,-51],[36,y]]);
      hand(37,y);
      limb([[37,y],[42,y-8]],skin,4);
      line([[-22,-54],[-27,-68]],ink,3);
      shape('M-24-57H-10V-35H-24Z','#345968');
      line([[-21,-52],[-13,-52]],'#ffe569',3);
      arm([[-16,-51],[-24,-37],[-16,-43]]);
      hand(-15,-43);
    } else if (job === 3) {
      // Type on the keyboard. The display faces Makorn.
      arm([[16,-50],[22,-33],[32,-30]]);
      hand(32,-30);
      arm([[-14,-49],[-16,-33],[1,-35+sin(9*t)*3]]);
      hand(4,-35+sin(9*t)*3);
      shape('M-6-30H38V-24H0Z','#b9dbe5');
      shape('M12-30L16-53H45L39-30Z','#dff4fc');
      shape('M23-37L24-42H27L26-37ZM28-37L30-46H33L31-37ZM34-37L36-49H39L37-37Z','#0b837b',null);
    } else {
      const tablet = job === 2;
      arm([[15,-50],[23,-41],[27,-32]]);
      shape('M0-29L9-53L37-54L29-28Z',tablet?'#296482':'#ae6740');
      if (tablet) {
        shape('M14-36Q12-47 26-47Q26-36 14-36Z','#a0ec82',null);
        line([[13,-36],[21,-42]],'#12745f',1.6);
      } else {
        shape('M4-32L11-50L33-51L27-31Z','#fffcdf',null);
        line([[17,-50],[25,-50]],ink,4);
        for (let j=0; j<3; j++) line([[12-j,-45+j*5],[26-j,-45+j*5]],'#6899ac',1.8);
      }
      hand(28,-31);
      const x = 4 + 5*sin(t*4), y = -40 + 2.5*sin(8*t);
      arm([[-15,-51],[-17,-35],[x,y]]);
      limb([[x-10,y-11],[x+8,y+2]],tablet?white:'#ffd64c',2.3);
      hand(x,y);
    }
  }

  function drawMakorn(p, pose, t) {
    const { job, walking, direction, age } = pose;
    const size = wide ? 1.16 : 1.39;
    const step = p.stride * direction;
    const facing = walking ? (p.backwards ? -direction : direction) : (job === 1 || job === 3 ? -1 : 1);
    const change = !walking && age < .52 ? sin(PI*age/.52) : 0;
    const bounce = walking ? 2.6*abs(sin(step)) : 1.1*sin(t*3);
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.scale(facing*size, size);
    dot(0,0,25,5,night?'#01142291':'#104b5f47');
    ctx.translate(0,-change*5);
    leg(-1,step,walking,job===1 || job===2);
    leg(1,step,walking,job===1 || job===2);
    ctx.translate(0,-bounce);
    if (walking) {
      // The far arm swings behind the torso and opposite the near arm.
      const swing = 17*cos(step);
      limb([[11,-52],[12+swing*.65,-41],[15+swing,-36]],sleeves[job],9.5);
      hand(15+swing,-36);
    }
    uniform(job);
    arms(job,t,walking,step);
    head(job,t,!walking);
    if (change > 0) {
      ctx.globalAlpha = change;
      for (const [x,y,r] of [[-39,-76,8],[41,-99,7],[-28,-116,5]]) {
        ctx.save();
        ctx.translate(x,y-10*age);
        ctx.scale(r*change,r*change);
        shape('M0-1Q0 0 1 0Q0 0 0 1Q0 0-1 0Q0 0 0-1','#ffe46b',white,.18);
        ctx.restore();
      }
    }
    ctx.restore();
  }

  // A pavement offset from the upper lane on desktop. On the island the footpath
  // uses the same crossing on both trips, branching at each end of the bridge.
  function walkingPath(road) {
    if (wide) {
      const pavement = route([-90,407], road, 34, true);
      const stops = [.194, .352, .675, .796];
      return (part, fraction) => pavement(mix(stops[part], stops[part+1], fraction));
    }
    const ramp = [525, 704], landing = [941, 401];
    const bridge = [
      [525, 577, 594, 526, 695, 483],
      [776, 447, 865, 416, ...landing],
    ];
    const northBank = [
      [812, 417, 683, 408, 612, 399],
    ];
    const reverse = (origin, curves) => curves.map(([x1,y1,x2,y2],i) =>
      [x2,y2,x1,y1,...(i ? curves[i-1].slice(-2) : origin)]).reverse();
    const lanes = [
      route([337,816], [[461,818,498,746,...ramp], ...bridge, ...northBank], 0, true),
      route([612,399], [[767,382,976,410,1163,377]], 0, true),
      route([1163,377], [[1060,372,998,379,...landing], ...reverse(ramp,bridge),
        [552,797,699,764,829,756], [946,734,967,706,1030,743]], 0, true),
    ];
    return (part, fraction) => lanes[part](fraction);
  }
  function walker(road) {
    const at = walkingPath(road);
    return (pose, seconds) => {
      if (!pose) return;
      const part = Math.min(2, Math.floor(pose.position));
      const p = at(part, pose.position - part);
      p.backwards = cos(p.yaw) < 0;
      // Cap the cadence for a long jump requested by the visitor.
      p.stride = pose.fast ? seconds * PI * 4.5 : p.distance * PI / (wide ? 41 : 59);
      drawMakorn(p, pose, seconds);
    };
  }

  // Desktop panorama. The lane coordinates follow #highway in wavePanorama.svg.
  function riverfront() {
    const road = [
      [220, 380, 328, 500, 690, 438],
      [1052, 376, 1095, 346, 1320, 346],
      [1545, 346, 1588, 376, 1950, 438],
      [2312, 500, 2420, 380, 2730, 407],
    ];
    const walk = walker(road);
    const outbound = route([-90, 407], road, 12);
    const inbound = route([-90, 407], road, -12);
    const gold = ['#ffb619', '#de7408', '#ffed86'];
    const teal = ['#008298', '#066476', '#8fe5e6'];
    const mint = ['#50b69e', '#126f77', '#c9ec98'];
    const navy = ['#23619e', '#113f6a', '#b8e3ff'];
    const lamps = [[309, 369], [609, 365], [2059, 380], [2294, 366], [1188, 125], [1452, 125]];
    function at(x, y, draw, t) {
      ctx.save();
      ctx.translate(x, y);
      draw(t);
      ctx.restore();
    }
    return (seconds, pose) => {
      const t = wrap(seconds, cycle);
      const phase = t / cycle;
      ctx.clearRect(0, 0, 2640, 576);
      for (let i = 0; i < 44; i++) {
        const p = wrap(t / 3 + i * 0.081, 1);
        const x = 1080 + ((i * 139) % 465) + p * 20;
        const y = 448 + ((i * 31) % 94) - 0.0012 * (x - 1320) ** 2;
        if (y < 437) continue;
        ctx.globalAlpha = 0.68 * sin(p * PI);
        dot(x, y, 3 + (i % 9), 1.7, night && i % 3 ? '#ffde8a' : '#f6ffff');
      }
      ctx.globalAlpha = 1;
      ferry(t, true);
      ferry(t, false);
      at(1066, -358, officeGlass, t);
      at(615, -18, wind, t);
      at(615, -18, steam, t);
      at(630, 2, birds, t);
      at(575, -26, lift, t);
      if (night) {
        lamps.forEach(([x, y]) => light(x, y, 17));
        at(543, 0, cityLights, t);
      }
      vehicle(outbound(wrap(phase + 0.15, 1)), true, 1, navy);
      vehicle(outbound(wrap(phase + 0.5, 1)), false, 1.07, gold);
      vehicle(outbound(wrap(phase + 0.81, 1)), false, 1.05, teal);
      vehicle(inbound(wrap(phase + 0.07, 1)), true, 1.02, teal);
      vehicle(inbound(wrap(phase + 0.36, 1)), false, 1.06, mint);
      vehicle(inbound(wrap(phase + 0.68, 1)), false, 1.06, gold);
      walk(pose, seconds);
    };
  }
  if (wide) return riverfront();

  const walk = walker();
  return (seconds, pose) => {
    const t = wrap(seconds, cycle);
    ctx.clearRect(0, 0, 1536, 1024);
    water(t);
    traffic(t);
    lift(t);
    wind(t);
    officeGlass(t);
    steam(t);
    birds(t);
    if (night) evening(t);
    walk(pose, seconds);
  };
}

// Automatic tour, then stay with the chapter chosen by the visitor.
// Closing the chapter resumes walking without reopening any text panels.
function careerWalk(onArrival) {
  const state = { position: 0, job: 0, direction: 1, walking: false, age: .6 };
  let pinned = false, target = 0, speed = 0;
  function go(index, manual, instant) {
    pinned = manual;
    target = index;
    const gap = target - state.position;
    if (!gap || instant) {
      Object.assign(state,{position: index, job: index, walking: false, age: .6});
      return;
    }
    state.direction = Math.sign(gap);
    state.walking = true;
    const duration = manual
      ? Math.min(4.2, 2.35 * Math.abs(gap))
      : [4.2, 5.6, 4.2][Math.min(index, state.job)];
    state.fast = manual;
    speed = Math.abs(gap) / duration;
  }
  function advance(dt) {
    if (!state.walking) {
      state.age += dt;
      if (pinned || state.age < 4) return;
      if (state.job === 3) state.direction = -1;
      if (state.job === 0) state.direction = 1;
      go(state.job + state.direction, false, false);
    }
    if (Math.abs(target - state.position) > dt * speed) {
      state.position += dt * speed * state.direction;
    } else {
      Object.assign(state,{position: target, job: target, walking: false, age: 0});
      if (!pinned) onArrival(target);
    }
  }
  return {
    state, advance,
    choose(index, instant) {
      if (index < 0) pinned = false;
      else go(index, true, instant);
    },
  };
}

// Suspend the independent scene clock when it is not visible. Resuming never
// jumps through the time spent on another page or with the controls paused.
function animateIsland(map, motion, signal, onArrival) {
  const tour = careerWalk(onArrival);
  const canvas = $('.island-motion', map),
    control = $('.motion-toggle', map);
  const ctx = canvas.getContext('2d');
  if (!ctx || typeof Path2D === 'undefined') return;
  let renderFrame,
    request = 0,
    last = null,
    elapsed = 0,
    visible = false;
  let playing = !motion.matches && !read('islandPaused', false);
  const canPlay = () => playing && visible && !document.hidden && !signal.aborted;
  function frame(now) {
    if (!canPlay()) return;
    if (last === null) last = now;
    if (now - last >= 1000 / 30 - 1) {
      const dt = Math.min(100, now - last) * 0.001;
      elapsed += dt;
      tour.advance(dt);
      renderFrame(elapsed, tour.state);
      last = now;
    }
    request = requestAnimationFrame(frame);
  }
  function sync() {
    cancelAnimationFrame(request);
    last = null;
    if (canPlay()) request = requestAnimationFrame(frame);
    control.title = playing ? 'หยุดภาพเคลื่อนไหวในเมือง' : 'เล่นภาพเคลื่อนไหวในเมือง';
    control.setAttribute('aria-label', control.title);
  }
  const panorama = matchMedia($('source', map).media);
  panorama.addEventListener('change', paint, { signal });
  function paint() {
    const wide = panorama.matches;
    canvas.width = wide ? 2640 : 1536;
    canvas.height = wide ? 576 : 1024;
    renderFrame = islandScene(ctx, getComputedStyle(map).getPropertyValue('--sky').trim(), wide);
    renderFrame(elapsed, tour.state);
  }
  paint();
  control.hidden = false;
  control.addEventListener(
    'click',
    () => {
      playing = !playing;
      write('islandPaused', !playing);
      sync();
    },
    { signal },
  );
  const observer = new IntersectionObserver((entries) => {
    visible = entries[entries.length - 1].isIntersecting;
    sync();
  });
  observer.observe(map);
  const theme = new MutationObserver(paint);
  theme.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  document.addEventListener('visibilitychange', sync, { signal });
  motion.addEventListener(
    'change',
    () => {
      playing = !motion.matches && !read('islandPaused', false);
      sync();
    },
    { signal },
  );
  signal.addEventListener(
    'abort',
    () => {
      observer.disconnect();
      theme.disconnect();
      cancelAnimationFrame(request);
    },
    { once: true },
  );
  sync();
  return (index, instant) => {
    tour.choose(index, instant || !playing);
    renderFrame(elapsed, tour.state);
  };
}
