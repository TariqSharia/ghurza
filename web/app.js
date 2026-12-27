import { Cloth, PER_CLOTH } from './cloth.js';
import { QUESTIONS, suggest } from './questions.js';

const EMAIL = 't.sharia2000@gmail.com';

const TEXT = {
  en: {
    title: 'Ghurza: ask about Tariq Sharia’s work',
    hello: 'Hello, I am Ghurza. Ask me anything about Tariq Sharia’s work.',
    promise: 'I show the proof with every answer, and each one adds to the tatreez.',
    label: 'Your question', hint: 'Ask in your own words', ask: 'Ask', again: 'Start again', other: 'العربية', surprise: 'Surprise me',
    earlier: 'Earlier', later: 'Later', of: (a, b) => `${a} of ${b}`,
    open: 'Open', code: 'Code', more: (n) => (n === 1 ? 'Show the proof' : `All ${n} proofs`), less: 'Back to the answer', thinking: 'Ghurza is answering',
    slow: 'That was many questions in one minute. Please wait a little and ask again.',
    resting: 'I cannot answer right now. Everything I know about Tariq is on one page:', facts: 'All facts',
    progress: (left) => (left === PER_CLOTH ? 'Six questions finish a cloth' : left === 1 ? 'One more question finishes this cloth' : `${left} more questions finish this cloth`),
    finished: 'The cloth is finished. Save it, or ask again to start a new one',
    made: 'Designed and built by Tariq Sharia with AI-assisted development.', saved: 'Conversations are not saved.', source: 'Code',
    cloth: 'The embroidery. Each proven answer adds stitches.',
    asked: 'You asked', maker: 'Mutarrazati', order: '. Want a real one? You can order it there.', save: 'Save the tatreez', saveLast: 'Save the finished one', by: 'Tariq Sharia, software developer',
  },
  ar: {
    title: 'غرزة: أسئلة عن عمل طارق',
    hello: 'أهلًا، أنا غرزة. اسألوني ما شئتم عن عمل طارق.',
    promise: 'أعرض الدليل مع كل إجابة، وكل إجابة تضيف إلى التطريز.',
    label: 'سؤالكم', hint: 'اسألوا بكلماتكم', ask: 'إرسال', again: 'من البداية', other: 'English', surprise: 'فاجئيني',
    earlier: 'السابق', later: 'التالي', of: (a, b) => `${a} من ${b}`,
    open: 'فتح', code: 'الشيفرة', more: (n) => (n === 1 ? 'عرض الدليل' : `كل الأدلة (${n})`), less: 'العودة إلى الإجابة', thinking: 'غرزة تجيب الآن',
    slow: 'وصلت أسئلة كثيرة في دقيقة واحدة. يُرجى الانتظار قليلًا ثم السؤال من جديد.',
    resting: 'لا أستطيع الإجابة الآن. كل ما أعرفه عن طارق موجود في صفحة واحدة:', facts: 'كل المعلومات',
    progress: (left) => (left === PER_CLOTH ? 'ستة أسئلة تُكمل القطعة' : left === 1 ? 'سؤال واحد يُكمل القطعة' : left === 2 ? 'سؤالان يُكملان القطعة' : `${left} أسئلة تُكمل القطعة`),
    finished: 'اكتملت القطعة. يمكنكم حفظها، والسؤال التالي يبدأ قطعة جديدة',
    made: 'من تصميم طارق وتطويره، بمساعدة أدوات الذكاء الاصطناعي.', saved: 'لا نحفظ المحادثات.', source: 'الشيفرة المصدرية',
    cloth: 'التطريز. كل إجابة مثبتة تضيف غرزًا.',
    asked: 'سؤالكم', maker: 'مُطرزاتي', order: '. تريدون قطعة حقيقية؟ يمكنكم طلبها من هناك.', save: 'حفظ التطريز', saveLast: 'حفظ القطعة المكتملة', by: 'Tariq Sharia, software developer',
  },
};

const $ = (id) => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const narrow = matchMedia('(max-width: 980px)');
const wanted = new URLSearchParams(location.search).get('lang');
let lang = wanted in TEXT ? wanted : (navigator.language || '').startsWith('ar') ? 'ar' : 'en';
let turns = []; // { question, idea, reply }
let shown = -1;
let busy = null;
let ideas = suggest(new Set(), new Set(), []);
let round = 0; // "Start again" makes a late answer from before it count for nothing
const cloth = new Cloth($('cloth'));

function make(tag, attributes = {}, ...children) {
  const element = document.createElement(tag);
  for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value);
  element.append(...children);
  return element;
}

// Text from the server is always added as text, never as HTML. Only his email becomes a link.
// A new answer appears word by word, while the needle works.
function say(text, fresh) {
  const line = make('p', { class: fresh ? 'said fresh' : 'said', dir: 'auto' });
  text.split(EMAIL).forEach((part, i) => {
    if (i) line.append(make('a', { href: `mailto:${EMAIL}`, dir: 'ltr' }, EMAIL));
    if (fresh) line.append(...part.split(/(\s+)/).map((word) => (word.trim() ? make('span', {}, word) : word)));
    else line.append(part);
  });
  const words = line.querySelectorAll('span');
  const pause = Math.min(45, 1500 / words.length);
  words.forEach((word, i) => { word.style.animationDelay = `${i * pause}ms`; });
  return line;
}

function sourceLinks(proof) {
  const t = TEXT[lang];
  const sources = new Map(proof.map((p) => [p.from.name, p.from]));
  const links = [];
  for (const [name, from] of sources) {
    if (from.live) links.push(make('a', { href: from.live, target: '_blank', rel: 'noopener' }, `${t.open} `, make('bdi', {}, name)));
    if (from.code && (sources.size <= 2 || !from.live)) links.push(make('a', { href: from.code, target: '_blank', rel: 'noopener' }, `${t.code}: `, make('bdi', {}, name)));
  }
  return links.length ? [make('p', { class: 'links' }, ...links)] : [];
}

function proofList(proof) {
  if (!proof.length) return [];
  const t = TEXT[lang];
  const list = make('ul', { class: 'proof' }, ...proof.map((p) => make('li', { lang: 'en', dir: 'ltr' },
    `“${p.text}” `, make('span', { class: 'from' }, p.from.name + (p.from.period ? `, ${p.from.period}` : '')))));
  const extra = [...list.children].slice(proof.length > 2 || innerHeight < 720 ? 1 : 2);
  const button = make('button', { type: 'button', class: extra.length ? 'more' : 'more spare' }); // spare: only needed when the proof is folded
  const show = (open) => {
    extra.forEach((item) => { item.hidden = !open; });
    button.textContent = open ? t.less : t.more(proof.length);
    button.setAttribute('aria-expanded', open);
    if (open) list.before(button);
    else list.after(button);
    $('answer').classList.toggle('only-proof', open); // on a wide screen the proofs take the place of the answer
    button.onclick = () => { show(!open); fit(); button.focus(); };
  };
  show(false);
  return [list, button];
}

// The question stays clearly above its answer.
function asked(question) {
  return make('div', { class: 'asked' }, make('p', { class: 'label' }, TEXT[lang].asked), make('p', { class: 'words', dir: 'auto' }, question));
}

function answerParts({ question, reply }, fresh) {
  const t = TEXT[lang];
  const parts = [asked(question)];
  if (reply.kind === 'slow') return [...parts, make('p', { class: 'said' }, t.slow)];
  if (reply.kind === 'resting') return [...parts, make('p', { class: 'said' }, t.resting, ' ', make('a', { href: `/facts?lang=${lang}` }, t.facts))];
  return [...parts, say(reply.answer, fresh), ...sourceLinks(reply.proof), ...proofList(reply.proof)];
}

function thinking() {
  const mark = make('span', { class: 'thinking', role: 'img', 'aria-label': TEXT[lang].thinking });
  mark.innerHTML = '<svg viewBox="0 0 66 18" width="110" height="30" aria-hidden="true"><path d="M3 3l12 12M3 15L15 3"/><path d="M27 3l12 12M27 15L39 3"/><path d="M51 3l12 12M51 15L63 3"/></svg>';
  return mark;
}

// On a wide screen nothing scrolls: the answer gets the largest text that fits.
function fit() {
  const talk = $('talk');
  const long = (document.querySelector('.said')?.textContent.length || 0) > 190;
  const answer = $('answer');
  const largest = () => {
    const sizes = narrow.matches ? [long ? 20 : 24] : [56, 50, 46, 42, 38, 35, 32, 29, 26, 23, 21, 19];
    return sizes.find((size) => {
      talk.style.setProperty('--say', `${size}px`);
      return narrow.matches || answer.scrollHeight <= answer.clientHeight + 1;
    });
  };
  // If the proof would make the answer small, it folds behind its button.
  answer.classList.remove('tight');
  if ((largest() || 0) < 32 && !narrow.matches) {
    answer.classList.add('tight');
    largest();
  }
}

function draw(fresh = false) {
  const t = TEXT[lang];
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  document.title = t.title;
  document.querySelectorAll('[data-t]').forEach((e) => { e.textContent = t[e.dataset.t]; });
  $('question').placeholder = t.hint;
  $('question').dir = $('question').value ? 'auto' : document.documentElement.dir;
  $('question').setAttribute('aria-label', t.label);
  $('cloth').setAttribute('aria-label', t.cloth);
  $('facts').href = `/facts?lang=${lang}`;
  $('other').lang = lang === 'ar' ? 'en' : 'ar';

  $('naqsh').textContent = cloth.design[lang];
  $('save').hidden = !cloth.finished;
  $('order').hidden = !cloth.finished;
  $('save').textContent = cloth.finished?.number === cloth.number ? t.save : t.saveLast;

  const left = PER_CLOTH - (cloth.count % PER_CLOTH);
  $('progress').textContent = cloth.count && left === PER_CLOTH ? t.finished : t.progress(left);

  $('answer').classList.remove('only-proof');
  if (busy) $('answer').replaceChildren(asked(busy.question), thinking());
  else if (shown < 0) $('answer').replaceChildren(make('p', { class: 'said' }, t.hello), make('p', { class: 'promise' }, t.promise));
  else $('answer').replaceChildren(...answerParts(turns[shown], fresh));
  $('answer').scrollTop = 0;

  $('turns').hidden = Boolean(busy) || turns.length < 2;
  $('position').textContent = t.of(shown + 1, turns.length);
  $('earlier').disabled = shown <= 0;
  $('later').disabled = shown >= turns.length - 1;
  $('send').disabled = Boolean(busy);

  const buttons = ideas.map((i) => {
    const button = make('button', { type: 'button' }, QUESTIONS[i][lang]);
    button.onclick = () => ask(QUESTIONS[i][lang], i);
    return button;
  });
  const rest = QUESTIONS.map((_, i) => i).filter((i) => !ideas.includes(i) && !turns.some((turn) => turn.idea === i));
  if (rest.length) {
    const surprise = make('button', { type: 'button', class: 'surprise' }, t.surprise);
    surprise.onclick = () => { const i = rest[Math.floor(Math.random() * rest.length)]; ask(QUESTIONS[i][lang], i); };
    buttons.push(surprise);
  }
  buttons.forEach((button) => { button.disabled = Boolean(busy); });
  $('ideas').replaceChildren(...buttons);
  $('ideas').scrollLeft = 0;
  fit();
}

async function ask(text, idea) {
  const question = text.trim();
  if (!question || busy) return;
  const mine = round;
  busy = { question, idea };
  $('question').value = '';
  cloth.wait();
  draw();
  scrollTo({ top: 0, behavior: calm.matches ? 'auto' : 'smooth' }); // watch the needle while waiting

  let reply;
  try {
    const response = await fetch('/api/ask', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ question, earlier: turns.slice(-3).map((turn) => turn.question) }),
      signal: AbortSignal.timeout(30000),
    });
    reply = await response.json();
    if (!['answer', 'unknown', 'private', 'hello', 'slow', 'resting'].includes(reply.kind)) throw new Error('unexpected reply');
  } catch {
    reply = { kind: 'resting' };
  }
  if (mine !== round) return;

  if (reply.kind === 'answer') cloth.answer(true);
  else if (reply.kind === 'unknown') cloth.answer(false);
  else cloth.rest();
  turns.push({ question, idea, reply });
  shown = turns.length - 1;
  busy = null;
  const ids = (turn) => (turn.reply.proof || []).map((p) => p.id);
  // A wide answer names many things in passing. They still deserve their own question.
  const seen = new Set(turns.filter((turn) => ids(turn).length <= 3).flatMap(ids));
  ideas = suggest(new Set(turns.map((turn) => turn.idea)), seen, ids(turns[shown]));
  draw(true);
  showAnswer();
}

// On a phone the answer can sit behind the question box. Bring it up, but leave it when it is already in view.
function showAnswer() {
  if (!narrow.matches) return;
  const box = $('talk').getBoundingClientRect();
  const free = $('form').getBoundingClientRect().top;
  if (Math.min(box.bottom, free) - box.top < Math.min(box.height, 170)) {
    scrollBy({ top: Math.min(box.top - 12, box.bottom - free + 12), behavior: calm.matches ? 'auto' : 'smooth' });
  }
}

$('form').onsubmit = (event) => { event.preventDefault(); ask($('question').value); };
// An empty box follows the page, a written question follows its own language.
$('question').oninput = () => { $('question').dir = $('question').value ? 'auto' : document.documentElement.dir; };
$('earlier').onclick = () => { shown -= 1; draw(); };
$('later').onclick = () => { shown += 1; draw(); };
$('again').onclick = () => {
  round += 1;
  turns = [];
  shown = -1;
  busy = null;
  ideas = suggest(new Set(), new Set(), []);
  cloth.restart();
  draw();
};
$('other').onclick = () => {
  lang = lang === 'ar' ? 'en' : 'ar';
  history.replaceState(null, '', `?lang=${lang}`);
  draw();
};
$('save').onclick = async () => {
  const { number } = cloth.finished;
  await document.fonts.load("600 36px 'Readex Pro'");
  const picture = await cloth.picture([`Ghurza · ${TEXT.en.by}`, location.host], ['Handmade tatreez: Mutarrazati', 'Inspired by the shop’s pieces · instagram.com/mutarazati']);
  const link = make('a', { href: URL.createObjectURL(picture), download: `ghurza-tatreez-${number + 1}.png` });
  document.body.append(link); // some browsers only follow a link that is on the page
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href), 60000);
};
addEventListener('resize', fit);
document.fonts.ready.then(fit);
draw();
