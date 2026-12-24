/* node couples/test/browser.cjs [файл.html] · playwright + Chromium */
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const assert=require('node:assert/strict');
const url=pathToFileURL(path.resolve(process.argv[2]||path.join(__dirname,'../index.html'))).href;
const key='socionik.couples.1';
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM || undefined});
  const failures=[],remote=[];
  try {
    async function open(w) {
      const p=await browser.newPage({viewport:{width:w,height:844},reducedMotion:'reduce'});
      p.setDefaultTimeout(4000);
      p.on('pageerror',err=>failures.push(err.message));
      p.on('request',req=>{if(/^https?:/.test(req.url()))remote.push(req.url());});
      await p.goto(url);await p.evaluate(()=>document.fonts.ready);
      return p;
    }
    const p=await open(390);
    const click=sel=>p.locator(sel).first().click();
    const act=s=>click('[data-do="'+s+'"]');
    const page=s=>p.waitForSelector('body[data-page="'+s+'"]');
    const fit=async tab=>{
      const v=await tab.evaluate(()=>[innerWidth,document.documentElement.scrollWidth,document.body.dataset.page]);
      assert(v[1]<=v[0]+1,'Переполнение '+v);
    };
    const storage=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
    await fit(p);
    assert(await p.evaluate(()=>document.fonts.check('900 32px Montserrat','ДВОЕ')));
    assert.equal(await p.locator('#welcome').textContent(),'Что между нами?');
    await act('menu');await click('dialog [href="#how"]');
    await p.waitForFunction(()=>location.hash==='#how' && document.querySelector('#how').getBoundingClientRect().top<innerHeight);
    await p.waitForFunction(()=>[...document.querySelectorAll('.showroom .duo img')].every(i=>i.naturalWidth>0));
    const label=await p.locator('.example h3').first().textContent();
    const phrase=await p.locator('.message-text').innerText();
    await click('.example[href="#sample"]');await page('sample');
    assert.equal(await p.locator('.title-copy h1').textContent(),label);
    await click('.brand');await page('home');
    await click('[data-example=talk]');await page('sample-full');
    assert.equal(await p.locator('.scene:visible blockquote').innerText(),phrase);
    assert(await p.locator('#full').evaluate(e=>e.getBoundingClientRect().top<innerHeight));
    assert.equal(await storage(),null);
    await click('.brand');await page('home');
    console.log('OK · пример карты и разговор с главной, данные не записаны');
    await act('draw');
    const order=await p.locator('.deck [data-do=turn]').evaluateAll(items=>items.map(x=>+x.dataset.index));
    assert.deepEqual(order.slice().sort(),[0,1,2]);
    await act('turn');
    await p.waitForSelector('dialog.drawing .story-'+order[0]);
    await act('mine-step');await act('moment-back');
    assert.equal(await p.locator('[data-do=mine-step]').count(),2);
    await act('new-card');
    await p.waitForSelector('dialog.drawing .story-'+((order[0]+1)%3));
    await act('close');
    await p.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async t=>{window.lastCopied=t;}}}));
    for(let i=0;i<3;i++){
      await click('.fan [data-index="'+i+'"]');
      assert.equal(await p.locator('dialog .story-'+i+':visible').count(),1);
      for(let j=0;j<2;j++){
        await p.locator('[data-do=mine-step]').nth(j).click();
        for(let k=0;k<3;k++){
          await p.locator('[data-do=other-step]').nth(k).click();
          const phrase=await p.locator('.suggestion blockquote').textContent();
          assert(phrase && !phrase.includes('undefined'));
          await act('copy-moment');
          assert.equal(await p.evaluate(()=>window.lastCopied),phrase);
          await act('moment-back');
        }
        await act('moment-back');
      }
      await act('close');
    }
    await act('menu');await click('dialog [href="#sample"]');await page('sample');
    assert.equal(await storage(),null);
    await p.waitForSelector('.has-sky .pair-sky');
    assert.equal(await p.locator('.in-flight,.replay:visible').count(),0);
    await act('souvenir');
    const canvas=p.locator('#postcard');
    await p.waitForSelector('#postcard[width="1080"][height="1440"]');
    assert.equal(await p.locator('#with-names').isChecked(),false);
    const original=await canvas.evaluate(e=>e.toDataURL());
    await click('#with-names');await p.waitForSelector('#save-art:enabled');
    assert(original!==await canvas.evaluate(e=>e.toDataURL()));
    await click('#with-names');await p.waitForSelector('#save-art:enabled');
    assert(original===await canvas.evaluate(e=>e.toDataURL()));
    const file=p.waitForEvent('download');
    await act('save-art');
    const png=await file;
    assert.equal(png.suggestedFilename(),'Dvoe.png');
    assert.equal(await png.failure(),null);
    await act('close');assert.equal(await storage(),null);
    console.log('OK · колода, 18 вариантов, фразы и PNG с именами и без');
    await click('.quote .copy');
    assert.equal(await p.evaluate(()=>window.lastCopied),await p.locator('.quote blockquote').textContent());
    await act('demo-open');await page('sample-full');
    assert.equal(await p.locator('.zones details').count(),8);
    const scene=p.locator('.scene:visible');
    const before=await scene.innerText();
    await click('.switches button[data-index="2"]');
    assert.notEqual(await scene.innerText(),before);
    const chapter=i=>click('.tabs [data-index="'+i+'"]');
    for(let i=1;i<5;i++){
      await chapter(i);
      assert.equal(await p.locator('.chapter:visible').count(),1);
      await fit(p);
    }
    await act('next-q');assert.equal(await p.locator('.qcard:visible').getAttribute('data-q'),'1');
    await act('prev-q');await act('prev-q');assert.equal(await p.locator('.qcard:visible').getAttribute('data-q'),'5');
    await click('.brand');await page('home');
    await act('start');await page('start');
    await act('change-goal');await click('[data-do=set-goal][data-id=conflict]');
    await click('input[name=detail][value="1"]');
    assert.equal(await p.locator('.topic-1:visible').count(),1);
    await click('.names summary');
    await p.locator('[data-name="0"]').fill('Аня <b>тест</b>');
    await p.locator('[data-name="1"]').fill('Саша');
    await click('main [href="#pick-me"]');await page('pick-me');
    assert.equal(await p.locator('.type-grid .symbol').count(),16);
    await click('[data-id="iee"]');await page('reveal-me');await act('partner');await page('partner');
    await act('pick-them');await page('pick-them');
    await click('[data-id="sli"]');await page('reveal-them');
    await act('result');await page('result');await fit(p);
    assert.equal(await p.locator('.lovers b').count(),0);
    assert.match(await p.locator('.lovers').innerText(),/Аня <b>тест<\/b>/);
    assert.equal((await storage()).stage,'pair');assert.equal((await storage()).focus,1);
    assert.equal((await storage()).detail,1);
    assert.match(await p.locator('.next-step h2').first().textContent(),/замолкает/);
    assert.match(await p.locator('.report>.quote blockquote').textContent(),/остынем/);
    assert.match(await p.locator('.contrast h3').first().textContent(),/Хороший знак/);
    assert.equal(await p.locator('.zones').count(),0);
    assert.match(await p.locator('.paywall').innerText(),/390/);
    await act('unlock');await page('reading');await fit(p);
    assert.equal(await p.locator('.in-flight').count(),0);
    await chapter(3);assert.equal(await p.locator('.plan li:visible').count(),5);
    await chapter(1);await click('.zones details:nth-child(3) summary');await fit(p);
    await chapter(2);assert.equal(await p.locator('.scripts>div:visible').count(),3);
    assert.equal(await p.locator('.zones details').count(),8);
    assert.equal(await p.locator('.scripts>div').count(),3);
    await p.reload();await page('reading');
    const questionForTwo=await p.locator('.report>.quote blockquote').textContent();
    await click('.brand');await page('home');
    assert.equal(await p.locator('#welcome').textContent(),'Ваша карта');
    assert.equal(await p.locator('.hero-cap').textContent(),questionForTwo);
    assert.equal(await p.locator('.hero-actions .primary').textContent(),'Открыть разбор');
    assert.deepEqual(await p.locator('.hero-traits-m li').allTextContents(),['Гексли','Габен']);
    await act('mine');await act('resume');await page('reading');
    await p.evaluate(()=>localStorage.setItem('socionik.keep','ok'));
    await act('clear');await act('close');assert((await storage()).me==='iee');
    await act('clear');await act('confirm-clear');await page('home');assert.equal(await storage(),null);
    assert.equal(await p.evaluate(()=>localStorage.getItem('socionik.keep')),'ok');
    console.log('OK · пример, 2 готовых типа, платная часть, колода, имена, обновление, сброс');
    await act('start');await page('start');await act('quiz-me');await page('quiz-me');
    assert.equal(await p.locator('.q-scale button').count(),5);
    assert.match(await p.textContent('.q-prompt'),/выходные/);
    await p.keyboard.press('2');assert.equal((await storage()).quiz.answers.q03,-1);
    await act('previous');assert.equal((await storage()).quiz.i,0);
    await click('.q-scale .d3');assert.equal((await storage()).quiz.answers.q03,1);
    await act('previous');
    await act('answer');await p.reload();await page('quiz-me');
    assert.equal((await storage()).quiz.i,1);
    const prior=await storage();
    await click('.brand');await page('home');
    await click('.hero-actions .primary');await page('quiz-me');assert.deepEqual(await storage(),prior);
    await click('.brand');await page('home');await act('topic');await act('mine-step');await act('other-step');
    await act('from-moment');await page('quiz-me');assert.deepEqual(await storage(),prior);
    for(let i=1;i<20;i++)await act('answer');
    await page('reveal-me');await act('partner');await page('partner');
    await act('quiz-look');await page('quiz-look');
    for(let i=0;i<8;i++)await act('neutral');
    assert.match(await p.locator('main h1').textContent(),/неясно/);
    await act('solo');await p.waitForSelector('dialog.solo-hint');
    assert.equal((await storage()).them,null);
    await act('close');await act('quiz-look');
    for(let i=0;i<8;i++)await act('answer');
    assert.match(await p.locator('main h1').textContent(),/неясно/);
    await act('solo');await p.waitForSelector('dialog.solo-hint');
    assert.equal((await storage()).them,null);
    await act('close');await act('quiz-look');
    for(let i=0;i<8;i++)await click('[data-value="'+(i===4?'2':'-2')+'"]');
    for(let i=0;i<3;i++)await act('answer');
    await page('reveal-them');await act('result');await page('result');
    assert.match(await p.locator('.warning').innerText(),/наблюдениям/);
    await act('unlock');await page('reading');
    assert.equal(await p.locator('.plan li').count(),3);
    await click('[href="#partner"]');await page('partner');await act('quiz-them');await page('quiz-them');
    for(let i=0;i<20;i++)await click('[data-value="2"]');
    await page('reveal-them');await act('result');await page('result');
    assert.equal(await p.locator('.warning').count(),0);
    assert.equal(await p.locator('.zones').count(),0);
    console.log('OK · 20 вопросов, прогресс, 8 наблюдений, ничьи, повторный тест на устройстве');
    const media=[320,375,390,430,768,1024,1440];
    for(const w of media){
      await p.setViewportSize({width:w,height:844});
      for(const h of ['home','start','pick-me','sample','sample-full','partner']){
        await p.goto(url+'#'+h);await page(h);await p.evaluate(()=>document.fonts.ready);
        await fit(p);
        if(h==='home'){
          const bounds=await p.evaluate(()=>{
            const rect=s=>document.querySelector(s).getBoundingClientRect();
            const top=rect('.bar'),title=rect('#welcome'),cta=rect('.hero-actions .primary'),frame=rect('.hero');
            return {
              pair:document.querySelectorAll('.hero-duo img').length===3 && rect('.hero-duo').width>200,
              heading:[...document.querySelectorAll('#welcome .sv')].every(e=>{const r=e.getBoundingClientRect();return r.left>=0 && r.right<=innerWidth && e.scrollWidth<=e.clientWidth+1;}),
              show:rect('#how').width>=innerWidth-1 && document.querySelector('.message').scrollHeight<=rect('.message').height+1,
              bar:top.left>=0 && top.right<=innerWidth && rect('.quick-draw').right<=top.right,
              clear:top.bottom<title.top && title.bottom<cta.top && cta.bottom<frame.bottom,
              single:document.querySelectorAll('.hero .primary').length===1
            };
          });
          for(const [key,ok] of Object.entries(bounds))assert(ok,key+' · главная '+w);
        }
        if(h==='sample-full'){
          for(let i=0;i<5;i++){
            await chapter(i);await fit(p);
            const glass=await p.locator('.tabs .lens').boundingBox();
            const tab=await p.locator('.tabs button[aria-pressed=true]').boundingBox();
            assert(Math.abs(glass.x-tab.x)<1 && Math.abs(glass.y-tab.y)<1,'Положение линзы '+w);
            if(i===2){
              const icon=await p.locator('.scripts .story').first().boundingBox();
              assert(Math.abs(icon.width-icon.height)<1);
            }
          }
        }
      }
    }
    await p.goto(url+'#sample-full');await page('sample-full');
    await p.evaluate(()=>window.dispatchEvent(new Event('beforeprint')));
    await p.emulateMedia({media:'print'});
    assert.equal(await p.locator('.qcard:visible').count(),6);
    assert.equal(await p.locator('.scene:visible').count(),3);
    assert.equal(await p.locator('.chapter:visible').count(),5);
    assert.equal(await p.locator('.zones details[open]').count(),8);
    const pdf=await p.pdf({format:'A4',path:process.env.TEST_PDF||undefined});
    assert(pdf.length>20000);console.log('OK · 7 ширин × 6 экранов, печать, PDF',pdf.length,'байт');
    const motion=await open(390);
    await motion.emulateMedia({reducedMotion:'no-preference'});
    await motion.click('[data-do=draw]');
    await motion.locator('.closed').first().hover();
    assert(await motion.locator('.closed').first().evaluate(c=>c.style.getPropertyValue('--yaw')));
    await motion.locator('.closed').first().click();
    await motion.waitForSelector('.chosen');
    await motion.keyboard.press('Escape');
    await motion.click('[data-do=draw]');
    await motion.waitForTimeout(1050);
    assert.equal(await motion.locator('dialog.draw-deck[open]').count(),1);
    await motion.locator('.closed').last().click();
    await motion.waitForSelector('dialog.drawing');
    await motion.keyboard.press('Escape');
    await motion.goto(url+'#sample');
    await motion.waitForSelector('.in-flight');
    const replay=motion.locator('.replay');
    const sky=motion.locator('.pair-sky');
    const picture=()=>sky.evaluate(c=>c.toDataURL());
    const beginning=await picture();
    await replay.click();
    assert.equal(await motion.locator('.in-flight').count(),0);
    const end=await picture();
    assert(beginning!==end);
    await replay.click();await motion.waitForSelector('.in-flight');
    await motion.waitForSelector('.in-flight',{state:'detached',timeout:6500});
    assert(end===await picture(),'Финал совпадает после пропуска и повтора');
    await replay.click();
    await motion.emulateMedia({reducedMotion:'reduce'});
    await replay.waitFor({state:'hidden'});
    assert(end===await picture());
    await motion.emulateMedia({reducedMotion:'no-preference'});
    await replay.click();
    await motion.goto(url+'#home');
    await motion.waitForSelector('body[data-page=home]');
    assert.equal(await motion.locator('.pair-sky').count(),0);
    await motion.addInitScript(()=>{HTMLCanvasElement.prototype.getContext=()=>null;});
    await motion.goto(url+'#sample');
    await motion.reload();
    await motion.waitForSelector('.reading-cover .type-card');
    assert.equal(await motion.locator('.reading-cover .type-card:visible').count(),2);
    assert.equal(await motion.locator('.has-sky').count(),0);
    await motion.goto(url+'#home');
    await motion.waitForSelector('.showroom .duo');
    assert.equal(await motion.locator('.showroom .duo img:not(.duo-heart)').count(),2);
    console.log('OK · выбор и отмена карты, линза, планеты, повтор, пропуск, смена режима движения, запасной вид');
    const catalog=await open(1366);
    await catalog.locator('.type-strip [data-id="eii"]').click();
    assert.equal(await catalog.locator('dialog.profile h2').textContent(),'Достоевский');
    await catalog.locator('button[data-do="use-profile"]').click();
    await catalog.waitForSelector('.reveal');
    assert.equal(await catalog.locator('.reveal h1').textContent(),'Достоевский');
    await catalog.waitForFunction(()=>document.querySelector('.reveal .symbol img').naturalWidth>0);
    await catalog.close();
    const quick=await open(390);
    const quickState=()=>quick.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
    const goals=await quick.evaluate(()=>Socio.coupleGoals.goals);
    assert.equal(goals.length,6);
    assert(await quick.isChecked('.hero input[value="future"]'));
    for(const g of goals) {
      await quick.check('.hero input[value="'+g.id+'"]');
      assert.equal(await quick.textContent('.hero-cap'),g.benefit);
      assert.equal(await quick.textContent('.message-text'),g.phrase);
      assert.equal(await quick.textContent('.example[href="#sample"] p'),g.example);
      assert.equal(await quickState(),null);
      await quick.click('.shortcuts a[href="#sample"]');
      await quick.waitForSelector('body[data-page=sample]');
      assert.equal(await quick.textContent('.title-copy h1'),g.title);
      assert.equal(await quick.textContent('.report>.quote blockquote'),g.cases[0][2]);
      assert.equal(await quick.textContent('.paywall h2'),g.more);
      await quick.click('.brand');
      await quick.waitForSelector('body[data-page=home]');
      assert(await quick.isChecked('.hero input[value="'+g.id+'"]'));
    }
    await quick.check('.hero input[value="conflict"]');
    const pairPhrase=await quick.innerText('.message-text');
    await quick.click('[data-example=talk]');
    await quick.waitForSelector('body[data-page="sample-full"]');
    assert.equal(await quick.innerText('.scene:visible blockquote'),pairPhrase);
    await quick.click('.brand');
    assert(await quick.isChecked('.hero input[value="conflict"]'));
    assert.equal(await quickState(),null);
    await quick.click('[data-do=compare]');
    const compareButton='#known-types button[type=submit]';
    assert(await quick.isDisabled(compareButton));
    await quick.selectOption('#known-types [name=me]','ese');
    assert(await quick.isDisabled(compareButton));
    await quick.keyboard.press('Escape');
    assert.equal(await quickState(),null);
    await quick.click('[data-do=compare]');
    await quick.selectOption('#known-types [name=me]','ese');
    await quick.selectOption('#known-types [name=them]','iee');
    assert(await quick.isEnabled(compareButton));
    await fit(quick);
    await quick.click(compareButton);
    await quick.waitForSelector('body[data-page=result]');
    const chosen=await quickState();
    assert.deepEqual([chosen.stage,chosen.focus,chosen.me,chosen.them,chosen.quiz],['pair',1,'ese','iee',null]);
    assert.equal(await quick.locator('.warning').count(),0);
    await quick.click('[data-do=unlock]');
    await quick.waitForSelector('.chapters');
    for(const g of goals) {
      await quick.click('[data-do=change-goal]');
      await quick.click('[data-do=set-goal][data-id="'+g.id+'"]');
      const current=await quickState();
      assert.deepEqual([current.me,current.them,current.at,current.detail,current.unlocked],['ese','iee','reading',0,'ese/iee']);
      assert.equal(await quick.textContent('.title-copy h1'),g.title);
      assert.equal(await quick.textContent('.scene:visible blockquote'),g.phrase);
      assert.equal(await quick.textContent('.plan li:first-child'),g.plan);
      assert.equal(await quick.textContent('.qcard:first-child blockquote'),g.next);
      await fit(quick);
    }
    // Карта предыдущей версии с именами, открытой полной частью и без поля detail.
    await quick.evaluate(k=>{const s=JSON.parse(localStorage.getItem(k));delete s.detail;s.names=['Ли','Ким'];localStorage.setItem(k,JSON.stringify(s));},key);
    await quick.reload();await quick.waitForSelector('.chapters');
    assert.equal((await quickState()).detail,0);
    assert.match(await quick.innerText('.lovers'),/Ким/);
    await quick.click('.brand');await quick.click('.hero-right [data-do=change-goal]');
    await quick.click('[data-do=set-goal][data-id=initiative]');
    await quick.waitForSelector('body[data-page=reading]');
    assert.equal(await quick.textContent('.title-copy h1'),'Почему всегда пишу я?');
    await quick.close();
    const solo=await open(320);
    for(const w of media){
      await solo.setViewportSize({width:w,height:w===320?640:844});
      await fit(solo);
      for(const g of goals){
        await solo.check('.hero input[value="'+g.id+'"]');
        const ok=await solo.evaluate(()=>{
          const rect=s=>document.querySelector(s).getBoundingClientRect();
          return rect('.hero-actions .primary').bottom<=innerHeight+1 &&
            rect('.hero-actions .primary').top>=rect('.hero-cap').bottom &&
            [...document.querySelectorAll('#welcome .sv,.goal-list .choice')].every(e=>{
              const r=e.getBoundingClientRect();return r.left>=0 && r.right<=innerWidth+1;
            });
        });
        assert(ok,'Первый экран '+g.id+' · '+w);
      }
    }
    await solo.setViewportSize({width:320,height:640});
    await solo.check('.hero input[value="initiative"]');
    await solo.click('.hero-actions .primary');
    assert.equal(await solo.textContent('.setup h1'),'Почему всегда пишу я?');
    await solo.check('.setup input[name=detail][value="2"]');
    await solo.click('.brand');
    await solo.click('[data-do=compare]');
    await solo.click('#known-types a[href="#pick-me"]');
    await solo.click('.type-grid [data-id="iee"]');
    await solo.waitForSelector('.reveal');
    assert.equal(await solo.textContent('.my-clue h2'),'Почему всегда пишу я?');
    await solo.click('.brand');
    await solo.click('.hero-actions .primary');
    await solo.waitForSelector('body[data-page=partner]');
    await solo.click('[data-do=solo]');
    await solo.waitForSelector('dialog.solo-hint');
    assert.match(await solo.textContent('dialog blockquote'),/пятницу/);
    await solo.keyboard.press('Escape');
    await solo.click('[data-do=quiz-them]');
    await solo.waitForSelector('.quiz');
    assert.doesNotMatch(await solo.textContent('.quiz'),/Инициатива|Почему всегда пишу я|пара слов/);
    await solo.close();
    console.log('OK · шесть вопросов, адаптация примеров и карт, старые данные, вариант без второго типа');
    const sequence=await open(390);
    for(const g of goals){
      await sequence.evaluate(k=>localStorage.removeItem(k),key);
      await sequence.goto(url+'#home');
      await sequence.reload();
      await sequence.check('input[value="'+g.id+'"]');
      await sequence.click('.hero-actions .primary');
      await sequence.click('[data-do=quiz-me]');
      const prompt=await sequence.evaluate(id=>Socio.couples.questions.find(q=>q.id===id).prompt,g.firstQuestion);
      assert.equal(await sequence.textContent('.q-prompt'),prompt);
      await sequence.locator('[data-do=answer]').first().click();
      await sequence.reload();
      assert.equal(await sequence.textContent('.q-prompt'),await sequence.evaluate(()=>Socio.couples.questions[0].prompt));
    }
    await sequence.evaluate(k=>{
      const s=JSON.parse(localStorage.getItem(k));
      delete s.quiz.firstQuestion;delete s.detail;s.quiz.answers={q01:-2};
      localStorage.setItem(k,JSON.stringify(s));
    },key);
    await sequence.reload();
    assert.equal(await sequence.textContent('.q-prompt'),await sequence.evaluate(()=>Socio.couples.questions[1].prompt));
    await sequence.close();
    const locked=await open(360);
    await locked.addInitScript(()=>Object.defineProperty(window,'localStorage',{get:()=>{throw new Error('OFF');}}));
    await locked.reload();await locked.locator('[data-do="start"]').first().click();
    await locked.locator('[data-do="quiz-me"]').click();await locked.locator('[data-do="answer"]').first().click();
    assert.match(await locked.locator('.quiz .small').innerText(),/не сохраняет/);
    assert.deepEqual(failures,[]);assert.deepEqual(remote,[]);
    console.log('OK · без хранилища, без ошибок браузера, без сетевых обращений');
  } finally {await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
