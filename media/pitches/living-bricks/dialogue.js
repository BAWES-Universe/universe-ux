// Demo stand-in for the mood that accompanies a reply in Universe.
// This only sees the person's message. The renderer resolves it against step states.
function personMood(input) {
  const text = String(input ?? '').normalize('NFKC').trim().toLowerCase()
    .replace(/[’‘]/g,"'").replace(/[أإآ]/g,'ا').replace(/[\u064B-\u065Fـ]/g,'');
  if (/😠|😡|\b(annoyed|angry|furious|frustrated|stupid|idiot|hate you|shut up|dumb)\b|غبي|معصب/.test(text)) return 'annoyed';
  if (/😟|😢|\b(sad|lonely|bad day|tired|upset|stressed|worried|nervous|anxious)\b|زعلان|تعبان|متوتر|قلقان/.test(text)) return 'worried';
  if (/😒|\b(meh|lame|bad joke|not funny|unimpressed|boring|terrible)\b|بايخة|مو مضحك/.test(text)) return 'unimpressed';
  if (/😕|\b(confused|puzzled|i don't understand|that's wrong|not what i meant)\b|محتار|مو جذي/.test(text)) return 'puzzled';
  if (/😏|\b(just kidding|just joking|just teasing|knock knock|you're such a square|you silly brick)\b|امزح|اتغشمر/.test(text)) return 'cheeky';
  if (/👋|\b(bye|goodbye|see you|goodnight)\b|مع السلامة|باي/.test(text)) return 'waving';
  if (/😄|🎉|\b(we did it|we made it|i'm so happy|hooray|yay|woohoo)\b|نجحنا|سويناها|فزنا/.test(text)) return 'happy';
  if (/🙂|\b(thanks|thank you|cheers|thx|great job|well done)\b|شكرا|مشكور|يعطيك العافية/.test(text)) return 'content';
  return '';
}

function createConversation() {
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const arabicDays = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
  const jokes = [
    'Why did the Brick get promoted? It was supporting the whole team.',
    'Why did the calendar look nervous? Its days were numbered.',
    'I told the team I needed space. They built me another Universe.',
    'I tried writing a joke about a wall. It needs a little more build-up.'
  ];
  const arabicJokes = ['ليش الطابوقة ما تغيب عن الدوام؟ لأنها شايلة الفريق كله.', 'قلت لهم أبي مساحة، قاموا بنوا لي عالم كامل!'];
  const surprises = ['Try a silent launch. Post a single orange square, then reveal what it means an hour later.',
    'Hide a tiny golden Brick in the launch room. Let the first person who spots it name the next event.',
    'Give everyone ten seconds to build a sentence together, one word each. Use it as the launch toast.'];
  let state;
  function reset() {
    state = {day: 2, pending: null, topic: '', joke: 0, idea: 0, copy: 0, arabic: false};
  }
  reset();
  function getBrief(ar = false) {
    if (ar) return {title:'موجز الإطلاق', body:arabicDays[state.day] + '، ٦ مساءً بتوقيت الكويت · ١٬٢٠٠ د.ك',
      details:'افتتاح غرفة المجتمع في Universe.\n٥:٣٠ · نورة تختبر الصوت والدخول.\n٦:٠٠ · عمر يرحّب بالزوار.\n٦:١٥ · نورة تعرض تجربة بريك.\nالميزانية تشمل ٣٠٠ د.ك للإعلانات.\nبيانات تجريبية محلية.'};
    return {title:'Launch brief', body:days[state.day] + ' · 6 PM Kuwait time · KWD 1,200',
      details:'Open the Universe community room to first-time visitors.\n\n5:30 PM · Noor checks sound and guest access.\n6:00 PM · Omar welcomes visitors.\n6:15 PM · Noor demos Brick.\n\nBudget includes KWD 300 for ads. All times are local to Kuwait.\n\nSample project · Local demo only.'};
  }
  // Arabic day names match as whole words. Without the article, "احد" and "اثنين" mean "one" and "two",
  // so those two need the article or "يوم" in front.
  function namesArabicDay(q, day) {
    const stem = day.replace(/[أإآ]/g,'ا').slice(2);
    const lead = stem === 'احد' || stem === 'اثنين' ? '(?:[وفب]?ال|لل|[وف]?عال|[وفبل]?يوم )' : '(?:[وفبل]?ال|لل|[وف]?عال|[وفبل])?';
    return new RegExp('(?<!\\p{L})' + lead + stem + '(?!\\p{L})', 'u').test(q);
  }
  // "قصة" as a whole word, not inside "ناقصة".
  const arabicStory = /(?<!\p{L})(?:[وفب]?ال|لل|[وفبل])?قص[ةه](?!\p{L})/u;
  function reply(input) {
    const raw = String(input ?? '').trim();
    const q = raw.normalize('NFKC').toLowerCase().replace(/[’‘]/g,"'").replace(/[أإآ]/g,'ا').replace(/[\u064B-\u065Fـ]/g,'').replace(/[^\p{L}\p{N}' ]/gu,' ').replace(/\s+/g,' ').trim();
    const ar = /[\u0600-\u06ff]/.test(raw) || (!q && state.arabic);
    state.arabic = ar;
    const say = (en,arabic) => ar ? arabic : en;
    const dayName = i => ar ? arabicDays[i] : days[i];
    const when = dayName(state.day);
    const next = say(['Find the launch brief','What about the budget?','Tell me a joke'],['هات موجز الإطلاق','شنو الميزانية؟','قول نكتة']);
    const briefChoices = say(['Summarize it','What about the budget?','Move launch to Thursday'],['لخصه','شنو الميزانية؟','خله الخميس']);
    const mood = personMood(raw);
    const step = (kind,duration,state='done') => ({kind,duration,state});
    const read = [step('read',1.25)];
    const write = [step('write',1.55)];
    const search = [step('search',1.5)];
    function answer(text,choices=next,steps=[],card) {
      const response = {text,mood,choices:choices.slice(0,3),steps};
      if (card) response.card=card;
      return response;
    }
    function approval(text,choices) {
      return answer(text,choices,[step('other',.65,'waiting')],{
        title:say('Approve date change?','نغيّر الموعد؟'),
        body:when+' → '+dayName(state.pending)+say(' · 6 PM Kuwait time',' · ٦ مساءً بتوقيت الكويت'),
        details:say('Only the date in this demo brief will change. No one will be notified.', 'بس يتغيّر التاريخ في هالتجربة. ما راح يوصل إشعار لأحد.')
      });
    }
    const stop = /^(stop|pause|never mind|nevermind|cancel|forget it|no thanks|leave it|خلاص|وقف|بس|الغاء|الغي|كنسل)( please)?$/.test(q);
    const no = /^(no|nope|nah|لا|لأ|مو الحين)$/.test(q);
    if (stop || (no && state.pending !== null)) {
      const hadPending = state.pending !== null;
      state.pending = null;
      return answer(hadPending ? say('Cancelled. Launch is still on ' + when + '.', 'ألغيت التغيير. الإطلاق باقي يوم ' + when + '.') : say('Stopped.','وقفت.'));
    }
    const yes = /^(yes|yep|yeah|ok|okay|confirm|approve|go ahead|do it|yes please|yes confirm|confirm change|confirm move|move it|اي|ايه|نعم|تمام|اكد|موافق|اكد التغيير|توكل على الله)$/.test(q);
    if (yes && state.pending !== null) {
      state.day = state.pending;
      state.pending = null;
      state.topic='brief';
      return answer(say('Moved the demo launch to ' + dayName(state.day) + ' at 6 PM. No invitations went out.',
        'عدّلت موعد الإطلاق التجريبي إلى ' + dayName(state.day) + '، الساعة ٦. ما أرسلت دعوات.'),
        say(['Show the brief','Draft an invite','Who’s on the team?'],['هات الموجز','اكتب دعوة','منو بالفريق؟']),write,getBrief(ar));
    }
    const target = days.findIndex((d,i) => new RegExp('\\b'+d.toLowerCase()+'\\b').test(q) || namesArabicDay(q, arabicDays[i]));
    const move = /\b(move|reschedule|postpone|switch|change|push|shift|delay|bring forward)\b|غير الموعد|اجل|خله|خلها|انقل|بدل/.test(q) || (/\bmake it\b/.test(q) && (target >= 0 || /\b(earlier|later|tomorrow|next week)\b/.test(q)));
    const correction = /^(no |actually |how about |what about |instead |لا |قصدي |بدل )/.test(q);
    if (move || (target >= 0 && (state.pending !== null || correction || q === days[target].toLowerCase() || q.length<11))) {
      state.pending = null;
      if (/\b(don't|do not|never|cancel)\b|لا تغير/.test(q)) return answer(say('Keeping the launch on ' + when + '.', 'بخلي الإطلاق يوم ' + when + '.'));
      if (target < 0) return answer(say('Which day should the demo launch move to?', 'أي يوم تبي الإطلاق التجريبي؟'),say(['Thursday','Friday','Cancel'],['الخميس','الجمعة','إلغاء']));
      if (state.day === target) return answer(say('It’s already set for ' + when + ' at 6 PM.', 'الموعد أصلاً يوم ' + when + ' الساعة ٦.'),briefChoices);
      state.pending=target;
      const alt = target === 5 ? 4 : 5;
      return approval(say('Move the demo launch from ' + when + ' to ' + dayName(target) + ' at 6 PM Kuwait time?',
        'أنقل الإطلاق التجريبي من ' + when + ' إلى ' + dayName(target) + ' الساعة ٦ بتوقيت الكويت؟'),
        say(['Confirm move','No, '+dayName(alt),'Cancel'],['أكّد التغيير','لا، '+dayName(alt),'إلغاء']));
    }
    if (state.pending !== null && /\b(why|what changes|what will happen)\b|ليش/.test(q))
      return approval(say('Only the date in this demo brief will change. No one will be notified.', 'بس يتغيّر التاريخ في هالتجربة. ما راح يوصل إشعار لأحد.'),say(['Confirm move','Cancel'],['أكّد التغيير','إلغاء']));
    state.pending=null;
    if (/\b(locked|private|restricted|confidential|secret file|unlock|permission|access denied)\b|مقفل|خاص|سري/.test(q) || (state.topic==='locked' && /try again|retry|حاول/.test(q))) {
      state.topic='locked';
      return answer(say('That file is locked. I can read the shared launch brief or draft an access request.', 'الملف مقفل. أقدر أفتح الموجز المشترك أو أكتب طلب صلاحية.'),say(['Show the brief','Draft access request','Try again'],['هات الموجز','اكتب طلب صلاحية','حاول مرة ثانية']),[step('search',1.1),step('read',1.05,'failed')]);
    }
    if (/\b(reply error|simulate error)\b/.test(q))
      return {...answer(say('I couldn’t finish that reply. Please try again.', 'ما قدرت أكمل الرد. جرّب مرة ثانية.')),isError:true};
    if (/\b(unknown result|unknown status)\b/.test(q))
      return answer(say('I can’t verify the file status.', 'ما قدرت أتأكد من حالة الملف.'),next,[step('other',1.2,'unknown')]);
    if (/access request|request access|طلب صلاحية/.test(q)) return answer(say('“Could you give me read access to the launch file so I can check the final details?” Draft only.', '«ممكن تعطيني صلاحية قراءة ملف الإطلاق عشان أراجع التفاصيل؟» مسودة فقط.'),next,write);
    if (/\b(send|email|post it|publish|notify|call|message them|share it)\b|ارسل|انشر/.test(q)) return answer(say('I can draft it here. This demo can’t send messages or publish anything.', 'أقدر أكتب مسودة هني. التجربة ما ترسل رسايل ولا تنشر شي.'),say(['Draft an invite','Write a launch post','Show the brief'],['اكتب دعوة','اكتب منشور','هات الموجز']));
    if (/budget|how much|cost|spend|allocation|\bads?\b|ميزاني|اعلان|تكلف|صرف/.test(q) || (state.topic==='budget' && /^(launch|total|overall|both|breakdown|show breakdown|التفاصيل|الاجمالي|الاثنين)$/.test(q))) {
      const ad=/\b(ads?|advertising|marketing)\b|اعلان/.test(q);
      const total=/launch|overall|total|breakdown|both|project|full|اجمالي|اطلاق|تفاصيل|الاثنين/.test(q);
      state.topic='budget';
      if (!ad && !total) return answer(say('Which budget do you mean?', 'أي ميزانية تقصد؟'),say(['Launch budget','Ad budget','Show breakdown'],['ميزانية الإطلاق','ميزانية الإعلانات','التفاصيل']),search);
      return answer(ad?say('Ads have KWD 300, a quarter of the launch budget. Omar is handling them.', 'للإعلانات ٣٠٠ د.ك، ربع الميزانية. عمر مسؤول عنها.'):say('The launch budget is KWD 1,200, including KWD 300 for ads.', 'ميزانية الإطلاق ١٬٢٠٠ د.ك، منها ٣٠٠ د.ك للإعلانات.'),
        say(['Who’s on the team?','Show the brief',ad?'Launch budget':'Ad budget'],['منو بالفريق؟','هات الموجز',ad?'ميزانية الإطلاق':'ميزانية الإعلانات']),read,
        {title:say('Launch budget','ميزانية الإطلاق'),body:say('KWD 1,200 total · KWD 300 for ads','١٬٢٠٠ د.ك · ٣٠٠ د.ك للإعلانات'),details:say('Room design · KWD 600\nProduction · KWD 300\nAdvertising · KWD 300\n\nAd split · KWD 200 for social and KWD 100 for search.','تصميم الغرفة · ٦٠٠ د.ك\nالإنتاج · ٣٠٠ د.ك\nالإعلانات · ٣٠٠ د.ك')});
    }
    if (/\b(team|who|owner|responsible|noor|omar|lead)\b|منو|الفريق|نورة|عمر/.test(q) && !/who are you|who made you|منو انت/.test(q)) {
      state.topic='team';
      return answer(say('Noor handles the room, sound and Brick demo. Omar runs the welcome and ads.', 'نورة مسؤولة عن الغرفة والصوت وعرض بريك. عمر عليه الترحيب والإعلانات.'),say(['Show the schedule','What about the budget?','Draft an invite'],['متى الإطلاق؟','شنو الميزانية؟','اكتب دعوة']),read);
    }
    if (/\b(when|date|schedule|time|day|agenda|what happens)\b|متى|الساعة|الجدول/.test(q) && !/what time is it|time now/.test(q)) {
      state.topic='brief';
      return answer(say(when + ', 6 PM Kuwait time. Sound check starts at 5:30 and the Brick demo starts at 6:15.', 'الإطلاق يوم ' + when + ' الساعة ٦ بتوقيت الكويت. اختبار الصوت ٥:٣٠ وعرض بريك ٦:١٥.'),briefChoices,read,getBrief(ar));
    }
    if (/\b(meh|lame|bad joke|not funny|unimpressed)\b|بايخة|مو مضحك/.test(q)) return answer(say('Fair. I’ll retire that one.', 'معاك حق، هذي نلغيها.'),say(['Another joke','Surprise me','Show the brief'],['قول نكتة','فاجئني','هات الموجز']));
    const another=/\b(another|again|one more|different|more|else)\b|بعد|وحدة ثانية|غيرها/.test(q);
    if (/\b(jokes?|funny|pun|laugh|make me smile)\b|نكت|ضحكني/.test(q) || (another && state.topic==='joke')) {
      state.topic='joke';
      const pool=ar ? arabicJokes : jokes;
      return answer(pool[state.joke++%pool.length],say(['Another one','Surprise me','Find the launch brief'],['نكتة ثانية','فاجئني','هات الموجز']));
    }
    if (/surprise|brainstorm|idea|something new|creative|impress me|فاجئني|فكرة/.test(q) || (another && state.topic==='idea')) {
      state.topic='idea';
      const options=ar?['خبّ طابوقة ذهبية بالغرفة. أول واحد يلقاها يسمّي الفعالية الجاية!','خل كل زائر يضيف كلمة، وآخر الحفلة نقرأ القصة مع بعض.']:surprises;
      return answer(options[state.idea++%options.length],say(['Another idea','Write a launch post','Tell me a joke'],['فكرة ثانية','اكتب منشور','قول نكتة']));
    }
    if (/\b(poem|poetry|rhyme|haiku|song|story|slogan|tagline|caption|invite|invitation|post|write|draft|shorter|rewrite)\b|اكتب|دعوة|قصيدة|شعار|منشور/.test(q) || arabicStory.test(q) || (another && state.topic==='copy')) {
      state.topic='copy';
      let line=say('Join us ' + when + ' at 6 PM Kuwait time in the Universe community room. Meet Brick and bring a friend!', 'ناطرينكم يوم ' + when + ' الساعة ٦ بتوقيت الكويت في غرفة المجتمع. تعالوا تعرّفوا على بريك!');
      if (/poem|poetry|rhyme|song|haiku|قصيدة/.test(q)) line=say('One little orange Brick, two eyes full of light. A room becomes a universe when friends drop by tonight.', 'طابوقة صغيرة وعيونها نور، تجمع أحبابها والكل مسرور.');
      else if (/story/.test(q) || arabicStory.test(q)) line=say('Brick opened an empty room at six. Someone said hello. By seven, nobody wanted to leave.', 'بريك فتح غرفة فاضية الساعة ٦. واحد قال هلا. وعلى الساعة ٧ محد كان يبي يطلع.');
      else if (/slogan|tagline|caption|shorter|شعار/.test(q) || another) line=say(['A whole Universe starts with hello.','One room. A thousand first hellos.'][state.copy++%2],'كل عالم يبدأ بهلا.');
      return answer(line,say(['Make it shorter','Another version','Show the brief'],['اكتب شعار','هات الموجز','فاجئني']),write);
    }
    if (/summari[sz]e|summary|tldr|short version|لخص|مختصر/.test(q)) return answer(say('We open the community room on ' + when + ' at 6 PM Kuwait time. Omar welcomes guests, then Noor demos Brick.', 'نفتح غرفة المجتمع يوم ' + when + ' الساعة ٦. عمر يرحّب بالضيوف وبعدها نورة تعرض بريك.'),say(['Show the brief','Show the schedule','Draft an invite'],['هات الموجز','متى الإطلاق؟','اكتب دعوة']),[step('read',1),step('write',1.25)]);
    if (/\b(brief|briefing|launch|open it|find it|show it|link|document|project)\b|موجز|اطلاق|افتحه|الرابط/.test(q)) {
      state.topic='brief';
      return answer(say('Found it. Here’s the launch brief.', 'لقيته! هذا موجز الإطلاق.'),briefChoices,[step('search',2),step('read',1.3),step('write',1.7)],getBrief(ar));
    }
    if (/\b(knock knock)\b/.test(q)) return answer('Who’s there?');
    if (/\b(just kidding|just joking|just teasing|you're such a square|you silly brick)\b|امزح|اتغشمر/.test(q))
      return answer(say('You got me. I was trying to keep a straight face. All four sides of it.', 'صدّقتك! وأنا أحاول أثبّت ملامحي من كل الجهات.'));
    if (/we did it|we made it|i'm so happy|celebrate|hooray|yay|woohoo|نجحنا|سويناها|فزنا|🎉/.test(raw.toLowerCase())) return answer(say('We did it! I’d high-five you, but I’m all corners.', 'سوّيناها! كفو والله، تستاهلون الفرحة!'),say(['Tell me a joke','Surprise me','Write a caption'],['قول نكتة','فاجئني','اكتب شعار']));
    if (/\b(thanks|thank you|cheers|thx|good job|great job|awesome|amazing|cute|love you|well done|brilliant|beautiful|perfect)\b|شكرا|مشكور|كفو|يعطيك العافية|احبك|حلو|❤|😍/.test(raw.toLowerCase())) return answer(say('You made my day. And I’m usually pretty square.', 'الله يسعدك! كلامك يونس.'));
    if (/\b(sad|lonely|bad day|tired|upset|stressed|worried|nervous|anxious)\b|زعلان|تعبان|متوتر|قلقان/.test(q)) return answer(say('That sounds hard. Want a small distraction, or should we take a break?', 'الله يعينك. تبي نغيّر الجو بنكتة ولا نرتاح شوي؟'),say(['Tell me a joke','Surprise me','Stop'],['قول نكتة','فاجئني','وقف']));
    if (/\b(annoyed|angry|furious|frustrated|stupid|idiot|hate you|shut up|dumb)\b|غبي|معصب/.test(q)) return answer(say('Ouch. Let’s try again. What should I fix?', 'أوف، خلّنا نحاول مرة ثانية. شنو أعدّل؟'));
    if (/\b(confused|puzzled|i don't understand|wrong|mistake|incorrect|messed up|boring|terrible|not right|not what i meant)\b|غلط|مو جذي/.test(q)) return answer(say('I may have missed something. Was it the date, the budget or the wording?', 'يمكن فهمت غلط. تقصد الموعد، الميزانية ولا الصياغة؟'),say(['Show the schedule','Launch budget','Draft an invite'],['متى الإطلاق؟','ميزانية الإطلاق','اكتب دعوة']));
    if (/how are you|how s it going|what's up|شلونك|شخبارك|كيفك|علومك/.test(q)) return answer(say('Doing well! I’ve got a launch to plan and exactly two pixels of eyebrow to spare.', 'بخير دامك بخير! شخبارك إنت؟'));
    if (/\b(kuwait|machboos|majboos|coffee)\b|الكويت|مجبوس|قهوة/.test(q)) return answer(say('My pick for a launch celebration in Kuwait? Chicken machboos, then tea by the sea.', 'حق الاحتفال؟ مجبوس دياي، وعقبه استكانة شاي عالبحر!'));
    if (/^(hi|hey|hello|yo|hiya|good morning|good evening|هلا|هلا والله|مرحبا|السلام عليكم|صباح الخير|مساء الخير|الو)( |$)/.test(q) || raw.includes('👋')) return answer(say('Hey! I’m Brick. Want to plan a launch or take a quick joke break?', /السلام/.test(q)?'وعليكم السلام! شلونك؟ أنا بريك، شنو ودّك نسوي؟':'هلا والله! أنا بريك، شنو ودّك نسوي؟'));
    if (/bye|see you|goodnight|مع السلامة|باي/.test(q)) return answer(say('See you around the Universe!', 'مع السلامة، نشوفك على خير!'));
    if (/\b(help|can you do|who are you|your name|what are you|commands|demo|who made you)\b|منو انت|شنو تقدر|مساعدة/.test(q)) return answer(say('I’m Brick. In this local demo I can find a sample brief, reschedule its launch, draft invites or tell jokes.', 'أنا بريك. بهالتجربة أقدر أطلع الموجز، أغيّر الموعد أو أكتب لك دعوة.'));
    return answer(say('I only know this demo project. Want to check the launch brief, draft an invite or try a joke?', 'هذي تجربة محلية. أقدر أطلع لك الموجز أو أكتب دعوة أو أقول نكتة. شتبي نجرّب؟'),say(['Find the launch brief','Draft an invite','Tell me a joke'],['هات الموجز','اكتب دعوة','قول نكتة']));
  }
  return {reply,reset,getBrief,snapshot:()=>({...state}),restore:row=>{state={...row}}};
}
