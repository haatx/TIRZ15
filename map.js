(() => {
'use strict';
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const {sites,layers,legends}=window.TIRZ, drawings=window.SIDEWALKS;
const ns='http://www.w3.org/2000/svg';
const view=$('#view'), map=$('#map'), stage=$('#stage'), rail=$('#rail'), tip=$('#hover');
const split=$('#split'), key=$('#key'), baseKey=key.innerHTML, place=$('#place');
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const bounds={x:29.48,y:87.72,w:552,h:488};
const register='matrix(0.402222287 0.261847727 -0.261752583 0.402390859 324.785725 -21.9341053)';
const initial=()=>({layer:'',site:'',only:'',show:{zone:true,sites:true,labels:true},z:1,cx:305.48,cy:331.72,divider:50});
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
const tab=v=>$('input[name=section][value="'+v+'"]');
const icon=name=>'<svg aria-hidden="true" class="ic"><use href="#'+name+'-icon"/></svg>';
const siteFor=id=>sites.find(site=>id===site[0]);
const narrow=()=>getComputedStyle($('#explorer')).display!=='grid';
const announce=str=>{$('#status').textContent=str};
function svg(tag,attrs,target){
  const el=document.createElementNS(ns,tag);
  for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);
  target.append(el);return el;
}
$('.skip').onclick=e=>{e.preventDefault();view.focus()};
const hosted=/^https?:$/.test(location.protocol) && !document.getElementById('planfile').getAttribute('href').startsWith('data:');
// Small object URLs keep PDF downloads within the URL limits of local browsers.
for(const a of all('a[download]')){
 const url=a.getAttribute('href');
 if(!url.startsWith('data:application/pdf;base64,'))continue;
 const binary=atob(url.slice(url.indexOf(',')+1)),bytes=new Uint8Array(binary.length);
 for(let i=0;i<binary.length;i++)bytes[i]=binary.charCodeAt(i);
 a.href=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}));
}
const state=initial();
function readView(){
  Object.assign(state,initial());
  const values=new URLSearchParams(location.hash.slice(1));
  if(Object.hasOwn(layers,values.get('layer')))state.layer=values.get('layer');
  const legend=layers[state.layer]?.[2];
  if(legends[legend]?.some(item=>item[0]===values.get('only')))state.only=values.get('only');
  for(const name of (values.get('hide')||'').split(','))if(Object.hasOwn(state.show,name))state.show[name]=false;
  if(state.show.sites && siteFor(values.get('site')))state.site=values.get('site');
  const numbers=(values.get('at')||'').split(',').map(Number);
  if(numbers.length===3&&numbers.every(Number.isFinite)){[state.z,state.cx,state.cy]=numbers}
  if(values.has('split') && Number.isFinite(+values.get('split')))state.divider=clamp(+values.get('split'),0,100);
}
function currentURL(){
  const p=new URLSearchParams(),uri=new URL(location.href);
  if(state.layer)p.set('layer',state.layer);
  if(state.only)p.set('only',state.only);
  if(state.site)p.set('site',state.site);
  const off=Object.keys(state.show).filter(k=>!state.show[k]);if(off.length)p.set('hide',off.join(','));
  if(state.z>1)p.set('at',[state.z,state.cx,state.cy].map(x=>+x.toFixed(3)).join(','));
  if(state.layer==='compare'&&state.divider!==50)p.set('split',state.divider);
  uri.hash=p.toString();return uri.href;
}
let timer;
function save(){
  clearTimeout(timer);
  if(hosted)timer=setTimeout(()=>{try{history.replaceState(null,'',currentURL())}catch{}},200);
}
function changePanel(mode){
  tab(mode).checked=true;
  $('#layers').hidden=mode!=='layers';$('#index').hidden=mode!=='index';
  $('#panels').scrollTop=0;placeNote();
}
all('input[name=section]').forEach(r=>r.onchange=()=>changePanel(r.value));
function toMap(){
 if(narrow()&&!document.body.classList.contains('wide')){
   const r=stage.getBoundingClientRect();
   if(r.top<0 || r.bottom>innerHeight)$('#figure').scrollIntoView({block:'start',behavior:motion.matches?'instant':'smooth'});
 }
}
function syncBase(){
 for(const btn of all('[data-toggle]')){
   const id=btn.dataset.toggle,on=state.show[id];
   btn.setAttribute('aria-pressed',on);
   btn.querySelector('.eye').innerHTML=icon(on?'eye':'hide');
   $('#'+id).style.display=on?'':'none';
   if(id==='sites'&&!state.layer)$('#mapTitle').textContent=on?'Preliminary artwork opportunity sites':'East Downtown, Houston';
 }
}
for(const btn of all('[data-toggle]')){
  btn.insertAdjacentHTML('beforeend','<span class="eye"></span>');
  btn.onclick=()=>{
    const name=btn.dataset.toggle;
    state.show[name]=!state.show[name];
    if(name==='sites'&&!state.show.sites)selectSite('');
    syncBase();save();toMap();
  };
}
function paintNetwork(id,parent){
  const legend=legends[layers[id][2]];
  const g=svg('g',{transform:register,class:'net'},parent);
  const program=['repairs','priority'].includes(id);
  const width=k=>program?(k==='repairs'||k==='priority'?9:6.1):3.85;
  // One underlay for every stroke keeps white outlines off adjacent segments.
  const strokes=Object.values(drawings[id]).join('');
  if(!program)svg('path',{d:strokes,stroke:'white','stroke-width':5.45,'pointer-events':'none',class:'under'},g);
  for(const [code,label,color] of legend){
    if(code==='points'){
      const points=svg('g',{'data-code':code,fill:'white',stroke:color,'stroke-width':2.7},g);
      for(const xy of drawings.points){const [cx,cy]=xy.split(',');svg('circle',{cx,cy,r:6.6},points)}
    }else if(drawings[id][code]){
      const attrs={d:drawings[id][code],stroke:color,'stroke-width':width(code),'data-code':code};
      if(program)Object.assign(attrs,{'stroke-linecap':'round'});
      svg('path',attrs,g);
    }
  }
}
function renderFilter(){
  all('.net [data-code]').forEach(e=>{e.style.display=!state.only||state.only===e.dataset.code?'':'none'});
  all('.net .under').forEach(e=>e.style.display=state.only?'none':'');
  for(const b of all('.swatch'))b.setAttribute('aria-pressed',b.dataset.value===state.only);
  if($('#showAll'))$('#showAll').hidden=!state.only;
  if(!state.layer)return;
  const l=layers[state.layer],sel=legends[l[2]].find(v=>v[0]===state.only);
  $('#mapTitle').textContent=l[1]+(sel?' · '+sel[1]:'');
}
function filter(code){
  state.only=state.only===code?'':code;
  renderFilter();save();toMap();announce($('#mapTitle').textContent);
}
// Keep a single source note and its accessible description at every size.
const mapNote=$('#mapDesc');
function placeNote(){
 if(document.body.classList.contains('wide'))return;
 const belowKey=!!state.layer && !$('#layers').hidden && narrow();
 if(belowKey && mapNote.parentElement!==key)key.append(mapNote);
 if(!belowKey && mapNote.parentElement===key)$('#copyfallback').before(mapNote);
}
function drawLayer(){
 // Preserve the note when the key is rewritten for the next layer.
 if(mapNote.parentElement===key)$('#copyfallback').before(mapNote);
 const id=state.layer,info=layers[id],compare=id==='compare';
 tip.hidden=true;
 $('#survey').replaceChildren();$('#proposal').replaceChildren();
 $('#clear').hidden=!id;$('#swipe').hidden=!compare;
 $('#map').classList.toggle('active',!!id);$('#layers').classList.toggle('chosen',!!id);
 for(const b of all('[data-layer]'))b.setAttribute('aria-pressed',id===b.dataset.layer);
 for(const [parent,clip] of [['survey','cutLeft'],['proposal','cutRight']]){
   const el=$('#'+parent);
   if(compare)el.setAttribute('clip-path','url(#'+clip+')');else el.removeAttribute('clip-path');
 }
 if(!id){
   key.innerHTML=baseKey;
   $('#mapTitle').textContent=state.show.sites?'Preliminary artwork opportunity sites':'East Downtown, Houston';
   $('#mapDesc').textContent='';
 }else{
   if(compare){
     paintNetwork('parcel',$('#survey'));paintNetwork('after',$('#proposal'));
   }else paintNetwork(id,$('#survey'));
   const [,name,legend,summary,source]=info;
   const swatches=legends[legend].map(([code,label,color])=>{
    const c=legend==='condition'&&code!=='U'?'<span class="code">'+code+'</span>':'';
    return '<button class="swatch" data-value="'+code+'" aria-pressed="false" title="Show only this category"><span aria-hidden="true" class="sample '+(code==='points'?'point':'')+'" style="--swatch:'+color+'"></span>'+c+label+'</button>';
   });
   key.innerHTML='<div class="pairing"><h2 class="card-heading">'+name+'</h2><button id="showAll" class="clear-all" hidden>Show all</button></div><p class="explain">'+summary+'</p><div class="legend" role="group" aria-label="Isolate a category">'+swatches.join('')+'</div><p class="keyref">Select a key entry to isolate it.</p>';
   for(const b of all('.swatch'))b.onclick=()=>filter(b.dataset.value);
   $('#showAll').onclick=()=>{filter('');key.querySelector('.swatch').focus({preventScroll:true})};
   renderFilter();
   const note=['priority','repairs','after','compare'].includes(id)?'The plan assumes a proposed highway layout.':'The survey reflects conditions in 2021.';
   $('#mapDesc').textContent='TIRZ 15 Mobility Plan (2022) · '+source+'. Approximate linework. '+note;
 }
 placeNote();split.value=state.divider;drawViewport();
}
function choose(id){
 state.layer=id===state.layer?'':id;state.only='';
 if(id==='compare')state.divider=50;
 drawLayer();save();toMap();announce($('#mapTitle').textContent+'. '+$('#mapDesc').textContent);
}
for(const [id,[title]] of Object.entries(layers)){
 let btn;
 if(id==='compare'){btn=$('#compare')}
 else{
  btn=document.createElement('button');btn.className='chip';btn.textContent=title;
  $(['parcel','block','safety','appeal'].includes(id)?'#observed':'#planned').append(btn);
 }
 btn.dataset.layer=id;btn.onclick=()=>choose(id);
}
$('#clear').onclick=()=>{
 const active=$('[data-layer="'+state.layer+'"]');choose('');active?.focus({preventScroll:true});
};
function sitePosition(id){
 const g=$('#site-'+id);
 if(g.dataset.x)return [+g.dataset.x,+g.dataset.y];
 return id==='003'?[265.7,397.3]:[390.4,393.7];
}
function ring(id,hover=false){
 const halo=$('#halo'); halo.replaceChildren();
 if(!id)return;
 const [cx,cy]=sitePosition(id),g=$('#site-'+id);
 const line=!g.dataset.x;
 const size=line?1:Math.min(1,1.65/state.z);
 for(const [color,w] of [['white',line?12:4.5],[hover?'var(--navy)':'var(--coral)',line?10:2.6]]){
   const attrs={fill:'none',stroke:color,'stroke-width':w*size,'stroke-linecap':'round'};
   if(line)svg('path',{...attrs,d:g.querySelector('path').getAttribute('d')},halo);
   else svg('circle',{...attrs,cx,cy,r:(id==='001'?13.9:12.5)*size},halo);
 }
}
function alignDetail(){
 if(!state.site)return;
 const [x,y]=sitePosition(state.site),b=camera();
 const sx=(x-b.x)/b.w,sy=(y-b.y)/b.h;
 place.classList.toggle('far',sx<.53&&sy>.65);
}
function selectSite(id){
 state.site=id;place.hidden=!id;tip.hidden=true;ring(id);
 all('.site-row').forEach(b=>b.setAttribute('aria-pressed',b.dataset.id===id));
 if(id){
   state.show.sites=true; syncBase();
   const [,name,page,desc]=siteFor(id);
   $('#place .tag').textContent=id;$('#place h2').textContent=name;
   $('#place p').textContent=desc||'';$('#pageRef').textContent='Report p. '+page;
   alignDetail();announce('Site '+id+', '+name+'. Artwork report page '+page+'. '+(desc||''));
 }
 save();
}
function focusSite(id){
 if(!id)return;
 const [x,y]=sitePosition(id);
 state.z=id==='003'||id==='006'?1.95:3.1;
 state.cx=x;state.cy=y+bounds.h/state.z*.1;drawViewport();save();toMap();
}
for(const [id,name] of sites){
 const g=$('#site-'+id);
 if(!g.dataset.x)svg('path',{d:g.querySelector('path').getAttribute('d'),class:'hit','stroke-width':13},g);
 const b=document.createElement('button');
 b.className='site-row';b.dataset.id=id;b.innerHTML='<span class="number">'+id+'</span><span>'+name+'</span>';
 b.onclick=()=>{selectSite(id);focusSite(id)};
 b.onmouseenter=()=>{if(state.show.sites)ring(id,true)};
 b.onmouseleave=()=>ring(state.site);$('#list').append(b);
}
function search(){
 const query=$('#find').value.toLowerCase().replace(/[^a-z0-9 ]/g,' ').trim().split(/\s+/);
 let n=0;
 for(const b of all('.site-row')){
   const s=(b.dataset.id+' '+b.lastChild.textContent).toLowerCase();
   b.hidden=!query.every(t=>s.includes(t));if(!b.hidden)n++;
 }
 $('#count').textContent=n?(n===17?'17 preliminary sites':n+' of 17 sites'):'No matching sites. Try a street name or number.';
}
$('#find').oninput=search;
$('#focusSite').onclick=()=>focusSite(state.site);
$('#deselect').onclick=()=>{selectSite('');view.focus({preventScroll:true})};
function camera(){
 const w=bounds.w/state.z,h=bounds.h/state.z;
 return {x:state.cx-w/2,y:state.cy-h/2,w,h};
}
function drawViewport(){
 state.z=clamp(state.z,1,8);
 const {x,y,w,h}=bounds;
 state.cx=clamp(state.cx,x+w/(2*state.z),x+w-w/(2*state.z));
 state.cy=clamp(state.cy,y+h/(2*state.z),y+h-h/(2*state.z));
 const box=camera();
 alignDetail();
 const size=Math.min(1,1.65/state.z);
 for(const node of all('#sites [data-x]')){
   const x=Number(node.dataset.x), y=Number(node.dataset.y);
   node.setAttribute('transform','translate('+x+' '+y+') scale('+size+') translate('+(-x)+' '+(-y)+')');
 }
 if(state.site)ring(state.site);
 view.classList.toggle('at-fit',state.z===1);
 const width=view.clientWidth;
 const names=all('.split-names span');
 if(names.length){
   names[0].hidden=state.divider<(width<500?37:25);
   names[1].hidden=state.divider>(width<500?67:76);
   names[1].style.marginLeft='auto';
 }
 map.setAttribute('viewBox',[box.x,box.y,box.w,box.h].join(' '));
 const cut=box.x+box.w*state.divider/100;
 $('#leftRect').setAttribute('width',cut);
 $('#rightRect').setAttribute('x',cut);
 // The projection must reach the far edge even when the divider is all the way left.
 $('#rightRect').setAttribute('width',Math.max(0,box.x+box.w-cut));
 $('#swipe').style.setProperty('--where',state.divider+'%');
 split.setAttribute('aria-valuetext',state.divider+'% survey, '+(100-state.divider)+'% projection');
 const px=view.clientWidth/box.w*.072;
 const feet=[2000,1000,500,250,200,100,50,25].find(v=>v*px<=Math.min(view.clientWidth*.25,135))||25;
 $('#scale').style.width=feet*px+'px';$('#scale').textContent=feet.toLocaleString('en-US')+' ft';
}
function fit(){Object.assign(state,{z:1,cx:305.48,cy:331.72});drawViewport();save()}
function zoom(f,x=.5,y=.5){
 const a=camera();
 state.z=clamp(state.z*f,1,8);
 state.cx+=(x-.5)*(a.w-bounds.w/state.z);state.cy+=(y-.5)*(a.h-bounds.h/state.z);
 drawViewport();save();tip.hidden=true;
}
function scaleReport(){announce('Map zoom '+Number(state.z.toFixed(1))+' times.')}
$('#zin').onclick=()=>{zoom(1.4);scaleReport()};
$('#zout').onclick=()=>{zoom(1/1.4);scaleReport()};
$('#fit').onclick=()=>{fit();scaleReport()};
function expand(){
 const wide=document.body.classList.toggle('wide'),btn=$('#expand');
 btn.setAttribute('aria-pressed',wide);btn.innerHTML=icon(wide?'back':'full');
 btn.title=wide?'Restore map size':'Expand map';btn.setAttribute('aria-label',btn.title);
 for(const el of all('main > :not(.explorer):not(#status)'))el.inert=wide;
 placeNote();drawViewport();
}
$('#expand').onclick=expand;
document.addEventListener('keydown',ev=>{
 if(ev.key==='Escape'){
   if(state.site){selectSite('');view.focus({preventScroll:true})}
   else if(document.body.classList.contains('wide'))expand();
 }
});
view.addEventListener('keydown',e=>{
 if(e.metaKey||e.altKey||e.ctrlKey)return;
 const dx=bounds.w/state.z*.13,dy=bounds.h/state.z*.13;
 switch(e.key){
  case '+':case '=':zoom(1.4);scaleReport();break;
  case '-':case '_':zoom(1/1.4);scaleReport();break;
  case 'Home':fit();scaleReport();break;
  case 'ArrowLeft':state.cx-=dx;break;
  case 'ArrowRight':state.cx+=dx;break;
  case 'ArrowUp':state.cy-=dy;break;
  case 'ArrowDown':state.cy+=dy;break;
  default:return;
 }
 e.preventDefault();drawViewport();save();
});
split.oninput=()=>{state.divider=+split.value;drawViewport();save()};
function rel(e){
 const r=view.getBoundingClientRect();
 return [(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height];
}
view.addEventListener('wheel',e=>{
 if(e.ctrlKey&&e.deltaMode!==0)return;
 const d=e.deltaY*(e.deltaMode?18:1);
 if((state.z<=1&&d>0)||(state.z>=8&&d<0))return;
 e.preventDefault();zoom(Math.exp(-clamp(d,-160,160)*.0025),...rel(e));
},{passive:false});
view.addEventListener('dblclick',e=>{if(!e.target.closest('[data-site]'))zoom(1.6,...rel(e))});
const touches=new Map();
let start=null,moved=false;
function gesture(){
 const [a,b]=[...touches.values()];
 return b?{x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))}:{x:a.x,y:a.y,d:1};
}
function hover(e){
 const id=e.target.closest('[data-site]')?.dataset.site;
 const code=e.target.closest('[data-code]')?.dataset.code;
 let text='';
 if(id){text=id+' · '+siteFor(id)[1];ring(id,true)}
 else{
  if(tip.dataset.site)ring(state.site);
  if(code&&state.layer)text=legends[layers[state.layer][2]].find(x=>x[0]===code)?.[1]||'';
 }
 tip.dataset.site=id||'';
 tip.hidden=!text;if(!text)return;
 tip.textContent=text;
 const [x,y]=rel(e),w=view.clientWidth,h=view.clientHeight;
 tip.style.left=clamp(x*w+14,8,w-tip.offsetWidth-8)+'px';
 tip.style.top=clamp(y*h-42,8,h-tip.offsetHeight-8)+'px';
}
view.addEventListener('pointerdown',e=>{
 if(e.button!==0)return;
 touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(touches.size===1){start={...gesture(),site:e.target.closest('[data-site]')?.dataset.site};moved=false}
 else moved=true;
 view.setPointerCapture(e.pointerId);tip.hidden=true;
});
view.addEventListener('pointermove',e=>{
 if(!touches.has(e.pointerId)){if(!touches.size&&e.pointerType==='mouse')hover(e);return}
 const old=gesture();
 touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
 const next=gesture();
 if(!moved&&Math.hypot(next.x-start.x,next.y-start.y)<5)return;
 moved=true;view.classList.add('moving');
 const before=camera(),r=view.getBoundingClientRect();
 const x=(old.x-r.left)/r.width,y=(old.y-r.top)/r.height;
 state.z=clamp(state.z*next.d/old.d,1,8);
 state.cx=before.x+x*before.w-((next.x-r.left)/r.width-.5)*bounds.w/state.z;
 state.cy=before.y+y*before.h-((next.y-r.top)/r.height-.5)*bounds.h/state.z;
 drawViewport();save();
});
function finish(e){
 if(!touches.delete(e.pointerId))return;
 if(touches.size===0){
  view.classList.remove('moving');
  if(!moved&&e.type==='pointerup'){
    const id=start?.site;
    if(id)selectSite(state.site===id?'':id);
    else if(state.site)selectSite('');
  }
  start=null;ring(state.site);
 }
}
for(const type of ['pointerup','pointercancel','lostpointercapture'])view.addEventListener(type,finish);
view.addEventListener('pointerleave',()=>{tip.hidden=true;ring(state.site)});
$('#reset').onclick=()=>{
 Object.assign(state,initial());$('#find').value='';search();changePanel('layers');selectSite('');syncBase();drawLayer();
 save();toMap();announce('Map restored to the original view.');
};
const copy=$('#copy'),original=copy.innerHTML;
copy.hidden=!hosted;let revert;
copy.onclick=async()=>{
 const target=currentURL(),fallback=$('#copyfallback');
 try{
  await navigator.clipboard.writeText(target);copy.textContent='Link copied';announce('Map link copied.');
  clearTimeout(revert);revert=setTimeout(()=>copy.innerHTML=original,2200);fallback.hidden=true;
 }catch{fallback.value=target;fallback.hidden=false;fallback.focus();fallback.select()}
};
// Load the Hub webfonts only on the origins specified by the design system.
if(location.origin==='https://haatx.github.io'||(['localhost','127.0.0.1'].includes(location.hostname)&&location.port==='5500')){
 for(const [i,weight] of ['Regular','Medium','SemiBold'].entries()){
  const face=new FontFace('Roobert','url(https://files.haatx.com/fonts/Roobert-'+weight+'.woff2)',{weight:String(400+i*100),display:'swap'});
  document.fonts.add(face);face.load().catch(()=>{});
 }
}
function load(){
 readView();syncBase();drawLayer();selectSite(state.site);search();
}
// Keep the original map proportions. Allow for the header's real height after
// wrapping, browser text zoom, and a swap from system fonts to Roobert.
const hero=$('.hero');
function measureHeading(){
 document.documentElement.style.setProperty('--heading-height',Math.ceil(hero.getBoundingClientRect().height)+'px');
}
measureHeading();
new ResizeObserver(measureHeading).observe(hero);
load();new ResizeObserver(()=>{placeNote();drawViewport()}).observe(view);
window.addEventListener('hashchange',load);
})();
