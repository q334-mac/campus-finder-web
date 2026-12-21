'use strict';
const F=Finder, $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const safe=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const key='campus.finder.v1', view=$('#view'),box=$('#modal');
let data,notice,filter='all',search='',query=null,lastPage='',broken=false;
try{
 data=JSON.parse(localStorage.getItem(key)||'null')||{records:F.samples(),show:true,next:1};
 if(!Array.isArray(data.records)||!data.records.every(t=>['title','info','place','desk','date','id'].every(k=>typeof t[k]==='string'))) throw Error();
 // 示例日期按打开当天重算，保留演示归还状态。自行录入的日期保持不变。
 const seeds=F.samples();
 data.records=data.records.map(r=>r.demo?{...seeds.find(t=>t.id===r.id),claimed:r.claimed}:r);
 localStorage.setItem(key,JSON.stringify(data));
}catch(e){data={records:F.samples(),show:true,next:1};broken=true}
function save(){
 try{if(broken)throw Error();localStorage.setItem(key,JSON.stringify(data))}
 catch(e){broken=true}
 if(broken)$('#storage').textContent='当前仅临时保存，刷新会丢失更改';
}
save();
function toast(t){clearTimeout(notice);$('#toast').textContent=t;$('#toast').classList.add('show');notice=setTimeout(()=>$('#toast').classList.remove('show'),2500)}
const items=()=>data.records.filter(x=>data.show||!x.demo);
const opt=(text,value)=>`<option value="${safe(value)}">${safe(text)}</option>`;
const options=def=>opt(def,'')+F.places.map(p=>opt(p,p)).join('');
const dateLabel=d=>d===F.day()?'今天':d===F.day(-1)?'昨天':d.replaceAll('-','.');
const dateOf=e=>({...e,date:F.day(-e.ago)});
const validText=s=>/[\u4e00-\u9fa5a-z0-9]/i.test(s);
const sensitive=s=>/1[3-9]\d{9}|\d{8,}|[\w.-]+@[\w.-]+\./.test(s);
const cur=()=>['#list','#lab'].includes(location.hash)?location.hash:'#home';
function navigate(){
 const page=cur();
 all('nav a').forEach(a=>a.classList.toggle('active',a.hash===page));
 if(box.open)box.close();
 if(page==='#home')home();else if(page==='#list')list();else lab();
 if(lastPage!==page)window.scrollTo(0,0);
 lastPage=page;
}
function home(){
 view.innerHTML=`<section class="hero"><div><h1>今天丢了什么？</h1><p>写下记得的细节，看看哪件拾物最相似。</p></div>${banner()}</section>
 <div class="columns"><form id="finder" class="panel">
 <div class="spread"><h2>寻物线索</h2><button type="button" class="link" id="reset">清空</button></div>
 <label for="text">物品和特征</label><div class="field"><textarea id="text" maxlength="100" placeholder="例如，蓝色水杯，杯身有小熊贴纸"></textarea><small id="count"></small></div>
 <label for="place">可能丢失的地点</label><select id="place">${options('地点不确定')}</select>
 <label for="date">遗失日期 <small>选填</small></label><input id="date" type="date" max="${F.day()}">
 <p id="err" class="error" role="alert"></p><button class="primary wide">${icon('find',20)} 开始匹配</button>
 ${data.show?`<div class="try"><span>试试示例</span>${F.examples.map((e,i)=>`<button type="button" data-ex="${i}">${e.label}</button>`).join('')}</div>`:''}
 </form><section id="results" aria-live="polite"></section></div>`;
 function count(){$('#count').textContent=$('#text').value.length+' / 100'}
 function fill(q){$('#text').value=q?.text||'';$('#date').value=q?.date||'';$('#place').value=q?.place||'';count();$('#err').textContent=''}
 $('#text').oninput=count;
 $('#finder').oninput=()=>{$('#err').textContent='';if(query){query=null;results()}};
 $('#finder').onsubmit=e=>{
  e.preventDefault(); const text=$('#text').value.trim(),place=$('#place').value,date=$('#date').value;
  if(!validText(text)){$('#err').textContent='请先写下物品名称或特征。';return}
  query={text,place,date};results();
  if(innerWidth<761)$('#results').scrollIntoView({behavior:'smooth'});
 };
 $('#reset').onclick=()=>{query=null;fill(null);results();$('#text').focus()};
 all('[data-ex]').forEach(b=>b.onclick=()=>{const e=F.examples[b.dataset.ex];fill(dateOf(e));$('#finder').requestSubmit()});
 fill(query);results();
}
function card(item,r){
 const shape=F.parse(item.title);
 return `<button class="item" data-id="${safe(item.id)}">
 <span class="pic ${shape.color==='蓝'?'sky':shape.color==='白'?'cream':'mint'}">${objectArt(shape.type,shape.color,item.id)}</span>
 <span class="desc"><strong>${safe(item.title)}</strong><span class="intro">${safe(item.info)}</span><span class="meta">${icon('pin',15)} ${safe(item.place)} <i></i> ${dateLabel(item.date)}拾获 ${item.demo?'<em>示例</em>':''}</span></span>
 ${r?`<span class="score ${r.score>=65?'best':''}"><b>${r.score}</b> 匹配分</span>`:`<span class="status ${item.claimed?'off':''}">${item.claimed?'已归还':'待认领'}</span>`}
 ${icon('right')}</button>`;
}
function wire(rows=[]){all('.item').forEach(b=>b.onclick=()=>detail(data.records.find(x=>x.id===b.dataset.id),rows.find(r=>r.item.id===b.dataset.id)))}
function results(){
 const records=items().filter(x=>!x.claimed), rows=query?F.match(records,query).results:[];
 const recent=records.slice().sort((a,b)=>b.date.localeCompare(a.date)).slice(0,3);
 $('#results').innerHTML=`<div class="spread title"><h2>${query?'匹配结果':'最近拾获'} <small>${query?rows.length+' 条候选':records.length+' 件待认领'}</small></h2>
 <a class="link" href="#list">全部拾物 ${icon('arrow',16)}</a></div>
 ${(query?rows.map(r=>card(r.item,r)):recent.map(x=>card(x))).join('')||`<div class="empty panel">${icon('find',34)}<h3>${query?'没有找到相似物品':'暂无待认领物品'}</h3>${query?'试试物品的其他叫法，或放宽日期范围。':'可以登记新拾物，或在台账中显示示例。'}</div>`}
 <div class="note">${icon('light',17)} ${query?'点开物品查看分数依据。匹配分只用于排序，领取前请现场核对。':'可直接输入寻物线索。登记时请保留一处特征供现场核验。'}</div>`;
 wire(rows);
}
function modal(title,body){
 box.innerHTML=`<div class="spread"><h2>${title}</h2><button class="close" aria-label="关闭">${icon('close',21)}</button></div>${body}`;
 box.querySelector('.close').onclick=()=>box.close();
 if(!box.open)box.showModal();box.scrollTop=0;
}
function detail(item,r){
 const a=F.parse(item.title);
 modal('拾物详情',`<div class="summary"><span class="pic sky">${objectArt(a.type,a.color,item.id)}</span><div><h3>${safe(item.title)}</h3>${safe(item.info)}<div class="meta">${safe(item.id)} · ${item.demo?'示例 · ':''}${item.date} · ${safe(item.place)}</div></div></div>
 <div class="desk">${icon('pin')} 保管地点　<b>${safe(item.desk)}</b></div>
 ${r?`<section class="reason"><div class="spread"><h3>匹配依据</h3><strong>${r.score} 分</strong></div><div class="pointrow">${['文本相似','同类物品','主体颜色','拾获地点'].map((s,i)=>`<span>${s}<b>${r.points[i]>0?'+':''}${r.points[i]}</b></span>`).join('')}</div>
 <p>${r.points[2]<0?'颜色不同，请重点核对。':''}${query.place&&query.place!==item.place?'拾获地点与线索不一致。':''}${r.points[2]===15?'主体颜色相符。':''}${r.points[3]===10?'拾获地点与线索一致。':''}</p></section>`:''}
 ${item.claimed?'<p>这件物品已登记归还，撤销后会重新参与匹配。</p>':`<label class="check"><input id="ok" type="checkbox">${item.demo?'模拟已完成现场核验和交接':'已现场核对未公开细节并完成交接'}</label>`}
 <div class="buttons">${item.demo?'':'<button class="danger" id="delete">删除记录</button>'}<button class="primary" id="done" ${item.claimed?'':'disabled'}>${item.claimed?'撤销归还':'登记已归还'}</button></div>`);
 if($('#ok'))$('#ok').onchange=()=>$('#done').disabled=!$('#ok').checked;
 $('#done').onclick=()=>{item.claimed=!item.claimed;save();box.close();navigate();toast(item.claimed?'已归还，移出匹配列表':'已恢复为待认领')};
 if($('#delete'))$('#delete').onclick=()=>{if(confirm('确定永久删除这条拾物记录吗？')){data.records=data.records.filter(x=>x.id!==item.id);save();box.close();navigate();toast('记录已删除')}};
}
function list(){
 view.innerHTML=`<div class="spread heading"><div><h1>招领台账</h1><p>点击物品查看保管地点，核实交接后可登记归还。</p></div><label class="check"><input type="checkbox" id="demo" ${data.show?'checked':''}>显示示例</label></div>
 <div class="toolbar"><div class="tabs">${['全部','待认领','已归还'].map((n,i)=>`<button data-tab="${['all','open','closed'][i]}">${n}</button>`).join('')}</div><input id="search" type="search" placeholder="搜索物品、地点或编号" aria-label="搜索台账"></div><div class="grid" id="grid"></div>`;
 function draw(){
  all('[data-tab]').forEach(b=>b.classList.toggle('selected',filter===b.dataset.tab));
  const matches=items().filter(x=>(filter==='all'||x.claimed===(filter==='closed')) && [x.id,x.place,x.title,x.info,x.desk].some(s=>s.toLowerCase().includes(search.trim().toLowerCase())));
  $('#grid').innerHTML=matches.map(x=>card(x)).join('')||'<div class="panel empty">没有符合条件的记录</div>';wire();
 }
 $('#search').value=search;$('#search').oninput=e=>{search=e.target.value;draw()};
 all('[data-tab]').forEach(b=>b.onclick=()=>{filter=b.dataset.tab;draw()});
 $('#demo').onchange=e=>{data.show=e.target.checked;query=null;save();draw()};draw();
}
function add(){
 modal('登记拾物',`<form id="entry" novalidate><p>只写可公开的线索，留一处独有细节供现场核验。</p>
 <label for="name">物品名称</label><input id="name" maxlength="24" placeholder="如，绿色折叠伞">
 <label for="info">外观特征</label><input id="info" maxlength="80" placeholder="如，伞柄系着一条丝带">
 <div class="grid"><div><label for="loc">拾获地点</label><select id="loc">${options('请选择地点')}</select></div>
 <div><label for="when">拾获日期</label><input id="when" type="date" max="${F.day()}" value="${F.day()}"></div></div>
 <label for="desk">保管地点</label><input id="desk" maxlength="30" placeholder="如，图书馆服务台">
 <p id="msg" class="error" role="alert"></p><button class="primary wide">保存到台账</button></form>`);
 $('#entry').onsubmit=e=>{
  e.preventDefault();const [title,info,place,date,desk]=['name','info','loc','when','desk'].map(x=>$('#'+x).value.trim());
  const error=![title,info,place,date,desk].every(validText)?'请完整填写物品、特征、拾获地点、日期和保管地点。':date>F.day()?'拾获日期不能晚于今天。':sensitive([title,info,desk].join(' '))?'请去掉电话、长号码或电子邮箱。':'';
  if(error){$('#msg').textContent=error;return}
  data.records.unshift({id:'L'+String(data.next++).padStart(3,'0'),title,info,place,date,desk,demo:false,claimed:false});
  save();box.close();search='';filter='all';query=null;
  if(cur()==='#list')list();else location.hash='list';toast('已登记拾物，可在台账中查看');
 };
}
function lab(){
 view.innerHTML=`<div class="heading"><h1>匹配实验室</h1><p>用固定的 16 条模拟记录复现检索过程，台账修改不影响实验。</p></div>
 <div class="panel lab"><div class="spread"><h2>检索调试</h2><div class="tabs">${F.examples.map((x,i)=>`<button data-run="${i}">${x.label}</button>`).join('')}</div></div><div id="trace"></div></div>`;
 function run(i){
  const ex=dateOf(F.examples[i]),sample=F.samples(),m=F.match(sample,ex),old=F.match(sample,ex,true);
  all('[data-run]').forEach(b=>b.classList.toggle('selected',Number(b.dataset.run)===i));
  const lead=m.results[0],prev=old.rows.find(r=>r.item.id===lead.item.id);
  $('#trace').innerHTML=`<div class="debug"><strong>${ex.text}</strong>　${ex.place} · ${ex.date}
  <div>归一化　${m.q.text}　　类别　${m.q.type}　　主色　${m.q.color||'未指定'}</div></div>
  <div class="log">主色规则对照　首个颜色词　${old.q.color||'未指定'}（${prev.score} 分）　→　主体颜色　${m.q.color||'未指定'}（${lead.score} 分）</div>
  <div class="table"><table><thead><tr><th>编号</th><th>拾物名称</th><th>余弦值</th><th>文本</th><th>类别</th><th>颜色</th><th>地点</th><th>结果</th></tr></thead><tbody>${m.rows.filter(r=>r.p.type===m.q.type).map(r=>`<tr><td>${r.item.id}</td><td>${r.item.title}</td><td>${r.cosine.toFixed(3)}</td>${r.points.map(p=>`<td>${p}</td>`).join('')}<td><b>${r.blocked||r.score+' 分'}</b></td></tr>`).join('')}</tbody></table></div>
  <p>仅展示同类物品。文本分为余弦值乘 50 后四舍五入，类别相同加 25 分，主色相同加 15 分、冲突减 10 分，地点相同加 10 分。</p>`;
 }
 all('[data-run]').forEach(b=>b.onclick=()=>run(Number(b.dataset.run)));run(0);
}
$('#add').onclick=add;
window.addEventListener('hashchange',navigate);
window.addEventListener('storage',e=>{if(e.key===key)location.reload()});navigate();
