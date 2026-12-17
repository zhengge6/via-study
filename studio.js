(() => {
'use strict';
const K=window.StudyStudio, host=document.getElementById('studio');
let courses;
try {courses=K.catalogue(window.STUDY_COURSES)} catch(error) {const p=document.createElement('p');p.className='empty';p.textContent='课程资料未能载入：'+error.message;host.replaceChildren(p);return;}
const text=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const h=K.href;
const n={overview:'总览',map:'知识导图',terms:'术语索引',quick:'速学卡',bank:'题库',progress:'复盘'};
const modes={all:'全部范围',final:'期末',entrance:'考研',general:'通用'};
let db=null;
try {db=window.localStorage}catch{}
const drafts=new Map();
const draft=()=>{const id=course.id+'/'+key;if(!drafts.has(id))drafts.set(id,{});return drafts.get(id);};
let course,page,key,progress,filter='',scope='all',status='all',conceptFilter='', openSolution=false, attempt, mapView, epoch=0;
const L=() => course.modules;
const can=v=>L().includes(v);
const list=(it)=>[...it.values()];
const link=(view,id,label,cls='')=>'<a class="'+cls+'" href="'+h(course.id,view,id)+'">'+text(label)+'</a>';
const conceptLink=(id,label,cls='')=>link(can('quick')?'quick':can('map')?'map':can('terms')?'terms':'overview',id,label,cls);
const sourceLink=id=>{
  const s=course.sources.get(id);if(!s)return '';
  const url=K.safeURL(s.url), name=K.SOURCE[s.kind]+' · '+s.title;
  return url?'<a class="evidence" href="'+text(url)+'" target="_blank" rel="noopener noreferrer" title="'+text(s.note||'')+'">'+text(name)+' ↗</a>':'<span class="evidence" title="'+text(s.note||'')+'">'+text(name)+'</span>';
};
const relatedFor=c=>c&&(course.linked.get(c.id)||[]);
const solved=q=>/^(correct|mastered)$/.test(progress.questions[q.id]||'');
const counts=()=>({known:list(course.concepts).filter(c=>progress.checked[c.id]).length,done:list(course.questions).filter(solved).length,review:list(course.questions).filter(q=>progress.questions[q.id]==='review').length});
const note=(body)=>'<p class="empty">'+text(body)+'</p>';
function scopeSel(){
 const choices=[['all','全部范围'],['final','期末'],['entrance','考研'],['general','通用']];
 return '<label class="sr" for="scopePick">复习范围</label><select id="scopePick" class="toolbar-control" data-state="scope">'+choices.map(([k,v])=>'<option value="'+k+'"'+(k===scope?' selected':'')+'>'+v+'</option>').join('')+'</select>';
}
function findBar(placeholder){
 return '<div class="toolbar"><label class="search"><span aria-hidden="true">⌕</span><span class="sr">搜索</span><input type="search" id="search" value="'+text(filter)+'" placeholder="'+placeholder+'" autocomplete="off"></label>'+scopeSel()+'</div>';
}
const chapterTitle=c=>course.chapters.get(c.chapter)?.title||'';
const describes=(q)=>{
 const raw=progress.questions[q.id];return raw==='review'?'待重做':solved(q)?'已掌握':'未做';
};
function routeSync(){
 const old=course?.id;
 let last;
 try{last=db?.getItem('study-studio:last-course');}catch{}
 const next=K.route(location.hash,courses,last);
 course=next.course;page=next.page;key=next.selected;
 if(old!==course.id){
  filter='';scope='all';status='all';progress=K.readProgress(db,course.id);
  try{db?.setItem('study-studio:last-course',course.id);}catch{}
 }else{filter='';status='all';}
 if(!location.hash.startsWith('#/course/'))history.replaceState(null,'',h(course.id,page,key));
 const args=new URLSearchParams(location.hash.split('?')[1]||'');
 conceptFilter=course.concepts.has(args.get('concept'))?args.get('concept'):'';
 openSolution=false;attempt=undefined;
 if(page!=='overview'&&!args.size){save({resume:h(course.id,page,key)});}
 document.title=course.title+' · '+n[page]+' | 复习研习社';
 render();
}
function save(fields){progress=K.patchProgress(db,course.id,fields,progress);}
function shell(view){
 const cnt=counts();
 const logo='<a class="brand" href="'+h(course.id)+'"><img src="studio.svg" alt="" width="41" height="41"><span><b>复习研习社</b><small>课程工作台</small></span></a>';
 const picker='<label class="switcher"><span>当前课程</span><select class="course-select" id="coursePicker" aria-label="当前课程">'+list(courses).map(c=>'<option value="'+c.id+'"'+(c.id===course.id?' selected':'')+'>'+text(c.title)+'</option>').join('')+'</select></label>';
 const nav='<nav class="main-nav" aria-label="学习路径">'+L().map(v=>'<a href="'+h(course.id,v)+'"'+(v===page?' aria-current="page"':'')+'>'+n[v]+'</a>').join('')+'</nav>';
 const header='<header class="site-header"><div class="header-shell">'+logo+picker+nav+'</div></header>';
 const footer='<footer class="site-footer"><span>进度只保存在当前浏览器和当前课程，不自动同步。</span><span>'+cnt.done+'/'+course.questions.size+' 题已掌握</span></footer>';
 return header+'<main id="workspace" tabindex="-1">'+view+'</main>'+footer;
}
function cover(){
 const cnt=counts(), start=can('map')?'map':can('quick')?'quick':can('bank')?'bank':'overview';
 const cont=progress.resume&&progress.resume.startsWith('#/course/'+course.id+'/')?progress.resume:h(course.id,start);
 const num=(curr,max)=>max?Math.round(curr/max*100):0;
 return '<section class="cover"><div><p class="eyebrow">课程工作区 <span></span> '+K.MODE[course.mode]+(list(course.sources).every(s=>s.kind==='self-authored')?' · 自编示例':' · 复习')+'</p><h1>'+text(course.title)+'</h1><p class="intro">'+text(course.subtitle||'从章节、概念到做题和复盘。')+'</p><div class="cover-actions"><a class="button hot" href="'+text(cont)+'">'+(progress.resume?'继续上次学习':'从学习路径开始')+' <span aria-hidden="true">→</span></a>'+(can('bank')?link('bank','','直接做题','button quiet'):'')+'</div></div><aside class="meter"><h2>这一门的进度</h2><p><strong>'+cnt.known+'</strong> / '+course.concepts.size+' 概念已学</p><progress value="'+num(cnt.known,course.concepts.size)+'" max="100" aria-label="概念完成度"></progress><p><strong>'+cnt.done+'</strong> / '+course.questions.size+' 题已掌握</p><progress value="'+num(cnt.done,course.questions.size)+'" max="100" aria-label="题目完成度"></progress></aside></section>'+
 '<section class="landing"><h2>从章节进入</h2>'+list(course.chapters).map((ch,i)=>{
 const cs=course.order.get(ch.id);
 return '<article class="chapter-entry"><span class="ordinal">'+String(i+1).padStart(2,'0')+'</span><div><h3>'+text(ch.title)+'</h3><p>'+cs.length+' 个概念 · '+new Set(cs.flatMap(c=>relatedFor(c).map(q=>q.id))).size+' 道关联题</p></div>'+(cs[0]?conceptLink(cs[0].id,'开始学习 →','text-link'):'')+'</article>';
 }).join('')+'</section>'+sourceInfo();
}
function sourceInfo(){
 return '<details class="source-directory"><summary>资料范围与来源说明</summary><p>演示题是自编练习，不是考试原题。课程可另行配置教材、官方考试范围、可分享的课件或往年题，明确区分来源；资料类型本身不承诺未来试卷会出原题。</p><ul>'+list(course.sources).map(s=>'<li>'+sourceLink(s.id)+(s.note?' <small>'+text(s.note)+'</small>':'')+'</li>').join('')+'</ul></details>';
}
function frame(title,subtitle,inside,tool=''){
 return '<header class="view-head"><p class="eyebrow">'+text(course.title)+' <span></span> '+K.MODE[course.mode]+'</p><h1>'+title+'</h1><p>'+subtitle+'</p>'+tool+'</header>'+inside;
}
function overviewMap(){
 if(key)return frame('知识导图','按章看概念，点击可返回完整图或继续做题。','<div class="focus-layout"><aside class="focus-aside">'+mapCatalogue()+'</aside><div>'+conceptPanel(course.concepts.get(key))+'</div></div>');
 return frame('知识导图','点击分支下的概念进入学习；图解、术语、题目和速学卡都指向同一个概念。','<section class="map-zone" aria-label="互动思维导图"><div class="panel-head"><div><h2>概念如何关联</h2><p>可拖动、缩放，点概念名称进入详情。</p></div><button class="button quiet" data-action="fit" type="button">复位画布</button></div><svg id="studio-map" aria-label="'+text(course.title)+' 思维导图"></svg></section>'+mapCatalogue());
}
function mapCatalogue(){
 return '<div class="map-list"><h2>章节与概念</h2>'+list(course.chapters).map(ch=>{
 const selection=course.order.get(ch.id);
 return '<section class="map-chapter"><h3>'+text(ch.title)+'</h3><ul>'+selection.map(c=>'<li>'+link('map',c.id,c.title,'concept-line'+(c.id===key?' selected':''))+'<span>'+relatedFor(c).length+' 题</span></li>').join('')+'</ul></section>';
 }).join('')+'</div>';
}
function renderMarkmap(){
 const svg=host.querySelector('#studio-map');if(!svg)return;
 if(!window.markmap?.Markmap){
  svg.closest('.map-zone').remove();return;
 }
 const stamp=epoch;
 const conceptual={content:text(course.title),children:list(course.chapters).map(ch=>({
  content:text(ch.title),children:course.order.get(ch.id).map(c=>({
   content:'<a href="'+h(course.id,'map',c.id)+'">'+text(c.title)+'</a>',
   children:[{content:text(c.summary),children:[]}]
  }))
 }))};
 try {
  const mm=window.markmap.Markmap.create(svg,{autoFit:true,duration:180,color:(a)=>['#225e49','#ad572c','#536b8c'][Math.min(2,a.state?.depth||0)],maxWidth:matchMedia('(max-width:600px)').matches?128:225,spacingHorizontal:52,spacingVertical:10,initialExpandLevel:3,fitRatio:.94},conceptual);
  mapView=mm;Promise.resolve(mm?.fit()).catch(()=>{if(stamp===epoch)svg.closest('.map-zone')?.remove();});
 } catch {svg.closest('.map-zone')?.remove();}
}
function terms(){
 const listTerms=list(course.concepts).filter(c=>K.genericScope(c,scope)).filter(c=>!key||c.id===key).flatMap(c=>(c.terms||[]).map(term=>({c,term}))).filter(({c,term})=>K.matches(filter,c.title,term.label,term.definition));
 const selected=key?link('terms','','查看全部术语','text-link'):'';
 return frame('术语索引','用通俗解释读懂专业词，再跳到完整图解或相关练习。',selected+'<div class="term-list">'+(listTerms.map(({c,term})=>'<article class="definition"><div><p class="kicker">'+text(chapterTitle(c))+'</p><h2>'+text(term.label)+'</h2><p>'+text(term.definition)+'</p></div><aside>'+conceptLink(c.id,'查看图解 →','text-link')+(can('bank')&&relatedFor(c)[0]?link('bank',relatedFor(c)[0].id,'做关联题 →','text-link'):'')+'</aside></article>').join('')||note('找不到匹配的术语，试试其他关键词或范围。'))+'</div>',findBar('搜索术语、定义'));
}
function quick(){
 if(key)return frame('速学卡','定义、公式与图解在一处，学完直接练这个考点。',link('quick','','← 全部速学卡','text-link back')+conceptPanel(course.concepts.get(key)));
 const cards=list(course.concepts).filter(c=>K.genericScope(c,scope)&&K.matches(filter,c.title,c.summary,(c.terms||[]).map(t=>t.label)));
 return frame('速学卡','考前按要点阅读，想深入时直接展开对应图解和题目。','<div class="grid">'+(cards.map(c=>'<article class="concept-card"><p class="kicker">'+text(chapterTitle(c))+(c.examFocus?' · 范围内':'')+'</p><h2>'+link('quick',c.id,c.title)+'</h2><p>'+text(c.summary)+'</p><div>'+link('quick',c.id,'看图解与公式 →','text-link')+(can('bank')&&relatedFor(c)[0]?link('bank',relatedFor(c)[0].id,'练本考点 →','text-link'):'')+'</div></article>').join('')||note('没有匹配的概念。'))+'</div>',findBar('按概念名称、符号或术语找速学卡'));
}
function conceptPanel(c){
 if(!c)return note('这个概念未找到。');
 const formulas=(c.formulas||[]).map(f=>'<div class="formula"><code>'+text(f.expression)+'</code><span>'+text(f.note)+'</span></div>').join('');
 const meanings=(c.terms||[]).map(t=>'<dt>'+text(t.label)+'</dt><dd>'+text(t.definition)+'</dd>').join('');
 const qs=relatedFor(c);
 return '<article class="concept-detail"><header><p class="kicker">'+text(chapterTitle(c))+(c.examFocus?' · 范围内':'')+'</p><h2>'+text(c.title)+'</h2><p class="takeaway">'+text(c.summary)+'</p></header><div class="concept-body"><div><h3>怎么理解</h3><p class="explanation">'+text(c.explanation||c.summary)+'</p>'+(formulas?'<section><h3>公式与适用条件</h3>'+formulas+'</section>':'')+(meanings?'<section><h3>术语与符号</h3><dl>'+meanings+'</dl></section>':'')+'</div><aside><h3>对应图解</h3>'+(c.visual?'<div class="visual-slot" data-visual="'+c.id+'"></div>':note('本概念未配置图解。'))+'</aside></div><footer class="concept-footer"><button class="button '+(progress.checked[c.id]?'quiet':'hot')+'" data-action="learn" data-id="'+c.id+'" aria-pressed="'+!!progress.checked[c.id]+'">'+(progress.checked[c.id]?'✓ 已学 · 撤销':'标记已学')+'</button><div class="source-line">'+(c.sourceIds||[]).map(sourceLink).join('')+'</div></footer>'+
 (can('bank')&&qs.length?'<section class="association"><h3>练这个考点</h3><div>'+qs.map(q=>link('bank',q.id,q.title,'pill-link')).join('')+' <a class="text-link" href="'+h(course.id,'bank')+'?concept='+c.id+'">只刷本考点 →</a></div></section>':'')+
 ((c.related||[]).length?'<section class="association"><h3>相邻概念</h3><div>'+c.related.map(id=>conceptLink(id,course.concepts.get(id).title,'pill-link')).join('')+'</div></section>':'')+
 '</article>';
}
function bank(){
 if(key)return frame('题库','先独立作答；要想起考点时才打开相应知识卡。',link('bank','','← 全部题目','text-link back')+question(course.questions.get(key)));
 const qs=list(course.questions).filter(q=>K.genericScope(q,scope)&&(!conceptFilter||q.conceptIds.includes(conceptFilter))&&K.matches(filter,q.title,q.stem,...q.conceptIds.map(id=>course.concepts.get(id).title))&&(status==='all'||(status==='review'?progress.questions[q.id]==='review':status==='solved'?solved(q):!progress.questions[q.id])));
 const buttons='<div class="segments" role="group" aria-label="答题状态">'+[['all','全部'],['fresh','未做'],['review','待重做'],['solved','已掌握']].map(([s,l])=>'<button type="button" data-action="status" data-id="'+s+'" aria-pressed="'+(status===s)+'">'+l+'</button>').join('')+'</div>';
 const content=(conceptFilter?'<p class="focus-filter">筛选考点：'+text(course.concepts.get(conceptFilter).title)+' '+link('bank','','清除','text-link')+'</p>':'')+buttons+
 '<div class="question-list">'+(qs.map((q,i)=>'<article class="question-row"><div><p class="kicker">'+text(K.SOURCE[course.sources.get(q.sourceId).kind])+' · '+text(q.type==='single'?'单选':q.type==='boolean'?'判断':'简答')+'</p><h2>'+link('bank',q.id,q.title)+'</h2><p>'+q.conceptIds.map(id=>text(course.concepts.get(id).title)).join('、')+'</p></div><span class="status '+(solved(q)?'good':progress.questions[q.id]==='review'?'review':'')+'">'+describes(q)+'</span></article>').join('')||note('当前筛选下没有题目。'))+'</div>';
 return frame('题库','每道题都能回到考点，卡壳时再看提示和解析。',content,findBar('搜题目、考点'));
}
function linkedStem(q) {
 const labels=q.conceptIds.flatMap(id=>(course.concepts.get(id).terms||[]).flatMap(t=>[t.label,...(t.aliases||[]),t.label.split(/\s+/,1)[0]].map(label=>({id,label})))).filter(t=>t.label.length>1).sort((a,b)=>b.label.length-a.label.length);
 if(!labels.length)return text(q.stem);
 const val=q.stem;let out='',start=0;
 while(start<val.length){
  const matches=labels.map(t=>({...t,at:val.indexOf(t.label,start)})).filter(t=>t.at!==-1).sort((a,b)=>a.at-b.at||b.label.length-a.label.length);
  if(!matches.length){out+=text(val.slice(start));break;}
  const hit=matches[0];out+=text(val.slice(start,hit.at))+'<button class="signal-term" type="button" data-action="term" data-id="'+hit.id+'" title="展开对应考点">'+text(hit.label)+'</button>';
  start=hit.at+hit.label.length;
 }
 return out;
}
function question(q){
 if(!q)return note('这道题未找到。');
 const selection=q.type==='single'?q.options:q.type==='boolean'?['正确','错误']:null;
 const marked=progress.questions[q.id], hasGrade=attempt!==undefined, correct=hasGrade?K.grade(q,attempt):null;
 const value=attempt===undefined?draft().choice:attempt;
 const idx=q.type==='boolean'?(value===true?0:value===false?1:undefined):value;
 const options=selection?'<fieldset class="answers"><legend class="sr">选择答案</legend>'+selection.map((o,i)=>'<label class="option"><input type="radio" name="answer" value="'+i+'"'+(idx===i?' checked':'')+'><span class="letter">'+String.fromCharCode(65+i)+'</span><span>'+text(o)+'</span></label>').join('')+'</fieldset>':'<label class="written">写下思路（可选）<textarea name="written" rows="4" placeholder="先写已知、判断或所用方法。不会自动判分。">'+text(typeof attempt==='string'?attempt:draft().written||'')+'</textarea></label>';
 const feedback=hasGrade?(correct===true?'<p class="feedback good" role="status">回答正确。</p>':correct===false?'<p class="feedback review" role="status">未答对，已放入待重做。</p>':'<p class="feedback" role="status">已展开展示用参考答案；请自己判断是否掌握。</p>'):'';
 const expected=q.type==='single'?String.fromCharCode(65+q.answer)+'．'+q.options[q.answer]:q.type==='boolean'?(q.answer?'正确':'错误'):q.answer;
 const answer=openSolution?'<section class="solution"><h3>分步解答</h3><p class="takeaway">'+text(expected)+'</p><ol>'+q.solution.map(s=>'<li>'+text(s)+'</li>').join('')+'</ol></section>':'';
 const knowledge=q.conceptIds.map(id=>course.concepts.get(id));
 const jumps=knowledge.map(c=>'<details class="question-concept" data-knowledge="'+c.id+'"><summary>'+text(c.title)+'</summary><p>'+text(c.summary)+'</p>'+(c.visual?'<div class="visual-slot" data-visual="'+c.id+'"></div>':'')+conceptLink(c.id,'看完整考点 →','text-link')+'</details>').join('');
 const all=list(course.questions),next=all[all.findIndex(x=>x.id===q.id)+1];
 return '<div class="workbench"><article class="question-detail"><p class="kicker">'+sourceLink(q.sourceId)+'</p><h2>'+text(q.title)+'</h2><p class="stem">'+linkedStem(q)+'</p><form id="questionForm" data-q="'+q.id+'">'+options+
 '<div class="line-actions"><button type="submit" class="button hot">'+(selection?'核对答案':'对照参考答案')+'</button><button type="button" data-action="solution" class="button quiet">'+(openSolution?'收起解析':'直接看解析')+'</button></div></form>'+feedback+answer+
 '<footer class="concept-footer"><div class="line-actions"><button type="button" data-action="flag" data-id="review" aria-pressed="'+(marked==='review')+'" class="button quiet">待重做</button><button type="button" data-action="flag" data-id="mastered" aria-pressed="'+solved(q)+'" class="button quiet">已掌握</button></div>'+(next?link('bank',next.id,'下一题 →','text-link'):'')+'</footer></article>'+
 '<aside class="question-side"><h3>对应考点</h3><p>按需展开，不影响当前作答。</p>'+jumps+'</aside></div>';
}
function review(){
 const cnt=counts(),done=list(course.concepts).filter(c=>progress.checked[c.id]),wrong=list(course.questions).filter(q=>progress.questions[q.id]==='review');
 return frame('复盘','只显示这一门在当前浏览器的学习记录。','<div class="review-grid"><article class="review-stat"><p>概念已学</p><strong>'+cnt.known+' / '+course.concepts.size+'</strong></article><article class="review-stat"><p>题目已掌握</p><strong>'+cnt.done+' / '+course.questions.size+'</strong></article><article class="review-stat"><p>待重做</p><strong>'+cnt.review+'</strong></article></div><div class="grid"><article class="concept-card"><h2>回来再做</h2>'+(wrong.length&&can('bank')?wrong.map(q=>link('bank',q.id,q.title,'pill-link')).join(''):note('暂时没有待重做题。'))+'</article><article class="concept-card"><h2>已看过的考点</h2>'+(done.length?done.map(c=>conceptLink(c.id,c.title,'pill-link')).join(''):note('学完一个概念后，可以点标记已学。'))+'</article></div>');
}
function render(){
 const keep=window.scrollY;
 epoch++;
 try{mapView?.destroy();}catch{}mapView=null;
 host.innerHTML=shell(([cover,overviewMap,terms,quick,bank,review])[K.VIEWS.indexOf(page)]());
 for(const target of host.querySelectorAll('[data-visual]')){
   const c=course.concepts.get(target.dataset.visual);
   const build=window.STUDY_VISUALS?.[c.visual.kind];
   if(typeof build!=='function'){target.innerHTML=note('此模板未启用 '+c.visual.kind+' 图解。');continue;}
   try{const node=build(c.visual);if(node instanceof Element)target.replaceChildren(node);else target.innerHTML=note('图解模块未返回可用节点。');}
   catch{target.innerHTML=note('图解未能载入，文字内容仍可使用。');}
 }
 if(page==='map'&&!key)renderMarkmap();
 if(keep)window.scrollTo(0,Math.min(keep,document.body.scrollHeight-innerHeight));
}
host.addEventListener('input',event=>{
 if(event.target.name==='written'&&page==='bank'&&key){draft().written=event.target.value;return;}
 if(event.target.id!=='search')return;
 const at=event.target.selectionStart||0;filter=event.target.value;render();const s=host.querySelector('#search');s?.focus({preventScroll:true});
 try{s?.setSelectionRange(at,at);}catch{}
});
host.addEventListener('change',event=>{
 if(event.target.id==='coursePicker'){if(courses.has(event.target.value))location.hash=h(event.target.value);return;}
 if(event.target.dataset.state==='scope'){scope=event.target.value;render();host.querySelector('#scopePick')?.focus();return;}
 const form=event.target.closest('#questionForm');
 if(form&&event.target.name==='answer'){
   const v=Number(event.target.value);draft().choice=course.questions.get(key).type==='boolean'?v===0:v;
   // Preserve selection in this DOM, but do not grade or reveal anything until submit.
   attempt=undefined;
 }
});
host.addEventListener('submit',event=>{
 const form=event.target;if(form.id!=='questionForm')return;event.preventDefault();
 const q=course.questions.get(form.dataset.q), fields=new FormData(form);
 if(q.type==='written')attempt=String(fields.get('written')||'');
 else {
   const value=fields.get('answer');if(value===null){form.querySelector('input')?.focus();return;}
   attempt=q.type==='boolean'?value==='0':Number(value);
   save({questions:{[q.id]:K.grade(q,attempt)?'correct':'review'}});
 }
 openSolution=true;render();host.querySelector('.feedback')?.setAttribute('tabindex','-1');host.querySelector('.feedback')?.focus({preventScroll:true});
});
host.addEventListener('click',event=>{
 const button=event.target.closest('button[data-action]');if(!button)return;
 const {action,id}=button.dataset;
 if(action==='fit'){mapView?.fit();return;}
 if(action==='term'){
   const d=[...host.querySelectorAll('[data-knowledge]')].find(x=>x.dataset.knowledge===id);
   if(d){d.open=true;d.querySelector('summary')?.focus({preventScroll:true});if(matchMedia('(max-width:780px)').matches)d.scrollIntoView({block:'nearest'});}
   return;
 }
 if(action==='status'){status=id;render();return;}
 if(action==='solution'){
   const q=course.questions.get(key),form=host.querySelector('#questionForm');
   if(q?.type==='written'&&form)attempt=new FormData(form).get('written');
   openSolution=!openSolution;render();return;
 }
 if(action==='learn'&&course.concepts.has(id)){const fresh=db?K.readProgress(db,course.id):progress;save({checked:{[id]:!fresh.checked[id]}});render();return;}
 if(action==='flag'&&course.questions.has(key)){
   save({questions:{[key]:id}});render();return;
 }
});
host.addEventListener('study:concept',event=>{
 const id=event.detail?.id||event.detail?.conceptId;
 if(course.concepts.has(id))location.hash=h(course.id,can('quick')?'quick':'map',id);
});
window.addEventListener('hashchange',()=>{
 if(location.hash==='#workspace')return;
 window.scrollTo(0,0);
 routeSync();
});
routeSync();
})();
