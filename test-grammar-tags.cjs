const assert=require('node:assert/strict');
const{chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:'/tmp/chromium',headless:true,args:['--no-sandbox'],...(process.env.PUBLIC_URL?{proxy:{server:process.env.HTTPS_PROXY}}:{})});
 const p=await b.newPage({viewport:{width:1440,height:900},ignoreHTTPSErrors:true});
 const errors=[];p.on('pageerror',e=>errors.push(String(e)));
 await p.goto(process.env.PUBLIC_URL||'http://127.0.0.1:8767/',{waitUntil:'domcontentloaded'});
 await p.waitForFunction(()=>document.querySelector('#draftStatus').textContent.includes('Черновик готов'));
 await p.locator('[data-tab=morphology]').click();
 const tags=p.locator('.grammar-tags'), select=p.locator('.grammar-tags').locator('..').locator('select');
 await tags.scrollIntoViewIfNeeded();
 async function checkLayout(width){
  await p.setViewportSize({width,height:900});
  const bad=await tags.evaluate(el=>[...el.querySelectorAll('button')].map(btn=>{const r=document.createRange();r.selectNodeContents(btn);const rect=btn.getBoundingClientRect();const over=[...r.getClientRects()].some(t=>t.left<rect.left-1||t.right>rect.right+1||t.top<rect.top-1||t.bottom>rect.bottom+1);return {label:btn.textContent,over,sw:btn.scrollWidth,cw:btn.clientWidth}}).filter(x=>x.over||x.sw>x.cw+1));
  assert.deepEqual(bad,[],width+'px');
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  console.log('PASS readable all grammar labels at',width);
 }
 for(const v of ['const','nonconst','fake']){
  await select.selectOption(v);
  for(const w of [1440,1000,390,320])await checkLayout(w);
 }
 await p.setViewportSize({width:1440,height:900});
 await select.selectOption('const');await tags.getByRole('button',{name:'притяжательное',exact:true}).click();
 assert.match(await p.evaluate(()=>project.tasks.find(t=>t.type==='morphology').const),/притяжательное/);
 await select.selectOption('nonconst');await tags.getByRole('button',{name:'сравнительная степень',exact:true}).click();
 assert.match(await p.evaluate(()=>project.tasks.find(t=>t.type==='morphology').nonconst),/сравнительная степень/);
 await select.selectOption('fake');await tags.getByRole('button',{name:'предложный падеж',exact:true}).click();
 assert.match(await p.evaluate(()=>project.tasks.find(t=>t.type==='morphology').fake),/предложный падеж/);
 await p.locator('#settingsPanel').evaluate(el=>{el.scrollTop=el.scrollHeight});await p.screenshot({path:'/tmp/analiz-grammar-fixed.png'});
 assert.deepEqual(errors,[]);await b.close();console.log('PASS all three target categories still add features correctly');
})().catch(e=>{console.error(e);process.exit(1)});
