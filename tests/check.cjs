// 运行方式：在工程目录执行 node tests/check.cjs
const assert=require('node:assert/strict'),F=require('../engine.js'),records=F.samples();
let count=0;
function check(name,actual,expected){
 assert.deepEqual(actual,expected,name);
 console.log('PASS',++count,name,JSON.stringify(actual));
}
const cases=[
 ['蓝色杯子上贴着一只熊','S01'],['折叠伞 黑色 木柄','S05'],
 ['银色锁匙 小黄鸭','S08'],['恐龙耳机壳','S11'],['绿色记事本 山和月亮','S15'],
 ['有反光条的双肩包','S14'],['带枫叶书签的本子','S16'],['木纹手柄','S05'],
 ['耳机 有线 收纳扣','S12'],['灰色书包 橙色丝带','S13'],
 ['蓝色长柄雨伞 星星','S07'],['宿舍锁匙 编织绳','S09']
];
let hit=0,literal=0;
for(const [text,want] of cases){
 const item=F.match(records,{text}).results[0]?.item;
 const exact=records.find(r=>(r.title+r.info).includes(text));
 if(exact?.id===want)literal++;
 if(item?.id===want)hit++;
 check(text,item?.id,want);
}
console.log('预设改写样例，首位命中数：整句包含',literal,'/',cases.length,'；综合检索',hit,'/',cases.length);
for(const e of F.examples)check(e.label+'示例',F.match(records,{...e,date:F.day(-e.ago)}).results[0]?.item.id,e.want);
const q={...F.examples[0],date:F.day(-1)};
const r=F.match(records,q);
check('水杯得分',r.results.map(v=>v.score),[91,46,42]);
check('颜色冲突扣分',r.results[2].points[2],-10);
check('过早拾获',r.rows.find(r=>r.item.id==='S04').blocked,'拾获早于遗失');
check('挂件颜色不等于主色',F.parse('两把钥匙带小黄鸭挂件').color,'');
check('单独颜色不匹配',F.match(records,{text:'蓝色'}).results.length,0);
check('无关物品',F.match(records,{text:'猫咪项链'}).results.length,0);
check('已归还不显示',F.match(records.map((x,i)=>({...x,claimed:!i})),q).rows.some(x=>x.item.id==='S01'),false);
check('空台账',F.match([],q).results.length,0);
console.log('合计',count,'项通过，仅检查预设样例。');
