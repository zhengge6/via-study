(function attach(root, build) {
  const core = build();
  if (typeof module !== 'undefined' && module.exports) module.exports = core;
  else root.StudyStudio = core;
})(typeof globalThis === 'undefined' ? this : globalThis, function build() {
  'use strict';
  const ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
  const VIEWS = ['overview', 'map', 'terms', 'quick', 'bank', 'progress'];
  const MODE = { final:'期末',entrance:'考研',general:'通用' };
  const SOURCE = {'self-authored':'自编练习','textbook':'教材','official-syllabus':'官方范围','past-exam':'往年试题',courseware:'课件','lecture-note':'课堂笔记',other:'其他资料'};
  const SOURCE_EVIDENCE = ['official-syllabus','courseware','lecture-note'];
  const arr = value => Array.isArray(value) ? value : [];
  const tidy = value => String(value ?? '').trim();
  const assert = (condition,error) => { if(!condition) throw new TypeError(error); };
  const by = (items,where) => {
    const m = new Map();
    for(const item of items){
      assert(item && ID.test(item.id||''),where+'：无效 ID');
      assert(!m.has(item.id),where+'：重复 ID '+item.id);
      m.set(item.id,item);
    }
    return m;
  };
  function catalogue(input) {
    assert(arr(input).length > 0, '未添加课程。请配置 course-data.js');
    return new Map([...by(input,'课程')].map(([id,c])=>{
      assert(tidy(c.title),id+'：缺课程名');
      const chapters = by(arr(c.chapters),id+' / chapters');
      const concepts = by(arr(c.concepts),id+' / concepts');
      const questions = by(arr(c.questions),id+' / questions');
      const sources = by(arr(c.sources),id+' / sources');
      assert(chapters.size && concepts.size,id+'：至少需要一章一个概念');
      const moduleList = c.modules===undefined ? VIEWS.slice(1) : arr(c.modules).filter(v=>VIEWS.includes(v)&&v!=='overview');
      const order = new Map([...chapters.keys()].map(k=>[k,[]]));
      const linked = new Map([...concepts.keys()].map(k=>[k,[]]));
      for(const [key,s] of sources) assert(s.title && Object.hasOwn(SOURCE, s.kind),id+' / '+key+'：来源类型或标题无效');
      for(const [key,cp] of concepts){
        assert(tidy(cp.title) && tidy(cp.summary),id+' / '+key+'：需标题与摘要');
        assert(chapters.has(cp.chapter),id+' / '+key+'：未知章节 '+cp.chapter);
        assert(arr(cp.sourceIds).length && arr(cp.sourceIds).every(s=>sources.has(s)),id+' / '+key+'：来源缺失');
        assert(arr(cp.related).every(k=>concepts.has(k)&&k!==key),id+' / '+key+'：关联概念无效');
        assert(arr(cp.terms).every(t=>tidy(t.label)&&tidy(t.definition)),id+' / '+key+'：术语需有名词与解释');
        if(cp.examFocus) assert(cp.sourceIds.some(k=>SOURCE_EVIDENCE.includes(sources.get(k).kind)),id+' / '+key+'：没有真实范围来源，不能标注重点');
        order.get(cp.chapter).push(cp);
      }
      for(const [key,q] of questions){
        assert(tidy(q.title)&&tidy(q.stem)&&sources.has(q.sourceId),id+' / '+key+'：题目或来源不全');
        assert(arr(q.conceptIds).length&&arr(q.conceptIds).every(k=>concepts.has(k)),id+' / '+key+'：考点链接无效');
        assert(arr(q.solution).length, id+' / '+key+'：缺分步解析');
        const valid=q.type==='single'? Number.isInteger(q.answer)&&q.answer>=0&&q.answer<arr(q.options).length&&q.options.length>=2 :
          q.type==='boolean'? typeof q.answer==='boolean' : q.type==='written'? !!tidy(q.answer) : false;
        assert(valid,id+' / '+key+'：题型或答案无效');
        for(const k of new Set(q.conceptIds)) linked.get(k).push(q);
      }
      return [id,{...c,mode:Object.hasOwn(MODE,c.mode)?c.mode:'general',modules:['overview',...new Set(moduleList)],chapters,concepts,questions,sources,order,linked}];
    }));
  }
  function href(id, view='overview', key=''){
    return '#/course/'+[id,view,...(key?[key]:[])].map(encodeURIComponent).join('/');
  }
  function route(hash,courses,fallback){
    const [root,id,view,key]=String(hash||'').split('?')[0].replace(/^#\/?/,'').split('/').map(s=>{try{return decodeURIComponent(s)}catch{return ''}});
    const course=(root==='course'&&courses.get(id))||courses.get(fallback)||courses.values().next().value;
    const page=course.modules.includes(view)?view:'overview';
    const selected=page==='bank' ? course.questions.has(key)&&key : ['map','terms','quick'].includes(page) ? course.concepts.has(key)&&key : '';
    return {course,page,selected:selected||''};
  }
  const genericScope = (item,mode) => !mode || mode==='all' || !arr(item?.modes).length || item.modes.includes(mode);
  function storageKey(id){assert(ID.test(id),'无效课程 ID');return 'study-studio:v1:'+id;}
  function readProgress(store,id){
    try {
      const p=JSON.parse(store?.getItem(storageKey(id))||'{}');
      return {checked:{...p.checked},questions:{...p.questions},resume:typeof p.resume==='string'?p.resume:''};
    } catch {return {checked:{},questions:{},resume:''};}
  }
  function writeProgress(store,id,state){
    try {store?.setItem(storageKey(id),JSON.stringify(state));return !!store;} catch {return false;}
  }
  function patchProgress(store,id,patch,whenUnavailable) {
    const base=store?readProgress(store,id):(whenUnavailable||readProgress(undefined,id));
    const state={
      checked:{...base.checked,...patch.checked},
      questions:{...base.questions,...patch.questions},
      resume:Object.hasOwn(patch,'resume') ? patch.resume : base.resume
    };
    writeProgress(store,id,state);
    return state;
  }
  function grade(q,response){
    if(q.type==='written')return null;
    if(q.type==='single'&&!Number.isInteger(response))return null;
    if(q.type==='boolean'&&typeof response!=='boolean')return null;
    return response===q.answer;
  }
  function safeURL(url){
    try {
      const u=new URL(url);
      return (u.protocol==='https:'||u.protocol==='http:')&&!u.username&&!u.password?u.href:'';
    } catch {return '';}
  }
  function simplify(s){ return tidy(s).toLowerCase().normalize('NFKC').replace(/\s+/g,''); }
  const matches = (query,...fields) => !tidy(query) || fields.flat(Infinity).some(f=>simplify(f).includes(simplify(query)));
  return {ID,VIEWS,MODE,SOURCE,catalogue,href,route,storageKey,readProgress,writeProgress,patchProgress,grade,safeURL,matches,genericScope};
});
