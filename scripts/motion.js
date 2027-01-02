// การเคลื่อนไหวของเมืองในเส้นทางอาชีพ
// A deterministic miniature scene, shared by the offline page and the movie export.
// Mobile and movie exports use the island. Wide screens use the riverfront.
function islandScene(ctx, sky = '#f0fbff', wide = false, guide = null) {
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
    // Perspective shortens steps up and down the ramps.
    const projection = walking ? .58 : slope;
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
  const rotors = wide ? [
    [1238, 155, 57, 1.38, 4],
    [1345, 188, 50, 1.12, 5],
  ] : [
    [1189, 155, 42, 1.38, 4],
    [1274, 188, 39, 1.12, 5],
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
      [1087, 517],
      [1121, 517],
    ]) {
      light(x, y, 10, '#ff915a', 0.25 + 0.72 * Math.pow(0.5 + 0.5 * cos(PI * t + x), 3));
    }
    cityLights(t);
  }
  function cityLights(t) {
    const opacity = ctx.globalAlpha;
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
          ctx.globalAlpha = opacity * (0.72 + 0.16 * cos((t * PI) / 3 + x + n * 24));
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

  // ใช้ภาพมกรโบกมือและจุดขยับชุดเดียวกับผู้ช่วยที่มุมเว็บ (210 × 432)
  // ชุดและเครื่องมือวาดทับในพิกัดของภาพ เท้าสัมผัสทางเดินที่ (127, 424)
  const ink = '#0d1227', white = '#fffefa';
  const parts = new Map();
  function outline(d) {
    if (!parts.has(d)) parts.set(d, new Path2D(d));
    return parts.get(d);
  }
  function shape(d, fill, stroke = ink, width = 4) {
    const path = outline(d);
    if (fill) draw(path, fill);
    if (stroke) draw(path, stroke, width);
  }
  function layer(mask) {
    ctx.save();
    ctx.clip(outline(mask));
    ctx.drawImage(guide.art, 0, 0, guide.rig.width, 432);
    ctx.restore();
  }
  function turn(x, y, radians) {
    ctx.translate(x, y);
    ctx.rotate(radians);
    ctx.translate(-x, -y);
  }
  function hardHat(safety) {
    const gloss = safety ? '#fff4a5' : white;
    const base = safety ? '#ffbf22' : '#f3f7ff';
    const shadow = safety ? '#df790c' : '#9db6cf';
    shape('M47 70Q48 5 119 1Q192 -1 199 66Z', gradient(124,5,122,72,gloss,base,shadow));
    shape('M109 51L111 4Q111 -5 134 -4L142 50', base, ink, 3);
    shape('M62 54Q71 23 94 18Q79 38 80 53Z', gloss, null);
    shape('M45 60Q119 47 199 56L215 68Q216 75 192 74Q135 68 50 79Q40 78 45 60Z',
      gradient(120,54,120,77,gloss,base,shadow));
  }
  // ลำดับตรงกับหมุดใน home.js ใช้บทบาทเดียวกันทั้งตอนเดินและตอนทำงาน
  const role = { health: 0, safety: 1, business: 2, verifier: 3 };
  function portrait(job, time, walking) {
    const { head, eyes, neck } = guide.rig;
    ctx.save();
    const nod = walking ? 0 : (job === role.safety ? -.07 : .075) + .024 * sin(time * 3);
    turn(...neck, nod);
    layer(head);
    if (wrap(time, 3.5) > 3.36) {
      for (const [x, y, angle] of eyes) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(angle * PI / 180);
        shape('M-14 3Q-12-8 0-8T14 3Q13 7 0 7T-14 3', '#ffc58f', null);
        shape('M-11 0Q0 7 11 0', null, '#40241f', 3);
        ctx.restore();
      }
    }
    if (job === role.safety || job === role.verifier) hardHat(job === role.safety);
    ctx.restore();
  }

  function trousers(job) {
    const shoe = (side) => {
      if (job !== role.safety && job !== role.verifier) return;
      ctx.save();
      ctx.translate(side < 0 ? 103 : 153, 391);
      ctx.scale(side, 1);
      shape('M-21-8H17L23 4Q35 8 34 26H-22Z',
        gradient(0,-7,0,27,'#643b2a','#a26843','#61372b'));
      shape('M-23 23H35V32H-23Z','#393748');
      line([[8,2],[18,2]],'#ffda92',3);
      line([[12,10],[23,10]],'#ffda92',3);
      ctx.restore();
    };
    layer('M77 278H174L172 336L210 354V432H50V355L80 328Z');
    shoe(-1);
    shoe(1);
  }
  function uniform(job) {
    if (job === role.business) {
      layer('M78 174L110 157H146L176 175L181 228L175 298L154 305H60L78 222Z');
      return;
    }
    const polo = job === role.health;
    const colors = polo ? ['#459ccc','#9edff7','#5eaad5'] :
      job === role.safety ? ['#ca4f17','#ffa43a','#ec6521'] : ['#76a723','#d5ed47','#91be28'];
    shape('M79 174L109 160H146L177 174L185 300Q136 314 69 300Z',
      gradient(70,219,185,219,...colors));
    shape('M104 161H151L129 196Z','#ffba86',ink,3);
    if (polo) {
      shape('M107 158L129 186L111 198L91 170ZM147 158L129 186L143 198L162 168Z','#203960');
      line([[129,188],[129,224]],'#29638a',4);
      shape('M151 205H159V213H167V221H159V229H151V221H143V213H151Z','#087a72',null);
    } else {
      shape('M99 165L128 186L154 165L129 243Z','#192540');
      line([[92,179],[94,247],[162,247],[162,179]],'#f4f5e6',11);
      line([[129,242],[129,305]],ink,3);
      line([[74,286],[181,286]],'#f5f5ef',10);
    }
  }

  function sleeve(job, points) {
    line(points, ink, 42);
    line(points, job === role.health ? '#539bc3' : '#1a213b', 34);
    line(points, job === role.health ? '#94d9f7' : '#2a3255', 25);
  }
  function hand(x, y, angle = 0) {
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(angle);
    shape('M-14-11Q-8-20 6-15Q21-12 15-1Q20 11 9 16Q-2 21-13 12Q-19 5-14-11Z',
      gradient(0,-14,0,16,'#ffdcad','#ffbf86','#dd8354'),ink,3.5);
    line([[14,-4],[3,-3]],'#a65632',2.5);
    line([[13,5],[4,6]],'#a65632',2.5);
    ctx.restore();
  }
  function arms(job, t) {
    if (job === role.safety) {
      // ส่งสัญญาณให้ทีมยกของด้วยมือข้างเดียวกับที่โบกทักทาย
      sleeve(job, [[82,195],[52,211]]);
      ctx.save();
      turn(...guide.rig.elbow, .15 * sin(3*t));
      layer(guide.rig.gesture);
      ctx.restore();
      sleeve(job, [[173,194],[194,253],[162,238]]);
      line([[168,210],[178,178]],ink,7);
      shape('M140 204H177V259H140Z','#334365');
      line([[148,215],[167,215]],'#ffda69',6);
      hand(168,245,2.8);
    } else if (job === role.business) {
      sleeve(job, [[182,205],[197,250],[173,268]]);
      sleeve(job, [[80,194],[64,255],[114,258]]);
      hand(119,257+6*sin(9*t));
      shape('M91 269H241L233 282H103Z','#a4b4cd');
      shape('M135 269L149 212H244L231 269Z',gradient(150,200,239,269,white,'#a5c4d2'));
      shape('M168 255L171 240H180L177 255ZM184 255L189 232H198L193 255ZM200 255L207 222H216L209 255Z','#097d76',null);
    } else {
      const tablet = job === role.verifier;
      sleeve(job, [[173,194],[196,234],[202,266]]);
      shape(tablet ? 'M126 275L151 209L229 212L202 279Z' : 'M111 277L141 202L230 205L202 282Z',tablet?'#284459':'#a4673b');
      if (tablet) {
        shape('M151 254Q149 221 198 224Q190 263 151 254Z','#b4ea81',null);
        line([[149,257],[179,237]],'#16816b',4);
      } else {
        shape('M122 270L146 210L218 212L196 274Z','#fffcf3',null);
        line([[169,207],[192,208]],'#33425b',10);
        for (let j=0;j<3;j++) line([[151-j*5,228+j*13],[202-j*5,230+j*13]],'#81a2af',4);
      }
      hand(205,264,2.95);
      const x = 131+13*sin(t*4), y = 246+6*sin(t*8);
      sleeve(job, [[79,198],[63,265],[x-11,y+4]]);
      line([[x-27,y-36],[x+25,y+4]],ink,12);
      line([[x-27,y-36],[x+20,y]],tablet?white:'#ffbd32',6);
      hand(x,y);
    }
  }

  // มุมด้านข้างใช้เส้นผม แว่น และสีเดียวกับตัวโบกมือ หันตามแนวทางเดิน
  // down คือส่วนของทิศเดินที่หันเข้าหาผู้ชม (-1 หันหลัง, +1 หันหน้า)
  function walkingHead(job, down, time, pitch) {
    ctx.save();
    turn(127, 161, pitch);
    const hair = gradient(101, 8, 117, 142, '#343544', '#12131c', '#060914');
    const skin = gradient(118, 51, 122, 174, '#dc8a58', '#ffcd96', '#ffcf9b', '#ee986c');
    if (down < -.76) {
      shape('M60 114C36 62 60 9 121 6C191 1 212 70 185 116L168 144Q126 169 80 142Z', hair);
      shape('M62 91Q38 91 56 125Q62 133 75 132M185 87Q211 87 196 119Q190 130 181 130',skin,ink,3);
      shape('M76 112Q87 143 103 146L106 137Q118 150 156 142Q161 137 176 116L165 150Q124 162 88 151Z','#090b16',null);
      shape('M63 69Q68 18 122 19Q83 27 63 69M93 25Q165 4 183 64Q152 20 93 25','#484959',null);
    } else {
      // Profile: the ear and the temple of the glasses sit behind the near eye.
      shape('M60 111Q34 53 69 29Q93 3 124 6Q186 1 198 64L184 107L109 151L80 139Z',hair);
      shape('M107 151L99 95L120 39L184 56Q195 67 191 98L202 111Q204 116 192 119Q189 160 152 164Q126 166 107 151Z',skin,'#361e23',3.7);
      shape('M56 93Q44 36 91 21Q132-14 178 25Q197 38 199 74Q177 69 159 52L165 63Q149 58 139 44Q143 56 148 61L134 53Q124 71 125 113L111 114L95 141L82 138L85 143Q60 128 56 93Z',hair,ink,3.5);
      shape('M64 79Q65 37 110 26Q91 34 83 54L91 47Q82 58 81 68L79 61ZM96 22Q143 0 180 39L157 26L163 34Q137 17 96 22','#444553',null);
      shape('M74 109Q77 122 90 127L90 115Q96 129 104 129L94 146Z','#0d101a',null);
      const look = 10 * down;
      ctx.save();
      ctx.translate(-look, 0);
      shape('M145 84Q160 72 177 81Q158 79 145 88Z','#1a1520',ink,1.4);
      shape('M148 104Q160 91 174 102Q164 113 148 104Z','#fff9eb','#472121',2.1);
      if (wrap(time,3.5) > 3.36) {
        dot(160,103,15,7,'#ffcb94');
        shape('M149 103Q160 111 174 102',null,'#472121',3);
      } else {
        dot(165,102,6.6,7.2,'#23191a');
        dot(167,99,2,2,white);
      }
      shape('M138 96Q145 87 178 91Q186 94 179 112Q174 121 151 117Q137 114 138 96Z', '#fcffff12',ink,3.6);
      shape('M180 98Q193 91 197 98L195 105',null,ink,3.2);
      line([[140,99],[103,105]],ink,4);
      dot(145,124,11,4,'#e779583c');
      ctx.restore();
      shape('M115 111Q106 88 93 103Q84 116 104 130L115 130',skin,'#39212a',3.5);
      shape('M99 116Q97 102 109 116',null,'#bf603d',3);
      shape('M152 131Q169 135 184 128Q174 152 159 141Z','#a73938','#6b2c25',2.3);
      shape('M157 133L181 130Q172 138 159 136Z',white,null);
    }
    if (job === role.safety || job === role.verifier) hardHat(job === role.safety);
    ctx.restore();
  }

  // Draw from the hip down to the ankle. The ankle follows the shoe, not a pendulum.
  function walkingLeg(job, foot, near, side, down, hipY, sway) {
    const hipX = 127 + sway - side * down * 19;
    const ankleY = foot.y - 24, dx = foot.x - hipX, dy = ankleY - hipY;
    const reach = Math.max(1, hypot(dx,dy));
    const bend = Math.sqrt(Math.max(0, 66 * 66 - reach * reach / 4)) * near;
    const kneeX = hipX + dx / 2 + bend * dy / reach - side * down * foot.lift*.25;
    const kneeY = hipY + dy / 2 - bend * dx / reach;
    const leg = [[hipX,hipY],[kneeX,kneeY],[foot.x,ankleY]];
    line(leg, ink, 41);
    line(leg, side > 0 ? '#242b45' : '#15192c', 34);
    line([[hipX-8,hipY],[kneeX-8,kneeY],[foot.x-7,ankleY]],'#ffffff12',5);

    if (down > .74) return forwardShoe(job,foot);
    ctx.save();
    ctx.translate(foot.x, foot.y);
    ctx.rotate(foot.roll);
    const boot = job === role.safety || job === role.verifier;
    const leather = boot ? '#965a39' : white;
    ctx.scale(.60 + .40*near, 1);
    ctx.translate(-10*(1-near),0);
    shape('M-21-31L14-33Q22-19 38-17Q48-14 47-3H-23Z',
      gradient(0,-31,0,-2,leather,boot?'#603320':'#c5ccd8'));
    shape('M-23-9H47V-3Q45 0 34 0H-23Z',boot?'#3e3947':'#f2f4fc',ink,3);
    line([[10,-21],[22,-24]],boot?'#ffd493':'#888fa5',3);
    line([[15,-15],[29,-18]],boot?'#ffd493':'#888fa5',3);
    ctx.restore();
  }

  function walkingShirt(job, down) {
    const polo = job === role.health, suit = job === role.business;
    const colors = [
      ['#5199ca','#a6dffa','#599ac8'], ['#c84716','#ff9f32','#f07524'],
      ['#12182f','#2d3759','#1a203b'], ['#87b11d','#d7f147','#92c12b'],
    ][job];
    shape('M82 180Q116 151 161 168Q186 190 179 235L184 298Q122 312 72 298Z',
      gradient(73,210,188,215,...colors));
    if (down < -.65) {
      shape('M96 170Q127 182 157 166L152 183Q124 193 99 182Z','#19263e');
    } else if (polo || suit) {
      shape('M116 164L157 174L173 167L168 193L157 182L142 197Z',suit?'#343e61':'#233855');
      line([[158,181],[163,suit?281:214]],ink,3);
      if (suit) shape('M151 210Q151 196 170 198Q168 212 151 210','#97e7ad',ink,2);
    } else {
      shape('M135 164L158 185L170 171L163 233Z','#191e37');
    }
    if (!polo && !suit) {
      line([[99,176],[96,250],[163,250],[161,191]],'#fffae6',10);
      line([[77,283],[180,283]],'#fffae6',11);
    }
  }
  function walkingArm(job, side, down, swing) {
    const shoulder = 127 - side * (51 * down + 4);
    const profile = Math.sqrt(Math.max(0,1-down*down)) * (down < -.65 ? .28 : 1);
    const elbow = shoulder + profile * 52 * sin(swing);
    const y = 194 + 52 * cos(swing);
    const wrist = elbow + profile * 52 * sin(swing + .42) - side * down * 7;
    const end = y + 52 * cos(swing + .42);
    sleeve(job, [[shoulder,193],[elbow,y],[wrist,end]]);
    hand(wrist + 6*sin(swing+.42), end+9, 1.28-swing);
  }

  // Looking down the path, the near hand comes forward and across the chest.
  // Draw the trailing arm first so the jacket can hide its return swing.
  function frontArm(job, side, reach) {
    const forward = Math.max(0, reach);
    const x = offset => 127 + side * offset;
    const shoulder = [x(48 - 5*reach), 196 + 5*reach];
    const elbow = [x(65 - 9*forward), 249 - 9*reach*reach];
    const wrist = [x(59 - 31*forward + 6*reach), 293 - 35*forward - 13*reach*reach];
    sleeve(job, [shoulder,elbow,wrist]);
    ctx.save();
    ctx.translate(wrist[0]-side*(2 + 8*forward),wrist[1]+8);
    ctx.scale(side*(1+.18*reach),1+.18*reach);
    hand(0,0,-1.55-.6*forward);
    ctx.restore();
  }

  function facingViewer(job, time, swing, look, nod) {
    const ahead = swing > 0 ? -1 : 1;
    const reach = abs(swing);
    frontArm(job, -ahead, -reach);
    ctx.save();
    turn(127, 267, -.047*swing);
    uniform(job);
    ctx.restore();
    frontArm(job, ahead, reach);
    ctx.translate(look*7, 0);
    turn(127, 160, nod + look*.065);
    portrait(job, time, true);
  }

  function forwardShoe(job, foot) {
    const boot = job === role.safety || job === role.verifier;
    const leather = boot ? '#985b37' : '#fffefa';
    const sole = boot ? '#38354a' : '#e9f0f8';
    const scale = 1 + .0028*foot.depth;
    ctx.save();
    ctx.translate(foot.x,foot.y);
    ctx.scale(scale,scale);
    ctx.rotate(foot.roll*.32);
    shape('M-17-39H17Q26-22 25-5Q22 1 0 0Q-22 1-25-5Q-26-22-17-39Z',
      gradient(0,-38,0,0,boot?'#4c2e29':'#8998b5',leather,leather));
    shape('M-25-10Q0-5 25-10L25-3Q0 4-25-3Z',sole,ink,3);
    line([[-10,-26],[10,-26]],boot?'#ffd493':'#7a8ba7',3);
    line([[-12,-20],[12,-20]],boot?'#ffd493':'#7a8ba7',3);
    ctx.restore();
  }


  // Each contact is at a fixed point on the pavement. The other foot swings
  // from the previous footprint to the next, lifting the heel first.
  function walkCycle(at, distance, pose, t, size) {
    const start = distance(pose.from), finish = distance(pose.to);
    const steps = pose.steps;
    const stride = (finish - start) / (steps - 1);
    const u = Math.min(steps, pose.progress * steps);
    const beat = Math.min(Math.floor(u), steps-1);
    const f = u - beat;
    const d = distance(pose.position);
    const p = at(d);
    function heading(s) {
      const a = at(s - 28 * pose.direction), b = at(s + 28 * pose.direction);
      return Math.atan2(b.x-a.x, b.y-a.y);
    }
    const turnIn = ease(Math.min(u,steps-u) / .7);
    const yaw = heading(d) * turnIn;
    const facing = sin(yaw) < 0 ? -1 : 1;
    const near = abs(sin(yaw)), down = cos(yaw);
    // Keep each planted foot in world coordinates even as the torso turns.
    function footprint(n, leg) {
      const index = Math.max(0,Math.min(steps-1,n));
      const s = start + index*stride;
      const angle = index === 0 || index === steps-1 ? 0 : heading(s);
      const q = at(s);
      return { x: q.x - leg*20*size*cos(angle), y: q.y + leg*4*size*sin(angle) };
    }
    function foot(side) {
      const leg = side*facing;
      const moving = (beat % 2 === 0) !== (leg === 1);
      const prev = footprint(moving ? beat-1 : beat,leg);
      const next = moving ? footprint(beat+1,leg) : prev;
      const k = moving ? ease(f) : 0;
      const lift = moving ? (24+10*near)*sin(PI*f)**2 : 0;
      const depth = (mix(prev.y,next.y,k)-p.y)/size;
      return {
        x: 127 + facing*(mix(prev.x,next.x,k)-p.x)/size,
        depth, lift, y: 424 + depth - lift,
        roll: moving ? .32*near*sin(TAU*f) : 0,
      };
    }
    // Weight passes over the planted leg, with the opposite shoulder leading.
    // The pelvis sways around the fixed footprints, never dragging either shoe.
    const step = PI*u;
    const weight = 2*PI*f;
    const shift = -sin(step) * turnIn;
    const sway = 9 * shift * down * facing;
    const rise = (5 - 5*cos(weight-.28)) * turnIn;
    const hipY = 286 - rise;
    const swing = -cos(step-.21)*turnIn;
    const arm = .68 * swing * facing;
    const nod = .026 * sin(weight-.86) + .028 * sin(2.6*t);
    ctx.save();
    ctx.translate(p.x,p.y);
    ctx.scale(size*facing,size);
    dot(0,0,74-rise,12,night?'#01142291':'#104b5f47');
    ctx.translate(-127,-424);
    ctx.imageSmoothingQuality = 'high';
    const left = foot(-1), right = foot(1);
    const front = down > .74;
    const first = front && left.depth > right.depth ? 1 : -1;
    for (const side of [first, -first]) {
      walkingLeg(pose.job, side === -1 ? left : right, near, side, down, hipY, sway);
    }
    ctx.translate(sway,-rise);
    if (front) {
      // Keep the same hand, lapel and hair part when crossing the camera axis.
      ctx.translate(127,0);
      ctx.scale(facing,1);
      ctx.translate(-127,0);
      turn(127,286,.032*shift);
      const lookAhead = heading(d + pose.direction * 32);
      facingViewer(pose.job,t,swing,sin(lookAhead)*turnIn,nod);
    } else {
      turn(127,286,.06*near*turnIn + .024*sin(weight) - sway*.004);
      walkingArm(pose.job,-1,down,-arm);
      if (down < -.74) walkingArm(pose.job,1,down,arm);
      ctx.save();
      ctx.translate(127,0);
      ctx.scale(1-.25*near,1);
      ctx.translate(-127,0);
      walkingShirt(pose.job,down);
      ctx.restore();
      if (down >= -.74) walkingArm(pose.job,1,down,arm);
      walkingHead(pose.job,down,t,.045*down+nod-.055*sin(PI*pose.progress));
    }
    ctx.restore();
  }


  function drawMakorn(p, pose, t, size) {
    const { job, age } = pose;
    const change = age < .52 ? sin(PI*age/.52) : 0;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.scale(size, size);
    dot(0,0,79,13,night?'#01142291':'#104b5f47');
    ctx.translate(-127,-424-change*14);
    ctx.imageSmoothingQuality = 'high';
    trousers(job);
    ctx.translate(0,-2.6*sin(t*3));
    uniform(job);
    arms(job,t);
    portrait(job,t,false);
    if (change > 0) {
      ctx.globalAlpha = change;
      for (const [x,y,r] of [[14,154,22],[245,95,19],[51,11,14]]) {
        ctx.save();
        ctx.translate(x,y-26*age);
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
      const stops = [.194, .359, .675, .796];
      return (part, fraction) => pavement(mix(stops[part], stops[part+1], fraction));
    }
    const ramp = [525, 704], landing = [941, 401];
    const bridge = [
      [525, 577, 594, 526, 695, 483],
      [776, 447, 865, 416, ...landing],
    ];
    const northBank = [
      [989, 391, 983, 352, 919, 360],
      [811, 376, 697, 408, 612, 399],
    ];
    const reverse = (origin, curves) => curves.map(([x1,y1,x2,y2],i) =>
      [x2,y2,x1,y1,...(i ? curves[i-1].slice(-2) : origin)]).reverse();
    const lanes = [
      route([385,816], [[461,818,498,746,...ramp], ...bridge, ...northBank], 0, true),
      route([612,399], [[767,382,976,410,1163,377]], 0, true),
      route([1163,377], [[1060,372,998,379,...landing], ...reverse(ramp,bridge),
        [525,797,699,764,829,756], [946,734,967,706,1030,743]], 0, true),
    ];
    return (part, fraction) => lanes[part](fraction);
  }
  // Convert chapter numbers to continuous distances, including when a visitor
  // selects a non-adjacent pin. Arc length is shared by the tour and the feet.
  function walker(road) {
    const point = walkingPath(road);
    const stops = [0];
    for (let i=0; i<3; i++) {
      stops.push(stops[i] + point(i,1).distance - point(i,0).distance);
    }
    function distance(position) {
      const i = Math.min(2, Math.floor(position));
      return mix(stops[i],stops[i+1],position-i);
    }
    function position(d) {
      const i = d < stops[1] ? 0 : d < stops[2] ? 1 : 2;
      return i + Math.max(0,Math.min(1,(d-stops[i])/(stops[i+1]-stops[i])));
    }
    function at(d) {
      const s = position(d);
      const part = Math.min(2,Math.floor(s));
      return point(part,s-part);
    }
    const size = wide ? .42 : .47;
    walkLengths = { distance, position, step: size * 114 };
    return (pose, seconds) => {
      if (!pose || !guide?.art.naturalWidth) return;
      const d = distance(pose.position);
      breeze(pose, seconds, at(d), at(d + pose.direction*72));
      if (pose.walking && pose.steps) walkCycle(at,distance,pose,seconds,size);
      else drawMakorn(at(distance(pose.position)),pose,seconds,size);
    };
  }

  // Match the SVG group transforms for the office and factory in each layout.
  function at(x, y, draw, t) {
    ctx.save();
    ctx.translate(x, y);
    draw(t);
    ctx.restore();
  }
  function workplaces(t) {
    const office = wide ? [630, -358] : [10, -340];
    const factory = wide ? [1045, -18] : [-16, 341];
    at(...office, officeGlass, t);
    at(...factory, wind, t);
    at(...factory, steam, t);
  }

  // The four stops share one continuous sky. Paint behind the transparent
  // skyline and let the outer edges fade into the page, including on mobile.
  const backdrop = ctx.canvas?.parentElement?.querySelector('picture');
  const daylight = ['#ffe1a4', '#a6e7f4', '#addef6', '#ffb377'];
  const nightfall = ['#1c5a66', '#1b4c64', '#314974', '#574872'];
  let skyStep = -1;
  function skyLight(pose, t, street) {
    const progress = pose?.position ?? 0;
    const i = Math.min(2, Math.floor(progress));
    const fraction = ease(progress-i);
    const dusk = ease((progress-2)/.95);
    const key = Math.round((i+fraction)*60);
    if (backdrop && key !== skyStep) {
      skyStep = key;
      const colors = night ? nightfall : daylight;
      const color = (a,b) => {
        const channel = (hex, j) => parseInt(hex.slice(j,j+2),16);
        const rgb = [1,3,5].map(j=>Math.round(mix(channel(a,j),channel(b,j),fraction)));
        return 'rgb('+rgb.join(',')+')';
      };
      const hue = color(colors[i], colors[i+1]);
      const skyBand = wide ? '55% 34% at 50% 34%' : '54% 24% at 50% 24%';
      backdrop.style.background = 'radial-gradient(ellipse '+skyBand+','+hue+' 5%, transparent 100%)';
    }
    const x = wide ? 1418 : 903, y = wide ? 143 : 161;
    const radius = wide ? 101 : 83;
    ctx.save();
    if (night) {
      // A quiet arc of stars, clear of the moon and pins.
      for(let n=0; n<16; n++) {
        const px = wide ? 54 + (n*383)%2530 : 56 + (n*307)%1420;
        const py = 25 + (n*67)%93;
        const twinkle = .5+.5*sin(n*4 + TAU*t/6);
        ctx.globalAlpha = .34+.60*twinkle;
        dot(px,py,2.4,2.4,'#fffad6');
        if(n%3 === 0) glint(px,py,4+twinkle*4);
      }
    } else {
      const warmth = .5*(1-ease(progress)) + dusk;
      const gold = ctx.createRadialGradient(x,y,0,x,y,radius+39);
      gold.addColorStop(0,'#fff5a6');
      gold.addColorStop(.65, 'rgb(255,'+Math.round(204-51*dusk)+','+Math.round(81+17*dusk)+')');
      gold.addColorStop(1,'#ffd46800');
      ctx.globalAlpha = .16 + warmth*.53;
      dot(x,y,radius+39,radius+39,gold);
      ctx.globalAlpha = .45 + warmth*.5;
      for(let j=0;j<7;j++) {
        const a = -2.8 + .41*j;
        const point = r => [x+r*cos(a),y+r*sin(a)];
        line([point(radius+11),point(radius+21+4*sin(TAU*t/6+j))],'#ffbd56',4);
      }
      if (dusk>0) {
        ctx.globalAlpha = dusk;
        for(const [sx,sy] of street) light(sx,sy,23,'#ffb442',.9);
        ctx.globalAlpha = .86*dusk;
        if(wide) at(543,0,cityLights,t);
        else cityLights(t);
      }
    }
    ctx.restore();
  }

  function glint(x,y,r) {
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(r,r);
    shape('M0-1Q.08-.06 .74 0Q.08 .06 0 1Q-.08 .06-.74 0Q-.08-.06 0-1','#fffde6',null);
    ctx.restore();
  }

  // Leaves drift on two crosswinds. Their paths stay fixed in the landscape.
  function windLeaf(x,y,phase,amber) {
    const a = phase*TAU;
    ctx.save();
    ctx.globalAlpha = ease(phase*5)*ease((1-phase)*5);
    ctx.translate(x+235*phase+20*sin(a),y+118*phase+19*sin(2*a));
    ctx.rotate(.3+.9*sin(2*a));
    ctx.scale(1,.5+.5*abs(cos(a)));
    const edge=amber?'#ba701a':'#187962';
    shape('M-16 0Q-4-19 18-6Q12 15-16 0Z',amber?'#ffcc58':'#96d972',edge,2);
    shape('M-21 3Q-6-2 7-3',null,edge,2);
    ctx.restore();
  }

  function butterfly(x,y,t,dir) {
    ctx.save();
    ctx.translate(x,y);
    if (night) {
      light(0,0,31,'#fcf06a',.84);
      dot(0,0,5,5,'#fffeac');
    } else {
      ctx.scale(dir,1);
      ctx.rotate(-.18+.22*sin(t*5));
      const flap = .13+.87*(.5+.5*cos(7*PI*t));
      for(const side of [-1,1]) {
        ctx.save();
        ctx.scale(side*(.55+.45*flap),.38+.62*flap);
        shape('M0-1C4-22 30-25 20-6L14 1C25 16 4 18 0 3Z','#ffaf22','#6f4327',2.5);
        shape('M3-4Q12-20 18-14Q15-6 3-4','#fff283',null);
        dot(11,6,4,3,'#fffbd2');
        ctx.restore();
      }
      dot(0,0,2.8,11,'#243945');
      shape('M0-8Q-1-15-7-16M0-8Q2-15 7-16',null,'#243945',2);
    }
    ctx.restore();
  }

  function breeze(pose,t,p,ahead) {
    const wind = wrap(t/8 + .16,1);
    if (!night) {
      windLeaf(wide?30:62,wide?183:585,wind,false);
      windLeaf(wide?2115:897,wide?274:644,wrap(wind+.46,1),true);
    }
    if (!pose.walking || !pose.steps) return;
    // The butterfly rises into view at the start and glides away near the stop.
    const u = pose.progress;
    const visibility = ease(Math.min(u,1-u)*8);
    const arc = TAU*u;
    const lead = (ahead.x - p.x)/72;
    const x = p.x + lead*(108+22*sin(t*2.3)+22*cos(arc));
    const y = p.y - (wide?151:175) - 116*(1-abs(lead)) - 24*sin(t*2.6) + 17*cos(arc) - (1-visibility)*60;
    ctx.save();
    ctx.globalAlpha = visibility;
    butterfly(x,y,t,pose.direction);
    ctx.restore();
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
    return (seconds, pose) => {
      const t = wrap(seconds, cycle);
      const phase = t / cycle;
      ctx.clearRect(0, 0, 2640, 576);
      skyLight(pose,t,lamps);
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
      workplaces(t);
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
  let walkLengths;
  const walk = wide ? null : walker();
  const render = wide ? riverfront() : (seconds, pose) => {
    const t = wrap(seconds, cycle);
    ctx.clearRect(0, 0, 1536, 1024);
    skyLight(pose,t,lamps);
    water(t);
    traffic(t);
    lift(t);
    workplaces(t);
    birds(t);
    if (night) evening(t);
    walk(pose, seconds);
  };
  render.walkLengths = walkLengths;
  return render;
}

// Automatic tour, then stay with the chapter chosen by the visitor.
// Closing the chapter resumes walking without reopening any text panels.
function careerWalk(onArrival) {
  const state = { position: 0, job: 0, direction: 1, walking: false, age: .6 };
  let pinned = false, stepSize;
  function go(index, manual, instant) {
    pinned = manual;
    const gap = index - state.position;
    if (instant || Math.abs(gap)<.0001) {
      Object.assign(state,{position: index, job: index, walking: false, age: .6});
      return;
    }
    Object.assign(state,{
      from: state.position, to: index, direction: Math.sign(gap),
      walking: true, progress: 0, steps: 0, fast: manual,
    });
  }
  function advance(dt, path) {
    if (!state.walking) {
      state.age += dt;
      if (pinned || state.age < 4) return;
      if (state.job === 3) state.direction = -1;
      if (state.job === 0) state.direction = 1;
      go(state.job + state.direction, false, false);
    }
    // Recalculate the remaining walk when the layout changes between island and panorama.
    if (!state.steps || stepSize !== path.step) {
      stepSize = path.step;
      state.from = state.position;
      state.progress = 0;
      const length = Math.abs(path.distance(state.to) - path.distance(state.from));
      state.steps = 1 + Math.max(1, Math.round(length / path.step));
    }
    const cadence = state.fast ? 3.1 : Math.min(2.55, 1.95 + .03*state.steps);
    state.progress = Math.min(1, state.progress + dt * cadence / state.steps);
    if (state.progress === 1) {
      Object.assign(state,{position: state.to, job: state.to, walking: false, age: 0});
      if (!pinned) onArrival(state.to);
      return;
    }
    // Start with both feet together and slow down into the final half step.
    const u = state.steps*state.progress;
    const last = state.steps - 1;
    const along = u < 1 ? .5*u*u : u > last ? last - .5*(state.steps-u)**2 : u-.5;
    const start = path.distance(state.from);
    state.position = path.position(start + (path.distance(state.to)-start)*along/last);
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
      tour.advance(dt, renderFrame.walkLengths);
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
  const guide = { art: new Image(), rig: guideRig.wave };
  // A paused scene needs a redraw, too, when the shared artwork finishes loading.
  guide.art.addEventListener('load', () => renderFrame(elapsed, tour.state), { once: true, signal });
  guide.art.src = assets['guide-wave'];
  const panorama = matchMedia($('source', map).media);
  panorama.addEventListener('change', paint, { signal });
  function paint() {
    const wide = panorama.matches;
    canvas.width = wide ? 2640 : 1536;
    canvas.height = wide ? 576 : 1024;
    renderFrame = islandScene(ctx, getComputedStyle(map).getPropertyValue('--sky').trim(), wide, guide);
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
