/* Сцена раскрытия карты живёт только на экране разбора. */
((S) => {
  'use strict';
  function revealPair(cover,first,second,autoplay){
    const canvas=cover.querySelector('canvas'), ctx=canvas.getContext('2d');
    const cards=[...cover.querySelectorAll('.type-card')];
    const control=cover.querySelector('.replay');
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    if(!ctx)return;
    const width=Math.max(640,Math.min(1080,Math.ceil(cover.clientWidth*devicePixelRatio)));
    const scale=width/1080;
    canvas.width=width;canvas.height=Math.round(860*scale);
    let art;
    try{
      art=S.sky.create(first,second,Math.round(width*.4));
    }catch{
      // Даже при отказе выделить дополнительные холсты доступны обе карты и весь текст.
      return;
    }
    const header=cover.closest('.report-title');
    header.style.setProperty('--first',art.tones[0]);
    header.style.setProperty('--second',art.tones[1]);
    header.classList.add('has-sky');
    let frame=0, start=0;
    const duration=3200;
    const ease=S.sky.ease;
    function paint(t){
      ctx.setTransform(scale,0,0,scale,canvas.width/2,canvas.height/2);
      ctx.clearRect(-541,-432,1082,864);
      art.draw(ctx,t);
      for(let i=0;i<2;i++){
        const card=cards[i],side=i*2-1;
        const u=t-i*.025;
        const land=ease(u,-.055,.15),turn=ease(u,.15,.365);
        const x=side*(-32+47*land+2*turn);
        const y=(-4+side*3)*(1-land)-5*Math.sin(Math.PI*turn);
        card.style.transform=`translate(${x}%,${y}%) rotateZ(${side*(6+3*land-9*turn)}deg) rotateY(${side*(90*turn-18*(1-land))}deg)`;
        card.style.opacity=String(1-ease(u,.303,.36));
        card.style.setProperty('--sweep',(-100+215*ease(u,.09,.33))+'%');
      }
    }
    function finish(){
      cancelAnimationFrame(frame);frame=0;
      cover.classList.remove('in-flight');
      control.setAttribute('aria-label','Повторить превращение карт в планеты');
      control.title='Повторить';
      control.hidden=reduced.matches;
      paint(1);
    }
    function tick(now){
      if(!start)start=now;
      const t=(now-start)/duration;
      if(t>=1){finish();return;}
      paint(t);
      frame=requestAnimationFrame(tick);
    }
    function play(){
      if(reduced.matches||document.hidden){finish();return;}
      start=0;
      control.hidden=false;
      control.setAttribute('aria-label','Пропустить анимацию');
      control.title='Пропустить';
      cover.classList.add('in-flight');
      paint(0);
      frame=requestAnimationFrame(tick);
    }
    function visibility(){if(document.hidden&&frame)finish();}
    control.onclick=()=>frame?finish():play();
    reduced.addEventListener?.('change',finish);
    document.addEventListener('visibilitychange',visibility);
    window.addEventListener('beforeprint',finish);
    if(autoplay)play();else finish();
    return ()=>{
      cancelAnimationFrame(frame);
      reduced.removeEventListener?.('change',finish);
      document.removeEventListener('visibilitychange',visibility);
      window.removeEventListener('beforeprint',finish);
    };
  }

  // Кнопки сохраняют неподвижную область нажатия. Меняются только грани и отражение.
  function reflect(event){
    const button=event.target.closest('.closed,.fan button,.bar .outline,.tabs');
    if(!button||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    if(event.type==='pointerout'&&button.contains(event.relatedTarget))return;
    if(event.type==='pointerout'||event.type==='pointercancel'){
      for(const name of ['--light-x','--light-y','--pitch','--yaw'])button.style.removeProperty(name);
      return;
    }
    if(event.type==='pointermove'&&event.pointerType==='touch')return;
    const rect=button.getBoundingClientRect();
    const relative=(pos,span)=>Math.max(0,Math.min(1,pos/span));
    const x=relative(event.clientX-rect.left,rect.width);
    const y=relative(event.clientY-rect.top,rect.height);
    button.style.setProperty('--light-x',x*100+'%');
    button.style.setProperty('--light-y',y*100+'%');
    if(!button.matches('.closed,.fan button'))return;
    button.style.setProperty('--pitch',(0.5-y)*21+'deg');
    button.style.setProperty('--yaw',(x-0.5)*27+'deg');
  }
  S.motion={revealPair,reflect};
})(Socio);
