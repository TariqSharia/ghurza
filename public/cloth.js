// The embroidery. Every motif is a small grid drawn by hand here: '#' is one cross stitch.
// One question adds one motif and a piece of the border, about 40 stitches. Six questions finish a cloth.
// On a wide screen it frames the answer and a large center piece lies behind the text. On a phone it is a picture above it.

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
const mirror = (cells, cols) => snake(cells.map((c) => ({ ...c, x: cols - 1 - c.x })));

function place(rows, left, top, color, scale = 1) {
  const cells = [];
  rows.forEach((row, y) => [...row].forEach((mark, x) => mark === '#' && cells.push({ x, y, color })));
  return snake(cells).map((c) => ({ ...c, x: left + c.x * scale, y: top + c.y * scale, scale }));
}

// How many stitches fit. The border has one cross every `step` places, so sizes are a multiple of it, plus one.
function measure(width, height, wide) {
  if (!wide) return { cols: 35, rows: 27, step: 2, tops: [2, 10, 18], scale: 1, unit: width / 35, shift: 0 };
  const unit = height / 31;
  const cols = Math.max(43, Math.floor((width / unit - 1) / 3) * 3 + 1);
  return { cols, rows: 31, step: 3, tops: [2, 12, 22], scale: 2, unit, shift: (width - cols * unit) / 2 };
}

function plan(cloth, { cols, rows, step, tops, scale }) {
  const large = LARGE[cloth.center];
  const center = place(large, Math.floor((cols - large[0].length * scale) / 2), Math.floor((rows - large.length * scale) / 2), cloth.main, scale);

  const frame = [];
  for (let x = 0; x < cols / 2; x += step) frame.push({ x, y: 0 }, { x, y: rows - 1 });
  for (let y = step; y < rows - 1; y += step) frame.push({ x: 0, y });

  const parts = [];
  cloth.side.forEach((name, row) => {
    const color = row === 1 ? cloth.second : cloth.main;
    const motif = place(SMALL[name], 2, tops[row], color);
    const edge = snake(frame.filter((c) => Math.min(2, Math.floor(c.y / (rows / 3))) === row).map((c) => ({ ...c, color: cloth.second })));
    parts.push({ motif, edge }, { motif: mirror(motif, cols), edge: mirror(edge, cols) });
  });
  return { center, parts };
}

export class Cloth {
  constructor(holder, onGreeted) {
    this.holder = holder;
    this.onGreeted = onGreeted;
    [this.back, this.fabric, this.front] = holder.querySelectorAll('canvas');
    this.still = matchMedia('(prefers-reduced-motion: reduce)');
    this.narrow = matchMedia('(max-width: 860px)');
    this.frame = this.frame.bind(this);
    this.restart();
    new ResizeObserver(() => this.resize()).observe(holder);
  }

  // The needle stitches the center piece as a greeting.
  restart() {
    this.count = 0;
    this.open(0);
    this.greeting = true;
    this.sew(this.plan.center, 1900);
  }

  open(number) {
    this.number = number;
    this.answers = []; // per question on this cloth: true = stitches, false = holes
    this.edged = false; // the border of the current question is sewn already
    this.queue = [];
    this.last = null;
    this.tip = null;
    this.waiting = false;
    this.layout();
    document.documentElement.style.setProperty('--ground', CLOTHS[number % CLOTHS.length].ground);
  }

  layout() {
    this.seenSize = `${this.holder.clientWidth} ${this.holder.clientHeight}`;
    this.size = measure(this.holder.clientWidth, this.holder.clientHeight, !this.narrow.matches);
    this.plan = plan(CLOTHS[this.number % CLOTHS.length], this.size);
    this.holder.style.setProperty('--unit', `${this.size.unit}px`);
    this.holder.parentElement.style.setProperty('--unit', `${this.size.unit}px`);
    this.done = [];
    this.prepare();
  }

  resize() {
    const now = `${this.holder.clientWidth} ${this.holder.clientHeight}`;
    if (!this.holder.clientWidth || now === this.seenSize) return;
    const greeting = this.greeting;
    this.finish();
    const { answers, edged } = this;
    this.layout();
    this.add(this.plan.center);
    answers.forEach((proven, i) => this.add([...this.plan.parts[i].edge, ...this.result(i, proven)]));
    if (edged) this.add(this.plan.parts[answers.length].edge);
    this.tip = null;
    this.needle(0);
    if (greeting) this.greeted();
  }

  greeted() {
    if (!this.greeting) return;
    this.greeting = false;
    this.onGreeted();
  }

  result(i, proven) {
    const { motif } = this.plan.parts[i];
    return proven ? motif : motif.map((c) => ({ ...c, hole: true }));
  }

  // A question was sent. The needle sews a little of the border, slowly, until the answer comes.
  wait() {
    this.finish();
    const number = Math.floor(this.count / PER_CLOTH);
    if (number !== this.number) {
      this.open(number);
      this.add(this.plan.center);
    }
    this.waiting = true;
    const { edge } = this.plan.parts[this.answers.length];
    this.sew(this.edged ? [] : edge, 3000);
    this.edged = true;
  }

  // Proven answers become stitches. Without proof the needle leaves holes.
  answer(proven) {
    this.waiting = false;
    this.finish();
    const cells = this.result(this.answers.length, proven);
    this.answers.push(proven);
    this.edged = false;
    this.count += 1;
    this.sew(cells, 1700);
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
    for (const cell of cells) {
      this.stitch((this.plan.center.includes(cell) ? this.back : this.fabric).getContext('2d'), cell);
      this.done.push(cell);
      this.last = cell;
    }
  }

  finish() {
    this.add(this.queue);
    this.queue = [];
    if (this.last && this.still.matches) this.tip = this.middle(this.last);
    this.needle(0);
    this.greeted();
  }

  frame(now) {
    const passed = Math.min(60, this.before ? now - this.before : 16);
    this.before = now;
    this.owed += passed * this.speed;
    while (this.owed >= 1 && this.queue.length) {
      this.add([this.queue.shift()]);
      this.owed -= 1;
    }
    if (!this.queue.length) this.greeted();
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
    const half = (cell?.scale || 1) / 2;
    return cell ? [cell.x + half, cell.y + half] : [this.size.cols / 2, this.size.rows / 2];
  }

  // Empty cloth: every place that can get a stitch is a small dot.
  prepare() {
    const { unit, shift } = this.size;
    const sharp = Math.min(3, devicePixelRatio || 1);
    for (const canvas of [this.back, this.fabric, this.front]) {
      canvas.width = Math.round(this.holder.clientWidth * sharp);
      canvas.height = Math.round(this.holder.clientHeight * sharp);
      canvas.getContext('2d').setTransform(sharp, 0, 0, sharp, shift * sharp, 0);
    }
    const g = this.fabric.getContext('2d');
    g.fillStyle = 'rgba(255,255,255,.34)';
    for (const cell of this.plan.parts.flatMap((p) => [...p.motif, ...p.edge])) {
      g.beginPath();
      g.arc((cell.x + 0.5) * unit, (cell.y + 0.5) * unit, Math.max(0.9, unit * 0.075), 0, 7);
      g.fill();
    }
  }

  stitch(g, cell) {
    const { unit } = this.size;
    const size = unit * (cell.scale || 1);
    const [x, y, gap] = [cell.x * unit, cell.y * unit, size * 0.16];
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
    const { unit: u, cols, rows, shift } = this.size;
    g.clearRect(-shift, 0, this.holder.clientWidth, this.holder.clientHeight);
    if (!this.last && !this.tip) return;
    const [tx, ty] = this.tip || this.middle(this.last);
    const [lx, ly] = this.middle(this.last || this.queue[0]).map((v) => v * u);
    const side = tx > cols * 0.78 ? -1 : 1;
    const up = ty > rows * 0.24 ? -1 : 1;
    const [ax, ay] = [0.62 * side, 0.785 * up];
    const length = Math.max(48, Math.min(92, u * 5.4));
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
