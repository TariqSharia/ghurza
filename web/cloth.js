import { CLOTHS, NAQSH } from './naqsh.js';

// The embroidery. One question sews a third of a tree and a piece of the edge, about 32 stitches. Six questions finish a cloth.

const COLS = 49;
const ROWS = 31;
export const PER_CLOTH = 6;

// Sewing order: left to right, then right to left on the next row, so the needle never jumps far.
const snake = (cells) => cells.sort((a, b) => a.y - b.y || (a.y % 2 ? b.x - a.x : a.x - b.x));
const mirror = (cells) => snake(cells.map((c) => ({ ...c, x: COLS - 1 - c.x })));

function place(rows, left, threads, lift = 0) {
  const top = Math.floor((ROWS - rows.length) / 2) - lift;
  const cells = [];
  rows.forEach((row, y) => [...row].forEach((sign, x) => sign !== '.' && cells.push({ x: left + x, y: top + y, color: threads['#ox'.indexOf(sign)] })));
  return snake(cells);
}

export function plan({ center, threads, tree, treeThreads, lift }) {
  const piece = NAQSH[center];
  const left = place(NAQSH[tree], 2 + Math.floor((13 - NAQSH[tree][0].length) / 2), treeThreads);
  const right = mirror(left);

  const edge = [];
  for (let x = 0; x <= COLS / 2; x += 2) edge.push({ x, y: 0 }, { x, y: ROWS - 1 });
  for (let y = 2; y < ROWS - 1; y += 2) edge.push({ x: 0, y });
  const color = treeThreads.at(-1);

  const parts = [left, right].flatMap((side, n) => [0, 1, 2].map((third) => {
    const cut = (i) => Math.round((side.length * i) / 3);
    const border = snake(edge.filter((c) => Math.min(2, Math.floor((c.y * 3) / ROWS)) === third).map((c) => ({ ...c, color })));
    return { motif: side.slice(cut(third), cut(third + 1)), edge: n ? mirror(border).filter((c) => c.x > COLS / 2) : border };
  }));
  return { center: place(piece, Math.floor((COLS - piece[0].length) / 2), threads, lift), parts };
}

// A cross is two halves. The needle comes up bottom left and goes down top right,
// travels behind the cloth, comes up bottom right and goes down top left.
const GAP = 0.14;
const half = (cell, second) => (second
  ? [[cell.x + 1 - GAP, cell.y + 1 - GAP], [cell.x + GAP, cell.y + GAP]]
  : [[cell.x + GAP, cell.y + 1 - GAP], [cell.x + 1 - GAP, cell.y + GAP]]);
const part = (t, from, to) => Math.min(1, Math.max(0, (t - from) / (to - from)));
const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) ** 2);
const between = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

function line(g, from, to) {
  g.beginPath();
  g.moveTo(...from);
  g.lineTo(...to);
  g.stroke();
}

function sewn(g, cell, size, halves = 2) {
  g.lineCap = 'round';
  g.strokeStyle = cell.color;
  if (cell.hole) {
    g.lineWidth = Math.max(1.2, size * 0.08);
    g.beginPath();
    g.arc((cell.x + 0.5) * size, (cell.y + 0.5) * size, size * 0.17, 0, 7);
    g.stroke();
    return;
  }
  g.lineWidth = size * 0.24;
  for (let i = 0; i < halves; i += 1) line(g, ...half(cell, i).map((p) => p.map((v) => v * size)));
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

  // The center piece is there from the start. The needle sews its last stitches as a greeting.
  restart() {
    this.count = 0;
    this.finished = null;
    this.open(0);
    this.add(this.plan.center.slice(0, -8));
    this.sew(this.plan.center.slice(-8));
  }

  open(number) {
    this.number = number;
    this.design = CLOTHS[number % CLOTHS.length];
    this.plan = plan(this.design);
    this.done = [];
    this.queue = [];
    this.last = null;
    this.waiting = false;
    this.redraw();
    document.documentElement.style.setProperty('--ground', this.design.ground);
  }

  // A question was sent. The needle sews a little of the edge until the answer comes.
  wait() {
    const number = Math.floor(this.count / PER_CLOTH);
    if (number !== this.number) {
      this.open(number);
      this.add(this.plan.center);
    }
    this.finish();
    this.waiting = true;
    this.sew(this.plan.parts[this.count % PER_CLOTH].edge.filter((c) => !this.done.includes(c)));
  }

  // Proven answers become stitches. Without proof the needle leaves holes.
  answer(proven) {
    this.waiting = false;
    this.finish();
    const { motif } = this.plan.parts[this.count % PER_CLOTH];
    const cells = proven ? motif : motif.map((c) => ({ ...c, hole: true }));
    this.count += 1;
    if (this.count % PER_CLOTH === 0) this.finished = { number: this.number, design: this.design, cells: [...this.done, ...cells] };
    this.sew(cells);
  }

  // Greetings, private questions and errors add nothing.
  rest() {
    this.waiting = false;
    this.finish();
  }

  sew(cells) {
    this.queue = cells.slice();
    this.sewnNow = 0; // crosses since the needle started
    this.time = 0; // inside the current cross
    this.before = 0;
    if (this.still.matches) return this.finish();
    cancelAnimationFrame(this.request);
    this.request = requestAnimationFrame(this.frame);
  }

  add(cells) {
    const g = this.fabric.getContext('2d');
    for (const cell of cells) {
      sewn(g, cell, this.unit);
      this.done.push(cell);
      this.last = cell;
    }
  }

  // The next question does not wait for the needle: what is left gets sewn at once.
  finish() {
    cancelAnimationFrame(this.request);
    this.add(this.queue);
    this.queue = [];
    this.parked();
  }

  // The first crosses are slow enough to follow, then the hand finds its rhythm.
  pace() {
    return this.waiting ? 900 : Math.max(500, 1250 - this.sewnNow * 130);
  }

  frame(now) {
    this.time += Math.min(60, this.before ? now - this.before : 16);
    this.before = now;
    while (this.queue.length && this.time >= this.pace()) {
      this.time -= this.pace();
      this.add([this.queue.shift()]);
      this.sewnNow += 1;
      this.firstHalf = null;
    }
    if (!this.queue.length) return this.parked();
    const t = (this.time / this.pace()) * 2;
    if (t >= 1 && this.firstHalf !== this.queue[0]) {
      this.firstHalf = this.queue[0]; // the first half stays on the cloth
      if (!this.firstHalf.hole) sewn(this.fabric.getContext('2d'), this.firstHalf, this.unit, 1);
    }
    this.move(this.queue[0], t >= 1, t % 1);
    this.request = requestAnimationFrame(this.frame);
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
    this.done.forEach((cell) => sewn(g, cell, this.unit));
    this.firstHalf = null;
    if (!this.queue.length) this.parked();
  }

  // Half a cross at the moment t (0 to 1): up through the cloth, turn around, down through the cloth, pull the thread.
  move(cell, second, t) {
    const g = this.front.getContext('2d');
    const u = this.unit;
    g.clearRect(0, 0, COLS * u, ROWS * u);
    const [from, to] = half(cell, second).map((p) => p.map((v) => v * u));
    const length = Math.max(46, u * 5.4);
    // The needle stands away from the nearest edge, so it is never cut off.
    const angle = Math.atan2(cell.y < 6 ? 1 : -1, cell.x > COLS - 6 ? -0.62 : 0.62);
    const at = (point, far, a = angle) => [point[0] + Math.cos(a) * far, point[1] + Math.sin(a) * far];

    const up = ease(part(t, 0, 0.24));
    const turn = ease(part(t, 0.24, 0.6));
    const down = ease(part(t, 0.6, 0.82));
    const pull = ease(part(t, 0.82, 1));

    if (up < 1) {
      this.needle(g, from, at(from, length * up), { eye: false, point: true });
      this.behind(g, from, at(from, -length * (1 - up)));
    } else if (turn < 1) {
      const middle = at(between(from, to, turn), length / 2);
      const now = angle + Math.PI * turn;
      const eye = at(middle, -length / 2, now);
      if (!cell.hole) this.thread(g, cell.color, from, eye, 0.5 + turn * 0.5);
      this.needle(g, eye, at(middle, length / 2, now), { eye: true, point: true });
    } else if (down < 1) {
      const eye = at(to, length * (1 - down));
      if (!cell.hole) this.thread(g, cell.color, from, eye, 1);
      this.behind(g, to, at(to, -length * down));
      this.needle(g, eye, to, { eye: true, point: false });
    } else if (!cell.hole) this.thread(g, cell.color, from, to, 1 - pull);
  }

  // Loose thread hangs in a curve. slack 0 = pulled tight.
  thread(g, color, from, to, slack) {
    const hang = this.unit * 2.6 * slack;
    const side = to[0] >= from[0] ? 1 : -1;
    g.strokeStyle = color;
    g.lineCap = 'round';
    g.lineWidth = this.unit * (0.24 - 0.1 * Math.min(1, slack * 2));
    g.beginPath();
    g.moveTo(...from);
    g.bezierCurveTo(from[0] - side * hang * 0.7, from[1] + hang * 0.5, to[0] + side * hang * 0.8, to[1] + hang * 0.9, ...to);
    g.stroke();
  }

  // The part of the needle behind the cloth shines through a little.
  behind(g, hole, end) {
    g.strokeStyle = 'rgba(0,0,0,.2)';
    g.lineCap = 'round';
    g.lineWidth = this.unit * 0.3;
    line(g, hole, end);
  }

  // Draws what is above the cloth. A side without its eye or point ends in the hole.
  needle(g, eye, tip, { eye: hasEye, point }) {
    const long = Math.hypot(tip[0] - eye[0], tip[1] - eye[1]);
    if (long < 2) return;
    const [ax, ay] = [(tip[0] - eye[0]) / long, (tip[1] - eye[1]) / long];
    const wide = Math.max(3, this.unit * 0.25);
    const [nx, ny] = [-ay * wide, ax * wide];
    g.lineCap = g.lineJoin = 'round';
    g.strokeStyle = 'rgba(0,0,0,.28)';
    g.lineWidth = wide * 1.4;
    line(g, hasEye ? [eye[0] + 4, eye[1] + 7] : eye, point ? [tip[0] + 4, tip[1] + 7] : tip);

    const end = point ? 0 : 0.55;
    g.beginPath();
    g.moveTo(eye[0] + nx, eye[1] + ny);
    g.lineTo(tip[0] + nx * end, tip[1] + ny * end);
    g.lineTo(tip[0] - nx * end, tip[1] - ny * end);
    g.lineTo(eye[0] - nx, eye[1] - ny);
    if (hasEye) g.quadraticCurveTo(eye[0] - ax * wide * 2, eye[1] - ay * wide * 2, eye[0] + nx, eye[1] + ny);
    g.closePath();
    g.fillStyle = '#f5c542';
    g.fill();
    g.strokeStyle = '#5c3d00';
    g.lineWidth = 1.2;
    g.stroke();
    if (hasEye && long > wide * 5) {
      g.lineWidth = wide * 0.6;
      line(g, [eye[0] + ax * wide * 0.6, eye[1] + ay * wide * 0.6], [eye[0] + ax * wide * 2.6, eye[1] + ay * wide * 2.6]);
    }
  }

  // Nothing to sew: the needle rests on the cloth, still threaded.
  parked() {
    const g = this.front.getContext('2d');
    const u = this.unit;
    g.clearRect(0, 0, COLS * u, ROWS * u);
    if (!this.last) return;
    const end = [(this.last.x + 0.5) * u, (this.last.y + 0.5) * u];
    const x = this.last.x > COLS - 9 ? -1 : 1;
    const y = this.last.y > ROWS - 7 ? -1 : 1;
    const eye = [end[0] + x * u * 1.6, end[1] + y * u * 1.2];
    if (!this.last.hole) this.thread(g, this.last.color, end, eye, 0.5);
    this.needle(g, eye, [eye[0] + x * u * 4.4, eye[1] + y * u * 2.7], { eye: true, point: true });
  }

  // The finished cloth as a picture, with the maker and the source of the naqsh written under it.
  picture(left, right) {
    const [size, margin] = [38, 96];
    const canvas = document.createElement('canvas');
    canvas.width = COLS * size + margin * 2;
    canvas.height = ROWS * size + margin * 2 + 130;
    const g = canvas.getContext('2d');
    g.fillStyle = this.finished.design.ground;
    g.fillRect(0, 0, canvas.width, canvas.height);
    g.fillStyle = 'rgba(255,255,255,.09)';
    for (let y = 8; y < canvas.height; y += 16) for (let x = 8; x < canvas.width; x += 16) g.fillRect(x, y, 2.5, 2.5);
    g.save();
    g.translate(margin, margin);
    this.finished.cells.forEach((cell) => sewn(g, cell, size));
    g.restore();
    g.fillStyle = '#fff';
    const write = (lines, x, align) => {
      g.textAlign = align;
      lines.forEach((text, i) => {
        g.font = `${i ? 400 : 600} ${i ? 27 : 36}px 'Readex Pro', system-ui, sans-serif`;
        g.fillText(text, x, ROWS * size + margin * 2 + 20 + i * 46);
      });
    };
    write(left, margin, 'left');
    write(right, canvas.width - margin, 'right');
    return new Promise((resolve) => { canvas.toBlob(resolve, 'image/png'); });
  }
}
