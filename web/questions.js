// Ready questions. `about` names the facts that answer one, so the page can suggest what was not shown yet.
export const QUESTIONS = [
  { about: ['all'], en: 'What has he built?', ar: 'ماذا بنى حتى الآن؟' },
  { about: ['ets-1'], en: 'What has he delivered at work?', ar: 'ماذا أنجز في وظيفته؟' },
  { about: ['ets-2'], en: 'What does he do when a live system breaks?', ar: 'ماذا يفعل عندما يتعطّل نظام يعمل؟' },
  { about: ['ets-5'], en: 'Has he led other developers?', ar: 'هل قاد مطوّرين آخرين؟' },
  { about: ['ets-3'], en: 'Does he work with clients directly?', ar: 'هل يتعامل مع العملاء مباشرة؟' },
  { about: ['ets-10'], en: 'Which difficult bug has he solved?', ar: 'ما الخلل الصعب الذي حلّه؟' },
  { about: ['ets-8'], en: 'Which systems has he connected?', ar: 'ما الأنظمة التي ربطها ببعضها؟' },
  { about: ['ets-11', 'ets-12'], en: 'What has he improved at work?', ar: 'ماذا حسّن في عمله؟' },
  { about: ['ets-7'], en: 'Who asks him for help?', ar: 'من يطلب مساعدته؟' },
  { about: ['pro-1'], en: 'What is Tendopost?', ar: 'ما هو Tendopost؟' },
  { about: ['pro-2', 'pro-3'], en: 'How does Tendopost send so many emails?', ar: 'كيف يرسل Tendopost هذا العدد من الرسائل؟' },
  { about: ['pro-4'], en: 'How did he put Tendopost online?', ar: 'كيف نشر Tendopost على الإنترنت؟' },
  { about: ['job-1'], en: 'What does his Telegram job bot do?', ar: 'ماذا يفعل بوت الوظائف الذي بناه على Telegram؟' },
  { about: ['tfr-1'], en: 'What did he do for Future Rize?', ar: 'ماذا قدّم لموقع Future Rize؟' },
  { about: ['braid-1'], en: 'What is Braid?', ar: 'ما هو Braid؟' },
  { about: ['braid-2'], en: 'How was Braid tested?', ar: 'كيف اختُبر Braid؟' },
  { about: ['nam-1'], en: 'What is Namliyeh?', ar: 'ما هو Namliyeh؟' },
  { about: ['nam-2'], en: 'What can Namliyeh do at home?', ar: 'بماذا يفيد Namliyeh في البيت؟' },
  { about: ['ghz-1'], en: 'How were you built?', ar: 'كيف بُنيت غرزة؟' },
  { about: ['ghz-2'], en: 'How do I know you are not inventing this?', ar: 'كيف أتأكد أن الإجابات ليست مختلقة؟' },
  { about: ['cfp-1'], en: 'Has he taught others?', ar: 'هل درّس آخرين؟' },
  { about: ['edu-4'], en: 'What was he doing in Seoul?', ar: 'ماذا كان يفعل في سيول؟' },
  { about: ['edu-1', 'edu-3'], en: 'What did he study?', ar: 'ماذا درس؟' },
  { about: ['edu-2', 'cv-9'], en: 'Is he certified in Appian?', ar: 'هل لديه شهادات في Appian؟' },
  { about: ['cv-5'], en: 'Which programming languages does he use?', ar: 'ما لغات البرمجة التي يستخدمها؟' },
  { about: ['cv-6'], en: 'Which databases does he know?', ar: 'ما قواعد البيانات التي يعرفها؟' },
  { about: ['cv-3'], en: 'Which languages does he speak?', ar: 'ما اللغات التي يتحدثها؟' },
  { about: ['none'], en: 'Has he used Kubernetes?', ar: 'هل عمل على Kubernetes؟' },
];

const group = (id) => id.split('-')[0];
// Another order for every visit.
const order = QUESTIONS.map((_, i) => i).sort(() => Math.random() - 0.5);

// One question that goes deeper into the last answer, then questions about things not mentioned yet.
export function suggest(asked, seen, last, amount = 3) {
  // The question without an answer in the record waits a little: it shows that Ghurza does not guess.
  const free = order.filter((i) => (asked.size > 2 || QUESTIONS[i].about[0] !== 'none') && !asked.has(i) && !QUESTIONS[i].about.every((id) => seen.has(id)));
  const seenGroups = new Set([...seen].map(group));
  const lastGroups = new Set(last.map(group));
  const has = (i, groups) => QUESTIONS[i].about.some((id) => groups.has(group(id)));
  const picks = [];
  const take = (list, limit) => {
    for (const i of list) {
      const topic = group(QUESTIONS[i].about[0]);
      if (picks.length >= limit) return;
      if (!picks.includes(i) && !picks.some((p) => group(QUESTIONS[p].about[0]) === topic)) picks.push(i);
    }
  };
  if (!asked.size && !seen.size) picks.push(0);
  else if (lastGroups.size <= 2) take(free.filter((i) => has(i, lastGroups)), 1);
  take(free.filter((i) => !has(i, seenGroups)), amount);
  take(free, amount);
  return picks;
}
