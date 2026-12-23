/* Локальная открытка. Цвет и положение светил зависят от типов.
   Холст рисуется с нуля, поэтому экспорт работает и через file://. */
Socio.postcard = async function(canvas, reading, names, useNames) {
  const {first,second,title}=reading;
  const number=person=>Socio.couples.types.findIndex(t=>t.id===person.id);
  const a=number(first), b=number(second);
  const colors=['#daa3ff','#98cfed','#ffba7d','#b0baf8','#ef7496','#84acae','#f77742','#d2befc',
    '#fa7877','#cbc1ff','#5eacd9','#ebbb87','#abd3a4','#c4b8ff','#ff9e7e','#92bad9'];
  const fonts=['500 74px Cormorant','italic 500 85px Cormorant','500 28px Onest'];
  if(document.fonts)await Promise.all(fonts.map(f=>document.fonts.load(f,'Двое АБВ'))).catch(()=>{});
  if(!canvas.isConnected)return;
  const c=canvas.getContext('2d');
  if(!c)throw new Error('Недоступен холст');
  canvas.width=1080;canvas.height=1440;
  let seed=21737+a*531+b*371;
  const random=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
  const ink='#fff2e4';
  function disk(x,y,r,fill) {
    c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=fill;c.fill();
  }
  function aura(x,y,r,color) {
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color+'73');g.addColorStop(1,color+'00');disk(x,y,r,g);
  }
  function ring(x,y,r,h,angle,alpha) {
    c.beginPath();c.ellipse(x,y,r,h,angle,0,Math.PI*2);
    c.strokeStyle='rgba(255,230,206,'+alpha+')';c.lineWidth=1.5;c.stroke();
  }
  function label(text,y,size,style='500',face='Cormorant',color=ink) {
    c.textAlign='center';c.fillStyle=color;
    do{c.font=style+' '+size--+'px '+face;}while(c.measureText(text).width>934&&size>19);
    c.fillText(text,540,y,938);
  }
  function planet(x,y,r,color,dir) {
    const g=c.createRadialGradient(x+dir*r*.76,y-r*.49,0,x,y,r*1.52);
    g.addColorStop(0,'#ffefe1');g.addColorStop(.18,color);g.addColorStop(.54,color+'bd');
    g.addColorStop(.91,'#101426');g.addColorStop(1,'#090d18');
    disk(x,y,r,g);ring(x,y,r,r,0,.4);
  }
  c.fillStyle='#0a0f1d';c.fillRect(0,0,1080,1440);
  const tone=colors[a], other=a===b?colors[(b+5)%16]:colors[b];
  aura(185,558,678,tone);aura(913,549,686,other);
  for(let i=0;i<1150;i++)disk(random()*1080,random()*1440,random()**3*1.9+.3,'rgba(255,235,219,'+(random()*.72)+')');
  c.save();
  c.translate(540,551);c.rotate(-.30+.038*((a*3+b*7)%17));
  ring(0,0,342,342,0,.38);ring(0,0,390,390,0,.23);
  c.setLineDash([1.5,9]);ring(0,0,360,360,0,.88);c.setLineDash([]);
  for(let i=0;i<8;i++){
    const angle=(a+b)/12+i*Math.PI/4;
    disk(342*Math.cos(angle),342*Math.sin(angle),i%2?3:6,ink);
  }
  planet(-137,0,193,tone,1);
  c.globalCompositeOperation='screen';planet(137,0,193,other,-1);c.globalCompositeOperation='source-over';
  ring(0,0,481,131,-.33,.68);disk(455,-157,7,ink);
  const glow=c.createRadialGradient(0,0,0,0,0,94);
  glow.addColorStop(0,'#fff');glow.addColorStop(.36,'#ffe8be98');glow.addColorStop(1,'#fff6ed00');
  disk(0,0,94,glow);
  c.restore();
  // Тонкая зернистость для плавных градиентов на экранах телефонов.
  const pixels=c.getImageData(0,0,1080,1440);
  for(let i=0;i<pixels.data.length;i+=4){
    const shift=(random()-.5)*12;
    for(let n=0;n<3;n++)pixels.data[i+n]+=shift;
  }
  c.putImageData(pixels,0,0);
  label('Двое',105,67);
  label(title,1090,104,'italic 500');
  const pair=[first,second].map((t,i)=>useNames&&names[i].trim()?names[i].trim():t.alias);
  label(pair.join('   ×   '),1199,66);
  label(first.code+'    ·    '+second.code,1290,29,'400','Onest','#e8c4ac');
  label('К А Р Т А    П А Р Ы',1382,19,'500','Onest','#c0bdc9');
};
