// 在工程根目录执行 npm install --no-save playwright 后运行 node tests/browser.cjs
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const {pathToFileURL}=require('url'),F=require('../engine.js');
const dir=path.resolve(process.argv[2]||'test-shots');
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 const messages=[],errors=[];
 try{
 const p=await browser.newPage({viewport:{width:1130,height:865},deviceScaleFactor:1.75,locale:'zh-CN'});
 p.setDefaultTimeout(3200);p.on('pageerror',e=>errors.push(e.message));
 const url=pathToFileURL(path.resolve(__dirname,'../index.html')).href;
 async function shot(file,sel){await p.waitForTimeout(210);await p.locator(sel).first().screenshot({path:path.join(dir,file+'.png'),animations:'disabled'})}
 async function status(t,b){
  if(!await b)throw Error(t);messages.push(t);console.log('PASS',messages.length,t)
 }
 const txt=s=>p.locator(s).first().innerText();
 const click=s=>p.locator(s).first().click();
 const get=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('campus.finder.v1')));
 await p.goto(url);
 await status('初始台账含 16 条示例',(await get()).records.length===16);
 await click('#finder .wide');await status('空输入给出提示',(await txt('#err')).includes('请先'));
 await p.fill('#text','蓝色');await click('#finder .wide');await status('只有颜色时无匹配',await p.locator('.empty').count());
 await click('[data-ex="0"]');await status('水杯首位为 S01，共三条候选',await p.locator('[data-id="S01"]').count()===1&&await p.locator('.item').count()===3&&await txt('.score b')==='91');
 await shot('cup','.columns');await click('.item');await shot('score','dialog');
 await status('未勾选核验时不能确认',await p.isDisabled('#done'));
 await click('#ok');await click('#done');await status('归还后移出结果',await p.locator('.item').count()===2);
 await click('a[href="#list"]');await click('[data-tab="closed"]');await p.reload();
 await click('[data-tab="closed"]');await status('刷新后仍为已归还',await p.locator('.item').count()===1);
 await p.waitForTimeout(300);await shot('closed','main');
 await click('.item');await click('#done');await status('撤销归还恢复待认领',!(await get()).records[0].claimed);
 await click('#add');await click('#entry button');await status('空表单拦截',(await txt('#msg')).includes('完整'));
 await p.fill('#name','黄色折叠伞');await p.fill('#info','伞柄系着紫色丝带');
 await p.selectOption('#loc','食堂');await p.fill('#desk','一食堂服务台');
 await p.fill('#when',F.day(1));await click('#entry button');await status('未来日期拦截',(await txt('#msg')).includes('晚于'));await shot('date','dialog');
 await p.fill('#when',F.day());await p.fill('#info','12345678901');await click('#entry button');await status('长号码拦截',(await txt('#msg')).includes('号码'));
 await p.fill('#info','伞柄系着紫色丝带');await click('#entry button');
 await status('新增后编号 L001',(await get()).records[0].id==='L001');
 await p.fill('#search','黄色');await status('台账关键词筛选',await p.locator('.item').count()===1);
 await click('#demo');await p.reload();await status('隐藏示例后仅保留新增记录',await p.locator('.item').count()===1);
 await click('nav a[href="#home"]');await p.fill('#text','黄色雨伞 紫色丝带');await p.selectOption('#place','食堂');await click('#finder .wide');
 await status('新记录参与检索',(await txt('.item')).includes('黄色折叠伞'));
 await click('nav a[href="#list"]');await click('.item');p.once('dialog',d=>d.accept());await click('#delete');await status('可删除自录数据',(await get()).records.length===16);
 await click('#demo');await click('a[href="#lab"]');await shot('lab','.lab');await click('[data-run="2"]');await shot('keys','.lab');
 await status('钥匙主色对照从 63 到 73',(await txt('.log')).includes('63 分')&&(await txt('.log')).includes('73 分'));
 await p.setViewportSize({width:390,height:844});await click('nav a[href="#home"]');await click('[data-ex="0"]');
 await status('390 像素宽的首页不横向溢出',await p.evaluate(()=>document.documentElement.scrollWidth===390));
 await status('未捕获到脚本错误',!errors.length);
 console.log('合计',messages.length,'项通过。浏览器',browser.version());
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
