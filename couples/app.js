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
    bookmark:'<path d="M6 3.5Q6 2 7.5 2h9Q18 2 18 3.5V22l-6-4.5L6 22z"/>',
    cards:'<rect x="10" y="3" width="11" height="17" rx="2" transform="rotate(10 15 11)"/><path d="M8 5 4 6q-2 .4-1.6 2.4l2.4 12q.4 1.8 2 1.5l4-.8M16 8v6m-3-3h6"/>',
    lock:'<rect x="5" y="10" width="14" height="11" rx="2.5"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2"/>',
    time:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    copy:'<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M15 5V4q0-2-2-2H5Q3 2 3 4v10q0 2 2 2"/>',
    check:'<path d="m4 12 5 5L20 6"/>',
    heart:'<path d="M12 21C9 18 2 14 2 8a5.5 5.5 0 0 1 10-3 5.5 5.5 0 0 1 10 3c0 6-7 10-10 13z"/>',
    moon:'<path d="M20 15a9 9 0 0 1-11-12 9.5 9.5 0 1 0 11 12Z"/><path d="m17 3 1 3 3 1-3 1-1 3-1-3-3-1 3-1Z"/>',
    sun:'<circle cx="12" cy="12" r="5"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>',
    save:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>'
  };
  const icon = name => `<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round">${glyphs[name]}</svg>`;
  const star = `<svg class="star" viewBox="0 0 36 44" fill="currentColor" aria-hidden="true"><path d="M18 0C19 17 21 20 36 22 21 23 19 26 18 44 17 26 15 23 0 22 15 20 17 17 18 0"/></svg>`;
  const brand = `<a class="brand" href="#home" aria-label="Двое, на главную"><svg viewBox="0 0 52 46" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.4"><ellipse cx="20" cy="23" rx="13" ry="20" transform="rotate(-34 20 23)"/><ellipse cx="32" cy="23" rx="13" ry="20" transform="rotate(34 32 23)"/><path d="M26 10Q27 22 35 23Q27 24 26 36Q25 24 17 23Q25 22 26 10" fill="currentColor" stroke="none"/></svg>Двое</a>`;
  const art = (i,cls='') => `<span aria-hidden="true" class="motif art${i} ${cls}"></span>`;
  const divider = `<div class="rule" aria-hidden="true"><i></i>${star}<i></i></div>`;
  const label = s => `<p class="eyebrow">${star}${s}</p>`;
  const action = (act,txt,cls='primary',ico='arrow') => `<button type="button" class="${cls}" data-do="${act}">${txt}${ico?icon(ico):''}</button>`;
  const link = (href,txt,cls='minor') => `<a class="${cls}" href="#${href}">${txt}</a>`;
  const back = (href,txt='Назад') => link(href,icon('back')+txt,'back');
  const identifier = s => [s.me,s.them].join('/');
  function sky() {
    let n=14553;
    const random=()=>((n=n*16807%2147483647)/2147483647);
    el('sky').innerHTML=Array.from({length:155},()=>`<i style="left:${random()*100}%;top:${random()*100}%;opacity:${.13+random()*.57};width:${.7+random()*1.45}px"></i>`).join('');
  }
  function frame() {
    const nav = `${link('how','Как это работает')}${link('sample','Пример разбора')}${link('faq','Вопросы')}`;
    el('top').innerHTML = `<div class="wrap bar">${brand}${page==='home'?`<nav aria-label="Основное меню">${nav}</nav>`:''}
      <div class="head-actions">${action('mine',icon('bookmark')+'Моя карта','outline','')}
      ${page==='home'?`<button aria-label="Открыть меню" class="mobile-menu" data-do="menu">${icon('menu')}</button>`:''}</div></div>`;
    el('bottom').innerHTML=`<div class="wrap foot">${brand}<p>Проект Socio-Nik · 18+<br>Соционика — повод для разговора. Она не предсказывает будущее отношений.</p>
    <div>${action('privacy','О данных','minor','')}${action('clear','Удалить мои данные','minor','')}</div></div>`;
  }
  const faqs=[
    ['Можно пройти без партнёра?', 'Да. Ответь на восемь вопросов о том, что уже удалось заметить. Это только твой взгляд. Когда появится возможность, предложи другому человеку пройти тест и сравни результаты.'],
    ['Мы только начали общаться. Мне подойдёт?', 'Да. Выбери «Только знакомимся». В карте появятся идеи для встреч и вопросы, с которых можно начать переписку. Если о человеке пока мало известно, лучше подождать с выводами.'],
    ['Как вы определяете совместимость?', 'Мы используем 16 типов соционики и модель А. По сочетанию двух типов подбираем возможные сценарии общения. Карты служат иллюстрациями. Успех отношений нельзя достоверно рассчитать по тесту. Проверь каждую догадку в разговоре.'],
    ['Что можно узнать бесплатно?', 'Твой тип, что вас может притягивать, где бывает трудно и один вопрос для разговора. В этой версии полный разбор тоже можно открыть бесплатно. Цена 390 ₽ показана для примера. Оплаты и подписки нет.'],
    ['Сохранятся ли мои ответы?', 'Прогресс и карта остаются в этом браузере, если он разрешает хранить данные. Сайт ничего не отправляет на сервер. На общем устройстве после просмотра нажми «Удалить мои данные».']
  ];
  function home() {
    const running=state.began && state.at.startsWith('quiz-');
    return `<div class="wrap">
      <section class="hero">
        <div class="intro">
          ${label('Совместимость по соционике')}
          <h1>Что между<br><em>вами?</em><span class="glints">${star}${star}</span></h1>
          <p class="subtitle">Узнай, что вас притягивает, где вам трудно понять друг друга и&nbsp;как стать ближе.</p>
          <div class="hero-cta">${action(running?'mine':'start',running?'Продолжить тест':'Узнать совместимость')}
            <div class="meta">Бесплатно <b>✦</b> Без регистрации <b>✦</b> Можно без партнёра</div>
          </div>
        </div>
        <div class="hero-art" role="img" aria-label="На двух картах Луна и Солнце смотрят друг на друга">
          <div class="sky-wheel"><div></div><i></i><i></i></div>
          <div class="deck"></div>
          <div class="sparkles">${star.repeat(7)}</div>
        </div>
      </section>
      ${divider}
      <section class="about" id="inside">
        <h2>О чём расскажет <em>карта пары</em></h2>
        <div class="trio">${D.topics.map(([name,,copy],i)=>`<button class="feature" data-do="topic" data-index="${i}">${art(i)}<strong>${name}</strong><span>${copy}</span><small>Показать пример ${icon('arrow')}</small></button>`).join('')}</div>
      </section>
      <section id="how" class="section split">
        <div>${label('Соционика для двоих')}<h2>Как это <em>работает</em></h2>
        ${link('sample',icon('cards')+'Посмотреть пример','outline')}</div>
        <ol class="steps">
          <li><h3>Узнай свой тип</h3><p>Ответь на 20 вопросов о себе. Если уже знаешь свой соционический тип, просто выбери его.</p></li>
          <li><h3>Добавь второго человека</h3><p>Пройдите тест по очереди или ответь на 8 вопросов по своим наблюдениям. Можно сразу указать известный тип.</p></li>
          <li><h3>Открой вашу карту</h3><p>Бесплатно получи разбор вашей динамики и вопрос для разговора. Полная карта добавит восемь тем и практические советы.</p></li>
        </ol>
      </section>
      <section class="section split" id="faq"><div>${label('О проекте')}<h2>Частые <em>вопросы</em></h2></div>
      <div>${faqs.map(([q,a])=>`<details><summary>${q}${icon('plus')}</summary><p>${a}</p></details>`).join('')}</div></section>
      <div class="closing">${divider}<h2>Открой <em>вашу карту</em></h2>${action('start','Узнать совместимость')}</div>
    </div>`;
  }
  function pane(body,prev='home',cls='') {
    return `<section class="pane ${cls}">${prev?back(prev,prev==='home'?'На главную':'Назад'):''}${body}</section>`;
  }
  function radio(group,value,text) {
    return `<label class="choice"><input type="radio" name="${group}" value="${value}" ${state[group]===value?'checked':''}><span>${text}</span></label>`;
  }
  function setup() {
    return pane(`${label('Твоя история')}<h1>Расскажи <em>о вас</em></h1>
      <p class="lead">Подберём примеры и вопросы под вашу ситуацию.</p>
      <fieldset><legend>На каком вы этапе?</legend><div class="selects">
        ${radio('stage','date','Только знакомимся')}${radio('stage','pair','Уже вместе')}</div></fieldset>
      <fieldset><legend>Что интереснее всего?</legend><div class="selects topics">
        ${D.topics.map(([t],i)=>radio('focus',i,art(i)+t)).join('')}</div></fieldset>
      <details class="names"><summary>Как вас зовут? <span>По желанию</span>${icon('plus')}</summary>
        <div class="selects">${['Ты','Партнёр'].map((n,i)=>`<label>${n}<input data-name="${i}" maxlength="24" autocomplete="off" placeholder="Имя или ник" value="${esc(state.names[i])}"></label>`).join('')}</div>
      </details>
      <div class="actions">${state.me?action('keep','Оставить мой тип · '+type(state.me).alias):''}
      ${action('quiz-me','Пройти тест'+(state.me?' заново':''),state.me?'outline':'primary')}${link('pick-me','Я знаю свой тип')}</div>
      <p class="small">20 вопросов о тебе · около 4 минут<br>Тест и первая часть бесплатны. Полная карта · ${D.price}. В демо без оплаты.</p>`);
  }
  function pick(who) {
    return pane(`${label('16 типов')}<h1>${who==='me'?'Твой':'Второй'} <em>тип</em></h1>
      <p class="lead">Выбери имя или трёхбуквенный код из соционики.</p>
      <div class="type-grid">${D.types.map(t=>`<button data-do="choose" data-id="${t.id}" aria-pressed="${state[who]===t.id}"><span>${t.code}</span>${t.alias}<small>${t.role}</small></button>`).join('')}</div>`,who==='me'?'start':'partner','wider');
  }
  function bank(mode) { return mode==='look'? D.observe : D.questions; }
  function question() {
    const {mode,i,answers,extra}=state.quiz;
    const all=bank(mode), isLook=mode==='look', regular=i<all.length;
    const which = isLook?'По твоим наблюдениям':mode==='them'?'Теперь отвечает партнёр':'Твой тип';
    const result = regular ? null : D.evaluate(mode, answers, extra);
    if(result?.flat) return pane(`${label('Ничья по всем шкалам')}<h1>Пока <em>неясно</em></h1>
      <p class="lead">По этим ответам подходят все 16 типов. Можно пройти тест ещё раз, вспоминая конкретные ситуации, или выбрать знакомый тип.</p>
      <div class="actions">${action('quiz-'+mode,'Попробовать ещё раз')}${link(mode==='me'?'pick-me':'pick-them','Выбрать тип')}${isLook?link('partner','Предложить тест партнёру'):''}</div>`,mode==='me'?'start':'partner');
    const tie = result?.unresolved[0];
    const [prompt,a,b] = regular ? [all[i].prompt,all[i].a,all[i].b] : D.ties[tie];
    const choice = (v,txt) => `<button data-do="answer" data-value="${v}" data-tie="${tie||''}" class="answer" aria-pressed="${regular && answers[all[i].id]===v}"><i></i><span>${txt[0].toUpperCase()+txt.slice(1)}</span>${icon('next')}</button>`;
    return pane(`<div class="between"><button class="back" data-do="previous">${icon('back')}Назад</button>
       <span>${regular?`${i+1} / ${all.length}`:'Уточнение'}</span></div>
      <progress value="${Math.min(i+1,all.length)}" max="${all.length}" aria-label="Прогресс"></progress>
      ${label(which)}
      <h1 class="prompt">${prompt}</h1>
      <p class="hint">${regular?(isLook?'Вспомни, как этот человек обычно себя ведёт.':'Выбери то, что чаще похоже на тебя.'):'Ответы разделились поровну. Что чуть ближе '+(isLook?'этому человеку?':'тебе?')}</p>
      <div class="answers">${choice(-2,a)}${choice(2,b)}</div>
      ${regular?action('neutral', isLook?'Пока не знаю':'Бывает и так и так','minor',''):link(mode==='me'?'pick-me':'partner',isLook?'Не знаю, выбрать другой способ':'Выбрать известный тип')}
      <p class="small">${storage?'Ответы сохраняются только в этом браузере.':'Браузер не сохраняет ответы. Не закрывай вкладку.'}</p>`,'','quiz');
  }
  function reveal(who) {
    const t=type(state[who]), mine=who==='me', guess=state.source[who]==='look';
    const scored=state.quiz && (mine?state.quiz.mode==='me':state.quiz.mode!=='me') ? D.evaluate(state.quiz.mode,state.quiz.answers,state.quiz.extra) : null;
    const text=guess?Socio.content.pair.partnerView[t.id][1]:D.profiles[t.id];
    return pane(`<div class="sigil">${icon(mine?'moon':'sun')}</div>
      ${label(guess?'Гипотеза по наблюдениям':mine?'Твой тип':'Тип партнёра')}
      <h1>${t.alias}</h1><p class="type-tag">${t.code} · ${t.role}</p>
      <p class="portrait">${text}</p>
      ${guess?'<p class="hint">Это твоя оценка. Если человек ответит сам, результат может измениться.</p>':''}
      ${scored?.close?`<p class="hint">Ответы близки к другому типу — ${type(scored.next[0]).alias}. Можно выбрать его и сравнить разборы.</p>`:''}
      <div class="actions">${action(mine?'partner':'result',mine?'Добавить партнёра':'Открыть карту пары')}
      ${link('pick-'+who,'Выбрать другой тип')}</div>`,mine?'start':'partner');
  }
  function partner() {
    const row=(doIt,ico,name,sub)=>`<button class="way" data-do="${doIt}">${icon(ico)}<span><strong>${name}</strong><small>${sub}</small></span>${icon('next')}</button>`;
    return pane(`${label('Твой тип · '+type(state.me).alias)}
      <h1>А кто <em>рядом?</em></h1><p class="lead">Выбери, как определить второй тип.</p>
      <div class="ways">${row('quiz-look','moon','Оценю по наблюдениям','8 вопросов · получится примерная оценка')}
      ${row('quiz-them','sun','Партнёр ответит сам','Передай устройство · 20 вопросов')}
      ${row('pick-them','cards','Знаю тип партнёра','Выбрать из 16 типов')}</div>
      ${action('invite','Попросить пройти тест отдельно','minor','copy')}
      <p class="small">Скопируй приглашение с адресом теста Socio-Nik. Когда получишь код из трёх букв, выбери его здесь.</p>`,'reveal-me');
  }
  function names(s) {
    return s.names.map((n,i)=>esc(n.trim() || (i?'Партнёр':'Ты')));
  }
  const copies = [];
  function copyButton(str,label='Скопировать') {
    return `<button class="copy" data-copy="${copies.push(str)-1}">${icon('copy')}${label}</button>`;
  }
  function pullquote(text, heading) {
    return `<div class="quote"><small>${heading}</small><blockquote>«${text}»</blockquote>${copyButton(text,'Скопировать фразу')}</div>`;
  }
  function reportHeader(s,r,demo) {
    const n=names(s);
    return `<div class="between report-top">${back(demo?'home':'partner',demo?'На главную':'Изменить пару')}
      ${demo?link('start','Составить свою карту'):link('start','Настроить карту')}</div>
      <div class="report-title">
        ${label((demo?'Пример · ':'Карта пары · ')+(r.dating?'Знакомство':'Вы вместе'))}
        <h1><em>${r.title}</em></h1>
        <div class="lovers">${[r.first,r.second].map((t,i)=>`<div><span>${icon(i?'sun':'moon')}${n[i]}</span><strong>${t.alias} · ${t.code}</strong></div>`).join(star)}</div>
        ${s.source.them==='look'?'<p class="warning">Тип партнёра определён по твоим наблюдениям. Это предположение.</p>':''}
        <details class="basis"><summary>Как получился этот разбор ${icon('plus')}</summary>
          <p>В соционике такое сочетание типов называют «${r.relation.name.toLowerCase()}». По модели А мы сравниваем восемь сторон каждого типа. Название карты — образ для этой динамики.</p>
          <p>Примерь описание к тому, что происходит между вами. Слова и поступки человека важнее любого типа. Тест не измеряет чувства и не предсказывает судьбу пары.</p>
        </details>
      </div>`;
  }
  function offer(r,demo) {
    return `<section class="paywall">
      <div class="round">${icon('lock')}</div>
      ${label('Полная карта пары')}
      <h2>Как стать <em>ближе?</em></h2>
      <p>${r.dating?'От первого сообщения до следующей встречи':'От неловкого разговора до маленьких ритуалов для двоих'}</p>
      <ul>${['3 ситуации с готовыми сообщениями для вашей пары',`8 тем, включая «${r.lead.name}» и «${r.lead.aspect==='Ni'?'Близость':'Планы'}»`,
      r.dating?'3 фразы для переписки и приглашения на свидание':'3 способа сказать о сложном без упрёков',
      r.dating?'6 вопросов для встречи и идеи для свиданий':'6 вопросов на вечер и 5 договорённостей на неделю',
      'Возможность сохранить всю карту в PDF'].map(t=>`<li>${icon('check')}${t}</li>`).join('')}</ul>
      <div class="price">${D.price} <span>за пару · один раз</span></div>
      ${action(demo?'demo-open':'unlock','Открыть полный разбор')}
      <small>Демоверсия · Бесплатно, без карты и списаний</small>
    </section>`;
  }
  function deck(r) {
    return `<section class="conversation" id="conversation">
      ${label(r.dating?'На следующей встрече':'На вечер вдвоём')}
      <h2>Вопросы <em>друг другу</em></h2>
      <p>Выбери вопрос и ответьте на него по очереди. Любой вопрос можно пропустить.</p>
      <div id="deck" aria-live="polite">
      ${r.conversation.map((q,i)=>`<div class="qcard" data-q="${i}" ${i?'hidden':''}><small>${i+1} из 6</small><blockquote>${q}</blockquote>${copyButton(q,'Скопировать вопрос')}</div>`).join('')}</div>
      <div class="controls"><button aria-label="Предыдущий вопрос" data-do="prev-q">${icon('back')}</button>
      <div class="dots">${r.conversation.map((_,i)=>`<i class="${i?'':'active'}"></i>`).join('')}</div>
      <button aria-label="Следующий вопрос" data-do="next-q">${icon('arrow')}</button></div></section>`;
  }
  function talks(r) {
    return `<section class="talk">
      <h2>Как начать <em>разговор</em></h2>
      <p class="screen">Выбери ситуацию, посмотри на неё с двух сторон и подбери слова для сообщения.</p>
      <div class="switches" role="group" aria-label="Ситуации для разговора">${r.scenes.map(({name},i)=>`<button data-do="scene" data-index="${i}" aria-pressed="${i===0}">${name}</button>`).join('')}</div>
      ${r.scenes.map((item,i)=>`<article class="scene" ${i?'hidden':''}>
        <h3 class="print-only">${item.name}</h3>
        <div class="views"><p><b>${icon('moon')}Ты · ${r.first.alias}</b>${item.you}</p>
         <p><b>${icon('sun')}Партнёр · ${r.second.alias}</b>${item.other}</p></div>
        ${pullquote(item.phrase,'Можно написать так')}
      </article>`).join('')}
    </section>`;
  }

  function full(s,r,demo) {
    const n=names(s);
    const sorted = r.zones;
    return `<section class="chapters" id="full">
      ${divider}${label('Полный разбор открыт · Демо')}
      ${talks(r)}
      <h2>Восемь тем <em>для двоих</em></h2>
      <p>Начнём с темы «${r.lead.name}». <span class="screen">Открой любую строку, чтобы увидеть оба взгляда и совет.</span></p>
      <div class="zones">${sorted.map((z,i)=>`<details ${i===0?'open':''}><summary><span class="num">0${i+1}</span>${z.name}<small>${z.tag}</small>${icon('plus')}</summary>
        <div class="zone-content"><h4>${n[0]} · ${r.first.alias}</h4><p>${z.own}</p><h4>${n[1]} · ${r.second.alias}</h4><p>${z.theirs}</p>
          <h4>${r.dating?'На встрече':'Когда вы вместе'}</h4><p>${r.dating?z.ask:z.copy.text}</p>
          <p class="try"><b>Попробуйте</b>${z.action}</p></div></details>`).join('')}</div></section>
      <section id="words" class="chapter">
        ${art(2)}<h2>${r.dating?'С чего начать <em>переписку</em>':'Как сказать <em>о сложном</em>'}</h2>
        <p>${r.dating?'Выбери вариант, который похож на тебя, и добавь что-нибудь своё.':'Если захочется произнести первую фразу, попробуй начать со второй.'}</p>
        <div class="scripts">${r.words.map(([w,say])=>`<div><small>${r.dating?w:`Вместо «${w}»`}</small><p>«${say}»</p>${copyButton(say)}</div>`).join('')}</div>
      </section>
      <section class="chapter plan">${label(r.dating?'Вдвоём':'На неделю')}<h2>${r.dating?'Идеи <em>для свидания</em>':'Пять <em>договорённостей</em>'}</h2>
        <ol>${r.plans.map(x=>`<li>${x}</li>`).join('')}</ol>
        ${!r.dating?`<h3>Если вы поссорились</h3><p>${r.rel.repair}</p><h3>Маленький ритуал для вас</h3><p>${r.rel.ritual}</p>`:''}
      </section>
      ${deck(r)}
      <div class="actions end">${action('print','Печать или PDF','primary','save')}
       ${demo?link('start','Составить свою карту'):link('partner','Выбрать другой тип партнёра')}</div>`;
  }
  function result(demo, paid) {
    const s = demo?sample:state;
    const r = D.read(s.me,s.them,s.stage,s.focus);
    const lines = [
      ['Что вас притягивает',r.spark],['Где бывает непросто',r.friction]
    ];
    if(s.focus===1) lines.reverse();
    return `<article class="report">
      ${reportHeader(s,r,demo)}
      <div class="contrast">${lines.map(([t,m],i)=>`<section>${art(s.focus===1?1-i:i)}<h3>${t}</h3><p>${m}</p></section>`).join('')}</div>
      ${pullquote(r.opening,r.dating?'Вопрос для следующей встречи':'Спроси сегодня вечером')}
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
      state.me && state.them ? type(state.me).alias+' и '+type(state.them).alias : 'Можешь продолжить с места остановки.';
    modal(title, `<p>${active?meta:'Здесь появится твой разбор. Начни с теста или выбери два известных типа.'}</p>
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
    modal(D.topics[i][1],`${art(i)}<p class="type-tag">Аня и Саша · Пример</p>
      <p>${[r.spark,r.friction,'«'+r.opening+'»'][i]}</p>${action('sample','Посмотреть всю карту')}`);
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
    el('full').setAttribute('tabindex','-1');
    el('full').focus({preventScroll:true});
    el('full').scrollIntoView();
    notify('Открыт весь разбор · Без списаний');
  }
  document.addEventListener('change',e=>{
    if(e.target.matches('input[type="radio"]')) {
      const {name,value}=e.target;
      state[name]=name==='focus'?Number(value):value;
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
      case 'menu': modal('Двое',`<nav>${link('how','Как это работает')}${link('sample','Пример разбора')}${link('faq','Вопросы')}</nav>`);break;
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
      case 'invite':copy('Хочешь вместе посмотреть карту нашей пары? Вот тест на 20 вопросов — https://duushes.github.io/socio-nik/#/test . Если захочешь, пришли мне название типа или три буквы из результата. Ответы присылать не нужно.');break;
      case 'unlock':case 'demo-open':openFull(act==='demo-open');break;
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
  sky();render(location.hash.slice(1));
})();
