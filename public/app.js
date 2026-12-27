import { Cloth, PER_CLOTH } from './cloth.js';

const EMAIL = 't.sharia2000@gmail.com';

const TEXT = {
  en: {
    title: 'Ghurza: ask about Tariq Sharia’s work',
    hello: 'Hello, I am Ghurza. Ask me about Tariq Sharia’s work. Every answer adds to the embroidery.',
    label: 'Your question', hint: 'Write a question', ask: 'Ask', again: 'Start again', other: 'العربية',
    earlier: 'Earlier', later: 'Later', of: (a, b) => `${a} of ${b}`,
    proof: 'Proof', open: 'Open', thinking: 'Ghurza is answering',
    slow: 'That was many questions in one minute. Please wait a little and ask again.',
    resting: 'I cannot answer right now. Everything I know about Tariq is on one page:', facts: 'All facts',
    progress: (left) => (left === PER_CLOTH ? 'Six questions finish a cloth' : left === 1 ? 'One more question finishes this cloth' : `${left} more questions finish this cloth`),
    finished: 'The cloth is finished. The next question starts a new one',
    made: 'Designed and built by Tariq Sharia with AI-assisted development.', saved: 'Conversations are not saved.', code: 'Code',
    cloth: 'The embroidery. Each proven answer adds a stitched motif.',
    ideas: ['What does he do at work now?', 'Does he know Python?', 'What is Braid?', 'Has he led other developers?', 'What is Namliyeh?', 'Which databases does he use?', 'Has he used Kubernetes?', 'What did he study?', 'Can he fix problems in live systems?', 'Which languages does he speak?', 'Has he worked with Docker?', 'Has he taught others?'],
  },
  ar: {
    title: 'غرزة: أسئلة عن عمل طارق',
    hello: 'أهلًا، أنا غرزة. اسألوني عن عمل طارق، وكل إجابة تضيف إلى التطريز.',
    label: 'سؤالكم', hint: 'اكتبوا سؤالًا', ask: 'إرسال', again: 'من البداية', other: 'English',
    earlier: 'السابق', later: 'التالي', of: (a, b) => `${a} من ${b}`,
    proof: 'الدليل', open: 'فتح', thinking: 'غرزة تجيب الآن',
    slow: 'وصلت أسئلة كثيرة في دقيقة واحدة. يُرجى الانتظار قليلًا ثم السؤال من جديد.',
    resting: 'لا أستطيع الإجابة الآن. كل ما أعرفه عن طارق موجود في صفحة واحدة:', facts: 'كل المعلومات',
    progress: (left) => (left === PER_CLOTH ? 'ستة أسئلة تُكمل القطعة' : left === 1 ? 'سؤال واحد يُكمل القطعة' : left === 2 ? 'سؤالان يُكملان القطعة' : `${left} أسئلة تُكمل القطعة`),
    finished: 'اكتملت القطعة. السؤال التالي يبدأ قطعة جديدة',
    made: 'من تصميم طارق وتطويره، بمساعدة أدوات الذكاء الاصطناعي.', saved: 'لا نحفظ المحادثات.', code: 'الشيفرة المصدرية',
    cloth: 'التطريز. كل إجابة مثبتة تضيف وحدة مطرّزة.',
    ideas: ['ماذا يعمل الآن؟', 'هل يعرف Python؟', 'ما هو Braid؟', 'هل قاد مطوّرين آخرين؟', 'ما هو تطبيق Namliyeh؟', 'ما قواعد البيانات التي يستخدمها؟', 'هل عمل على Kubernetes؟', 'ماذا درس؟', 'هل يحلّ مشكلات الأنظمة العاملة؟', 'ما اللغات التي يتحدثها؟', 'هل عمل مع Docker؟', 'هل درّس آخرين؟'],
  },
};

const $ = (id) => document.getElementById(id);
const cloth = new Cloth($('cloth'));
const wanted = new URLSearchParams(location.search).get('lang');
let lang = wanted in TEXT ? wanted : (navigator.language || '').startsWith('ar') ? 'ar' : 'en';
let turns = []; // { question, idea, reply }
let shown = -1;
let busy = null;
let round = 0; // "Start again" makes a late answer from before it count for nothing

function make(tag, attributes = {}, ...children) {
  const element = document.createElement(tag);
  for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value);
  element.append(...children);
  return element;
}

// Text from the server is always added as text, never as HTML. Only his email becomes a link.
function withEmail(text) {
  return text.split(EMAIL).flatMap((part, i) => (i ? [make('a', { href: `mailto:${EMAIL}`, dir: 'ltr' }, EMAIL), part] : [part]));
}

function answerParts({ question, reply }) {
  const t = TEXT[lang];
  const parts = [make('p', { class: 'asked', dir: 'auto' }, question)];
  if (reply.kind === 'slow') return [...parts, make('p', { class: 'said' }, t.slow)];
  if (reply.kind === 'resting') return [...parts, make('p', { class: 'said' }, t.resting, ' ', make('a', { href: `/facts?lang=${lang}` }, t.facts))];
  parts.push(make('p', { class: 'said', dir: 'auto' }, ...withEmail(reply.answer)));

  const links = new Map(reply.proof.filter((p) => p.from.live).map((p) => [p.from.live, p.from.name]));
  if (links.size) parts.push(make('p', { class: 'links' }, ...[...links].map(([href, name]) => make('a', { href, target: '_blank', rel: 'noopener' }, `${t.open} `, make('bdi', {}, name)))));
  if (reply.proof.length) {
    parts.push(make('ul', { class: 'proof' }, ...reply.proof.map((p) => make('li', {},
      make('p', { lang: 'en', dir: 'ltr' }, `“${p.text}”`),
      make('p', { class: 'from' }, `${t.proof}: `, make('bdi', {}, p.from.name + (p.from.period ? `, ${p.from.period}` : '')))))));
  }
  return parts;
}

function thinking() {
  const mark = make('span', { class: 'thinking', role: 'img', 'aria-label': TEXT[lang].thinking });
  mark.innerHTML = '<svg viewBox="0 0 66 18" width="88" height="24" aria-hidden="true"><path d="M3 3l12 12M3 15L15 3"/><path d="M27 3l12 12M27 15L39 3"/><path d="M51 3l12 12M51 15L63 3"/></svg>';
  return mark;
}

function draw() {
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

  const left = PER_CLOTH - (cloth.count % PER_CLOTH);
  $('progress').textContent = cloth.count && left === PER_CLOTH ? t.finished : t.progress(left);

  if (busy) $('answer').replaceChildren(make('p', { class: 'asked', dir: 'auto' }, busy.question), thinking());
  else if (shown < 0) $('answer').replaceChildren(make('p', { class: 'hello' }, t.hello));
  else $('answer').replaceChildren(...answerParts(turns[shown]));

  $('turns').hidden = Boolean(busy) || turns.length < 2;
  $('position').textContent = t.of(shown + 1, turns.length);
  $('earlier').disabled = shown <= 0;
  $('later').disabled = shown >= turns.length - 1;
  $('send').disabled = Boolean(busy);

  const used = new Set([...turns, busy || {}].map((turn) => turn.idea));
  $('ideas').replaceChildren(...t.ideas.map((text, i) => [text, i]).filter(([, i]) => !used.has(i)).slice(0, 3).map(([text, i]) => {
    const button = make('button', { type: 'button' }, text);
    button.disabled = Boolean(busy);
    button.onclick = () => ask(text, i);
    return button;
  }));
}

async function ask(text, idea) {
  const question = text.trim();
  if (!question || busy) return;
  const mine = round;
  busy = { question, idea };
  $('question').value = '';
  cloth.wait();
  draw();
  scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); // watch the needle while waiting

  let reply;
  try {
    const response = await fetch('/api/ask', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ question, earlier: turns.slice(-3).map((turn) => turn.question) }),
      signal: AbortSignal.timeout(30000),
    });
    reply = await response.json();
    if (!TEXT.en[reply.kind] && !['answer', 'unknown', 'private', 'hello'].includes(reply.kind)) throw new Error('unexpected reply');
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
  draw();
  showAnswer();
}

// In a small window the card can sit behind the question box. Bring it up, but leave it when it is already in view.
function showAnswer() {
  const card = document.querySelector('.card').getBoundingClientRect();
  const free = $('form').getBoundingClientRect().top;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (Math.min(card.bottom, free) - card.top < Math.min(card.height, 170)) {
    scrollBy({ top: Math.min(card.top - 12, card.bottom - free + 12), behavior: calm ? 'auto' : 'smooth' });
  }
}

$('form').onsubmit = (event) => { event.preventDefault(); ask($('question').value); };
// An empty box follows the page, a written question follows its own language.
$('question').oninput = () => { $('question').dir = $('question').value ? 'auto' : document.documentElement.dir; };
$('earlier').onclick = () => { shown -= 1; draw(); };
$('later').onclick = () => { shown += 1; draw(); };
$('again').onclick = () => { round += 1; turns = []; shown = -1; busy = null; cloth.restart(); draw(); };
$('other').onclick = () => {
  lang = lang === 'ar' ? 'en' : 'ar';
  history.replaceState(null, '', `?lang=${lang}`);
  draw();
};
draw();
