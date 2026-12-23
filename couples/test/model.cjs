/* node couples/test/model.cjs */
const fs = require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assert=require('node:assert/strict');
const root=path.join(__dirname,'..'), ctx=vm.createContext({});
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
for(const [,f] of html.matchAll(/<script src="([^"]+)"><\/script>/g)){
  if(f!=='app.js') vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),ctx,{filename:f});
}
const {couples:D,core:M,data}=ctx.Socio;
const relations=new Set(),variants=new Set(),skies=new Set();
let total=0;
for(const a of D.types){
  for(const [mode,bank] of [['me',D.questions],['them',D.questions],['look',D.observe]]){
    const axes=M.modelA.dichotomies(a.ego);
    const answers=Object.fromEntries(bank.map(q=>[q.id,q.aPole===axes[q.axis]?-2:2]));
    const out=D.evaluate(mode,answers);
    assert.equal(out.type,a.id);
    assert(D.profiles[a.id].length>50);
    assert.equal(D.evaluate(mode,{}).flat,true);
    for(const axis of M.scoring.AXES){
      const removed={...answers};
      bank.filter(q=>q.axis===axis).forEach(q=>{removed[q.id]=0;});
      const missing=D.evaluate(mode,removed);
      assert.equal(missing.unresolved.length,1);
      assert.equal(missing.unresolved[0],axis);
      const polarity=axes[axis]===M.scoring.FIRST[axis]?1:-1;
      assert.equal(D.evaluate(mode,removed,{[axis]:polarity}).type,a.id);
      assert.notEqual(D.evaluate(mode,removed,{[axis]:-polarity}).type,a.id);
    }
  }
  for(const b of D.types){
    const sky=ctx.Socio.sky.scheme(a,b);
    assert.deepEqual(ctx.Socio.sky.scheme(a,b),sky);
    assert.notEqual(sky.tones[0],sky.tones[1]);
    assert(sky.tones.every(t=>/^#[0-9a-f]{6}$/.test(t)));
    assert(Math.abs(sky.tilt)<=.31);
    skies.add(sky.seed);
    for(const stage of ['date','pair'])for(const focus of [0,1,2]){
      const r=D.read(a.id,b.id,stage,focus);
      assert.equal(r.relation.id,M.modelA.relation(a,b).id);
      assert.equal(r.relation.inverse||r.relation.id,M.modelA.relation(b,a).id);
      relations.add(r.relation.id);
      assert.equal(r.zones.length,8);
      assert.equal(r.zones[0].aspect,r.lead.aspect);
      assert.equal(new Set(r.zones.map(z=>z.aspect)).size,8);
      assert.equal(r.words.length,3);
      assert.equal(new Set(r.conversation).size,6);
      assert.equal(r.plans.length,stage==='date'?3:5);
      assert.equal(r.dating,stage==='date');
      assert.equal(r.scenes.length,3);
      const texts=[...r.scenes.flatMap(x=>[x.name,x.you,x.other,x.phrase]),r.title,r.spark,r.friction,r.opening,...r.conversation,...r.plans,...r.words.flat()];
      r.zones.forEach(z=>texts.push(z.own,z.theirs,z.copy.text,z.action,z.ask,z.tag,z.name));
      for(const s of texts)assert(typeof s==='string' && s.trim() && !/undefined|null|\{[a-z]+\}/.test(s),a.id+' / '+b.id+' / '+s);
      if(stage==='pair'&&focus===0)variants.add(JSON.stringify([r.zones.map(z=>[z.own,z.theirs]),r.title]));
      total++;
    }
  }
}
assert.equal(relations.size,16);
assert.equal(new Set(data.relations.map(x=>x.kind)).size,14);
assert.equal(variants.size,256);
assert.equal(total,1536);
assert.equal(skies.size,256);
console.log('OK · 16 типов × 3 способа расчёта · нейтральные ответы и ничьи · 14 видов отношений · 256 упорядоченных пар × 2 стадии × 3 темы =',total,'разборов');
