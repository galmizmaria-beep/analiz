'use strict';
const $=id=>document.getElementById(id);
const clone=v=>JSON.parse(JSON.stringify(v));
const TYPES={phonetic:'Фонетика',morphemic:'Морфемика',morphology:'Морфология'};
const MORPHS={prefix:'Приставка',root:'Корень',suffix:'Суффикс',ending:'Окончание',postfix:'Постфикс',link:'Соединительная гласная',zero:'Нулевое окончание'};
const POSBANK={
'существительное':['одушевлённое','неодушевлённое','собственное','нарицательное','1-е склонение','2-е склонение','3-е склонение','мужской род','женский род','средний род','единственное число','множественное число','именительный падеж','родительный падеж','дательный падеж','винительный падеж','творительный падеж','предложный падеж'],
'прилагательное':['качественное','относительное','притяжательное','полная форма','краткая форма','положительная степень','сравнительная степень','превосходная степень','мужской род','женский род','средний род','единственное число','множественное число','именительный падеж','родительный падеж','дательный падеж','винительный падеж','творительный падеж','предложный падеж'],
'глагол':['совершенный вид','несовершенный вид','переходный','непереходный','возвратный','невозвратный','I спряжение','II спряжение','изъявительное наклонение','условное наклонение','повелительное наклонение','прошедшее время','настоящее время','будущее время','1-е лицо','2-е лицо','3-е лицо','единственное число','множественное число','мужской род','женский род','средний род'],
'местоимение':['личное','возвратное','притяжательное','указательное','определительное','вопросительное','относительное','отрицательное','неопределённое','1-е лицо','2-е лицо','3-е лицо','единственное число','множественное число','именительный падеж','родительный падеж','дательный падеж','винительный падеж','творительный падеж','предложный падеж'],
'числительное':['количественное','порядковое','целое','дробное','собирательное','простое','сложное','составное','именительный падеж','родительный падеж','дательный падеж','винительный падеж','творительный падеж','предложный падеж'],
'причастие':['действительное','страдательное','настоящее время','прошедшее время','совершенный вид','несовершенный вид','возвратное','невозвратное','полная форма','краткая форма','единственное число','множественное число','мужской род','женский род','средний род','именительный падеж','родительный падеж','дательный падеж','винительный падеж','творительный падеж','предложный падеж'],
'деепричастие':['совершенный вид','несовершенный вид','возвратное','невозвратное','неизменяемое'],
'наречие':['образа действия','места','времени','причины','цели','меры и степени','неизменяемое','сравнительная степень'],
'предлог':['производный','непроизводный','простой','составной','неизменяемый'],
'союз':['сочинительный','подчинительный','соединительный','противительный','разделительный','простой','составной','неизменяемый'],
'частица':['формообразующая','отрицательная','смысловая','неизменяемая'],
'междометие':['эмоциональное','побудительное','неизменяемое'],
'категория состояния':['неизменяемая','состояние человека','состояние природы','оценка']};
let project=defaultProject(),tab=project.activeType||'phonetic',previewTimer=0,compact=!!project.compactCode,dbPromise,stamp=0,restoring=true;
const DRAFT='linguistic-analysis-draft-v1';
function node(tag,txt,cls){const e=document.createElement(tag);if(txt!==undefined)e.textContent=txt;if(cls)e.className=cls;return e}
function btn(txt,fn,cls='mini'){const b=node('button',txt,cls);b.type='button';b.onclick=fn;return b}
function active(){return project.tasks.find(t=>t.id===project.activeId&&t.type===project.activeType)||project.tasks.find(t=>t.type===project.activeType)}
function updateBankLabels(){const list=project.tasks.filter(t=>t.type===tab);document.querySelectorAll('[data-task-id]').forEach(x=>{const i=list.findIndex(t=>t.id===x.dataset.taskId);if(i>=0){x.textContent=(i+1)+'. '+(list[i].word||'Без слова');x.title=list[i].word||'Без слова'}})}
function updateTitle(){const title=$('projectTitle');if(title)title.textContent=project.settings.title||'Лингвистический анализ'}
function labelField(label,input,hint){const w=node('label',undefined,'field');w.append(node('span',label),input);if(hint)w.append(node('small',hint,'hint'));return w}
function inputVal(value,fn,opt={}){const i=node(opt.multiline?'textarea':'input');if(!opt.multiline)i.type=opt.type||'text';i.value=value??'';if(opt.placeholder)i.placeholder=opt.placeholder;if(opt.min!==undefined)i.min=opt.min;if(opt.max!==undefined)i.max=opt.max;if(opt.step)i.step=opt.step;if(opt.id)i.id=opt.id;if(opt.multiline)i.rows=opt.rows||3;i.oninput=()=>fn(i.type==='number'||i.type==='range'?Number(i.value):i.value);return i}
function selectVal(options,value,fn){const s=node('select');for(const opt of options){const a=Array.isArray(opt)?opt:[opt,opt];s.add(new Option(a[1],a[0]))}s.value=value??'';s.onchange=()=>fn(s.value);return s}
function card(title,description,parent){const c=node('section',undefined,'section-card');c.append(node('h3',title));if(description)c.append(node('p',description,'hint'));parent.append(c);return c}
function group(...children){const d=node('div',undefined,'field-row');d.append(...children);return d}
function textField(o,k,label,parent,opt={}){const i=inputVal(o[k],v=>{o[k]=v;changed();opt.after?.(v)},opt);parent.append(labelField(label,i,opt.hint));return i}
function selectField(o,k,label,parent,options){const s=selectVal(options,o[k],v=>{o[k]=v;changed();});parent.append(labelField(label,s));return s}
function toggle(o,k,label,parent){const w=node('label',undefined,'mode-toggle');const i=node('input');i.type='checkbox';i.checked=!!o[k];i.onchange=()=>{o[k]=i.checked;changed()};w.append(i,node('span',label));parent.append(w);return i}
function slider(o,k,label,parent,min,max,unit=''){const i=inputVal(o[k],v=>{o[k]=v;out.textContent=v+unit;changed()},{type:'range',min,max,step:1});const out=node('strong',String(o[k])+unit);const w=node('label',undefined,'field');w.append(group(node('span',label),out),i);parent.append(w)}
function showStatus(msg,err=false){$('draftStatus').textContent=msg;$('draftStatus').dataset.error=String(err)}
function setTab(t){tab=t;if(TYPES[t]){project.activeType=t;const ex=project.tasks.find(x=>x.type===t&&x.id===project.activeId)||project.tasks.find(x=>x.type===t);if(ex)project.activeId=ex.id;if(project.settings.playMode!=='all')project.settings.playMode=t;}$('previewScreen').value='task';render();changed()}
function createTask(type,word=''){const t=newTask(type);if(word){if(type==='phonetic')syncPhoneticWord(t,word);else t.word=word;}project.tasks.push(t);project.activeId=t.id;return t}
function selectTask(t){project.activeType=t.type;project.activeId=t.id;tab=t.type;render();changed()}
function bank(parent){const c=card('Банк заданий','Каждое слово имеет собственный ключ и уровень сложности.',parent);
 const list=node('div',undefined,'task-list');
 const filtered=project.tasks.filter(x=>x.type===tab);if(!filtered.length)list.append(node('p','Нет заданий. Добавьте первое слово.','hint'));
 filtered.forEach((t,i)=>{const row=node('div',undefined,'task-card');row.dataset.active=String(t.id===project.activeId);const name=btn((i+1)+'. '+(t.word||'Без слова'),()=>selectTask(t),'task-name');name.title=t.word||'Без слова';name.dataset.taskId=t.id;row.append(name);
 const move=d=>{const ix=project.tasks.indexOf(t),other=filtered[i+d];if(!other)return;const j=project.tasks.indexOf(other);[project.tasks[ix],project.tasks[j]]=[project.tasks[j],project.tasks[ix]];render();changed()};
 const up=btn('↑',()=>move(-1));up.disabled=i===0;up.title='Выше';const down=btn('↓',()=>move(1));down.disabled=i===filtered.length-1;down.title='Ниже';
 const dupe=btn('⧉',()=>{let x=clone(t);x.id=uid();project.tasks.splice(project.tasks.indexOf(t)+1,0,x);selectTask(x)});dupe.title='Дублировать';
 const del=btn('×',()=>{if(!confirm('Удалить это задание?'))return;project.tasks=project.tasks.filter(x=>x.id!==t.id);const next=project.tasks.find(x=>x.type===tab);project.activeId=next?.id||'';render();changed()},'mini danger');del.title='Удалить';row.append(up,down,dupe,del);list.append(row)});
 c.append(list,btn('+ Добавить слово',()=>{selectTask(createTask(tab))},'primary'));
 const details=node('details');details.append(node('summary','Добавить слова списком'));const bulk=inputVal('',()=>{},{multiline:true,placeholder:'Каждое слово с новой строки',rows:3});const b=btn('Добавить в банк',()=>{const words=bulk.value.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);if(!words.length)return;for(const w of words)createTask(tab,w);render();changed()});details.append(bulk,b,node('p','После добавления заполните ключи. Необработанные задания не попадут в экспорт.','hint'));c.append(details);
}
function rowActions(rows,index,box,rerender,allowMove=true){if(allowMove){const move=d=>{const j=index+d;if(j<0||j>=rows.length)return;[rows[index],rows[j]]=[rows[j],rows[index]];rerender();changed()};const up=btn('↑',()=>move(-1));up.disabled=index===0;const down=btn('↓',()=>move(1));down.disabled=index===rows.length-1;box.append(up,down)}const del=btn('×',()=>{rows.splice(index,1);rerender();changed()},'mini danger');del.title='Удалить строку';box.append(del)}
function phonetic(t,parent){const c=card('Слово и ударение','Буквы создаются из слова; звуки и характеристики задаёт учитель.',parent);
 const word=inputVal(t.word,v=>{syncPhoneticWord(t,v);sylInput.value=t.syl;renderRows();refreshPhCounts();changed()},{id:'ph_word'});
 c.append(labelField('Слово',word),labelField('Контекст (необязательно)',inputVal(t.context,v=>{t.context=v;changed()})));
 const sylInput=textField(t,'syl','Слоги (варианты через |)',c,{hint:'Например: ёл-ка, 2 слога | ёл-ка. Разные варианты записи можно задать отдельно.'});
 const stress=()=>{const v=[...t.word].filter(x=>/[аеёиоуыэюя]/iu.test(x)).length;return [['0','Не проверять ударение'],...Array.from({length:v},(_,i)=>[String(i+1),'Слог '+(i+1)])]};
 let stressSel=selectVal(stress(),String(t.stress||0),v=>{t.stress=Number(v);changed()});c.append(labelField('Ударный слог',stressSel));
 selectField(t,'phMode','Характеристика звука',c,[['text','Самостоятельный ввод'],['choice','Выбор признаков']]);
 const rowsCard=card('Буквы, звуки, признаки','Пустая буква продолжает предыдущую (второй звук); пустой звук — буква без звука. Для альтернатив используйте |.',parent);
 const rowsRoot=node('div');rowsCard.append(rowsRoot);
 const counts=card('Количество','По умолчанию пересчитывается при изменении слова или строк.',parent);
 const count1=inputVal(t.letters,v=>{t.letters=v;changed()},{type:'number',min:0,id:'ph_letters'}),count2=inputVal(t.sounds,v=>{t.sounds=v;changed()},{type:'number',min:0,id:'ph_sounds'});counts.append(group(labelField('Буквы',count1),labelField('Звуки',count2)));
 function refreshPhCounts(){count1.value=t.letters;count2.value=t.sounds;const old=String(t.stress||0);stressSel.replaceChildren();for(const a of stress())stressSel.add(new Option(a[1],a[0]));stressSel.value=old;if(!stressSel.value){t.stress=0;stressSel.value='0'}}
 function recount(){t.letters=[...t.word].filter(x=>/\p{L}/u.test(x)).length;t.sounds=t.rows.filter(x=>String(x.s||'').trim()).length;refreshPhCounts()}
 function renderRows(){rowsRoot.replaceChildren();t.rows.forEach((r,i)=>{
   const row=node('div',undefined,'section-card row-item');const h=node('div',undefined,'action-row');h.append(node('strong','Строка '+(i+1)));const rr=()=>{recount();renderRows()};rowActions(t.rows,i,h,rr);row.append(h);
   const l=inputVal(r.l,v=>{r.l=v;recount();changed()},{placeholder:'ё'});const s=inputVal(r.s,v=>{r.s=v;recount();changed()},{placeholder:"й'"});row.append(group(labelField('Буква',l),labelField('Звук / пусто',s)));
   row.append(labelField('Характеристика (варианты через |)',inputVal(r.c,v=>{r.c=v;changed()},{placeholder:'согласный, звонкий непарный, мягкий непарный'})));
   const add=btn('+ Второй звук',()=>{t.rows.splice(i+1,0,{l:'',s:'',c:''});recount();renderRows();changed()});row.append(add);rowsRoot.append(row)
 });}
 renderRows();rowsCard.append(btn('+ Строка',()=>{t.rows.push({l:'',s:'',c:''});renderRows();changed()}));
}
function morphemic(t,parent){const c=card('Строение слова','Составьте правильный разбор. В свободном режиме ученик сам выделяет границы морфем.',parent);
 textField(t,'word','Слово',c,{id:'mo_word'});textField(t,'context','Контекст (необязательно)',c);selectField(t,'moMode','Сложность',c,[['guided','Готовые части: назначить тип'],['free','Самостоятельно выделить морфемы']]);
 const root=node('div');c.append(root);
 function rows(){root.replaceChildren();t.rows.forEach((r,i)=>{const row=node('div',undefined,'section-card row-item');const h=node('div',undefined,'action-row');h.append(node('strong','Морфема '+(i+1)));rowActions(t.rows,i,h,rows);row.append(h);const p=inputVal(r.p,v=>{r.p=v;changed()},{placeholder:'часть слова'});const s=selectVal(Object.entries(MORPHS),r.t,v=>{r.t=v;if(v==='zero'){r.p='';r.s=false;rows()}else p.disabled=false;changed()});p.disabled=r.t==='zero';row.append(group(labelField('Часть слова',p),labelField('Тип',s)));toggle(r,'s','Входит в основу',row);root.append(row)})}
 rows();c.append(btn('+ Морфема',()=>{t.rows.push({p:'',t:'root',s:true});rows();changed()}),btn('Собрать слово из морфем',()=>{t.word=t.rows.map(r=>r.p).join('');render();changed()}));
}
function morphology(t,parent){const c=card('Слово в контексте','Контекст помогает исключить неоднозначные признаки.',parent);
 textField(t,'word','Слово',c,{id:'ml_word'});textField(t,'context','Предложение или словосочетание',c,{multiline:true});
 const posInput=textField(t,'pos','Часть речи',c,{hint:'Допустимые варианты через |.'});const bankSelector=selectVal([['','Выберите часть речи'],...Object.keys(POSBANK)],'',v=>{if(!v)return;t.pos=v;posInput.value=v;fillBank();changed()});c.append(labelField('Шаблон части речи',bankSelector));textField(t,'base','Начальная форма',c);
 const constInput=textField(t,'const','Постоянные признаки (через запятую)',c,{multiline:true,hint:'Варианты одного признака через |.'});
 const nonconstInput=textField(t,'nonconst','Непостоянные признаки (через запятую)',c,{multiline:true});
 textField(t,'role','Синтаксическая роль',c);const fakeInput=textField(t,'fake','Лишние варианты (через запятую)',c,{multiline:true});
 const kit=card('Библиотека грамматических признаков','Выберите поле, затем нажмите нужный признак. Можно редактировать текст вручную.',parent);
 const dest=selectVal([['const','Постоянные'],['nonconst','Непостоянные'],['fake','Лишние варианты']],'nonconst',()=>{});kit.append(dest);const tags=node('div',undefined,'grammar-tags');kit.append(tags);
 function fillBank(){tags.replaceChildren();const source=POSBANK[t.pos.toLowerCase().trim()]||[...new Set(Object.values(POSBANK).flat())];for(const v of source)tags.append(btn(v,()=>{const k=dest.value,items=t[k].split(',').map(x=>x.trim()).filter(Boolean);if(!items.includes(v))items.push(v);t[k]=items.join(', ');({const:constInput,nonconst:nonconstInput,fake:fakeInput})[k].value=t[k];changed()},'chip'))}
 posInput.addEventListener('change',fillBank);fillBank();
}
function renderTask(parent){bank(parent);const t=active();if(!t)return;if(t.type==='phonetic')phonetic(t,parent);else if(t.type==='morphemic')morphemic(t,parent);else morphology(t,parent);const c=card('Пояснение','Будет показано согласно правилам обратной связи.',parent);textField(t,'explanation','Пояснение к разбору',c,{multiline:true})}
function rules(parent){const s=project.settings;const c=card('Режим прохождения','Выберите один вид разбора или все три в общей игре. Банк и ключи не удаляются.',parent);selectField(s,'playMode','Что включить в игру',c,[['all','Все три вида разбора'],...Object.entries(TYPES)]);
 const r=card('Сложность и прогресс','Ноль жизней означает отсутствие ограничения. Ноль секунд — без таймера.',parent);
 r.append(group(labelField('Жизни',inputVal(s.lives,v=>{s.lives=Math.max(0,Math.min(99,Math.trunc(v)));changed()},{type:'number',min:0,max:99})),labelField('Таймер (сек.)',inputVal(s.timer,v=>{s.timer=Math.max(0,Math.min(86400,Math.trunc(v)));changed()},{type:'number',min:0,max:86400}))));
 r.append(labelField('Баллы за верный разбор',inputVal(s.points,v=>{s.points=Math.max(0,Math.min(10000,Math.trunc(v)));changed()},{type:'number',min:0,max:10000})));
 toggle(s,'shuffle','Перемешать задания',r);toggle(s,'showProgress','Показывать прогресс и баллы',r);
 const f=card('При неверном ответе','Ученик получает возможность исправить разбор. При исчерпании жизней — экран поражения.',parent);selectField(s,'feedback','Обратная связь',f,[['retry','Сообщить об ошибке, повторить'],['highlight','Подсветить ошибки'],['reveal','Показать правильный разбор']]);
}
async function imageData(file){if(!file||!/^image\/(png|jpeg|webp|gif)$/.test(file.type))throw Error('Выберите PNG, JPEG, WebP или GIF.');if(file.size>35*1024*1024)throw Error('Файл слишком большой (максимум 35 МБ).');
 const raw=await new Promise((ok,no)=>{const reader=new FileReader();reader.onload=()=>ok(reader.result);reader.onerror=no;reader.readAsDataURL(file)});
 const im=await new Promise((ok,no)=>{const x=new Image();x.onload=()=>ok(x);x.onerror=()=>no(Error('Не удалось открыть изображение.'));x.src=raw});
 // Preserve GIF/APNG/animated WebP as uploaded. Optimize static media only.
 let animated=file.type==='image/gif';
 if(!animated&&(file.type==='image/png'||file.type==='image/webp')){
   const bytes=new Uint8Array(await file.arrayBuffer());let off=file.type==='image/png'?8:12;
   while(off+8<=bytes.length){const dv=new DataView(bytes.buffer,off),png=file.type==='image/png';
      const type=String.fromCharCode(...bytes.slice(off+(png?4:0),off+(png?8:4)));
      if(type==='acTL'||type==='ANIM'||type==='ANMF'){animated=true;break}
      const len=png?dv.getUint32(0,false):dv.getUint32(4,true);if(len>bytes.length)break;
      off+=png?12+len:8+len+(len%2);
   }
 }
 if(!animated&&(file.size>300000||im.width>1920||im.height>1920)){
   const can=document.createElement('canvas'),scale=Math.min(1,1920/Math.max(im.width,im.height));
   can.width=Math.max(1,Math.round(im.width*scale));can.height=Math.max(1,Math.round(im.height*scale));
   can.getContext('2d').drawImage(im,0,0,can.width,can.height);
   const v=can.toDataURL(file.type==='image/jpeg'?'image/jpeg':'image/webp',.94);
   if(v.startsWith('data:image/')&&v.length<raw.length)return v
 }
 if(raw.length>16000000)throw Error('Изображение слишком большое для проекта. Уменьшите файл, сохраняя анимацию.');return raw}
function media(key,label,parent){const s=project.settings;const w=node('div',undefined,'upload-row');w.append(node('strong',label));const img=node('img');img.alt=label;img.hidden=!s[key];if(s[key])img.src=s[key];const i=node('input');i.type='file';i.accept='image/png,image/jpeg,image/webp,image/gif';i.onchange=async()=>{if(!i.files[0])return;try{const data=await imageData(i.files[0]);s[key]=data;render();changed()}catch(e){alert(e.message)}finally{i.value=''}};w.append(img,i,btn('Удалить изображение',()=>{s[key]='';render();changed()},'mini danger'));parent.append(w)}
function design(parent){const s=project.settings;const c=card('Палитра игры','Изменения относятся к игре, а не к внешнему виду редактора.',parent);const colors={bg:'Фон',gold:'Основной цвет',inner:'Внутренний фон',dim:'Приглушённый цвет',text:'Текст',border:'Границы',hover:'Выделение'};for(const [k,l] of Object.entries(colors))c.append(labelField(l,inputVal(s[k],v=>{s[k]=v;changed()},{type:'color',id:'clr_'+k})));
 const presets=node('div',undefined,'action-row');for(const [name,vals] of [['Классика',['#112119','#d4b572','#0b1511','#9a8451','#d1dad6','#233b2d','#f3d48d']],['Море',['#e8f4fd','#246c9d','#ffffff','#517d98','#15364b','#b0d1e6','#1979b6']],['Карамель',['#fff5df','#a65325','#ffffff','#80572d','#4b2c18','#d9b382','#e0833c']]])presets.append(btn(name,()=>{Object.keys(colors).forEach((k,i)=>s[k]=vals[i]);render();changed()},'chip'));c.append(presets);
 const buttons=card('Кнопки «Сбросить», «Проверить» и «Играть»','Настройте фон и надпись каждой кнопки отдельно. Если не выбраны свои цвета, используется общая палитра.',parent);
 for(const [name,keys] of [['Сбросить',[['resetBg','Фон кнопки','inner'],['resetText','Цвет надписи','gold']]],['Проверить',[['checkBg','Фон кнопки','gold'],['checkText','Цвет надписи','inner']]],['Играть',[['playBg','Фон кнопки','gold'],['playText','Цвет надписи','inner']]]]){
   buttons.append(node('h4',name));buttons.append(group(...keys.map(([k,label,base])=>labelField(label,inputVal(s[k]||s[base],v=>{s[k]=v;changed()},{type:'color',id:'clr_'+k})))));
 }
 buttons.append(btn('Вернуть цвета общей палитры',()=>{for(const k of ['resetBg','resetText','checkBg','checkText','playBg','playText'])s[k]='';render();changed()}));
 const t=card('Шрифт и размеры','Настройте читабельность на интерактивной доске и телефоне.',parent);selectField(s,'font','Шрифт',t,[['Georgia, serif','Georgia'],['Arial, sans-serif','Arial'],['Verdana, sans-serif','Verdana'],['Trebuchet MS, sans-serif','Trebuchet'],['Comic Sans MS, cursive','Comic Sans'],['system-ui, sans-serif','Системный']]);slider(s,'size','Текст',t,12,32,' px');slider(s,'wordSize','Слово',t,16,56,' px');slider(s,'buttonSize','Кнопки',t,10,28,' px');const m=card('Сцена','Загрузите фон и персонажа отдельно.',parent);media('bgImage','Фон игры',m);media('heroImage','Персонаж на игровом поле',m)}
function screens(parent){const s=project.settings;const c=card('Титульный экран','Можно начать сразу с задания.',parent);toggle(s,'titleEnabled','Показывать титульный экран',c);textField(s,'title','Название игры',c);textField(s,'description','Правила и предыстория',c,{multiline:true});media('titleImage','Изображение титульного экрана',c);
 const f=card('Экраны результатов','Настраиваются независимо друг от друга.',parent);toggle(s,'finalEnabled','Показывать финальные экраны',f);textField(s,'winTitle','Заголовок победы',f);textField(s,'winText','Текст победы',f,{multiline:true});media('winImage','Картинка победы',f);textField(s,'loseTitle','Заголовок поражения',f);textField(s,'loseText','Текст поражения',f,{multiline:true});media('loseImage','Картинка поражения',f)}
function renderValidation(){const root=$('validation');const issues=validateProject(project);root.replaceChildren();root.dataset.error=String(issues.length>0);if(issues.length){const d=node('details');d.append(node('summary','⚠ До экспорта: '+issues.length+' замечаний'));const ul=node('ul');for(const s of issues)ul.append(node('li',s));d.append(ul);root.append(d)}else root.append(node('span','✓ Задания готовы к экспорту'))}
function updateModeBar(){const m=$('modeBar');if(m){const n=project.tasks.filter(t=>project.settings.playMode==='all'||t.type===project.settings.playMode).length;const suffix=n%100>=11&&n%100<=14?'заданий':n%10===1?'задание':n%10>=2&&n%10<=4?'задания':'заданий';m.replaceChildren(node('span','Экспорт: '+(project.settings.playMode==='all'?'все разборы':TYPES[project.settings.playMode]),'chip'),node('span',n+' '+suffix,'chip'))}}
function render(){const root=$('settingsPanel');root.replaceChildren();document.querySelectorAll('[data-tab]').forEach(x=>{x.classList.toggle('active',x.dataset.tab===tab);x.setAttribute('aria-selected',String(x.dataset.tab===tab))});if(TYPES[tab])renderTask(root);else if(tab==='rules')rules(root);else if(tab==='design')design(root);else screens(root);updateModeBar();
 $('compactCode').textContent=compact?'Вернуть обычный код':'Облегчить код';$('compactCode').setAttribute('aria-pressed',String(compact));updateTitle();renderValidation()}
function refreshPreview(){clearTimeout(previewTimer);const screen=$('previewScreen').value;let id=screen==='test'?null:active()?.id||project.tasks[0]?.id||null;try{$('gamePreview').srcdoc=buildGame(project,false,id,screen==='test'?'task':screen)}catch(e){$('gamePreview').srcdoc='<p>Заполните задание для предпросмотра.</p>';console.error(e)}}
function changed(){if(restoring)return;project.compactCode=compact;project.settings.compactCode=compact;renderValidation();updateTitle();updateBankLabels();updateModeBar();clearTimeout(previewTimer);previewTimer=setTimeout(refreshPreview,180);saveDraft()}
function openDB(){if(!globalThis.indexedDB)return Promise.reject(Error('Нет IndexedDB'));if(!dbPromise)dbPromise=new Promise((ok,no)=>{const r=indexedDB.open('linguistic-analysis-projects',1);r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains('drafts'))r.result.createObjectStore('drafts')};r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);r.onblocked=()=>no(Error('Хранилище заблокировано'))});return dbPromise}
async function writeDraft(record){const db=await openDB();await new Promise((ok,no)=>{const tx=db.transaction('drafts','readwrite');tx.objectStore('drafts').put(record,'active');tx.oncomplete=ok;tx.onerror=()=>no(tx.error);tx.onabort=()=>no(tx.error||Error())})}
async function findDraft(){let a,b;try{a=JSON.parse(localStorage.getItem(DRAFT)||'null')}catch{}try{const db=await openDB();b=await new Promise((ok,no)=>{const r=db.transaction('drafts','readonly').objectStore('drafts').get('active');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})}catch{}for(const v of [a,b].filter(Boolean).sort((a,b)=>(b.stamp||0)-(a.stamp||0))){try{return normalizeProject(v.project)}catch{}}return null}
function saveDraft(){if(restoring)return;const n=stamp=Math.max(Date.now(),stamp+1),rec={stamp:n,project:clone(project)};let local=false;try{localStorage.setItem(DRAFT,JSON.stringify(rec));local=true}catch{}showStatus(local?'● Черновик сохранён':'Сохраняем черновик…');writeDraft(rec).then(()=>{if(n===stamp)showStatus('● Черновик сохранён')}).catch(()=>{if(n===stamp&&!local)showStatus('⚠ Не удалось сохранить автоматически. Скачайте проект.',true)})}
function useProject(p){project=p;compact=!!p.compactCode;tab=p.activeType||'phonetic';$('previewScreen').value='task';render();refreshPreview();saveDraft()}
function download(name,data,type){const url=URL.createObjectURL(new Blob([data],{type}));const a=node('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000)}
function basename(){return (project.settings.title||'Лингвистический анализ').replace(/[\\/:*?"<>|]/g,'-').slice(0,80)}
function checkExport(){const issues=validateProject(project);if(issues.length){alert('Нельзя экспортировать незаполненный проект:\n'+issues.slice(0,10).join('\n'));return false}return true}
function embed(html){return '<iframe title="Лингвистический анализ" style="display:block;width:100%;height:100%;min-height:290px;border:0;background:transparent" width="100%" height="650" sandbox="allow-scripts" srcdoc="'+html.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;')+'"></iframe>'}
function generated(){return embed(buildGame(project,compact,null,'task'))}
function sizeText(){try{return Math.round(new Blob([generated()]).size/1024)+' КБ'}catch{return '—'}}
async function copyCode(){if(!checkExport())return;const code=generated();let ok=false;try{await navigator.clipboard.writeText(code);ok=true}catch{}if(!ok){const a=node('textarea');a.value=code;a.style.position='fixed';a.style.top='0';a.style.left='0';document.body.append(a);a.select();try{ok=document.execCommand('copy')===true}catch{}a.remove()}if(ok){showStatus('✓ Код скопирован · '+sizeText());return}const dialog=node('dialog');const ta=node('textarea');ta.value=code;ta.rows=8;dialog.append(node('h3','Копирование запрещено браузером'),node('p','Выделите код и скопируйте вручную.'),ta,btn('Закрыть',()=>{dialog.close();dialog.remove()}));document.body.append(dialog);dialog.showModal();ta.select();showStatus('Код не скопирован автоматически',true)}
document.querySelectorAll('[data-tab]').forEach(x=>x.onclick=()=>setTab(x.dataset.tab));
$('newProject').onclick=()=>{if(confirm('Создать новый проект? Сначала скачайте текущий, если он ещё нужен.'))useProject(defaultProject())};
$('loadProject').onclick=()=>$('fileProject').click();
$('fileProject').onchange=async()=>{const f=$('fileProject').files[0];if(!f)return;try{const p=normalizeProject(JSON.parse(await f.text()));if(confirm('Открыть файл вместо текущего черновика?'))useProject(p)}catch(e){alert('Не удалось открыть проект: '+e.message)}finally{$('fileProject').value=''}};
$('saveProject').onclick=()=>{project.compactCode=compact;project.settings.compactCode=compact;download(basename()+'.analysis.json',JSON.stringify(project,null,2),'application/json');showStatus('✓ Файл проекта сохранён')};
$('downloadHtml').onclick=()=>{if(checkExport())download(basename()+'.html',buildGame(project,compact,null,'task'),'text/html')};
$('compactCode').onclick=()=>{compact=!compact;project.compactCode=compact;project.settings.compactCode=compact;render();saveDraft();showStatus((compact?'Облегчённый код: ':'Обычный код: ')+sizeText())};
$('copyCode').onclick=copyCode;
$('previewSize').onchange=()=>{const v=$('previewSize').value;$('previewHost').dataset.size=v;$('gamePreview').dataset.device=v};
$('previewScreen').onchange=refreshPreview;$('previewRefresh').onclick=refreshPreview;
window.addEventListener('pagehide',saveDraft);
(async()=>{showStatus('Загружаем черновик…');try{const p=await findDraft();if(p){project=p;compact=!!p.compactCode;tab=p.activeType||'phonetic'}}finally{restoring=false;render();refreshPreview();showStatus('● Черновик готов')}})();
