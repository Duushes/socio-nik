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
    save:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>'
  };
  const icon = name => `<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round">${glyphs[name]}</svg>`;
  const heart = `<svg class="heart" aria-hidden="true" viewBox="0 0 40 36"><path fill="currentColor" d="M19.1 34C17.9 29.5-2 17.4 1.8 7.6 4.5.3 14.8-1 19.5 10 29.4-5.1 43.1.1 37.2 12.3 34.6 18.1 25.3 24.3 19.1 34Z"/></svg>`;
  const brand = `<a class="brand" href="#home" aria-label="Двое, на главную">${symbol(4)}Двое</a>`;
  const eye = s => `<p class="eyebrow">${s}</p>`;
  const action = (act,txt,cls='primary',ico='arrow') => `<button type="button" class="${cls}" data-do="${act}">${txt}${ico?icon(ico):''}</button>`;
  const link = (href,txt,cls='minor') => `<a class="${cls}" href="#${href}">${txt}</a>`;
  const back = (href,txt='Назад') => link(href,icon('back')+txt,'back');
  const identifier = s => [s.me,s.them].join('/');
  const roman = ['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII','XIII','XIV','XV','XVI','XVII','XVIII','XIX','XX'];
  const typeIndex = t => D.types.findIndex(x=>x.id===t.id);
  // Два листа с рисунками, каждый фрагмент занимает одну ячейку.
  function symbol(index) {
    return `<span aria-hidden="true" class="symbol" style="background-position:${index%4*100/3}% ${Math.floor(index/4)*100/3}%"></span>`;
  }
  function story(index) {
    return `<span aria-hidden="true" class="story story-${index}"></span>`;
  }
  function folio(number,art,caption,cls='') {
    return `<span class="folio ${cls}"><span class="inside">
      <span class="serial" aria-hidden="true">${number}</span>${art}
      <span class="caption">${caption}</span></span></span>`;
  }
  function typeCard(t) {
    const idx=typeIndex(t);
    return folio(roman[idx],symbol(idx),t.alias,'type-card');
  }
  const coverBack = '<span class="reverse" aria-hidden="true"></span>';
  function spread(first,second) {
    return `<div class="spread" aria-hidden="true">${first}${second}</div>`;
  }
  const nav = `${link('how','Как это работает')}${link('sample','Пример карты')}${link('faq','Вопросы')}`;
  function frame() {
    el('top').innerHTML = `<div class="wrap bar">${brand}${page==='home'?`<nav aria-label="Основное меню">${nav}</nav>`:''}
      <div class="head-actions">${action('mine',icon('cards')+'Моя карта','outline','')}
      ${page==='home'?`<button aria-label="Открыть меню" class="mobile-menu" data-do="menu">${icon('menu')}</button>`:''}</div></div>`;
    el('bottom').innerHTML=`<div class="wrap foot">${brand}
      <p>Тест по соционике от Socio-Nik · 18+<br>Описание типов поможет начать разговор. Предсказать будущее пары по нему нельзя.</p>
      <div>${action('privacy','О данных','minor','')}${action('clear','Удалить мои данные','minor','')}</div></div>`;
  }
  const faqs=[
    ['Если мы только переписываемся?', 'Выбери «Только знакомимся». Вспомни, как вы договариваетесь о встречах, кто чаще пишет первым. Когда данных мало, можно так и ответить. Придумывать за человека не нужно.'],
    ['Можно пройти тест без партнёра?', 'Да. Для второго типа есть восемь вопросов о том, что ты уже замечаешь. В карте мы отметим, что это твой взгляд. Можно вернуться позже и заменить оценку результатом самого человека.'],
    ['Я уже знаю свой тип. Нужен ли тест?', 'Можешь пропустить вопросы. На первом шаге нажми «Я знаю свой тип» и выбери его по имени или коду, например Гексли или ИЭЭ. Так же можно указать тип партнёра.'],
    ['Как устроена карта пары?', 'У каждого из 16 соционических типов есть свой рисунок. За ним стоит описание привычек. По модели А мы сопоставляем два типа и подбираем примеры из повседневной жизни. Соционика не даёт научного прогноза. Если описание не совпадает с твоим опытом, доверься опыту.'],
    ['Сколько стоит разбор?', `Бесплатно ты получишь карту с двумя наблюдениями и вопросом для разговора. Полный разбор в этой версии тоже открыт бесплатно. ${D.price} — пробная цена за одну пару. Подписки и списаний нет.`],
    ['Кто увидит мои ответы?', 'Они остаются в этом браузере, если он позволяет сохранять данные. Сайт никуда их не отправляет. На общем устройстве после просмотра нажми «Удалить мои данные».']
  ];
  const ribbon = `<svg viewBox="0 0 750 130" preserveAspectRatio="none" class="thread" aria-hidden="true">
     <path pathLength="1" d="M750 3 C735 69 571 36 512 63 C454 89 509 114 538 95 C571 73 491 54 436 68 C340 95 332 123 278 106 C229 90 199 36 227 27 C250 18 261 54 253 77 C260 49 293 28 299 46 C310 80 192 127 92 81 C27 51 3 65 -9 65"/></svg>`;
  function home() {
    const running=state.began && state.at.startsWith('quiz-');
    return `<section class="wrap hero">
      <div class="intro">
        ${eye('Тест по соционике')}
        <h1>Вы подходите<br><em>друг другу?</em></h1>
        <p class="subtitle">Узнай, что вас сближает и&nbsp;почему одни и&nbsp;те&nbsp;же слова вы слышите по-разному.</p>
        <div class="hero-cta">${action(running?'mine':'start',running?'Продолжить тест':'Узнать совместимость')}
          <span class="aside-note">Можно без партнёра</span>
        </div>
        <div class="meta">Бесплатно <i></i> 20 вопросов о тебе <i></i> 4 минуты</div>
      </div>
      <div class="cover" role="img" aria-label="Под луной двое касаются лбами. Их мизинцы связаны красной нитью.">${ribbon}</div>
      ${ribbon}
    </section>
    <section id="inside" class="showcase">
      <div class="wrap demo">
        <div>${eye('Пример карты')}<h2>Аня и Саша</h2>
          <p>Аня придумывает, куда поехать. Саша уже взял плед и&nbsp;термос. Как они понимают друг друга без слов и&nbsp;что всё-таки стоит сказать вслух?</p>
          ${link('sample','Вся история '+icon('arrow'),'line-link')}</div>
        <div class="display-cards">
          <div class="fan">${D.topics.map(([t],i)=>`<button data-do="topic" data-index="${i}" aria-label="${t}. Пример из карты Ани и Саши">${folio(roman[i],story(i),t)}</button>`).join('')}</div>
          <p class="scribble">Выбери любую карту</p>
        </div>
      </div>
    </section>
    <div class="wrap">
      <section id="how" class="how">
        <figure>${story(3)}<figcaption>Вместе или по отдельности</figcaption></figure>
        <div><h2>Как это работает</h2>
        <ol class="steps">
          <li><h3>Сначала о тебе</h3><p>Как ты проводишь выходные? Что делаешь, когда друг просит совета? За 20 вопросов мы подберём твой тип. Если знаешь его, можно сразу выбрать из списка.</p></li>
          <li><h3>Потом о втором человеке</h3><p>Если вы рядом, передай телефон. Если нет, ответь на восемь вопросов по своим наблюдениям или отправь приглашение.</p></li>
          <li><h3>Теперь о вас</h3><p>Увидишь, в чём вы дополняете друг друга и где легко разминуться. В конце будет вопрос, который можно задать уже сегодня.</p></li>
        </ol>${action('start','Начать тест')}</div>
      </section>
      <section class="faq" id="faq"><div><h2>О тесте</h2>${symbol(7)}</div>
      <div>${faqs.map(([q,a])=>`<details><summary>${q}${icon('plus')}</summary><p>${a}</p></details>`).join('')}</div></section>
    </div>`;
  }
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
        <h1>Расскажи о вас</h1>
        <fieldset><legend>На каком вы этапе?</legend><div class="selects">
          ${radio('stage','date','Только знакомимся')}${radio('stage','pair','Уже вместе')}</div></fieldset>
        <fieldset><legend>Что тебя волнует сейчас?</legend><div class="topics">
          ${['Почему нас тянет друг к другу?','Где мы друг друга не понимаем?','Как нам стать ближе?'].map((q,i)=>radio('focus',i,story(i)+q)).join('')}</div></fieldset>
        <details class="names"><summary>Ваши имена <span>По желанию</span>${icon('plus')}</summary>
          <div class="selects">${['Ты','Партнёр'].map((n,i)=>`<label>${n}<input data-name="${i}" maxlength="24" autocomplete="off" placeholder="Имя или ник" value="${esc(state.names[i])}"></label>`).join('')}</div>
        </details>
        <div class="actions">${state.me?action('keep','Оставить мой тип · '+type(state.me).alias):''}
          ${action('quiz-me','Пройти тест'+(state.me?' заново':''),state.me?'outline':'primary')}${link('pick-me','Я знаю свой тип')}</div>
        <p class="small">Тест и краткая карта бесплатны. Полная карта — ${D.price}, в&nbsp;демоверсии без оплаты.</p>
      </div></div>`,'home','setup');
  }
  function pick(who) {
    return pane(`<div class="catalog-head"><h1>${who==='me'?'Твой тип':'Тип партнёра'}</h1>
      <p>Выбери имя или трёхбуквенный код из соционики.</p></div>
      <div class="type-grid">${D.types.map((t,i)=>`<button data-do="choose" data-id="${t.id}" aria-pressed="${state[who]===t.id}">${symbol(i)}<span><small>${t.code}</small><strong>${t.alias}</strong><span>${t.role}</span></span></button>`).join('')}</div>`,who==='me'?'start':'partner','catalog');
  }
  function bank(mode) { return mode==='look'? D.observe : D.questions; }
  // Номер иллюстрации соответствует сюжету вопроса. Сторону ответа рисунок не задаёт.
  const cardsByQuestion=[4,14,12,13,10,2,6,0,8,7,9,3,1,15,4,0,12,8,5,11];
  const cardsByObservation=[2,10,13,9,7,8,6,0];
  function question() {
    const {mode,i,answers,extra}=state.quiz;
    const all=bank(mode), isLook=mode==='look', regular=i<all.length;
    const which = isLook?'Как тебе кажется':mode==='them'?'Теперь отвечает партнёр':'О тебе';
    const result = regular ? null : D.evaluate(mode, answers, extra);
    if(result?.flat) return pane(`<div class="leaf"><div class="plate">${spread(coverBack,coverBack)}</div><div>
      <h1>Пока неясно</h1><p class="lead">Все 16 типов подходят одинаково. Попробуй вспомнить конкретные случаи или выбери тип, если знаешь его.</p>
      <div class="actions">${action('quiz-'+mode,'Попробовать ещё раз')}${link(mode==='me'?'pick-me':'pick-them','Выбрать тип')}${isLook?link('partner','Предложить тест партнёру'):''}</div></div></div>`,mode==='me'?'start':'partner','unsure');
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
          ${regular?action('neutral', isLook?'Пока не знаю':'Бывает и так и так','minor',''):link(mode==='me'?'pick-me':'partner',isLook?'Не знаю, выбрать другой способ':'Выбрать известный тип')}
          <p class="small">${storage?'Ответы сохраняются только в этом браузере.':'Браузер не сохраняет ответы. Не закрывай вкладку.'}</p>
        </div>
      </div>`,'','quiz');
  }
  function reveal(who) {
    const t=type(state[who]), mine=who==='me', guess=state.source[who]==='look';
    const scored=state.quiz && (mine?state.quiz.mode==='me':state.quiz.mode!=='me') ? D.evaluate(state.quiz.mode,state.quiz.answers,state.quiz.extra) : null;
    const text=guess?Socio.content.pair.partnerView[t.id][1]:D.profiles[t.id];
    const label=guess?'По твоим наблюдениям':mine?'Твой тип':'Тип партнёра';
    return pane(`<div class="leaf"><div class="plate" aria-hidden="true">${typeCard(t)}</div>
      <div>${eye(label)}
      <h1>${t.alias}</h1><p class="type-tag">${t.code} · ${t.role}</p>
      <p class="portrait">${text}</p>
      ${guess?'<p class="hint">Это твоя оценка. Когда партнёр ответит сам, результат может измениться.</p>':''}
      ${scored?.close?`<p class="hint">По ответам близок и другой тип — ${type(scored.next[0]).alias}. Можно выбрать его и сравнить разборы.</p>`:''}
      <div class="actions">${action(mine?'partner':'result',mine?'Добавить партнёра':'Открыть карту пары')}
      ${link('pick-'+who,'Выбрать другой тип')}</div></div></div>`,mine?'start':'partner','reveal');
  }
  function partner() {
    const row=(doIt,sym,name,sub)=>`<button class="way" data-do="${doIt}">${symbol(sym)}<span><strong>${name}</strong><small>${sub}</small></span>${icon('arrow')}</button>`;
    return pane(`<div class="leaf"><div class="plate">${spread(typeCard(type(state.me)),coverBack)}</div><div>
      ${eye('Твой тип · '+type(state.me).alias)}
      <h1>А кто рядом?</h1>
      <div class="ways">${row('quiz-look',14,'Отвечу по памяти','8 вопросов о том, что ты замечаешь')}
      ${row('quiz-them',2,'Партнёр ответит сам','Передай устройство · 20 вопросов')}
      ${row('pick-them',5,'Я знаю второй тип','Выбрать из 16 типов')}</div>
      ${action('invite','Скопировать приглашение','minor','copy')}
      <p class="small">Можно пройти тест отдельно. Отправь приглашение и попроси прислать три буквы из результата.</p></div></div>`,'reveal-me','partner');
  }
  function names(s) {
    return s.names.map((n,i)=>esc(n.trim() || (i?'Партнёр':'Ты')));
  }
  const copies = [];
  function copyButton(str,label='Скопировать') {
    return `<button class="copy" data-copy="${copies.push(str)-1}">${icon('copy')}${label}</button>`;
  }
  function pullquote(text, heading) {
    return `<div class="quote"><div class="stamp">${symbol(13)}</div><small>${heading}</small><blockquote>${text}</blockquote>${copyButton(text,'Скопировать')}</div>`;
  }
  function reportHeader(s,r,demo) {
    const n=names(s);
    return `<div class="between report-top">${back(demo?'home':'partner',demo?'На главную':'Изменить пару')}
      ${demo?link('start','Составить свою карту'):link('start','Настроить карту')}</div>
      <header class="report-title">
        <div class="reading-cover">${spread(typeCard(r.first),typeCard(r.second))}</div>
        <div class="title-copy">
          ${eye((demo?'Пример карты':'Ваша карта')+' · '+(r.dating?'Знакомство':'Вы вместе'))}
          <h1>${r.title}</h1>
          <div class="lovers">${[r.first,r.second].map((t,i)=>`<div><span>${n[i]}</span><strong>${t.alias} · ${t.code}</strong></div>`).join(heart)}</div>
          ${s.source.them==='look'?'<p class="warning">Тип партнёра определён по твоим наблюдениям. Это предположение.</p>':''}
          <details class="basis"><summary>Как мы составили карту ${icon('plus')}</summary>
          <p>В соционике это сочетание относят к категории «${r.relation.name}». Мы сопоставили восемь сторон двух типов по модели А и подобрали примеры общения.</p>
          <p>Оставь то, в чём узнаёшь вас двоих. Узнать, что на самом деле чувствует человек, можно только у него самого.</p>
          </details>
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
        <h2>${r.dating?'Что написать после встречи?':'Как подобрать слова?'}</h2>
        <p>${r.dating?'Если хочется увидеться снова, но непонятно, как об этом сказать, начни с одной из трёх подсказок.':'Как помириться после ссоры или попросить о поддержке? Посмотри на три ситуации с обеих сторон и выбери свою фразу.'}</p>
        <ul><li>Восемь тем об отношениях, первая — «${r.lead.name}»</li>
        <li>${r.dating?'Три идеи для свидания':'Пять договорённостей на неделю'} и шесть вопросов друг другу</li>
        <li>Карта на память в PDF</li></ul>
        <p class="price">${D.price} <span>за пару, один раз</span></p>
        ${action(demo?'demo-open':'unlock','Открыть полный разбор')}
        <small>Демоверсия бесплатна. Деньги не спишутся.</small>
      </div></section>`;
  }
  function deck(r) {
    return `<h2>Вопросы друг другу</h2>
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
      <p class="screen">Выбери одну из ситуаций. Внизу найдёшь фразу, которую можно отправить или переписать по-своему.</p>
      <div class="switches" role="group" aria-label="Ситуации для разговора">${r.scenes.map(({name},i)=>`<button data-do="scene" data-index="${i}" aria-pressed="${i===0}">${name}</button>`).join('')}</div>
      ${r.scenes.map((item,i)=>`<article class="scene" ${i?'hidden':''}>
        <h3 class="print-only">${item.name}</h3>
        <div class="views"><p><b>${symbol(typeIndex(r.first))}Ты · ${r.first.alias}</b>${item.you}</p>
         <p><b>${symbol(typeIndex(r.second))}Партнёр · ${r.second.alias}</b>${item.other}</p></div>
        ${pullquote(item.phrase,'Можно написать так')}
      </article>`).join('')}`;
  }
  function zones(s,r) {
    const n=names(s);
    return `<h2>Восемь тем для двоих</h2>
      <p>Первой идёт тема «${r.lead.name}». <span class="screen">Нажми на название, чтобы прочитать обе истории и совет.</span></p>
      <div class="zones">${r.zones.map((z,i)=>`<details ${i===0?'open':''}><summary>${symbol(({Fi:4,Fe:2,Ne:0,Ni:9,Ti:3,Te:12,Se:6,Si:1})[z.aspect])}<span>${z.name}</span><small>${z.tag}</small>${icon('plus')}</summary>
        <div class="zone-content"><h4>${n[0]} · ${r.first.alias}</h4><p>${z.own}</p><h4>${n[1]} · ${r.second.alias}</h4><p>${z.theirs}</p>
          <h4>${r.dating?'На встрече':'Когда вы вместе'}</h4><p>${r.dating?z.ask:z.copy.text}</p>
          <p class="try"><b>Попробуйте</b>${z.action}</p></div></details>`).join('')}</div>`;
  }
  function words(r) {
    return `<h2>${r.dating?'Что написать':'Как сказать о сложном'}</h2>
        <p>${r.dating?'Выбери вариант, который похож на тебя, и добавь что-нибудь своё.':'Если первая фраза уже вертится на языке, попробуй начать со второй.'}</p>
        <div class="scripts">${r.words.map(([w,say],i)=>`<div>${symbol([0,5,7][i])}<section><small>${r.dating?w:`Вместо «${w}»`}</small><p>«${say}»</p>${copyButton(say)}</section></div>`).join('')}</div>`;
  }
  function plan(r) {
    return `<h2>${r.dating?'Идеи для свидания':'Пять договорённостей'}</h2>
        <p>${r.dating?'Выберите то, что хочется попробовать обоим.':'Для начала выберите одну и дайте ей неделю.'}</p>
        <ol>${r.plans.map(x=>`<li>${x}</li>`).join('')}</ol>
        ${!r.dating?`<h3>Если вы поссорились</h3><p>${r.rel.repair}</p><h3>Ритуал для вас</h3><p>${r.rel.ritual}</p>`:''}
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
        <nav class="tabs" aria-label="Главы разбора">
        ${chapters.map(([name,id],i)=>`<button data-do="chapter" data-index="${i}" aria-controls="${id}" aria-pressed="${i===0}"><i>${roman[i]}</i> ${name}</button>`).join('')}
        </nav>
        ${action('print',icon('save')+'Печать или PDF','minor','')}
      </div>
      <div class="pages">${chapters.map(([,id,body],i)=>`<section class="chapter ${id}" id="${id}" ${i?'hidden':''}>
        ${body}
        <div class="page-end">${i<chapters.length-1?`<button data-do="chapter" data-index="${i+1}" class="line-link">Дальше · ${chapters[i+1][0]}${icon('arrow')}</button>`:action('chapter-first','К началу разбора','line-link','back')}</div>
        </section>`).join('')}</div>
      <div class="actions end">${action('print','Печать или PDF','primary','save')}
       ${demo?link('start','Составить свою карту'):link('partner','Выбрать другого партнёра')}</div></section>`;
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
      <aside class="caution">Тебе решать, что откликается. Ни один тип не оправдывает давление, контроль или насилие. Если рядом с человеком страшно, в первую очередь позаботься о безопасности.</aside>
      ${!paid?link('start',demo?'Составить свою карту':'Изменить ответы и типы'):''}
    </article>`;
  }
  function modal(title,body) {
    const d=el('dialog');
    d.innerHTML=`<button class="dismiss" data-do="close" aria-label="Закрыть">${icon('cross')}</button><h2 id="modal-title">${title}</h2>${body}`;
    if(!d.open)d.showModal();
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
    try {await navigator.clipboard.writeText(s);notify('Скопировано');}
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
  function render(target) {
    if(el('dialog').open) el('dialog').close();
    if(target==='main'){el('main').focus();return;}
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
  function showExample(i) {
    const r=D.read(sample.me,sample.them,'pair',i);
    modal(D.topics[i][1],`${story(i)}<p class="type-tag">Из карты Ани и Саши</p>
      <p>${[r.spark,r.friction,'«'+r.opening+'»'][i]}</p>${action('sample','К карте Ани и Саши')}`);
  }
  function move(delta) {
    const cards=[...document.querySelectorAll('.qcard')];
    const i=(cards.findIndex(c=>!c.hidden)+delta+cards.length)%cards.length;
    cards.forEach((card,j)=>{card.hidden=j!==i;});
    document.querySelectorAll('.dots i').forEach((dot,j)=>dot.classList.toggle('active',i===j));
  }
  function openFull(demo) {
    if(!demo){state.unlocked=identifier(state);save();}
    const next=demo?'sample-full':'reading';
    history.pushState(null,'','#'+next);
    render(next);
    el('full').focus({preventScroll:true});
    el('full').scrollIntoView();
    notify('Вся карта открыта бесплатно');
  }
  document.addEventListener('change',e=>{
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
      e.preventDefault();go(a.hash.slice(1));return;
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
      case 'topic':showExample(+d.index);break;
      case 'sample':case 'start':case 'partner':case 'pick-them':go(act);break;
      case 'keep':go('partner'); break;
      case 'result':go(state.unlocked===identifier(state)?'reading':'result');break;
      case 'previous':previous();break;
      case 'answer':answer(+d.value,d.tie);break;
      case 'neutral':answer(0);break;
      case 'choose':select(page.slice(5),d.id,'pick');break;
      case 'invite':copy('Хочешь узнать, что у нас совпадает по соционике? Если пройдёшь тест, пришли мне только три буквы или название типа. Вот ссылка — https://duushes.github.io/socio-nik/#/test');break;
      case 'unlock':case 'demo-open':openFull(act==='demo-open');break;
      case 'read': el('full').focus({preventScroll:true});el('full').scrollIntoView();break;
      case 'chapter':case 'chapter-first':{
        const i=Number(d.index || 0);
        const tabs=document.querySelectorAll('.tabs button');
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
        state=initial();go('home',true);notify(cleared?'Карта и ответы удалены':'Сброс выполнен в открытой вкладке. Хранилище браузера недоступно.');break;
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
