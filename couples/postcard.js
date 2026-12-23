/* Локальная открытка. Цвет и положение светил зависят от типов.
   Холст рисуется с нуля, поэтому экспорт работает и через file://. */
Socio.postcard = async function(canvas, reading, names, useNames) {
  const {first,second,title}=reading;
  const fonts=['500 74px Cormorant','italic 500 85px Cormorant','500 28px Onest'];
  if(document.fonts)await Promise.all(fonts.map(f=>document.fonts.load(f,'Двое АБВ'))).catch(()=>{});
  if(!canvas.isConnected)return;
  const c=canvas.getContext('2d');
  if(!c)throw new Error('Недоступен холст');
  canvas.width=1080;canvas.height=1440;
  const art=Socio.sky.create(first,second,512);
  const random=Socio.sky.randomFrom(art.seed);
  const ink='#fff2e4';
  function label(text,y,size,style='500',face='Cormorant',color=ink) {
    c.textAlign='center';c.fillStyle=color;
    do{c.font=style+' '+size--+'px '+face;}while(c.measureText(text).width>934&&size>19);
    c.fillText(text,540,y,938);
  }
  c.fillStyle='#0a0f1d';c.fillRect(0,0,1080,1440);
  c.save();
  c.translate(540,551);
  art.draw(c);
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
