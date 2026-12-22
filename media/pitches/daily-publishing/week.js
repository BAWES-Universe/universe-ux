// Standalone, fictional walkthrough. No network, persistence or account access.
const $ = (s) => document.querySelector(s);
let arabic = false,
  reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
let scene = 0,
  tab = 'yours',
  notes = {},
  copied = null,
  timer,
  outlineTimer;
const t = (en, ar) => (arabic ? ar : en);
const button = (action, label, cls = '') =>
  `<button type="button" class="${cls}" data-do="${action}">${label}</button>`;
const primary = (action, label) => button(action, label, 'primary');
const face = (n) => `<i aria-hidden="true" class="face p${n}"></i>`;
const title = (n) =>
  [
    t('Gulf Quiz', 'مسابقة الخليج'),
    t('Moon Garden', 'حديقة القمر'),
    t('Palm Island', 'جزيرة النخيل'),
    t('Sunset Run', 'سباق الغروب'),
    t('Night Sky', 'سماء الليل'),
    t('Tidal Notes', 'مذكرات البحر'),
  ][n];
const maker = (n) => [t('Sara', 'سارة'), t('Omar', 'عمر'), t('Nour', 'نور'), t('Dana', 'دانة')][n % 4];
const studio = () => t('Falcon Studio', 'استوديو فالكون');
const library = () => t('Library', 'المكتبة');
const discover = () => t('Discover', 'استكشف');
const yours = () => t('Yours', 'أعمالك');
const keep = () => t('Continue with Brick', 'تابع مع بريك');
const done = () => t('Done today', 'أنجزت مهمة اليوم');
const teamNotice = () =>
  t(
    'Falcon Studio keeps this copy if you leave. Your own sharing settings stay the same.',
    'يحتفظ استوديو فالكون بهذه النسخة إذا غادرت. لن تتغير إعدادات المشاركة الخاصة بك.'
  );
const listingNotice = () =>
  t(
    'Once it passes the automatic check, people can find this page without the link.',
    'بعد اجتياز الفحص التلقائي، يمكن للناس العثور على الصفحة دون الرابط.'
  );
const days = () =>
  t(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], ['اثن', 'ثلا', 'أرب', 'خمي', 'جمع', 'سبت', 'أحد']);
const day = () => [0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 0][scene];
const earned = () => [1, 4, 5].includes(scene);
const improved = () => scene >= 4 && scene <= 9;
const inTeam = () => scene >= 3 && scene <= 8;
const script = () => [
  [
    t('Publish by link', 'انشر عبر رابط'),
    t(
      'Finish the quiz. Only someone with Sara’s link can open it.',
      'أكمل المسابقة. يمكن لمن لديه رابط سارة فقط فتحها.'
    ),
  ],
  [
    t('A private win', 'إنجاز شخصي'),
    t(
      'Monday is complete. Her team sees nothing. Try the calendar.',
      'اكتملت مهمة الإثنين. لا يرى الفريق شيئًا. افتح التقويم.'
    ),
  ],
  [
    t('Share with the team', 'شارك مع الفريق'),
    t('Give the team its own copy of Monday’s quiz.', 'أعطِ الفريق نسخته الخاصة من مسابقة الإثنين.'),
  ],
  [
    t('Two calendars', 'تقويمان'),
    t(
      'A day for the team. Sara still needs a new version. Go to the Library or ask Brick.',
      'يُحتسب اليوم للفريق. تحتاج سارة إلى نسخة جديدة. افتح المكتبة أو اطلب من بريك.'
    ),
  ],
  [
    t('A better quiz', 'مسابقة أفضل'),
    t(
      'Brick added another question. Tuesday counts once for each calendar.',
      'أضاف بريك سؤالًا. يُحتسب الثلاثاء مرة لكل تقويم.'
    ),
  ],
  [
    t('Ready for discovery', 'جاهزة للاستكشاف'),
    t(
      'The automatic check applies to Sara’s page. The team copy stays members-only.',
      'يخصّ الفحص صفحة سارة. تبقى نسخة الفريق للأعضاء فقط.'
    ),
  ],
  [
    t('Live on Discover', 'ظهرت في استكشف'),
    t(
      'Find Sara’s card and play. The listing gives no extra day.',
      'اعثر على بطاقة سارة والعب. الظهور لا يمنح يومًا إضافيًا.'
    ),
  ],
  [
    t('Listing failed', 'تعذّر الإدراج'),
    t('The check failed. Tuesday still counts.', 'لم ينجح الفحص. ما زال الثلاثاء محسوبًا.'),
  ],
  [
    t('Retry after midnight', 'إعادة المحاولة بعد منتصف الليل'),
    t(
      'Replay Tuesday’s saved result on Wednesday. No extra credit.',
      'استرجع نتيجة الثلاثاء يوم الأربعاء دون نقاط إضافية.'
    ),
  ],
  [
    t('Membership ended', 'انتهت العضوية'),
    t(
      'Try the old team link as a former member. No title, preview or team activity.',
      'جرّب رابط الفريق القديم بعد المغادرة. لن يظهر عنوان أو معاينة أو نشاط.'
    ),
  ],
  [
    t('First visit', 'الزيارة الأولى'),
    t('No past projects. Start with an idea or look around.', 'لا مشاريع سابقة. ابدأ بفكرة أو استكشف.'),
  ],
];
const colors = [
  ['#fa826a', '#ffd690', '#087899', '#063956'],
  ['#694aac', '#e08aba', '#342961', '#221b4b'],
  ['#41abb5', '#f5e7a3', '#118778', '#0a4b59'],
  ['#e45757', '#ffbd63', '#ab423b', '#742047'],
  ['#172452', '#635eaa', '#262754', '#100d30'],
  ['#5c95ea', '#ead8f9', '#4476bb', '#1c3466'],
];
let serial = 0;
function cover(n, compact = false, updated = improved()) {
  const k = n === 0 && updated ? 5 : n;
  const [sky, light, sea, shade] = colors[k],
    id = 'c' + ++serial;
  const moon = [1, 4].includes(n);
  const detail =
    n === 0 || n === 5
      ? '<path fill="#381f3d" d="M105 108h94l-18 12h-62Z"/><path stroke="#442442" stroke-width="3" d="M154 108V30"/><path fill="#fff1ca" d="M150 34v65h-42Z"/><path fill="#fff" d="M158 47v55h34Z"/><path fill="#eb5539" d="M154 28v12l21-6Z"/><path fill="#ffbe63" d="M112 111h75l-5 3h-65Z"/>'
      : moon
      ? '<path fill="#ffeac4" d="M110 24l3 9 9 3-9 3-3 9-3-9-9-3 9-3zm68 27 3 8 8 3-8 3-3 8-3-8-8-3 8-3z"/><path d="M44 133L129 49l44 47 29-24 75 68" fill="#251944"/><path fill="#fde3e2" d="M96 82l33-33 24 26-21-7-10 9-6-3Z"/>'
      : '<path d="M159 116Q152 79 175 47" fill="none" stroke="#371d3a" stroke-width="8"/><path fill="#173446" d="M169 52Q133 23 113 66l48-10q-35 10-20 33l29-33 26 25q10-21-16-32l44 14q-10-38-48-18 8-27-41-30Z"/><path fill="#332246" d="M76 124q77-25 152 0Z"/>';
  return `<span class="cover"><svg aria-hidden="true" viewBox="0 0 300 170" preserveAspectRatio="xMidYMid slice">
 <defs><linearGradient id="${id}" x2="0" y2="1"><stop stop-color="${sky}"/><stop offset=".58" stop-color="${light}"/><stop offset=".59" stop-color="${sea}"/><stop offset="1" stop-color="${shade}"/></linearGradient></defs>
 <path fill="url(#${id})" d="M0 0h300v170H0z"/><circle cx="209" cy="65" r="26" fill="#fff3ce"/>
 <path fill="#fff" opacity=".48" d="M0 49h44v-6h30v5h18v4H0zm244-5h24v-5h32v8h-56zM54 67h35v3H54z"/>
 <path fill="${shade}" opacity=".74" d="M0 56l30 13 23 20 24-9 50 21H0zm200 45 39-14 26 4 35-23v33Z"/>
 <path fill="#fff7cf" opacity=".7" d="M190 102h39v3h-39zm6 6h40v2h-40zm-3 7h28v3h-28zm-126-9h21v2H67zm-60 10h39v2H7zm103 10h44v2h-44zm125-2h43v2h-43z"/>${detail}
 </svg>${compact ? '' : '<strong>' + title(n) + '</strong>'}</span>`;
}
function controlBar() {
  const entries = script();
  $(
    '#tools'
  ).innerHTML = `<div class="row"><img class="logo" src="../../../site/logo.svg" alt="Universe"><span class="tag desktop-only">${t(
    'Interactive mock · fictional data',
    'نموذج تفاعلي · بيانات خيالية'
  )}</span></div>
 <div class="actions">${button(
   'motion',
   reduced ? t('Motion off', 'الحركة معطلة') : t('Reduce motion', 'قلّل الحركة')
 )}${button('lang', t('العربية', 'English'))}${button('reset', t('Restart', 'أعد البدء'))}</div>`;
  $('#guide').innerHTML = `<span class="tag">${t('Simulated', 'محاكاة')}</span><h1>${t(
    'Sara’s week',
    'أسبوع سارة'
  )}</h1><p>${entries[scene][1]}</p>
 <select aria-label="${t('Jump to scene', 'اختر مشهدًا')}" id="jump">${entries
    .map(([name], i) => `<option value="${i}" ${scene === i ? 'selected' : ''}>${name}</option>`)
    .join('')}</select>
 <div class="steps">${entries
   .slice(0, 7)
   .map(([name], i) =>
     button('scene-' + i, name, i === scene ? 'chosen' : i < scene && scene < 7 ? 'past' : '')
   )
   .join('')}</div>
 <div class="rule"></div><div class="split"><small>${t('Also try', 'جرّب أيضًا')}</small>${button(
    'scene-7',
    t('Exceptions', 'الحالات الخاصة'),
    'quiet'
  )}</div>`;
  $('#jump').onchange = (e) => go(Number(e.target.value));
}
function calendar(team = false) {
  return `<div class="week">${days()
    .map((d, i) => {
      const has = team
        ? i === 1 && inTeam()
        : scene !== 10 && ((i === 0 && scene >= 1) || (i === 1 && improved()));
      const cls = i === day() ? 'today' : '';
      // After the membership ends Tuesday stays earned, but its work is no longer accessible: a neutral mark, never its cover.
      const ended = !team && scene === 9 && i === 1;
      const mark = ended
        ? `<span class="blank earned" role="img" aria-label="${t('Day earned', 'يوم مكتمل')}"></span>`
        : has
        ? cover(0, true, i === 1 && improved())
        : '<span class="blank"></span>';
      const inside = `<small>${d}</small>` + mark;
      return has
        ? button((team ? 'teamday-' : 'day-') + i, inside, cls)
        : `<div class="${cls}">${inside}</div>`;
    })
    .join('')}</div>`;
}
function intent() {
  const a = [
    ['publish', t('Publish by link', 'انشر عبر رابط')],
    ['copy', t('Copy link', 'انسخ الرابط')],
    ['team', t('Add a team copy', 'أضف نسخة للفريق')],
    ['land-library', t('See it there', 'شاهدها هناك')],
    ['teamday-1', t('View team copy', 'اعرض نسخة الفريق')],
    ['status', t('View status', 'اعرض الحالة')],
    ['land-discover', t('See it on Discover', 'شاهدها في استكشف')],
    ['status', t('View status', 'اعرض الحالة')],
    ['retry', t('Retry publish', 'أعد محاولة النشر')],
  ][scene];
  const next = [
    null,
    [2, t('Go to Tuesday', 'انتقل للثلاثاء')],
    null,
    ['brick', t('Ask Brick', 'اطلب من بريك')],
    ['list', t('Share my page', 'شارك صفحتي')],
    [6, t('Go to Wednesday', 'انتقل للأربعاء')],
    null,
    [5, t('Check again', 'أعد الفحص')],
    null,
  ][scene];
  return (
    primary(...a) + (next ? button(typeof next[0] === 'number' ? 'scene-' + next[0] : next[0], next[1]) : '')
  );
}
const draftRow = () =>
  copied === null
    ? ''
    : `<div class="row summary">${face(copied % 4)}<div><b>${title(copied)}</b><br><small>${t(
        'Private draft · Copied from ',
        'مسودة خاصة · من أعمال '
      )}${maker(copied)}</small></div>${button('play-' + copied, t('Try it', 'جرّبها'), 'quiet')}</div>`;
function personal() {
  const draft = draftRow();
  if (scene === 10)
    return (
      draft +
      `<div class="block card">${cover(0)}<h2>${t(
        'What will you make today?',
        'ماذا ستصنع اليوم؟'
      )}</h2><div class="actions">${primary('scene-0', t('Make something', 'اصنع شيئًا'))}${button(
        'tab-discover',
        t('Explore ideas', 'استكشف الأفكار')
      )}</div></div>`
    );
  const lines = [
    t('What would you change today?', 'ماذا ستغيّر اليوم؟'),
    done(),
    t('Share Monday’s quiz', 'شارك مسابقة الإثنين'),
    t('Added to Falcon Studio', 'تمت الإضافة إلى استوديو فالكون'),
    done(),
    t('Checking for Discover', 'جارٍ الفحص للظهور في استكشف'),
    t('Your quiz is on Discover', 'مسابقتك في استكشف'),
    t('Couldn’t list your quiz', 'تعذّر إدراج المسابقة'),
    t('Connection lost', 'انقطع الاتصال'),
  ];
  const help = [
    t(
      'Try the quiz, then publish it to finish your daily quest.',
      'جرّب المسابقة ثم انشرها لإنجاز مهمتك اليومية.'
    ),
    t(
      'Anyone with the link can open it. Only you see your calendar.',
      'يمكن لأي شخص لديه الرابط فتحها. أنت فقط ترى تقويمك.'
    ),
    t('A team copy stays separate from your link.', 'نسخة الفريق مستقلة عن رابطك.'),
    t(
      'Your team has the quiz. Publish a new version for today’s quest.',
      'المسابقة الآن لدى فريقك. انشر نسخة جديدة لمهمة اليوم.'
    ),
    t(
      'The team can play the new round. Your own page still has the earlier quiz.',
      'يمكن للفريق لعب الجولة الجديدة. لا تزال صفحتك تعرض المسابقة السابقة.'
    ),
    t('Your link works now. Today’s quest is complete.', 'الرابط يعمل الآن. اكتملت مهمة اليوم.'),
    t('Published yesterday. Today’s quest is still open.', 'نُشرت أمس. مهمة اليوم لا تزال مفتوحة.'),
    t('It’s off Discover. Tuesday’s publishing day is safe.', 'ليست في استكشف. بقي إنجاز الثلاثاء محفوظًا.'),
    t(
      'The update was saved just before midnight. Try sending the same request again.',
      'حُفظ التحديث قبل منتصف الليل. جرّب إرسال الطلب نفسه مجددًا.'
    ),
  ];
  return `<div class="block">${draft}
  <article class="card hero">${button('play-0', cover(0), 'artwork')}
   <section class="block"><b class="tag ${earned() ? 'good' : ''}">${earned() ? '✓ ' : ''}${t(
    'Daily quest',
    'المهمة اليومية'
  )} · ${days()[day()]}</b>
   <h2>${lines[scene]}</h2><p class="muted">${help[scene]}</p><div class="actions">${intent()}</div></section>
  </article>
  <div class="block card">
   <div class="split"><h3>${t('Your week', 'أسبوعك')}</h3>${button(
    'recap',
    t('Weekly recap', 'ملخص الأسبوع'),
    'quiet'
  )}</div>
   ${calendar()}<div class="split"><small>${t(
    'Only you · N points · N-day streak',
    'لك فقط · N نقاط · سلسلة من N أيام'
  )}</small>${earned() ? button('note', t('Learning note', 'ملاحظة خاصة'), 'quiet') : ''}</div>
  </div>
  <div class="split summary"><div class="identity">${face(0)}<div><b>${title(0)}</b><br><small>${t(
    'Latest draft',
    'آخر مسودة'
  )}</small></div></div>${button('brick', keep())}</div>
  ${button('pin', t('Preview a profile pin', 'عاين تثبيت مشروع في ملفك'))}</div>`;
}
function gallery(team) {
  const items = [1, 2, 3, 4, 5];
  if (team ? inTeam() : scene === 6) items.splice(1, 0, 0);
  const cards = (list) =>
    '<div class="gallery">' +
    list
      .map((n) =>
        button(
          'play-' + n,
          cover(n) +
            '<footer class="identity">' +
            face(n % 4) +
            '<div>' +
            maker(n) +
            '<br><small>' +
            (team ? studio() : t('Play', 'العب')) +
            '</small></div></footer>',
          'artwork'
        )
      )
      .join('') +
    '</div>';
  if (team && !inTeam())
    return `<div class="card block"><h2>${studio()}</h2><p>${t(
      'Only team members can open this Library.',
      'هذه المكتبة لأعضاء الفريق فقط.'
    )}</p>${primary('scene-2', t('Add from Yours', 'أضف من أعمالك'))}</div>`;
  return `<div class="block">
 <h2>${
   team ? t('Made in Falcon Studio', 'من أعمال استوديو فالكون') : t('New from the community', 'جديد المجتمع')
 }</h2>
 ${cards(items)}
 ${
   team
     ? `<div class="block card"><div class="split"><h3>${t(
         'Publishing activity',
         'نشاط النشر'
       )}</h3><span class="tag">${t('Members', 'الأعضاء')}</span></div>
 <div class="identity">${face(0)}<div><b>${maker(0)}</b><br><small>${t(
         'N team points · N-day streak',
         'N نقاط للفريق · سلسلة من N أيام'
       )}</small></div></div>
 ${calendar(true)}<small>${t(
         'Only days shared with this team count here.',
         'تُحتسب أيام المشاركة مع هذا الفريق فقط.'
       )}</small></div>
 <h3>${t('Friday Arcade', 'ألعاب الجمعة')}</h3>${cards([2, 1, 0])}`
     : `<h3>${t('Picked for you', 'مختارات لك')}</h3>${cards([3, 5, 2])}`
 }
 </div>`;
}
function render(animate = false) {
  // The controls are rebuilt below: remember which one had focus so its replacement can take it
  const focused = document.activeElement?.closest?.('[data-do]')?.dataset.do;
  document.documentElement.lang = t('en', 'ar');
  document.documentElement.dir = t('ltr', 'rtl');
  document.body.classList.toggle('reduce', reduced);
  controlBar();
  $('#bar').innerHTML =
    `<div class="identity">${face(0)}<div><b class="big">${t('Artifacts', 'الأعمال')}</b><br><small>${maker(
      0
    )} · ${days()[day()]}</small></div></div>` +
    (scene < 6
      ? button('scene-' + (scene + 1), t('Next scene', 'المشهد التالي'), 'quiet')
      : button('scene-0', t('Start again', 'ابدأ من جديد'), 'quiet'));
  $('#tabs').innerHTML = [discover(), library(), yours()]
    .map((s, i) => {
      const key = ['discover', 'library', 'yours'][i];
      return button('tab-' + key, s, tab === key ? 'active' : '');
    })
    .join('');
  $('#tabs .active').setAttribute('aria-current', 'page');
  const host = $('#scroll');
  host.innerHTML =
    scene === 9 && tab === 'library'
      ? `<section class="card block"><h2>${t(
          'This link is no longer available',
          'لم يعد هذا الرابط متاحًا'
        )}</h2>
  <p>${t(
    'Your membership ended. Your earned days are still yours.',
    'انتهت عضويتك. ما زالت أيام إنجازك محفوظة.'
  )}</p>
  ${primary('tab-yours', yours())}</section>`
      : tab === 'yours'
      ? scene === 9
        ? draftRow() +
          '<div class="card block"><h3>' +
          t('Your week', 'أسبوعك') +
          '</h3>' +
          calendar() +
          '<small>' +
          t('Restricted items stay hidden.', 'تبقى الأعمال المقيّدة مخفية.') +
          '</small></div>'
        : personal()
      : gallery(tab === 'library');
  if (animate && !reduced && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const origin = host.querySelector('.hero .cover').getBoundingClientRect();
    const destination = host.querySelector('.today .cover');
    const end = destination.getBoundingClientRect();
    destination.animate(
      [
        {
          transform:
            'translate(' +
            (origin.left - end.left + (origin.width - end.width) / 2) +
            'px,' +
            (origin.top - end.top + (origin.height - end.height) / 2) +
            'px) scale(1.6)',
          opacity: 0.45,
        },
        { transform: 'none', opacity: 1 },
      ],
      { duration: 510, easing: 'ease-out' }
    );
  }
  host.scrollTop = 0;
  if (focused && (!document.activeElement || document.activeElement === document.body)) {
    $(`[data-do="${CSS.escape(focused)}"]`)?.focus({ preventScroll: true });
  }
}
function go(n) {
  scene = n;
  tab = n === 9 ? 'library' : 'yours';
  render(n === 1 || n === 4);
  $('#scroll').focus({ preventScroll: true });
}
function announce(s) {
  clearTimeout(timer);
  $('#live').textContent = s;
  timer = setTimeout(() => ($('#live').textContent = ''), 2400);
}
function modal(heading, content) {
  const dlg = $('dialog');
  dlg.innerHTML =
    '<div class="block"><div class="split"><h2 id="title">' +
    heading +
    '</h2>' +
    button('dismiss', t('Close', 'إغلاق'), 'quiet') +
    '</div>' +
    content +
    '</div>';
  dlg.showModal();
  return dlg;
}
function play(n, old = false) {
  const answers = [
    [
      t('Which boat once carried pearl divers?', 'أي قارب كان ينقل الغواصين بحثًا عن اللؤلؤ؟'),
      t('Dhow', 'المحمل الشراعي'),
      t('Ferry', 'العبّارة'),
    ],
    [t('What lights the moon?', 'ما الذي يضيء القمر؟'), t('The Sun', 'الشمس'), t('Mars', 'المريخ')],
    [t('What grows on a date palm?', 'ماذا ينمو على النخيل؟'), t('Dates', 'التمر'), t('Figs', 'التين')],
    [t('Where does the sun set?', 'أين تغرب الشمس؟'), t('West', 'الغرب'), t('East', 'الشرق')],
    [t('Which one is a star?', 'أيّهما نجم؟'), t('The Sun', 'الشمس'), t('Venus', 'الزهرة')],
    [
      t('What pulls most strongly on our tides?', 'ما الذي يؤثر أكثر في المد والجزر؟'),
      t('The Moon', 'القمر'),
      t('Jupiter', 'المشتري'),
    ],
  ];
  const [q, a, b] = answers[n];
  const extra = n === 0 && improved() && !old;
  modal(
    title(n),
    cover(n, true, improved() && !old) +
      '<b>' +
      q +
      '</b>' +
      button('wrong', b) +
      button(extra ? 'round' : 'correct', a) +
      '<small id="response" role="status"></small><div class="actions">' +
      button('dismiss', t('Back', 'رجوع')) +
      (tab === 'discover' ? button('copydraft-' + n, t('Make my copy', 'أنشئ نسختي')) : '') +
      '</div>'
  );
}
function action(s) {
  const dlg = $('dialog');
  if (s === 'wrong' || s === 'correct') {
    $('#response').textContent =
      s === 'wrong' ? t('Try again', 'حاول مرة أخرى') : t('Correct!', 'إجابة صحيحة!');
    return;
  }
  if (s === 'save') notes[day()] = $('textarea').value;
  if (dlg.open) dlg.close();
  clearTimeout(timer);
  $('#live').textContent = '';
  if (s === 'dismiss') return;
  const [kind, id] = s.split('-');
  if (kind === 'scene') return go(Number(id));
  if (kind === 'tab' || kind === 'land') {
    tab = id;
    render();
    if (kind === 'land') {
      const tile = $('[data-do="play-0"]');
      tile?.scrollIntoView({ block: 'nearest' });
      tile?.focus({ preventScroll: true });
      tile?.classList.add('highlight');
      clearTimeout(outlineTimer);
      outlineTimer = setTimeout(() => tile?.classList.remove('highlight'), 1900);
    }
    return;
  }
  if (kind === 'copydraft') {
    copied = Number(id);
    tab = 'yours';
    render();
    // The copy button is gone from the new screen: focus the private draft's own action
    if (!document.activeElement || document.activeElement === document.body) {
      $(`[data-do="play-${copied}"]`)?.focus({ preventScroll: true });
    }
    announce(t('Private draft · Original maker credited', 'مسودة خاصة · محفوظة باسم الصانع الأصلي'));
    return;
  }
  if (kind === 'play') return play(Number(id));
  if (kind === 'teamday' || kind === 'day') {
    if (scene === 9 && id === '1')
      return modal(days()[1], t('Day earned · No accessible work', 'يوم مكتمل · لا أعمال متاحة'));
    return modal(
      days()[Number(id)],
      cover(0, false, id === '1' && improved()) +
        '<p>' +
        t('Published that day', 'نُشر في هذا اليوم') +
        '</p>' +
        primary(id === '0' ? 'older' : 'play-0', t('Open this version', 'افتح هذه النسخة')) +
        (kind === 'day' ? button('brick', keep()) : '')
    );
  }
  switch (s) {
    case 'motion':
      reduced = !reduced;
      render();
      break;
    case 'lang':
      arabic = !arabic;
      render();
      break;
    case 'reset':
      notes = {};
      copied = null;
      go(0);
      break;
    case 'publish':
      modal(
        t('Publish your quiz?', 'هل تنشر مسابقتك؟'),
        cover(0) +
          '<p>' +
          t(
            'Anyone with the link can open it. It won’t appear in Discover.',
            'يمكن لمن لديه الرابط فتحها. لن تظهر في استكشف.'
          ) +
          '</p>' +
          primary('scene-1', t('Publish', 'انشر'))
      );
      break;
    case 'copy':
      announce(t('Simulated copy · Clipboard unchanged', 'محاكاة نسخ · لم تتغير الحافظة'));
      break;
    case 'team':
      modal(
        t('Add a team copy?', 'هل تضيف نسخة للفريق؟'),
        cover(0) +
          '<b>' +
          t(
            'Monday’s version · All current and future members',
            'نسخة الإثنين · كل الأعضاء الحاليين والمستقبليين'
          ) +
          '</b><p>' +
          teamNotice() +
          '</p>' +
          primary('scene-3', t('Add to Falcon Studio', 'أضف إلى استوديو فالكون'))
      );
      break;
    case 'brick':
      modal(
        keep(),
        cover(0) +
          t('Your latest draft opens in chat.', 'تُفتح مسودتك الأخيرة في المحادثة.') +
          (scene === 3
            ? '<b>' +
              t(
                '“Add a question about tides and update our team copy.”',
                '«أضف سؤالًا عن المد والجزر وحدّث نسخة الفريق.»'
              ) +
              '</b><small>' +
              teamNotice() +
              '</small>' +
              primary('scene-4', t('Ask Brick to publish', 'اطلب من بريك النشر'))
            : button('dismiss', t('Back to Yours', 'ارجع إلى أعمالك')))
      );
      break;
    case 'list':
      modal(
        t('Publish on your page?', 'هل تنشر على صفحتك؟'),
        cover(0) +
          '<b>' +
          t('Anyone with the link', 'كل من لديه الرابط') +
          '</b><p>' +
          listingNotice() +
          '</p>' +
          primary('scene-5', t('Publish and turn Discover on', 'انشر وفعّل الظهور في استكشف'))
      );
      break;
    case 'status':
      modal(
        discover(),
        scene === 7
          ? t(
              'Check your page and try again. Your day stays earned.',
              'راجع صفحتك وحاول مجددًا. يبقى إنجازك محفوظًا.'
            )
          : t(
              'Checking your page. Your team copy will never be listed.',
              'جارٍ فحص صفحتك. لن تُدرج نسخة الفريق.'
            )
      );
      break;
    case 'retry':
      modal(
        t('Already published on Tuesday', 'نُشرت بالفعل يوم الثلاثاء'),
        t('Same version. Wednesday’s quest is still open.', 'النسخة نفسها. لا تزال مهمة الأربعاء مفتوحة.')
      );
      break;
    case 'note':
      modal(
        t('Only you', 'لك فقط'),
        '<label for="note">' +
          t('What did you learn today?', 'ماذا تعلّمت اليوم؟') +
          '</label><textarea id="note"></textarea>' +
          primary('save', t('Save for this demo', 'احفظ في هذا العرض'))
      );
      $('textarea').value = notes[day()] || '';
      break;
    case 'save':
      announce(t('Saved until restart', 'محفوظة حتى إعادة البدء'));
      break;
    case 'recap':
      modal(
        t('Weekly recap', 'ملخص الأسبوع'),
        calendar() +
          '<p>' +
          t(
            'Publishing days are marked with your work. A freeze keeps your streak and leaves that day empty.',
            'تظهر أعمالك في أيام النشر. يحافظ التجميد على السلسلة ويترك اليوم فارغًا.'
          ) +
          '</p>'
      );
      break;
    case 'pin':
      modal(
        t('What I changed and why', 'ما غيّرته ولماذا'),
        cover(0) +
          t(
            'Private preview. Only versions you deliberately share and keep public can appear here.',
            'معاينة خاصة. لا تظهر إلا النسخ التي تشاركها عمدًا وتُبقيها عامة.'
          ) +
          (scene >= 5
            ? '<b>' +
              t(
                'I added tides so players could try a second round.',
                'أضفت المد والجزر ليجرّب اللاعبون جولة أخرى.'
              ) +
              '</b>' +
              button('older', t('Try Monday’s quiz', 'جرّب مسابقة الإثنين')) +
              button('play-0', t('Try Tuesday’s quiz', 'جرّب مسابقة الثلاثاء'))
            : '') +
          '<small>' +
          t('By Sara · Made with Brick', 'من سارة · بمساعدة بريك') +
          '</small>'
      );
      break;
    case 'older':
      play(0, true);
      break;
    case 'round':
      modal(
        title(0),
        t('Which has the biggest effect on tides?', 'ما الذي يؤثر أكثر في المد والجزر؟') +
          button('correct', t('The Moon', 'القمر')) +
          button('wrong', t('Jupiter', 'المشتري')) +
          '<small id="response" role="status"></small>'
      );
      break;
  }
}
document.addEventListener('click', (e) => {
  const control = e.target.closest('[data-do]');
  if (control) action(control.dataset.do);
});
render();
