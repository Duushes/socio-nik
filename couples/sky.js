/* Одно небо для результата и PNG. Координаты относительно центра, ширина 1080. */
((S) => {
  'use strict';
  const colors=['#daa3ff','#98cfed','#ffba7d','#b0baf8','#ef7496','#84acae','#f77742','#d2befc',
    '#fa7877','#cbc1ff','#5eacd9','#ebbb87','#abd3a4','#c4b8ff','#ff9e7e','#92bad9'];
  const tau=Math.PI*2;
  const mix=(a,b,t)=>a+(b-a)*t;
  function ease(t,from,to){
    const x=Math.max(0,Math.min(1,(t-from)/(to-from)));
    return x*x*(3-2*x);
  }
  function randomFrom(seed){
    return ()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
  }
  function scheme(first,second){
    const index=t=>S.couples.types.findIndex(x=>x.id===t.id);
    const a=index(first), b=index(second);
    return {
      seed:21737+a*531+b*371,
      tones:[colors[a],colors[a===b?(b+5)%16:b]],
      tilt:-.30+.038*((a*3+b*7)%17),
      phase:(a+b)/12
    };
  }
  function surface(size,height=size){
    const canvas=document.createElement('canvas');
    canvas.width=size;canvas.height=height;
    return canvas.getContext('2d');
  }

  // Камера смотрит вдоль оси Z. Свет приходит со стороны другой планеты.
  // Рельеф и рассеяние на краях вычисляем один раз, до первого сближения.
  function sphere(size,tone,side,seed){
    const ctx=surface(size);
    const pixels=ctx.createImageData(size,size);
    const base=[6,8,19];
    const rgb=tone.match(/[\da-f]{2}/gi).map(s=>parseInt(s,16));
    const rand=randomFrom(seed);
    const tile=Float32Array.from({length:4096},rand);
    function noise(x,y){
      const i=Math.floor(x),j=Math.floor(y);
      const u=x-i,v=y-j;
      const a=(i&63),b=(i+1)&63,c=(j&63)<<6,d=((j+1)&63)<<6;
      return mix(mix(tile[a+c],tile[b+c],u),mix(tile[a+d],tile[b+d],u),v);
    }
    const slope=rand()-.5;
    for(let j=0;j<size;j++)for(let i=0;i<size;i++){
      const x=(i+.5)*2/size-1,y=(j+.5)*2/size-1;
      const z2=1-x*x-y*y;
      if(z2<=0)continue;
      const z=Math.sqrt(z2);
      const u=3*x+z*1.7, v=6*y+x*slope*3+z*.87;
      const curl=noise(u,v*.7)+noise(u*2,v*1.8)*.46;
      const cloud=noise(u+curl,v+curl*2)*.52+noise(u*3,v*4+curl*4)*.26+
        noise(u*7,v*14+curl*11)*.16+noise(u*23,v*48)*.06;
      const lit=Math.max(0,-side*.82*x-.29*y+.46*z);
      const rim=(1-z)**3;
      const gleam=lit**6*.26+rim*(.30+lit*.58);
      const k=(i+j*size)*4;
      const grain=(rand()-.5)*8;
      for(let n=0;n<3;n++){
        const shade=rgb[n]*(.16+.81*lit)*(.76+.46*cloud);
        pixels.data[k+n]=shade+gleam*(263-rgb[n]*.65)+base[n]+grain;
      }
      pixels.data[k+3]=255*Math.min(1,z2*size*.3);
    }
    ctx.putImageData(pixels,0,0);
    return ctx.canvas;
  }
  function light(c,x,y,r,color,strength){
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color);g.addColorStop(.33,color+'75');g.addColorStop(1,color+'00');
    c.save();c.globalAlpha*=strength;c.fillStyle=g;
    c.fillRect(x-r,y-r,2*r,2*r);c.restore();
  }
  function star(c,x,y,r,ink='#ffefd7'){
    c.save();c.translate(x,y);c.scale(r,r);
    c.beginPath();c.moveTo(0,-1);
    c.quadraticCurveTo(.04,-.04,.82,0);c.quadraticCurveTo(.04,.04,0,1);
    c.quadraticCurveTo(-.04,.04,-.82,0);c.quadraticCurveTo(-.04,-.04,0,-1);
    c.fillStyle=ink;c.fill();c.restore();
  }
  function orbit(c,rx,ry,angle,alpha,from=0,to=tau){
    c.beginPath();c.ellipse(0,0,rx,ry,angle,from,to);
    c.strokeStyle='rgba(255,223,191,'+alpha+')';c.lineWidth=1.6;c.stroke();
  }
  function create(first,second,size){
    const {seed,tones,tilt,phase}=scheme(first,second);
    const rand=randomFrom(seed);
    const moons=tones.map((tone,i)=>sphere(size,tone,i*2-1,seed+71*i));
    const sky=surface(size*2,size*2);
    sky.scale(size/540,size/540);sky.translate(540,540);
    for(const side of [-1,1])light(sky,side*229,0,395,tones[(side+1)/2],.54);
    for(let i=0;i<880;i++){
      const x=rand()*1080-540,y=rand()*860-430,r=rand()**3*1.85+.5;
      sky.fillStyle='rgba(255,239,222,'+(.12+rand()*.75)+')';
      sky.beginPath();sky.arc(x,y,r,0,tau);sky.fill();
    }
    const dust=Array.from({length:180},(_,i)=>({
      side:i%2?1:-1,az:rand()*tau,alt:rand()*2-1,delay:rand()*.13,
      length:rand()*240+100,size:rand()**3*3.1+1
    }));

    // Каждый луч стартует с ребра карты, набирает высоту и уходит за сферу.
    function scatter(c,t){
      if(t<.23||t>.83)return;
      c.save();c.globalCompositeOperation='lighter';
      for(const p of dust){
        const q=ease(t-p.delay,.23,.70);
        if(!q||q===1)continue;
        const turn=p.az+q*1.75, depth=Math.sin(turn)*Math.sqrt(1-p.alt*p.alt);
        const z=1/(1-depth*q*.24),d=p.length*q;
        const x=p.side*mix(210,160,q)+Math.cos(turn)*d*z;
        const y=p.alt*mix(210,d,q)*z;
        c.globalAlpha=Math.sin(q*Math.PI)*.82;
        c.fillStyle=p.side<0?'#ffdab3':'#d6eeff';
        c.beginPath();c.arc(x,y,p.size*z,0,tau);c.fill();
      }
      c.restore();
    }

    // t = 1 — финальный кадр для экспорта, печати и режима без движения.
    function draw(c,t=1){
      const appear=ease(t,.27,.54),join=ease(t,.42,.81),traces=ease(t,.38,.9);
      const ignition=Math.sin(Math.PI*ease(t,.25,.49));
      const flash=Math.sin(Math.PI*ease(t,.613,.954));
      c.save();
      c.globalAlpha=.54+.46*appear;
      c.drawImage(sky.canvas,-540,-540,1080,1080);
      c.globalAlpha=1;
      const angle=tilt*join-.12*Math.sin(join*Math.PI);
      c.rotate(angle);
      if(traces>0){
        c.save();c.globalAlpha=traces;
        const sweep=tau*traces;
        orbit(c,356,356,phase,.46,0,sweep);
        orbit(c,383,383,phase+Math.PI,.29,0,sweep);
        c.setLineDash([1.5,8]);orbit(c,369,369,0,.81,0,sweep);c.setLineDash([]);
        for(let i=0;i<12;i++){
          const a=phase+i*tau/12+(1-traces)*.65;
          star(c,356*Math.cos(a),356*Math.sin(a),i%3?5:12);
        }
        orbit(c,488,125,-.33,.68,Math.PI,Math.PI+sweep/2);
        orbit(c,472,140,-.36,.27,Math.PI,Math.PI+sweep/2);
        c.restore();
      }
      for(let i=0;i<2;i++){
        const side=i*2-1;
        const x=side*mix(232,154,join),r=appear*(201+8*Math.sin(join*Math.PI));
        const y=side*48*Math.sin(join*Math.PI);
        light(c,x,y,302,tones[i],.1+.36*appear);
        if(r>0){
          c.save();
          if(i)c.globalCompositeOperation='screen';
          c.translate(x,y);c.rotate(-side*(1-join)*.28);
          c.drawImage(moons[i],-r,-r,r*2,r*2);
          orbit(c,r,r,0,.57);
          c.restore();
        }
        if(ignition){
          light(c,x,0,160,'#ffe2b7',ignition);
          c.save();c.translate(x,0);c.scale(.09,1);
          light(c,0,0,340,'#fff4d8',ignition);c.restore();
          star(c,x,0,ignition*60);
        }
      }
      scatter(c,t);
      if(traces>0){
        c.save();c.rotate(-.33);c.globalAlpha=traces;
        orbit(c,488,125,0,.76,0,Math.PI*traces);
        orbit(c,472,140,-.03,.31,0,Math.PI*traces);
        const a=.27+(1-traces)*2.6;
        for(const side of [-1,1]){
          const x=side*488*Math.cos(a),y=side*125*Math.sin(a);
          light(c,x,y,29,'#ffe6b7',.85);star(c,x,y,side>0?13:9);
        }
        c.restore();
      }
      if(join>0){
        c.save();c.globalCompositeOperation='screen';
        light(c,0,0,122+flash*122,'#ffc075',join*.8+flash*.18);
        c.scale(1,.074);
        light(c,0,0,168+flash*334,'#fff6d2',join*.74+flash*.24);
        c.restore();
        // В момент соприкосновения на пересечении проступает знак из шапки.
        const seal=ease(t,.77,.96);
        c.save();c.globalAlpha=join;
        star(c,0,0,join*40+flash*45,'#fffdf1');
        c.globalAlpha=seal;
        star(c,0,0,31,'#c8743d');
        c.restore();
      }
      c.restore();
    }
    return {draw,tones,seed};
  }
  S.sky={scheme,create,randomFrom,ease};
})(Socio);
