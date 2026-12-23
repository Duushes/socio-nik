/* Двое · независимый интерфейс без сетевых запросов и сбора ответов. */
(() => {
  'use strict';
  const D = Socio.couples;
  const type = id => D.types.find(t => t.id === id);
  const el = id => document.getElementById(id);
  const esc = v => String(v ?? '').replace(/[&<>"']/g,c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const key = 'socionik.couples.1';
  const pages = ['home','start','pick-me','pick-them','quiz-me','quiz-them','quiz-look','reveal-me','reveal-them','partner','result','sample','reading','sample-full'];
  const initial = () => ({stage:'date',focus:0,names:['',''],me:null,them:null,source:{},quiz:null,unlocked:'',at:'start',began:false});
  const sample = {stage:'pair',focus:0,names:['Аня','Саша'],me:'iee',them:'sli',source:{me:'pick',them:'pick'}};
  let storage = true;
  function restore() {
    try {
      const o = JSON.parse(localStorage.getItem(key));
      if (!o || !['date','pair'].includes(o.stage) || ![0,1,2].includes(o.focus) ||
        !Array.isArray(o.names) || o.names.length!==2 || !o.names.every(n=>typeof n==='string') ||
        !o.source || !pages.includes(o.at) || (o.me && !type(o.me)) || (o.them && !type(o.them))) return initial();
      if (o.quiz && (!['me','them','look'].includes(o.quiz.mode) || !o.quiz.answers || !o.quiz.extra ||
        !Number.isInteger(o.quiz.i) || o.quiz.i < 0 || o.quiz.i > bank(o.quiz.mode).length)) o.quiz=null;
      return o;
    } catch { storage = false; return initial(); }
  }
  let state = restore(), page = 'home', noticeTimer;
  function save() {
    try { localStorage.setItem(key,JSON.stringify(state)); }
    catch { storage=false; }
  }
  const glyphs={
    arrow:'<path d="M3 12h17m-7-7 7 7-7 7"/>',
    back:'<path d="M21 12H4m7 7-7-7 7-7"/>',
    next:'<path d="m9 5 7 7-7 7"/>',
    cross:'<path d="M5 5l14 14m0-14L5 19"/>',
    menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',
    plus:'<path d="M4 12h16M12 4v16"/>',
    cards:'<rect x="10" y="3" width="11" height="17" rx="2" transform="rotate(10 15 11)"/><path d="M8 5 4 6q-2 .4-1.6 2.4l2.4 12q.4 1.8 2 1.5l4-.8M16 8v6m-3-3h6"/>',
    copy:'<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M15 5V4q0-2-2-2H5Q3 2 3 4v10q0 2 2 2"/>',
    replay:'<path d="M3 11a9 9 0 1 1 2.4 7.1M3 4v7h7"/>',
    skip:'<path d="M18 5v14M5 5l9 7-9 7Z"/>',
    save:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>'
  };
  const icon = name => `<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round">${glyphs[name]}</svg>`;
  const heart = `<svg class="heart" aria-hidden="true" viewBox="0 0 40 36"><path fill="currentColor" d="M19.1 34C17.9 29.5-2 17.4 1.8 7.6 4.5.3 14.8-1 19.5 10 29.4-5.1 43.1.1 37.2 12.3 34.6 18.1 25.3 24.3 19.1 34Z"/></svg>`;
  const mark = `<svg class="mark" viewBox="0 0 60 48" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
    <circle cx="21" cy="24" r="18"/><circle cx="39" cy="24" r="18"/>
    <path d="M21 6a18 18 0 0 1 0 36M39 6a18 18 0 0 0 0 36" stroke-width="2.8"/>
    <path fill="currentColor" stroke="none" d="M30 14Q30 24 37 24Q30 24 30 34Q30 24 23 24Q30 24 30 14Z"/>
  </svg>`;
  const brand = `<a class="brand" href="#home" aria-label="Двое, на главную">${mark}двое</a>`;
  const eye = s => `<p class="eyebrow">${s}</p>`;
  const action = (act,txt,cls='primary',ico='') => `<button type="button" class="${cls}" data-do="${act}">${txt}${ico?icon(ico):''}</button>`;
  const link = (href,txt,cls='minor') => `<a class="${cls}" href="#${href}">${txt}</a>`;
  const back = (href,txt='Назад') => link(href,icon('back')+txt,'back');
  const identifier = s => [s.me,s.them].join('/');
  const roman = ['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII','XIII','XIV','XV','XVI','XVII','XVIII','XIX','XX'];
  const typeIndex = t => D.types.findIndex(x=>x.id===t.id);
  function symbol(index) {
    return `<span aria-hidden="true" class="symbol" style="--x:${index%4*100/3}%;--y:${Math.floor(index/4)*100/3}%"></span>`;
  }
  function story(index) {
    return `<span aria-hidden="true" class="story story-${index}"></span>`;
  }
  function folio(number,art,caption,cls='') {
    return `<span class="folio ${cls}">${art}<span class="inside">
      <span class="serial" aria-hidden="true">${number}</span>
      <span class="caption">${caption}</span></span></span>`;
  }
  function typeCard(t) {
    const idx=typeIndex(t);
    return folio(roman[idx],symbol(idx),t.alias,'type-card');
  }
  const coverBack = `<span class="reverse" aria-hidden="true">
    <svg viewBox="0 0 200 300" fill="none" stroke="currentColor" stroke-width=".75">
      <rect x="8" y="8" width="184" height="284" rx="8"/>
      <path d="M100 8C149 8 192 88 192 150S149 292 100 292S8 212 8 150S51 8 100 8Z"/>
      <path d="M8 150 100 8 192 150 100 292Z" opacity=".8"/>
      <path d="M15 42V16h26M159 16h26v26M15 258v26h26M159 284h26v-26" stroke-width="1.5"/>
      <path fill="currentColor" d="M35 21Q36 34 48 35Q36 36 35 49Q34 36 22 35Q34 34 35 21M165 279Q164 266 152 265Q164 264 165 251Q166 264 178 265Q166 266 165 279"/>
      <circle cx="100" cy="150" r="85" stroke-dasharray="1 3"/>
      ${Array.from({length:18},(_,i)=>`<ellipse cx="100" cy="150" rx="28" ry="76" transform="rotate(${10*i} 100 150)" opacity=".72"/>`).join('')}
      <circle cx="100" cy="150" r="37" stroke-dasharray="1.1 3.74" stroke-width="6"/>
      <circle cx="100" cy="150" r="26" fill="#171c32"/>
      <path fill="currentColor" d="M100 128Q100 150 117 150Q100 150 100 172Q100 150 83 150Q100 150 100 128"/>
      <circle cx="100" cy="37" r="5"/><circle cx="100" cy="263" r="5"/>
    </svg></span>`;
  function spread(first,second) {
    return `<div class="spread" aria-hidden="true">${first}${second}</div>`;
  }
  const nav = `${link('how','Карта пары')}${link('inside','Ситуации')}${link('sample','Пример разбора')}${link('faq','О тесте')}`;
  function frame() {
    el('top').innerHTML = `<div class="wrap bar">${brand}${page==='home'?`<nav aria-label="Основное меню">${nav}</nav>`:''}
      <div class="head-actions">${action('mine','Моя карта','outline','')}
      ${page==='home'?`<button class="quick-draw" type="button" aria-label="Вытянуть карту" title="Вытянуть карту" data-do="draw">${icon('cards')}</button>
      <button aria-label="Открыть меню" class="mobile-menu" data-do="menu">${icon('menu')}</button>`:''}</div></div>`;
    el('bottom').innerHTML=`<div class="wrap foot">${brand}
      <p>Соционика для пар · 18+<br>Это повод для разговора. Будущее отношений по типу предсказать нельзя.</p>
      <div>${action('privacy','О данных','minor','')}${action('clear','Удалить мои данные','minor','')}</div></div>`;
  }
  const orbit = `<svg viewBox="0 0 600 600" class="orbit" fill="none" stroke="currentColor" aria-hidden="true">
    <circle cx="300" cy="300" r="286" stroke-opacity=".28" stroke-width=".8"/>
    <g class="cycle">
      <circle cx="300" cy="300" r="272" stroke-opacity=".6" stroke-dasharray="1 5"/>
      <circle cx="300" cy="14" r="3" fill="currentColor"/><circle cx="300" cy="586" r="3" fill="currentColor"/>
      <circle cx="14" cy="300" r="2" fill="currentColor"/><circle cx="586" cy="300" r="2" fill="currentColor"/>
    </g>
    <g transform="rotate(-33 300 300)">
      <ellipse cx="300" cy="300" rx="389" ry="132" stroke-width=".8" opacity=".45" stroke-dasharray="540 603" stroke-dashoffset="-277"/>
      <circle cx="-42" cy="363" r="4" fill="currentColor"/>
      <circle cx="640" cy="235" r="3" fill="currentColor"/>
    </g>
  </svg>`;
  function home() {
    const running=state.began && state.at.startsWith('quiz-');
    const beginTest=()=>action(running?'mine':'start',running?'Продолжить тест':'Пройти тест бесплатно','primary','');
    const example=D.read(sample.me,sample.them,sample.stage,sample.focus);
    const date=example.scenes[0];
    return `<section class="hero" aria-labelledby="welcome">
      <div class="intro">
        ${eye('Совместимость по соционике')}
        <h1 id="welcome">Почему вас тянет<br>друг к другу?</h1>
        <p class="subtitle">Узнай, в чём вы похожи и о чём спорите. Тест можно пройти вместе или по отдельности.</p>
        <div class="hero-cta">${beginTest()}</div>
      </div>
    </section>
    <section class="how wide" id="how">
      <header class="section-head">
        <h2>Что есть<br>в карте пары</h2>
      </header>
      <div class="examples">
        <a class="example" href="#sample" aria-label="Посмотреть пример карты Ани и Саши">
          <div class="showroom" aria-hidden="true">
            <div class="handset">
              <div class="earpiece"></div>
              <div class="app-name">${mark}двое</div>
              <canvas id="sample-sky" width="640" height="510"></canvas>
              <strong>${example.title}</strong>
              <div class="demo-names">${symbol(typeIndex(example.first))}${sample.names[0]} ${heart} ${sample.names[1]}${symbol(typeIndex(example.second))}</div>
            </div>
          </div>
          <h3>Что вас сближает</h3>
          <p>${example.spark}</p>
          <span class="see-more">Карта Ани и Саши</span>
        </a>
        <a class="example" href="#sample-full" data-example="talk" aria-label="Посмотреть пример разговора Ани и Саши">
          <div class="showroom message" aria-hidden="true">
            ${spread(typeCard(example.first),typeCard(example.second))}
            <div class="message-text">${date.phrase}</div>
          </div>
          <h3>Как позвать на свидание</h3>
          <p>Аня и Саша видятся каждый день, но в последнее время только за ужином. Обоим не хватает прогулок после работы.</p>
          <span class="see-more">Подсказки для разговора</span>
        </a>
      </div>
    </section>
    <section class="showcase wide" id="inside">
      <header class="section-head"><h2>Знакомая история?</h2>
        <p>Выбери ситуацию и ответь на два вопроса. Получишь фразу, которую можно отправить в чат.</p>
      </header>
      <div class="fan">${Socio.moments.map((m,i)=>`<button data-do="topic" data-index="${i}" aria-label="${m.title}">
        ${folio(D.topics[i][0],story(i),m.title,'scene-card')}</button>`).join('')}</div>
      ${action('draw',icon('cards')+'Вытянуть карту','outline draw-random','')}
    </section>
    <section id="faq" class="faq wrap"><div><h2>О тесте</h2>
      <p>20 вопросов о тебе. Если проходишь тест самостоятельно, ещё восемь о том, как вы общаетесь.</p></div>
      <div>${faqs.map(([q,a])=>`<details><summary>${q}${icon('plus')}</summary><p>${a}</p></details>`).join('')}</div>
    </section>
    <section class="afterglow">
      <div class="vista" aria-hidden="true">${orbit}<canvas id="water"></canvas></div>
      <div><h2>Теперь про вас</h2>
      <p>20 вопросов о тебе. Второй тип можно выбрать из списка или определить ещё по восьми ответам.</p>
      ${beginTest()}</div>
    </section>`;
  }
  const faqs=[
    ['Если мы только переписываемся?', 'Выбери «Только знакомимся». Вспомни, как вы договариваетесь о встречах, с кого обычно начинается переписка. Когда данных мало, можно так и ответить. Придумывать за человека не нужно.'],
    ['Как пройти тест вдвоём?', 'Сначала ответь на вопросы о себе. Затем передай телефон тому, с кем проходишь тест. Можно пройти тест и по отдельности — для расчёта хватит трёхбуквенных кодов ваших типов.'],
    ['Можно пройти тест самостоятельно?', 'Да. Для второго типа есть восемь вопросов о том, что ты уже замечаешь. В карте мы отметим, что это твой взгляд. Можно вернуться позже и заменить оценку результатом самого человека.'],
    ['Я уже знаю свой тип. Нужен ли тест?', 'Можешь пропустить вопросы. На первом шаге нажми «Я знаю свой тип» и выбери его по имени или коду, например Гексли или ИЭЭ. Так же можно выбрать второй тип.'],
    ['Как устроена карта пары?', 'У каждого из 16 соционических типов есть свой рисунок. За ним стоит описание привычек. По модели А мы сопоставляем два типа и подбираем примеры из повседневной жизни. Соционика не даёт научного прогноза. Если описание не совпадает с твоим опытом, доверься опыту.'],
    ['Сколько стоит разбор?', `Бесплатно ты получишь карту с двумя наблюдениями и вопросом для разговора. Полный разбор в этой версии тоже открыт бесплатно. ${D.price} — пробная цена за одну пару. Подписки и списаний нет.`],
    ['Где хранятся ответы?', 'Они остаются в этом браузере, если он позволяет сохранять данные. Сайт никуда их не отправляет. На общем устройстве после просмотра нажми «Удалить мои данные».']
  ];
  function pane(body,prev='home',cls='') {
    return `<section class="pane wrap ${cls}">${prev?back(prev,prev==='home'?'На главную':'Назад'):''}${body}</section>`;
  }
  function radio(group,value,text) {
    return `<label class="choice"><input type="radio" name="${group}" value="${value}" ${state[group]===value?'checked':''}><span>${text}</span></label>`;
  }
  function setup() {
    return pane(`<div class="leaf">
      <div class="plate topic-plate" aria-hidden="true">${D.topics.map(([t],i)=>folio(roman[i],story(i),t,'topic-'+i)).join('')}</div>
      <div class="form">
        <h1>Про вас двоих</h1>
        <fieldset><legend>Вы уже вместе?</legend><div class="selects">
          ${radio('stage','date','Только знакомимся')}${radio('stage','pair','Уже вместе')}</div></fieldset>
        <fieldset><legend>С чего начнём?</legend><div class="topics">
          ${['Почему нас тянет друг к другу?','Из-за чего мы спорим?','Как нам стать ближе?'].map((q,i)=>radio('focus',i,story(i)+q)).join('')}</div></fieldset>
        <details class="names"><summary>Ваши имена <span>По желанию</span>${icon('plus')}</summary>
          <div class="selects">${['Твоё имя','Второе имя'].map((n,i)=>`<label>${n}<input data-name="${i}" maxlength="24" autocomplete="off" placeholder="Имя или ник" value="${esc(state.names[i])}"></label>`).join('')}</div>
        </details>
        <div class="actions">${state.me?action('keep','Оставить мой тип · '+type(state.me).alias):''}
          ${action('quiz-me','Пройти тест'+(state.me?' заново':''),state.me?'outline':'primary')}${link('pick-me','Я знаю свой тип')}</div>
        <p class="small">В демоверсии весь разбор бесплатный. Подписки нет.</p>
      </div></div>`,'home','setup');
  }
  function pick(who) {
    return pane(`<div class="catalog-head"><h1>${who==='me'?'Твой тип':'Второй тип'}</h1>
      <p>Найди тип по названию или коду из трёх букв.</p></div>
      <div class="type-grid">${D.types.map((t,i)=>`<button data-do="choose" data-id="${t.id}" aria-pressed="${state[who]===t.id}">${symbol(i)}<span><small>${t.code}</small><strong>${t.alias}</strong><span>${t.role}</span></span></button>`).join('')}</div>`,who==='me'?'start':'partner','catalog');
  }
  function bank(mode) { return mode==='look'? D.observe : D.questions; }
  // Номер иллюстрации соответствует сюжету вопроса. Сторону ответа рисунок не задаёт.
  const cardsByQuestion=[4,14,12,13,10,2,6,0,8,7,9,3,1,15,4,0,12,8,5,11];
  const cardsByObservation=[2,10,13,9,7,8,6,0];
  function question() {
    const {mode,i,answers,extra}=state.quiz;
    const all=bank(mode), isLook=mode==='look', regular=i<all.length;
    const which = isLook?'Твои наблюдения':mode==='them'?'Теперь твоя очередь':'О тебе';
    const result = regular ? null : D.evaluate(mode, answers, extra);
    if(result?.flat) return pane(`<div class="leaf"><div class="plate">${spread(coverBack,coverBack)}</div><div>
      <h1>Пока неясно</h1><p class="lead">Все 16 типов подходят одинаково. Попробуй вспомнить конкретные случаи или выбери тип, если знаешь его.</p>
      <div class="actions">${action('quiz-'+mode,'Попробовать ещё раз')}${link(mode==='me'?'pick-me':'pick-them','Выбрать тип')}${isLook?link('partner','Пройти вдвоём'):''}</div></div></div>`,mode==='me'?'start':'partner','unsure');
    const tie = result?.unresolved[0];
    const [prompt,a,b] = regular ? [all[i].prompt,all[i].a,all[i].b] : D.ties[tie];
    const choice = (v,txt) => `<button data-do="answer" data-value="${v}" data-tie="${tie||''}" class="answer" aria-pressed="${regular && answers[all[i].id]===v}"><i>${v<0?'А':'Б'}</i><span>${txt[0].toUpperCase()+txt.slice(1)}</span>${icon('arrow')}</button>`;
    const img=symbol(regular?(isLook?cardsByObservation:cardsByQuestion)[i]:3);
    return pane(`<div class="between"><button class="back" data-do="previous">${icon('back')}Назад</button>
       <span>${regular?`Вопрос ${i+1} из ${all.length}`:'Уточнение'}</span></div>
      <progress value="${Math.min(i+1,all.length)}" max="${all.length}" aria-label="Прогресс"></progress>
      <div class="leaf">
        <div class="plate" aria-hidden="true">${folio(regular?roman[i]:'?',img,heart,'question-card')}</div>
        <div class="matter">
          ${eye(which)}
          <h1 class="prompt">${prompt}</h1>
          <p class="hint">${regular?(isLook?'Вспомни, как этот человек обычно себя ведёт.':'Выбери то, что больше на тебя похоже.'):'Ответы разделились поровну. Что чуть ближе '+(isLook?'этому человеку?':'тебе?')}</p>
          <div class="answers">${choice(-2,a)}${choice(2,b)}</div>
          ${regular?action('neutral', isLook?'Пока не знаю':'Оба варианта подходят','minor',''):link(mode==='me'?'pick-me':'partner',isLook?'Выбрать другой способ':'Выбрать известный тип')}
          <p class="small">${storage?'Ответы сохраняются только в этом браузере.':'Браузер не сохраняет ответы. Не закрывай вкладку.'}</p>
        </div>
      </div>`,'','quiz');
  }
  function reveal(who) {
    const t=type(state[who]), mine=who==='me', guess=state.source[who]==='look';
    const scored=state.quiz && (mine?state.quiz.mode==='me':state.quiz.mode!=='me') ? D.evaluate(state.quiz.mode,state.quiz.answers,state.quiz.extra) : null;
    const text=guess?'Узнаёшь в этой фразе близкого человека? «'+Socio.coupleGuide.lines[t.ego[0]][0]+'»':D.profiles[t.id];
    const label=guess?'По твоим наблюдениям':mine?'Твой тип':'Второй тип';
    return pane(`<div class="leaf"><div class="plate" aria-hidden="true">${typeCard(t)}</div>
      <div>${eye(label)}
      <h1>${t.alias}</h1><p class="type-tag">${t.code} · ${t.role}</p>
      <p class="portrait">${text}</p>
      ${guess?'<p class="hint">Это твоя оценка. Если вы оба пройдёте тест, результат может измениться.</p>':''}
      ${scored?.close?`<p class="hint">По ответам близок и другой тип — ${type(scored.next[0]).alias}. Можно выбрать его и сравнить разборы.</p>`:''}
      <div class="actions">${action(mine?'partner':'result',mine?'Добавить второй тип':'Открыть карту пары')}
      ${link('pick-'+who,'Выбрать другой тип')}</div></div></div>`,mine?'start':'partner','reveal');
  }
  function partner() {
    const row=(doIt,sym,name,sub)=>`<button class="way" data-do="${doIt}">${symbol(sym)}<span><strong>${name}</strong><small>${sub}</small></span>${icon('arrow')}</button>`;
    return pane(`<div class="leaf"><div class="plate">${spread(typeCard(type(state.me)),coverBack)}</div><div>
      ${eye('Твой тип · '+type(state.me).alias)}
      <h1>Как узнать второй тип?</h1>
      <div class="ways">${row('quiz-look',14,'Отвечу по памяти','8 вопросов о том, что ты замечаешь')}
      ${row('quiz-them',2,'Пройдём по очереди','Передай устройство · 20 вопросов')}
      ${row('pick-them',5,'Знаю второй тип','Выбрать из 16 типов')}</div>
      ${action('invite','Скопировать приглашение','minor','copy')}
      <p class="small">Если вы в разных местах, отправь ссылку на тест «Социо-Ника». Попроси прислать трёхбуквенный код результата.</p></div></div>`,'reveal-me','partner');
  }
  function names(s) {
    return s.names.map((n,i)=>esc(n.trim() || (i?'Твоя пара':'Ты')));
  }
  const copies = [];
  function copyButton(str,label='Скопировать') {
    return `<button class="copy" data-copy="${copies.push(str)-1}">${icon('copy')}${label}</button>`;
  }
  function pullquote(text, heading) {
    return `<div class="quote"><div class="stamp" aria-hidden="true">${mark}</div><small>${heading}</small><blockquote>${text}</blockquote>${copyButton(text,'Скопировать')}</div>`;
  }
  function reportHeader(s,r,demo) {
    const n=names(s);
    return `<div class="between report-top">${back(demo?'home':'partner',demo?'На главную':'Изменить пару')}
      ${demo?link('start','Составить свою карту'):link('start','Настроить карту')}</div>
      <header class="report-title">
        <div class="reading-cover" data-first="${r.first.id}" data-second="${r.second.id}">
          <canvas class="pair-sky" aria-hidden="true"></canvas>
          ${spread(typeCard(r.first),typeCard(r.second))}
          <button type="button" class="replay" hidden>${icon('replay')}${icon('skip')}</button>
        </div>
        <div class="title-copy">
          ${eye((demo?'Пример карты':'Ваша карта')+' · '+(r.dating?'Знакомство':'Вы вместе'))}
          <h1>${r.title}</h1>
          <div class="lovers">${[r.first,r.second].map((t,i)=>`<div><span>${n[i]}</span><strong>${t.alias} · ${t.code}</strong></div>`).join(heart)}</div>
          ${s.source.them==='look'?'<p class="warning">Второй тип определён по твоим наблюдениям. Это предположение.</p>':''}
          <details class="basis"><summary>Как устроен разбор ${icon('plus')}</summary>
          <p>В соционике у этого сочетания типов есть название — «${r.relation.name}». Мы сравнили ваши типы по восьми темам, от близости до денег.</p>
          <p>Примеры в карте — наши предположения. Обсудите, в чём вы узнаёте себя.</p>
          </details>
          ${action('souvenir',icon('save')+'Сохранить открытку','outline save-card','')}
        </div>
      </header>`;
  }
  function offer(r,demo) {
    return `<section class="paywall">
      <div class="inside-offer">
        ${spread(coverBack,folio('III',story(2),'Близость'))}
        <p class="scribble">Для вас двоих</p>
      </div>
      <div>
        ${eye('Полная карта пары')}
        <h2>${r.dating?'Что написать после встречи?':'Как поговорить после ссоры?'}</h2>
        <p>${r.dating?'Если хочется увидеться снова, но непонятно, как об этом сказать, начни с одной из трёх подсказок.':'Что написать, если вы оба замолчали? Как попросить о помощи? Внутри — три ситуации и примеры сообщений.'}</p>
        <ul><li>Восемь тем об отношениях, первая — «${r.lead.name}»</li>
        <li>${r.dating?'Три идеи для свидания':'Пять идей на неделю'} и шесть вопросов друг другу</li>
        <li>Все главы можно сохранить в PDF через меню печати</li></ul>
        <p class="price">${D.price} <span>за пару, один раз</span></p>
        ${action(demo?'demo-open':'unlock','Открыть весь разбор')}
        <small>Это пример цены. Платить не нужно.</small>
      </div></section>`;
  }
  function deck(r) {
    return `<h2>Что спросить друг у друга</h2>
      <p>Берите по одной карточке и отвечайте по очереди. Любой вопрос можно пропустить.</p>
      <div id="deck" aria-live="polite">
      ${r.conversation.map((q,i)=>`<div class="qcard" data-q="${i}" ${i?'hidden':''}>
        <small>${i+1} из 6</small>${symbol([0,8,7,10,14,1][i])}<blockquote>${q}</blockquote>${copyButton(q,'Скопировать вопрос')}</div>`).join('')}</div>
      <div class="controls"><button aria-label="Предыдущий вопрос" data-do="prev-q">${icon('back')}</button>
      <div class="dots">${r.conversation.map((_,i)=>`<i class="${i?'':'active'}"></i>`).join('')}</div>
      <button aria-label="Следующий вопрос" data-do="next-q">${icon('arrow')}</button></div>`;
  }
  function talks(r) {
    return `<h2>С чего начать разговор</h2>
      <p class="screen">Выбери ситуацию. Скопируй сообщение и подстрой под себя.</p>
      <div class="switches" role="group" aria-label="Ситуации для разговора">${r.scenes.map(({name},i)=>`<button data-do="scene" data-index="${i}" aria-pressed="${i===0}">${name}</button>`).join('')}</div>
      ${r.scenes.map((item,i)=>`<article class="scene" ${i?'hidden':''}>
        <h3 class="print-only">${item.name}</h3>
        <div class="views"><p><b>${symbol(typeIndex(r.first))}Ты · ${r.first.alias}</b>${item.you}</p>
         <p><b>${symbol(typeIndex(r.second))}Твоя пара · ${r.second.alias}</b>${item.other}</p></div>
        ${pullquote(item.phrase,'Можно написать так')}
      </article>`).join('')}`;
  }
  function zones(s,r) {
    const n=names(s);
    return `<h2>Восемь тем для двоих</h2>
      <p>Здесь примеры того, что каждый из вас мог бы сказать. Примерьте их на себя. Где мы угадали?</p>
      <div class="zones">${r.zones.map((z,i)=>`<details ${i===0?'open':''}><summary>${symbol(({Fi:4,Fe:2,Ne:0,Ni:9,Ti:3,Te:12,Se:6,Si:1})[z.aspect])}<span>${z.name}</span><small>${z.tag}</small>${icon('plus')}</summary>
        <div class="zone-content"><h4>${z.own===z.theirs?'Вы оба · '+r.first.alias:n[0]+' · '+r.first.alias}</h4><p>«${z.own}»</p>${z.own===z.theirs?'':`<h4>${n[1]} · ${r.second.alias}</h4><p>«${z.theirs}»</p>`}
          <h4>${r.dating?'На встрече':'Когда вы вместе'}</h4><p>${r.dating?z.ask:z.copy.text}</p>
          <p class="try"><b>Попробуйте</b>${z.action}</p></div></details>`).join('')}</div>`;
  }
  function words(r) {
    return `<h2>${r.dating?'Что написать':'Как сказать о сложном'}</h2>
        <p>${r.dating?'Выбери вариант, который похож на тебя, и добавь что-нибудь своё.':'Если первая фраза уже вертится на языке, попробуй начать со второй.'}</p>
        <div class="scripts">${r.words.map(([w,say],i)=>`<div>${symbol([0,5,7][i])}<section><small>${r.dating?w:`Вместо «${w}»`}</small><p>«${say}»</p>${copyButton(say)}</section></div>`).join('')}</div>`;
  }
  function plan(r) {
    return `<h2>${r.dating?'Идеи для свидания':'Пять идей на неделю'}</h2>
        <p>${r.dating?'Выберите то, что хочется попробовать обоим.':'Выберите одну идею. Через неделю обсудите, что из этого хочется повторить.'}</p>
        <ol>${r.plans.map(x=>`<li>${x}</li>`).join('')}</ol>
        ${!r.dating?`<h3>Если вы поссорились</h3><p>${r.rel.repair}</p><h3>На этой неделе</h3><p>${r.rel.ritual}</p>`:''}
        ${story(3)}`;
  }
  function full(s,r,demo) {
    const chapters=[
      ['Ситуации','talk',talks(r)],['8 тем','areas',zones(s,r)],
      ['Фразы','words',words(r)],[r.dating?'Свидание':'На неделю','plan',plan(r)],['Вопросы','conversation',deck(r)]
    ];
    return `<section class="chapters" id="full" tabindex="-1">
      <div class="index">
        ${eye('Полная карта')}
        <nav class="tabs" aria-label="Главы разбора" style="--count:${chapters.length}">
        <span class="lens" aria-hidden="true"></span>
        ${chapters.map(([name,id],i)=>`<button data-do="chapter" data-index="${i}" aria-controls="${id}" aria-pressed="${i===0}"><i>${roman[i]}</i> ${name}</button>`).join('')}
        </nav>
        ${action('print',icon('save')+'Печать или PDF','minor','')}
      </div>
      <div class="pages">${chapters.map(([,id,body],i)=>`<section class="chapter ${id}" id="${id}" ${i?'hidden':''}>
        ${body}
        <div class="page-end">${i<chapters.length-1?`<button data-do="chapter" data-index="${i+1}" class="line-link">Дальше · ${chapters[i+1][0]}${icon('arrow')}</button>`:action('chapter-first','К началу разбора','line-link','back')}</div>
        </section>`).join('')}</div>
      <div class="actions end">${action('print','Печать или PDF','primary','save')}
       ${demo?link('start','Составить свою карту'):link('partner','Изменить пару')}</div></section>`;
  }
  function result(demo, paid) {
    const s = demo?sample:state;
    const r = D.read(s.me,s.them,s.stage,s.focus);
    const lines = [
      ['Что вас сближает',r.spark,0],['Где бывает непросто',r.friction,1]
    ];
    if(s.focus===1) lines.reverse();
    return `<article class="report wrap">
      ${reportHeader(s,r,demo)}
      ${paid?action('read','К полному разбору','line-link'):''}
      <div class="contrast">${lines.map(([t,m,i])=>`<section>${story(i)}<div><h3>${t}</h3><p>${m}</p></div></section>`).join('')}</div>
      ${pullquote(r.opening,r.dating?'Для следующей встречи':'Вопрос на вечер')}
      ${paid?full(s,r,demo):offer(r,demo)}
      <aside class="caution">Ни один тип не оправдывает давление, контроль или насилие. Если рядом с человеком страшно, в первую очередь позаботься о безопасности.</aside>
      ${!paid?link('start',demo?'Составить свою карту':'Изменить ответы и типы'):''}
    </article>`;
  }
  function modal(title,body,variant='') {
    const d=el('dialog');
    d.className=variant;
    d.innerHTML=`<button class="dismiss" data-do="close" aria-label="Закрыть">${icon('cross')}</button><h2 id="modal-title" tabindex="-1">${title}</h2>${body}`;
    d.scrollTop=0;
    if(!d.open)d.showModal();
  }
  async function paintSouvenir(){
    const canvas=el('postcard');
    const trigger=el('save-art');
    const withNames=el('with-names')?.checked;
    const s=page.startsWith('sample')?sample:state;
    trigger.disabled=true;
    try{
      await Socio.postcard(canvas,D.read(s.me,s.them,s.stage,s.focus),s.names,withNames);
      trigger.disabled=false;
    } catch {
      el('post-help').textContent='Браузер не смог нарисовать открытку. Сохрани карту через печать.';
    }
  }
  function souvenir(){
    const s=page.startsWith('sample')?sample:state;
    const control=s.names.some(n=>n.trim())?'<label class="remember"><input id="with-names" type="checkbox">Добавить имена</label>':'';
    modal('Ваша открытка',`<canvas id="postcard" aria-label="Иллюстрация двух типов"></canvas>
      ${control}
      <p class="hint" id="post-help">Цвет и положение планет зависят от ваших типов. Ответы на открытку не попадут.</p>
      <button id="save-art" class="primary" data-do="save-art">Сохранить PNG ${icon('save')}</button>`,'souvenir');
    paintSouvenir();
  }
  function mine() {
    const active=state.began;
    const title = state.me && state.them ? D.read(state.me,state.them,state.stage,state.focus).title : state.me ? type(state.me).alias : 'Твоя карта';
    const meta = state.quiz && state.at.startsWith('quiz-') ? 'Ответов '+Object.keys(state.quiz.answers).length+' из '+bank(state.quiz.mode).length :
      state.me && state.them ? type(state.me).alias+' и '+type(state.them).alias : 'Продолжим с того места, где прервались?';
    modal(title, `${state.me?symbol(typeIndex(type(state.me))):symbol(0)}<p>${active?meta:'Здесь появится твой разбор. Начни с теста или выбери два известных типа.'}</p>
      <div class="actions">${active?action('resume',state.at==='reading'||state.at==='result'?'К моей карте':'Продолжить'):action('start','Составить карту')}
      ${state.me && state.them && !['reading','result'].includes(state.at)?action('result','К готовой карте','outline',''):''}
      ${active?action('clear','Начать заново','minor',''):link('sample','Пример карты')}</div>`);
  }
  function notify(s) {
    clearTimeout(noticeTimer);
    el('notice').textContent=s;
    noticeTimer=setTimeout(()=>{el('notice').textContent='';},2800);
  }
  async function copy(s) {
    try {
      await navigator.clipboard.writeText(s);
      const button=el('dialog').querySelector('[data-do="copy-moment"]');
      if(el('dialog').open && button) button.textContent='Фраза скопирована';
      else notify('Скопировано');
    }
    catch {
      modal('Скопируй текст',`<textarea aria-label="Текст" readonly>${esc(s)}</textarea>${action('close','Готово','outline','')}`);
      el('dialog').querySelector('textarea').select();
    }
  }
  function go(target,replace=false) {
    if (el('dialog').open) el('dialog').close();
    if (location.hash==='#'+target) render(target);
    else if(replace) {history.replaceState(null,'','#'+target);render(target);}
    else location.hash=target;
  }
  let stopPair;
  function render(target) {
    if(el('dialog').open) el('dialog').close();
    if(target==='main'){el('main').focus();return;}
    stopPair?.();
    stopPair=null;
    const previousPage=page;
    const jump=['how','faq','inside'].includes(target)?target:'';
    page=pages.includes(target)?target:'home';
    if(['partner','reveal-me','pick-them','quiz-them','quiz-look'].includes(page) && !state.me) page='start';
    if(['reading','result','reveal-them'].includes(page) && !(state.me && state.them)) page=state.me?'partner':'start';
    if(page==='reading' && state.unlocked!==identifier(state)) page='result';
    if(page.startsWith('quiz-') && page!=='quiz-'+state.quiz?.mode) page=state.me?'partner':'start';
    if(page!=='home' && !page.startsWith('sample')) {
      state.at=page; state.began=true; save();
    }
    const views={
      home, start:setup, partner, result:()=>result(false,false), reading:()=>result(false,true),
      sample:()=>result(true,false),'sample-full':()=>result(true,true)
    };
    copies.length=0;
    frame();
    const [kind,who]=page.split('-');
    const view=views[page] || ({pick,quiz:question,reveal})[kind];
    document.body.dataset.page=page;
    document.body.dataset.topic=String(state.focus);
    el('main').innerHTML=view(who);
    tide();
    const cover=el('main').querySelector('.reading-cover');
    if(cover){
      const animate=page==='sample'||page==='result'||previousPage==='reveal-them';
      stopPair=Socio.motion.revealPair(cover,type(cover.dataset.first),type(cover.dataset.second),animate);
    }
    const title=el('main').querySelector('h1')?.innerText.replace(/\s+/g,' ');
    document.title=page==='home'?'Двое — соционика для пар':'Двое · '+title;
    el('main').focus({preventScroll:true});
    window.scrollTo(0,0);
    if(jump)el(jump).scrollIntoView();
  }
  function begin(mode) {
    state.quiz={mode,i:0,answers:{},extra:{}};
    go('quiz-'+mode);
  }
  function select(who,id,mode) {
    if(!type(id))return;
    if (state[who]!==id) state.unlocked='';
    state[who]=id;state.source[who]=mode;
    if(mode==='pick')state.quiz=null;
    save();go('reveal-'+who,true);
  }
  function answer(value,tie) {
    const q=state.quiz,all=bank(q.mode);
    if(tie) q.extra[tie]=Math.sign(-value);
    else {
      if(!all[q.i])return;
      q.answers[all[q.i].id]=value;
      q.i++;q.extra={};
    }
    save();
    if(q.i>=all.length) {
      const out=D.evaluate(q.mode,q.answers,q.extra);
      if(out.type){select(q.mode==='me'?'me':'them',out.type,q.mode);return;}
    }
    render(page);
  }
  function previous() {
    const q=state.quiz;
    if(q.i>0) {
      const tie=Object.keys(q.extra).pop();
      if(tie)delete q.extra[tie];
      else q.i--;
      render(page);
    } else go(q.mode==='me'?'start':'partner',true);
  }
  // Вопросы в примере не влияют на тест и не меняют сохранённую пару.
  function deal() {
    // Перемешивание определяет только сюжет, сами ответы не случайны.
    const options=Socio.moments.map((_,i)=>i);
    for(let i=options.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [options[i],options[j]]=[options[j],options[i]];
    }
    const cards=options.map((id,i)=>`<button type="button" class="closed" data-do="turn" data-index="${id}" aria-label="Вытянуть карту ${i+1} из 3">
      <span class="turntable" aria-hidden="true">
        ${coverBack}<span class="gilt"></span>${folio(roman[id],story(id),D.topics[id][0])}
      </span>
    </button>`).join('');
    modal('Вытяни карту',`<p>Выбери одну из трёх. На обороте — история из жизни.</p>
      <div class="deck">${cards}</div>${link('inside','Выбрать по теме '+icon('arrow'),'line-link')}`,'draw-deck');
    el('modal-title').focus({preventScroll:true});
  }
  function turn(button){
    const deck=button.closest('.deck');
    if(!deck||deck.classList.contains('opening'))return;
    const i=Number(button.dataset.index);
    deck.classList.add('opening');
    button.classList.add('chosen');
    function next(){
      // Выход через Esc, смена страницы и повторное открытие отменяют показ.
      if(el('dialog').open && button.isConnected) showMoment(i);
    }
    if(matchMedia('(prefers-reduced-motion: reduce)').matches)next();
    else setTimeout(next,990);
  }
  let drawIndex=0;
  function showMoment(index, mine, other) {
    drawIndex=index;
    const m=Socio.moments[index];
    const step=mine===undefined?0:other===undefined?1:2;
    const selected=step===2?m.readings[mine][other]:null;
    const answers=step===0?m.mine:m.other;
    const art=story(index);
    const head=selected?selected[0]:m.title;
    const next=step===0?'mine-step':'other-step';
    const prompt=step===0?m.first:m.second;
    const backStep=`<button class="back" data-do="moment-back" data-mine="${step===2?mine:''}">${icon('back')}Назад</button>`;
    const forward=`<button class="minor" data-do="new-card">Другая карта ${icon('arrow')}</button>`;
    const dialog=el('dialog');
    const choices=answers.map((answer,i)=>`<button class="answer" data-do="${next}" data-index="${i}" data-mine="${mine??''}">${answer}${icon('arrow')}</button>`).join('');
    modal(head,`<div class="moment">
      ${art}<div class="moment-copy">
        ${eye(selected?'Твоя карта':D.topics[index][0]+' · '+(step+1)+' из 2')}
        <h3>${head}</h3>
        ${selected?`<p>${selected[1]}</p><div class="suggestion"><blockquote>${selected[2]}</blockquote>
          <button class="copy" data-do="copy-moment" data-mine="${mine}" data-other="${other}">${icon('copy')}Скопировать фразу</button></div>
          ${action('from-moment',state.began && state.at.startsWith('quiz-')?'Продолжить тест':'Перейти к тесту')}
          <p class="hint">Эти два ответа не влияют на тест. В нём ты получишь карту пары.</p>`:
          `<p>${step===0?m.intro:`«${m.mine[mine]}»`}</p>
          <h4>${prompt}</h4>
          <div class="answers">${choices}</div>`}
        <div class="between">${step>0?backStep:'<span></span>'}${forward}</div>
      </div></div>`,'drawing');
    dialog.scrollTop=0;
    dialog.querySelector('h2').focus({preventScroll:true});
  }
  let motionStop;
  // Блики на воде в координатах исходной сцены, без деформации фотографии.
  function tide() {
    motionStop?.();
    const canvas=el('water');
    if(!canvas)return;
    const ctx=canvas.getContext('2d');
    if(!ctx){
      const pair=D.read(sample.me,sample.them,sample.stage,sample.focus);
      el('sample-sky').outerHTML=spread(typeCard(pair.first),typeCard(pair.second));
      return;
    }
    canvas.width=1672;canvas.height=941;
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
    const flecks=Array.from({length:105},(_,i)=>{
      const v=Math.random();
      return {x:1300+(Math.random()-.5)*(175+v*360),y:742+v*190,w:(1+Math.random()*12)*(.6+v),phase:i*7,rate:.45+Math.random()*.9};
    });
    let frameId,prev=-100;
    let start;
    function paint(now){
      frameId=0;
      if(document.hidden)return;
      const t=(now-start)*.001;
      if(now-prev>42){
        prev=now;
        ctx.clearRect(0,618,1672,323);
        ctx.fillStyle='#ffdda6';
        for(const f of flecks){
          const a=t*f.rate+f.phase;
          const x=f.x+Math.sin(a*.91)*14;
          if(f.y<695 && x>1090 && x<1290)continue;
          ctx.globalAlpha=Math.max(0,Math.sin(a*1.9))**4*.62;
          ctx.beginPath();ctx.ellipse(x,f.y+Math.cos(a)*2,f.w*(.75+.25*Math.sin(a)),.75,0,0,2*Math.PI);ctx.fill();
        }
      }
      if(!reduced.matches&&t<5)frameId=requestAnimationFrame(paint);
    }
    function run(){
      canvas.parentElement.classList.add('lit');
      start??=performance.now();
      if(!frameId && performance.now()-start<5000) frameId=requestAnimationFrame(paint);
    }
    const preview=el('sample-sky');
    function illustrate(){
      const c=preview.getContext('2d');
      if(!c)return;
      const scale=preview.width/1080;
      c.setTransform(scale,0,0,scale,preview.width/2,preview.height/2);
      Socio.sky.create(type(sample.me),type(sample.them),275).draw(c);
    }
    let observer;
    if(window.IntersectionObserver){
      observer=new IntersectionObserver(entries=>{
        for(const entry of entries){
          if(!entry.isIntersecting)continue;
          observer.unobserve(entry.target);
          if(entry.target===preview)illustrate();else run();
        }
      },{rootMargin:'160px'});
      observer.observe(preview);observer.observe(canvas);
    }else{illustrate();run();}
    motionStop=()=>{cancelAnimationFrame(frameId);observer?.disconnect();motionStop=null;};
  }
  function move(delta) {
    const cards=[...document.querySelectorAll('.qcard')];
    const i=(cards.findIndex(c=>!c.hidden)+delta+cards.length)%cards.length;
    cards.forEach((card,j)=>{card.hidden=j!==i;});
    document.querySelectorAll('.dots i').forEach((dot,j)=>dot.classList.toggle('active',i===j));
  }
  function openFull(demo) {
    const preview=page==='home';
    if(!demo){state.unlocked=identifier(state);save();}
    const next=demo?'sample-full':'reading';
    history.pushState(null,'','#'+next);
    render(next);
    el('full').focus({preventScroll:true});
    el('full').scrollIntoView();
    if(!preview)notify('Все пять глав открыты');
  }
  for(const name of ['pointermove','pointerdown','pointerout','pointercancel']){
    document.addEventListener(name,Socio.motion.reflect,{passive:true});
  }
  document.addEventListener('change',e=>{
    if(e.target.id==='with-names')paintSouvenir();
    if(e.target.matches('input[type="radio"]')) {
      const {name,value}=e.target;
      state[name]=name==='focus'?Number(value):value;
      if(name==='focus') document.body.dataset.topic=value;
      save();
    }
  });
  document.addEventListener('input',e=>{
    if(e.target.matches('[data-name]')) {
      state.names[+e.target.dataset.name]=e.target.value.slice(0,24);
      save();
    }
  });
  document.addEventListener('click',e=>{
    const a=e.target.closest('a[href^="#"]');
    if(a && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey) {
      e.preventDefault();
      if(a.dataset.example==='talk')openFull(true);
      else go(a.hash.slice(1));
      return;
    }
    if(e.target===el('dialog')) {
      const {left,right,top,bottom}=e.target.getBoundingClientRect();
      if(e.clientX<left||e.clientX>right||e.clientY<top||e.clientY>bottom)el('dialog').close();
      return;
    }
    const b=e.target.closest('button');
    if(!b)return;
    const d=b.dataset,act=d.do;
    if(d.copy!==undefined){copy(copies[d.copy]);return;}
    if(act?.startsWith('quiz-')){begin(act.slice(5));return;}
    switch(act) {
      case 'menu': modal('Двое',`<nav>${nav}</nav>`);break;
      case 'mine':mine();break;
      case 'resume':go(state.at);break;
      case 'topic':showMoment(+d.index);break;
      case 'draw':deal();break;
      case 'turn':turn(b);break;
      case 'new-card':showMoment((drawIndex+1)%Socio.moments.length);break;
      case 'mine-step':showMoment(drawIndex,+d.index);break;
      case 'other-step':showMoment(drawIndex,+d.mine,+d.index);break;
      case 'moment-back':showMoment(drawIndex,d.mine===''?undefined:+d.mine);break;
      case 'copy-moment':copy(Socio.moments[drawIndex].readings[+d.mine][+d.other][2]);break;
      case 'from-moment':
        if(state.began && state.at.startsWith('quiz-'))go(state.at);
        else {if(!state.me)state.focus=drawIndex;go('start');}
        break;
      case 'souvenir':souvenir();break;
      case 'save-art':{
        const anchor=document.createElement('a');
        anchor.download='Dvoe.png';
        anchor.href=el('postcard').toDataURL('image/png');
        anchor.click();
        el('post-help').textContent='Если загрузка не началась, сохрани изображение через меню браузера.';
        break;
      }
      case 'sample':case 'start':case 'partner':case 'pick-them':go(act);break;
      case 'keep':go('partner'); break;
      case 'result':go(state.unlocked===identifier(state)?'reading':'result');break;
      case 'previous':previous();break;
      case 'answer':answer(+d.value,d.tie);break;
      case 'neutral':answer(0);break;
      case 'choose':select(page.slice(5),d.id,'pick');break;
      case 'invite':copy('Давай сравним наши типы? Пройди тест и пришли мне три буквы из результата. https://duushes.github.io/socio-nik/#/test');break;
      case 'unlock':case 'demo-open':openFull(act==='demo-open');break;
      case 'read': el('full').focus({preventScroll:true});el('full').scrollIntoView();break;
      case 'chapter':case 'chapter-first':{
        const i=Number(d.index || 0);
        const nav=document.querySelector('.tabs');
        nav.style.setProperty('--tab',i);
        const tabs=nav.querySelectorAll('button');
        tabs.forEach((tab,j)=>{
          tab.setAttribute('aria-pressed',String(i===j));
          el(tab.getAttribute('aria-controls')).hidden=i!==j;
        });
        el('full').scrollIntoView();
        if(!b.closest('.tabs'))tabs[i].focus({preventScroll:true});
        break;
      }
      case 'scene':
        document.querySelectorAll('.scene').forEach((item,i)=>{item.hidden=i!==+d.index;});
        document.querySelectorAll('.switches button').forEach((item,i)=>item.setAttribute('aria-pressed',String(i===+d.index)));
        break;
      case 'prev-q':case 'next-q':move(act==='prev-q'?-1:1);break;
      case 'print':window.print();break;
      case 'privacy':modal('Твои данные',`<p>${storage?'Имена, типы и ответы остаются в этом браузере, пока ты их не удалишь. Если устройство общее, карту сможет увидеть другой человек.':'Сохранение в этом браузере недоступно. После закрытия вкладки прогресс может исчезнуть.'}</p><p>Здесь нет аналитики, оплаты и автоматической отправки сообщений. Тест в приглашении открывает основной сайт Socio-Nik.</p>${action('clear','Удалить мои данные','outline','')}`);break;
      case 'clear':modal('Сбросить карту?',`<p>Имена, ответы и карта пары будут удалены из этой версии сайта. Данные основного Socio-Nik останутся.</p>
         <div class="actions">${action('confirm-clear','Удалить данные','primary','')}${action('close','Отмена','minor','')}</div>`);break;
      case 'confirm-clear':{
        let cleared=true;try{localStorage.removeItem(key);}catch{cleared=false;}
        state=initial();go('home',true);notify(cleared?'Карта и ответы удалены':'Удалось очистить только эту вкладку. Проверь данные сайта в настройках браузера.');break;
      }
      case 'close':el('dialog').close();break;
    }
  });
  let printOpened=[];
  window.addEventListener('beforeprint',()=>{
    printOpened=[...document.querySelectorAll('.zones details:not([open])')];
    printOpened.forEach(x=>{x.open=true;});
  });
  window.addEventListener('afterprint',()=>printOpened.forEach(x=>{x.open=false;}));
  window.addEventListener('hashchange',()=>render(location.hash.slice(1)));
  render(location.hash.slice(1));
})();
