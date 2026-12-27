// The embroidery. Every motif is a small grid drawn by hand here: '#' is one cross stitch.
// One question adds one motif and a piece of the border, about 35 stitches. Six questions finish a cloth.

const COLS = 35;
const ROWS = 27;
export const PER_CLOTH = 6;

const SMALL = {
  star: ['...#...', '.#.#.#.', '..###..', '###.###', '..###..', '.#.#.#.', '...#...'],
  cypress: ['...#...', '..###..', '..#.#..', '.#####.', '.#.#.#.', '#######', '...#...'],
  flower: ['.##.##.', '#..#..#', '#.###.#', '.##.##.', '#.###.#', '#..#..#', '.##.##.'],
  bird: ['....##.', '....###', '#..###.', '######.', '.####..', '..##...', '..#.#..'],
  diamond: ['...#...', '..#.#..', '.#.#.#.', '#.#.#.#', '.#.#.#.', '..#.#..', '...#...'],
  tile: ['#.###.#', '.#...#.', '#..#..#', '#.###.#', '#..#..#', '.#...#.', '#.###.#'],
};

const LARGE = {
  bird: ['..........###..', '.........##.##.', '.........######', '#........####..', '##......#####..', '###...#######..', '.############..', '..##.##.####...', '...##.##.##....', '....######.....', '......#.#......', '.....##.##.....'],
  star: ['......#......', '.....###.....', '...#.#.#.#...', '..##..#..##..', '...#.###.#...', '.#..#####..#.', '###.##.##.###', '.#..#####..#.', '...#.###.#...', '..##..#..##..', '...#.#.#.#...', '.....###.....', '......#......'],
  cypress: ['......#......', '.....###.....', '.....###.....', '....#.#.#....', '....#####....', '...##.#.##...', '...#.###.#...', '..##.###.##..', '..#.#.#.#.#..', '..#########..', '...#.###.#...', '......#......', '....#####....'],
};

export const CLOTHS = [
  { ground: '#6f0a1d', main: '#ffffff', second: '#f7a9b5', center: 'bird', side: ['star', 'cypress', 'flower'] },
  { ground: '#1d2f5c', main: '#ffffff', second: '#9cc8ee', center: 'star', side: ['bird', 'diamond', 'tile'] },
  { ground: '#17483a', main: '#ffffff', second: '#a9d8b8', center: 'cypress', side: ['flower', 'bird', 'star'] },
];

// Sewing order: left to right, then right to left on the next row, so the needle never jumps far.
const snake = (cells) => cells.sort((a, b) => a.y - b.y || (a.y % 2 ? b.x - a.x : a.x - b.x));
const mirror = (cells) => snake(cells.map((c) => ({ ...c, x: COLS - 1 - c.x })));

function place(rows, left, top, color) {
  const cells = [];
  rows.forEach((row, y) => [...row].forEach((mark, x) => mark === '#' && cells.push({ x: left + x, y: top + y, color })));
  return snake(cells);
}

function plan(cloth) {
  const large = LARGE[cloth.center];
  const center = place(large, Math.floor((COLS - large[0].length) / 2), Math.floor((ROWS - large.length) / 2), cloth.main);

  const frame = [];
  for (let x = 0; x < COLS / 2; x += 2) frame.push({ x, y: 0 }, { x, y: ROWS - 1 });
  for (let y = 2; y < ROWS - 2; y += 2) frame.push({ x: 0, y });

  const parts = [];
  cloth.side.forEach((name, row) => {
    const motif = place(SMALL[name], 2, 2 + row * 8, row === 1 ? cloth.second : cloth.main);
    const edge = snake(frame.filter((c) => Math.min(2, Math.floor(c.y / 9)) === row).map((c) => ({ ...c, color: cloth.second })));
    parts.push({ motif, edge }, { motif: name === 'bird' ? place(SMALL.bird.map((r) => [...r].reverse().join('')), 26, 2 + row * 8, motif[0].color) : mirror(motif), edge: mirror(edge) });
  });
  return { center, parts };
}

export class Cloth {
  constructor(holder) {
    this.holder = holder;
    [this.fabric, this.front] = holder.querySelectorAll('canvas');
    this.still = matchMedia('(prefers-reduced-motion: reduce)');
    this.frame = this.frame.bind(this);
    new ResizeObserver(() => this.redraw()).observe(holder);
    this.restart();
  }

  // The needle stitches the center piece as a greeting.
  restart() {
    this.count = 0;
    this.open(0);
    this.sew(this.plan.center, 2600);
  }

  open(number) {
    this.number = number;
    this.plan = plan(CLOTHS[number % CLOTHS.length]);
    this.done = [];
    this.queue = [];
    this.last = null;
    this.tip = null;
    this.waiting = false;
    this.redraw();
    document.documentElement.style.setProperty('--ground', CLOTHS[number % CLOTHS.length].ground);
  }

  // A question was sent. The needle sews a little of the border, slowly, until the answer comes.
  wait() {
    const number = Math.floor(this.count / PER_CLOTH);
    if (number !== this.number) {
      this.open(number);
      this.add(this.plan.center);
    }
    this.finish();
    this.waiting = true;
    const part = this.plan.parts[this.count % PER_CLOTH];
    this.sew(part.edge.filter((c) => !this.done.includes(c)), 3500);
  }

  // Proven answers become stitches. Without proof the needle leaves holes.
  answer(proven) {
    this.waiting = false;
    const part = this.plan.parts[this.count % PER_CLOTH];
    this.finish();
    this.count += 1;
    this.sew(proven ? part.motif : part.motif.map((c) => ({ ...c, hole: true })), 1700);
  }

  // Greetings, private questions and errors add nothing.
  rest() {
    this.waiting = false;
    this.finish();
  }

  sew(cells, time) {
    this.queue = cells.slice();
    this.speed = cells.length / time;
    this.owed = 0;
    this.before = 0;
    if (this.still.matches) return this.finish();
    cancelAnimationFrame(this.request);
    this.request = requestAnimationFrame(this.frame);
  }

  add(cells) {
    const g = this.fabric.getContext('2d');
    for (const cell of cells) {
      this.stitch(g, cell);
      this.done.push(cell);
      this.last = cell;
    }
  }

  finish() {
    this.add(this.queue);
    this.queue = [];
    if (this.last && this.still.matches) this.tip = this.middle(this.last);
    this.needle(0);
  }

  frame(now) {
    const passed = Math.min(60, this.before ? now - this.before : 16);
    this.before = now;
    this.owed += passed * this.speed;
    while (this.owed >= 1 && this.queue.length) {
      this.add([this.queue.shift()]);
      this.owed -= 1;
    }
    const goal = this.middle(this.queue[0] || this.last);
    this.tip ??= goal;
    const pull = 1 - 0.82 ** (passed / 16);
    this.tip = [this.tip[0] + (goal[0] - this.tip[0]) * pull, this.tip[1] + (goal[1] - this.tip[1]) * pull];
    const arrived = !this.queue.length && Math.hypot(goal[0] - this.tip[0], goal[1] - this.tip[1]) < 0.03;
    const busy = !arrived || this.waiting;
    this.needle(busy ? Math.abs(Math.sin(now / (this.waiting ? 320 : 130))) : 0);
    if (busy) this.request = requestAnimationFrame(this.frame);
  }

  middle(cell) {
    return cell ? [cell.x + 0.5, cell.y + 0.5] : [COLS / 2, ROWS / 2];
  }

  redraw() {
    const width = this.holder.clientWidth;
    if (!width) return;
    this.unit = width / COLS;
    const sharp = Math.min(3, devicePixelRatio || 1);
    for (const canvas of [this.fabric, this.front]) {
      canvas.width = Math.round(width * sharp);
      canvas.height = Math.round(this.unit * ROWS * sharp);
      canvas.getContext('2d').setTransform(sharp, 0, 0, sharp, 0, 0);
    }
    const g = this.fabric.getContext('2d');
    g.fillStyle = 'rgba(255,255,255,.32)';
    for (const cell of [this.plan.center, ...this.plan.parts.flatMap((p) => [p.motif, p.edge])].flat()) {
      g.beginPath();
      g.arc((cell.x + 0.5) * this.unit, (cell.y + 0.5) * this.unit, Math.max(0.9, this.unit * 0.075), 0, 7);
      g.fill();
    }
    this.done.forEach((cell) => this.stitch(g, cell));
    this.needle(0);
  }

  stitch(g, cell) {
    const size = this.unit;
    const [x, y, gap] = [cell.x * size, cell.y * size, size * 0.16];
    g.strokeStyle = cell.color;
    g.lineCap = 'round';
    if (cell.hole) {
      g.lineWidth = Math.max(1.2, size * 0.08);
      g.beginPath();
      g.arc(x + size / 2, y + size / 2, size * 0.17, 0, 7);
      g.stroke();
      return;
    }
    g.lineWidth = size * 0.23;
    g.beginPath();
    g.moveTo(x + gap, y + size - gap);
    g.lineTo(x + size - gap, y + gap);
    g.moveTo(x + gap, y + gap);
    g.lineTo(x + size - gap, y + size - gap);
    g.stroke();
  }

  // lift: 0 = the tip is in the cloth, 1 = pulled up.
  needle(lift) {
    const g = this.front.getContext('2d');
    const u = this.unit;
    g.clearRect(0, 0, COLS * u, ROWS * u);
    if (!this.last && !this.tip) return;
    const [tx, ty] = this.tip || this.middle(this.last);
    const [lx, ly] = this.middle(this.last || this.queue[0]).map((v) => v * u);
    const side = tx > COLS * 0.78 ? -1 : 1;
    const up = ty > ROWS * 0.24 ? -1 : 1;
    const [ax, ay] = [0.62 * side, 0.785 * up];
    const length = Math.max(48, u * 5.4);
    const off = 3 + lift * u * 1.2;
    const [x, y] = [tx * u + ax * off, ty * u + ay * off];
    const [ex, ey] = [x + ax * length, y + ay * length];
    const [qx, qy] = [ex - ax * 8, ey - ay * 8];
    const [nx, ny] = [-ay * 4.2, ax * 4.2];
    g.lineCap = g.lineJoin = 'round';

    g.strokeStyle = 'rgba(0,0,0,.28)';
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(x + 4, y + 6);
    g.lineTo(ex + 6, ey + 10);
    g.stroke();

    g.strokeStyle = (this.last || this.queue[0]).color;
    g.lineWidth = Math.max(1.5, u * 0.09);
    g.beginPath();
    g.moveTo(lx, ly);
    g.bezierCurveTo(lx - side * u * 2.2, ly + u * 2.2, qx + side * u * 2.6, qy + u * (3 - lift * 1.8), qx, qy);
    g.quadraticCurveTo(qx + side * u * 1.3, qy - u * 0.4, qx + side * u * 1.5, qy + u * 1.3);
    g.stroke();

    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(ex + nx, ey + ny);
    g.quadraticCurveTo(ex + ax * 7, ey + ay * 7, ex - nx, ey - ny);
    g.closePath();
    g.fillStyle = '#f5c542';
    g.fill();
    g.strokeStyle = '#5c3d00';
    g.lineWidth = 1.3;
    g.stroke();
    g.lineWidth = 2.3;
    g.beginPath();
    g.moveTo(ex - ax * 11, ey - ay * 11);
    g.lineTo(ex - ax * 4, ey - ay * 4);
    g.stroke();
  }
}
