// Linguistic project model; all text is data, never executable code or markup.
const ANALIZ_TYPES = Object.freeze(['phonetic','morphemic','morphology']);
const ANALIZ_MORPHEMES = Object.freeze(['prefix','root','suffix','ending','postfix','link','zero']);
const ANALIZ_TYPE_LABEL = Object.freeze({phonetic:'Фонетика',morphemic:'Морфемика',morphology:'Морфология'});
let analizUidCounter=0;
function uid(){
  try { if(typeof globalThis.crypto?.randomUUID==='function')return 'task-'+globalThis.crypto.randomUUID(); } catch(_){}
  return 'task-'+Date.now().toString(36)+'-'+(++analizUidCounter).toString(36)+'-'+Math.random().toString(36).slice(2,10);
}
const analizString=(v,fallback='')=>typeof v==='string'?v.normalize('NFC'):fallback;
const analizTrim=v=>analizString(v).trim();
function analizSound(v){
  let s=analizTrim(v).replace(/[’‘ʼ′`´]/g,"'");
  if(s.startsWith('[')&&s.endsWith(']'))s=s.slice(1,-1).trim();
  return s;
}
const analizPlainWord=v=>analizTrim(v).normalize('NFC').replace(/\u0301/g,'').replace(/[‐‑]/g,'-').replace(/[’‘ʼ′]/g,"'").toLowerCase();
const analizKey=v=>analizPlainWord(v).replace(/ё/g,'е').replace(/\s+/gu,' ').trim();
const analizLetters=v=>Array.from(analizTrim(v).normalize('NFC').replace(/\u0301/g,'')).filter(c=>/\p{L}/u.test(c));
const analizOneOf=(v,allowed,fallback)=>allowed.includes(v)?v:fallback;
function analizInt(v,d,min,max){const n=typeof v==='string'&&v.trim()===''?NaN:Number(v);return Number.isFinite(n)?Math.min(max,Math.max(min,Math.trunc(n))):d;}
function analizCount(v,d='') {if(v==null)return d;if(typeof v==='number')return v;if(typeof v==='string'){if(v.trim()==='')return '';const n=Number(v);return Number.isFinite(n)?n:v.trim();}return d;}
function analizBool(v,d=false){return typeof v==='boolean'?v:String(v)==='true'||v===1?true:String(v)==='false'||v===0?false:d;}
function analizColor(v,d){return typeof v==='string'&&/^#[a-f0-9]{6}$/i.test(v)?v.toLowerCase():d;}
function analizImage(v){
  if(typeof v!=='string'||!v)return '';
  const m=/^data:image\/(?:png|jpeg|webp|gif);base64,/i.exec(v);
  if(!m)return '';
  const data=v.slice(m[0].length);
  if(!data.length||data.length%4||data.length>Math.ceil(16*1024*1024/3)*4||!/^[a-z0-9+/]+={0,2}$/i.test(data))return '';
  return v;
}
const ANALIZ_DEFAULT_SETTINGS=Object.freeze({
  playMode:'phonetic',lives:0,timer:0,points:100,shuffle:false,feedback:'retry',
  bg:'#112119',gold:'#d4b572',inner:'#0b1511',dim:'#9a8451',text:'#d1dad6',border:'#233b2d',hover:'#f3d48d',
  resetBg:'',resetText:'',checkBg:'',checkText:'',playBg:'',playText:'',
  font:'Georgia, serif',size:18,wordSize:32,buttonSize:14,bgImage:'',heroImage:'',
  titleEnabled:false,title:'Лингвистический разбор',description:'Выполни разбор слова и проверь свои знания!',titleImage:'',
  finalEnabled:true,winTitle:'Отличная работа!',winText:'Разбор выполнен. Ты справился!',winImage:'',
  loseTitle:'Попробуй ещё раз!',loseText:'Не сдавайся: повтори правила и начни заново.',loseImage:'',showProgress:true,compactCode:false
});
function analizSettings(raw={}){
  const d=ANALIZ_DEFAULT_SETTINGS,r=raw&&typeof raw==='object'?raw:{};
  const result={...d};
  result.playMode=analizOneOf(r.playMode,['all',...ANALIZ_TYPES],d.playMode);
  result.feedback=analizOneOf(r.feedback,['retry','highlight','reveal'],d.feedback);
  result.lives=analizInt(r.lives,d.lives,0,99);result.timer=analizInt(r.timer,d.timer,0,86400);result.points=analizInt(r.points,d.points,0,10000);
  result.size=analizInt(r.size,d.size,12,40);result.wordSize=analizInt(r.wordSize,d.wordSize,16,56);result.buttonSize=analizInt(r.buttonSize,d.buttonSize,10,28);
  for(const k of ['shuffle','titleEnabled','finalEnabled','showProgress','compactCode'])result[k]=analizBool(r[k],d[k]);
  for(const k of ['bg','gold','inner','dim','text','border','hover'])result[k]=analizColor(r[k],d[k]);
  for(const k of ['resetBg','resetText','checkBg','checkText','playBg','playText'])result[k]=analizColor(r[k],'');
  const font=analizTrim(r.font);if(font.length<=120&&/^[\p{L}\p{N} ,.'"_-]+$/u.test(font))result.font=font;
  for(const k of ['title','description','winTitle','winText','loseTitle','loseText'])result[k]=analizString(r[k],d[k]);
  for(const k of ['bgImage','heroImage','titleImage','winImage','loseImage'])result[k]=analizImage(r[k]);
  return result;
}
function newTask(type='phonetic'){
  type=analizOneOf(type,ANALIZ_TYPES,'phonetic');
  const common={id:uid(),type,word:'',context:'',explanation:''};
  if(type==='phonetic')return {...common,syl:'',stress:0,rows:[],letters:'',sounds:'',phMode:'text'};
  if(type==='morphemic')return {...common,rows:[],moMode:'guided'};
  return {...common,pos:'',base:'',const:'',nonconst:'',role:'',fake:''};
}
function defaultProject(){
  const phonetic={...newTask('phonetic'),word:'ёлка',syl:'ёл-ка, 2 слога|ёл-ка',stress:1,letters:4,sounds:5,rows:[
    {l:'ё',s:"й'",c:'согласный, звонкий непарный, сонорный, мягкий непарный'},
    {l:'',s:'о',c:'гласный, ударный'},
    {l:'л',s:'л',c:'согласный, звонкий непарный, сонорный, твёрдый парный'},
    {l:'к',s:'к',c:'согласный, глухой парный, твёрдый парный'},
    {l:'а',s:'а',c:'гласный, безударный'}
  ],explanation:'Буква ё в начале слова обозначает два звука [й’] и [о]. Поэтому в слове четыре буквы и пять звуков.'};
  const morphemic={...newTask('morphemic'),word:'подснежники',rows:[{p:'под',t:'prefix',s:true},{p:'снеж',t:'root',s:true},{p:'ник',t:'suffix',s:true},{p:'и',t:'ending',s:false}],explanation:'Под- — приставка, -снеж- — корень, -ник- — суффикс, -и — окончание; основа подснежник-.'};
  const morphology={...newTask('morphology'),word:'красивым',context:'Мы любовались красивым закатом.',pos:'прилагательное',base:'красивый',const:'качественное',nonconst:'полная форма, единственное число, мужской род, творительный падеж',role:'определение',fake:'существительное, глагол, женский род, сказуемое, относительное',explanation:'Прилагательное красивым согласуется с существительным закатом в творительном падеже, единственном числе и мужском роде.'};
  return {format:'linguistic-analysis-project',version:1,tasks:[phonetic,morphemic,morphology],activeType:'phonetic',activeId:phonetic.id,settings:{...ANALIZ_DEFAULT_SETTINGS},compactCode:false};
}
function analizNormalizeTask(raw){
  if(!raw||typeof raw!=='object'||!ANALIZ_TYPES.includes(raw.type))throw new Error('В проекте есть задание неизвестного типа.');
  const t=newTask(raw.type);
  if(typeof raw.id==='string'&&/^[a-z0-9._:-]{1,128}$/i.test(raw.id))t.id=raw.id;
  for(const k of ['word','context','explanation'])t[k]=analizString(raw[k]);
  if(t.type==='phonetic'){
    t.syl=analizString(raw.syl);t.stress=analizCount(raw.stress,0);if(t.stress==='')t.stress=0;
    t.rows=(Array.isArray(raw.rows)?raw.rows:[]).map(r=>({l:analizTrim(r?.l),s:analizSound(r?.s),c:analizTrim(r?.c)}));
    t.letters=analizCount(raw.letters);t.sounds=analizCount(raw.sounds);
    t.phMode=analizOneOf(raw.phMode,['text','choice'],'text');
  }else if(t.type==='morphemic'){
    t.rows=(Array.isArray(raw.rows)?raw.rows:[]).map(r=>({p:analizTrim(r?.p),t:analizString(r?.t),s:analizBool(r?.s)}));
    if(raw.word==null)t.word=t.rows.map(r=>r.p).join('');
    t.moMode=analizOneOf(raw.moMode,['guided','free'],'guided');
  }else for(const k of ['pos','base','const','nonconst','role','fake'])t[k]=analizString(raw[k]);
  return t;
}
function normalizeProject(raw){
  if(raw==null)return defaultProject();
  if(typeof raw!=='object'||raw.format!=='linguistic-analysis-project'||Number(raw.version)!==1||!Array.isArray(raw.tasks))throw new Error('Неверный формат проекта «Лингвистический разбор» (версия 1).');
  const ids=new Set(),tasks=raw.tasks.map(r=>{const t=analizNormalizeTask(r);while(ids.has(t.id))t.id=uid();ids.add(t.id);return t;});
  const wanted=tasks.find(t=>t.id===raw.activeId);
  const activeType=analizOneOf(raw.activeType,ANALIZ_TYPES,wanted?.type||tasks[0]?.type||'phonetic');
  const activeId=wanted?.type===activeType?wanted.id:tasks.find(t=>t.type===activeType)?.id||'';
  const settings=analizSettings(raw.settings);
  const compactCode=analizBool(raw.compactCode,settings.compactCode);settings.compactCode=compactCode;
  return {format:'linguistic-analysis-project',version:1,tasks,activeType,activeId,settings,compactCode};
}
function analizGroups(value){return analizString(value).split(',').map(s=>s.trim()).filter(Boolean).map(s=>s.split('|').map(v=>v.trim()).filter(Boolean));}
function analizAlternatives(value){return analizString(value).split('|').map(a=>a.trim());}
function analizInteger(value,min=0){return value!==''&&value!=null&&Number.isInteger(Number(value))&&Number(value)>=min;}
function analizWholeWord(context,word){
  const text=analizKey(context),target=analizKey(word);
  if(!target)return false;
  const escape=s=>s.replace(/[.*+?^{}$()|\[\]\\]/g,'\\$&');
  return new RegExp('(?:^|[^\\p{L}\\p{M}\\p{N}\\-])'+escape(target)+'(?=$|[^\\p{L}\\p{M}\\p{N}\\-])','u').test(text);
}
function validateTask(t){
  const errors=[];
  if(!t||!ANALIZ_TYPES.includes(t.type))return ['Неизвестный тип задания.'];
  const word=analizPlainWord(t.word),letterList=analizLetters(t.word);
  if(!word||!letterList.length)errors.push('Введите слово.');
  else if(/\s/u.test(word)||!/^[\p{L}\p{M}]+(?:[-'][\p{L}\p{M}]+)*$/u.test(word))errors.push('Введите одно слово без внешних знаков препинания.');
  if(t.type==='phonetic'){
    const syl=analizAlternatives(t.syl);
    if(!syl.length||syl.some(a=>!a))errors.push('Заполните слоги и варианты ответа без пустых альтернатив.');
    const vowelCount=letterList.filter(l=>/[аеёиоуыэюя]/iu.test(l)).length;
    if(!analizInteger(t.stress??0)||Number(t.stress??0)>vowelCount)errors.push('Ударение: выберите номер гласной от 1 до '+vowelCount+' или 0, чтобы отключить.');
    const rows=Array.isArray(t.rows)?t.rows:[];if(!rows.length)errors.push('Добавьте буквы и звуки.');
    const spelled=[];let previousLetter=false,previousSound=false,continuation=false,soundCount=0;
    rows.forEach((r,i)=>{
      const l=analizTrim(r?.l),s=analizSound(r?.s),c=analizTrim(r?.c),n=i+1;
      if(l){
        if(!/^\p{L}$/u.test(l.normalize('NFC')))errors.push('Строка '+n+': укажите одну букву.');
        spelled.push(analizPlainWord(l));previousLetter=true;previousSound=!!s;continuation=false;
      }else{
        if(!previousLetter||!previousSound||continuation||!s)errors.push('Строка '+n+': пустая буква допустима только для второго звука предыдущей буквы.');
        continuation=true;
      }
      if(s){soundCount++;if(/\s|\|/u.test(s))errors.push('Строка '+n+': один звук без пробелов или альтернатив.');}
      if(!c||analizAlternatives(c).some(a=>!a))errors.push('Строка '+n+': '+(s?'укажите характеристику звука.':'укажите, что буква звука не обозначает.'));
    });
    if(spelled.join('')!==letterList.map(analizPlainWord).join(''))errors.push('Буквы в таблице не совпадают со словом или расположены в другом порядке.');
    if(!analizInteger(t.letters)||Number(t.letters)!==letterList.length)errors.push('Количество букв должно совпадать со словом: '+letterList.length+'.');
    if(!analizInteger(t.sounds)||Number(t.sounds)!==soundCount)errors.push('Количество звуков должно совпадать с непустыми звуками в таблице: '+soundCount+'.');
  }else if(t.type==='morphemic'){
    const rows=Array.isArray(t.rows)?t.rows:[];
    if(!rows.length)errors.push('Добавьте морфемы.');
    rows.forEach((r,i)=>{
      const n=i+1,p=analizTrim(r?.p),type=r?.t;
      if(!ANALIZ_MORPHEMES.includes(type))errors.push('Морфема '+n+': укажите корректный тип.');
      if(type==='zero'){
        if(p)errors.push('Морфема '+n+': нулевое окончание не содержит букв (оставьте поле пустым).');
        if(r.s)errors.push('Морфема '+n+': нулевое окончание не входит в основу.');
      }else {
        if(!p)errors.push('Морфема '+n+': укажите часть слова.');
        else if(/\s/u.test(p))errors.push('Морфема '+n+': пробелы внутри части слова недопустимы.');
        if(type==='ending'&&r.s)errors.push('Морфема '+n+': окончание не входит в основу.');
      }
    });
    if(!rows.some(r=>r?.t==='root'&&analizTrim(r.p)))errors.push('Укажите хотя бы один корень.');
    if(rows.map(r=>analizTrim(r?.p)).join('')&&analizPlainWord(rows.map(r=>analizTrim(r?.p)).join(''))!==word)errors.push('Морфемы должны составлять слово полностью и по порядку.');
  }else{
    if(!analizTrim(t.context))errors.push('Добавьте контекст: предложение, в котором употреблено слово.');
    else if(word&&!analizWholeWord(t.context,t.word))errors.push('В контексте нет выбранного слова в указанной форме.');
    if(!analizTrim(t.pos))errors.push('Укажите часть речи.');
    if(!analizTrim(t.base))errors.push('Укажите начальную форму.');
    // Пустые признаки/роль допустимы: у неизменяемых классов отсутствуют
    // непостоянные признаки, а служебное слово может не быть членом предложения.
    const labels={pos:'часть речи',base:'начальная форма',const:'постоянные признаки',nonconst:'непостоянные признаки',role:'синтаксическая роль',fake:'ложные варианты'};
    const seen=new Map();
    for(const field of Object.keys(labels)){
      const raw=analizTrim(t[field]);if(!raw)continue;
      const slots=raw.split(',');
      if(slots.some(s=>!s.trim()||s.split('|').some(a=>!a.trim())))errors.push('Поле «'+labels[field]+'» содержит пустой вариант.');
      for(let i=0;i<slots.length;i++){
        const local=new Set();
        for(const v of slots[i].split('|')){
          const key=analizKey(v);if(!key||local.has(key))continue;local.add(key);
          const place=labels[field]+' №'+(i+1),prev=seen.get(key);
          if(prev)errors.push('Вариант «'+v.trim()+'» повторяется: '+prev+' и '+place+'.');
          else seen.set(key,place);
        }
      }
    }
  }
  return [...new Set(errors)];
}
function validateProject(p){
  if(!p||!Array.isArray(p.tasks))return ['Проект не содержит списка заданий.'];
  const mode=analizOneOf(p.settings?.playMode,['all',...ANALIZ_TYPES],p.activeType||'phonetic');
  const active=p.tasks.map((t,i)=>({t,i})).filter(({t})=>mode==='all'||t?.type===mode);
  if(!active.length)return ['Добавьте хотя бы одно задание для выбранного режима: '+(ANALIZ_TYPE_LABEL[mode]||'Все задания')+'.'];
  const errors=[];const ids=new Set();
  for(const {t,i} of active){
    const prefix='Задание '+(i+1)+' ('+(ANALIZ_TYPE_LABEL[t?.type]||'неизвестный тип')+'): ';
    if(!t?.id||ids.has(t.id))errors.push(prefix+'Отсутствует уникальный идентификатор.');
    if(t?.id)ids.add(t.id);
    for(const err of validateTask(t))errors.push(prefix+err);
  }
  return errors;
}
function syncPhoneticWord(task,newWord){
  if(!task||task.type!=='phonetic')return task;
  const word=analizString(newWord),letters=analizLetters(word),oldLetters=analizLetters(task.word),canon=a=>analizPlainWord(a),groups=[];
  for(const raw of Array.isArray(task.rows)?task.rows:[]){
    const row={l:analizTrim(raw?.l),s:analizSound(raw?.s),c:analizTrim(raw?.c)};
    if(row.l)groups.push([row]);else if(groups.length)groups[groups.length-1].push(row);
  }
  const old=groups.map(g=>canon(g[0].l)),next=letters.map(canon),sameWord=oldLetters.map(canon).join('')===next.join('');
  const sameRows=old.length===next.length&&old.every((x,i)=>x===next[i]);
  let rows=[];
  if(sameRows){rows=groups.flatMap((g,i)=>[{...g[0],l:letters[i]},...g.slice(1).map(r=>({...r,l:''}))]);}
  else{
    // Найдём совпадающие участки. При изменении соседних букв фонетическое
    // значение может измениться (ёлка -> ёлки); такие строки требуют настройки.
    const n=old.length,m=next.length,match=new Array(m).fill(-1);
    let pre=0;while(pre<n&&pre<m&&old[pre]===next[pre]){match[pre]=pre;pre++;}
    let oi=n-1,nj=m-1;while(oi>=pre&&nj>=pre&&old[oi]===next[nj]){match[nj]=oi;oi--;nj--;}
    const a=oi-pre+1,b=nj-pre+1;
    if(a>0&&b>0&&(a+1)*(b+1)<=1e6){
      const width=b+1,dp=new Uint32Array((a+1)*width);
      for(let i=a-1;i>=0;i--)for(let j=b-1;j>=0;j--)dp[i*width+j]=old[pre+i]===next[pre+j]?1+dp[(i+1)*width+j+1]:Math.max(dp[(i+1)*width+j],dp[i*width+j+1]);
      let i=0,j=0;while(i<a&&j<b){if(old[pre+i]===next[pre+j]){match[pre+j]=pre+i;i++;j++;}else if(dp[(i+1)*width+j]>=dp[i*width+j+1])i++;else j++;}
    }
    for(let i=0;i<m;i++){
      const j=match[i],surrounding=j>=0&&(i===0?j===0:old[j-1]===next[i-1])&&(i===m-1?j===n-1:old[j+1]===next[i+1]);
      if(surrounding)rows.push({...groups[j][0],l:letters[i]},...groups[j].slice(1).map(r=>({...r,l:''})));
      else rows.push({l:letters[i],s:'',c:''});
    }
  }
  Object.assign(task,{word,rows,letters:letters.length,sounds:rows.filter(r=>analizSound(r.s)).length});
  if(!sameWord){task.syl='';task.stress=0;}
  return task;
}
if(typeof module!=='undefined'&&module.exports)module.exports={ANALIZ_TYPES,ANALIZ_MORPHEMES,defaultProject,newTask,normalizeProject,validateProject,validateTask,uid,syncPhoneticWord,analizSound,analizGroups,analizKey};
