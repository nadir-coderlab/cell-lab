/* Boards: the chapter's labs and activities, drawn on the stage. Each board has stage(el) and panel(ex).
   Texts are the textbook's (chapter 8). Suggested answers are the site's, since the book prints no key. */
const BD = {};
const esc = s => String(s);
const qa = list => `<div class="qa">${list.map(([q, a]) => `<details><summary>${q}</summary><div>${a}</div></details>`).join('')}</div>`;
const stepsList = (title, list) => `<div class="cap">${title}</div><ol class="steps">${list.map(s => `<li>${s}</li>`).join('')}</ol>`;
const note = t => `<div class="hint">${t}</div>`;
const tap = () => { try { sfx.tick(); } catch(e){} };
const good = () => { try { sfx.ok(); } catch(e){} };
const bad = () => { try { sfx.no(); } catch(e){} };

/* ---------------- تجربة استهلالية: ما الخلية؟ ---------------- */
const SVGPAT = {
  salt: `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'><rect width='200' height='200' fill='#1d2228'/>${Array.from({length:22}, (_, i) => { const x = (i*53)%180, y = (i*37)%180, s = 14 + (i*7)%18; return `<rect x='${x}' y='${y}' width='${s}' height='${s}' transform='rotate(${(i*23)%40-20} ${x+s/2} ${y+s/2})' fill='rgba(235,240,245,.85)' stroke='#9fb0bf' stroke-width='1.5'/>`; }).join('')}</svg>`,
  sand: `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'><rect width='200' height='200' fill='#2a2418'/>${Array.from({length:30}, (_, i) => { const x = (i*41)%190, y = (i*29)%190; return `<polygon points='${x},${y} ${x+12+(i%5)*3},${y+3} ${x+15},${y+14+(i%4)*2} ${x+2},${y+11}' fill='hsl(${32+(i*7)%20},${40+(i*5)%30}%,${55+(i*3)%20}%)'/>`; }).join('')}</svg>`,
  nylon: `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'><rect width='200' height='200' fill='#15181c'/>${Array.from({length:14}, (_, i) => `<path d='M${-10+i*15} ${200} C ${40+i*9} ${120-i*5}, ${90+i*4} ${60+i*3}, ${210} ${i*14}' stroke='rgba(220,230,255,.8)' stroke-width='${2+(i%3)}' fill='none'/>`).join('')}</svg>`,
};
const SLIDES = [
  {k:'A', live:true, img:'media/zoom/09.webp', pos:'30% 50%', yes:'خلية بكتيريا: لها غشاء بلازمي وسيتوبلازم ومادة وراثية.'},
  {k:'B', live:false, svg:'salt', yes:'بلورات ملح الطعام: أيونات مرتبة في شبكة بلورية، وليست خلايا.'},
  {k:'C', live:true, img:'media/animal.webp', pos:'50% 50%', yes:'خلية حيوانية: لها غشاء بلازمي ونواة وعضيات.'},
  {k:'D', live:false, svg:'sand', yes:'حبيبات رمل: لا توجد فيها خلايا.'},
  {k:'E', live:true, img:'media/plant.webp', pos:'50% 50%', yes:'خلية نباتية: لها جدار خلوي وغشاء بلازمي ونواة.'},
  {k:'F', live:false, svg:'nylon', yes:'ألياف نايلون صناعية: لا توجد فيها خلايا.'},
];
BD.intro = {
  stage(el){
    const st = {};
    el.innerHTML = `<div class="bd-h">هل تظهر خلايا في هذه العينة؟</div>
      <div class="slides">${SLIDES.map(s => `<div class="slide" data-k="${s.k}">
        <div class="eye" style="${s.img ? `background:url(${s.img}) ${s.pos}/220% no-repeat` : `background:url(&quot;data:image/svg+xml,${encodeURIComponent(SVGPAT[s.svg])}&quot;) center/cover`}"></div>
        <div class="sk">شريحة ${s.k}</div>
        <div class="two"><button data-v="1">تظهر خلايا</button><button data-v="0">لا تظهر خلايا</button></div>
        <div class="fb"></div></div>`).join('')}</div>
      <div class="score" id="iScore"></div>`;
    el.querySelectorAll('.slide').forEach(card => card.querySelectorAll('button').forEach(b => b.onclick = () => {
      const s = SLIDES.find(x => x.k === card.dataset.k); const ok = (b.dataset.v === '1') === s.live; st[s.k] = ok;
      card.classList.remove('ok', 'no'); card.classList.add(ok ? 'ok' : 'no'); ok ? good() : bad();
      card.querySelector('.fb').innerHTML = (ok ? '✓ ' : '✗ ') + (s.live ? '<b>تظهر خلايا</b>: ' : '<b>لا تظهر خلايا</b>: ') + s.yes;
      const n = Object.keys(st).length, c = Object.values(st).filter(Boolean).length;
      el.querySelector('#iScore').textContent = n === SLIDES.length ? `إجاباتكِ الصحيحة: ${c} من ${SLIDES.length}` : '';
    }));
  },
  panel(ex){
    ex.innerHTML = stepsList('خطوات العمل', ['املأ بطاقة السلامة في دليل التجارب العملية.','اعمل جدول بيانات لتسجيل ملاحظاتك.','احصل على شرائح لعينات متنوعة.','استخدم المجهر المركب في مشاهدة الشرائح، مستخدمًا قوة التكبير التي يحددها معلمك.','املأ جدول البيانات الذي أعددته في أثناء مشاهدتك الشرائح.'])
      + `<div class="cap">التحليل</div>` + qa([
        ['1. صف بعض الطرائق التي تستخدم للتمييز بين المخلوقات الحية والأشياء غير الحية.', 'إجابة مقترحة: المخلوقات الحية تتكون من خلية أو أكثر، لكل منها غشاء بلازمي يحيط بها ومادة وراثية، أما الأشياء غير الحية فتتكون من ذرات وجزيئات لا تنتظم في خلايا.'],
        ['2. اكتب تعريفًا للخلية اعتمادًا على ملاحظاتك.', 'إجابة مقترحة: الخلية هي وحدة التركيب والوظيفة في المخلوقات الحية، يحيط بها غشاء بلازمي، وتحوي مادة وراثية.']]);
  },
};

/* ---------------- مختبر تحليل البيانات ⁦8-1⁩: السكتة الدماغية ---------------- */
const L81 = [
  'الوضع الطبيعي: تضخ مضخة الكالسيوم أيونات الكالسيوم إلى خارج الخلية العصبية، فيبقى الاتزان الداخلي.',
  'السكتة الدماغية: تسد خثرة دم تدفق الدم المؤكسج، فتطلق النهايات العصبية كمية كبيرة من حمض الجلوتاميت عندما يقل مستوى الأكسجين.',
  'تدفق حمض الجلوتاميت يفتح قناة الكالسيوم، فتدخل أيونات الكالسيوم إلى الخلية العصبية.',
  'نقص الأكسجين وزيادة الكالسيوم ينشط الإنزيم.',
  'يحطم الإنزيم مضخة الكالسيوم.',
  'أيونات كالسيوم تخزن في الخلية: يحدث خلل في الاتزان الداخلي.',
];
BD.l81 = {
  stage(el){
    const ca = (x, y, id) => `<g class="ion ca" id="${id}" style="transform:translate(${x}px,${y}px)"><polygon points="0,-9 8,6 -8,6" fill="#ffb347" stroke="#7a4a00" stroke-width="1"/></g>`;
    const glu = (x, y, id) => `<g class="ion glu" id="${id}" style="transform:translate(${x}px,${y}px)"><circle r="7" fill="#5fd38d" stroke="#155a30" stroke-width="1.2"/></g>`;
    let ions = '';
    for(let i = 0; i < 10; i++) ions += glu(380 + (i%5)*28, 70 + Math.floor(i/5)*22, 'g' + i);
    for(let i = 0; i < 14; i++) ions += ca(560 + (i%7)*34, 100 + Math.floor(i/7)*26, 'c' + i);
    el.innerHTML = `<div class="bd-h">تفسير الشكل <small>اضغطي «الخطوة التالية» لتتابعي ما يحدث للخلية العصبية</small></div>
    <svg class="dia" viewBox="0 0 900 600">
      <defs><filter id="glow"><feGaussianBlur stdDeviation="6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
      <path d="M330 20 Q450 -10 570 20 L560 60 Q450 90 340 60 Z" fill="#3a2f5c" stroke="#8f7dd6" stroke-width="2"/>
      <text x="450" y="45" class="lbl" text-anchor="middle">نهايات عصبية تطلق حمض الجلوتاميت</text>
      <rect x="60" y="190" width="780" height="340" rx="60" fill="#1d3340" stroke="#5ec8e0" stroke-width="4"/>
      <text x="450" y="516" class="lbl sm" text-anchor="middle">خلية عصبية</text>
      <g id="pump"><rect x="160" y="172" width="70" height="40" rx="12" fill="#3f8fd6" stroke="#cfe6ff" stroke-width="2"/><path id="crack" d="M175 175 L195 192 L185 200 L205 210" stroke="#fff" stroke-width="3" fill="none" opacity="0"/>
        <text x="195" y="160" class="lbl" text-anchor="middle">مضخة كالسيوم</text></g>
      <g id="chan"><rect x="640" y="172" width="22" height="40" rx="6" fill="#9b6bd6"/><rect id="chanR" x="672" y="172" width="22" height="40" rx="6" fill="#9b6bd6"/>
        <text x="668" y="160" class="lbl" text-anchor="middle">قناة كالسيوم</text></g>
      <g id="enz" style="transform-origin:450px 330px"><path d="M400 330 q10 -40 50 -35 q45 -10 50 30 q10 40 -45 45 q-55 5 -55 -40z" fill="#c45bd8" stroke="#f0c2ff" stroke-width="2"/>
        <text x="452" y="336" class="lbl" text-anchor="middle">إنزيم</text></g>
      ${ions}
      <g transform="translate(330 565)"><polygon points="0,-8 7,5 -7,5" fill="#ffb347"/><text x="16" y="5" class="lbl sm">كالسيوم Ca²⁺</text>
        <circle cx="153" cy="0" r="7" fill="#5fd38d"/><text x="166" y="5" class="lbl sm">حمض جلوتاميت</text></g>
      <g id="alarm" opacity="0"><rect x="250" y="438" width="400" height="50" rx="25" fill="#5a1a1a" stroke="#ff7a6b" stroke-width="2"/>
        <text x="450" y="470" class="lbl" text-anchor="middle" fill="#ffd1cb">خلل في الاتزان الداخلي</text></g>
    </svg>
    <div class="ctrl"><button id="p81">الخطوة السابقة</button><div class="dots" id="d81"></div><button id="n81" class="pri">الخطوة التالية</button></div>
    <div class="cap-t" id="t81"></div>`;
    let s = 0; const svg = el.querySelector('svg');
    const pos = (id, x, y, op = 1) => { const g = svg.querySelector('#' + id); g.style.transform = `translate(${x}px,${y}px)`; g.style.opacity = op; };
    function show(k){
      s = Math.max(0, Math.min(L81.length - 1, k)); tap();
      el.querySelector('#t81').textContent = (s + 1) + ' · ' + L81[s];
      el.querySelector('#d81').innerHTML = L81.map((_, i) => `<i class="${i === s ? 'on' : i < s ? 'done' : ''}"></i>`).join('');
      for(let i = 0; i < 10; i++){ const on = s >= 1; pos('g' + i, on ? 330 + (i%5)*44 + (i > 4 ? 18 : 0) : 380 + (i%5)*28, on ? 96 + Math.floor(i/5)*34 : 70 + Math.floor(i/5)*22, s >= 1 ? 1 : .15); }
      for(let i = 0; i < 14; i++){
        const inside = (s >= 2 && i < 6) || (s >= 5);
        const out = s === 0 && i < 3 ? [150 + i*30, 112] : [580 + (i%7)*36, 92 + Math.floor(i/7)*26];
        const IN = [120,200,280,350,570,650,730]; const inn = [IN[i%7], i < 7 ? 262 : 405];
        const p = inside ? inn : out; pos('c' + i, p[0], p[1], 1);
      }
      svg.querySelector('#chanR').setAttribute('x', s >= 2 ? 690 : 672);
      svg.querySelector('#enz').style.filter = s >= 3 ? 'url(#glow)' : 'none'; svg.querySelector('#enz').style.transform = s >= 3 ? 'scale(1.12)' : 'scale(1)';
      svg.querySelector('#pump rect').setAttribute('fill', s >= 4 ? '#555b62' : '#3f8fd6'); svg.querySelector('#crack').setAttribute('opacity', s >= 4 ? 1 : 0);
      svg.querySelector('#alarm').setAttribute('opacity', s >= 5 ? 1 : 0);
    }
    el.querySelector('#n81').onclick = () => show(s + 1); el.querySelector('#p81').onclick = () => show(s - 1); show(0);
  },
  panel(ex){
    ex.innerHTML = note('تحدث السكتة الدماغية عندما تسد خثرة دم تدفق الدم المؤكسج إلى جزء من الدماغ. ولأن الخلايا العصبية التي تطلق حمض الجلوتاميت حساسة لنقص الأكسجين؛ فتطلق كمية كبيرة منه، ويؤدي تدفقه الكبير إلى تدمير مضخة الكالسيوم.')
      + `<div class="cap">التفكير الناقد</div>` + qa([
        ['1. فسِّر كيف يدمر تدفق حمض الجلوتاميت مضخة الكالسيوم؟', 'إجابة مقترحة: يفتح تدفق حمض الجلوتاميت قنوات الكالسيوم فيزداد الكالسيوم داخل الخلية، ومع نقص الأكسجين ينشط الإنزيم الذي يحطم مضخة الكالسيوم.'],
        ['2. توقَّع ماذا يحدث إذا انخفضت مستويات الكالسيوم في خلية عصبية خلال السكتة الدماغية؟', 'إجابة مقترحة: لا ينشط الإنزيم بالقدر نفسه، فتبقى مضخة الكالسيوم سليمة، ويقل الضرر، وتحافظ الخلية على اتزانها الداخلي.']]);
  },
};

/* ---------------- مختبر تحليل البيانات ⁦8-2⁩: الحويصلات ---------------- */
BD.l82 = {
  stage(el){
    el.innerHTML = `<div class="bd-h">فسّر البيانات <small>اضغطي «شغّلي» لتري الحويصلة تنتقل وتلتحم</small></div>
    <svg class="dia" viewBox="0 0 900 520">
      <g><path d="M40 120 q60 -40 120 0 t120 0 v40 q-60 -40 -120 0 t-120 0z M40 200 q60 -40 120 0 t120 0 v40 q-60 -40 -120 0 t-120 0z M40 280 q60 -40 120 0 t120 0 v40 q-60 -40 -120 0 t-120 0z" fill="#2e6eff" stroke="#9ec0ff" stroke-width="2"/>
        <text x="160" y="370" class="lbl" text-anchor="middle">شبكة إندوبلازمية</text></g>
      <g><path d="M640 110 q90 -30 180 0 v30 q-90 -30 -180 0z M630 170 q100 -30 200 0 v30 q-100 -30 -200 0z M640 230 q90 -30 180 0 v30 q-90 -30 -180 0z M650 290 q80 -30 160 0 v30 q-80 -30 -160 0z" fill="#e6b425" stroke="#fff0b0" stroke-width="2"/>
        <text x="735" y="370" class="lbl" text-anchor="middle">جهاز جولجي</text></g>
      <path d="M290 220 C 420 260, 500 180, 610 210" stroke="rgba(255,255,255,.25)" stroke-width="3" stroke-dasharray="6 8" fill="none"/>
      <g id="kT" transform="translate(620 186)"><path d="M0 0 l-18 -12 M0 0 l-18 12 M0 0 h-22" stroke="#46e26e" stroke-width="5" stroke-linecap="round"/></g>
      <g id="uT" transform="translate(620 236)"><path d="M0 0 l-18 -12 M0 0 l-18 12 M0 0 h-22" stroke="#9aa3ab" stroke-width="5" stroke-linecap="round"/><text x="-12" y="34" class="lbl sm" text-anchor="middle">?</text></g>
      <text x="585" y="125" class="lbl sm" text-anchor="end">مركب هدف معروف</text>
      <text x="600" y="335" class="lbl sm" text-anchor="end">مركب هدف غير معروف</text>
      <g id="ves" style="transform:translate(290px,220px)"><circle r="34" fill="rgba(255,214,90,.35)" stroke="#ffe08a" stroke-width="4"/>
        <circle cx="30" cy="-14" r="7" fill="#b06cff"/><circle cx="30" cy="14" r="7" fill="#b06cff"/><circle cx="-30" cy="0" r="7" fill="#b06cff"/>
        <circle r="5" cx="-6" cy="-6" fill="#ffd15a"/><circle r="5" cx="8" cy="6" fill="#ffd15a"/></g>
      <text id="vL" x="290" y="290" class="lbl sm" text-anchor="middle">حويصلة · بروتينات غشائية</text>
    </svg>
    <div class="ctrl"><button id="r82">من جديد</button><button id="go82" class="pri">شغّلي</button></div>
    <div class="cap-t" id="t82">الحويصلة تنفصل عن الشبكة الإندوبلازمية وفيها البروتين.</div>`;
    const v = el.querySelector('#ves'), lab = el.querySelector('#vL'), t = el.querySelector('#t82');
    const set = (x, y, txt) => { v.style.transform = `translate(${x}px,${y}px)`; lab.setAttribute('x', x); lab.setAttribute('y', y + 70); if(txt) t.textContent = txt; };
    el.querySelector('#go82').onclick = () => { tap(); set(450, 205, 'تنتقل الحويصلة نحو جهاز جولجي.');
      setTimeout(() => { set(566, 211, 'ترتبط البروتينات الغشائية على الحويصلة بالمركب الهدف المعروف وبالمركب الهدف غير المعروف على جهاز جولجي.'); good(); }, 1300); };
    el.querySelector('#r82').onclick = () => { tap(); set(290, 220, 'الحويصلة تنفصل عن الشبكة الإندوبلازمية وفيها البروتين.'); };
  },
  panel(ex){
    ex.innerHTML = note('تسميات المخطط: جهاز جولجي، مركب هدف معروف، حويصلة، بروتينات غشائية، شبكة إندوبلازمية، مركب هدف غير معروف.')
      + `<div class="cap">التفكير الناقد</div>` + qa([
        ['1. فسّر المخطط: سمِّ مركبين موجودين على جهاز جولجي لهما دور في عملية التحام الحويصلات الإندوبلازمية.', 'إجابة مقترحة: مركب هدف معروف، ومركب هدف غير معروف، يرتبطان بالبروتينات الغشائية على الحويصلة.'],
        ['2. كوّن فرضية تفسر فيها انتقال الحويصلات الإندوبلازمية، بناءً على ما قرأته عن السيتوبلازم والهيكل الخلوي.', 'إجابة مقترحة: تنتقل الحويصلات على امتداد الهيكل الخلوي (الأنيبيبات الدقيقة التي تساعد على حركة المواد داخل الخلية) حتى تصل إلى جهاز جولجي، ثم تلتحم به عندما ترتبط بروتيناتها الغشائية بالمركبات الهدف.']]);
  },
};

/* ---------------- الجدول ⁦8-1⁩ ---------------- */
const T81 = [
  ['الجدار الخلوي','حاجز غير مرن يعطي الدعامة والحماية للخلية النباتية.','يوجد في الخلايا النباتية والفطريات وبعض الخلايا بدائية النوى وأيضًا في الطلائعيات الشبيهة بالنباتات (الطحالب).','wall','pr'],
  ['المريكزات','أنيبيبات تظهر على شكل أزواج تؤدي دورًا في انقسام الخلية.','الخلايا الحيوانية ومعظم خلايا الطلائعيات.','centriole','a'],
  ['البلاستيدات الخضراء','عضيات لها غشاء مزدوج وثايلاكويدات موجودة في الغشاء بها صبغة الكلوروفيل، ويتم فيها عملية البناء الضوئي.','الخلايا النباتية فقط.','chloro','p'],
  ['الأهداب','امتدادات من سطح الخلية تسهم في الحركة والتغذي، وسحب المواد نحو سطح الخلية.','بعض الخلايا الحيوانية وبعض الخلايا الحقيقية النوى.','','a'],
  ['الهيكل الخلوي','شبكة في الخلية توجد داخل السيتوبلازم.','جميع الخلايا الحقيقية النواة.','cytoskeleton','pa'],
  ['الشبكة الإندوبلازمية','غشاء كثير الطيات يساعد على بناء البروتين.','جميع الخلايا الحقيقية النواة.','rer','pa'],
  ['الأسواط','امتدادات تسهم في الحركة والتغذي.','بعض الخلايا الحيوانية وبعض الخلايا النباتية والخلايا البدائية النواة.','','par'],
  ['جهاز جولجي','أغشية أنبوبية متراصة ومسطحة تقوم بتغليف البروتين وتعديله لنقله خارج الخلية.','جميع الخلايا الحقيقية النواة.','golgi','pa'],
  ['الأجسام المحللة (الليسوسومات)','حويصلة تحتوي على إنزيمات هاضمة تحلل المواد الخلوية الزائدة.','الخلايا الحيوانية فقط.','lysosome','a'],
  ['الميتوكندريون','عضية محاطة بغشاء يوفر الطاقة للخلية.','جميع الخلايا الحقيقية النواة.','mito','pa'],
  ['النواة','مركز السيطرة في الخلية، وتحتوي على تعليمات مشفّرة لإنتاج البروتينات وانقسام الخلية.','جميع الخلايا الحقيقية النواة.','nucleus','pa'],
  ['الغشاء البلازمي','حاجز مرن ينظم حركة المواد من الخلية وإليها.','جميع الخلايا الحقيقية النواة والخلايا البدائية النواة.','membrane','par'],
  ['الرايبوسومات','عضيات تُعد موقعًا لبناء البروتينات.','جميع الخلايا.','ribosome','par'],
  ['الفجوات','حويصلة محاطة بغشاء لتخزين مؤقت للمواد.','الخلايا النباتية تحوي فجوة كبيرة أما الخلايا الحيوانية فتحتوي القليل من الفجوات الصغيرة الحجم.','vacuole','pa'],
];
BD.t81 = {
  stage(el){
    el.innerHTML = `<div class="bd-h">الجدول ⁦8-1⁩ خلاصة تراكيب الخلية</div>
      <div class="chips"><button data-f="" class="on">الكل</button><button data-f="p">الخلايا النباتية</button><button data-f="a">الخلايا الحيوانية</button><button data-f="r">الخلايا البدائية النواة</button></div>
      <table class="tb81"><thead><tr><th>تركيب الخلية</th><th>الوظيفة</th><th>نوع الخلية</th></tr></thead>
      <tbody>${T81.map((r, i) => `<tr data-i="${i}" data-t="${r[4]}"><td><b>${r[0]}</b></td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('')}</tbody></table>`;
    el.querySelectorAll('.chips button').forEach(b => b.onclick = () => { tap(); el.querySelectorAll('.chips button').forEach(x => x.classList.toggle('on', x === b));
      const f = b.dataset.f; el.querySelectorAll('tbody tr').forEach(tr => tr.classList.toggle('dim', !!f && !tr.dataset.t.includes(f))); });
    el.querySelectorAll('tbody tr').forEach(tr => tr.onclick = () => { const r = T81[+tr.dataset.i]; el.querySelectorAll('tbody tr').forEach(x => x.classList.toggle('sel', x === tr));
      if(r[3] && HS[r[3]]) select(r[3]); else { sfx.pop(); $('#extra').innerHTML = `<div class="card"><h3>${r[0]}</h3><p>${r[1]}</p><div class="rows"><div class="row"><span>نوع الخلية</span><b>${r[2]}</b></div></div></div>`; } });
  },
  panel(ex){ ex.innerHTML = note('التفكير الناقد 13: رتّب التراكيب والعضيات في الجدول ⁦8-1⁩ في قائمة تعتمد على نوع الخلية، ثم ارسم خريطة مفاهيمية توضح هذا التنظيم. استخدمي الأزرار أعلى الجدول للتصنيف.'); },
};

/* ---------------- مختبر تحليل البيانات ⁦8-3⁩: الألياف الذائبة ---------------- */
const L83 = {CNT:[3.9, 6.0], PE:[2.0, 3.9], GG:[1.5, 2.7], PSY:[2.0, 2.7]};
const L83N = {CNT:'السيليلوز (ضابطة)', PE:'البكتين', GG:'علكة الجوار', PSY:'السيليوم'};
BD.l83 = {
  stage(el){
    const W = 820, H = 380, X0 = 90, Y0 = 330, sy = 28;
    let bars = '', i = 0;
    for(const [k, [m, f]] of Object.entries(L83)){
      const x = X0 + 40 + i*175;
      bars += `<g class="bar" data-k="${k}"><rect x="${x}" y="${Y0 - m*sy}" width="56" height="${m*sy}" fill="#1f9d55" rx="4"/><rect x="${x + 62}" y="${Y0 - f*sy}" width="56" height="${f*sy}" fill="#9fd4a8" rx="4"/>
        <text x="${x + 28}" y="${Y0 - m*sy - 8}" class="lbl sm" text-anchor="middle">${m.toFixed(1)}</text><text x="${x + 90}" y="${Y0 - f*sy - 8}" class="lbl sm" text-anchor="middle">${f.toFixed(1)}</text>
        <text x="${x + 59}" y="${Y0 + 26}" class="lbl" text-anchor="middle" direction="ltr">${k}</text></g>`; i++;
    }
    let ticks = ''; for(let v = 0; v <= 10; v += 2) ticks += `<line x1="${X0}" x2="${W - 20}" y1="${Y0 - v*sy}" y2="${Y0 - v*sy}" stroke="rgba(255,255,255,.08)"/><text x="${X0 - 12}" y="${Y0 - v*sy + 5}" class="lbl sm" text-anchor="end">${v}</text>`;
    el.innerHTML = `<div class="bd-h">تأثير الألياف الذائبة <small>اضغطي على أي ليف لحساب نسبة التغير مقارنة بالمجموعة الضابطة</small></div>
      <svg class="dia" viewBox="0 0 ${W} ${H + 30}">${ticks}<line x1="${X0}" x2="${X0}" y1="${Y0}" y2="${Y0 - 10*sy}" stroke="#aaa"/>
        <text x="30" y="${Y0 - 5*sy}" class="lbl sm" text-anchor="middle" transform="rotate(-90 30 ${Y0 - 5*sy})">الكولسترول mmol/L</text>
        <text x="${(X0 + W)/2}" y="${Y0 + 56}" class="lbl sm" text-anchor="middle">الوجبة (الغذاء)</text>
        ${bars}
        <g transform="translate(${W - 170} 24)"><rect width="16" height="16" fill="#1f9d55" rx="3"/><text x="24" y="13" class="lbl sm">ذكر</text><rect x="70" width="16" height="16" fill="#9fd4a8" rx="3"/><text x="94" y="13" class="lbl sm">أنثى</text></g>
      </svg>
      <div class="calc" id="c83">اختاري PE أو GG أو PSY.</div>
      <div class="fine">القيم مقروءة من الرسم البياني في الكتاب، لأن الكتاب لا يطبع أرقام الأعمدة.</div>`;
    const pct = (v, c) => Math.round((v - c)/c*100);
    el.querySelectorAll('.bar').forEach(g => g.onclick = () => { const k = g.dataset.k; tap(); el.querySelectorAll('.bar').forEach(x => x.classList.toggle('sel', x === g));
      if(k === 'CNT'){ el.querySelector('#c83').innerHTML = '<b>CNT</b> السيليلوز: المجموعة الضابطة التي نقارن بها.'; return; }
      const [m, f] = L83[k], [cm, cf] = L83.CNT;
      el.querySelector('#c83').innerHTML = `<b>${L83N[k]} (${k})</b><br>نسبة التغير = (القيمة − الضابطة) ÷ الضابطة × 100<br>
        ذكر: (${m} − ${cm}) ÷ ${cm} × 100 = <b>${pct(m, cm)}%</b> &nbsp;·&nbsp; أنثى: (${f} − ${cf}) ÷ ${cf} × 100 = <b>${pct(f, cf)}%</b>`; });
  },
  panel(ex){
    ex.innerHTML = note('يرتبط وجود كميات كبيرة من الستيرويدات، تسمى الكولسترول، في الدم مع ظهور أمراض القلب. ويدرس الباحثون آثار الألياف الذائبة في الطعام في الكولسترول.')
      + `<div class="cap">التفكير الناقد</div>` + qa([
        ['1. احسب نسبة التغير في مستويات الكولسترول مقارنة بالمجموعة الضابطة.', 'تقريبًا: البكتين ذكور −49% وإناث −35%، علكة الجوار ذكور −62% وإناث −55%، السيليوم ذكور −49% وإناث −55%.'],
        ['2. صف أثر الألياف الذائبة في مستويات الكولسترول في الدم.', 'إجابة مقترحة: خفّضت الألياف الذائبة الثلاثة مستوى الكولسترول في الدم مقارنة بالمجموعة الضابطة عند الذكور والإناث، وكان أكبر انخفاض مع علكة الجوار.']]);
  },
};

/* ---------------- الإنزيمات: طاقة التنشيط ودرجة الحرارة ---------------- */
const TA = [[0,25],[10,38],[20,60],[30,85],[40,97],[50,75],[60,45],[70,30],[80,5],[90,1],[100,0],[120,0]];
const TB = [[0,0],[10,0],[20,4],[30,10],[40,25],[50,45],[60,65],[70,85],[80,97],[90,75],[100,64],[110,40],[120,20]];
const lerpT = (T, t) => { for(let i = 1; i < T.length; i++) if(t <= T[i][0]){ const [a, va] = T[i-1], [b, vb] = T[i]; return va + (vb - va)*(t - a)/(b - a); } return T[T.length-1][1]; };
BD.enz = {
  stage(el){
    const curve = (h) => `M60 210 C 150 210, 190 ${210 - h}, 260 ${210 - h} C 330 ${210 - h}, 360 260, 470 260`;
    const W2 = 470, H2 = 230, gx = t => 50 + t/120*400, gy = v => 200 - v*1.7;
    const path = T => T.map(([t, v], i) => `${i ? 'L' : 'M'}${gx(t).toFixed(1)} ${gy(v).toFixed(1)}`).join(' ');
    el.innerHTML = `<div class="bd-h">الإنزيمات <small>الشكل 8-22 وأسئلة التقويم 41 و42</small></div>
    <div class="two-col">
      <div class="pane"><div class="cap">طاقة التنشيط</div>
        <svg class="dia" viewBox="0 0 500 300"><line x1="50" y1="280" x2="490" y2="280" stroke="#888"/><line x1="50" y1="280" x2="50" y2="30" stroke="#888"/>
          <text x="270" y="298" class="lbl sm" text-anchor="middle">مسار التفاعل</text><text x="30" y="150" class="lbl sm" text-anchor="middle" transform="rotate(-90 30 150)">طاقة</text>
          <path id="cNo" d="${curve(150)}" stroke="#ff7a6b" stroke-width="4" fill="none"/>
          <path id="cEn" d="${curve(60)}" stroke="#5fd38d" stroke-width="4" fill="none" stroke-dasharray="8 6"/>
          <text x="62" y="200" class="lbl sm">X + Y</text><text x="440" y="250" class="lbl sm">XY</text>
          <line id="eaL" x1="260" y1="210" x2="260" y2="60" stroke="#ffd15a" stroke-width="2" marker-end=""/>
          <text id="eaT" x="270" y="130" class="lbl sm">طاقة التنشيط</text>
          <circle id="ball" r="9" cx="60" cy="202" fill="#ffd15a"/>
        </svg>
        <div class="chips"><button data-e="0" class="on">من دون وجود الإنزيم</button><button data-e="1">في وجود الإنزيم</button></div></div>
      <div class="pane"><div class="cap">أثر درجة الحرارة في تفاعلات الإنزيم</div>
        <svg class="dia" viewBox="0 0 ${W2} ${H2 + 30}">
          ${[0,20,40,60,80,100].map(v => `<line x1="50" x2="450" y1="${gy(v)}" y2="${gy(v)}" stroke="rgba(255,255,255,.07)"/><text x="40" y="${gy(v) + 4}" class="lbl sm" text-anchor="end">${v}</text>`).join('')}
          ${[20,40,60,80,100,120].map(t => `<text x="${gx(t)}" y="222" class="lbl sm" text-anchor="middle">${t}</text>`).join('')}
          <path d="${path(TA)}" stroke="#5fd38d" stroke-width="3.5" fill="none"/><path d="${path(TB)}" stroke="#d65a5a" stroke-width="3.5" fill="none"/>
          <line id="tLine" x1="${gx(37)}" x2="${gx(37)}" y1="20" y2="200" stroke="#ffd15a" stroke-width="2"/>
          <text x="250" y="248" class="lbl sm" text-anchor="middle">درجة الحرارة (°C)</text>
          <g transform="translate(60 2)"><rect width="14" height="14" fill="#5fd38d" rx="3"/><text x="20" y="12" class="lbl sm">إنزيم A</text><rect x="80" width="14" height="14" fill="#d65a5a" rx="3"/><text x="100" y="12" class="lbl sm">إنزيم B</text></g>
        </svg>
        <input type="range" id="tR" min="0" max="120" value="37" class="rng">
        <div class="calc" id="tOut"></div></div>
    </div>
    <div class="fine">منحنيات درجة الحرارة مرسومة تقريبيًا من الرسم البياني في الكتاب.</div>`;
    const no = el.querySelector('#cNo'), en = el.querySelector('#cEn'), ball = el.querySelector('#ball'), eaL = el.querySelector('#eaL');
    let mode = 0, raf = 0;
    function setE(m){ mode = m; tap(); no.setAttribute('stroke-dasharray', m ? '8 6' : ''); en.setAttribute('stroke-dasharray', m ? '' : '8 6');
      eaL.setAttribute('y2', m ? 150 : 60); el.querySelector('#eaT').setAttribute('y', m ? 175 : 130);
      el.querySelectorAll('[data-e]').forEach(b => b.classList.toggle('on', +b.dataset.e === m));
      const p = m ? en : no, L = p.getTotalLength(), t0 = performance.now(); cancelAnimationFrame(raf);
      const run = now => { const k = ((now - t0)/(m ? 1600 : 3200)) % 1.25; const pt = p.getPointAtLength(Math.min(1, k)*L); ball.setAttribute('cx', pt.x); ball.setAttribute('cy', pt.y - 8); if(el.isConnected) raf = requestAnimationFrame(run); };
      raf = requestAnimationFrame(run); }
    el.querySelectorAll('[data-e]').forEach(b => b.onclick = () => setE(+b.dataset.e)); setE(0);
    const tR = el.querySelector('#tR'), out = el.querySelector('#tOut');
    const upd = () => { const t = +tR.value; el.querySelector('#tLine').setAttribute('x1', gx(t)); el.querySelector('#tLine').setAttribute('x2', gx(t));
      const a = Math.round(lerpT(TA, t)), b = Math.round(lerpT(TB, t));
      out.innerHTML = `عند <b>${t} °C</b>: معدل تفاعل إنزيم A ≈ <b>${a}</b>، وإنزيم B ≈ <b>${b}</b>${t >= 35 && t <= 39 ? '<br>هذه قريبة من درجة حرارة جسم الإنسان.' : ''}`; };
    tR.oninput = upd; upd();
  },
  panel(ex){
    ex.innerHTML = stepsList('كيف يعمل الإنزيم؟ (الشكل 8-23)', ['ترتبط المادة المتفاعلة مع الإنزيم في الموقع النشط، إذا تناسب شكلها مع شكله.','يغيّر الموقع النشط شكله، ويتكوّن معقد الإنزيم–المادة المتفاعلة.','يساعد الإنزيم على تكسير الروابط الكيميائية في المواد المتفاعلة، وتتكون روابط جديدة.','يتحرر الناتج، ويبقى الإنزيم دون أن يُستهلك فيُستخدم مرة أخرى.'])
      + `<div class="cap">من تقويم الفصل</div>` + qa([
        ['41. صف أثر درجة الحرارة في معدل التفاعلات مستعملاً المخطط.', 'إجابة مقترحة: يزداد معدل التفاعل مع ارتفاع درجة الحرارة حتى يبلغ أقصاه عند درجة حرارة مثلى، ثم ينخفض. الإنزيم A أقصى نشاطه قرب 40 °C، والإنزيم B قرب 80 °C.'],
        ['42. أيّ الإنزيمات أكثر نشاطًا في خلية إنسان؟ ولماذا؟', 'إجابة مقترحة: الإنزيم A؛ لأن نشاطه يبلغ أقصاه قرب درجة حرارة جسم الإنسان (37 °C)، أما B فنشاطه منخفض عندها.']]);
  },
};

/* ---------------- مختبر الأحياء: الديلزة ---------------- */
const SOL = {
  starch:{ar:'محلول نشا',small:false,rg:'محلول يود',col:'#c9a14a',pos:false,why:'جزيئات النشا كبيرة لا تمر من ثقوب الغشاء، فلا يظهر اللون الأزرق الداكن في ماء الدورق.'},
  alb:{ar:'محلول البيومن',small:false,rg:'كاشف بيورت',col:'#4f7fd8',pos:false,why:'البيومن بروتين كبير لا يمر من ثقوب الغشاء، فيبقى الكاشف أزرق ولا يتحول إلى البنفسجي.'},
  glu:{ar:'محلول جلوكوز',small:true,rg:'محلول بينيدكت',col:'#e0702a',pos:true,why:'جزيئات الجلوكوز صغيرة تمر عبر الغشاء، فيتغير لون بينيدكت عند التسخين إلى البرتقالي.'},
  nacl:{ar:'محلول NaCl',small:true,rg:'محلول نترات الفضة',col:'#e8eef2',pos:true,why:'أيونات الملح صغيرة تمر عبر الغشاء، فيتكون راسب أبيض مع نترات الفضة.'},
};
BD.bio = {
  stage(el){
    const res = {};
    el.innerHTML = `<div class="bd-h">محاكاة التجربة <small>اختاري محلولًا، ثم انتظري 45 دقيقة، ثم اختبري ماء الدورق</small></div>
      <div class="chips" id="sols">${Object.entries(SOL).map(([k, s]) => `<button data-s="${k}">${s.ar}</button>`).join('')}</div>
      <svg class="dia" viewBox="0 0 900 380">
        <path d="M160 60 v260 q0 30 30 30 h240 q30 0 30 -30 v-260" fill="rgba(140,200,255,.10)" stroke="#cfe6ff" stroke-width="3"/>
        <rect x="163" y="130" width="294" height="215" rx="6" fill="rgba(120,190,255,.16)"/>
        <text x="320" y="375" class="lbl sm" text-anchor="middle">دورق فيه ماء مقطر</text>
        <path id="bag" d="M270 70 q-30 40 -30 120 q0 90 80 90 q80 0 80 -90 q0 -80 -30 -120 z" fill="rgba(255,230,160,.18)" stroke="#e8d7a0" stroke-width="3" stroke-dasharray="3 4"/>
        <text x="320" y="56" class="lbl sm" text-anchor="middle">أنبوب ديلزة</text>
        <g id="parts"></g>
        <g transform="translate(640 80)"><rect x="40" y="0" width="70" height="220" rx="35" fill="rgba(255,255,255,.06)" stroke="#cfd6dc" stroke-width="3"/>
          <rect id="tube" x="44" y="110" width="62" height="106" rx="30" fill="transparent"/>
          <text x="75" y="250" class="lbl sm" text-anchor="middle">أنبوب اختبار</text></g>
      </svg>
      <div class="ctrl"><button id="w45">بعد 45 دقيقة</button><button id="test" class="pri">اختبري ماء الدورق</button></div>
      <div class="cap-t" id="tb">اختاري المحلول الذي تضعينه في أنبوب الديلزة.</div>
      <table class="tb81 sm" id="rt"><thead><tr><th>المحلول</th><th>الكاشف</th><th>النتيجة في ماء الدورق</th></tr></thead><tbody></tbody></table>`;
    let cur = null, waited = false; const parts = el.querySelector('#parts'), tb = el.querySelector('#tb'), tube = el.querySelector('#tube');
    function draw(out){ const s = SOL[cur]; let h = '';
      for(let i = 0; i < 26; i++){ const inBag = !(out && s.small && i % 2 === 0);
        const x = inBag ? 270 + (i*37)%100 : 180 + (i*53)%280, y = inBag ? 110 + (i*29)%150 : 160 + (i*31)%170;
        h += s.small ? `<circle cx="${x}" cy="${y}" r="5" fill="#ffe08a"/>` : `<circle cx="${x}" cy="${y}" r="13" fill="rgba(255,190,120,.7)" stroke="#fff3" />`; }
      parts.innerHTML = h; }
    el.querySelectorAll('#sols button').forEach(b => b.onclick = () => { cur = b.dataset.s; waited = false; tap(); tube.setAttribute('fill', 'transparent');
      el.querySelectorAll('#sols button').forEach(x => x.classList.toggle('on', x === b)); draw(false);
      tb.textContent = `ملأتِ الأنبوب بـ${SOL[cur].ar}، وغسلتِه من الخارج، ووضعتِه في الدورق.`; });
    el.querySelector('#w45').onclick = () => { if(!cur) return; waited = true; tap(); draw(true);
      tb.textContent = SOL[cur].small ? 'بعد 45 دقيقة: انتقلت بعض الجزيئات الصغيرة عبر الغشاء إلى ماء الدورق.' : 'بعد 45 دقيقة: بقيت الجزيئات الكبيرة داخل أنبوب الديلزة.'; };
    el.querySelector('#test').onclick = () => { if(!cur || !waited){ tb.textContent = 'اختاري محلولًا، ثم اضغطي «بعد 45 دقيقة» أولًا.'; return; }
      const s = SOL[cur]; s.pos ? good() : bad(); tube.setAttribute('fill', s.col);
      tb.innerHTML = `أضفتِ ${s.rg}: <b>${s.pos ? 'اختبار موجب' : 'اختبار سالب'}</b>. ${s.why}`;
      res[cur] = s; el.querySelector('#rt tbody').innerHTML = Object.values(res).map(r => `<tr><td>${r.ar}</td><td>${r.rg}</td><td>${r.pos ? 'موجب: انتقلت الجزيئات' : 'سالب: لم تنتقل الجزيئات'}</td></tr>`).join(''); };
  },
  panel(ex){
    ex.innerHTML = `<details class="mat"><summary>المواد والأدوات</summary><div>أنابيب ديلزة من السيليلوز (2)، دورق 400 mL (2)، سلك، مقصات، ماء مقطر، صحن بلاستيكي صغير، محلول نشا، محلول البيومن، محلول جلوكوز، محلول NaCl، محلول يود (لفحص النشا)، محلول بينيدكت اللامائي (للكشف عن الجلوكوز)، محلول نترات الفضة (للكشف عن NaCl)، كاشف بيورت (للكشف عن البيومن)، مخبار مدرج 10 mL، أنابيب اختبار (2)، حامل أنابيب، قمع، قلم شمعي، قطارة.</div></details>`
      + stepsList('خطوات العمل', ['املأ بطاقة السلامة في دليل التجارب العملية.','اعمل جدول بيانات وفق تعليمات معلمك.','خذ قطعتين من أنابيب الديلزة ودورقين سعة كل منهما 400 mL، ومحلولين أعددتهما للفحص.','اكتب على الدوارق نوع المحلول الذي وضعته في أنبوب الديلزة.','حضّر أحد أنابيب الديلزة، واملأه بأحد المحاليل، واغسل الكيس من الخارج جيدًا، ثم ضعه في دورق يحوي ماءً مقطرًا.','أعد الخطوة رقم 5 مستخدمًا المحلول الثاني.','بعد 45 دقيقة انقل بعض الماء من كل دورق في أنابيب اختبار.','أضف بضع قطرات من محاليل الاختبار المناسبة إلى الماء.','سجِّل نتائجك، وقارنها بنتائج مجموعات أخرى.','التنظيف والتخلُّص من الفضلات، واغسل يديك جيدًا.'])
      + `<div class="cap">حلل ثم استنتج</div>` + qa([
        ['1. قوِّم: هل انتقلت جزيئات المحلول الذي فحصته عبر أنبوب الديلزة؟ فسّر إجابتك.', 'إجابة مقترحة: انتقلت جزيئات الجلوكوز وNaCl لأنها صغيرة الحجم، ولم تنتقل جزيئات النشا والبيومن لأنها كبيرة لا تمر من ثقوب الغشاء.'],
        ['2. التفكير الناقد: ما خصائص الغشاء البلازمي التي تجعله ينظم حركة الجزيئات بدرجة أكبر من غشاء الديلزة؟', 'إجابة مقترحة: يتكون من طبقة الدهون المفسفرة المزدوجة، وفيه بروتينات ناقلة وقنوات؛ فهو يتحكم في مرور المواد حسب نوعها، لا حسب حجمها فقط (النفاذية الاختيارية).'],
        ['3. تحليل الخطأ: كيف يؤدي عدم غسل كيس الديلزة إلى اختبار موجب كاذب؟', 'إجابة مقترحة: تبقى بقايا المحلول على السطح الخارجي للكيس فتختلط بماء الدورق. ومن مصادر الخطأ الأخرى: تسرّب الكيس من طرفيه، وتلوث الأدوات أو القطارات.']]);
  },
};

/* ---------------- دليل مراجعة الفصل: المفردات ---------------- */
const VOCAB = [
 ['⁦8-1⁩','الغشاء البلازمي','حاجز خاص يساعد على ضبط ما يدخل إلى الخلية وما يخرج منها.'],
 ['⁦8-1⁩','العضيات','تراكيب خاصة تقوم بوظائف محددة.'],
 ['⁦8-1⁩','النفاذية الاختيارية','خاصية الغشاء البلازمي التي تسمح للخلية بالسيطرة على ما يدخل إليها أو يخرج منها.'],
 ['⁦8-1⁩','طبقة الدهون المفسفرة المزدوجة','طبقتان من الدهون المفسفرة تترتبان ذيلاً مقابل ذيل، يتكون منهما الغشاء البلازمي.'],
 ['⁦8-1⁩','البروتين الناقل','بروتينات تنقل المواد التي تحتاج إليها الخلية أو الفضلات عبر الغشاء البلازمي.'],
 ['⁦8-1⁩','النموذج الفسيفسائي السائل','تكوّن الدهون المفسفرة المزدوجة «بحرًا» تعوم فيه الجزيئات وتتحرك، فيتكوّن نمط فسيفسائي على سطح الخلية.'],
 ['⁦8-1⁩','الهيكل الخلوي','شبكة مكوَّنة من خيوط بروتينية طويلة تدعم الخلية وتعطيها شكلها، وتثبّت العضيات داخل الخلايا.'],
 ['⁦8-1⁩','البلاستيدات الخضراء','عضيات تمتص الطاقة الضوئية وتحولها إلى طاقة كيميائية بواسطة عملية البناء الضوئي.'],
 ['⁦8-1⁩','الجدار الخلوي','شبكة من الألياف السميكة الصلبة تحيط بالغشاء البلازمي من الخارج لتحمي الخلية وتوفر لها الدعامة.'],
 ['⁦8-1⁩','الهدب','زوائد قصيرة كثيرة العدد تشبه الشعر، وحركتها تشبه حركة المجاديف في القارب.'],
 ['⁦8-1⁩','السوط','أطول من الأهداب وأقل عددًا، وعادة ما يكون للخلية سوط أو اثنان فقط.'],
 ['⁦8-2⁩','الجزيئات الكبيرة','جزيئات ضخمة، تتكون من ارتباط جزيئات عضوية أصغر.'],
 ['⁦8-2⁩','البوليمر','جزيئات مكونة من وحدات متكررة من مركبات متشابهة أو قريبة التشابه تسمى الوحدات الأساسية (مونومرات) ترتبط معًا بروابط مشتركة.'],
 ['⁦8-2⁩','الحمض الأميني','مركبات صغيرة مكونة من كربون، ونيتروجين، وأكسجين، وهيدروجين وأحيانًا كبريت.'],
 ['⁦8-2⁩','طاقة التنشيط','الحد الأدنى من الطاقة اللازمة لحدوث التفاعل الكيميائي.'],
 ['⁦8-2⁩','المحفز','مادة تقلل طاقة التنشيط التي يتطلبها بدء التفاعل الكيميائي.'],
 ['⁦8-2⁩','الموقع النشط','موقع ارتباط المادة المتفاعلة مع الإنزيم.'],
 ['⁦8-2⁩','الحمض النووي','جزيئات كبيرة معقدة تخزّن المعلومات الوراثية وتنقلها.'],
 ['⁦8-2⁩','النيوكليوتيدات','وحدات بنائية صغيرة مكررة يتكون منها الحمض النووي.'],
];
const REVIEW = [
 {sec:'⁦8-1⁩', t:'التراكيب الخلوية والعضيات', big:'يساعد الغشاء البلازمي على المحافظة على الاتزان الداخلي للخلية، كما تسمح العضيات الموجودة في الخلايا الحقيقية النواة بالقيام بوظائف متخصصة داخل الخلية.',
  pts:['هناك نوعان رئيسان من الخلايا، هما الخلايا البدائية النواة والخلايا الحقيقية النواة.','تحتوي الخلايا الحقيقية النواة على النواة والعضيات.','النفاذية الاختيارية خاصية الغشاء البلازمي التي تسمح للخلية بالسيطرة على ما يدخل إليها أو يخرج منها.','يتكون الغشاء البلازمي من طبقة مزدوجة من جزيئات الدهون المفسفرة.','يسهم الكولسترول والبروتينات الناقلة في وظيفة الغشاء البلازمي.','يصف النموذج الفسيفسائي السائل الغشاء البلازمي.','تحوي الخلايا الحقيقية النواة عضيات محاطة بغشاء في السيتوبلازم، تؤدي وظائف الخلية.','الرايبوسومات مواقع لبناء البروتين.','الميتوكندريا مصانع الطاقة في الخلية.']},
 {sec:'⁦8-2⁩', t:'كيمياء الخلية', big:'تتكون المخلوقات الحية من مركبات عضوية يدخل في تركيبها الكربون بوصفه عنصرًا أساسيًّا.',
  pts:['المركبات الكربونية جزيئات البناء الأساسية في المخلوقات الحية.','تتكون الجزيئات الحيوية الكبيرة بواسطة ارتباط مركبات كربونية صغيرة لتكوّن البوليمرات.','هناك أربعة أنواع من الجزيئات الحيوية الكبيرة.','ترتبط الأحماض الأمينية برابطة ببتيدية لتكون البروتين.','تكوّن سلاسل النيوكليوتيدات الأحماض النووية.','الإنزيمات محفِّزات حيوية.']},
];
BD.vocab = {
  stage(el){
    el.innerHTML = `<div class="bd-h">دليل مراجعة الفصل</div><div class="rv">${REVIEW.map((r, k) => `<div class="rvs">
      <h3><bdi dir="ltr">${r.sec}</bdi> ${r.t}</h3><div class="cap">الفكرة الرئيسة</div><div class="big">${r.big}</div>
      <div class="cap">المفردات</div><div class="terms">${VOCAB.filter(v => v[0] === r.sec).map(v => `<button data-t="${v[1]}">${v[1]}</button>`).join('')}</div>
      <div class="def" id="def${k}"></div>
      <div class="cap">المفاهيم الرئيسة</div><ul>${r.pts.map(x => `<li>${x}</li>`).join('')}</ul></div>`).join('')}</div>`;
    el.querySelectorAll('.rvs').forEach((box, k) => box.querySelectorAll('.terms button').forEach(b => b.onclick = () => {
      const v = VOCAB.find(x => x[1] === b.dataset.t); tap(); box.querySelectorAll('.terms button').forEach(x => x.classList.toggle('on', x === b));
      box.querySelector('#def' + k).innerHTML = `<b>${v[1]}:</b> ${v[2]}`; }));
  },
  panel(ex){ ex.innerHTML = note('<b>المطويات:</b> اكتب تقريرًا عن أهمية الإنزيمات في المخلوقات الحية، وفسّر أهمية وجودها في العديد من التفاعلات في الخلية.'); },
};

/* ---------------- تقويم الفصل: أسئلة الكتاب ---------------- */
const BANK = [
 {s:'تقويم الفصل · 4',q:'________ تعد الجزيء التركيبي الأساسي الذي يكوّن الغشاء البلازمي.',c:['البروتينات الناقلة','الدهون المفسفرة','الكولسترول','الكربوهيدرات'],a:1},
 {s:'تقويم الفصل · 5',q:'________ بروتينات ضرورية لنقل المواد أو الفضلات خلال الغشاء البلازمي.',c:['المستقبلات','الإنزيمات','البروتينات الناقلة','الهيكل الخلوي'],a:2},
 {s:'تقويم الفصل · 6',q:'________ الخاصية التي تسمح لبعض المواد فقط بالدخول إلى الخلية والخروج منها.',c:['النفاذية الاختيارية','النموذج الفسيفسائي السائل','الاتزان الداخلي','طاقة التنشيط'],a:0},
 {s:'تقويم الفصل · 7',q:'________ تخزن الفضلات.',c:['الرايبوسومات','النوية','الفجوات','المريكزات'],a:2},
 {s:'تقويم الفصل · 8',q:'________ تنتج رايبوسومات.',c:['الفجوات','النوية','جهاز جولجي','الميتوكندريا'],a:1},
 {s:'تقويم الفصل · 9',q:'________ تولد طاقة للخلية.',c:['الأجسام المحلّلة','الشبكة الإندوبلازمية الملساء','الفجوات','الميتوكندريا'],a:3},
 {s:'تقويم الفصل · 10',q:'________ توزع البروتينات في حويصلات.',c:['النواة','جهاز جولجي','السيتوبلازم','الجدار الخلوي'],a:1},
 {s:'تقويم الفصل · 11',q:'أيُّ التراكيب الآتية تتوقع أن تجد فيها الجدار الخلوي؟',c:['خلية من جلد الإنسان.','خلية من شجر بلوط.','خلية دم من قطة.','خلية كبد من فأر.'],a:1},
 {s:'تقويم الفصل · 12',q:'ما نوع الخلية التي تظهر في الصورة؟',img:'09',c:['الخلية البدائية النواة.','الخلية الحقيقية النواة.','الخلية الحيوانية.','الخلية النباتية.'],a:0},
 {s:'تقويم الفصل · 14',q:'ما الوضع الذي يزيد من سيولة طبقة الدهون المفسفرة المزدوجة؟',c:['انخفاض درجة الحرارة.','زيادة عدد البروتينات.','زيادة عدد جزيئات الكولسترول.','زيادة عدد الأحماض الدهنية غير المشبعة.'],a:3},
 {s:'تقويم الفصل · 15',q:'ما التركيب الذي يُصنّع البروتينات التي تستخدمها الخلية؟',img:'02',c:['المادة الكروماتينية.','النوية.','الرايبوسومات.','الثقوب النووية.'],a:2},
 {s:'تقويم الفصل · 16',q:'أين تنتج الرايبوسومات؟',c:['الثقب النووي.','النوية.','المادة الكروماتينية.','الشبكة الإندوبلازمية.'],a:1},
 {s:'تقويم الفصل · 33',q:'أيٌّ مما يأتي مادة تقلل من طاقة التنشيط؟',c:['الأيون.','المواد المتفاعلة.','المحفز.','مادة الإنزيم المتفاعلة.'],a:2},
 {s:'تقويم الفصل · 34',q:'ما العناصر التي توجد في الأحماض الأمينية؟',c:['النيتروجين والكبريت.','الكربون والأكسجين.','الهيدروجين والفوسفور.','الكبريت والأكسجين.'],a:1},
 {s:'تقويم الفصل · 35',q:'ما الذي يربط الأحماض الأمينية بعضها مع بعض؟',c:['الروابط الببتيدية.','الروابط الهيدروجينية.','قوى فان در فال.','الروابط الأيونية.'],a:0},
 {s:'تقويم الفصل · 36',q:'ما المادة التي لا تعد جزءًا من النيوكليوتيدات؟',c:['الفوسفات.','القاعدة النيتروجينية.','السكر.','الماء.'],a:3},
 {s:'اختبار مقنن · 1',q:'أيّ الأرقام يمثِّل الموقع الذي تتوقع فيه وجود مواد غير ذائبة في الماء؟',img:'01',marks:[[45,38,'1'],[47,56,'2'],[45,75,'3'],[45,90,'4']],c:['1','2','3','4'],a:1},
 {s:'اختبار مقنن · 2',q:'ما أثر وجود جزيئات مرتبة من الدهون المفسفرة القطبية وغير القطبية بهذا النمط؟',img:'01',c:['تسمح بتحرك البروتينات الناقلة بسهولة خلال الغشاء.','تسيطر على حركة المواد عبر الغشاء.','تساعد الخلية على الحفاظ على خصائصها الشكلية.','تكوّن فراغات كثيرة داخل طبقة الدهون المفسفرة المزدوجة.'],a:1},
 {s:'اختبار مقنن · 3',q:'أيّ الجزيئات الكبيرة لها تركيب يشبه الشكل؟',img:'13',c:['كربوهيدرات.','دهون.','نيوكليوتيد.','بروتين.'],a:3},
 {s:'اختبار مقنن · 4',q:'أيّ وظائف الجزيئات تحتاج إلى انثناءات في أشكالها؟',c:['سلوك مركب غير قطبي.','عندما تؤدي وظيفة الموقع النشط.','الانتقال عبر الغشاء البلازمي.','عندما تؤدي وظيفة تخزين طاقة الخلية.'],a:1},
 {s:'اختبار مقنن · 5',q:'البروزات الشعرية القصيرة الكثيرة التي تخرج من سطح الخلية هي:',img:'08',c:['الأهداب.','الأسواط.','الأنيبيبات الدقيقة.','الخملات المعوية.'],a:0},
 {s:'اختبار مقنن · 6',q:'ما الذي يسهم في النفاذية الاختيارية للغشاء الخلوي؟',c:['الكربوهيدرات.','الأيونات.','الأملاح المعدنية.','البروتينات.'],a:3},
 {s:'اختبار مقنن · 7',q:'ما دور الرقم (1) في نشاط الإنزيم؟',img:'14',marks:[[58,50,'1']],c:['يؤدي إلى حدوث التفاعل ببطء أكبر.','يوفر المزيد من المواد المتفاعلة.','يوفر بقعة فريدة من أجل ارتباط المادة المتفاعلة.','يرفع طاقة تنشيط التفاعل.'],a:2},
];
const MATCH = {L:[['29','طاقة التنشيط','C'],['30','المادة المتفاعلة','D'],['31','الإنزيم','A'],['32','المادة الناتجة','B']],
  R:[['A','بروتين يزيد من سرعة التفاعل.'],['B','مواد تحوي روابط كيميائية جديدة.'],['C','الطاقة اللازمة لبدء التفاعل.'],['D','المادة التي ترتبط مع الإنزيم.']]};
BD.bank = {
  stage(el){
    let i = 0, res = [];
    const draw = () => {
      const bar = `<div class="qbar">${BANK.map((_, k) => `<i class="${res[k] === true ? 'ok' : res[k] === false ? 'no' : k === i ? 'cur' : ''}"></i>`).join('')}<i class="${i >= BANK.length ? 'cur' : ''}"></i></div>`;
      if(i >= BANK.length){ return matchUI(bar); }
      const q = BANK[i];
      el.innerHTML = `<div class="bd-h">${q.s} <small>سؤال ${i + 1} من ${BANK.length + 1}</small></div>${bar}
        <div class="qwrap">${q.img ? `<div class="qimg"><img src="media/zoom/${q.img}.webp" alt="">${(q.marks||[]).map(m => `<b style="left:${m[0]}%;top:${m[1]}%">${m[2]}</b>`).join('')}</div>` : ''}
        <div class="qtx"><div class="qq">${q.q}</div><div class="opts">${q.c.map((c, k) => `<button data-k="${k}"><span>${'أبجد'[k]}</span>${c}</button>`).join('')}</div>
        <div class="res" id="br"></div><div class="ctrl" style="justify-content:flex-start"><button id="bn" class="pri" style="display:none">السؤال التالي</button></div></div></div>
        <div class="fine">الإجابات من إعداد الموقع؛ فالكتاب لا يطبع مفتاح الإجابات.</div>`;
      el.querySelectorAll('.opts button').forEach(b => b.onclick = () => { if(res[i] !== undefined) return; const k = +b.dataset.k, ok = k === q.a; res[i] = ok; ok ? good() : bad();
        el.querySelectorAll('.opts button').forEach(x => { const kk = +x.dataset.k; x.classList.toggle('ok', kk === q.a); x.classList.toggle('no', kk === k && !ok); });
        el.querySelector('#br').innerHTML = ok ? '✓ إجابة صحيحة' : `✗ الإجابة الصحيحة: <b>${q.c[q.a]}</b>`; el.querySelector('#br').className = 'res ' + (ok ? 'ok' : 'no');
        el.querySelector('#bn').style.display = ''; });
      el.querySelector('#bn').onclick = () => { i++; tap(); draw(); };
    };
    const matchUI = bar => {
      const n = res.filter(Boolean).length; let pick = null, done = {};
      el.innerHTML = `<div class="bd-h">مراجعة المفردات ⁦8-2⁩ · مطابقة <small>اضغطي مصطلحًا ثم ما يناسبه</small></div>${bar}
        <div class="score">نتيجة الاختيار من متعدد: ${n} من ${BANK.length}</div>
        <div class="match"><div class="ml">${MATCH.L.map(l => `<button data-l="${l[0]}">${l[0]}. ${l[1]}</button>`).join('')}</div>
        <div class="mr">${MATCH.R.map(r => `<button data-r="${r[0]}">${r[0]}. ${r[1]}</button>`).join('')}</div></div>
        <div class="ctrl" style="justify-content:flex-start"><button id="again">أعيدي التقويم</button></div>`;
      el.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { if(done[b.dataset.l]) return; pick = b.dataset.l; tap(); el.querySelectorAll('[data-l]').forEach(x => x.classList.toggle('sel', x === b)); });
      el.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { if(!pick) return; const L = MATCH.L.find(l => l[0] === pick);
        if(L[2] === b.dataset.r){ good(); done[pick] = 1; el.querySelector(`[data-l="${pick}"]`).classList.add('ok'); b.classList.add('ok'); el.querySelector(`[data-l="${pick}"]`).classList.remove('sel'); pick = null; }
        else { bad(); b.classList.add('no'); setTimeout(() => b.classList.remove('no'), 700); } });
      el.querySelector('#again').onclick = () => { i = 0; res = []; tap(); draw(); };
    };
    draw();
  },
  panel(ex){ ex.innerHTML = note('أسئلة الاختيار من متعدد من «تقويم الفصل» و«اختبار مقنن» في الكتاب، ثم أسئلة المطابقة 29–32. الأسئلة المقالية والبنائية في ملاحظات المقدّمة (زر N).'); },
};
