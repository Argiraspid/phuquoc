'use strict';
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])), norm=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/đ/g,'d').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const btn=(a,t,i='',cls='',id='',label='')=>'<button type="button" class="'+cls+'" data-a="'+a+'" data-id="'+esc(id)+'" '+(label?'aria-label="'+esc(label)+'"':'')+'>'+(i?ic(i,20,i==='heart'&&cls.includes('liked')):'')+t+'</button>';
const link=(url,t,cls='')=>/^https:\/\//.test(url)?'<a class="'+cls+'" target="_blank" rel="noopener noreferrer" href="'+esc(url)+'">'+t+'</a>':'';
const day=()=>new Date(Date.now()+7*36e5).toISOString().slice(0,10),dateStr=s=>s?.split('-').reverse().join('.');
let WALK=[];
let flash;
function toast(t){$('#toast').textContent=t;$('#toast').hidden=false;clearTimeout(flash);flash=setTimeout(()=>$('#toast').hidden=true,3400)}
let db;
function dbInit(){return new Promise(resolve=>{try{const req=indexedDB.open('isla-pq',1);req.onupgradeneeded=()=>req.result.createObjectStore('store');req.onsuccess=()=>{db=req.result;resolve()};req.onerror=()=>resolve()}catch(e){resolve()}})}
const get=k=>new Promise(res=>{if(!db)return res(null);const r=db.transaction('store').objectStore('store').get(k);r.onsuccess=()=>res(r.result);r.onerror=()=>res(null)});
const set=(k,v)=>new Promise(res=>{if(!db)return res(false);const tx=db.transaction('store','readwrite');tx.objectStore('store').put(v,k);tx.oncomplete=()=>res(true);tx.onabort=tx.onerror=()=>res(false)});
const DEFAULT={version:1,home:null,marks:{},own:[]};
let profile=structuredClone(DEFAULT),all=[],lookup=new Map(),visible=[],view='map',tab='liked',focusId='',curId='',modal='',gps=null,gpsDot,markerLayer,map,dragpoint,route=false,baselayer=[],realRoads=null,labels,off=false,swError='',photosReady=0,photoBusy=false,roadBusy=false,viewLock=false,drawTask;
const mobile=()=>matchMedia('(max-width:759px)').matches;
const start=()=>profile.home||[10.2187,103.9596],xy=p=>[p.lat,p.lon],by=id=>lookup.get(String(id)),state=id=>profile.marks[id]||{},mkt=id=>profile.marks[id]??={};
const filters=()=>({mode:'new',cat:'',sub:'',zone:0,cost:0,minutes:0,tag:'',q:''});let f=filters();
function refresh(){
 all=withDining(profile.guide?.length?profile.guide:PLACES).concat(profile.own);lookup=new Map(all.map(p=>[p.id,p]));
 WALK=profile.trip?.points?.filter(id=>lookup.has(id))||[];
 if(WALK.length!==3){WALK=[];route=false;delete profile.trip}
 tags.day[0]=profile.trip?.tag||'Пляж и бар';
 for(const p of all){
 p.tags=[];
 if(p.cat==='brunch'||+p.id<=7||[361,365,367].includes(+p.id)||/завтрак|бранч|brunch|омлет/i.test(p.body+' '+p.name))p.tags.push('breakfast');
 if((p.cat==='fish'&&/–(?:19|2[0-3]|0[0-3]):|[Вв]ечер|после 18/.test(p.hours||''))||(+p.id>=8&&+p.id<=15)||+p.id===360||/ужин|вечер|после 17|ночн/i.test(p.body))p.tags.push('night');
 if(['bar','sport','social'].includes(p.cat)||/групп|компани|общени|вечерин|познаком|джем|йог|общий стол|мастер.класс/i.test(p.body))p.tags.push('people');
 if(p.id===WALK[2]||[134,135,136,137,138,139,140,141,142,145,148,149,150,154,155,156,157,159,160,161,162,163,164,165,166,167,168,266].includes(+p.id))p.tags.push('day');
 if(/закат|sunset/i.test(p.name+p.body))p.tags.push('sunset');
 p.query=norm([p.name,p.body,diningQuery(p),CATS[p.cat][0],ZONES[p.zone],...p.tags.map(t=>tags[t][0]),p.id].join(' '));
 }
}
function save(){const json=JSON.stringify(profile,(k,v)=>['query','tags'].includes(k)?undefined:v);try{localStorage.setItem('pq-v1',json)}catch(e){if(!db)toast('Не удалось записать изменения. Сделай резервную копию.')}set('profile',JSON.parse(json)).then(ok=>{if(!ok&&db)toast('Проверь свободную память телефона')})}
const tags={day:['Пляж и бар','pool'],breakfast:['Завтраки','cafe'],night:['Вечером','food'],people:['Знакомства','social'],sunset:['Закаты','sun']};
const dist=(p,a=start())=>L.latLng(a).distanceTo(xy(p))/1e3;
function mins(p){if(hasRoute(p))return p.drive[1];if(p.transfer)return null;if((p.zone===10&&p.id!=='120')||['62','81'].includes(p.id))return null;return Math.max(1,Math.round(2+dist(p)*3.35))}
const km=n=>n<1?Math.round(n*1000)+' м':n.toFixed(1).replace('.',',')+' км';
function measure(p){return timeLabel(p)}
function match(p){
 const m=state(p.id);
 if(view==='saved'){
 if(tab==='liked'&&!m.heart||tab==='seen'&&!m.seen||tab==='own'&&!p.id.startsWith('u'))return false;
 }else if((f.mode==='new'&&m.seen)||(f.mode==='seen'&&!m.seen))return false;
 return mealMatches(p)&&(!f.zone||p.zone===f.zone)&&(!f.tag||p.tags.includes(f.tag))&&(!f.cost||p.cost!=null&&p.cost<=f.cost)&&(!f.minutes||mins(p)&&mins(p)<=f.minutes)&&norm(f.q).split(' ').every(q=>p.query.includes(q)||norm(m.note||'').includes(q))
}
const homeLabel=()=>profile.home?'от дома':'от центра Dương Đông';
function select(){
 visible=all.filter(match).sort((a,b)=>dist(a)-dist(b));
 const prime=[WALK[2],'134','135','136','51','5','1','36','52','100','174','19'];
 if(!f.zone&&!f.cat&&!f.q&&!f.minutes&&view==='map')visible.sort((a,b)=>(prime.includes(a.id)?prime.indexOf(a.id):100)-(prime.includes(b.id)?prime.indexOf(b.id):100));
 if(f.q)visible.sort((a,b)=>Number(norm(b.name).includes(norm(f.q)))-Number(norm(a.name).includes(norm(f.q))));
 if(view==='saved'&&tab==='seen')visible.sort((a,b)=>state(b.id).seen.localeCompare(state(a.id).seen))
}
const photoFor=p=>PHOTOS.filter((h,i)=>h.ids.includes(p.id)||p.gallery?.includes(i)).sort((a,b)=>+FOOD_PHOTOS.includes(b)-+FOOD_PHOTOS.includes(a));
function picture(p,hero=false,photo=photoFor(p)[0],idx=0){
 const personal=state(p.id).pictures?.[idx],src=personal||photo?.src;
 return '<div class="pic '+(hero?'hero':'')+'" data-pic="'+esc(src||'')+'">'+art(p)+(hero?'<small class="piclabel"></small>':'')+'</div>'
}
const imageMemory=new Map(),pending=new Map();
function urls(src){const first=src.replace('thumb.wikimedia.org','upload.wikimedia.org');if(!first.includes('wikimedia')||!first.includes('/thumb/'))return [first];return [...new Set([first,first.replace(/\/\d+px-/,'/500px-'),first.replace(/\/\d+px-/,'/960px-'),src])]}
function datauri(file){return new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(file)})}
async function loadPic(src,download=true){
 if(!src)return null;
 if(imageMemory.has(src))return imageMemory.get(src);
 if(pending.has(src))return pending.get(src);
 const work=(async()=>{
 let value=await get(src);
 if(!value&&download&&navigator.onLine){
 for(const url of urls(src)){try{const c=new AbortController(),tm=setTimeout(()=>c.abort(),9500);
 let r;try{r=await fetch(url,{referrerPolicy:'no-referrer',credentials:'omit',signal:c.signal})}finally{clearTimeout(tm)}
 if(!r.ok||!r.headers.get('content-type')?.startsWith('image/'))continue;
 let blob=await r.blob();if(blob.size>4500000)continue;
 let v=await datauri(blob);const im=new Image();im.src=v;await im.decode();if(im.naturalWidth<40)continue;
 value=v;if(await set(src,v)){photosReady++;updateOffline()}break
 }catch(e){}}
 }
 if(value)imageMemory.set(src,value);return value})();
 pending.set(src,work);try{return await work}finally{pending.delete(src)}
}
const observer=new IntersectionObserver(entries=>entries.forEach(async entry=>{
 if(!entry.isIntersecting)return;const el=entry.target;observer.unobserve(el);const src=el.dataset.pic;const cap=el.querySelector('.piclabel');
 const v=src?.startsWith('img:')?await get(src):await loadPic(src);
 if(!el.isConnected)return;
 if(!v&&src?.startsWith('https:')&&navigator.onLine&&(cap||FOOD_PHOTOS.some(h=>h.src===src))){const img=new Image();img.referrerPolicy='no-referrer';img.onload=()=>{el.prepend(img);el.classList.add('loaded');const h=PHOTOS.find(h=>h.src===src);if(cap)cap.innerHTML=h?link(h.link,esc(h.title)+' ↗')+' · '+link(h.license,esc(h.credit))+' · онлайн':'Фото онлайн'};img.src=urls(src)[0]}
 if(v){const img=new Image();img.alt='';img.src=v;el.prepend(img);el.classList.add('loaded');if(cap){const h=PHOTOS.find(h=>h.src===src);cap.innerHTML=h?link(h.link,esc(h.title)+' ↗')+' · '+link(h.license,esc(h.credit)): 'Моё фото'}}
 else if(cap)cap.textContent=src?'Иллюстрация · фото недоступно':'Иллюстрация'
}),{rootMargin:'32px'});
function hydrate(root=document){root.querySelectorAll('.pic:not(.loaded)').forEach(e=>observer.observe(e))}
async function batch(){
 if(photoBusy)return;if(!navigator.onLine)return toast('Для загрузки фотографий нужна сеть');
 photoBusy=true;updateOffline();let queue=Array.from(new Set(PHOTOS.map(x=>x.src)));
 await Promise.all([1,2,3].map(async()=>{while(queue.length&&navigator.onLine)await loadPic(queue.shift())}));photoBusy=false;updateOffline();toast('Сохранено фотографий на устройстве — '+photosReady);hydrate()
}
function initMap(){
 map=L.map('map',{attributionControl:false,zoomControl:false,preferCanvas:true,minZoom:9,maxZoom:19,zoomSnap:.25,zoomDelta:1,tap:false,maxBounds:[[9.34,103.24],[10.95,104.7]],maxBoundsViscosity:.85}).setView([10.211,103.969],11.25);
 L.geoJSON(ISLAND,{interactive:false,style:{color:'#79bfca',weight:10,opacity:.5,fillColor:'#faf5e6',fillOpacity:1}}).addTo(map);
 L.geoJSON(ISLAND,{interactive:false,style:{color:'#ffe6b6',weight:3,fillColor:'#f5f3e6',fillOpacity:1}}).addTo(map);
 const poly=(lines,color)=>lines.forEach(x=>L.polygon(x,{color,weight:0,fillOpacity:1,interactive:false}).addTo(map));
 poly(TERRAIN.forest,'#c2dfbf');poly(TERRAIN.lakes,'#9bcfdd');
 TERRAIN.rivers.forEach(x=>L.polyline(x,{color:'#94ccda',weight:2.5,interactive:false}).addTo(map));
 markerLayer=L.layerGroup().addTo(map);labels=L.layerGroup().addTo(map);
 map.on('moveend',()=>{clearTimeout(drawTask);drawTask=setTimeout(draw,15)});
 map.on('contextmenu',e=>{if(modal)return;addAt([e.latlng.lat,e.latlng.lng])});
 L.control.scale({imperial:false,position:'bottomleft',maxWidth:85}).addTo(map);
 let touch,timer;
 const cancel=()=>{clearTimeout(timer);touch=null};
 $('#map').addEventListener('touchstart',e=>{cancel();if(e.touches.length!==1||e.target.closest('.leaflet-marker-icon'))return;touch=e.touches[0];timer=setTimeout(()=>{if(touch&&!modal){const pt=map.mouseEventToLatLng(touch);addAt([pt.lat,pt.lng])}cancel()},650)},{passive:true});
 $('#map').addEventListener('touchmove',e=>{if(touch&&Math.hypot(e.touches[0].clientX-touch.clientX,e.touches[0].clientY-touch.clientY)>8)cancel()},{passive:true});
 ['touchend','touchcancel'].forEach(k=>$('#map').addEventListener(k,cancel,{passive:true}));
 fit(false)
}
function inset(){return mobile()?{paddingTopLeft:[25,OPTIONS[f.cat]?208:162],paddingBottomRight:[32,235]}:{paddingTopLeft:[42,88],paddingBottomRight:[70,74]}}
function fit(animate=true){map.fitBounds([[9.896,103.81],[10.457,104.098]],{...inset(),animate,maxZoom:12})}
function centre(pt,z){map.setView(pt,z,{animate:false});if(mobile())map.panBy([0,42],{animate:false})}
let roadKey='';
function roads(){
 const z=map.getZoom(),key=(realRoads?'r':'s')+Math.floor(z)+(z>=14&&realRoads?map.getCenter().toString():'');if(roadKey===key)return;roadKey=key;
 baselayer.forEach(r=>map.removeLayer(r));baselayer=[];
 let lines=realRoads||TERRAIN.roads;let groups=[[],[],[],[]];const bounds=map.getBounds().pad(.28);
 for(const [type,name,path] of lines){
 const i=/^(primary|trunk|motorway)/.test(type)?0:/^(secondary|tertiary)/.test(type)?1:/^(footway|track|path|steps|cycleway)/.test(type)?3:2;
 if((i===2&&z<12.5)||(i===3&&z<14))continue;
 if(realRoads&&z>=14&&!path.some(pt=>bounds.contains(pt)))continue;
 groups[i].push(path)
 }
 for(const i of [3,2,1,0]){if(!groups[i].length)continue;
 const width=Math.max(.8,Math.min(8,(z-9)*[.72,.56,.43,.28][i]));
 if(realRoads&&z>=13&&i<3)baselayer.push(L.polyline(groups[i],{interactive:false,weight:width+1.8,color:'#d6d6c9'}).addTo(map));
 baselayer.push(L.polyline(groups[i],{interactive:false,weight:width,color:['#efbb68','#fff','#fff','#b7a17d'][i],opacity:realRoads?1:.82,dashArray:i===3?'2 4':null}).addTo(map))}
}
function dot(pos,html,cl,size,cb,title='',layer=markerLayer,order=0){
 const obj=L.marker(pos,{title,keyboard:!!cb,interactive:!!cb,zIndexOffset:order,icon:L.divIcon({className:cl,html,iconSize:[size,size],iconAnchor:[size/2,size/2]})}).addTo(layer);if(cb){obj.on('click',cb);const e=obj.getElement();if(e)e.setAttribute('aria-label',title)}return obj
}
function mapTeaser(){
 if(!mobile()||view!=='map'||route||!visible.length)return;
 const center=map.getCenter(),pt=[center.lat,center.lng],first=visible.find(p=>p.id===focusId);
 const p=map.getZoom()>=12?(first&&map.getBounds().contains(xy(first))?first:visible.reduce((a,b)=>dist(a,pt)<dist(b,pt)?a:b)):first||visible[0];
 if(p&&$('#carousel .open')?.dataset.id!==p.id){$('#carousel').innerHTML=row(p,true);hydrate($('#carousel'))}
}
function draw(){
 if(!map)return;mapTeaser();
 $('[data-a="credits"]').textContent=realRoads?'Карта':'Схема';const z=map.getZoom();roads();markerLayer.clearLayers();labels.clearLayers();
 const bounds=map.getBounds().pad(.15),placed=[];
 function label(x,y,n,c=''){
 const v=map.latLngToContainerPoint([x,y]);if(placed.some(a=>Math.abs(a.x-v.x)<95&&Math.abs(a.y-v.y)<21))return;
 placed.push(v);dot([x,y],'<span>'+esc(n)+'</span>','geo '+c,0,null,'',labels,-4000)}
 for(const [x,y,name,min] of TERRAIN.labels)if(z>=Math.max(12,min)&&bounds.contains([x,y]))label(x,y,name,min<12?'city':'');
 if(z>=9.5&&z<12){
 for(const [lat,lon,n,side] of [[10.375,103.853,'Gành Dầu',-1],[10.405,104.036,'Bãi Thơm',1],[10.272,103.932,'Ông Lang',-1],[10.215,103.955,'Dương Đông',-1],[10.183,104.056,'Hàm Ninh',1],[10.14,103.97,'Long Beach',-1],[10.029,104.014,'An Thới',-1],[9.952,104.017,'Hòn Thơm',-1]]){
 const v=map.latLngToContainerPoint([lat,lon]);if(v.x<0||v.x>map.getSize().x)continue;
 const point=map.containerPointToLatLng([v.x+side*(n==='Ông Lang'?49:33),v.y]);dot(point,'<span>'+n+'</span>','geo edge '+(side<0?'west':'east'),0,null,'',labels,-4500)
 }}
 if(realRoads&&z>14){const used=new Set();for(const [t,n,path] of realRoads)if(n&&!used.has(n)&&path.length>1){const xy=path[Math.floor(path.length/2)];if(bounds.contains(xy)){label(...xy,n,'street');used.add(n)}}}
 if(route){
 const pts=WALK.map(id=>xy(by(id)));L.polyline(pts,{weight:4,color:'#146453',dashArray:'6 8',interactive:false}).addTo(markerLayer);
 WALK.forEach((id,i)=>dot(pts[i],'<b>'+(i+1)+'</b>','bubble seq',35,()=>card(id),by(id).name));
 return
 }
 const groups=[],r=mobile()?37:41;
 for(const p of visible){
 if(!bounds.contains(xy(p)))continue;
 const v=map.latLngToLayerPoint(xy(p));const isFocus=p.id===focusId;
 const g=isFocus?null:groups.find(g=>!g.focus&&g.v.distanceTo(v)<r);
 if(!g)groups.push({items:[p],v,focus:isFocus});else{g.items.push(p);g.v=g.v.multiplyBy(1-1/g.items.length).add(v.divideBy(g.items.length))}
 }
 const singles=[];
 for(let i=0;i<groups.length;i++)for(let j=i+1;j<groups.length;j++){
 const a=groups[i],b=groups[j];if(a.focus||b.focus||a.v.distanceTo(b.v)>=(a.items.length+b.items.length>10?46:39))continue;
 a.v=a.v.multiplyBy(a.items.length).add(b.v.multiplyBy(b.items.length)).divideBy(a.items.length+b.items.length);a.items.push(...b.items);groups.splice(j,1);i=-1;break
 }
 for(const g of groups){
 const items=g.items,p=items[0],n=items.length,pos=map.layerPointToLatLng(g.v);
 if(n>1){
 dot(pos,'<b>'+n+'</b>','bubble',n>30?44:n>9?39:34,()=>{const b=L.latLngBounds(items.map(xy));if(z>=17||map.getBoundsZoom(b)<z+0.4)cluster(items);else map.fitBounds(b,{...inset(),maxZoom:Math.min(18,z+3),animate:false})},'Группа из '+n+' мест')
 }else{const done=state(p.id).seen;
 dot(xy(p),'<span style="background:'+CATS[p.cat][1]+'">'+ic(p.cat,19)+(done?'<i>✓</i>':'')+'</span>','spot'+(g.focus?' focus':''),g.focus?45:33,()=>card(p.id),p.name,markerLayer,g.focus?2800:0);singles.push(p)}
 }
 if(profile.home)dot(start(),ic('home',18),'myhome',30,()=>homeDialog(),'Дом',markerLayer,-1250);
 if(gps)dot(gps,'','mygps',18,null,'',markerLayer,3000);
 if(z>14)for(const p of singles)label(p.lat-0.00192/Math.pow(2,z-14),p.lon,p.name.split(' · ')[0],'poi')
}

const count=(n)=>n+' '+(n%10===1&&n%100!==11?'место':n%10>1&&n%10<5&&(n%100<12||n%100>14)?'места':'мест');
function favorite(p){return btn('heart','','heart','fav'+(state(p.id).heart?' liked':''),p.id,state(p.id).heart?'Убрать из избранного':'В избранное')}
function row(p,teaser=false){
 const m=state(p.id),c=CATS[p.cat];
 return '<article class="row'+(teaser?' teaser':'')+'"><button class="open" data-a="card" data-id="'+p.id+'">'+picture(p)+'<span class="summary"><small style="color:'+c[1]+'">'+ic(p.cat,14)+esc(teaser?ZONES[p.zone]:c[0])+(m.seen?' · ✓ Был':'')+'</small><strong>'+esc(p.name)+'</strong><span class="meta">'+ic(hasRoute(p)?'clock':mins(p)?'bike':'water',16)+measure(p)+' · '+esc(p.brief||p.price||(p.cost?'от '+p.cost+' тыс. ₫':teaser?'Подробнее':ZONES[p.zone]))+'</span></span></button>'+favorite(p)+'</article>'
}
const opt=(opts,val)=>opts.map(([v,t])=>'<option value="'+esc(v)+'" '+(String(val)===String(v)?'selected':'')+'>'+esc(t)+'</option>').join('');
const zoneOpt=v=>opt(ZONES.map((t,i)=>[i,(i?i+' · ':'')+t]),v),catOpt=v=>opt(Object.keys(CATS).map(k=>[k,CATS[k][0]]),v);
const rule=(name,title,options)=>'<label>'+title+'<select name="'+name+'">'+options+'</select></label>';
function dialog(title,body,kind='info'){
 modal=kind;const s=$('#sheet');s.className=kind;s.innerHTML='<div class="handle"></div><div class="sheetTop"><h2>'+esc(title)+'</h2>'+btn('close','','x','close','','Закрыть')+'</div>'+body;
 $('#veil').hidden=false;s.scrollTop=0;hydrate(s);
}
function close(){modal='';$('#veil').hidden=true;$('#sheet').innerHTML='';if(document.activeElement?.blur)document.activeElement.blur()}
function filterDialog(){
 dialog('Фильтры','<form id="filters">'+rule('mode','Посещения',opt([['new','Где ещё не был'],['seen','Только где был'],['all','Все места']],f.mode))+rule('zone','Зона',zoneOpt(f.zone))+rule('cat','Категория','<option value="">Все категории</option>'+catOpt(f.cat))+rule('tag','Что хочется',opt([['','Любой вариант'],...Object.entries(tags).map(([k,v])=>[k,v[0]])],f.tag))+rule('minutes','На байке '+homeLabel(),opt([[0,'Любое время'],[13,'До 13 минут'],[15,'До 15 минут'],[20,'До 20 минут'],[40,'До 40 минут']],f.minutes))+rule('cost','Цена блюда или входа',opt([[0,'Любая, включая неизвестную'],[50,'До 50 000 ₫'],[100,'До 100 000 ₫'],[200,'До 200 000 ₫'],[1000,'До 1 000 000 ₫']],f.cost))+'<p class="hint">Время на байке приблизительное, по прямой с поправкой на объезды. Для бранчей с севера Dương Đông используем оценку на машине к 11:30 и верхнюю границу диапазона. Цены за вес в фильтр не входят.</p><div class="actions">'+btn('clear','Сбросить','','muted')+'<button class="primary">Применить</button></div></form>','filter')
}
function chips(){
 const isActive=f.cat||f.tag||f.minutes||f.mode!=='new'||f.cost||f.zone||f.q;
 const q=[['','Все','map'],['cat:brunch','Бранчи','brunch'],['cat:fish','Фишпоинты','fish'],['minutes:13','До 13 мин','bike'],['tag:day',esc(tags.day[0]),'pool'],['cat:beach','Пляжи','beach'],['tag:breakfast','Завтраки','cafe'],['cost:50','До 50 тыс. ₫','food'],['tag:people','Знакомства','social'],['tag:sunset','Закаты','sun'],['cat:bar','Бары','bar'],['cat:nature','Природа','nature'],['cat:food','Еда','food'],['tag:night','Вечером','food']];
 if(f.mode!=='new')q.unshift(['mode:'+f.mode,f.mode==='seen'?'Где был':'Включая посещённые','checked']);
 if(f.zone)q.unshift(['zone:'+f.zone,ZONES[f.zone],'map']);
 if(f.cat&&!q.some(a=>a[0]==='cat:'+f.cat))q.unshift(['cat:'+f.cat,...CATS[f.cat].slice(0,1),f.cat]);
 $('#chips').innerHTML=q.map(([k,t,i])=>btn('chip',t,i,'chip '+((!k?!isActive:String(f[k.split(':')[0]])===k.split(':')[1])?'active':''),k)).join('');
 diningControls();$('#fbtn').className=isActive?'on':'';$('#fbtn').innerHTML=ic('filter');$('#q').value=f.q;
}
function dock(){
 $('#dock').innerHTML=[['map','Карта'],['search','Поиск'],['plus','Добавить'],['saved','Избранное'],['profile','Профиль']].map(([v,t])=>btn(v,'<span>'+t+'</span>',v==='saved'?'heart':v,'tab '+(view===v?'current ':'')+(v==='search'?'find':v))).join('')
}
const empty=()=>'<div class="empty">'+ic('pin',31)+'<h3>Здесь пока пусто</h3><p>'+(view==='saved'?'Отмечай места сердечком или добавляй свои.':'Измени запрос или сбрось фильтры.')+'</p>'+btn('clear','Все места','map','muted')+'</div>';
function list(){
 const saveTabs=view==='saved'?'<div class="segments">'+[['liked','Хочу'],['seen','Был'],['own','Добавил']].map(([v,t])=>btn('savedtab',t,'',tab===v?'active':'',v)).join('')+'</div>':'';
 const top=(!profile.guide&&view!=='saved'?btn('import','Загрузить гид с устройства','up','soft full'):'')+'<div class="listhead"><div><h2>'+count(visible.length)+'</h2><small>'+(view==='saved'?'Моя коллекция':f.mode==='seen'?'Уже посетил':f.mode==='all'?'Включая посещённые':'Ещё не посещал')+'</small></div>'+btn('random','Случайное','random','light')+'</div>';
 const tip=f.cat==='fish'?'Уточни вес и стоимость готовки перед заказом. В садках бывает и фермерская рыба. В порту кухню ищи отдельно.':f.cat==='brunch'?'Время работы кафе и часы подачи завтраков могут отличаться. Цены в донгах.':'';
 const root=$('#result');root.innerHTML=saveTabs+top+(tip?'<p class="mealhint">'+tip+'</p>':'')+(visible.length?'<div id="rows"></div>':empty());
 let i=0;function more(){const rows=$('#rows');if(!rows)return;rows.insertAdjacentHTML('beforeend',visible.slice(i,i+32).map(p=>row(p)).join(''));i+=32;hydrate(rows)}
 more();root.onscroll=()=>{if(root.scrollHeight-root.scrollTop-root.clientHeight<480&&i<visible.length)more()};
}
function render(reset=false){
 observer.disconnect();$('#app').dataset.view=view;select();dock();chips();
 $('#subtitle').textContent=(profile.guide?'10 зон':'Обзор острова')+' · '+count(all.length);
 if(view==='profile')personal();else if(!mobile()||view!=='map')list();else $('#result').innerHTML='';
 if(reset)$('#result').scrollTop=0;
 const p=visible.find(p=>p.id===focusId)||visible[0];
 $('#carousel').innerHTML=view==='map'&&mobile()&&!route?(p?row(p,true):btn('clear','Ничего не найдено · Сбросить','x','muted')):'';
 $('#mapStatus').innerHTML=btn('places',count(visible.length)+(f.mode==='seen'?' · был':f.mode==='new'?' · список':''),'map','status')+(WALK.length?btn('walk',esc(profile.trip.area),'route','status'):(profile.guide?btn('offline','Офлайн','down','status'):btn('import','Загрузить гид','up','status')))+btn('random','','random','status dice','','Случайное место');
 $('#routeBar').hidden=!route;$('#mapStatus').hidden=route;
 $('#routeBar').innerHTML=btn('walkDetails','Маршрут · 3 точки','route','status')+btn('endwalk','','x','status','','Закрыть маршрут');
 map.invalidateSize({pan:true,animate:false});draw();hydrate();updateOffline()
}
function nav(v){close();route=false;focusId='';if(view==='saved'||v==='saved'||v==='profile')f=filters();view=v;render(true);if(v==='search')$('#q').focus();if(v==='map')map.invalidateSize()}
function cluster(items){dialog(count(items.length)+' рядом',items.map(p=>row(p)).join(''),'group')}
function walkDetails(){
 if(!WALK.length)return;dialog(profile.trip.name,'<p>'+esc(profile.trip.info)+'</p>'+WALK.map(id=>row(by(id))).join('')+btn('walk','Показать прогулку','map','primary full')+btn('stampwalk','Отметить все три посещёнными','checked','muted full')+'<p class="hint">Маршрут можно открыть даже после посещения. Пунктир соединяет ориентиры.</p>')
}
function walk(){
 if(!WALK.length)return;close();route=true;view='map';focusId='';render();map.fitBounds(WALK.map(id=>xy(by(id))),{...(mobile()?{paddingTopLeft:[34,175],paddingBottomRight:[79,156]}:inset()),animate:false,maxZoom:17});
}
function card(id,idx=0){
 const p=by(id);if(!p)return;curId=id;
 const m=state(id),seen=m.seen,px=photoFor(p),n=(m.pictures?.length||0)+px.length;
 const url='https://www.google.com/maps/dir/?api=1&destination='+p.lat+','+p.lon,search='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(p.name+' Phu Quoc');
 const cap='<div class="badge" style="color:'+CATS[p.cat][1]+'">'+ic(p.cat,17)+CATS[p.cat][0]+' · '+p.zone+' / '+esc(ZONES[p.zone])+'</div>';
 const pass=[134,135,154,155,167,168].includes(+id)?'<div class="ticket">'+ic('sun',15)+' Дневной билет · проверь тариф</div>':p.tags.includes('day')?'<div class="ticket ask">'+ic('sun',15)+' Уточни доступ для гостей</div>':'';
 const pic=picture(p,true,px[idx-(m.pictures?.length||0)],idx);
 dialog('', '<div class="gallery">'+pic+(n>1?btn('next',(idx+1)+' / '+n+' →','','more',(idx+1)%n):'')+'</div><div class="details">'+cap+'<h2>'+esc(p.name)+'</h2><div class="spec">'+ic(hasRoute(p)?'clock':mins(p)?'bike':'water',19)+'<b>'+measure(p)+'</b> '+(hasRoute(p)?'· на авто, ориентир':mins(p)?homeLabel():'· часть пути по воде или по канатной дороге')+'</div><div class="hint">'+km(dist(p))+' по прямой'+(gps?' · от тебя '+km(dist(p,gps)):'')+(p.price?' · '+esc(p.price):p.cost?' · от '+esc(p.cost)+' тыс. ₫':'')+'</div>'+
 (!p.precise?'<p class="notice">Ориентир. Точный вход или подъезд уточни перед поездкой.</p>':'')+
 pass+'<p>'+esc(p.body)+'</p>'+mealInfo(p)+'<div class="actions">'+link(url,ic('gps',18)+' Маршрут','primary')+btn('show','На карте','map','muted',id)+favorite(p)+'</div>'+
 (WALK.includes(id)?btn('walkDetails',esc(profile.trip.name),'route','soft full'):'')+
 '<div class="refs">'+link(search,'Фото и отзывы ↗')+(p.source?link(p.source,'Источник ↗'):'')+(p.proof&&p.proof!==p.source?link(p.proof,'Подробнее ↗'):'')+btn('copy',p.lat.toFixed(6)+', '+p.lon.toFixed(6),'','coords')+'</div>'+
 '<div class="personal"><h3>Мои впечатления</h3><div class="stars">'+[1,2,3,4,5].map(v=>btn('rate',ic('star',24,m.rating>=v),'',m.rating>=v?'gold':'',v,'Оценка '+v)).join('')+'</div><textarea id="note" rows="3" maxlength="3000" placeholder="Что понравилось, сколько заплатил…" aria-label="Личная заметка">'+esc(m.note)+'</textarea>'+
 (seen?'<label class="visitdate">Когда был <input type="date" id="date" value="'+esc(seen)+'" max="'+day()+'"></label>':'')+
 btn('photo','Моё фото','sight','muted')+((m.pictures?.length||0)>idx?btn('removephoto','Удалить фото','','danger',idx):'')+(id.startsWith('u')?btn('remove','Удалить место','','danger'):'')+'</div></div><div class="stick">'+btn('seen',seen?'Был '+dateStr(seen)+' · Отменить':'Я здесь был',seen?'checked':'pin',(seen?'soft':'primary')+' full',id)+'</div>','detail');
}
function personal(){
 const visited=all.filter(p=>state(p.id).seen),liked=all.filter(p=>state(p.id).heart),total=visited.length;
 const panel=(a,t,i,sub='')=>btn(a,'<span>'+t+(sub?'<small>'+sub+'</small>':'')+'</span>'+ic('arrow',17),i,'option');
 $('#result').innerHTML='<div class="profileBox"><h2>Мой Фукуок</h2><div class="score">'+[['seen',total,'Посетил'],['liked',liked.length,'В планах'],['own',profile.own.length,'Добавил']].map(([k,v,t])=>btn('savedtab','<b>'+v+'</b>'+t,'','',k)).join('')+'</div>'+
 panel('homeDialog','Дом и время на байке','home',profile.home?profile.home.map(x=>x.toFixed(5)).join(', '):'Сейчас считаем от центра')+
 (WALK.length?panel('walkDetails',esc(profile.trip.name),'route',esc(profile.trip.area)+' · 3 точки'):'')+panel('offline','Карта без интернета','down',off?'Основа сохранена · фото и улицы отдельно':'Как загрузить карту, улицы и фото')+
 panel('export','Скачать копию','down','Метки, фото, заметки и дом')+panel('import','Загрузить гид или копию','up')+panel('credits','О карте и источниках','map')+
 '<h3>Остров по зонам</h3>'+ZONES.slice(1).map((z,i)=>{const n=all.filter(p=>p.zone===i+1).length,m=visited.filter(p=>p.zone===i+1).length;if(!n)return '';return btn('zone','<span>'+(i+1)+'. '+z+'</span><small>'+m+' / '+n+'</small><progress value="'+m+'" max="'+n+'"></progress>','','zone',i+1)}).join('')+'<p class="hint">Всё личное остаётся в этом приложении. Периодически скачивай копию, особенно перед очисткой Safari или переустановкой.</p></div>'
}
function homeDialog(){
 dialog('Точка отсчёта','<p>Выбери, откуда считать время. Адрес и координаты хранятся на устройстве.</p>'+btn('setgps','Где я сейчас','gps','primary full')+btn('setmap','Центр карты','pin','muted full')+'<form id="landmark">'+rule('place','Или у заведения / ориентира',opt(all.slice().sort((a,b)=>a.name.localeCompare(b.name,'vi')).map(p=>[p.id,p.name]),profile.home?all.slice().sort((a,b)=>dist(a)-dist(b))[0].id:'1'))+'<button class="soft full">Выбрать ориентир</button></form>'+btn('unset','Сбросить до центра города','','light full')+'<p class="hint">Время в пути приблизительное. Оно учитывает расстояние по прямой с поправкой на дороги и парковку. Для точного маршрута открой навигатор.</p>')
}
function homeAt(pt){profile.home=pt;save();close();render(true);toast(pt?'Точка отсчёта сохранена':'Снова считаем от центра города')}
function geo(cb){
 if(!navigator.geolocation)return toast('Устройство не передаёт геопозицию');
 toast('Определяю положение…');navigator.geolocation.getCurrentPosition(pos=>{const pt=[pos.coords.latitude,pos.coords.longitude];if(!validpt(pt))return toast('Геопозиция за пределами Фукуока');gps=pt;$('#toast').hidden=true;cb(pt)},()=>toast('Разреши доступ к геопозиции или выбери точку на карте'),{enableHighAccuracy:true,timeout:15000,maximumAge:15000})
}
const validpt=pt=>Array.isArray(pt)&&pt.length===2&&pt.every(Number.isFinite)&&pt[0]>=9.75&&pt[0]<10.54&&pt[1]>103.73&&pt[1]<104.21;
function addAt(pt){
 if(!validpt(pt))return toast('Выбери точку в пределах острова');dragpoint=pt;
 const z=all.slice().sort((a,b)=>dist(a,pt)-dist(b,pt))[0].zone;
 dialog('Новое место','<form id="newplace"><label>Название<input name="name" required maxlength="100" placeholder="Например, бар у воды"></label>'+rule('cat','Категория',catOpt('pin'))+rule('zone','Зона',zoneOpt(z).replace('<option value="0" >Весь остров</option>',''))+'<label>Координаты<input name="loc" value="'+pt.map(v=>v.toFixed(7)).join(', ')+'" required></label><label>Как попасть и что попробовать<textarea name="body" rows="3" maxlength="1500"></textarea></label><label class="check"><input type="checkbox" name="visited"> Я здесь был</label><button class="primary full">Сохранить место</button></form>')
}
function addDialog(){dialog('Добавить место','<p>Нажми и удерживай нужную точку на карте или выбери вариант ниже. Координаты можно изменить перед сохранением.</p>'+btn('here','Моя геопозиция','gps','primary full')+btn('center','Центр карты или координаты','pin','muted full')+btn('pick','Выбрать на карте','map','muted full'))}

async function loadRoads(){
 if(roadBusy)return;if(!navigator.onLine)return toast('Подключись к сети для загрузки улиц');
 roadBusy=true;updateOffline();
 try{
 const q='[out:json][timeout:55];way["highway"~"^(motorway|trunk|primary|secondary|tertiary|primary_link|secondary_link|residential|unclassified|service|footway|track|path|living_street|pedestrian)$"](9.88,103.8,10.458,104.098);out tags geom;';
 const ctl=new AbortController(),tm=setTimeout(()=>ctl.abort(),75000);
 const resp=await fetch('https://overpass-api.de/api/interpreter?data='+encodeURIComponent(q),{signal:ctl.signal,credentials:'omit'});clearTimeout(tm);
 if(!resp.ok)throw Error();
 const raw=await resp.json();if(raw.remark||!raw.elements?.length)throw Error();
 const lines=raw.elements.filter(e=>e.geometry?.length>1&&e.tags?.highway).map(e=>[e.tags.highway,e.tags.name||'',e.geometry.map(pt=>[+pt.lat.toFixed(6),+pt.lon.toFixed(6)])]);
 if(lines.length<120)throw Error();realRoads=lines;const ok=await set('roads',lines);roadKey='';draw();toast(ok?'Улицы сохранены на устройстве':'Улицы доступны до закрытия страницы')
 }catch(e){toast('Сервер улиц недоступен. Схема острова остаётся на карте.')}
 finally{roadBusy=false;updateOffline()}
}
function updateOffline(){
 const standalone=location.protocol==='file:',s=off?'Офлайн готов':standalone?'В файле':swError?'Как скачать':'Загрузка';
 $('#offline').innerHTML=ic(off?'checked':'down',15)+s;
 if($('#network'))$('#network').innerHTML='<strong>'+(off?'Основная карта сохранена':standalone?'Открыт HTML-файл':swError||'Загружаю основную карту…')+'</strong><p>'+count(all.length)+' · '+(realRoads?realRoads.length+' участков дорог':'Обзорная схема дорог')+'<br>Фото в памяти — '+photosReady+' из '+PHOTOS.length+'</p>'+btn('roads',roadBusy?'Загружаю…':realRoads?'Обновить улицы':'Скачать подробные улицы','map','muted full')+btn('batch',photoBusy?'Загружаю фото…':'Скачать фотографии','down','primary full')
}
function offlineDialog(){
 dialog('Карта без интернета','<div id="network"></div><p>Береговая линия, схема дорог, список мест и описания входят в приложение. Подробные дороги из OpenStreetMap и фотографии скачиваются отдельно по Wi-Fi. Открытые фото сохраняются автоматически, если сервер разрешает загрузку.</p><h3>На iPhone</h3><p>Открой HTTPS-ссылку в Safari, нажми «Поделиться» → «На экран Домой» и включи «Открывать как веб-приложение». Запусти с иконки при включённом интернете и дождись отметки «Офлайн готов».</p><p class="hint">Используй одно приложение на экране «Домой». Данные Safari и установленной версии могут отличаться. Для внешнего навигатора и отзывов может понадобиться сеть.</p>');updateOffline()
}
function credits(){dialog('О карте','<p>Ориентиры помогают выбрать место. Расписание, цены, состояние пляжа и доступ без проживания могут измениться. Для проезда открой «Маршрут».</p><p>Схема острова обобщена. Отклонение дорог достигает 250 м. В «Карте без интернета» можно получить подробные улицы.</p><p>'+link('https://www.openstreetmap.org/copyright','© OpenStreetMap contributors')+' · '+link('https://opendatacommons.org/licenses/odbl/1-0/','ODbL 1.0')+' · '+link('https://github.com/thanglequoc/vietnamese-provinces-database','Контуры островов')+' · '+link('https://leafletjs.com','Leaflet')+'</p><p>Снимки показывают место, район или пример блюда. Смотри подпись под фотографией. Внешние сайты получают запросы на фото, карту и при открытии ссылок. Отметки и личные записи остаются на устройстве.</p><details><summary>Авторы и лицензии</summary><pre id="licenses"></pre>'+PHOTOS.map(h=>'<p class="hint">'+link(h.link,esc(h.title))+' · '+link(h.license,esc(h.credit))+'</p>').join('')+'</details>');$('#licenses').textContent=LICENSES}
async function backup(){
 const copy=JSON.parse(JSON.stringify(profile,(k,v)=>['tags','query'].includes(k)?undefined:v));copy.photos={};
 for(const m of Object.values(copy.marks))for(const k of m.pictures||[]){const v=await get(k);if(v)copy.photos[k]=v}
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(copy)],{type:'application/json'}));a.download='PhuQuoc-'+day()+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
}
async function restore(file){
 try{const v=JSON.parse(await file.text());if(v.version!==1||!Array.isArray(v.own)||!v.marks||typeof v.marks!=='object'||v.home&&!validpt(v.home))throw Error();
 let clean={version:1,own:[],marks:{},home:v.home||null};const ids=new Set();
 if(Array.isArray(v.guide)&&v.guide.length){
 if(v.guide.length>3000)throw Error();
 clean.guide=v.guide.map(p=>{
 if(!/^\d{1,7}$/.test(p.id)||typeof p.id!=='string'||ids.has(p.id)||!validpt(xy(p))||!Object.hasOwn(CATS,p.cat)||!Number.isInteger(p.zone)||p.zone<1||p.zone>10)throw Error();
 ids.add(p.id);
 const o={id:p.id,lat:p.lat,lon:p.lon,name:String(p.name).slice(0,160),body:String(p.body||'').slice(0,3000),cat:p.cat,zone:p.zone,precise:p.precise===true};
 if(Number.isFinite(p.cost)&&p.cost>=0)o.cost=p.cost;
 if(typeof p.price==='string')o.price=p.price.slice(0,80);
 if(typeof p.source==='string'&&p.source.startsWith('https://'))o.source=p.source.slice(0,1500);
 return o
 })
 }else for(const p of PLACES)ids.add(p.id);
 for(const p of DINING)ids.add(p.id);
 for(const p of v.own){if(!/^u[\da-z]+$/.test(p.id)||ids.has(p.id)||!validpt(xy(p))||!Object.hasOwn(CATS,p.cat)||!Number.isInteger(p.zone)||p.zone<1||p.zone>10)throw Error();
 const gallery=Array.isArray(p.gallery)?p.gallery.filter(i=>Number.isInteger(i)&&i>=0&&i<PHOTOS.length).slice(0,10):[];
 clean.own.push({id:p.id,gallery,lat:p.lat,lon:p.lon,name:String(p.name).slice(0,100),body:String(p.body||'').slice(0,1500),cat:p.cat,zone:p.zone,precise:true});ids.add(p.id)}
 if(v.trip&&Array.isArray(v.trip.points)&&v.trip.points.length===3&&new Set(v.trip.points).size===3&&v.trip.points.every(id=>ids.has(id))){
 const t=v.trip;
 clean.trip={points:t.points,area:String(t.area||'Мой маршрут').slice(0,25),name:String(t.name||'Мой маршрут').slice(0,80),info:String(t.info||'').slice(0,600),tag:String(t.tag||'Пляж и бар').slice(0,28)}
 }
 const files=[];
 for(const [id,m] of Object.entries(v.marks)){if(!ids.has(id))continue;
 let d=clean.marks[id]={heart:!!m.heart,note:String(m.note||'').slice(0,3000),rating:Math.min(5,Number(m.rating)||0),pictures:[]};
 if(/^\d{4}-\d{2}-\d{2}$/.test(m.seen))d.seen=m.seen;
 for(const k of m.pictures||[])if(/^img:[\da-z]+$/.test(k)&&/^data:image\/jpeg;base64,/.test(v.photos?.[k])){let id='img:'+uid();d.pictures.push(id);files.push([id,v.photos[k]])}}
 if(!confirm(Object.keys(profile.marks).length||profile.own.length||profile.home||profile.guide?'Заменить текущие отметки и места данными из копии?':'Загрузить профиль на это устройство?'))return;
 for(const [k,v] of files)if(!await set(k,v))throw Error();
 profile=clean;save();refresh();f=filters();nav('map');fit(false);toast('Загружено · '+count(all.length))
 }catch(e){toast('Не удалось восстановить копию. Проверь файл и память.')}
}
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,9);
async function addPhotos(files,id){
 for(const file of files){
 try{const src=URL.createObjectURL(file),image=new Image();image.src=src;await image.decode();URL.revokeObjectURL(src);
 const c=document.createElement('canvas'),scale=Math.min(1,1500/Math.max(image.naturalWidth,image.naturalHeight));c.width=image.naturalWidth*scale;c.height=image.naturalHeight*scale;c.getContext('2d').drawImage(image,0,0,c.width,c.height);
 const key='img:'+uid();if(!await set(key,c.toDataURL('image/jpeg',.82)))throw Error();(mkt(id).pictures??=[]).unshift(key);save()
 }catch(e){toast('Не удалось добавить фото. Попробуй JPEG или PNG.')}}
 render();if(curId===id&&modal==='detail')card(id)
}
function showid(id){
 const p=by(id);close();route=false;f=filters();if(state(id).seen)f.mode='seen';focusId=id;view='map';render();centre(xy(p),16);draw()
}
function setFilter(){
 close();focusId='';route=false;if(['saved','profile'].includes(view))view='map';render(true);
 if(visible.length&&view==='map'){if(visible.length===1)centre(xy(visible[0]),16);else map.fitBounds(visible.map(xy),{...inset(),animate:false,maxZoom:15})}
 $('#chips').scrollLeft=0;
}
function action(a,id,el){
 const m=()=>mkt(curId);
 switch(a){
 case 'map':case 'profile':case 'search':case 'saved':nav(a);break;
 case 'places':nav('search');$('#q').blur();break;
 case 'filter':filterDialog();break;
 case 'clear':f=filters();setFilter();break;
 case 'sub':f.sub=f.sub===id?'':id;setFilter();break;
 case 'chip':if(!id)f=filters();else{
  const [k,v]=id.split(':'),same=String(f[k])===v;
  if(k==='cat'){f.sub='';if(OPTIONS[v]&&!same)f={...filters(),mode:f.mode}}
  f[k]=same?filters()[k]:typeof f[k]==='number'?Number(v):v
 }setFilter();break;
 case 'savedtab':tab=id;nav('saved');break;
 case 'zone':f=filters();f.zone=Number(id);setFilter();break;
 case 'card':card(id);break;
 case 'close':close();break;
 case 'show':showid(id);break;
 case 'copy':{const p=by(curId),str=p.lat+', '+p.lon;navigator.clipboard?.writeText(str).then(()=>toast('Координаты скопированы')).catch(()=>prompt('Координаты',str));break}
 case 'next':card(curId,+id);break;
 case 'random':if(!visible.length)return toast('Нет подходящих мест');card(visible[Math.floor(Math.random()*visible.length)].id);break;
 case 'heart':{const d=mkt(id);d.heart=!d.heart;save();if(modal)el.outerHTML=favorite(by(id));render();toast(d.heart?'Добавлено в избранное':'Убрано из избранного');break}
 case 'seen':{const d=mkt(id);if(d.seen)delete d.seen;else d.seen=day();save();focusId='';close();render();toast(d.seen?'Посещено · смотри в «Избранное → Был»':'Снова в списке новых мест');break}
 case 'rate':m().rating=+id===m().rating?0:+id;save();$$('.stars button').forEach((b,i)=>{b.className=m().rating>i?'gold':'';b.innerHTML=ic('star',24,i<m().rating)});break;
 case 'photo':$('#pickphoto').click();break;
 case 'removephoto':if(confirm('Удалить это фото?')){set(m().pictures.splice(+id,1)[0],null);save();render();card(curId)}break;
 case 'remove':if(confirm('Удалить место и заметки?')){for(const k of m().pictures||[])set(k,null);profile.own=profile.own.filter(p=>p.id!==curId);delete profile.marks[curId];save();refresh();close();render()}break;
 case 'plus':addDialog();break;
 case 'here':geo(addAt);break;
 case 'pick':nav('map');toast('Удерживай палец на нужной точке');break;
 case 'center':case 'setmap':{const p=map.getCenter(),pt=[p.lat,p.lng];if(!validpt(pt))return toast('Сначала перемести карту на остров');if(a==='center')addAt(pt);else homeAt(pt);break}
 
 case 'setgps':geo(homeAt);break;
 case 'unset':homeAt(null);break;
 case 'homeDialog':homeDialog();break;
 case 'home':if(!profile.home)return homeDialog();nav('map');centre(start(),15);draw();break;
 case 'gps':geo(pt=>{nav('map');centre(pt,16);draw()});break;
 case 'fit':route=false;focusId='';render();fit(false);break;
 case 'zin':map.zoomIn();break;
 case 'zout':map.zoomOut();break;
 case 'walk':walk();break;
 case 'walkDetails':walkDetails();break;
 case 'endwalk':nav('map');fit(false);break;
 case 'stampwalk':dialog('Когда была прогулка?','<form id="walkform"><label>Дата посещения<input name="day" type="date" value="'+day()+'" max="'+day()+'" required></label><button class="primary full">Отметить все три</button></form>');break;
 case 'offline':offlineDialog();break;
 case 'batch':batch();break;
 case 'roads':loadRoads();break;
 case 'credits':credits();break;
 case 'export':backup();break;
 case 'import':$('#import').click();break;
 }
}
function events(){
 document.addEventListener('click',e=>{if(e.target===$('#veil'))return close();const b=e.target.closest('[data-a]');if(b)action(b.dataset.a,b.dataset.id,b)});
 document.addEventListener('keydown',e=>{if(e.key==='Escape')modal?close():nav('map')});
 $('#q').addEventListener('focus',()=>{if(mobile()&&view==='map'){view='search';route=false;render(true)}});
 $('#q').addEventListener('input',e=>{f.q=e.target.value;focusId='';route=false;render(true)});
 $('#q').addEventListener('keydown',e=>{if(e.key==='Enter'){e.target.blur();if(visible.length===1)card(visible[0].id);else setFilter()}});
 $('#pickphoto').onchange=e=>{addPhotos(Array.from(e.target.files),curId);e.target.value=''};
 $('#import').onchange=e=>{if(e.target.files.length)restore(e.target.files[0]);e.target.value=''};
 document.addEventListener('input',e=>{if(e.target.id==='note'){mkt(curId).note=e.target.value;save()}});
 document.addEventListener('change',e=>{if(e.target.id==='date'&&e.target.value&&e.target.validity.valid){mkt(curId).seen=e.target.value;save();card(curId);render()}});
 document.addEventListener('submit',e=>{
 e.preventDefault();const values=Object.fromEntries(new FormData(e.target));
 if(e.target.id==='landmark'){homeAt(xy(by(values.place)));return}
 if(e.target.id==='filters'){if(f.cat!==values.cat)f.sub='';Object.assign(f,values,{zone:+values.zone,cost:+values.cost,minutes:+values.minutes});setFilter()}
 if(e.target.id==='walkform'){for(const id of WALK)mkt(id).seen=values.day;save();f=filters();nav('map');fit(false);toast('Прогулка сохранена в посещённых')}
 if(e.target.id==='newplace'){
 const pt=values.loc.trim().split(/\s*[,;]\s*|\s+/).map(Number);if(!validpt(pt)||!values.name.trim()||!+values.zone)return toast('Нужны название, зона и координаты на острове');
 const id='u'+uid(),p={name:values.name.trim(),id,lat:pt[0],lon:pt[1],zone:+values.zone,body:values.body,cat:values.cat,precise:true};profile.own.push(p);if(values.visited)mkt(id).seen=day();save();refresh();showid(id);card(id)
 }
 });
 let y;$('#sheet').addEventListener('touchstart',e=>{y=e.target.closest('.handle,.gallery,.sheetTop')&&$('#sheet').scrollTop<=0?e.touches[0].clientY:null},{passive:true});$('#sheet').addEventListener('touchend',e=>{if(y!=null&&e.changedTouches[0].clientY-y>85)close()},{passive:true});
 matchMedia('(max-width:759px)').addEventListener('change',()=>{render();fit(false)})
}
async function boot(){
 if(location.protocol!=='file:'&&'serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js',{scope:'./'}).then(()=>navigator.serviceWorker.ready).then(async()=>{const list=await caches.keys();off=list.some(n=>n.startsWith('pq-shell-'));updateOffline()}).catch(()=>{swError='Не удалось сохранить карту. Проверь HTTPS и сеть.';updateOffline()});
 else swError='Сохранение требует HTTPS и поддержки Service Worker.';
 await dbInit();
 let local;try{local=JSON.parse(localStorage.getItem('pq-v1'))}catch(e){}
 profile=local||await get('profile')||profile;
 realRoads=await get('roads')||(typeof STREET_DATA!=='undefined'?STREET_DATA:null);
 refresh();
 for(const [a,k] of Object.entries({zin:'plus',zout:'minus',gps:'gps',home:'home',fit:'fit'}))$('[data-a="'+a+'"]').innerHTML=ic(k);
 $('#glass').innerHTML=ic('search');events();initMap();render();diningLink();window.addEventListener('hashchange',diningLink);
 if(db){let req=db.transaction('store').objectStore('store').getAllKeys();req.onsuccess=()=>{const keys=new Set(req.result);photosReady=PHOTOS.filter(h=>keys.has(h.src)).length;updateOffline()}}
}
boot();

