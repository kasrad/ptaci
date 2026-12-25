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

lessons.push(
 ['Zimní hosté','Winter visitors',55,'Porovnej zobáky pěnkavovitých a skvrny na hrudi kvíčaly.','Compare finch bills and the spotted breast of the fieldfare.'],
 ['Mezi jehličím','Among the conifers',52,'Všímej si čepiček, chocholek a tenkých zobáků.','Look closely at caps, crests and slender bills.'],
 ['Na kůře','On the bark',65,'Sleduj vzor na hřbetě a délku zobáku.','Check back patterns and bill length.'],
 ['Zimní krajina','Winter landscapes',54,'Porovnej siluety velkých ptáků a tvar ocasu.','Compare the silhouettes and tails of larger birds.'])
const groups=lessons.slice(0,10).map((_,k)=>birds.slice(5*k,5*k+5).map(b=>b.id))
groups.push([50,55,57,53,67],[51,63,52,61],[56,60,65,59,66],[54,58,64,62])
const group=k=>groups[k], unit=i=>groups.findIndex(g=>g.includes(i))
const winter=birds.filter(b=>b.winter).sort((a,b)=>b.winter-a.winter).map(b=>b.id)
const key='ptaci:v2', sessionKey='ptaci:round'
let persist=true,db={lang:0,photo:0,stats:{},done:[],tests:[],records:[],seen:[]}
function refresh(){
 try{
  let saved=localStorage.getItem(key)||localStorage.getItem('ptaci:v1')
  if(saved&&persist)Object.assign(db,JSON.parse(saved))
 }catch{persist=false}
}
function save(){try{if(persist)localStorage.setItem(key,JSON.stringify(db))}catch{persist=false}}
refresh()
initialiseSamples()
let ready=false, busy=false, unlock=0, run=null, queryMode='all',clue=false,recall=false,opened=false
let tab=0,page='home',lesson=0,detail=0,query='',scope=-1,num=10,deck=[],index=0,results=[],picked=null,options=[],atlasY=0;
const t=(a,b)=>db.lang?b:a, nameOf=i=>birds[i].n[db.lang], title=i=>lessons[i][db.lang];
const stats=i=>db.stats[i]||{wins:0,step:0,due:0,misses:0};
const ids=birds.map(b=>b.id),known=i=>stats(i).wins>0
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const pad=n=>String(n).padStart(2,'0');
const label=i=>t('Lekce ','Lesson ')+pad(i+1);
const btn=(a,txt,c='',extra='')=>'<button data-a="'+a+'" class="'+c+'" '+extra+'>'+txt+'</button>';
const primary=(a,v)=>btn(a,v+icon('arrow'),'primary');
const toggle=()=>'<div class="switch">'+[t('Kresby','Sketches'),t('Fotky','Photos')].map((x,i)=>btn('mode:'+i,icon(i?'camera':'pen')+x,'','aria-pressed="'+(db.photo===i)+'"')).join('')+'</div>';

function file(i,photo,alt=false,thumb=false){
 return 'assets/'+(photo?(thumb?'t'+i+'.webp':(['','q','r','s','u'][Number(alt)]||'')+i+'.jpg'):'art'+(i<50?Math.floor(i/9):6+Math.floor((i-50)/9))+'.webp')
}
function art(i,photo=db.photo,alt=false,thumb=false){
 let j=i<50?i:i-50,src=file(i,photo,alt,thumb)
 return photo?'<img class="photo" '+(thumb?'loading="lazy" ':'')+'src="'+src+'" alt="">':'<span class="sketch" style="background-image:url('+src+');background-position:'+j%3*50+'% '+Math.floor(j%9/3)*50+'%"></span>'
}
function render(reset=true){
 document.documentElement.lang=t('cs','en');
 document.title=t('Ptáci Česka','Birds of Czechia')+' · Ptáci';
 const nav=[t('Učení','Learn'),t('Procvičování','Practice'),t('Otestuj se','Test yourself'),t('Atlas','Atlas')];
 $('#head').innerHTML='<div class="wrap bar">'+btn('nav:0','<img src="assets/bird.svg" alt="">Ptáci','brand')+'<nav>'+nav.map((v,i)=>btn('nav:'+i,icon(['learn','practice','test','atlas'][i])+v,i===tab?'active':'')).join('')+'</nav><div class="lang">'+['CS','EN'].map((l,i)=>btn('lang:'+i,l,'','aria-pressed="'+(db.lang===i)+'"')).join('')+'</div></div>';
 ready=false;main.innerHTML=({home,atlas,profile,setup,study,quiz,score,credits})[page]();
 $('footer').innerHTML='<span>'+ (persist?t('Pokrok se ukládá v tomto prohlížeči.','Progress is saved in this browser.'):t('Ukládání není dostupné.','Storage is unavailable.'))+'</span>'+btn('sources',t('Zdroje a licence','Sources & credits'));
 if(page==='atlas')$('input').value=query
 const h=$('main h1')
 if(h){h.tabIndex=-1;if(reset)h.focus({preventScroll:true})}
 if(reset)window.scrollTo(0,0)
 if(page==='quiz'&&picked===null)loadPrompt()
 if(page==='quiz'&&picked!==null)$('.feedback').focus({preventScroll:true})
 if(page!=='quiz'&&page!=='study'&&page!=='credits'&&pending()){
  let r=pending(),where=[label(r.lesson),nav[1],nav[2]][r.tab]
  main.insertAdjacentHTML('afterbegin','<div class="resume">'+btn('resume',icon('arrow')+t('Pokračovat','Resume')+' · '+where+' · '+(r.index+1)+'/'+r.deck.length)+btn('discard',t('Ukončit','End'))+'</div>')
 }

}
function home(){
 let k=lessons.findIndex((_,i)=>!db.done.includes(i)),done=k<0;
 if(done)k=0;
 return '<section class="hero'+(k||db.photo?' dynamic':'')+'">'+(k||db.photo?'<aside>'+art(lessons[k][2])+'</aside>':'')+'<div><div class="eyebrow">'+(done?t('Všechny lekce dokončeny','All lessons complete'):label(k)+' / 14')+'</div><h1>'+(done?t('Ptáci Česka','Birds of Czechia'):title(k))+'</h1><p>'+(done?t('Zkus poznat ptáky ze všech lekcí.','Try identifying birds from all lessons.'):lessons[k][3+db.lang])+'</p><div class="flex">'+primary(done?'nav:2':'study:'+k,done?t('Otestuj se','Test yourself'):t('Začít lekci','Start lesson'))+(done?'':'<span class="time">'+icon('clock')+' 3 min</span>')+'</div></div></section>'+
 '<div class="section"><h2>'+t('Všechny lekce','All lessons')+'</h2>'+toggle()+'</div><div class="summary">'+t('Probrané druhy','Studied birds')+' · '+studied().length+'/68 &nbsp; · &nbsp; '+t('Poznáno alespoň jednou','Recognised at least once')+' · '+ids.filter(known).length+'/68 &nbsp; · &nbsp; '+t('Zapamatováno po týdnu','Recalled after a week')+' · '+ids.filter(i=>stats(i).step>=4).length+' &nbsp; · &nbsp; '+t('Dokončené lekce','Lessons complete')+' '+db.done.length+'/14</div><div class="grid">'+
 lessons.map((l,i)=>{let count=group(i).filter(known).length;return btn('study:'+i,'<span class="thumb">'+art(l[2],db.photo,false,true)+'</span><span class="info"><span class="eyebrow">'+label(i)+'</span><strong>'+title(i)+'</strong><span class="progress"><meter min="0" max="'+group(i).length+'" value="'+count+'"></meter>'+count+' / '+group(i).length+'</span></span>'+(db.done.includes(i)?icon('tick'):icon('arrow')),'lesson')}).join('')+'</div>';
}
const clean=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
function matches(){
 let list=birds.filter(b=>clean(b.n.join(' ')+b.lat).includes(clean(query.trim()))).sort((a,b)=>a.n[db.lang].localeCompare(b.n[db.lang],t('cs','en')));
 if(queryMode==='winter')list=winter.map(i=>birds[i]).filter(b=>list.includes(b))
 if(queryMode==='seen')list=list.filter(b=>studied().includes(b.id))
 return list.map(b=>btn('profile:'+b.id,'<span class="specimen">'+art(b.id,db.photo,false,true)+'</span><b>'+(queryMode==='winter'?(winter.indexOf(b.id)+1)+'. ':'')+nameOf(b.id)+'</b><i>'+b.lat+'</i>','species')).join('')||t('Žádný výsledek','No matches');
}
function atlas(){
 return '<div class="section"><h1>'+t('Atlas ptáků','Bird atlas')+' · 68</h1>'+toggle()+'</div><div class="flex filters">'+['all','seen','winter'].map((m,j)=>btn('filter:'+m,[t('Vše','All'),t('Probrané','Studied'),winterLabel()][j],queryMode===m?'primary':'secondary')).join('')+'</div>'+(queryMode==='winter'?survey():'')+'<label class="search">'+icon('search')+'<input type="search" placeholder="'+t('Český, anglický nebo latinský název','Czech, English or scientific name')+'"></label><div class="catalog">'+matches()+'</div>';
}
function credit(i,alt=false){
 let b=[birds[i],birds[i].alt,...birds[i].extra][Number(alt)];return '<small><a target="_blank" rel="noopener" href="'+b.url+'">'+nameOf(i)+[' I',' II',' III',' IV',' V'][Number(alt)]+'</a> · '+b.by+' · <a target="_blank" rel="noopener" href="'+b.href+'">'+b.lic+'</a></small>';
}
function credits(){
 return '<div class="panel">'+btn('back',icon('back')+t('Zpět','Back'))+'<h1>'+t('Zdroje a licence','Sources & credits')+'</h1><p>'+t('Výběr 68 běžných druhů z různých prostředí v Česku. Kresby vznikly s pomocí AI a některé detaily jsou zjednodušené. Fotografie z Wikimedia Commons jsou zmenšené. I · lekce, II–V · procvičování a testy.','A selection of 68 common birds from habitats across Czechia. The AI-assisted sketches simplify some details. Photos from Wikimedia Commons are resized. I · lessons, II–V · practice and tests.')+'</p><p><a href="https://ptacihodinka.birdlife.cz/vysledky/" target="_blank" rel="noopener">ČSO · Ptačí hodinka</a> · <a href="assets/fraunces.txt">Fraunces</a> · <a href="assets/dmsans.txt">DM Sans</a></p>'+survey()+ids.map(i=>[0,1,2,3,4].map(v=>credit(i,v)).join('')).join('')+'</div>'
}
function heading(back,text){
 return '<div class="section compact">'+btn(back,icon('back')+text,'','aria-label="'+(active()?t('Pozastavit','Pause'):t('Zpět','Back'))+' · '+text+'"')+toggle()+'</div>';
}
function card(i,cta){
 return '<article class="panel split"><div class="frame">'+art(i)+'</div><div><span class="eyebrow">'+title(unit(i))+'</span><h1>'+nameOf(i)+'</h1><div class="muted">'+birds[i].n[1-db.lang]+' · <i>'+birds[i].lat+'</i></div><p>'+birds[i].h[db.lang]+'</p>'+(birds[i].winter?'<div class="summary">'+winterLabel()+' · #'+(winter.indexOf(i)+1)+' · '+(100*birds[i].winter/27546).toFixed(1)+'%</div>':'')+cta+'</div></article>'+(db.photo?credit(i):'')+lookalikes(i);
}
function lookalikes(i){
 const peers=[...new Set(similar.filter(g=>g.includes(i)).flat())].filter(n=>n!==i)
 return peers.map(n=>'<details><summary>'+t('Porovnat s druhem','Compare with')+' · '+nameOf(n)+'</summary>'+compare({i,n,mode:db.photo})+'</details>').join('')

}
function profile(){
 return heading('atlas','Atlas')+card(detail,primary('open:'+detail,t('Přejít na lekci','Open lesson')));
}
function study(){
 return heading('nav:0',label(lesson)+' · '+(index+1)+'/'+deck.length)+card(deck[index],'<div class="flex">'+(index?btn('prev',icon('back'),'secondary','aria-label="'+t('Zpět','Previous')+'"'):'')+primary('next',index===deck.length-1?t('Začít kvíz','Start quiz')+' · '+(deck.length+1):t('Další pták','Next bird'))+'</div>');
}
function due(){return ids.filter(i=>db.stats[i]&&stats(i).due<=Date.now())}
const winterLabel=()=>t('Zimní padesátka','Winter top 50')
const survey=()=>`<p class="survey">${t('Podle podílu z 27 546 sčítání v Česku, kde byl druh hlášen. Jen jednotlivě určené druhy.','Ranked by share of 27,546 Czech counts reporting each species. Individually identified species only.')} <a href="https://ptacihodinka.birdlife.cz/vysledky-tabulka/?seasonYear=2026" target="_blank" rel="noopener">ČSO · Ptačí hodinka · 01/2026</a></p>`
// Older saves can have completion flags without individual card or answer records.
function studied(){
 const covered=new Set([...db.seen,...db.done.flatMap(k=>groups[k]||[])])
 return ids.filter(i=>covered.has(i)||db.stats[i])
}
const allLabel=()=>t('Všech 68 druhů','All 68 species')
const scopeName=k=>k===-2?winterLabel():k===-1?allLabel():k===-3?t('Původních 50','Original 50'):title(k)
const pool=()=>scope===-1?ids:scope===-2?winter:scope===-3?ids.slice(0,50):group(scope)
const modeName=m=>[t('Kresby','Sketches'),t('Fotky','Photos'),t('Popisy','Clues')][m]
const count=rows=>rows.filter(r=>r.ok).length+' / '+rows.filter(r=>!r.skip).length
const date=x=>new Date(x).toLocaleString(t('cs-CZ','en-GB'),{dateStyle:'short',timeStyle:'short'})
// Keep a rolling sample per species. Repeating a correction is not a new assessment.
function recordObservation(row){
 if(row.skip||row.mode===2||row.assisted)return
 const sample=db.samples[row.i]??=[]
 sample.push([row.mode,row.n])
 if(sample.length>12)sample.shift()
}
function initialiseSamples(){
 if(db.samples)return
 db.samples={}
 for(const test of [...db.records].reverse())test.rows.forEach(recordObservation)
}
function insightData(){
 const pairs=new Map(),weak=[],gaps=[]
 for(const i of ids){
  const sample=db.samples[i]||[],s=stats(i)
  const total=sample.length||s.wins+s.misses
  const misses=sample.length?sample.filter(([,n])=>n!==i).length:s.misses
  if(misses)weak.push({i,misses,total,legacy:!sample.length})
  const rates=[0,1].map(m=>{
   const a=sample.filter(([mode])=>mode===m)
   return [a.filter(([,n])=>n===i).length,a.length]
  })
  const [[a,b],[c,d]]=rates
  if(a*d>c*b)gaps.push({i,rates})
  for(const [,n] of sample){
   if(n<0||n===i)continue
   const key=[Math.min(i,n),Math.max(i,n)].join('/')
   const pair=pairs.get(key)||{i,n,count:0}
   pair.count++;pairs.set(key,pair)
  }
 }
 weak.sort((a,b)=>b.misses/b.total-a.misses/a.total||b.misses-a.misses)
 return {weak:weak.slice(0,5),gaps,pairs:[...pairs.values()].sort((a,b)=>b.count-a.count).slice(0,5)}
}
function insights(){
 const {weak,gaps,pairs}=insightData()
 const title=t('Co mi dělá potíže','What I struggle with')
 const note=t('Posledních 12 odpovědí na druh podle obrázku, bez oprav a nápovědy. Hvězdička označuje starší souhrn.','Last 12 visual answers per bird, excluding retries and hints. An asterisk marks older lifetime totals.')
 const start=(id,label)=>btn('focus:'+id,label+icon('arrow'),'secondary')
 return `<section class="panel insights"><h2>${title}</h2>
 ${!weak.length?'<p>'+t('Po první chybě v poznávání obrázků tu najdeš druhy k procvičení.','Your first visual mistake will start a personalised practice list here.')+'</p>':
 `<p>${note}</p><h3>${t('Nejčastější chyby','Weakest birds')}</h3>
 ${weak.map(({i,misses,total,legacy})=>btn('profile:'+i,art(i,0)+'<span>'+nameOf(i)+'</span><b>'+t('Chyby','Missed')+' '+misses+'/'+total+(legacy?'*':'')+'</b>','stat')).join('')}
 ${start('weak',t('Procvičit slabá místa','Practise weak birds'))}`}
 ${pairs.length?`<h3>${t('Co si pletu','Birds I mix up')}</h3>
 ${pairs.map(({i,n,count})=>btn('pair:'+i+'-'+n,`<span>${nameOf(i)} ↔ ${nameOf(n)}</span><b>${count}×</b>${icon('arrow')}`,'stat')).join('')}
 <p>${t('Vyber dvojici k procvičení.','Select a pair to practise telling them apart.')}</p>`:''}
 ${gaps.length?`<h3>${t('Fotky mi jdou hůř','Harder in photos')}</h3>
 ${gaps.map(({i,rates})=>`<div class="stat"><span>${nameOf(i)}<br>${rates.map((a,m)=>modeName(m)+' '+a.join('/')).join(' · ')}</span></div>`).join('')}
 ${start('gaps',t('Procvičit fotky','Practise photos'))}`:''}</section>`
}
function targeted(kind,values){
 const data=insightData()
 const list=kind==='pair'?values:kind==='weak'?data.weak.map(x=>x.i):data.gaps.map(x=>x.i)
 if(!list.length||!replacePending())return
 tab=1;clue=false
 if(kind==='gaps'){db.photo=1;save()}
 begin(shuffle(list),false,kind==='pair'?values:null)
 if(kind==='gaps'){run.reverse.fill(false);run.backwards=false}
}

function setup(){
 const test=tab===2,available=studied(),n=available.length
 const next=Math.min(...available.map(i=>stats(i).due).filter(x=>x>Date.now()))
 const history=db.records.filter(r=>r.tab===2)
 const last=history.length?scores(history[0]):db.tests.at(-1)
 return `<div class="panel setup"><div class="setupArt">${art(test?38:9)}</div><div>
 <h1>${test?t('Otestuj se','Test yourself'):t('Procvičování','Practice')}</h1>
 <p>${test?t('Určuj druh nebo vyber obrázek podle názvu. Výsledky uvidíš na konci.','Identify birds or match names to images. See results at the end.'):t('Nejdřív chyby a opakování. Některé druhy se mohou objevit znovu.','Misses and due birds first. Some birds may appear twice.')}</p>
 ${toggle()}
 ${db.photo&&!clue?'<p class="muted">'+t('U každého druhu se střídají čtyři jiné fotky než v lekci.','Each bird has four rotating photos, all different from the lesson photo.')+'</p>':''}
 <div class="choices"><label><input id="clue" type="checkbox" ${clue?'checked':''}>${t('Určovat podle popisu','Identify by written clues')}</label>
 <label><input id="recall" type="checkbox" ${recall?'checked':''}>${t('Nejdřív skrýt možnosti','Hide choices until requested')}</label></div>
 ${test?`<label>${t('Výběr druhů','Birds')}<select id="scope">${[-1,-2,-3,...lessons.keys()].map(k=>`<option value="${k}" ${scope===k?'selected':''}>${scopeName(k)}</option>`).join('')}</select></label>
 ${scope<0?`<div class="length">${[...new Set([5,10,20,50,pool().length])].map(k=>btn('num:'+k,k,'','aria-pressed="'+(k===num)+'"')).join('')}</div>`:''}
 ${primary('start',t('Spustit test','Start test')+' · '+(scope<0?num:pool().length))}
 ${last?`<div class="last">${t('Poslední test','Last test')}${history.length?'':' · '}${last}</div>`:''}`:
 `<p><b>${t('Probrané druhy','Studied birds')} · ${n} / ${ids.length}</b><br>${t('K opakování','Due for review')} · ${due().length}
 ${isFinite(next)?'<br>'+t('Další opakování','Next review')+' · '+date(next):''}</p>
 ${n?primary('start',t('Procvičit všechny probrané','Practise all studied birds')+' · '+n):primary('study:0',t('Začít první lekci','Start first lesson'))}
 <div class="practiceActions">${n>10?btn('quick',t('Krátké kolo · 10 probraných druhů','Quick round · 10 studied birds'),'secondary'):''}
 ${btn('explore',t('Náhodných 10 ze všech 68','Explore 10 of all 68'),'secondary')}</div>`}
 </div></div>
 ${!test?insights():''}
 ${test&&(history.length||db.tests.length)?`<section class="panel history"><h2>${t('Historie testů','Test history')}</h2>
 ${history.map(r=>btn('history:'+r.id,`<span>${scopeName(r.scope)} · ${date(r.at)}<br>${breakdown(r.rows)}</span><span class="scores">${scores(r)}</span>`)).join('')}
 ${db.tests.length?`<p>${t('Starší výsledky','Legacy scores')} · ${db.tests.slice().reverse().join(' · ')}</p>`:''}</section>`:''}`
}
const similar=[[0,1,49,51,63,52],[4,5,67],[6,55],[7,8,57,50],[3,45,53],[10,59,66],[11,56,60,65],[16,18,17,58,64],[20,21,22],[25,26,27],[28,29,54],[32,33],[35,36,62],[6,9,44],[46,47,48,61],[23,43,2]]
function practice(limit=ids.length){
 const priority=i=>!db.stats[i]?1:stats(i).due<=Date.now()?stats(i).step===0?3:2:0
 return shuffle(studied()).sort((a,b)=>priority(b)-priority(a)).slice(0,limit)
}
const active=()=>page==='quiz'||page==='study'
let memory=null
function pending(){
 try{return JSON.parse(sessionStorage.getItem(sessionKey))||memory}catch{return memory}
}
function checkpoint(){
 memory=active()?{tab,page,lesson,index,deck,options,picked,results,run,scope,clue,recall,opened,photo:db.photo}:null
 try{if(memory)sessionStorage.setItem(sessionKey,JSON.stringify(memory));else sessionStorage.removeItem(sessionKey)}catch{persist=false}
}
function resume(){
 let r=pending();if(!r)return
 ;({tab,page,lesson,index,deck,options,picked,results,run,scope,clue,recall,opened}=r)
 db.photo=r.photo
 // Recover an unanswered name-only prompt left by the previous version.
 if(page==='quiz'&&picked===null){
  if(recall)run.backwards=false
  if(!run.views)assignViews(deck[index])
 }
}
function replacePending(){
 if(!pending())return true
 if(!confirm(t('Ukončit rozpracované kolo?','End the unfinished session?')))return false
 memory=null;try{sessionStorage.removeItem(sessionKey)}catch{}
 return true
}
function learn(k,first){
 tab=0;lesson=k;index=0;page='study';deck=[...group(k)]
 if(first!=null)deck=deck.slice(deck.indexOf(first)).concat(deck.slice(0,deck.indexOf(first)))
 results=[];run=null;clue=false;recall=false;seen()
}
function seen(){if(!db.seen.includes(deck[index]))db.seen.push(deck[index]);save()}
function begin(a,retry=false,pair=null){
 deck=[...a];index=0;results=[];page='quiz'
 if(!retry){
  // Revisit one bird in a different direction, separated by at least one other question.
  if(tab===0||(tab===1&&deck.length>=4&&!clue&&!pair&&!recall)){
   const from=Math.floor(Math.random()*(deck.length-1))
   const to=from+2+Math.floor(Math.random()*(deck.length-from-1))
   deck.splice(to,0,deck[from])
  }
  const reverse=deck.map(()=>false)
  if(!clue&&!recall){
   for(let j=0;j<deck.length;j+=4){
    if(j+2<=deck.length)reverse[j+Math.floor(Math.random()*Math.min(4,deck.length-j))]=true
   }
   deck.forEach((i,j)=>{if(deck.indexOf(i)!==j)reverse[j]=!reverse[deck.indexOf(i)]})
   if(deck.length>1&&!reverse.some(Boolean))reverse[1]=true
  }
  run={id:Date.now()+'-'+Math.random().toString(36).slice(2),tab,lesson,scope,at:Date.now(),rows:[],fixed:[],retry:false,reverse,pair}
 }else{
  run.retry=true
  run.retryRows=remaining()
  deck=run.retryRows.map(r=>r.i)
 }
 question()
}
// Choose once per question. Redraws, feedback and history retain the same photo.
// Legacy answers use false for the study image and true for the first alternate.
function nextView(i){
 if(tab===0)return 0
 const recent=db.views?.[i]??(stats(i).alternate?[1]:[])
 return shuffle([1,2,3,4].filter(v=>!recent.includes(v)))[0]??1
}
function assignViews(i){
 run.alt=nextView(i)
 run.views=Object.fromEntries(options.map(n=>[n,n===i?run.alt:nextView(n)]))
}
const viewFor=(r,n)=>r.views?.[n]??r.alt
function question(){
 picked=null;opened=!recall
 const i=deck[index],near=similar.filter(g=>g.includes(i)).flat()
 const learned=studied().filter(n=>n!==i)
 const source=tab===0?group(lesson):tab===2?pool():learned
 const candidates=[...new Set([...learned,...source])]
 const related=shuffle(near.filter(n=>candidates.includes(n)))
 const earlier=shuffle(learned.filter(n=>!deck.includes(n)))
 const choices=[related[0],earlier[0],...related,...shuffle(candidates),...shuffle(ids)]
 const others=[...new Set(choices)].filter(n=>n!=null&&n!==i)
 options=shuffle(run.pair||[i,...others.slice(0,3)])
 assignViews(i)
 run.assisted=false
 run.backwards=!recall&&(run.retry?!!run.retryRows[index].reverse:!!run.reverse[index])
}
const clueText=i=>birds[i].h[db.lang].split('. ')[0].replace(/\.$/,'')+'.'
function quiz(){
 const i=deck[index],answered=picked!==null,r=results.at(-1),m=answered?r.mode:clue?2:db.photo
 const reverse=m!==2&&run.backwards
 const prompt=reverse?'':m===2?'<p>'+clueText(i)+'</p>':art(i,m,answered?r.alt:run.alt)
 const visible=answered||opened
 const unique=new Set(deck).size
 const roundInfo=tab===1&&unique<deck.length?'<div class="roundInfo">'+t('Druhy','Birds')+' · '+unique+' &nbsp; '+t('Otázky','Questions')+' · '+deck.length+'</div>':''
 return `<div class="round">${heading('nav:'+tab,(index+1)+' / '+deck.length)}
 ${roundInfo}<div class="track"><div style="width:${100*(index+1)/deck.length}%"></div></div>
 <h1>${reverse?t('Najdi druh','Find')+' · '+nameOf(i):t('Který je to pták?','Which bird is this?')}<span class="sr"> ${index+1} / ${deck.length}</span></h1>
 <div class="${reverse?'reversePrompt':'frame'}" id="prompt">${prompt}</div>
 ${visible?`<div class="answers ${reverse?'pictures':''}">${options.map((n,j)=>{
   const marker=answered&&n===i?icon('tick'):answered&&n===picked?icon('x'):j+1
   const label=reverse?art(n,m,viewFor(answered?r:run,n)):nameOf(n)
   return btn('pick:'+n,'<span>'+marker+'</span>'+label,answered&&n===i?'right':n===picked?'wrong':'','disabled'+(reverse?' aria-label="'+t('Obrázek ','Picture ')+(j+1)+'"':''))
 }).join('')}</div>`:btn('show',t('Ukázat možnosti','Show choices'),'secondary reveal','disabled')}
 ${answered?`<div class="feedback" tabindex="-1" role="status"><b>${r.ok?t('Správně!','Correct!'):t('Správná odpověď','Correct answer')+' · '+nameOf(i)}</b>${primary('advance',index===deck.length-1?t('Výsledek','Results'):t('Dál','Next'))}</div>
 ${r.ok?birds[i].h[db.lang]:compare(r)}`:
 `<div class="tools">${btn('pick:-1',t('Nevím','I don’t know'),'unsure','disabled') +btn('describe',clue?t('Obrázek','Image'):t('Popis','Written clue'))}</div>`}</div>`
}
function loadPrompt(){
 const el=$('#prompt'),i=deck[index]
 const targets=run.backwards?options:[i]
 let failed=false
 function fail(){
  if(!el.isConnected||failed)return
  failed=true
  el.innerHTML=`<div role="alert">${t('Obrázek nelze načíst.','Image unavailable.')}<div class="flex">${btn('reload',t('Zkusit znovu','Retry'),'secondary')+btn('skip',t('Přeskočit','Skip'),'secondary')}</div></div>`
 }
 function enable(){
  if(!el.isConnected||failed)return
  const delay=unlock-performance.now()
  if(delay>0){setTimeout(enable,delay+1);return}
  ready=true
  main.querySelectorAll('.answers button,.unsure,.reveal').forEach(b=>b.disabled=false)
 }
 if(clue)return enable()
 const timer=setTimeout(fail,12000)
 Promise.all(targets.map(n=>{const img=new Image();img.src=file(n,db.photo,viewFor(run,n));return img.decode()})).then(enable,fail).finally(()=>clearTimeout(timer))
}
function answer(n,skip=false){
 if(picked!==null||!skip&&(!ready||n!==-1&&!options.includes(n)))return
 const i=deck[index],s=stats(i),ok=n===i,now=Date.now(),mode=clue?2:db.photo
 picked=n;ready=false
 const row={i,n,ok,skip,mode,alt:mode===1&&run.alt,reverse:mode!==2&&!!run.backwards,assisted:!!run.assisted}
 if(mode===1){
  row.views=run.views
  if(!skip&&tab!==0){
   db.views??={}
   const recent=db.views[i]??(s.alternate?[1]:[])
   db.views[i]=[...recent,run.alt].slice(-3)
   save()
  }
 }
 row.slot=run.retry?rowKey(run.retryRows[index]):index
 results.push(row)
 if(!run.retry)recordObservation(row)
 if(!skip&&mode!==2&&!row.assisted){
  if(ok){
   s.wins++
   if(s.due<=now){
    s.step=Math.min(s.step+1,6)
    s.due=now+[0,1,3,7,14,30,60][s.step]*86400000
   }
  }else{s.misses++;s.step=0;s.due=now}
  db.stats[i]=s;save()
 }
 if(tab===2||skip)advance()
}
function advance(){
 if(++index<deck.length)return question()
 page='score'
 if(!run.retry)run.rows=results.slice()
 else run.fixed=[...new Set([...run.fixed,...results.filter(r=>r.ok).map(rowKey)])]
 if(tab===0&&remaining().length===0&&!db.done.includes(lesson))db.done.push(lesson)
 if(tab===2){
  const found=db.records.findIndex(x=>x.id===run.id)
  if(found<0)db.records.unshift(run)
  else {
   run.fixed=[...new Set([...db.records[found].fixed,...run.fixed])]
   db.records[found]=run
  }
  db.records=db.records.slice(0,30)
 }
 save()
}
const rowKey=r=>r.slot??r.i
const corrected=(attempt,r)=>!r.ok&&attempt.fixed.includes(rowKey(r))
const remaining=()=>run.rows.filter(r=>!r.ok&&!corrected(run,r))
function scores(attempt){
 const first=attempt.rows.every(r=>r.skip)?'—':count(attempt.rows)
 const after=attempt.rows.filter(r=>r.ok||corrected(attempt,r)).length
 const done=after===attempt.rows.length
 const revised=after+' / '+attempt.rows.length
 return `<span class="scoreline">${t('První pokus','First attempt')} <strong>${first}</strong></span>`+
 (attempt.retry?`<span class="scoreline revised">${t('Po opravách','After corrections')} <strong>${revised}${done?' ✓':''}</strong></span>`:'')
}
function breakdown(rows){
 return [0,1,2].map(m=>{
  let part=rows.filter(r=>r.mode===m&&!r.skip&&!r.assisted)
  return part.length?modeName(m)+' '+count(part):''
 }).concat(rows.some(r=>r.assisted&&!r.skip)?[t('S nápovědou','Assisted')+' '+count(rows.filter(r=>r.assisted))]:[]).filter(Boolean).join(' · ')
}
function compare(r){
 return '<div class="compare">'+[r.i,r.n].filter(i=>i>=0).map(i=>`<div>${art(i,r.mode===1,r.views?viewFor(r,i):(r.reverse||i===r.i)&&r.alt)}<strong>${nameOf(i)}</strong><p>${birds[i].h[db.lang]}</p></div>`).join('')+'</div>'
}
function score(){
 const errors=remaining(),skip=run.rows.filter(r=>r.skip).length
 const action=errors.length?primary('retry',t('Zopakovat chyby','Review mistakes')):tab===0&&lesson<lessons.length-1?primary('study:'+(lesson+1),t('Další lekce','Next lesson')):primary('nav:'+tab,t('Hotovo','Done'))
 return `<section class="panel results"><span class="eyebrow">${tab===2?scopeName(run.scope):tab===0?title(lesson):t('Procvičování','Practice')}</span>
 <h1 class="scores">${scores(run)}</h1><p>${run.retry?t('Původní výsledek · ','Original result · '):''}${breakdown(run.rows)}
 ${skip?'<br>'+t('Přeskočeno bez penalizace','Skipped without penalty')+' · '+skip:''}
</p>
 <div class="flex">${action+btn('nav:0',t('Všechny lekce','All lessons'),'secondary')}</div>
 ${run.rows.map(r=>`<div class="review">${r.mode===2?'':art(r.i,r.mode,r.alt)}<div><b>${nameOf(r.i)}</b>
 ${r.mode===2?'<p>'+clueText(r.i)+'</p>':''}
 ${r.ok?'':'<div class="miss">'+(r.skip?t('Přeskočeno','Skipped'):r.n===-1?t('Nevím','Unsure'):t('Tvá odpověď','Your answer')+' · '+nameOf(r.n))+'</div>'}
 ${corrected(run,r)?t('Opraveno','Corrected'):''}</div>${icon(r.ok||corrected(run,r)?'tick':'x')}</div>${r.ok?'':compare(r)}`).join('')}</section>`
}
let prior=null
function navigate(n){
 tab=n;page=['home','setup','setup','atlas'][n];query='';queryMode='all'
}
function dispatch(a,v){
 const n=Number(v),before=active()
 switch(a){
 case 'lang':db.lang=n;save();break
 case 'mode':if(page==='quiz'&&(db.photo!==n||clue))run.assisted=true;db.photo=n;clue=false;save();break
 case 'nav':navigate(n);break
 case 'focus':targeted(v);break
 case 'pair':targeted('pair',v.split('-').map(Number));break
 case 'filter':queryMode=v;break
 case 'study':case 'open':
  if(!replacePending())return
  learn(a==='open'?unit(n):n,a==='open'?n:null);break
 case 'prev':index--;break
 case 'next':if(++index===deck.length)begin(shuffle(deck));else seen();break
 case 'profile':tab=3;atlasY=scrollY;detail=n;page='profile';break
 case 'atlas':page='atlas';break
 case 'sources':if(page==='credits')return;prior=[page,scrollY];page='credits';break
 case 'back':page=prior[0];break
 case 'num':num=n;break
 case 'start':case 'quick':case 'explore':
  if(!replacePending())return
  begin(a==='explore'?shuffle(ids).slice(0,10):tab===1?practice(a==='quick'?10:undefined):shuffle(pool()).slice(0,scope<0?num:pool().length));break
 case 'pick':answer(n);break
 case 'reload':break
 case 'skip':answer(-2,true);break
 case 'show':opened=true;break
 case 'describe':clue=!clue;run.assisted=true;break
 case 'advance':advance();break
 case 'resume':resume();break
 case 'discard':if(!replacePending())return;break
 case 'history':
  run=db.records.find(x=>x.id===v);if(!run)return
  scope=run.scope;page='score';break
 case 'retry':
  if(!replacePending())return
  begin([],true);break
 }
 if(active()||before&&page==='score')checkpoint()
 if(!before&&active()&&!history.state?.round)history.pushState({round:true},'')
 render(!['mode','lang','num','filter','discard'].includes(a))
 if(a==='atlas')window.scrollTo(0,atlasY)
 if(a==='back')window.scrollTo(0,prior[1])
 if(['mode','lang','num','filter'].includes(a))document.querySelector('[data-a="'+a+':'+v+'"]')?.focus({preventScroll:true})
}
document.addEventListener('click',e=>{
 const button=e.target.closest('button[data-a]')
 if(!button||busy||button.disabled)return
 const [a,v]=button.dataset.a.split(':')
 if(['pick','skip','advance','next','prev'].includes(a)){
  if(performance.now()<unlock)return
  unlock=performance.now()+300
 }
 busy=true
 function act(){
  try{
   const lang=db.lang,photo=db.photo
   refresh()
   if(active()||a==='start'||a==='quick'||a==='explore'){db.photo=photo;db.lang=lang}
   if(button.isConnected)dispatch(a,v)
  }finally{busy=false}
 }
 if(navigator.locks)navigator.locks.request(key,act)
 else act()
})
window.addEventListener('popstate',()=>{
 if(active()){navigate(tab);render()}
 else if(history.state?.round&&pending()){resume();render()}
})
window.addEventListener('storage',e=>{
 if(e.key!==key||active()||page==='score'||page==='credits')return
 refresh();if(page!=='atlas'||!query)render(false)
})
document.addEventListener('input',e=>{if(e.target.type==='search'){query=e.target.value;$('.catalog').innerHTML=matches()}})
document.addEventListener('change',e=>{
 if(e.target.id==='scope'){scope=+e.target.value;num=Math.min(50,num);render(false);$('#scope').focus()}
 if(e.target.id==='clue')clue=e.target.checked
 if(e.target.id==='recall')recall=e.target.checked
})
document.addEventListener('keydown',e=>{
 if(e.repeat||e.altKey||e.ctrlKey||e.metaKey||e.target.matches('input,select,textarea'))return
 if(page==='quiz'&&/^[1-4]$/.test(e.key))document.querySelectorAll('.answers button')[+e.key-1]?.click()
 if(e.key==='Enter'&&active()&&!e.target.closest('button,a,summary'))$('.primary,.reveal')?.click()
})
if(pending()){resume();if(run&&!run.reverse){run.reverse=[];if(run.retry)run.retryRows=deck.map(i=>({i}))}}
render()
