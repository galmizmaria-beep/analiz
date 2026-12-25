/* Автономный игровой модуль «Разбор слова». */
function buildGame(project,compact=false,previewTaskId=null,previewScreen='task'){
 const css=`
 :root{--bg:#112119;--gold:#d4b572;--inner:#0c1a13;--dim:#a18d62;--text:#f2ecdc;--border:#375446;--hover:#f8deb0;--size:15px;--word:26px;--btn:14px;--ok:#8ee9a5;--bad:#ff9a9a;--pad:clamp(7px,1.3vw,16px);color-scheme:dark}
 *,*::before,*::after{box-sizing:border-box}html{margin:0;min-height:100%;overflow-x:hidden;overflow-y:auto;scrollbar-width:thin}body{margin:0;min-height:100vh;min-height:100dvh;background:var(--bg) center/cover no-repeat fixed;color:var(--text);font:var(--size)/1.4 Georgia,serif}
 [hidden]{display:none!important}button,input,select{font:inherit;color:inherit;max-width:100%}button{cursor:pointer;touch-action:manipulation}button:disabled,input:disabled,select:disabled{opacity:.55;cursor:default}button:focus-visible,input:focus-visible,select:focus-visible{outline:2px solid var(--gold);outline-offset:3px}
 #app{width:100%;min-height:100vh;min-height:100dvh;padding:var(--pad);display:flex;flex-direction:column;gap:10px}
 .game{display:flex;flex-direction:column;gap:10px;flex:1;min-width:0}
 .topbar,.footer,.task-card,.hero{background:color-mix(in srgb,var(--bg) 94%,transparent);border:1px solid var(--border);border-radius:13px;padding:10px;box-shadow:0 6px 16px #0002}
 .topbar{display:flex;align-items:center;justify-content:space-between;gap:7px;flex-wrap:wrap}
 .nav,.status-strip,.controls,.mini-controls{display:flex;align-items:center;flex-wrap:wrap;gap:7px}
 .page-count{font-weight:750;color:var(--gold);white-space:nowrap}.chip{font-size:.77em;border:1px solid var(--border);background:var(--inner);padding:4px 8px;border-radius:20px;white-space:nowrap}
 .track{display:inline-block;width:42px;height:7px;background:var(--border);border-radius:10px;overflow:hidden}.track span{display:block;width:0;height:100%;background:var(--gold)}
 .hero{display:flex;align-items:center;justify-content:center;gap:12px;padding:7px}.hero img{max-width:100%;max-height:90px;object-fit:contain}
 .task-card{flex:1;min-width:0;display:flex;flex-direction:column;align-items:stretch;gap:9px;padding:clamp(10px,1.5vw,19px)}
 .task-body{width:100%;max-width:820px;margin:0 auto;min-width:0;display:flex;flex-direction:column;align-items:stretch;gap:9px}
 .task-head{text-align:center}.task-head h2{color:var(--gold);font-size:clamp(16px,1.16em,26px);font-weight:750;text-transform:uppercase;letter-spacing:.045em;margin:0 0 4px;line-height:1.3}.word-title{font-size:var(--word);font-weight:800;text-align:center;color:var(--hover);margin:0;overflow-wrap:anywhere;white-space:pre-wrap;line-height:1.3}
 .context{color:var(--text);border-left:3px solid var(--dim);padding:6px 10px;background:var(--inner);border-radius:4px;white-space:pre-wrap;overflow-wrap:anywhere}
 .hint{font-size:.79em;line-height:1.4;color:var(--dim);text-align:center;overflow-wrap:anywhere}
 input,select{border:1px solid var(--border);border-radius:7px;background:var(--inner);padding:7px 8px;min-width:0;color:var(--text);font-size:var(--size)}
 input::placeholder{color:var(--dim);opacity:.85}select option{background:var(--inner);color:var(--text)}
 .btn,.minor,.kb-btn,.stress-btn,.m-tool,.tag,.letter-btn,.boundary-btn{border:1px solid var(--gold);border-radius:8px;color:var(--gold);background:var(--inner);padding:7px 10px;line-height:1.3;font-size:var(--btn);font-weight:700;overflow-wrap:anywhere}
 .btn{background:var(--gold);color:var(--inner);flex:1 1 125px;padding:10px 12px}.btn:hover:not(:disabled){background:var(--hover)}.minor:hover:not(:disabled),.m-tool:hover,.kb-btn:hover,.tag:hover,.stress-btn:hover{color:var(--hover);border-color:var(--hover)}
 #resetBtn{background:var(--reset-bg,var(--inner));color:var(--reset-text,var(--gold));border-color:var(--reset-bg,var(--gold))}
 #resetBtn:hover:not(:disabled){background:var(--reset-bg,var(--inner));color:var(--reset-text,var(--hover));border-color:var(--reset-bg,var(--hover))}
 #checkBtn{background:var(--check-bg,var(--gold));color:var(--check-text,var(--inner));border-color:var(--check-bg,var(--gold))}
 #checkBtn:hover:not(:disabled){background:var(--check-bg,var(--hover));color:var(--check-text,var(--inner));border-color:var(--check-bg,var(--gold))}
 #playBtn{background:var(--play-bg,var(--gold));color:var(--play-text,var(--inner));border-color:var(--play-bg,var(--gold))}
 #playBtn:hover:not(:disabled){background:var(--play-bg,var(--hover));color:var(--play-text,var(--inner));border-color:var(--play-bg,var(--gold))}

 .footer{display:flex;flex-direction:column;gap:7px;flex:0 0 auto}.controls{justify-content:center}.footer .controls{width:100%}.footer .minor{flex:0 1 auto}
 .msg{font-weight:750;text-align:center;white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.4}.ok{color:var(--ok)!important}.bad{color:var(--bad)!important}
 .explanation{border-left:3px solid var(--gold);background:var(--inner);border-radius:4px;padding:7px;white-space:pre-wrap;overflow-wrap:anywhere;font-size:.85em}
 .correct{border-color:#69d897!important;background:#124b38!important;color:#f2fff5!important}.wrong{border-color:#ee8390!important;background:#492630!important;color:#fff3f4!important}
 .answer-note{font-size:.76em;white-space:pre-wrap;color:var(--ok);overflow-wrap:anywhere;text-align:left}
 .ph-summary{display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:8px}
 .ph-summary label{display:flex;gap:5px;align-items:center;flex-wrap:wrap;font-weight:650;font-size:.9em;color:var(--gold)}
 .ph-summary #ph_syl{width:min(280px,100%)}.ph-summary input[type=number]{width:75px}
 .stress-zone{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:4px}.stress-btn{padding:3px 7px;font-size:calc(var(--word)*.72);min-width:30px}
 .stress-btn.active,.m-tool.active,.tag.selected{background:var(--gold);color:var(--inner);box-shadow:0 0 0 2px var(--dim)}
 .kb{display:flex;flex-wrap:wrap;gap:4px;justify-content:center;background:var(--inner);border:1px solid var(--border);padding:7px;border-radius:9px}
 .kb-btn{padding:4px 6px;min-width:28px;font-size:clamp(11px,var(--btn),17px);font-weight:750}
 .ph-rows{display:flex;flex-direction:column;gap:7px}.ph-row{display:grid;grid-template-columns:30px minmax(72px,115px) minmax(0,1fr);align-items:start;gap:7px}
 .ph-l{padding-top:7px;color:var(--gold);font-size:calc(var(--word)*.74);text-align:center;font-weight:800}.ph-s{width:100%;text-align:center}.ph-c{width:100%}
 .ph-cell{min-width:0;display:flex;flex-direction:column;gap:4px}
 .m-tools{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:5px}
 .m-tool{padding:6px 8px;font-size:clamp(11px,var(--btn),17px)}
 .morph-zone{padding:32px 5px 20px;display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:14px 0;background:var(--inner);border:1px solid var(--border);border-radius:10px;min-height:98px}
 .m-part{border:1px solid transparent;position:relative;background:transparent;color:var(--text);font-size:var(--word);font-weight:800;line-height:1.4;padding:0 2px 14px;min-width:18px;white-space:normal;overflow-wrap:anywhere}
 .m-part:hover{background:#ffffff0b;border-color:var(--dim)}
 .m-part.zero-part{color:var(--dim);padding-left:4px;padding-right:4px}
 .m-svg-top{position:absolute;top:-25px;left:0;width:100%;height:25px;pointer-events:none;overflow:visible}
 .m-svg-ending{position:absolute;top:0;left:0;width:100%;height:calc(100% - 13px);pointer-events:none;overflow:visible}
 .m-svg-stem{position:absolute;bottom:0;left:0;width:100%;height:12px;pointer-events:none;overflow:visible}
 .m-part svg path,.m-part svg rect,.m-part svg circle{stroke:var(--gold);stroke-width:2;fill:none;vector-effect:non-scaling-stroke}
 .part-label{position:absolute;bottom:-16px;left:50%;transform:translateX(-50%);white-space:nowrap;font-size:9px;color:var(--dim);font-weight:650}
 .letters-strip{display:flex;align-items:center;flex-wrap:wrap;justify-content:center;gap:3px;min-width:0}
 .letter-btn{min-width:27px;font-size:calc(var(--word)*.8);padding:4px 6px}.letter-btn.range-active{background:var(--gold);color:var(--inner)}
 .boundary-btn{font-size:13px;padding:2px 4px;border:1px dashed var(--dim);min-width:17px;color:var(--dim)}.boundary-btn.active{background:var(--gold);border-style:solid;color:var(--inner)}
 .zero-select{font-size:12px;max-width:180px;padding:5px 7px}
 .tag-bank,.drop-zone{border:1px dashed var(--dim);border-radius:9px;min-height:40px;padding:7px;display:flex;align-items:center;flex-wrap:wrap;gap:5px;background:var(--inner)}
 .tag-bank{justify-content:center}.tag{touch-action:none;font-size:clamp(11px,var(--btn),16px);border-radius:20px;padding:5px 9px;user-select:none;max-width:100%;white-space:normal}
 .tag.correct,.tag.wrong{border-width:2px}
 .drop-zone{cursor:pointer;align-content:center}.drop-zone.drag-over,.tag-bank.drag-over{outline:2px solid var(--gold);outline-offset:-1px}
 .dz-title{font-size:.72em;letter-spacing:.045em;text-transform:uppercase;font-weight:800;color:var(--dim);flex:1 0 100%}
 .drag-clone{position:fixed;z-index:10000;pointer-events:none;transform:translate(-50%,-50%);background:var(--gold);color:var(--inner);border-radius:20px;padding:5px 9px;font-weight:750;font-size:13px;box-shadow:0 6px 15px #0007;max-width:220px}
 .result-screen{min-height:calc(100vh - 2*var(--pad));min-height:calc(100dvh - 2*var(--pad));border:1px solid var(--border);border-radius:16px;background:color-mix(in srgb,var(--bg) 91%,transparent);padding:clamp(12px,4vw,48px);display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;gap:clamp(8px,2vh,18px)}
 .result-screen h1{font-size:clamp(22px,6vw,48px);line-height:1.16;margin:0;color:var(--gold);overflow-wrap:anywhere}.result-image{max-height:45vh;max-width:100%;object-fit:contain}
 .result-copy{max-width:800px;font-size:var(--size);white-space:pre-wrap;overflow-wrap:anywhere}.score{font-weight:850;font-size:clamp(22px,5vw,40px);color:var(--hover)}.result-screen .btn{flex:0 0 auto;width:min(100%,320px)}
 @media(min-width:640px) and (min-height:380px){#gameScreen{height:calc(100vh - 2*var(--pad));height:calc(100dvh - 2*var(--pad));flex:0 0 auto;min-height:0}.topbar,.hero,.footer{flex-shrink:0}.task-card{min-height:0;flex:1 1 0;overflow-y:auto;overflow-x:hidden;scrollbar-width:thin}.task-card .task-body{flex-shrink:0}.footer .explanation{max-height:72px;overflow:auto}}
 @media(max-width:639px){#app,.game{gap:7px}.task-card{padding:9px}.topbar,.footer{padding:7px}.ph-row{grid-template-columns:25px minmax(57px,78px) minmax(0,1fr);gap:4px}.ph-c,.ph-s{padding:5px 4px;font-size:clamp(11px,var(--size),17px)}.kb-btn{min-width:25px;padding:4px}.status-strip{gap:4px}}
 @media(prefers-reduced-motion:reduce){*{scroll-behavior:auto!important;transition:none!important}}
 `;
 const markup=`
 <main id="app">
 <section id="titleScreen" class="result-screen" hidden><img id="titleImage" class="result-image" alt="" hidden><h1 id="gameTitle"></h1><div id="gameDescription" class="result-copy"></div><button id="playBtn" type="button" class="btn">Играть</button></section>
 <section id="gameScreen" class="game">
  <header class="topbar"><nav class="nav" aria-label="Задания"><button id="prev" class="minor" type="button">← Назад</button><span id="pageCount" class="page-count"></span><button id="next" class="minor" type="button">Вперёд →</button></nav><div class="status-strip"><div id="progressWrap" class="chip"><span id="progressText"></span> <span class="track"><span id="progressFill"></span></span></div><div id="pointsWrap" class="chip">Баллы: <span id="pointsText">0</span></div><div id="livesWrap" class="chip" hidden>❤ <span id="livesText"></span></div><div id="timerWrap" class="chip" hidden>⏱ <span id="timerText"></span></div></div></header>
  <div id="hero" class="hero" hidden><img id="heroImage" alt=""></div>
  <section id="taskCard" class="task-card"><div class="task-body"><div class="task-head"><h2 id="taskType"></h2><p class="word-title" id="wordTitle"></p></div><div id="context" class="context" hidden></div><div id="taskBody"></div></div></section>
  <section class="footer"><div id="msg" class="msg" role="status" aria-live="polite"></div><div id="explanation" class="explanation" hidden></div><div class="controls"><button id="resetBtn" class="minor" type="button">Сбросить</button><button id="checkBtn" class="btn" type="button">Проверить</button><button id="finishBtn" class="btn" type="button" hidden>Результаты</button><button id="restartInline" class="minor" type="button" hidden>Начать заново</button></div></section>
 </section>
 <section id="winScreen" class="result-screen" hidden><img id="winImage" class="result-image" alt="" hidden><h1 id="winTitle"></h1><div id="winText" class="result-copy"></div><div id="scoreWin" class="score"></div><button id="winReplay" type="button" class="btn">Играть снова</button></section>
 <section id="loseScreen" class="result-screen" hidden><img id="loseImage" class="result-image" alt="" hidden><h1 id="loseTitle"></h1><div id="loseText" class="result-copy"></div><div id="scoreLose" class="score"></div><div id="loseReason" class="result-copy"></div><button id="loseReplay" type="button" class="btn">Попробовать ещё раз</button></section>
 </main>`;
 const mode=project.settings?.playMode||'all';
 const wireProject=previewTaskId==null?{...project,tasks:(project.tasks||[]).filter(t=>mode==='all'||mode===t.type),settings:{...project.settings,...(!project.settings?.titleEnabled?{titleImage:''}:{}),...(project.settings?.finalEnabled===false?{winImage:'',loseImage:''}:{})}}:project;
 const validation=typeof validateTask==='function'?Object.fromEntries((wireProject.tasks||[]).map(t=>[t.id,validateTask(t)])):null;
 const wire=JSON.stringify({project:wireProject,previewTaskId,previewScreen,validation}).replace(/</g,'\\u003c').replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029');
 const code=analysisPlayerRuntime.toString();
 const runtime=compact?code.split('\n').filter(l=>l.trim()&&!l.trim().startsWith('//')).map(l=>l.trim()).join('\n'):code;
 const style=compact?css.replace(/\s+/g,' ').replace(/\s*([{}:;,])\s*/g,'$1').trim():css;
 const html=compact?markup.replace(/>\s+</g,'><').trim():markup;
 const documentHtml='<!DOCTYPE html><html lang="ru"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><title>Разбор слова</title><style>'+style+'</style></head><body>'+html+'<scr'+'ipt>('+runtime+')('+wire+');</scr'+'ipt></body></html>';
 return compact?compressAnalysisHtml(documentHtml):documentHtml;
}

// Synchronous dependency-free LZSS with a bounded 64-KiB match table.
function compressAnalysisHtml(html){
 try{
  const src=new TextEncoder().encode(html);
  if(src.length>3000000)return html;
  const last=new Int32Array(65536);last.fill(-1);const output=[];
  const hash=i=>((src[i]*251+src[i+1])*251+src[i+2])&65535;
  let i=0;
  while(i<src.length){
   const flagsAt=output.length;output.push(0);let flags=0;
   for(let bit=0;bit<8&&i<src.length;bit++){
    let match=0,dist=0;
    if(i+3<src.length){const j=last[hash(i)];if(j>=0&&i-j<=65535){dist=i-j;const cap=Math.min(258,src.length-i);while(match<cap&&src[j+match]===src[i+match])match++}}
    if(match>=4){
     flags|=1<<bit;output.push(dist>>>8,dist&255,match-3);
     const end=i+match;for(;i<end;i++)if(i+2<src.length)last[hash(i)]=i;
    }else{
     if(i+2<src.length)last[hash(i)]=i;output.push(src[i++]);
    }
   }output[flagsAt]=flags;
  }
  let binary='';for(let j=0;j<output.length;j+=8192)binary+=String.fromCharCode(...output.slice(j,j+8192));
  const packed=btoa(binary);
  const decoder='(()=>{const s=atob("'+packed+'"),o=new Uint8Array('+src.length+');let i=0,p=0;while(i<s.length&&p<o.length){const f=s.charCodeAt(i++);for(let b=0;b<8&&p<o.length;b++){if(f&(1<<b)){const d=s.charCodeAt(i++)*256+s.charCodeAt(i++),n=s.charCodeAt(i++)+3;for(let j=0;j<n;j++){o[p]=o[p-d];p++}}else{o[p++]=s.charCodeAt(i++)}}}document.open();document.write(new TextDecoder().decode(o));document.close()})();';
  const wrapper='<!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Разбор слова</title></head><body><scr'+'ipt>'+decoder+'</scr'+'ipt></body></html>';
  return new TextEncoder().encode(wrapper).length<src.length?wrapper:html;
 }catch{return html}
}

function analysisPlayerRuntime(payload){
 'use strict';
 const root=document.getElementById('app');if(!root||root.dataset.initialized)return;root.dataset.initialized='true';
 const $=id=>root.querySelector('#'+id);const make=(tag,cls,txt)=>{const a=document.createElement(tag);if(cls)a.className=cls;if(txt!==undefined)a.textContent=txt;return a};
 const text=v=>typeof v==='string'?v:String(v??''),clamp=(v,a,b,d)=>Number.isFinite(Number(v))?Math.max(a,Math.min(b,Number(v))):d;
 const color=(v,d)=>/^#[0-9a-f]{6}$/i.test(v||'')?v:d;
 const img=v=>typeof v==='string'&&/^data:image\/(?:png|jpeg|jpg|webp|gif|avif);base64,[A-Za-z0-9+/=\s]+$/i.test(v)?v:'';
 const plain=v=>text(v).normalize('NFC').trim().toLowerCase().replace(/\u0301/g,'').replace(/[‐‑]/g,'-').replace(/[’‘ʼ′]/g,"'");
 const clean=v=>plain(v).replace(/ё/g,'е').replace(/\s+/g,' ');
 const wordChars=v=>Array.from(text(v).normalize('NFC').replace(/\u0301/g,''));
 const normalizedSound=v=>text(v).normalize('NFC').trim().toLowerCase().replace(/[’‘ʼʹ′`´]/g,"'").replace(/[\[\]\s]/g,'').replace(/^(?:[—–-]|нет|нетзвука|∅)$/u,'—');
 const normalizedSyl=v=>clean(v).replace(/[–—‐‑]/g,'-').replace(/\s*[-,]\s*/g,m=>m.includes('-')?'-':',').replace(/[.]+$/,'');
 const normalizedChar=v=>clean(v).split(/[,;]+/).map(x=>x.replace(/[.()\[\]]/g,' ').replace(/\s+/g,' ').trim()).filter(Boolean).sort().join('|');
 const alts=v=>text(v).split('|').map(x=>x.trim()).filter(Boolean);
 const items=v=>text(v).split(',').map(x=>alts(x)).filter(x=>x.length);
 const soundOptions=["а","о","у","э","и","ы","б","б'","п","п'","в","в'","ф","ф'","г","г'","к","к'","д","д'","т","т'","ж","ш","з","з'","с","с'","х","х'","ц","ч'","щ'","й'","л","л'","м","м'","н","н'","р","р'","—"];
 const typeNames={phonetic:'Фонетический разбор',morphemic:'Морфемный разбор',morphology:'Морфологический разбор'};
 const morphTypes={prefix:'Приставка',root:'Корень',suffix:'Суффикс',ending:'Окончание',postfix:'Постфикс',link:'Соединительная',zero:'Нулевое окончание',stem:'Основа',clear:'Снять отметки'};
 const zones={z_pos:'Часть речи',z_base:'Начальная форма',z_const:'Постоянные признаки',z_nonconst:'Непостоянные признаки',z_role:'Синтаксическая роль'};
 const preview=payload.previewTaskId!==null&&payload.previewTaskId!==undefined;
 let validation=payload.validation;
 let P,queue=[],page=0,screen='task',states=new Map(),testPlay=false,ended='',lives=0,time=0,lastTick=Date.now();
 let activeInput=null,selectedTool='',firstLetter=null,selectedTag='',dragTag=null,dragClone=null,hoverPart=null,hoverTag=null;
 const current=()=>queue[page];
 function blank(t){return {answer:Object.create(null),stress:0,parts:(t.rows||[]).map(()=>({t:'',s:false})),bounds:[0,wordChars(t.word).length],freeMarks:Object.create(null),zeros:[],tags:null,placed:Object.create(null),options:null,result:null,message:'',tone:'',solved:false,lastCharge:''}}
 function state(){const t=current();if(!t)return blank({});if(!states.has(t.id))states.set(t.id,blank(t));return states.get(t.id)}
 function shuffle(list){for(let i=list.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[list[i],list[j]]=[list[j],list[i]]}return list}
 function normalize(p){return {...p,settings:{...(p.settings||{})},tasks:(p.tasks||[]).filter(t=>t&&typeNames[t.type]).map((t,i)=>({...t,id:text(t.id)||'task-'+i,word:text(t.word)||(t.type==='morphemic'?(t.rows||[]).map(r=>text(r.p)).join(''):''),context:text(t.context),rows:Array.isArray(t.rows)?t.rows:[]}))}}
 function taskSig(t){return JSON.stringify(t)}
 function clearActive(){activeInput=null;selectedTool='';firstLetter=null;selectedTag='';hoverPart=null;hoverTag=null;stopDrag()}
 function loadProject(data,id,newScreen,restart=false){
  if(!data||!Array.isArray(data.tasks))return;
  clearActive();const old=P,oldId=current()?.id,oldOrder=queue.map(t=>t.id);P=normalize(data);
  if(restart){states.clear();ended='';lives=clamp(P.settings.lives,0,999,0);time=clamp(P.settings.timer,0,86400,0)}
  else if(old){if(Number(old.settings.lives)!==Number(P.settings.lives)){lives=clamp(P.settings.lives,0,999,0);ended=''}if(Number(old.settings.timer)!==Number(P.settings.timer)){time=clamp(P.settings.timer,0,86400,0);ended=''}}
  const nextStates=new Map();for(const t of P.tasks){const prev=old?.tasks.find(x=>x.id===t.id);let st=states.get(t.id)||blank(t);if(prev&&taskSig(prev)!==taskSig(t))st=blank(t);else if(old?.settings.feedback!==P.settings.feedback){st.result=null;st.message='';st.tone='';st.lastCharge=''}nextStates.set(t.id,st)}states=nextStates;
  let mode=P.settings.playMode||'all';
  const active=P.tasks.find(t=>t.id===(id||oldId));if(preview&&!testPlay&&active&&mode!=='all'&&mode!==active.type)mode=active.type;
  queue=P.tasks.filter(t=>mode==='all'||mode===t.type);
  if((!preview||testPlay)&&P.settings.shuffle){if(restart||!old)shuffle(queue);else{const r=new Map(oldOrder.map((id,i)=>[id,i]));queue.sort((a,b)=>(r.get(a.id)??Infinity)-(r.get(b.id)??Infinity))}}
  const want=id||(!restart&&oldId);page=Math.max(0,queue.findIndex(t=>t.id===want));
  if(['task','title','win','lose'].includes(newScreen))screen=newScreen;else if(restart||!old)screen=!preview&&P.settings.titleEnabled?'title':'task';
  lastTick=Date.now();applyStyles();render();
 }
 const finalEnabled=()=>P.settings.finalEnabled!==false;
 function setImage(id,v){const el=$(id),src=img(v);if(src)el.src=src;else el.removeAttribute('src');el.hidden=!src}
 function applyStyles(){
  const s=P.settings, style=document.documentElement.style,values={'--bg':color(s.bg,'#112119'),'--gold':color(s.gold,'#d4b572'),'--inner':color(s.inner,'#0c1a13'),'--dim':color(s.dim,'#a18d62'),'--text':color(s.text,'#f2ecdc'),'--border':color(s.border,'#375446'),'--hover':color(s.hover,'#f8deb0'),'--size':clamp(parseFloat(s.size),10,36,15)+'px','--word':clamp(s.wordSize,16,56,26)+'px','--btn':clamp(s.buttonSize,10,28,14)+'px'};
  for(const [k,v]of Object.entries(values))style.setProperty(k,v);
  for(const [cssKey,setting] of [['--reset-bg','resetBg'],['--reset-text','resetText'],['--check-bg','checkBg'],['--check-text','checkText'],['--play-bg','playBg'],['--play-text','playText']]){const v=color(s[setting],'');if(v)style.setProperty(cssKey,v);else style.removeProperty(cssKey)}
  const rgb=color(s.bg,'#112119').slice(1).match(/../g).map(x=>parseInt(x,16));const light=(rgb[0]*299+rgb[1]*587+rgb[2]*114)/1000>150;style.setProperty('--ok',light?'#145e37':'#8ee9a5');style.setProperty('--bad',light?'#a22236':'#ff9a9a');
  document.body.style.fontFamily=text(s.font||'Georgia,serif');
  const bg=img(s.bgImage);document.body.style.backgroundImage=bg?'url("'+bg.replace(/\s/g,'')+'")':'none';setImage('heroImage',s.heroImage);$('hero').hidden=!img(s.heroImage);
  setImage('titleImage',s.titleImage);$('gameTitle').textContent=text(s.title)||'Разбор слова';$('gameDescription').textContent=text(s.description);
  for(const k of ['win','lose']){setImage(k+'Image',s[k+'Image']);$(k+'Title').textContent=text(s[k+'Title'])||(k==='win'?'Великолепно!':'Попробуйте ещё раз');$(k+'Text').textContent=text(s[k+'Text'])}
 }
 function solvedCount(){return queue.filter(t=>states.get(t.id)?.solved).length}
 function renderProgress(){
  const n=solvedCount(),total=queue.length,pct=total?Math.round(n/total*100):0,points=n*clamp(P.settings.points,0,999999,10);
  $('pageCount').textContent=(total?page+1:0)+' / '+total+(current()&&state().solved?' ✓':'');$('prev').disabled=page===0||!!ended;$('next').disabled=page>=total-1||!!ended;
  $('progressWrap').hidden=P.settings.showProgress===false;$('progressText').textContent='Выполнено: '+n+'/'+total;$('progressFill').style.width=pct+'%';
  $('pointsWrap').hidden=Number(P.settings.points)===0;$('pointsText').textContent=String(points);
  $('livesWrap').hidden=!(Number(P.settings.lives)>0);$('livesText').textContent=String(Math.max(0,lives));$('timerWrap').hidden=!(Number(P.settings.timer)>0);$('timerText').textContent=Math.floor(time/60)+':'+String(Math.floor(time%60)).padStart(2,'0');
  $('scoreWin').textContent=$('scoreLose').textContent=n+' / '+total+' · '+points+' баллов';$('loseReason').textContent=ended==='time'?'Время истекло.':ended==='lives'?'Жизни закончились.':'';
  $('finishBtn').hidden=!(finalEnabled()&&total&&n===total&&!ended);$('restartInline').hidden=!ended&&(finalEnabled()||!total||n!==total);
 }
 function invalidate(){
  const st=state();st.result=null;st.message='';st.tone='';st.solved=false;st.lastCharge='';renderFeedback();renderProgress();
  root.querySelectorAll('.correct,.wrong').forEach(e=>e.classList.remove('correct','wrong'));root.querySelectorAll('.answer-note').forEach(e=>e.remove());
 }
 function showMark(key){return state().result&& (state().result.ok||['highlight','reveal'].includes(P.settings.feedback))?state().result.marks[key]:undefined}
 function markEl(el,key){const v=showMark(key);if(v!==undefined)el.classList.add(v?'correct':'wrong')}
 function revealNote(parent,key,value){if(state().result&&!state().result.ok&&P.settings.feedback==='reveal'&&state().result.marks[key]===false){const el=make('div','answer-note','Ответ: '+text(value));parent.append(el)}}
 function field(id,cls,value,choices=null){
  const el=make(choices?'select':'input',cls);el.id=id;if(choices){el.add(new Option('Выберите…',''));for(const option of choices)el.add(new Option(option,option))}else{el.type=['ans_letters','ans_sounds'].includes(id)?'number':'text';if(el.type==='number'){el.min='0';el.step='1'}}
  el.value=value??'';el.disabled=!!ended;
  el.addEventListener('input',()=>{state().answer[id]=el.value;invalidate()});markEl(el,id);return el
 }
 function alternativeMatch(answer,key,normal){const list=alts(key);return list.some(x=>normal(answer)===normal(x))}
 function choiceList(t,kind){
  const st=state();if(!st.options)st.options={};
  if(st.options[kind])return st.options[kind];
  const options=kind==='sound'?soundOptions.map(s=>s==='—'?'—':'['+s+']'):['гласный, ударный','гласный, безударный','согласный, звонкий парный, твёрдый парный','согласный, глухой парный, мягкий парный','согласный, глухой непарный, твёрдый непарный','не обозначает звука'];
  for(const row of t.rows){for(const a of alts(kind==='sound'?row.s:row.c)){const v=kind==='sound'?'['+normalizedSound(a)+']':a;options.push(v)}}
  const out=[],seen=new Set();for(const v of options){const k=kind==='sound'?normalizedSound(v):normalizedChar(v);if(!seen.has(k)){seen.add(k);out.push(v)}}
  return st.options[kind]=shuffle(out);
 }
 function renderPhonetic(t,body){
  const st=state(),summary=make('div','ph-summary'),sylCell=make('div','ph-cell'),sylLabel=make('label','','Слоги: '),syl=field('ph_syl','ph-syl',st.answer.ph_syl);syl.placeholder='Разделите на слоги';sylLabel.append(syl);sylCell.append(sylLabel);revealNote(sylCell,'ph_syl',t.syl);summary.append(sylCell);body.append(summary);
  if(Number(t.stress)>0){
   const stress=make('div','stress-zone');stress.append(make('span','hint','Ударение: выберите гласную'));
   let vowel=0;for(const letter of Array.from(t.word)){if(/[аеёиоуыэюя]/i.test(letter)){vowel++;const idx=vowel,b=make('button','stress-btn'+(st.stress===idx?' active':''),letter);b.type='button';b.dataset.vowel=idx;b.setAttribute('aria-label','Ударение на гласной '+idx+' ('+letter+')');b.setAttribute('aria-pressed',String(st.stress===idx));b.disabled=!!ended;if(st.stress===idx)markEl(b,'stress');b.addEventListener('click',()=>{st.stress=idx;invalidate();for(const x of stress.querySelectorAll('button')){x.classList.toggle('active',x===b);x.setAttribute('aria-pressed',String(x===b))}});stress.append(b)}else stress.append(make('span','',letter))}
   body.append(stress);revealNote(body,'stress','гласная № '+t.stress);
  }
  let keyboard=null,toggleKeyboard=null;
  function showKeyboard(open){if(!keyboard)return;keyboard.hidden=!open;toggleKeyboard.setAttribute('aria-expanded',String(open));toggleKeyboard.textContent=open?'Скрыть клавиатуру звуков':'⌨ Клавиатура звуков (открыть)'}
  if(t.phMode!=='choice'){
   toggleKeyboard=make('button','minor','⌨ Клавиатура звуков (открыть)');toggleKeyboard.id='keyboardToggle';toggleKeyboard.type='button';toggleKeyboard.setAttribute('aria-controls','soundKeyboard');toggleKeyboard.setAttribute('aria-expanded','false');
   keyboard=make('div','kb');keyboard.id='soundKeyboard';keyboard.hidden=true;
   toggleKeyboard.addEventListener('click',()=>showKeyboard(keyboard.hidden));
   for(const s of soundOptions){const v=s==='—'?'—':'['+s+']',b=make('button','kb-btn',s);b.type='button';b.dataset.sound=v;b.disabled=!!ended;b.addEventListener('pointerdown',e=>e.preventDefault());b.addEventListener('click',()=>{if(!activeInput||!activeInput.isConnected)return;activeInput.value=v;st.answer[activeInput.id]=v;invalidate();activeInput.focus()});keyboard.append(b)}
   body.append(toggleKeyboard,keyboard);
  }
  const rows=make('div','ph-rows');t.rows.forEach((r,i)=>{
   const row=make('div','ph-row'),l=make('span','ph-l',text(r.l)||'↳');l.title=r.l?'Буква '+r.l:'Второй звук предыдущей буквы';row.append(l);
   const soundCell=make('div','ph-cell'),sc=field('s_'+i,'ph-s',st.answer['s_'+i],t.phMode==='choice'?choiceList(t,'sound'):null);sc.setAttribute('aria-label','Звук, строка '+(i+1));if(sc.tagName==='INPUT'){sc.placeholder='[ ]';sc.addEventListener('focus',()=>{activeInput=sc;showKeyboard(true)});sc.addEventListener('click',()=>{activeInput=sc;showKeyboard(true)})}soundCell.append(sc);revealNote(soundCell,'s_'+i,r.s||'—');row.append(soundCell);
   const charCell=make('div','ph-cell'),cc=field('c_'+i,'ph-c',st.answer['c_'+i],t.phMode==='choice'?choiceList(t,'char'):null);cc.setAttribute('aria-label','Характеристика звука '+(i+1));if(cc.tagName==='INPUT')cc.placeholder='Опишите звук…';charCell.append(cc);revealNote(charCell,'c_'+i,r.c||'нет характеристики');row.append(charCell);rows.append(row);
  });body.append(rows);body.append(make('div','hint','Характеристики через запятую; их порядок не важен. — означает отсутствие звука.'));
  const counts=make('div','ph-summary');for(const [id,label,key]of [['ans_letters','Букв:','letters'],['ans_sounds','Звуков:','sounds']]){const cell=make('div','ph-cell'),lab=make('label','',label),f=field(id,'',st.answer[id]);lab.append(f);cell.append(lab);revealNote(cell,id,t[key]);counts.append(cell)}body.append(counts);
 }
 const topPaths={prefix:'<path d="M4 20 V5 H96 V15"/>',root:'<path d="M0 20 Q50 0 100 20"/>',suffix:'<path d="M0 20 L50 4 L100 20"/>',postfix:'<path d="M0 20 L25 4 L50 20 M50 20 L75 4 L100 20"/>',link:'<path d="M8 12 Q50 2 92 12 M8 17 Q50 7 92 17"/>'};
 function morphGlyph(type){const el=make('span');if(['ending','zero'].includes(type))el.innerHTML='<svg class="m-svg-ending" preserveAspectRatio="none" viewBox="0 0 100 100"><rect x="2" y="2" width="96" height="96"/></svg>';else if(topPaths[type])el.innerHTML='<svg class="m-svg-top" preserveAspectRatio="none" viewBox="0 0 100 20">'+topPaths[type]+'</svg>';return el}
 function stemGlyph(start,end){const d=(start?'M2 0 V10 H':'M0 10 H')+(end?'98 V0':'100');const el=make('span');el.innerHTML='<svg class="m-svg-stem" preserveAspectRatio="none" viewBox="0 0 100 12"><path d="'+d+'"/></svg>';return el}
 function freeSegments(t,st){
  const chars=wordChars(t.word),sorted=Array.from(new Set([0,...st.bounds,chars.length])).filter(i=>i>=0&&i<=chars.length).sort((a,b)=>a-b),parts=[];
  const zeros=new Set(st.zeros);if(zeros.has(0))parts.push({p:'',t:'zero',s:!!st.freeMarks['z0']?.s,k:'z0',zero:true,a:0,b:0});
  for(let i=1;i<sorted.length;i++){const a=sorted[i-1],b=sorted[i],k=a+':'+b,m=st.freeMarks[k]||{};if(b>a)parts.push({p:chars.slice(a,b).join(''),t:m.t||'',s:!!m.s,k,a,b});if(zeros.has(b))parts.push({p:'',t:'zero',s:!!st.freeMarks['z'+b]?.s,k:'z'+b,zero:true,a:b,b})}
  return parts;
 }
 function currentParts(t,st){return t.moMode==='free'?freeSegments(t,st):t.rows.map((r,i)=>({p:text(r.p),t:st.parts[i]?.t||'',s:!!st.parts[i]?.s,k:String(i),zero:!r.p}))}
 function setBounds(st,newBounds){
  const old=st.freeMarks,sorted=Array.from(new Set(newBounds)).sort((a,b)=>a-b);st.bounds=sorted;const mark=Object.create(null);for(let i=1;i<sorted.length;i++){const k=sorted[i-1]+':'+sorted[i];if(old[k])mark[k]=old[k]}for(const z of st.zeros){if(old['z'+z])mark['z'+z]=old['z'+z]}st.freeMarks=mark;
 }
 function selectTool(tool){selectedTool=tool===selectedTool?'':tool;for(const b of root.querySelectorAll('.m-tool')){b.classList.toggle('active',b.dataset.t===selectedTool);b.setAttribute('aria-pressed',String(b.dataset.t===selectedTool))}}
 function markPart(t,k,tool){
  if(!tool||ended)return;const st=state();if(t.moMode==='free'){
   if(k.startsWith('z')){if(tool==='clear'||tool==='zero'){st.zeros=st.zeros.filter(x=>'z'+x!==k);delete st.freeMarks[k]}else if(tool==='stem'){const m=st.freeMarks[k]||(st.freeMarks[k]={});m.s=!m.s}else return}
   else{const m=st.freeMarks[k]||(st.freeMarks[k]={t:'',s:false});if(tool==='stem')m.s=!m.s;else if(tool==='clear'){m.t='';m.s=false}else if(tool!=='zero')m.t=m.t===tool?'':tool;else return}
  }else{const m=st.parts[Number(k)];if(!m)return;if(tool==='stem')m.s=!m.s;else if(tool==='clear'){m.t='';m.s=false}else m.t=m.t===tool?'':tool}
  invalidate();renderTask();
 }
 function renderMorphemic(t,body){
  const st=state(),tools=make('div','m-tools');body.append(make('div','hint',t.moMode==='free'?'Выделите границы морфем: нажмите между буквами или выберите первую и последнюю буквы части. Затем обозначьте её тип и основу.':'Выберите инструмент и нажмите на часть слова. Повторное нажатие снимает знак; основа отмечается отдельно.'));
  for(const [id,label]of Object.entries(morphTypes)){const b=make('button','m-tool'+(selectedTool===id?' active':''),label);b.type='button';b.dataset.t=id;b.disabled=!!ended;b.setAttribute('aria-pressed',String(selectedTool===id));b.addEventListener('click',()=>selectTool(id));tools.append(b)}body.append(tools);
  if(t.moMode==='free'){
   const chars=wordChars(t.word),letters=make('div','letters-strip');
   chars.forEach((ch,i)=>{
    const b=make('button','letter-btn'+(firstLetter===i?' range-active':''),ch);b.type='button';b.dataset.letterIndex=i;b.disabled=!!ended;b.title='Буква '+(i+1)+': начало или конец морфемы';
    b.addEventListener('click',()=>{if(firstLetter===null){firstLetter=i;renderTask();return}const a=Math.min(firstLetter,i),z=Math.max(firstLetter,i)+1;firstLetter=null;st.zeros=st.zeros.filter(x=>x<=a||x>=z);setBounds(st,[...st.bounds.filter(x=>x<=a||x>=z),a,z]);if(selectedTool&&selectedTool!=='zero'&&selectedTool!=='clear'){const k=a+':'+z,m=st.freeMarks[k]||(st.freeMarks[k]={t:'',s:false});if(selectedTool==='stem')m.s=true;else m.t=selectedTool}invalidate();renderTask()});
    letters.append(b);
    if(i<chars.length-1){const next=i+1,c=make('button','boundary-btn'+(st.bounds.includes(next)?' active':''),st.bounds.includes(next)?'│':'+');c.type='button';c.dataset.boundary=next;c.disabled=!!ended;c.setAttribute('aria-label','Граница после буквы '+next);c.setAttribute('aria-pressed',String(st.bounds.includes(next)));c.addEventListener('click',()=>{if(st.bounds.includes(next)){st.zeros=st.zeros.filter(z=>z!==next);setBounds(st,st.bounds.filter(x=>x!==next))}else setBounds(st,[...st.bounds,next]);firstLetter=null;invalidate();renderTask()});letters.append(c)}
   });body.append(letters);
   const controls=make('div','mini-controls'),label=make('label','hint','Нулевое окончание: '),sel=make('select','zero-select');sel.id='zeroPosition';for(let i=0;i<=chars.length;i++)sel.add(new Option(i===0?'Перед словом':i===chars.length?'После слова':'После '+i+'-й буквы',i));sel.value=String(chars.length);label.append(sel);controls.append(label);const add=make('button','minor','Добавить ∅');add.id='addZeroBtn';add.type='button';add.disabled=!!ended;add.addEventListener('click',()=>{const p=Number(sel.value);if(!st.zeros.includes(p)){st.zeros.push(p);setBounds(st,[...st.bounds,p]);invalidate();renderTask()}});controls.append(add);body.append(controls);
  }
  const parts=currentParts(t,st),zone=make('div','morph-zone');
  parts.forEach((p,i)=>{
   const b=make('button','m-part'+(p.zero?' zero-part':''),p.p||'∅');b.type='button';b.dataset.i=i;b.dataset.partKey=p.k;b.disabled=!!ended;
   if(p.t){b.dataset.userType=p.t;b.append(morphGlyph(p.t));b.setAttribute('aria-label',(p.p||'∅')+' — '+morphTypes[p.t])}
   b.dataset.stem=String(p.s);if(p.s)b.append(stemGlyph(!parts[i-1]?.s,!parts[i+1]?.s));
   b.addEventListener('click',()=>markPart(t,p.k,selectedTool));b.addEventListener('mouseenter',()=>hoverPart=p.k);b.addEventListener('mouseleave',()=>hoverPart=null);b.addEventListener('keydown',ev=>{if(['Backspace','Delete'].includes(ev.key)){ev.preventDefault();markPart(t,p.k,'clear')}});
   markEl(b,'part'+i);zone.append(b);
  });body.append(zone);
  if(state().result&&!state().result.ok&&P.settings.feedback==='reveal'){
   const reveal=make('div','answer-note','Правильный разбор: '+t.rows.map(r=>(r.p||'∅')+' — '+(morphTypes[r.t]||r.t)+(r.s?', основа':'')).join('; '));body.append(reveal)
  }
 }
 function tagList(t,st){
  if(st.tags)return st.tags;
  const values=[];for(const id of Object.keys(zones))for(const item of items(t[id.slice(2)]))for(const value of item)values.push(value);
  for(const item of items(t.fake))for(const value of item)values.push(value);
  st.tags=shuffle(values).map((value,i)=>({id:'tag_'+i,value}));return st.tags;
 }
 function assignTag(id,zone){if(ended||!tagList(current(),state()).some(t=>t.id===id))return;const st=state();if(zone==='bank')delete st.placed[id];else if(zones[zone])st.placed[id]=zone;selectedTag='';invalidate();renderTask()}
 function stopDrag(){dragTag=null;if(dragClone)dragClone.remove();dragClone=null;root?.querySelectorAll('.drag-over').forEach(e=>e.classList.remove('drag-over'))}
 function renderMorphology(t,body){
  const st=state(),list=tagList(t,st);body.append(make('div','hint','Выберите плашку и нужное поле или перетащите её. Для возврата выберите плашку и нажмите на банк.'));
  const bank=make('div','tag-bank');bank.id='bank';bank.dataset.zone='bank';bank.setAttribute('aria-label','Банк плашек');
  const layouts={bank};for(const [id,label]of Object.entries(zones)){const zone=make('div','drop-zone');zone.id=id;zone.dataset.zone=id;zone.setAttribute('aria-label',label);zone.append(make('span','dz-title',label));markEl(zone,id);layouts[id]=zone}
  for(const tag of list){
   const b=make('button','tag'+(selectedTag===tag.id?' selected':''),tag.value);b.id=tag.id;b.type='button';b.dataset.tagId=tag.id;b.disabled=!!ended;b.setAttribute('aria-pressed',String(selectedTag===tag.id));
   b.addEventListener('click',ev=>{ev.stopPropagation();if(b.dataset.suppress==='1'){b.dataset.suppress='0';return}selectedTag=selectedTag===tag.id?'':tag.id;for(const x of root.querySelectorAll('.tag')){x.classList.toggle('selected',x.id===selectedTag);x.setAttribute('aria-pressed',String(x.id===selectedTag))}});
   b.addEventListener('pointerdown',ev=>{if(ended||ev.button!==0)return;dragTag={id:tag.id,value:tag.value,x:ev.clientX,y:ev.clientY,pointer:ev.pointerId,moved:false,button:b};try{b.setPointerCapture(ev.pointerId)}catch{}});
   b.addEventListener('mouseenter',()=>hoverTag=tag.id);b.addEventListener('mouseleave',()=>hoverTag=null);b.addEventListener('keydown',ev=>{if(['Backspace','Delete'].includes(ev.key)){ev.preventDefault();assignTag(tag.id,'bank')}});
   layouts[st.placed[tag.id]||'bank'].append(b);
  }
  for(const [id,zone]of Object.entries(layouts)){zone.tabIndex=0;zone.addEventListener('click',()=>{if(selectedTag)assignTag(selectedTag,id)});zone.addEventListener('keydown',ev=>{if((ev.key==='Enter'||ev.key===' ')&&ev.target===zone&&selectedTag){ev.preventDefault();assignTag(selectedTag,id)}});body.append(zone);if(id!=='bank')revealNote(body,id,t[id.slice(2)]||'не требуется')}
  const ret=make('button','minor','Вернуть выбранную плашку в банк');ret.type='button';ret.id='returnTag';ret.addEventListener('click',()=>{if(selectedTag)assignTag(selectedTag,'bank')});body.append(ret);
 }
 document.addEventListener('pointermove',ev=>{
  if(!dragTag||dragTag.pointer!==ev.pointerId)return;if(!dragTag.moved&&Math.hypot(ev.clientX-dragTag.x,ev.clientY-dragTag.y)>6){dragTag.moved=true;dragClone=make('div','drag-clone',dragTag.value);root.append(dragClone)}
  if(dragClone){dragClone.style.left=ev.clientX+'px';dragClone.style.top=ev.clientY+'px';const dest=document.elementFromPoint(ev.clientX,ev.clientY)?.closest('[data-zone]');for(const z of root.querySelectorAll('[data-zone]'))z.classList.toggle('drag-over',dest===z)}
 });
 document.addEventListener('pointerup',ev=>{
  if(!dragTag||dragTag.pointer!==ev.pointerId)return;const d=dragTag;if(d.moved){const dest=document.elementFromPoint(ev.clientX,ev.clientY)?.closest('[data-zone]');d.button.dataset.suppress='1';setTimeout(()=>d.button.dataset.suppress='0',500);if(dest)assignTag(d.id,dest.dataset.zone)}stopDrag();
 });
 document.addEventListener('pointercancel',stopDrag);
 root.addEventListener('keydown',ev=>{
  if(ev.key==='Escape'){selectedTag='';firstLetter=null;selectedTool='';if(current())renderTask();return}
  if(!['Delete','Backspace'].includes(ev.key)||['INPUT','SELECT','TEXTAREA'].includes(ev.target.tagName)||ev.target.classList.contains('m-part')||ev.target.classList.contains('tag'))return;
  if(current()?.type==='morphemic'&&hoverPart!==null){ev.preventDefault();markPart(current(),hoverPart,'clear')}
  if(current()?.type==='morphology'&&hoverTag){ev.preventDefault();assignTag(hoverTag,'bank')}
 });
 function matchTags(selected,target){
  const defs=items(target);if(selected.length!==defs.length)return false;
  const matched=new Array(defs.length).fill(-1),norm=selected.map(clean),choices=defs.map(d=>d.map(clean));
  function place(i,visited){for(let j=0;j<choices.length;j++)if(!visited[j]&&choices[j].includes(norm[i])){visited[j]=true;if(matched[j]<0||place(matched[j],visited)){matched[j]=i;return true}}return false}
  return norm.every((_,i)=>place(i,new Array(choices.length).fill(false)));
 }
 function valid(t){
  if(validation&&Array.isArray(validation[t?.id]))return validation[t.id].length===0;
  if(!t||!text(t.word).trim())return false;
  if(t.type==='phonetic')return !!text(t.syl).trim()&&t.rows.length>0&&t.rows.every(r=>text(r.l).trim()||text(r.s).trim())&&t.rows.every(r=>text(r.c).trim()||text(r.s).trim())&&text(t.letters).trim()!==''&&text(t.sounds).trim()!==''&&Number(t.letters)>0&&Number(t.sounds)>=0;
  if(t.type==='morphemic')return t.rows.length>0&&t.rows.every(r=>r.t&&((r.t==='zero'&&!text(r.p))||(r.t!=='zero'&&!!text(r.p))))&&clean(t.rows.map(r=>r.p).join(''))===clean(t.word);
  return !!text(t.pos).trim()&&!!text(t.base).trim();
 }
 function evaluate(t,st){
  const marks=Object.create(null);
  if(t.type==='phonetic'){
   const a=st.answer;marks.ph_syl=!!text(a.ph_syl).trim()&&alternativeMatch(a.ph_syl,t.syl,normalizedSyl);
   if(Number(t.stress)>0)marks.stress=st.stress===Number(t.stress);
   for(const [id,key]of [['ans_letters','letters'],['ans_sounds','sounds']])marks[id]=text(a[id]).trim()!==''&&Number(a[id])===Number(t[key]);
   t.rows.forEach((r,i)=>{
    const u=normalizedSound(a['s_'+i]);marks['s_'+i]=u!==''&&(text(r.s).trim()?alternativeMatch(u,r.s,normalizedSound):u==='—');
    marks['c_'+i]=text(r.c).trim()?alternativeMatch(a['c_'+i],r.c,normalizedChar):!text(a['c_'+i]).trim();
   });
  }else if(t.type==='morphemic'){
   const parts=currentParts(t,st);parts.forEach((p,i)=>{const r=t.rows[i];marks['part'+i]=!!r&&plain(p.p)===plain(r.p)&&p.t===r.t&&p.s===!!r.s});if(parts.length!==t.rows.length)marks.count=false;
  }else{
   const tags=tagList(t,st);for(const id of Object.keys(zones)){marks[id]=matchTags(tags.filter(tag=>st.placed[tag.id]===id).map(t=>t.value),t[id.slice(2)])}
  }
  return {marks,ok:Object.keys(marks).length>0&&Object.values(marks).every(Boolean)};
 }
 function signature(t,st){return JSON.stringify([st.answer,st.stress,st.parts,st.bounds,st.freeMarks,st.zeros,st.placed])}
 function check(){
  const t=current(),st=state();if(ended||!valid(t)){st.message='Заполните задание в редакторе перед проверкой.';st.tone='bad';renderFeedback();return}
  st.result=evaluate(t,st);st.solved=st.result.ok;st.message=st.solved?'Великолепно! Разбор выполнен верно. 🏆':'Обнаружены ошибки. Проверьте внимательно.';st.tone=st.solved?'ok':'bad';
  if(!st.solved){const key=signature(t,st);if(st.lastCharge!==key){st.lastCharge=key;if(Number(P.settings.lives)>0){lives=Math.max(0,lives-1);if(lives===0)endLoss('lives')}}}
  render();
 }
 function renderFeedback(){
  const t=current(),st=state();$('msg').textContent=ended?(ended==='time'?'Время истекло.':'Жизни закончились.'):st.message;$('msg').className='msg '+(ended?'bad':st.tone);
  $('explanation').textContent=text(t?.explanation);$('explanation').hidden=!(t?.explanation&&(st.solved||(P.settings.feedback==='reveal'&&st.result&&!st.result.ok)));
 }
 function renderTask(){
  const t=current(),body=$('taskBody');activeInput=null;hoverPart=null;hoverTag=null;body.replaceChildren();
  $('checkBtn').disabled=!!ended||!valid(t);$('resetBtn').disabled=!!ended||!t;
  if(!t){$('taskType').textContent='Нет заданий';$('wordTitle').textContent='';$('context').hidden=true;body.append(make('p','hint','Выберите режим с заданиями в редакторе.'));return}
  $('taskType').textContent=typeNames[t.type];$('wordTitle').textContent=t.word;$('context').textContent=t.context;$('context').hidden=!t.context.trim();const wrap=make('div','task-body');
  if(t.type==='phonetic')renderPhonetic(t,wrap);else if(t.type==='morphemic')renderMorphemic(t,wrap);else renderMorphology(t,wrap);
  if(!valid(t))wrap.append(make('div','hint bad','Задание ещё не заполнено: проверка недоступна.'));body.append(wrap)
 }
 function render(){
  $('titleScreen').hidden=screen!=='title';$('gameScreen').hidden=screen!=='task';$('winScreen').hidden=screen!=='win';$('loseScreen').hidden=screen!=='lose';renderProgress();
  if(screen==='task'){renderTask();renderFeedback();renderProgress();if(queue.length&&solvedCount()===queue.length&&!finalEnabled()&&!state().message){$('msg').textContent='Все задания выполнены!';$('msg').className='msg ok'}}
 }
 function go(dir){if(ended)return;const n=page+dir;if(n<0||n>=queue.length)return;clearActive();page=n;render();$('taskCard').scrollTop=0;window.scrollTo(0,0)}
 function endLoss(reason){ended=reason;if(finalEnabled()){screen='lose';window.scrollTo(0,0)}}
 $('prev').addEventListener('click',()=>go(-1));$('next').addEventListener('click',()=>go(1));
 $('checkBtn').addEventListener('click',check);$('resetBtn').addEventListener('click',()=>{if(!current()||ended)return;clearActive();states.set(current().id,blank(current()));render()});
 $('playBtn').addEventListener('click',()=>{screen='task';lastTick=Date.now();render();window.scrollTo(0,0)});
 $('finishBtn').addEventListener('click',()=>{if(queue.length&&solvedCount()===queue.length){screen='win';render();window.scrollTo(0,0)}});
 function replay(){loadProject(P,null,preview&&!testPlay?'task':(P.settings.titleEnabled?'title':'task'),true);window.scrollTo(0,0)}
 for(const id of ['winReplay','loseReplay','restartInline'])$(id).addEventListener('click',replay);
 setInterval(()=>{if(!P)return;const now=Date.now(),elapsed=Math.floor((now-lastTick)/1000);if(elapsed<1)return;lastTick+=elapsed*1000;if(screen!=='task'||ended||preview&&!testPlay||!Number(P.settings.timer)||!queue.length||solvedCount()===queue.length)return;time=Math.max(0,time-elapsed);if(!time){endLoss('time');render()}else renderProgress()},250);
 loadProject(payload.project,payload.previewTaskId,preview?payload.previewScreen:null,true);
 if(preview){window.addEventListener('message',ev=>{
  if(ev.source!==parent||!['analiz-preview-sync','analysis-preview-sync'].includes(ev.data?.type)||!ev.data.project)return;const d=ev.data;validation=d.validation||null;
  if(d.restart){testPlay=true;loadProject(d.project,null,d.project.settings?.titleEnabled?'title':'task',true)}
  else{if(d.screen){testPlay=false;if(ended)ended=''}loadProject(d.project,d.activeTaskId??d.taskId??d.previewTaskId,d.screen==='game'?'task':d.screen,false)}
 });parent.postMessage({type:'analiz-preview-ready'},'*')}
}
