/* Двое · независимый интерфейс без сетевых запросов и сбора ответов. */
(() => {
  'use strict';
  const D = Socio.couples;
  const {goals,goalFor,guidance,reading}=Socio.coupleGoals;
  const type = id => D.types.find(t => t.id === id);
  const el = id => document.getElementById(id);
  const esc = v => String(v ?? '').replace(/[&<>"']/g,c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const key = 'socionik.couples.1';
  const pages = ['home','start','pick-me','pick-them','quiz-me','quiz-them','quiz-look','reveal-me','reveal-them','partner','result','sample','reading','sample-full'];
  const initial = () => ({stage:'date',focus:0,detail:0,names:['',''],me:null,them:null,source:{},quiz:null,unlocked:'',at:'start',began:false});
  const sample = {get stage(){return state.stage;},get focus(){return state.focus;},detail:0,names:['Аня','Саша'],me:'ile',them:'sei',source:{me:'pick',them:'pick'}};
  let storage = true;
  function restore() {
    try {
      const o = JSON.parse(localStorage.getItem(key));
      if (!o || !['date','pair'].includes(o.stage) || ![0,1,2].includes(o.focus) ||
        !Array.isArray(o.names) || o.names.length!==2 || !o.names.every(n=>typeof n==='string') ||
        !o.source || !pages.includes(o.at) || (o.me && !type(o.me)) || (o.them && !type(o.them))) return initial();
      if (o.quiz && (!['me','them','look'].includes(o.quiz.mode) || !o.quiz.answers || !o.quiz.extra ||
        !Number.isInteger(o.quiz.i) || o.quiz.i < 0 || o.quiz.i > bank(o.quiz.mode).length)) o.quiz=null;
      if(![0,1,2].includes(o.detail))o.detail=0;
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
    cross:'<path d="M5 5l14 14m0-14L5 19"/>',
    plus:'<path d="M4 12h16M12 4v16"/>',
    cards:'<rect x="10" y="3" width="11" height="17" rx="2" transform="rotate(10 15 11)"/><path d="M8 5 4 6q-2 .4-1.6 2.4l2.4 12q.4 1.8 2 1.5l4-.8M16 8v6m-3-3h6"/>',
    copy:'<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M15 5V4q0-2-2-2H5Q3 2 3 4v10q0 2 2 2"/>',
    replay:'<path d="M3 11a9 9 0 1 1 2.4 7.1M3 4v7h7"/>',
    skip:'<path d="M18 5v14M5 5l9 7-9 7Z"/>',
    save:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>'
  };
  const icon = name => `<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round">${glyphs[name]}</svg>`;
  const heart = `<svg class="heart" aria-hidden="true" viewBox="0 0 40 36"><path fill="currentColor" d="M19.1 34C17.9 29.5-2 17.4 1.8 7.6 4.5.3 14.8-1 19.5 10 29.4-5.1 43.1.1 37.2 12.3 34.6 18.1 25.3 24.3 19.1 34Z"/></svg>`;
  const pictures=JSON.parse(el('pictures').textContent);
  const rich=matchMedia('(min-width: 768px) and (hover: hover) and (pointer: fine)');
  const deviceMode=()=>document.documentElement.classList.toggle('flat',!rich.matches);
  deviceMode();
  rich.addEventListener?.('change',deviceMode);
  const art=(id,cls='')=>`<img class="${cls}" alt="" draggable="false" src="${pictures[id]||'../site/img/'+id+'.webp'}">`;
  const portrait=(t,cls='',big=false)=>art('types/'+t.id+(big && ['ile','sei'].includes(t.id)?'-1040':'-520'),cls);
  const tone=t=>`--q:var(--q-${t.quadra})`;
  const mark = '<span class="brand-mark dots4" aria-hidden="true"><i></i><i></i><i></i><i></i></span>';
  const brand = `<a class="brand" href="#home" aria-label="Socio-Nik, Двое, на главную">${mark}<span class="brand-word">Socio-Nik</span><span class="edition">Двое</span></a>`;
  const eye = s => `<p class="eyebrow">${s}</p>`;
  function action(act,txt,cls='primary',ico=''){
    const base=cls.includes('primary')?' btn':cls.includes('outline')?' btn-ghost':'';
    return `<button type="button" class="${cls}${base}" data-do="${act}">${txt}${ico?icon(ico):''}</button>`;
  }
  const link = (href,txt,cls='minor') => `<a class="${cls}" href="#${href}">${txt}</a>`;
  const back = (href,txt='Назад') => link(href,icon('back')+txt,'back');
  const identifier = s => [s.me,s.them].join('/');
  const typeIndex = t => D.types.findIndex(x=>x.id===t.id);
  function symbol(index) {
    const t=D.types[index];
    return `<span aria-hidden="true" class="symbol" style="${tone(t)}">${portrait(t)}</span>`;
  }
  function story(index) {
    return `<span aria-hidden="true" class="story story-${index}">${art('emotes/'+['heart','lightning','bubbles','sparkles'][index])}</span>`;
  }
  function folio(number,image,caption,cls='',style='') {
    return `<span class="folio ${cls}" style="${style}">${image}<span class="inside">
      <span class="serial">${number}</span>
      <span class="caption">${caption}</span></span></span>`;
  }
  function typeCard(t) {
    return folio(t.code,symbol(typeIndex(t)),t.alias,'type-card',tone(t));
  }
  const coverBack=`<span class="reverse" aria-hidden="true">${art('emotes/question')}<span>Socio-Nik</span></span>`;
  const spread=(first,second)=>`<div class="spread" aria-hidden="true">${first}${second}</div>`;
  const nav = `${link('start','Тест','')}${link('pick-me','Типы','')}${link('how','Карта пары','')}${link('inside','Ситуации','')}${link('sample','Пример','')}${link('faq','О тесте','')}`;
  function frame() {
    el('top').innerHTML = `<div class="wrap bar nav-in">${brand}<nav class="nav-links" aria-label="Основное меню">${nav}</nav>
      <div class="head-actions">${action('mine','Моя карта','mine')}
      <button class="quick-draw" type="button" aria-label="Вытянуть карту" title="Вытянуть карту" data-do="draw">${icon('cards')}</button>
      <button aria-label="Открыть меню" class="menu-btn" data-do="menu"><span class="burger"><i></i><i></i></span></button></div></div>`;
    const token=page.startsWith('quiz')||page==='start'?'start':page.startsWith('pick')?'pick-me':page.startsWith('sample')?'sample':location.hash.slice(1);
    for(const entry of el('top').querySelectorAll('nav a')){
      if(entry.hash==='#'+token)entry.setAttribute('aria-current','page');
    }
    el('bottom').innerHTML=`<div class="wrap foot">${brand}
      <p class="footer-note">Соционика для пар · 18+<br>Типы помогают обсудить отношения. Предсказать их будущее по тесту нельзя.</p>
      <div>${action('privacy','О данных','minor')}${action('clear','Удалить мои данные','minor')}</div></div>`;
  }
  function duo(first,second,big=false){
    return `<div class="duo" aria-hidden="true" style="--left:var(--q-${first.quadra});--right:var(--q-${second.quadra})">
      ${portrait(first,'first-person',big)}${portrait(second,'second-person',big)}
      ${art('emotes/heart','duo-heart')}
    </div>`;
  }
  function typeTile(t,who) {
    const q=Socio.data.quadras.find(x=>x.id===t.quadra);
    const inner=`<span class="mq-text"><strong class="mq-code">${t.code}</strong><span class="mq-alias">${t.alias}</span>
      <span class="mq-role">${t.role}${who?'':' · '+q.name}</span></span>${symbol(typeIndex(t))}
      <span class="tcard-sym" aria-hidden="true">${Socio.art.symbol(t.ego[0])}</span>`;
    return `<button type="button" class="mq-tile" style="${tone(t)}" data-do="${who?'choose':'profile'}" data-id="${t.id}"
      ${who?`aria-pressed="${state[who]===t.id}"`:''}>${inner}</button>`;
  }
  function homepageTypes() {
    return `<section class="mq-sec" aria-label="Все типы">
      <div class="wrap mq-head"><h2 class="caption">16 типов · 4 квадры</h2>${link('pick-me','Выбрать свой тип','link')}</div>
      <div class="type-strip" tabindex="0" role="region" aria-label="Лента типов">${D.types.map(t=>typeTile(t)).join('')}</div>
    </section>`;
  }
  function goalIcon(g){
    return `<span class="story">${art('emotes/'+g.art)}</span>`;
  }
  function goalList(){
    return `<fieldset class="goal-list"><legend>Что тебя волнует?</legend>
      ${goals.map(g=>`<label class="choice"><input type="radio" name="goal" value="${g.id}" ${goalFor(state)===g?'checked':''}>
        <span>${goalIcon(g)}${g.title}</span></label>`).join('')}</fieldset>`;
  }
  function homeExample(){
    const example=reading(sample), g=example.goal;
    return `<a class="card example" href="#sample" aria-label="Посмотреть пример карты Ани и Саши">
        <div class="showroom" aria-hidden="true">${duo(example.first,example.second)}<strong>${example.title}</strong></div>
        <h3>${g.title}</h3>
        <p>${g.example}</p>
        <span class="see-more">Карта Ани и Саши</span>
      </a>
      <a class="card example" href="#sample-full" data-example="talk" aria-label="Посмотреть пример разговора Ани и Саши">
        <div class="showroom message">
          ${art('emotes/bubbles')}<div class="message-text">${example.scenes[0].phrase}</div>
        </div>
        <h3>Как начать разговор</h3>
        <p>${g.watch}</p>
        <span class="see-more">Подсказки для разговора</span>
      </a>`;
  }
  function firstVisit(button){
    return `<section class="hero laid first-visit" aria-labelledby="welcome">
      <div class="intro-art">
        <h1 class="hero-title display" id="welcome"><span class="sv">Что между</span> <span class="sv">нами?</span></h1>
        <div class="hero-duo">${duo(type('ile'),type('sei'),true)}</div>
      </div>
      <div class="intro-choices">
        ${goalList()}
        <p class="hero-cap" aria-live="polite">${goalFor(state).benefit}</p>
        <div class="hero-actions">${button}</div>
        <p class="hero-micro">Бесплатно · Можно пройти без партнёра</p>
        <div class="shortcuts">${action('compare','Знаю оба типа','minor')}${link('sample','Пример разбора')}</div>
      </div>
    </section>`;
  }
  function returningHero(button,running,paired){
    const first=type(state.me||'ile'), second=type(state.them||'sei');
    const g=goalFor(state);
    const title=paired?['Ваша','карта']:running?['Продолжим','тест?']:['Твой тип','уже есть'];
    const intro=paired?guidance(state).opening:running?'Ответы на месте. Продолжим с того же вопроса?':
      'Если вы рядом, передай телефон. Если нет, ответь на восемь вопросов о привычках другого человека.';
    const note=running?`Готово ${state.quiz.i} из ${bank(state.quiz.mode).length}`:
      paired?(storage?'Разбор сохранён в этом браузере':'Доступен до закрытия вкладки'):'Если знаешь тип, выбери его из списка';
    const chips=paired?[first,second].map((t,i)=>`<li style="--k:${i};${tone(t)}">${t.alias}</li>`).join(''):'';
    return `<section class="hero laid returning" aria-labelledby="welcome">
      <h1 class="hero-title display" id="welcome"><span class="sv">${title[0]}</span> <span class="sv">${title[1]}</span></h1>
      <div class="hero-duo">${duo(first,second,true)}${paired?`<ul class="hero-traits">${chips}</ul>`:''}</div>
      <div class="hero-foot">
        <div class="hero-ask">
          ${paired?`<ul class="hero-traits-m">${chips}</ul>`:''}
          <p class="hero-q">${running && state.quiz.mode==='them'?'Теперь твоя очередь':g.title}</p>
          <p class="hero-cap">${esc(intro)}</p>
        </div>
        <div class="hero-right">
          <div class="hero-actions">${button}</div>
          <p class="hero-micro">${note}</p>
          ${paired?action('change-goal','Другой вопрос об этой паре','minor'):''}
        </div>
      </div>
    </section>`;
  }
  function home() {
    const running=state.quiz && state.at.startsWith('quiz-');
    const paired=state.me && state.them && !running;
    const button=running?action('resume','Продолжить тест'):
      paired?action('result','Открыть разбор'):state.me?action('partner','Добавить второй тип'):action('start','Пройти тест');
    return `${running || state.me?returningHero(button,running,paired):firstVisit(button)}
    <section class="sec sec-white" id="how">
      <div class="wrap"><header class="sec-head"><h2 class="h2">Карта пары</h2>
      <p class="lead">Вот что Аня и Саша узнают из теста по соционике. Посмотри их разбор и пример сообщения.</p></header>
      <div class="grid2 examples">${homeExample()}</div></div>
    </section>
    <section class="sec showcase" id="inside">
      <div class="wrap"><header class="sec-head"><h2 class="h2 h2-md"><span class="sv">Что написать?</span></h2>
        <p class="lead">Выбери знакомую ситуацию и ответь на два вопроса. Получишь пример сообщения. Проходить тест для этого не нужно.</p>
      </header>
      <div class="fan">${Socio.moments.map((m,i)=>`<button data-do="topic" data-index="${i}" aria-label="${m.title}">
        ${folio(D.topics[i][0],story(i),m.title,'scene-card')}</button>`).join('')}</div>
      ${action('draw',icon('cards')+'Вытянуть карту','outline draw-random')}</div>
    </section>
    ${homepageTypes()}
    <section id="faq" class="faq wrap"><div><h2 class="h2 h2-sm"><span class="sv">О тесте</span></h2>
      <p>В основе разбора — соционика. Мы сравниваем два типа и подбираем примеры из жизни. Что из этого про вас, решать вам.</p></div>
      <div>${faqs.map(([q,a])=>`<details><summary>${q}${icon('plus')}</summary><p>${a}</p></details>`).join('')}</div>
    </section>
    <section class="sec center afterglow">
      <div class="wrap">${art('emotes/puzzle')}<h2 class="h2 h2-md"><span class="sv">Теперь про вас</span></h2>
      <p class="lead">${paired?'Вернись к вашей карте, чтобы выбрать тему для разговора.':'Можно ответить на вопросы по очереди на одном телефоне. Если вы не рядом, хватит и твоих ответов.'}</p>
      ${button}</div>
    </section>`;
  }
  function setGoal(id){
    const g=goals.find(item=>item.id===id);
    if(!g || g===goalFor(state))return;
    Object.assign(state,{stage:g.stage,focus:g.focus,detail:0});
    if(state.began)save();
    if(page==='home' && !state.me){
      document.querySelector('.hero-cap').textContent=g.benefit;
      document.querySelector('#how .examples').innerHTML=homeExample();
    }
  }
  function changeGoal(){
    modal('Другой вопрос',`<p>${state.me && state.them?'Оба типа останутся прежними. Повторять тест не нужно.':'Выбери, что сейчас важнее для тебя.'}</p>
      <div class="goal-list">${goals.map(g=>`<button type="button" class="way" data-do="set-goal" data-id="${g.id}" aria-pressed="${g===goalFor(state)}">${goalIcon(g)}${g.title}</button>`).join('')}</div>`,'choose-goal');
  }
  // Два уже известных типа можно сопоставить за один шаг, без прохождения обоих тестов.
  function compareTypes(){
    const choose=(who,label)=>`<label class="known-type">
      <span class="type-preview">${art('emotes/question','unknown')}</span>${label}
      <span class="type-select"><select name="${who}" required>
        <option value="">Выбрать тип</option>
        ${D.types.map(t=>`<option value="${t.id}">${t.alias} · ${t.code}</option>`).join('')}
      </select></span>
    </label>`;
    modal('Сравнить типы',`<p>Выбери оба типа по названию или коду из трёх букв.</p>
      <form id="known-types">
        <p class="compare-topic">${goalFor(state).title}</p>
        <div class="known-fields">${choose('me','Твой тип')}${choose('them','Второй тип')}</div>
        <button type="submit" class="btn primary" disabled>Открыть разбор</button>
        ${link('pick-me','Знаю только свой тип')}
      </form>`,'compare');
  }
  function compareChange(select){
    const t=type(select.value);
    select.closest('label').querySelector('.type-preview').innerHTML=t?portrait(t):art('emotes/question','unknown');
    select.form.querySelector('button').disabled=!select.form.checkValidity();
  }
  document.addEventListener('submit',event=>{
    if(event.target.id!=='known-types')return;
    event.preventDefault();
    const data=new FormData(event.target);
    const me=data.get('me'),them=data.get('them');
    if(!type(me)||!type(them))return;
    Object.assign(state,{me,them,quiz:null,unlocked:'',source:{me:'pick',them:'pick'}});
    go('result');
  });
  const faqs=[
    ['А тест скажет, стоит ли нам быть вместе?', 'Решение за тобой. Тест сравнит ваши привычки и предложит, что обсудить. Чувства другого человека и будущее пары по типам определить нельзя.'],
    ['Мне подходят сразу несколько вопросов. Как выбрать?', 'Начни с того, который волнует сильнее. В готовой карте нажми «Другой вопрос». Ничего пересдавать не придётся.'],
    ['Если мы только переписываемся?', 'Начни с вопроса «Почему всегда пишу я?» или «Мы пара или просто общаемся?». Если пока мало знакомы, после своего теста нажми «Пока мало знаю о человеке». Ты получишь подсказку без второго типа.'],
    ['Как пройти тест вдвоём?', 'Сначала ответь на вопросы о себе. Затем передай телефон тому, с кем проходишь тест. Можно пройти тест и по отдельности — для расчёта хватит трёхбуквенных кодов ваших типов.'],
    ['Можно пройти тест самостоятельно?', 'Да. Для второго типа есть восемь вопросов о том, что ты уже замечаешь. В карте мы отметим, что это твой взгляд. Можно вернуться позже и заменить оценку результатом самого человека.'],
    ['А если мы уже знаем свои типы?', 'На главной нажми «Знаю оба типа» и выбери их по названию или коду, например Гексли или ИЭЭ. Если знаешь только свой тип, нажми «Пройти тест», затем «Я знаю свой тип».'],
    ['Как устроена карта пары?', 'У каждого из 16 типов есть описание привычек и свой персонаж. По модели А мы сопоставляем два типа и подбираем примеры из повседневной жизни. Соционика не даёт научного прогноза. Если описание не совпадает с твоим опытом, доверься опыту.'],
    ['Сколько стоит разбор?', `Бесплатно ты получишь подсказку по своему вопросу и пример, как начать разговор. Полный разбор в этой версии тоже открыт бесплатно. ${D.price} — пробная цена за одну пару. Подписки и списаний нет.`],
    ['Где хранятся ответы?', 'Они остаются в этом браузере, если он позволяет сохранять данные. Сайт никуда их не отправляет. На общем устройстве после просмотра нажми «Удалить мои данные».']
  ];
  function pane(body,prev='home',cls='') {
    return `<section class="pane wrap ${cls}">${prev?back(prev,prev==='home'?'На главную':'Назад'):''}${body}</section>`;
  }
  function setup() {
    const g=goalFor(state);
    const option=(value,text)=>`<label class="choice"><input type="radio" name="detail" value="${value}" ${state.detail===value?'checked':''}><span>${text}</span></label>`;
    return pane(`<div class="leaf">
      <div class="plate topic-plate" aria-hidden="true">${folio('Двое',goalIcon(g),g.topic,'topic-'+g.focus)}</div>
      <div class="form">
        <h1>${g.title}</h1>
        ${action('change-goal','Другой вопрос','minor')}
        <fieldset><legend>${g.clarify}</legend><div class="topics">
          ${option(1,g.cases[1][0])}${option(2,g.cases[2][0])}${option(0,'Пока не знаю')}</div>
          <p class="small">Можно пропустить. Ответ поможет подобрать совет и не повлияет на твой тип.</p>
        </fieldset>
        <details class="names"><summary>Ваши имена <span>По желанию</span>${icon('plus')}</summary>
          <div class="selects">${['Твоё имя','Второе имя'].map((n,i)=>`<label>${n}<input data-name="${i}" maxlength="24" autocomplete="off" placeholder="Имя или ник" value="${esc(state.names[i])}"></label>`).join('')}</div>
        </details>
        <div class="actions">${state.me && state.them?action('result','Обновить разбор'):state.me?action('keep','Оставить мой тип · '+type(state.me).alias):''}
          ${action('quiz-me',state.me?'Пройти тест заново':'Начать тест',state.me?'outline':'primary')}${link('pick-me','Я знаю свой тип')}</div>
        <p class="small">Сначала 20 вопросов о тебе. Затем можно передать телефон или ответить на 8 вопросов о другом человеке.</p>
      </div></div>`,'home','setup');
  }
  function pick(who) {
    return pane(`<div class="catalog-head">${eye((who==='me'?'Твой тип':'Второй тип')+' · '+goalFor(state).topic)}<h1>16 типов</h1>
      <p class="lead">Выбери ${who==='me'?'свой':'второй'} тип по названию или коду из трёх букв.</p></div>
      ${Socio.data.quadras.map(q=>`<section class="quad" style="--q:var(--q-${q.id})"><h2><i class="qdot"></i>${q.name}
        <span class="tgroup-vals" aria-hidden="true">${q.values.map(id=>Socio.art.symbol(id)).join('')}</span></h2>
      <div class="type-grid">${D.types.filter(t=>t.quadra===q.id).map(t=>typeTile(t,who)).join('')}</div></section>`).join('')}`,who==='me'?'start':'partner','catalog');
  }
  function bank(mode) { return mode==='look'? D.observe : D.questions; }
  // Новый тест о себе начинаем с близкой темы. В старых сохранениях порядок исходный.
  function quizOrder(q) {
    const all=bank(q.mode);
    const first=q.mode==='me' && all.find(item=>item.id===q.firstQuestion);
    return first?[first,...all.filter(item=>item!==first)]:all;
  }
  // Наблюдения и уточнения используют картинки тех же полюсов основного теста.
  const artByObservation=[1,5,7,8,14,2,12,3];
  const artByAxis={EI:1,NS:2,TF:4,RP:8};
  function question() {
    const {mode,i,answers,extra}=state.quiz;
    const all=quizOrder(state.quiz), isLook=mode==='look', regular=i<all.length;
    const which = mode==='them'?'Теперь твоя очередь':(isLook?'Твои наблюдения':'О тебе')+' · '+goalFor(state).topic;
    const result = regular ? null : D.evaluate(mode, answers, extra);
    if(result?.flat) return pane(`<div class="leaf"><div class="plate">${art('emotes/question')}</div><div>
      <h1>Пока неясно</h1><p class="lead">Все 16 типов подходят одинаково. Попробуй вспомнить конкретные случаи или выбери тип, если знаешь его.</p>
      <div class="actions">${action('quiz-'+mode,'Попробовать ещё раз')}${link(mode==='me'?'pick-me':'pick-them','Выбрать тип')}${isLook?action('solo','Пока мало знаю о человеке','minor')+link('partner','Пройти вдвоём'):''}</div></div></div>`,mode==='me'?'start':'partner','unsure');
    const tie = result?.unresolved[0];
    const [prompt,a,b] = regular ? [all[i].prompt,all[i].a,all[i].b] : D.ties[tie];
    const index=regular?(isLook?artByObservation[i]:Number(all[i].id.slice(1))):artByAxis[tie];
    const current=regular?answers[all[i].id]:null;
    const choice = (v,txt) => {
      const side=v<0?'a':'b';
      return `<button type="button" data-do="answer" data-value="${v}" data-tie="${tie||''}" class="q-card q-${side} answer" aria-pressed="${current===v}">
        <span class="q-tag">${v<0?'А':'Б'}</span><span class="q-art">${art('q/q'+String(index).padStart(2,'0')+'-'+side)}</span>
        <span class="q-head">${txt}</span></button>`;
    };
    const middle=isLook?'Пока не знаю':'Поровну';
    const scale=`<div class="q-scale" role="group" aria-label="Насколько близок каждый вариант">
        <span class="q-track"></span>${['Точно А','Скорее А',middle,'Скорее Б','Точно Б'].map((name,k)=>
          `<button class="dot d${k}" type="button" aria-label="${name}" title="${name}" aria-pressed="${current===k-2}" data-do="${k===2?'neutral':'grade'}" data-value="${k-2}"><span></span></button>`).join('')}</div>
        <div class="q-legend" aria-hidden="true"><span>Точно А</span><span>${middle}</span><span>Точно Б</span></div>`;
    return `<section class="test quiz"><div class="test-wrap wrap">
      <div class="test-top"><button class="back" data-do="previous">${icon('back')}Назад</button>
        <div class="t-meter">
          <div class="t-ring" aria-hidden="true"><svg viewBox="0 0 46 46"><circle class="t-ring-bg" cx="23" cy="23" r="20"/>
          <circle class="t-ring-fg" cx="23" cy="23" r="20" pathLength="100" style="--p:${Math.min(i+1,all.length)*100/all.length}"/></svg>${art('emotes/question')}</div>
          <span class="t-count">${regular?`<b>${i+1}</b> из ${all.length}`:'Уточнение'}</span></div>
        <button class="t-restart back" aria-label="Начать тест заново" data-do="quiz-${mode}">${icon('replay')}<span>Заново</span></button></div>
      <div class="t-steps" style="grid-template-columns:repeat(${all.length},1fr)" aria-hidden="true">${all.map((_,j)=>`<i class="${j<i?'done':j===i?'now':''}"></i>`).join('')}</div>
      <div class="q-stage"><div class="q">
          ${eye(which)}
          <h1 class="q-prompt">${prompt}</h1>
          <div class="q-cards">${choice(-2,a)}${choice(2,b)}</div>
          ${regular?scale:link(mode==='me'?'pick-me':'partner',isLook?'Выбрать другой способ':'Выбрать известный тип')}
        </div></div>
        <div class="test-hint"><p>${regular?isLook?'Если не знаешь ответ, выбери «Пока не знаю».':'Нажми на карточку или выбери точку на шкале. <span class="kbd-hint">Работают и клавиши 1–5.</span>':'Ответы разделились поровну. Что чуть ближе '+(isLook?'этому человеку?':'тебе?')}</p>
          <p class="small">${storage?'Ответы сохраняются только в этом браузере.':'Браузер не сохраняет ответы. Не закрывай вкладку.'}</p></div>
      </div></section>`;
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
      ${mine?`<section class="my-clue"><h2>${goalFor(state).title}</h2><p>${guidance(state).personal}</p></section>`:''}
      ${guess?'<p class="hint">Это твоя оценка. Если вы оба пройдёте тест, результат может измениться.</p>':''}
      ${scored?.close?`<p class="hint">По ответам близок и другой тип — ${type(scored.next[0]).alias}. Можно выбрать его и сравнить разборы.</p>`:''}
      <div class="actions">${action(mine?'partner':'result',mine?'Перейти ко второму типу':'Посмотреть разбор')}
      ${link('pick-'+who,'Выбрать другой тип')}</div></div></div>`,mine?'start':'partner','reveal');
  }
  function partner() {
    const row=(doIt,sym,name,sub)=>`<button class="way" data-do="${doIt}">${art('emotes/'+sym)}<span><strong>${name}</strong><small>${sub}</small></span></button>`;
    return pane(`<div class="leaf"><div class="plate">${spread(typeCard(type(state.me)),coverBack)}</div><div>
      ${eye(goalFor(state).topic+' · Твой тип '+type(state.me).alias)}
      <h1>Как узнать второй тип?</h1>
      <p class="partner-context">Сравним ваши привычки. Если вы пока мало знакомы, можно получить подсказку и без второго типа.</p>
      <div class="ways">${row('quiz-look','bulb','Отвечу по наблюдениям','8 вопросов о привычках другого человека')}
      ${row('quiz-them','bubbles','Пройдём по очереди','Передай устройство · 20 вопросов')}
      ${row('pick-them','puzzle','Знаю второй тип','Выбрать из 16 типов')}
      ${row('solo','question','Пока мало знаю о человеке','Получить подсказку по своему типу')}</div>
      ${action('invite','Скопировать приглашение','minor','copy')}
      <p class="small">Если вы в разных местах, отправь ссылку на тест «Социо-Ника». Попроси прислать трёхбуквенный код результата.</p></div></div>`,'reveal-me','partner');
  }
  function soloHint(){
    const {goal,personal,step,opening}=guidance(state);
    modal(goal.title,`${eye('По твоему типу · '+type(state.me).alias)}
      <p>${personal}</p><p>${step}</p>${pullquote(opening,'Можно спросить так')}
      <p>${goal.watch}</p>
      <p class="small">Это подсказка для тебя. Сравнить два типа можно позже через «Моя карта».</p>
      <div class="actions">${page==='quiz-look'?action('partner','К выбору второго типа'):action('close','Готово')}</div>`,'solo-hint');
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
      ${demo?link('start','Пройти тест'):action('change-goal','Другой вопрос','minor')}</div>
      <header class="report-title">
        <div class="reading-cover" data-first="${r.first.id}" data-second="${r.second.id}">
          <canvas class="pair-sky" aria-hidden="true"></canvas>
          ${spread(typeCard(r.first),typeCard(r.second))}
          <button type="button" class="replay" hidden>${icon('replay')}${icon('skip')}</button>
        </div>
        <div class="title-copy">
          ${eye((demo?'Аня и Саша · Пример':'Ваша карта')+' · '+r.title)}
          <h1>${r.goal.title}</h1>
          <p class="insight">${r.insight}</p>
          <div class="lovers">${[r.first,r.second].map((t,i)=>`<div>${symbol(typeIndex(t))}<span>${n[i]}</span><strong>${t.alias} · ${t.code}</strong></div>`).join(heart)}</div>
          ${s.source.them==='look'?'<p class="warning">Второй тип определён по твоим наблюдениям. Это предположение.</p>':''}
          <details class="basis"><summary>Как устроен разбор ${icon('plus')}</summary>
          <p>В соционике у этого сочетания типов есть название — «${r.relation.name}». Мы сравнили ваши типы по восьми темам, от близости до денег.</p>
          <p><b>Что вас может сближать.</b> ${r.spark}</p>
          <p><b>Где бывает непросто.</b> ${r.friction}</p>
          <p>Примеры в карте — наши предположения. Обсудите, в чём вы узнаёте себя.</p>
          </details>
          ${action('souvenir',icon('save')+'Сохранить открытку','outline save-card','')}
        </div>
      </header>`;
  }
  function offer(r,demo) {
    return `<section class="paywall">
      <div class="inside-offer">${art('emotes/gift')}</div>
      <div>
        ${eye('Полная карта пары')}
        <h2>${r.goal.more}</h2>
        <p>${r.goal.plan}</p>
        <ul><li>Начнём с темы «${r.lead.name}». Ещё семь тем можно открыть в любом порядке.</li>
        <li>${r.dating?'Три идеи для свидания':'Пять идей на неделю'} и шесть вопросов друг другу</li>
        <li>Все главы можно сохранить в PDF через меню печати</li></ul>
        <p class="price">${D.price} <span>за пару, один раз</span></p>
        ${action(demo?'demo-open':'unlock','Открыть бесплатно')}
        <small>Демоверсия. Цена для примера, деньги не спишутся.</small>
      </div></section>`;
  }
  function deck(r) {
    return `<h2>Что спросить друг у друга</h2>
      <p>Берите по одной карточке и отвечайте по очереди. Любой вопрос можно пропустить.</p>
      <div id="deck" aria-live="polite">
      ${r.conversation.map((q,i)=>`<div class="qcard" data-q="${i}" ${i?'hidden':''}>
        <small>${i+1} из 6</small>${story(i%4)}<blockquote>${q}</blockquote>${copyButton(q,'Скопировать вопрос')}</div>`).join('')}</div>
      <div class="controls"><button aria-label="Предыдущий вопрос" data-do="prev-q">${icon('back')}</button>
      <div class="dots">${r.conversation.map((_,i)=>`<i class="${i?'':'active'}"></i>`).join('')}</div>
      <button aria-label="Следующий вопрос" data-do="next-q"></button></div>`;
  }
  function talks(s,r) {
    const n=names(s);
    return `<h2>С чего начать разговор</h2>
      <p class="screen">Выбери ситуацию. Скопируй сообщение и подстрой под себя.</p>
      <div class="switches" role="group" aria-label="Ситуации для разговора">${r.scenes.map(({name},i)=>`<button data-do="scene" data-index="${i}" aria-pressed="${i===0}">${name}</button>`).join('')}</div>
      ${r.scenes.map((item,i)=>`<article class="scene" ${i?'hidden':''}>
        <h3 class="print-only">${item.name}</h3>
        <div class="views">${item.you===item.other?`<p class="shared"><b>${symbol(typeIndex(r.first))}${symbol(typeIndex(r.second))}Для каждого из вас</b>${item.you}</p>`:`<p><b>${symbol(typeIndex(r.first))}${n[0]} · ${r.first.alias}</b>${item.you}</p>
         <p><b>${symbol(typeIndex(r.second))}${n[1]} · ${r.second.alias}</b>${item.other}</p>`}</div>
        ${pullquote(item.phrase,'Можно написать так')}
      </article>`).join('')}`;
  }
  function zones(s,r) {
    const n=names(s);
    return `<h2>Восемь тем для двоих</h2>
      <p>Здесь примеры того, что каждый из вас мог бы сказать. Примерьте их на себя. Где мы угадали?</p>
      <div class="zones">${r.zones.map((z,i)=>`<details ${i===0?'open':''}><summary>${art('emotes/'+({Fi:'heart',Fe:'bubbles',Ne:'bulb',Ni:'cloud',Ti:'handshake',Te:'puzzle',Se:'lightning',Si:'candle'})[z.aspect])}<span>${z.name}</span><small>${z.tag}</small>${icon('plus')}</summary>
        <div class="zone-content"><h4>${z.own===z.theirs?'Вы оба · '+r.first.alias:n[0]+' · '+r.first.alias}</h4><p>«${z.own}»</p>${z.own===z.theirs?'':`<h4>${n[1]} · ${r.second.alias}</h4><p>«${z.theirs}»</p>`}
          <h4>${r.dating?'На встрече':'Когда вы вместе'}</h4><p>${r.dating?z.ask:z.copy.text}</p>
          <p class="try"><b>Попробуйте</b>${z.action}</p></div></details>`).join('')}</div>`;
  }
  function words(r) {
    return `<h2>${r.dating?'Что написать':'Как сказать о сложном'}</h2>
        <p>${r.dating?'Выбери вариант, который похож на тебя, и добавь что-нибудь своё.':'Начни с того, что для тебя важно. Ниже ещё два примера, как обойтись без упрёков.'}</p>
        <div class="scripts">${r.words.map(([w,say],i)=>`<div>${story(i)}<section><small>${r.dating || i===0?w:`Вместо «${w}»`}</small><p>«${say}»</p>${copyButton(say)}</section></div>`).join('')}</div>`;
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
      ['Ситуации','talk',talks(s,r)],['8 тем','areas',zones(s,r)],
      ['Фразы','words',words(r)],[r.dating?'Свидание':'На неделю','plan',plan(r)],['Вопросы','conversation',deck(r)]
    ];
    return `<section class="chapters" id="full" tabindex="-1">
      <div class="index">
        ${eye('Полная карта')}
        <nav class="tabs" aria-label="Главы разбора" style="--count:${chapters.length}">
        <span class="lens" aria-hidden="true"></span>
        ${chapters.map(([name,id],i)=>`<button data-do="chapter" data-index="${i}" aria-controls="${id}" aria-pressed="${i===0}">${name}</button>`).join('')}
        </nav>
        ${action('print',icon('save')+'Печать или PDF','minor','')}
      </div>
      <div class="pages">${chapters.map(([,id,body],i)=>`<section class="chapter ${id}" id="${id}" ${i?'hidden':''}>
        ${body}
        <div class="page-end">${i<chapters.length-1?`<button data-do="chapter" data-index="${i+1}" class="line-link">Дальше · ${chapters[i+1][0]}</button>`:action('chapter-first','К началу разбора','line-link','back')}</div>
        </section>`).join('')}</div>
      <div class="actions end">${action('print','Печать или PDF','primary','save')}
       ${demo?link('start','Составить свою карту'):link('partner','Изменить пару')}</div></section>`;
  }
  function result(demo, paid) {
    const s = demo?sample:state;
    const r = reading(s);
    const lines = [
      ['Хороший знак',r.goal.good,0],['Что стоит обсудить',r.goal.hard,1]
    ];
    return `<article class="report wrap">
      ${reportHeader(s,r,demo)}
      <section class="next-step">
        <div><h2>${r.detail||'Что можно попробовать'}</h2><p>${r.step}</p></div>
        <div><h2>На что обратить внимание</h2><p>${r.goal.watch}</p></div>
      </section>
      ${pullquote(r.opening,'Можно начать так')}
      <div class="report-links">${demo?link('start','Пройти тест по этому вопросу'):link('start','Уточнить ситуацию')}
        ${paid?action('read','К полному разбору','line-link'):''}</div>
      <div class="contrast">${lines.map(([t,m,i])=>`<section>${story(i)}<div><h3>${t}</h3><p>${m}</p></div></section>`).join('')}</div>
      ${paid?full(s,r,demo):offer(r,demo)}
      <aside class="caution">Ни один тип не оправдывает давление, контроль или насилие. Если рядом с человеком страшно, в первую очередь позаботься о безопасности.</aside>
      ${!paid?link('home','На главную'):''}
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
      <button id="save-art" class="btn primary" data-do="save-art">Сохранить PNG ${icon('save')}</button>`,'souvenir');
    paintSouvenir();
  }
  function mine() {
    const active=state.began;
    const title = state.me && state.them ? D.read(state.me,state.them,state.stage,state.focus).title : state.me ? type(state.me).alias : 'Твоя карта';
    const meta = state.quiz && state.at.startsWith('quiz-') ? 'Ответов '+Object.keys(state.quiz.answers).length+' из '+bank(state.quiz.mode).length :
      state.me && state.them ? type(state.me).alias+' и '+type(state.them).alias : 'Продолжим с того места, где прервались?';
    modal(title, `${state.me?symbol(typeIndex(type(state.me))):art('emotes/question','mine-art')}<p>${active?meta:'Здесь появится твой разбор. Выбери вопрос на главной, затем пройди тест или укажи два типа.'}</p>
      <div class="actions">${active?action('resume',state.at==='reading'||state.at==='result'?'К моей карте':'Продолжить'):link('home','Выбрать вопрос','btn primary')}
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
    clearTimeout(noticeTimer);
    el('notice').textContent='';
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
    if(mode==='me')state.quiz.firstQuestion=goalFor(state).firstQuestion;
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
    const q=state.quiz,all=quizOrder(q);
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
        ${coverBack}<span class="gilt"></span>${folio(D.topics[id][0],story(id),Socio.moments[id].title)}
      </span>
    </button>`).join('');
    modal('Вытяни карту',`<p>Выбери одну из трёх. На обороте — история из жизни.</p>
      <div class="deck">${cards}</div>${link('inside','Выбрать по теме','line-link')}`,'draw-deck');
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
    const forward=`<button class="minor" data-do="new-card">Другая карта</button>`;
    const dialog=el('dialog');
    const choices=answers.map((answer,i)=>`<button class="answer" data-do="${next}" data-index="${i}" data-mine="${mine??''}">${answer}</button>`).join('');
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
  }
  for(const name of ['pointermove','pointerdown','pointerout','pointercancel']){
    document.addEventListener(name,Socio.motion.reflect,{passive:true});
  }
  document.addEventListener('change',e=>{
    if(e.target.id==='with-names')paintSouvenir();
    if(e.target.matches('#known-types select'))compareChange(e.target);
    if(e.target.matches('input[type="radio"]')) {
      const {name,value}=e.target;
      if(name==='goal')setGoal(value);
      if(name==='detail'){state.detail=Number(value);save();}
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
      case 'menu': modal('Двое',`<nav>${nav}</nav>`,'site-menu');break;
      case 'profile':{
        const t=type(d.id);
        modal(t.alias,`${typeCard(t)}<p class="type-tag">${t.code} · ${t.role}</p><p>${D.profiles[t.id]}</p>
          <div class="actions">${action('use-profile','Это мой тип','primary')}${link('pick-me','Все типы')}</div>`,'profile');
        el('dialog').querySelector('[data-do="use-profile"]').dataset.id=t.id;
        break;
      }
      case 'use-profile':select('me',d.id,'pick');break;
      case 'change-goal':changeGoal();break;
      case 'set-goal':
        setGoal(d.id);
        if(page==='home' && state.me && state.them)go(state.unlocked===identifier(state)?'reading':'result');
        else render(page);
        break;
      case 'solo':soloHint();break;
      case 'compare':compareTypes();break;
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
        else {if(!state.me)setGoal(['initiative','conflict','distance'][drawIndex]);go('start');}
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
      case 'grade':case 'answer':answer(+d.value,d.tie);break;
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
  document.addEventListener('keydown',e=>{
    if(!page.startsWith('quiz-')||el('dialog').open||e.repeat||e.altKey||e.ctrlKey||e.metaKey||!/^\d$/.test(e.key))return;
    const target=document.querySelector('.q-scale .d'+(Number(e.key)-1));
    if(target){e.preventDefault();target.click();}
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
