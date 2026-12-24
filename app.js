'use strict';
const lessons=[
 ['Ptáci na zahradě','Garden birds',2,'Poznej dvě sýkory, červenku, kosa a vrabce. Všímej si hlavně zbarvení hlavy.','Meet two tits, a robin, a blackbird and a sparrow. Start by comparing their head markings.'],
 ['U krmítka','At the feeder',7,'Porovnej tváře vrabců a barevná křídla pěnkavovitých.','Compare sparrow cheeks and the colourful wings of finches.'],
 ['V korunách stromů','In the treetops',11,'Podívej se, kdo šplhá po kmenech a kdo se ukrývá ve větvích.','Spot the tree climbers and the birds hiding among the branches.'],
 ['V černém peří','Dark feathers',15,'Rozliš krkavcovité a špačka podle zobáku, oka a ocasu.','Tell corvids and starlings apart by bill, eye and tail.'],
 ['Ve městě','Around town',23,'Poznej tři druhy holubovitých a dva ptáky, kteří rádi pohybují ocasem.','Meet three pigeons and doves and two birds with distinctive tail movements.'],
 ['Nad hlavou','Overhead',25,'Porovnej siluety rychlých letců a dvou běžných dravců.','Compare fast flyers and two familiar birds of prey.'],
 ['Na hladině','On the water',30,'Prohlédni si zobáky a čela pěti ptáků našich rybníků.','Compare the bills and foreheads of five birds seen on ponds.'],
 ['Podél řeky','By the river',38,'Zobák prozradí, kdo loví v mělké vodě a kdo se potápí.','Study the bills of birds that wade, dive and hunt along the river.'],
 ['Pole a louky','Fields and meadows',40,'Hledej barevné detaily v peří ptáků otevřené krajiny.','Look for flashes of colour on birds of the open countryside.'],
 ['V podrostu','Among the shrubs',48,'U nenápadných ptáků si všímej obočí, temene i polohy ocasu.','Study the eyebrow, crown and tail position of these elusive birds.']
];
const paths={
 learn:'M12 6C8 3 5 4 2 4v15c4-1 7-1 10 1 3-2 6-2 10-1V4c-4-1-7-1-10 2v14',
 practice:'M3 11a9 9 0 0 1 16-5l2 3m0-6v6h-6m6 4a9 9 0 0 1-16 5l-2-3m0 6v-6h6',
 test:'M21 12a9 9 0 1 1-9-9m5 9a5 5 0 1 1-5-5m0 5 9-9m-4 0v4h4',
 atlas:'M4 20a2 2 0 0 1 2-2h14V3H6a2 2 0 0 0-2 2v15a2 2 0 0 0 2 2h14m-2-4v4M9 3v15m4-10h4',
 arrow:'M4 12h16m-6-6 6 6-6 6',back:'M20 12H4m6-6-6 6 6 6',
 pen:'m3 21 5-1L21 7a2 2 0 0 0-4-4L4 16l-1 5Zm12-16 4 4M4 16l4 4',
 camera:'M3 7h4l2-3h6l2 3h4q1 0 1 2v10H2V9q0-2 1-2M16 13a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
 clock:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 7v5l3 2',
 tick:'m4 12 5 5L20 6',x:'M5 5l14 14m0-14L5 19',
 feather:'m3 21 13-13M6 18v-6l8-8a5 5 0 0 1 7 7l-4 4h-5l2 2-2 1H6Z',
 search:'M17 10a7 7 0 1 0-14 0 7 7 0 1 0 14 0Zm-2 5 6 6'
};
const $=q=>document.querySelector(q), main=$('main');
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[k]+'"/></svg>';
let db={lang:0,photo:0,stats:{},done:[],tests:[]},persist=true;
try{Object.assign(db,JSON.parse(localStorage.getItem('ptaci:v1')))}catch{persist=false}
function save(){try{localStorage.setItem('ptaci:v1',JSON.stringify(db))}catch{persist=false}}
let tab=0,page='home',lesson=0,detail=0,query='',scope=-1,num=10,deck=[],index=0,results=[],picked=null,options=[],atlasY=0;
const t=(a,b)=>db.lang?b:a, nameOf=i=>birds[i].n[db.lang], title=i=>lessons[i][db.lang];
const stats=i=>db.stats[i]||{wins:0,step:0,due:0,misses:0};
const ids=birds.map(b=>b.id), group=i=>ids.slice(i*5,i*5+5), known=i=>stats(i).wins>0;
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const pad=n=>String(n).padStart(2,'0');
const label=i=>t('Lekce ','Lesson ')+pad(i+1);
const btn=(a,txt,c='',extra='')=>'<button data-a="'+a+'" class="'+c+'" '+extra+'>'+txt+'</button>';
const primary=(a,v)=>btn(a,v+icon('arrow'),'primary');
const toggle=()=>'<div class="switch">'+[t('Kresby','Sketches'),t('Fotky','Photos')].map((x,i)=>btn('mode:'+i,icon(i?'camera':'pen')+x,'','aria-pressed="'+(db.photo===i)+'"')).join('')+'</div>';
function art(i,photo=db.photo){
 return photo?'<img class="photo" src="assets/'+i+'.jpg" alt="">':'<span class="sketch" style="background-image:url(assets/art'+Math.floor(i/9)+'.webp);background-position:'+i%3*50+'% '+Math.floor(i%9/3)*50+'%"></span>';
}
function render(reset=true){
 document.documentElement.lang=t('cs','en');
 document.title=t('Ptáci Česka','Birds of Czechia')+' · Ptáci';
 const nav=[t('Učení','Learn'),t('Procvičování','Practice'),t('Otestuj se','Test yourself'),t('Atlas','Atlas')];
 $('#head').innerHTML='<div class="wrap bar">'+btn('nav:0','<img src="assets/bird.svg" alt="">Ptáci','brand')+'<nav>'+nav.map((v,i)=>btn('nav:'+i,icon(['learn','practice','test','atlas'][i])+v,i===tab?'active':'')).join('')+'</nav><div class="lang">'+['CS','EN'].map((l,i)=>btn('lang:'+i,l,'','aria-pressed="'+(db.lang===i)+'"')).join('')+'</div></div>';
 main.innerHTML=({home,atlas,profile,setup,study,quiz,score,credits})[page]();
 $('footer').innerHTML='<span>'+ (persist?t('Pokrok se ukládá v tomto prohlížeči.','Progress is saved in this browser.'):t('Ukládání není dostupné.','Storage is unavailable.'))+'</span>'+btn('sources',t('Zdroje a licence','Sources & credits'));
 if(reset)window.scrollTo(0,0);
}
function home(){
 let k=lessons.findIndex((_,i)=>!db.done.includes(i)),done=k<0;
 if(done)k=0;
 return '<section class="hero"><div><div class="eyebrow">'+(done?t('Všechny lekce dokončeny','All lessons complete'):label(k)+' / 10')+'</div><h1>'+(done?t('Ptáci Česka','Birds of Czechia'):title(k))+'</h1><p>'+(done?t('Zkus poznat ptáky ze všech deseti lekcí.','Try identifying birds from all ten lessons.'):lessons[k][3+db.lang])+'</p><div class="flex">'+primary(done?'nav:2':'study:'+k,done?t('Otestuj se','Test yourself'):t('Začít lekci','Start lesson'))+(done?'':'<span class="time">'+icon('clock')+' 3 min</span>')+'</div></div></section>'+
 '<div class="section"><h2>'+t('Všechny lekce','All lessons')+'</h2>'+toggle()+'</div><div class="grid">'+
 lessons.map((l,i)=>{let count=group(i).filter(known).length;return btn('study:'+i,'<span class="thumb">'+art(l[2])+'</span><span class="info"><span class="eyebrow">'+label(i)+'</span><strong>'+title(i)+'</strong><span class="progress"><meter min="0" max="5" value="'+count+'"></meter>'+count+' / 5</span></span>'+(db.done.includes(i)?icon('tick'):icon('arrow')),'lesson')}).join('')+'</div>';
}
const clean=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
function matches(){
 let list=birds.filter(b=>clean(b.n.join(' ')+b.lat).includes(clean(query.trim()))).sort((a,b)=>a.n[db.lang].localeCompare(b.n[db.lang],t('cs','en')));
 return list.map(b=>btn('profile:'+b.id,'<span class="specimen">'+art(b.id)+'</span><b>'+nameOf(b.id)+'</b><i>'+b.lat+'</i>','species')).join('')||t('Žádný výsledek','No matches');
}
function atlas(){
 return '<div class="section"><h2>'+t('Atlas ptáků','Bird atlas')+' · 50</h2>'+toggle()+'</div><label class="search">'+icon('search')+'<input type="search" placeholder="'+t('Český, anglický nebo latinský název','Czech, English or scientific name')+'"></label><div class="catalog">'+matches()+'</div>';
}
function credit(i){
 let b=birds[i];return '<small><a target="_blank" rel="noopener" href="'+b.url+'">'+nameOf(i)+'</a> · '+b.by+' · <a target="_blank" rel="noopener" href="'+b.href+'">'+b.lic+'</a></small>';
}
function credits(){
 return '<div class="panel">'+btn('nav:'+tab,icon('back')+t('Zpět','Back'))+'<h2>'+t('Zdroje a licence','Sources & credits')+'</h2><p>'+t('Výběr 50 běžných druhů z různých prostředí v Česku. Kresby vznikly s pomocí AI a některé detaily jsou zjednodušené. Fotografie pocházejí z Wikimedia Commons.','A selection of 50 common birds from habitats across Czechia. The AI-assisted sketches simplify some details. Photographs are from Wikimedia Commons.')+'</p><p><a href="https://ptacihodinka.birdlife.cz/vysledky/" target="_blank" rel="noopener">ČSO · Ptačí hodinka</a> · <a href="assets/fraunces.txt">Fraunces</a> · <a href="assets/dmsans.txt">DM Sans</a></p>'+ids.map(credit).join('')+'</div>'
}
function heading(back,text){
 return '<div class="section compact">'+btn(back,icon('back')+text)+toggle()+'</div>';
}
function card(i,cta){
 return '<article class="panel split"><div class="frame">'+art(i)+'</div><div><span class="eyebrow">'+title(Math.floor(i/5))+'</span><h2>'+nameOf(i)+'</h2><div class="muted">'+birds[i].n[1-db.lang]+' · <i>'+birds[i].lat+'</i></div><p>'+birds[i].h[db.lang]+'</p>'+cta+'</div></article>'+(db.photo?credit(i):'');
}
function profile(){
 return heading('atlas','Atlas')+card(detail,primary('study:'+Math.floor(detail/5),t('Přejít na lekci','Open lesson')));
}
function study(){
 return heading('nav:0',label(lesson)+' · '+(index+1)+'/5')+card(lesson*5+index,'<div class="flex">'+(index?btn('prev',icon('back'),'secondary','aria-label="'+t('Zpět','Previous')+'"'):'')+primary('next',index===4?t('Začít kvíz','Start quiz'):t('Další pták','Next bird'))+'</div>');
}
function due(){return ids.filter(i=>db.stats[i]&&stats(i).due<=Date.now())}
function setup(){
 let test=tab===2;
 return '<div class="panel setup"><div class="setupArt">'+art(test?38:9)+'</div><div><h2>'+ (test?t('Otestuj se','Test yourself'):t('Procvičování','Practice'))+'</h2><p>'+(test?t('Bez nápovědy. Výsledek a chyby uvidíš až na konci.','No hints. See your score and review mistakes at the end.'):t('Přednost mají druhy, které se ti pletou nebo jsou na řadě k opakování.','Birds you missed or are due to review come first.'))+'</p>'+toggle()+
 (test?'<label>'+t('Výběr druhů','Birds')+'<select id="scope"><option value="-1">'+t('Všech 50 druhů','All 50 species')+'</option>'+lessons.map((_,i)=>'<option value="'+i+'" '+(scope===i?'selected':'')+'>'+title(i)+'</option>').join('')+'</select></label><div class="length">'+(scope<0?[5,10,20,50]:[5]).map(n=>btn('num:'+n,n,'','aria-pressed="'+(n===(scope<0?num:5))+'"')).join('')+' '+t('otázek','questions')+'</div>':'<p>'+t('K opakování','Due for review')+' · '+due().length+' / 50</p>')+
 primary('start',test?t('Spustit test','Start test'):t('Procvičit 10 druhů','Practise 10 birds'))+
 (test&&db.tests.length?'<p>'+t('Poslední test','Last test')+' · '+db.tests.at(-1)+'</p>':'')+'</div></div>';
}
function practice(){
 const priority=i=>!db.stats[i]?1:stats(i).due<=Date.now()?2+(stats(i).step===0?1:0):0;
 return shuffle(ids).sort((a,b)=>priority(b)-priority(a)).slice(0,10);
}
function begin(a){deck=a;index=0;results=[];page='quiz';question()}
function question(){
 picked=null;
 const i=deck[index], similar=[[0,1,49],[4,5],[16,17,18,19,3],[20,21,22],[25,26,27],[32,33],[35,36],[6,9,44],[28,29],[46,47,48],[23,43,2]].find(a=>a.includes(i))||[];
 const pool=tab===0||tab===2&&scope>=0?group(Math.floor(i/5)):Array.from(new Set([...shuffle(similar),...shuffle(group(Math.floor(i/5))).slice(0,2),...shuffle(ids)]));
 options=shuffle([i,...(tab===0||tab===2&&scope>=0?shuffle(pool):pool).filter(n=>n!==i).slice(0,3)]);
}
function quiz(){
 let i=deck[index],answered=picked!==null,yes=i===picked;
 return '<div class="round">'+heading('nav:'+tab,(index+1)+' / '+deck.length)+'<div class="track"><div style="width:'+100*(index+1)/deck.length+'%"></div></div><h2>'+t('Který je to pták?','Which bird is this?')+'</h2><div class="frame">'+art(i)+'</div><div class="answers">'+options.map((n,j)=>btn('pick:'+n,'<span>'+ (answered&&n===i?icon('tick'):n===picked?icon('x'):j+1)+'</span>'+nameOf(n),answered&&n===i?'right':n===picked?'wrong':'',answered?'disabled':'')).join('')+'</div>'+
 (answered?'<div class="feedback" aria-live="polite"><div><b>'+(yes?t('Správně!','Correct!'):t('Správná odpověď','Correct answer')+' · '+nameOf(i))+'</b> '+birds[i].h[db.lang]+'</div>'+primary('advance',index===deck.length-1?t('Výsledek','Results'):t('Dál','Next'))+'</div>':'')+'</div>';
}
function answer(n){
 if(picked!==null||!options.includes(n))return;
 let i=deck[index],s=stats(i),ok=n===i;
 picked=n;results.push({i,n,ok});
 if(ok){s.wins++;s.step=Math.min(s.step+1,6)}else{s.misses++;s.step=0}
 s.due=Date.now()+[0,1,3,7,14,30,60][s.step]*86400000;
 db.stats[i]=s;save();
 if(tab===2)advance();
}
function advance(){
 if(++index<deck.length)return question();
 page='score';
 if(tab===0&&group(lesson).every(known)&&!db.done.includes(lesson))db.done.push(lesson);
 if(tab===2)db.tests=[...db.tests.slice(-9),total()];
 save();
}
const total=()=>results.filter(r=>r.ok).length+' / '+results.length;
function score(){
 const errors=results.filter(r=>!r.ok);
 return '<div class="panel results"><span class="eyebrow">'+t('Správné odpovědi','Correct answers')+'</span><h1>'+total()+'</h1><div class="flex">'+(errors.length?primary('retry',t('Zopakovat chyby','Review mistakes')):tab===0&&lesson<9?primary('study:'+(lesson+1),t('Další lekce','Next lesson')):primary('nav:'+tab,t('Hotovo','Done')))+btn('nav:0',t('Všechny lekce','All lessons'),'secondary')+'</div>'+
 results.map(({i,n,ok})=>'<div class="review">'+art(i)+'<div><b>'+nameOf(i)+'</b>'+(ok?'':'<div class="miss">'+t('Tvá odpověď','Your answer')+' · '+nameOf(n)+'</div><p>'+birds[i].h[db.lang]+'</p>')+'</div>'+icon(ok?'tick':'x')+'</div>').join('')+'</div>'
}
document.addEventListener('click',e=>{
 const el=e.target.closest('button[data-a]');if(!el)return;
 const [a,v]=el.dataset.a.split(':'),n=Number(v);
 switch(a){
 case 'lang':db.lang=n;save();break;
 case 'mode':db.photo=n;save();break;
 case 'nav':tab=n;page=['home','setup','setup','atlas'][n];query='';break;
 case 'study':page='study';tab=0;lesson=n;index=0;break;
 case 'prev':index--;break;
 case 'next':if(++index===5)begin(shuffle(group(lesson)));break;
 case 'profile':atlasY=scrollY;detail=n;page='profile';break;
 case 'atlas':page='atlas';break;
 case 'sources':page='credits';break;
 case 'num':num=n;break;
 case 'start':begin(tab===1?practice():shuffle(scope<0?ids:group(scope)).slice(0,scope<0?num:5));break;
 case 'pick':answer(n);break;
 case 'advance':advance();break;
 case 'retry':begin(shuffle(results.filter(r=>!r.ok).map(r=>r.i)));break;
 }
 render(!['mode','lang','num'].includes(a));
 if(page==='atlas')$('input').value=query;
 if(a==='atlas')window.scrollTo(0,atlasY);
 if(a==='pick'&&$('.feedback'))$('.feedback').scrollIntoView({block:'nearest'});
});
document.addEventListener('input',e=>{if(e.target.type==='search'){query=e.target.value;$('.catalog').innerHTML=matches()}});
document.addEventListener('change',e=>{if(e.target.id==='scope'){scope=+e.target.value;render(false)}});
document.addEventListener('keydown',e=>{
 if(e.repeat||e.altKey||e.ctrlKey||e.metaKey||e.target.matches('input,select,button'))return;
 if(page==='quiz'&&/^[1-4]$/.test(e.key))document.querySelectorAll('.answers button')[+e.key-1]?.click();
 if(e.key==='Enter'&&['study','quiz'].includes(page))$('.primary')?.click();
});
render();
