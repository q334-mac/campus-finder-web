/* 校园寻物助手 | 可独立运行的本地检索模块。无网络请求。 */
(function(scope) {
  'use strict';
  const types = {
    水杯: /保温水杯|保温杯|随行杯|马克杯|玻璃杯|水瓶|水壶|杯子|水杯|茶杯|运动杯|咖啡杯|杯/g,
    雨伞: /折叠伞|遮阳伞|太阳伞|晴雨伞|长柄伞|雨伞|洋伞|伞/g,
    钥匙: /钥匙串|钥匙|锁匙/g, 耳机: /蓝牙耳机|无线耳机|耳机|airpods?/g,
    背包: /双肩包|书包|背包/g, 本子: /笔记本电脑|笔记本子|笔记本|记事本|手账本|日记本|本子/g,
    电脑: /笔记本电脑|电脑|平板|ipad/g, 眼镜: /近视镜|眼镜|墨镜/g,
    钱包: /钱包|钱夹/g, 校园卡: /学生卡|一卡通|校园卡|饭卡/g, 手机: /手机|iphone/g,
    充电宝: /移动电源|充电宝/g, 鼠标: /鼠标/g, 文具袋: /笔袋|铅笔盒|文具袋|文具盒/g,
    衣物: /外套|卫衣|帽衫|棉服|羽绒服|衣服/g
  };
  const colors = '蓝黑白粉绿黄红灰紫橙棕银金';
  const places=['图书馆','教学楼','食堂','操场','体育馆','宿舍区','实验楼','其他区域'];
  const seed=[
    ['深蓝色保温杯','杯身有小熊贴纸，杯盖带提环。',0,0,'图书馆一楼服务台'],
    ['浅蓝色运动水壶','透明吸管，侧面印有容量刻度。',3,1,'体育器材室'],
    ['白色水杯','杯身印着小雏菊，配有硅胶杯套。',0,1,'图书馆一楼服务台'],
    ['蓝色随行杯','黑色防滑底，杯盖有一处划痕。',2,4,'一食堂值班室'],
    ['黑色折叠伞','木纹手柄，腕带上系着红绳。',1,0,'教学楼门卫室'],
    ['浅绿色雨伞','有一圈白色花边，配同色伞套。',0,1,'图书馆一楼服务台'],
    ['蓝色长柄伞','弯柄，伞布有星星图案。',2,2,'一食堂值班室'],
    ['银色钥匙串','两把钥匙，挂着小黄鸭挂件。',2,0,'一食堂值班室'],
    ['宿舍钥匙','一把铜钥匙，挂着蓝色编织绳。',5,1,'宿舍值班室'],
    ['黑色钥匙包','拉链小包，内有门禁扣和钥匙。',4,2,'体育馆服务台'],
    ['白色蓝牙耳机','充电盒上套着绿色恐龙保护套。',4,0,'体育馆服务台'],
    ['黑色耳机','有线入耳式，线缆上带有收纳扣。',6,3,'实验楼值班室'],
    ['灰色双肩包','侧袋有水渍，拉链上有橙色丝带。',1,1,'教学楼门卫室'],
    ['黑色书包','前袋有反光条，侧面缝有布标。',3,2,'体育器材室'],
    ['绿色笔记本','封面画着山和月亮，方格内页。',0,0,'图书馆一楼服务台'],
    ['棕色记事本','皮质封面，夹着一张枫叶书签。',1,3,'教学楼门卫室']
  ];
  function day(delta=0,base=new Date()) {
    const d=new Date(base);d.setDate(d.getDate()+delta);
    return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
  }
  function samples(base) {
    return seed.map(([title,info,p,ago,desk],i)=>({
      id:'S'+String(i+1).padStart(2,'0'),title,info,place:places[p],date:day(-ago,base),desk,claimed:false,demo:true
    }));
  }
  function parse(raw,baseline=false) {
    let text=raw.normalize('NFKC').toLowerCase().replace(/藏青|天青/g,'蓝').replace(/米白|乳白/g,'白').replace(/淡粉/g,'粉');
    let color=(text.match(new RegExp('['+colors+']'))||[''])[0];
    let first=Infinity,type='';
    for (const [name,rule] of Object.entries(types)) {
      const i=text.search(rule);
      if(i!==-1 && (i<first || (i===first && name==='电脑'))) { first=i;type=name; }
    }
    // 主色优先从物品名前提取，避免误读挂件和贴纸的颜色。
    if(!baseline) {
      const head=type?text.slice(0,first):text.split(/[，。;；]/)[0];
      const before=head.match(new RegExp('(['+colors+'])色?[^'+colors+'，。；;]{0,5}$'));
      const after=type?text.slice(first).replace(types[type],type).slice(type.length).match(new RegExp('^(?:是|为|主体是|整体是|，| +)?(['+colors+'])色(?:的|$|，|。| )')):null;
      color=before?before[1]:after?after[1]:'';
    }
    if(type) text=text.replace(types[type],(part,i)=>part==='杯' && i!==first?part:type);
    text=text.replace(/深|浅|淡|色|我的|一个|一把|一只|一串|丢了|丢失|遗失|不见了|寻找|找一下|落下|有个|的|上有|有一张|有一只|带有|[^\u4e00-\u9fa5a-z0-9]/g,'');
    const terms=[...text];
    for(let i=0;i<text.length-1;i++) terms.push(text.slice(i,i+2));
    return {type,color,text,terms};
  }
  function index(records,baseline) {
    const df=new Map();
    const docs=records.map(item=>{
      const p=parse(item.title+'，'+item.info,baseline);
      for(const term of new Set(p.terms)) df.set(term,(df.get(term)||0)+1);
      return {item,p};
    });
    function vector(terms) {
      const v=new Map();
      for(const t of terms) v.set(t,(v.get(t)||0)+1);
      let sum=0;
      for(const [t,n] of v) {
        const f=n*(1+Math.log((1+docs.length)/(1+(df.get(t)||0))));
        v.set(t,f);sum+=f*f;
      }
      const norm=Math.sqrt(sum)||1;
      for(const [t,f] of v) v.set(t,f/norm);
      return v;
    }
    return {docs,vector};
  }
  function match(records,query,baseline=false) {
    const open=records.filter(x=>!x.claimed),{docs,vector}=index(open,baseline);
    const q=parse(query.text,baseline),v=vector(q.terms);
    const rows=docs.map(({item,p})=>{
      let cosine=0;const common=[];
      for(const [t,w] of vector(p.terms)) if(v.has(t)) {
        cosine+=v.get(t)*w;
        if(t.length===2) common.push(t);
      }
      const sameType=!!q.type && q.type===p.type;
      const conflict=q.type && p.type && !sameType;
      const differentColor=!!(q.color && p.color && q.color!==p.color);
      const old=!!(query.date && item.date<query.date);
      const blocked=old?'拾获早于遗失':conflict?'类别不同':(!sameType && !common.length)?'线索不足':'';
      const points=[Math.round(Math.min(1,cosine)*50),sameType?25:0,
        differentColor?-10:q.color && q.color===p.color?15:0,
        query.place && query.place===item.place?10:0];
      const score=Math.max(0,points.reduce((a,b)=>a+b,0));
      return {item,p,common,cosine,points,score,blocked:blocked||(score<10?'分数过低':'')};
    });
    const sort=(a,b)=>b.score-a.score||b.item.date.localeCompare(a.item.date)||a.item.id.localeCompare(b.item.id);
    return {q,rows:rows.sort(sort),results:rows.filter(r=>!r.blocked)};
  }
  const examples=[
    {label:'保温杯',text:'蓝色水杯，杯身有小熊贴纸',place:'图书馆',ago:1,want:'S01'},
    {label:'折叠伞',text:'黑色雨伞，木纹手柄系着红绳',place:'教学楼',ago:0,want:'S05'},
    {label:'钥匙串',text:'两把钥匙带小黄鸭挂件',place:'食堂',ago:1,want:'S08'},
    {label:'耳机',text:'白色无线耳机，绿色恐龙保护套',place:'体育馆',ago:0,want:'S11'}
  ];
  const api={parse,match,samples,places,day,examples};
  if(typeof module!=='undefined') module.exports=api;else scope.Finder=api;
})(globalThis);
