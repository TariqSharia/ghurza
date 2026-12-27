const arabic = new URLSearchParams(location.search).get('lang') === 'ar';
const list = document.getElementById('list');
const back = document.getElementById('back');
const intro = document.getElementById('intro');

if (arabic) {
  document.documentElement.lang = 'ar';
  document.documentElement.dir = 'rtl';
  document.title = 'كل المعلومات: طارق';
  back.textContent = 'اطرحوا سؤالًا';
  intro.textContent = 'هذا كل ما تعرفه غرزة عن طارق، ولا تستخدم غيره في أي إجابة. السجلّ مكتوب بالإنجليزية.';
}
back.href = `/?lang=${arabic ? 'ar' : 'en'}`;

const add = (parent, tag, text) => {
  const element = document.createElement(tag);
  element.textContent = text;
  parent.append(element);
  return element;
};

try {
  const { facts } = await (await fetch('/api/facts')).json();
  const groups = Map.groupBy ? Map.groupBy(facts, (f) => f.from.name) : facts.reduce((m, f) => m.set(f.from.name, [...(m.get(f.from.name) || []), f]), new Map());
  for (const [name, items] of groups) {
    const { period, live, code } = items[0].from;
    add(list, 'h2', name);
    if (period) add(list, 'p', period);
    const ul = add(list, 'ul', '');
    items.forEach((item) => add(ul, 'li', item.text));
    if (live) add(list, 'a', 'Open it').href = live;
    if (code) add(list, 'a', 'Code').href = code;
  }
} catch {
  intro.textContent = arabic ? 'تعذّر تحميل الصفحة. يُرجى المحاولة بعد قليل.' : 'The facts could not be loaded. Please try again in a moment.';
}
