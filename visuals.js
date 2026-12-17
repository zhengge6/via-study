
(()=>{
'use strict';
const NS='http://www.w3.org/2000/svg';
let serial=0;
const pick=(x,max)=>Array.isArray(x)?x.slice(0,max):[];
const str=(x,max=200)=>typeof x==='string'?x.trim().slice(0,max):typeof x==='number'&&Number.isFinite(x)?String(x):'';
function html(tag,text=''){const e=document.createElement(tag);e.textContent=text;return e;}
function V(tag,attrs={},text=''){const e=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);if(text)e.textContent=text;return e;}
function figure(spec){const n=html('figure');n.className='study-visual';n.style.cssText='box-sizing:border-box;margin:.75rem 0;min-width:0;max-width:100%;overflow-wrap:anywhere';n.setAttribute('aria-label',str(spec.title)||'课程图解');return n;}
function complete(n,spec,notice=''){const t=[str(spec.caption,500),notice].filter(Boolean).join(' ');if(t){const c=html('figcaption',t);c.style.cssText='margin-top:.45rem;font-size:.9em;line-height:1.5';n.append(c);}return n;}
function empty(spec,msg){const n=figure(spec);n.append(html('p',msg));return complete(n,spec);}
function link(node,id,opts){
 id=str(id,120);if(!id)return;
 const open=typeof opts==='function'?opts:opts?.onConcept;
 const action=()=>typeof open==='function'?open(id):node.dispatchEvent(new CustomEvent('study:concept',{detail:{id},bubbles:true}));
 node.addEventListener('click',action);
 if(node.namespaceURI===NS){node.setAttribute('role','button');node.setAttribute('tabindex','0');node.style.cursor='pointer';node.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();action();}});}
}
function table(spec={},opts){
 spec=spec||{};const cols=pick(spec.columns,12).map((s,i)=>str(s)||'列 '+(i+1));
 if(!cols.length)return empty(spec,'这张表还没有列标题。');
 const node=figure(spec),wrap=html('div'),t=html('table'),caption=html('caption',str(spec.title)||'课程数据');
 wrap.tabIndex=0;wrap.setAttribute('role','region');wrap.setAttribute('aria-label','可横向滚动：'+caption.textContent);wrap.style.cssText='border:1px solid #afcbbe;border-radius:8px;max-width:100%;overflow:auto';
 t.style.cssText='width:100%;border-collapse:collapse;color:#183b31';caption.style.cssText='padding:.55rem;text-align:start;font-weight:700';
 const hd=html('thead'),body=html('tbody'),tr=html('tr');
 for(const col of cols){const th=html('th',col);th.scope='col';th.style.cssText='padding:.5rem .65rem;min-width:5rem;background:#e9f4ee;text-align:start;border-bottom:1px solid #afcbbe';tr.append(th);}
 hd.append(tr);
 const rows=pick(spec.rows,150).filter(Array.isArray);
 for(const row of rows){const r=html('tr');for(let i=0;i<cols.length;i++){
   const val=row[i],obj=val&&typeof val==='object',label=str(obj?val.text:val,300)||'—',c=html('td');
   c.style.cssText='padding:.5rem .65rem;border-bottom:1px solid #dce9e3;text-align:start;vertical-align:top';
   if(obj&&str(val.conceptId)){const b=html('button',label);b.type='button';link(b,val.conceptId,opts);c.append(b);}else c.textContent=label;r.append(c);
 }body.append(r);}
 if(!rows.length){const r=html('tr'),c=html('td','暂无数据行。');c.colSpan=cols.length;r.append(c);body.append(r);}
 t.append(caption,hd,body);wrap.append(t);node.append(wrap);return complete(node,spec,spec.rows?.length>150?'仅显示前 150 行。':'');
}
function timeline(spec={},opts){
 spec=spec||{};const rows=pick(spec.items,80).filter(x=>x&&(str(x.date)||str(x.title)));
 if(!rows.length)return empty(spec,'这条时间线还没有可读事件。');
 const n=figure(spec),o=html('ol');o.style.cssText='margin:0;padding:0 0 0 1rem;list-style:none;border-left:2px solid #77a993';
 for(const x of rows){
   const li=html('li');li.style.cssText='margin:.45rem 0;padding:.55rem .7rem;border-radius:8px;background:#edf6f0;color:#17382c';
   const date=str(x.date,100);if(date){const dt=html(/^\d{4}(-\d\d){0,2}$/.test(date)?'time':'span',date);if(dt.tagName==='TIME')dt.dateTime=date;dt.style.cssText='margin-right:.55em;font-weight:750;color:#075e50';li.append(dt);}
   const label=html(str(x.conceptId)?'button':'strong',str(x.title,150)||'未命名事件');
   if(label.tagName==='BUTTON'){label.type='button';link(label,x.conceptId,opts);}
   li.append(label);
   const d=str(x.detail,400);if(d){const p=html('p',d);p.style.margin='.32rem 0 0';li.append(p);}
   o.append(li);
 }
 n.append(o);return complete(n,spec,spec.items?.length>80?'仅显示前 80 个事件。':'');
}
function svg(spec={},opts){
 spec=spec||{};const keys=new Set(),nodes=[];
 for(const n of pick(spec.nodes,24)){
   const id=str(n?.id,120),label=str(n?.label,120);
   if(!id||!label||keys.has(id))continue;keys.add(id);nodes.push({id,label,conceptId:n.conceptId});
 }
 if(!nodes.length)return empty(spec,'这张关系图还没有可读节点。');
 const edges=pick(spec.edges,48).map(e=>({from:str(e?.from,120),to:str(e?.to,120),label:str(e?.label,70)})).filter(e=>keys.has(e.from)&&keys.has(e.to));
 const n=figure(spec), name=str(spec.title,120)||'概念关系图',w=460,h=nodes.length*78+23;
 const s=V('svg',{viewBox:'0 0 '+w+' '+h,role:'group','aria-label':name,style:'display:block;width:100%;height:auto;max-width:550px;margin:auto;font:17px system-ui,sans-serif'});
 const arrow='study-arrow-'+(++serial),d=V('defs'),marker=V('marker',{id:arrow,markerWidth:9,markerHeight:8,refX:8,refY:4,orient:'auto',markerUnits:'userSpaceOnUse'});
 marker.append(V('path',{d:'M0 0 L8 4 L0 8 Z',fill:'#357966'}));d.append(marker);s.append(V('title',{},name),V('desc',{},'节点之间的箭头表示关系；图下提供文字索引。'),d);
 const pos=new Map(nodes.map((x,i)=>[x.id,18+i*78]));
 const by=new Map(nodes.map(x=>[x.id,x]));
 const flow=V('g',{'aria-hidden':'true'});
 edges.forEach((e,i)=>{
   const y=pos.get(e.from),z=pos.get(e.to),direct=z-y===78,rev=z<y, self=y===z,slot=(rev?402:482)-(i%4)*11;
   const side=rev?368:368;
   const p=direct?'M 230 '+(y+48)+' L 230 '+(z-4):self?'M 368 '+(y+12)+' C 435 '+(y-14)+' 435 '+(y+61)+' 368 '+(y+38):'M '+side+' '+(y+24)+' C '+Math.min(449,slot)+' '+(y+24)+' '+Math.min(449,slot)+' '+(z+24)+' '+side+' '+(z+24);
   flow.append(V('path',{d:p,fill:'none',stroke:'#357966','stroke-width':2,'stroke-opacity':direct?1:.65,'marker-end':'url(#'+arrow+')'}));
   if(direct&&e.label)flow.append(V('text',{x:242,y:y+66,fill:'#315b4e','font-size':13},Array.from(e.label).slice(0,18).join('')));
 });s.append(flow);
 nodes.forEach(x=>{
   const y=pos.get(x.id),g=V('g',{'aria-label':x.label}), c=Array.from(x.label);
   const two=c.length>18,title=V('text',{x:230,y:y+(two?19:30),fill:'#17382c','text-anchor':'middle','font-weight':650});
   title.append(V('tspan',{x:230},c.slice(0,18).join('')));
   if(two)title.append(V('tspan',{x:230,dy:19},c.slice(18,36).join('')+(c.length>36?'…':'')));
   g.append(V('rect',{x:92,y,width:276,height:48,rx:11,fill:'#edf6f0',stroke:str(x.conceptId)?'#075e50':'#a4c3b5','stroke-width':2}),title);
   if(str(x.conceptId))link(g,x.conceptId,opts);s.append(g);
 });
 const disclosure=html('details'), summary=html('summary','查看节点与箭头的文字版'), list=html('ul');
 if(edges.length)for(const e of edges)list.append(html('li',by.get(e.from).label+' → '+by.get(e.to).label+(e.label?'（'+e.label+'）':'')));
 else for(const x of nodes)list.append(html('li',x.label));
 disclosure.append(summary,list);n.append(s,disclosure);
 return complete(n,spec,(spec.nodes?.length>24||spec.edges?.length>48)?'最多显示 24 个节点及 48 条箭头；长图可拆分。':'');
}
window.STUDY_VISUALS={svg,table,timeline};
})();

