const assert=require('node:assert/strict');
const m=require('./model.js');
const fresh=()=>m.defaultProject();
const clone=x=>JSON.parse(JSON.stringify(x));
{
  const p=fresh();assert.equal(p.settings.playMode,'phonetic');assert.equal(p.activeType,'phonetic');assert.equal(p.activeId,p.tasks[0].id);p.settings.playMode='all';
  assert.deepEqual(m.validateProject(p),[]);assert.deepEqual(m.normalizeProject(clone(p)),p);
  for(const t of ['phonetic','morphemic','morphology'])assert.ok(m.validateTask(m.newTask(t)).length>0);
  p.tasks[2].base='';p.settings.playMode='phonetic';assert.deepEqual(m.validateProject(p),[]);p.settings.playMode='all';assert.ok(m.validateProject(p).some(e=>e.includes('начальную форму')));
  const no=clone(p);no.tasks=[];assert.ok(m.validateProject(no).length);
}
{
  const p=fresh();p.compactCode=true;p.settings={...p.settings,font:'Comic Sans MS, cursive',wordSize:200,buttonSize:2,size:27,bgImage:'javascript:alert(1)',heroImage:'data:image/svg+xml;base64,AAAA',titleImage:'data:image/png;base64,AA==',lives:-5,timer:240,finalEnabled:false};
  const q=m.normalizeProject(clone(p));assert.equal(q.compactCode,true);assert.equal(q.settings.compactCode,true);assert.equal(q.settings.font,'Comic Sans MS, cursive');assert.equal(q.settings.wordSize,56);assert.equal(q.settings.buttonSize,10);assert.equal(q.settings.bgImage,'');assert.equal(q.settings.heroImage,'');assert.equal(q.settings.titleImage,p.settings.titleImage);assert.equal(q.settings.timer,240);assert.equal(q.settings.lives,0);assert.equal(q.settings.finalEnabled,false);
  p.tasks[1].id=p.tasks[0].id;const r=m.normalizeProject(p);assert.equal(new Set(r.tasks.map(t=>t.id)).size,3);
  assert.throws(()=>m.normalizeProject({format:'other',version:1,tasks:[]}));assert.throws(()=>m.normalizeProject({format:p.format,version:2,tasks:[]}));
  for(const font of ['Georgia, serif','Arial, sans-serif','Verdana, sans-serif','Trebuchet MS, sans-serif','Comic Sans MS, cursive','system-ui, sans-serif']){const tmp=fresh();tmp.settings.font=font;assert.equal(m.normalizeProject(tmp).settings.font,font);}
}
{
  const p=fresh(),t=p.tasks[0];assert.equal(m.analizSound('[й’]'),"й'");
  const unchanged=clone(t);const same=m.syncPhoneticWord(unchanged,'ёлка');assert.equal(same,unchanged);assert.deepEqual(same,t);
  const changed=clone(t);assert.equal(m.syncPhoneticWord(changed,'ёлки'),changed);assert.equal(changed.word,'ёлки');assert.equal(changed.letters,4);assert.equal(changed.sounds,3);assert.equal(changed.rows[changed.rows.length-2].s,'');assert.equal(changed.rows.at(-1).c,'');assert.equal(changed.syl,'');assert.equal(changed.stress,0);assert.ok(m.validateTask(changed).length);
  const blank=m.newTask('phonetic');m.syncPhoneticWord(blank,'кто-то');assert.equal(blank.letters,5);assert.equal(blank.sounds,0);assert.ok(blank.rows.every(r=>!r.s&&!r.c));assert.ok(m.validateTask(blank).length);
  let bad=clone(t);bad.rows[0].l='е';assert.ok(m.validateTask(bad).some(e=>e.includes('совпадают со словом')));bad=clone(t);bad.letters=2;assert.ok(m.validateTask(bad).some(e=>e.includes('Количество букв')));bad=clone(t);bad.sounds=4;assert.ok(m.validateTask(bad).some(e=>e.includes('Количество звуков')));bad=clone(t);bad.stress=3;assert.ok(m.validateTask(bad).some(e=>e.includes('Ударение')));
  const silent={...m.newTask('phonetic'),word:'конь',syl:'конь',stress:1,letters:4,sounds:3,rows:[{l:'к',s:'к',c:'согласный'},{l:'о',s:'о',c:'гласный'},{l:'н',s:"н'",c:'согласный'},{l:'ь',s:'',c:'не обозначает звука'}]};assert.deepEqual(m.validateTask(silent),[]);silent.rows[3].c='';assert.ok(m.validateTask(silent).length);silent.rows[3].c='звука нет';silent.rows.unshift({l:'',s:'а',c:'гласный'});silent.sounds=4;assert.ok(m.validateTask(silent).some(e=>e.includes('второго звука')));
  bad=clone(t);bad.syl='ёл-ка||2 слога';assert.ok(m.validateTask(bad).some(e=>e.includes('пустых альтернатив')));
}
{
  const t={...m.newTask('morphemic'),word:'дом',rows:[{p:'дом',t:'root',s:true},{p:'',t:'zero',s:false}]};assert.deepEqual(m.validateTask(t),[]);
  t.rows[1].p='∅';assert.ok(m.validateTask(t).some(e=>e.includes('нулевое')));t.rows[1].p='';t.rows[1].s=true;assert.ok(m.validateTask(t).some(e=>e.includes('не входит')));t.rows[1].s=false;t.word='дома';assert.ok(m.validateTask(t).some(e=>e.includes('полностью')));
  const p=fresh(); const r=p.tasks[1];delete r.word;assert.equal(m.normalizeProject(p).tasks[1].word,'подснежники');
}
{
  const t=fresh().tasks[2];t.role='';t.const='';t.nonconst='';assert.deepEqual(m.validateTask(t),[]);
  t.const='качественное|качественное';assert.deepEqual(m.validateTask(t),[]);
  t.fake='КАЧЕСТВЕННОЕ';assert.ok(m.validateTask(t).some(e=>e.includes('повторяется')));t.fake='женский род';t.nonconst='женский род';assert.ok(m.validateTask(t).some(e=>e.includes('повторяется')));
  t.nonconst='';t.context='К красивым-то словам я привык.';assert.ok(m.validateTask(t).some(e=>e.includes('нет выбранного слова')));t.context='«Красивым», — отвечал он.';assert.deepEqual(m.validateTask(t),[]);
  t.fake='дательный||родительный';assert.ok(m.validateTask(t).some(e=>e.includes('пустой вариант')));
}
console.log('PASS model: defaults, modes, normalization, media, fonts, phonetic sync, stress, silence, continuations, morphemes, zero ending, morphology context, alternatives and duplicates');
