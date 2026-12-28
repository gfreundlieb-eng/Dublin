// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-27
// The start page, three guided routes without 3D, the city map with stamps, the class trip and the page for teachers.
// Made by the user with another tool; put into this game in iteration 53. Everything is in a shadow root, so its look and the look of the game do not mix.
import { SIGHTS, GLOSSARY, TOURISTS, QUIZ } from './content.js';
import { read as readSight } from './levels.js';
import { ROUTES, past } from './routes.js';
import { CSS } from './shellcss.js';
import { Voice } from './voice.js';

const host=document.getElementById('shell'),root=host.attachShadow({mode:'open'});
root.innerHTML='<style>'+CSS+'</style><main id="app"></main><div id="note" role="status"></div>';
for(const e of ['keydown','keyup'])host.addEventListener(e,x=>x.stopPropagation());
const A=root.getElementById('app'),notice=root.getElementById('note');
const K='dublin.school.v2',CITY='dublinExplorer.v1',base='https://claude.ai/artifact/PhrgWc7CDp8QrYXrTLzms4';
const framed=!!window.claude||window.self!==window.top;
const saved=()=>{try{return JSON.parse(localStorage.getItem(CITY))||{}}catch{return {}}};
/** The door between this page and the city. city = { start(), pause(), go(), forget() }, given by game.js. */
export const shell={open:true,city:null,
 /** game.js is ready: start the city now if somebody has already tapped the button. */
 link(city){this.city=city;if(!this.open)city.start()},
 hide(){this.open=false;host.classList.add('hide');this.city?.start()},
 show(where='home'){this.open=true;this.city?.pause();host.classList.remove('hide');if(where==='map')mapMode();else nav(where)}};
/** What the game says at a place that you can only do in the city, in words for the reading page. */
const READING={
 "James Joyce's famous novel “Ulysses” begins in the round tower. Now it is your turn: jump into the sea!":"James Joyce's famous novel “Ulysses” begins in the round tower. In the 3D city your character can swim here.",
 "These thin people are walking to a ship. They are tired and [[hungry]]. Take a moment here before you read on.":"The statues show thin people walking to a ship. They are tired and [[hungry]]. Take a moment here before you read on.",
 "Now it is your turn: go to the edge of the rocks and jump into the sea!":"In the 3D city you can take your character for a swim.",
 "Can you hear the [[busker]] next to her? He is playing her song!":"In the 3D city, a [[busker]] plays her song.",
 "Go to the edge of the lake and stand still. The ducks will come to you.":"What would you like to do in the park?"
};
const KEYS={famine:['famine'],oconnell:['connell'],gpo:['gpo','post office'],spire:['spire'],croke:['croke'],hapenny:['penny'],templebar:['temple bar'],molly:['molly'],trinity:['trinity'],kells:['kells'],guinness:['guinness','storehouse'],patricks:['patrick'],castle:['castle'],green:['green','park'],fortyfoot:['forty foot'],fourcourts:['four courts'],centre:['shopping centre'],christ:['christ church'],wilde:['oscar wilde','merrion square'],custom:['custom house'],beckett:['beckett'],barracks:['collins barracks','barracks'],joyce:['james joyce house','joyce house','joyce'],garden:['garden of remembrance','remembrance'],emmet:['emmet','catherine'],camino:['camino','st james’s church'],kilmainham:['kilmainham','gaol']};
const icons={
 compass:'<circle cx="12" cy="12" r="9.5"/><path d="M17 7 14 14 7 17 10 10Z" fill="currentColor"/><circle cx="12" cy="12" r=".7" fill="#fff" stroke="none"/>',
 map:'<path d="m3 5 6-2 6 3 6-2v15l-6 2-6-3-6 2zM9 3v15m6-12v15"/>',
 cube:'<path d="m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5m-9 5v10M7.5 4.5l9 5"/>',
 help:'<circle cx="12" cy="12" r="9.5"/><path d="M9 9a3 3 0 1 1 5 2.2c-1 .9-2 1-2 2.6M12 17v.1"/>',
 teacher:'<path d="m1 9 11-5 11 5-11 5zM5 11v6q7 5 14 0v-6m3-2v7"/>',
 pin:'<path d="M12 22S4.5 14.5 4.5 9a7.5 7.5 0 1 1 15 0c0 5.5-7.5 13-7.5 13Z"/><circle cx="12" cy="9" r="2.6"/>',
 save:'<path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/>',
 print:'<path d="M6 9V3h12v6M6 17H2V9h20v8h-4M6 14h12v7H6z"/>',
 clock:'<circle cx="12" cy="12" r="9.5"/><path d="M12 6v6l4 2"/>',
 sound:'<path d="M4 9h4l5-4v14l-5-4H4ZM16 9q3 3 0 6m3-9q6 6 0 12"/>',
 tick:'<path d="m4 12 5 5L20 6"/>',
 home:'<path d="M3 10 12 3l9 7v11h-7v-7h-4v7H3z"/>',
 copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 5V3H3v13h2"/>'
};
const I=k=>`<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${icons[k]||''}</svg>`;
const E=v=>String(v??'').replace(/[<>"'&]/g,z=>({'<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','&':'&amp;'}[z]));
const B=(a,t,i='',css='btn')=>`<button class="${css}" data-a="${a}">${i?I(i):''}${t}</button>`;
const ids=ROUTES.map(r=>r.id),find=id=>ROUTES.find(r=>r.id===id),title=p=>SIGHTS[p].title.replace(' (General Post Office)','');
let d={level:'easy',pair:false,large:false,runs:{}},storage=true,cur='',mode='',timer,ctx;
try{const old=JSON.parse(localStorage.getItem(K));if(old&&old.runs&&['easy','challenge'].includes(old.level))d=old;localStorage.setItem(K,JSON.stringify(d))}catch{storage=false}
function note(msg){clearTimeout(timer);notice.textContent=msg;timer=setTimeout(()=>notice.textContent='',3600)}
function store(){try{localStorage.setItem(K,JSON.stringify(d))}catch{if(storage)note('Storage is full. Save your result before closing.');storage=false}}
/** The narrator of the sights; he has a small sound output of his own, because the city may not be loaded yet. */
const desk={on:true,ctx:null,out:null},teller=new Voice(desk,new Proxy({},{get:(_,k)=>window.CONFIG[k].value}));
function wakeDesk(){const C=window.AudioContext||window.webkitAudioContext;if(!C)return;if(!desk.ctx){desk.ctx=new C();desk.out=desk.ctx.createGain();desk.out.connect(desk.ctx.destination)}if(desk.ctx.state!=='running')desk.ctx.resume?.()?.catch?.(()=>{})}
function stop(){teller.stop()}
const fresh=()=>({step:0,bad:{},solved:{},quiz:[],qi:0,text:'',finished:false});
const route=()=>find(cur),run=()=>d.runs[cur]??=fresh(),easy=()=>d.level==='easy',req=()=>easy()?3:5;
const titles=['Tell a story in the past','Recommend two places','Compare places'];
const talks={
famine:["Why did so many families leave Ireland?","They left because …"],
oconnell:["What can a street name tell us about the past?","The street used to be called …"],
gpo:["How did the rebels use the post office?","In 1916, the rebels …"],
spire:["Would this be a good meeting point? Why?","We could meet here because …"],
croke:["Explain how a team can score four points in hurling.","The team needs …"],
hapenny:["How would you explain the bridge’s name to a visitor?","In the past, people had to …"],
templebar:["Your friend likes music but hates crowds. Would you bring them here?","I would / wouldn’t … because …"],
molly:["What did Molly do for a living in the song?","She sold …"],
trinity:["What would you like to find out from a student at Trinity?","Could you tell me …?"],
kells:["Your friend wants to see the book. Where should they go and why?","They should go to … because …"],
guinness:["Are 9,000 years more or less than 50 lifetimes of 80 years? Explain.","Fifty lifetimes are …"],
patricks:["What might a reader of Gulliver’s Travels find interesting here?","The writer …"],
castle:["Which place would you choose for a history project, the cathedral or the castle?","I would choose … because …"],
green:["Compare this park with a place you know.","It is quieter than …"],
fortyfoot:["Which would you prefer on a winter day, the sea or the park?","I’d prefer … because …"]
};
const bonus={
freedom:['Which timeline is right?',['The Famine began, the GPO opened, the Spire was finished.','The GPO opened, the Famine began, the Spire was finished.','The Spire was finished, the Famine began, the GPO opened.'],1,'The GPO opened in 1818, the Famine began in 1845 and the Spire was finished in 2003.'],
music:['A friend wants live music and an old manuscript. Which two stops would you recommend?',['Temple Bar and the Old Library at Trinity','The bridge and Molly Malone','The bridge and Temple Bar'],0,'Temple Bar is known for live music. The Old Library houses the Book of Kells.'],
castle:['Your group wants a park and a place by the sea. Which pair fits?',['Dublin Castle and the Storehouse','The cathedral and the park','St Stephen’s Green and the Forty Foot'],2,'St Stephen’s Green has a lake. The Forty Foot is on Dublin Bay.']
};
const goals={
freedom:'Write a short museum guide. Tell a visitor what happened at two stops. Include a year and use the past simple.',
music:'A friend has one afternoon in Dublin. Recommend two stops. Give a reason for each choice and include a fact from the texts.',
castle:'Compare two stops for a day out with your class. Say which one is your favourite and explain why.'
};
function qs(){let arr=route().places.map(p=>QUIZ.find(x=>x.s===p));const [q,a,c,why]=bonus[cur];return [...arr,{q,a,c,why}]}
const pick=(v1,v2)=>d.pair?v1:v2;
function top(back='routes'){return `<header class="bar"><button class="brand" data-a="home" aria-label="Dublin Explorer home">${I('compass')}Dublin Explorer</button><div class="flex">${mode==='stop'||mode==='quiz'||mode==='write'?`<button class="chip" data-a="large" aria-label="Larger text" aria-pressed="${d.large}">Aa</button>`:''}${back==='routes'?B('routes','Routes','map','chip'):B('home','Home','home','chip')}</div></header>`}
function render(html,back='routes',extra=''){
 stop();notice.textContent='';A.classList.toggle('bigtype',!!d.large);
 A.innerHTML=top(back)+(storage?'':'<p class="lost">Storage is unavailable. Keep this page open and save your work before you leave.</p>')+`<div class="wrap ${extra}">${html}</div>`;
 host.scrollTo(0,0);const h=A.querySelector('h2');if(h){h.tabIndex=-1;h.focus({preventScroll:true})}
}
function home(){
 stop();notice.textContent='';mode='home';A.innerHTML=`<section class="hero"><header class="navline"><div class="loc"><i class="flag"></i>Dublin, Ireland</div>${B('help','How to play','help','chip')}</header><div class="main"><div><h1>Dublin${I('compass')}<span>Explorer</span></h1><p class="tag">An English adventure in Ireland</p></div><div class="play">${noGL?B('map','Explore the city','compass','btn sun'):B('3d','Explore in 3D','cube','btn sun')}${B('routes','Guided routes','map')}</div></div><footer class="heroFoot">${B('teacher','For teachers','teacher','chip')}<span class="caption">${I('pin')}Ha’penny Bridge</span></footer></section>`;host.scrollTo(0,0)
}
function opts(){return `<div class="flex"><div class="opts" role="group" aria-label="Reading level"><button data-a="easy" aria-pressed="${easy()}">Easy</button><button data-a="challenge" aria-pressed="${!easy()}">Challenge</button></div><div class="opts" role="group" aria-label="Players"><button data-a="solo" aria-pressed="${!d.pair}">Solo</button><button data-a="pair" aria-pressed="${d.pair}">In pairs</button></div></div>`}
function routes(){
 mode='routes';render(`<div class="lead"><div><div class="cap">Guided routes</div><h2>Choose your route</h2></div>${opts()}</div><p>${easy()?'Short texts and three sentences to write.':'Longer texts and five sentences to write.'} ${pick('Share one device. Swap roles at each stop.','Read at your own pace and practise speaking aloud.')}</p>
 <div class="routes">${ROUTES.map((r,j)=>{const s=d.runs[r.id],num=Object.keys(s?.solved||{}).length;return `<button class="route" data-a="route:${r.id}"><span class="art ${r.id}" aria-hidden="true"></span><span class="rbody"><span class="cap">Route 0${j+1} · 5 stops</span><strong>${r.title}</strong><span class="tiny">${titles[j]}</span><span class="launch">${I(s?.finished?'tick':'map')}${s?.finished?'View result':num?`Continue · ${num}/5`:'Start route'}</span></span></button>`}).join('')}</div>
 <button class="challenge" data-a="plan">${I('clock')}<span><strong>Plan our class trip</strong><span class="tiny">Pick three activities. Can you stay within the time and budget?</span></span></button>
 <div class="after">${B('map','City map','map','chip')}${B('help','How to play','help','chip')}${B('clear','Clear this device','','chip push')}</div>`,'home')
}
function enter(id){if(!ids.includes(id))return routes();cur=id;let s=run();if(s.finished)return result();if(s.step===5)return s.qi===qs().length?write():quiz();station()}
function progress(n,k){return `<div class="strip" aria-hidden="true">${Array.from({length:k},(_,i)=>`<i class="${i<n?'done':i===n?'active':''}"></i>`).join('')}</div>`}
const read=(id,level)=>{const s=readSight(id,level);return {...s,text:s.text.map(t=>READING[t]||t)}};
const wtext=t=>E(t).replace(/\[\[(.+?)\]\]/g,(_,w)=>`<button class="gloss" data-word="${w}">${w}</button>`);
const cleanText=s=>s.replace(/\[\[|\]\]/g,'');
function choice(x,key,answer,correct,mark=false){
 const order=x.a.map((_,j)=>j);let seed=key.split('').reduce((n,c)=>n*31+c.charCodeAt(0)>>>0,73);
 for(let i=order.length-1;i>0;i--){seed=(Math.imul(seed,1664525)+1013904223)>>>0;let j=seed%(i+1);[order[i],order[j]]=[order[j],order[i]]}
 return order.map((idx,j)=>`<button class="answer ${answer==null?'':idx===correct&&(mark||answer===correct)?'good':idx===answer?'bad':''}" data-a="ans:${idx}" ${(answer!=null&&mark)||answer===correct?'disabled':''}><span>${String.fromCharCode(65+j)}</span>${E(x.a[idx])}</button>`).join('')
}

function station(){
 mode='stop';const r=route(),s=run(),i=s.step,id=r.places[i],x=SIGHTS[id],src=read(id,d.level),[ask,starter]=talks[id],who=i%2?'B':'A',other=i%2?'A':'B';
 render(`<div class="cap">${r.title} · Stop ${i+1} of 5</div><div class="lead" style="margin:5px 0 0"><h2>${E(title(id))}</h2><div class="flex">${B('listen','Listen','sound','chip')}${B('level',easy()?'Easy':'Challenge','','chip')}</div></div>${progress(i,5)}
 <div class="lesson"><div class="block prose"><div class="cap">${pick('Reader '+who,'Read the story')}</div><div id="reading">${src.text.map((p,j)=>`<p data-para="${j}">${wtext(p)}</p>`).join('')}</div><div class="tiny" id="clue">Tap a highlighted word for the German meaning.</div><div class="meaning" id="meaning" role="status"></div></div>
 <div><div class="block"><div class="cap">${pick('Detective '+other,'Quick check')}</div><h3>${E(x.check.q)}</h3><div id="answers"></div><div role="status" id="feedback"></div></div>
 <div class="talk"><div class="cap">${pick('Talk together','Say it aloud')}</div><p>${pick(who+' asks · ','')}${E(ask)}</p><p>${pick(other+' starts · ','')}${E(starter)}</p>${!easy()?'<p>Use one detail from the text. Then ask a follow-up question.</p>':''}</div>
 <div class="after">${i?B('prev','Previous stop','','btn soft'):''}<button class="btn push" id="nextStop" data-a="next" ${s.solved[id]?'':'disabled'}>${i===4?'Start quiz':pick('Swap roles & continue','Next stop')}</button></div></div></div>`);
 updateStation();const say=()=>{if(teller.knows(src.text))teller.warm('sight_'+id)};teller.index?say():teller.load().then(say)
}
function updateStation(){
 const s=run(),id=route().places[s.step],x=SIGHTS[id].check,ok=s.solved[id],bad=s.bad[id],hint=readSight(id,'easy').hint;
 root.getElementById('answers').innerHTML=choice(x,id,ok?x.correct:bad?.last,x.correct);
 root.getElementById('feedback').innerHTML=ok?`<div class="feed">✓ Stamp collected! ${pick('Discuss the question below, then swap roles.','Try the speaking task below.')}</div>`:bad?`<div class="warn">Try again. ${easy()?'Look at paragraph '+(hint+1)+'.':'Find the sentence that supports your answer.'}</div>`:'';
 let p=A.querySelector('[data-para="'+hint+'"]');if(p)p.classList.toggle('sentence',!!bad&&!ok&&easy());
 root.getElementById('nextStop').disabled=!ok
}
function listen(b){
 const idle=()=>{b.dataset.busy='';b.innerHTML=I('sound')+'Listen'};
 if(b.dataset.busy){stop();idle();return}
 const place=route().places[run().step],text=read(place,d.level).text;
 if(teller.knows(text)){wakeDesk();if(desk.ctx){const go=teller.say(cleanText(text.join(' ')),{body:'m',at:i=>{if(i<0)idle()}});if(go){b.dataset.busy='1';b.textContent='Stop'}else note('The recording could not be loaded. Please try again.');return}}
 const ss=window.speechSynthesis,v=ss?.getVoices?.().filter(v=>v.localService&&/^en/i.test(v.lang))||[],voice=v.find(v=>/en.IE/i.test(v.lang))||v.find(v=>/en.GB/i.test(v.lang))||v[0];
 if(!voice||!window.SpeechSynthesisUtterance)return note('No local English voice found. Read the text aloud or try another device.');
 stop();const s=run(),u=new SpeechSynthesisUtterance(cleanText(read(route().places[s.step],d.level).text.join(' ')));u.lang=voice.lang;u.voice=voice;u.rate=easy()?0.83:0.95;
 b.dataset.busy='1';b.textContent='Stop';u.onend=u.onerror=()=>{b.dataset.busy='';b.innerHTML=I('sound')+'Listen'};ss.speak(u)
}
function quiz(){
 mode='quiz';const s=run(),list=qs(),i=s.qi,x=list[i],a=s.quiz[i],ok=a===x.c;
 render(`<div class="cap">${route().title}</div><h2>Route quiz · ${i+1} of ${list.length}</h2>${progress(i,list.length)}<div class="block"><div class="cap">${i===5?'Use what you learnt':pick('Player '+(i%2?'B':'A'),'Choose one answer')}</div><h3>${E(x.q)}</h3>${choice(x,x.q,a,x.c,true)}<div role="status">${a==null?'':`<div class="${ok?'feed':'warn'}">${ok?'✓ Correct!':'The correct answer is “'+E(x.a[x.c])+'”.'} ${x.why?E(x.why):'Review this stop · '+E(title(x.s))}</div>${B('more',i===5?'Writing task':'Next question')}`}</div></div>`,'routes','narrow')
}
const count=s=>(s.match(/[A-Za-zÀ-ÿ]+(?:['’\-][A-Za-zÀ-ÿ]+)*/g)||[]).length;
const sentencesCount=t=>t.split(/[.?!]+(?:[”"])?(?:\s+|$)/).filter(s=>count(s)>=3).length;
function checks(){
 const s=run(),t=s.text.trim(),n=sentencesCount(t),places=route().places.filter(id=>KEYS[id].some(k=>t.toLowerCase().includes(k))).length;
 let rows=[[n>=req(),`${n} of ${req()} sentences (at least three words each)`],[places>=2,'Mention two stops by name']];
 const because=/\b(because|so|since|as|that.s why)\b/i.test(t);
 if(cur==='music')rows.push([/\b(should|could|recommend|can|must|visit|don.t miss|try)\b/i.test(t),'Give a recommendation'],[because,'Give reasons for your choices']);
 if(cur==='castle')rows.push([/\b(than|as .{2,24} as|compared to|whereas)\b/i.test(t),'Compare the two places'],[/\b(prefer|favourite|favorite|rather|best|choose|like|pick)\b/i.test(t),'Choose your favourite'],[because,'Explain your choice']);
 if(cur==='freedom')rows.push([/\b(1\d{3}|20\d\d)\b/.test(t),'Include a year'],[past(t)>=2,'Use two different past tense verbs']);
 return rows
}
function write(){
 mode='write';const s=run(),r=route();render(`<div class="cap">${r.title} · Final task</div><h2>Your travel journal</h2>
 <p>${goals[cur]} Write at least <b>${req()} sentences</b>. ${pick('Take turns suggesting sentences. Write one text together.','')}</p>
 <div class="lesson"><div class="block"><label for="draft"><b>My text</b></label><textarea id="draft" maxlength="4000" placeholder="${E(r.phrases[0])}">${E(s.text)}</textarea><div id="wc" class="tiny"></div>
 <details ${easy()?'open':''}><summary>Sentence starters</summary><div class="flex">${r.phrases.map((x,i)=>B('phrase:'+i,E(x),'','chip')).join('')}</div></details><details><summary>My five stops</summary>${r.places.map(id=>`<p><b>${E(title(id))}</b><br>${E(read(id,d.level).facts[0])}</p>`).join('')}</details></div>
 <div class="block"><h3>Before you finish</h3><ul class="check" id="ck"></ul><p class="tiny">These hints look for words. Check the facts and grammar yourself.</p><div class="warn" id="feedback" role="status"></div>${B('finish','Review my work','tick')}<div id="anyway" class="spacer"></div></div></div>`);updateText()
}
function updateText(){
 root.getElementById('wc').textContent=count(run().text)+' words';
 root.getElementById('ck').innerHTML=checks().map(([ok,t])=>`<li class="${ok?'checked':''}"><b>${ok?'✓':'○'}</b>${t}</li>`).join('');
 root.getElementById('feedback').textContent='';root.getElementById('anyway').innerHTML=''
}
function finish(anyway=false){
 const s=run(),f=root.getElementById('feedback');if(sentencesCount(s.text)<req()||count(s.text)<3*req()){f.textContent='Write at least '+req()+' sentences. End each with a full stop, a question mark or an exclamation mark.';return}
 if(!anyway&&checks().some(x=>!x[0])){f.textContent='Check the open points. If you expressed an idea differently, you can still save your text.';root.getElementById('anyway').innerHTML=B('anyway','Save with open points','','btn soft');return}
 s.finished=true;s.level=d.level;s.pair=d.pair;s.open=checks().filter(x=>!x[0]).map(x=>x[1]);store();result()
}
function result(){
 mode='result';let s=run(),r=route(),q=qs(),score=q.filter((x,i)=>s.quiz[i]===x.c).length,first=5-Object.keys(s.bad).length;
 render(`<div class="cap">Dublin Explorer · ${s.level==='easy'?'Easy':'Challenge'} · ${s.pair?'Pair':'Solo'}</div><h2>${r.title}</h2><p>Show your journal to your teacher or copy it into a document.</p>
 <div class="block"><div class="points"><span><strong>5/5</strong>Stops</span><span><strong>${first}/5</strong>Right first time</span><span><strong>${score}/6</strong>Route quiz</span><span><strong>${count(s.text)}</strong>Words</span></div>
 <h3>My travel journal</h3><p class="quote">${E(s.text)}</p>${s.open?.length?`<p>Check again · ${E(s.open.join(' · '))}</p>`:''}
 <details open><summary>My quiz answers</summary>${q.map((x,i)=>`<div class="line"><b>${s.quiz[i]===x.c?'✓':'✗'} ${E(x.q)}</b><br>${E(x.a[s.quiz[i]])}${s.quiz[i]!==x.c?' · Correct answer — '+E(x.a[x.c]):''}</div>`).join('')}</details></div>
 <div class="after">${B('keep','Copy my result','copy')}${framed?'':B('print','Print / PDF','print','btn soft')+B('download','Save text','save','btn soft')}${B('edit','Edit my text','','btn soft')}${B('routes','All routes','','btn soft')}${B('repeat','Restart route','','chip')}</div>`,'routes','narrow');
 ctx=`Dublin Explorer · ${r.title}\n${s.level} · ${s.pair?'Pair':'Solo'}\n5 stops · ${first}/5 correct on first attempt · Quiz ${score}/6\n\n${s.text}\n\n${s.open?.length?'Check again: '+s.open.join(' / ')+'\n\n':''}${q.map((x,i)=>`${i+1}. ${x.q}\nMy answer: ${x.a[s.quiz[i]]}\nCorrect: ${x.a[x.c]}`).join('\n\n')}`
}

Object.assign(icons,{
 hapenny:'<path d="M2 17Q12 4 22 17M3 19q9-10 18 0M5 8v6m7-9v5m7-2v6M4 8h2m5-3h2m5 3h2M2 22h20"/>',
 templebar:'<path d="M9 17V5l11-2v12M9 9l11-2"/><ellipse cx="6" cy="17" rx="3.3" ry="2.8"/><ellipse cx="17" cy="15" rx="3.3" ry="2.8"/>',
 molly:'<path d="M3 6l5 4c4-5 10-4 14 2-4 6-10 7-14 2l-5 4zM14 7q-4 5 0 10m3-6h.1"/>',
 trinity:icons.teacher,kells:'<path d="M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14M5 9h3m8 0h3m-14 4h3m8 0h3"/>',
 castle:'<path d="M3 21V4h3v3h3V4h2v6h3V4h2v3h3V4h2v17zM9 21v-4a3 3 0 1 1 6 0v4M3 12h4m10 0h4"/>',
 gpo:'<path d="M3 9 12 3l9 6zM5 12v6m5-6v6m4-6v6m5-6v6M2 21h20"/>',
 oconnell:'<path d="M12 2v20M4 5h14l3 3-3 3H4zM20 14H6l-3 3 3 3h14z"/>',
 spire:'<path d="M10 21 12 2l2 19M5 21h14M4 4v5M1.5 6.5h5m12-3V8m-2.25-2.25h4.5"/>',
 famine:'<path d="M7 21h10V11H7zm5-12c-5 0-3-4 0-7 3 3 5 7 0 7Zm-8 12h16"/>',
 patricks:'<path d="M12 2v5M10 4h4M7 21V12l5-5 5 5v9M2 21h20M3 21v-7l4-2m10 0 4 2v7M10 21v-4a2 2 0 1 1 4 0v4"/>',
 green:'<path d="M12 22v-9m-4 5a5 5 0 0 1-3-9A7 7 0 0 1 19 9a5 5 0 0 1-3 9Zm0-6 4 3 4-4M7 22h10"/>',
 fortyfoot:'<path d="M2 13q2.5 3 5 0t5 0 5 0 5 0M2 19q2.5 3 5 0t5 0 5 0 5 0M3 8h5m8 0h5"/><circle cx="12" cy="6" r="3"/>',
 guinness:'<path d="M3 21V4h4v8l7-4v4l7-4v13zM7 16h1m4 0h1m4 0h1"/>',
 fourcourts:'<path d="M3 21h18M4 18h16M6 18v-6m4 6v-6m4 6v-6m4 6v-6M4 12h16M6 9a6 6 0 0 1 12 0zM12 3V1"/>',
 centre:'<path d="M3 21V11h10v10M13 21V9a4 4 0 0 1 8 0v12M2 21h20M6 21v-6a2 2 0 0 1 4 0v6M13 13h8M17 5V2M3 11q5-4 10 0"/>',
 croke:'<circle cx="12" cy="12" r="10"/><path d="m12 7-5 4 2 5h6l2-5zM12 7V2m5 9 4-2M7 11 3 9m6 7-2 4m8-4 2 4"/>',
 christ:'<path d="M9 21V8h6v13M9 8V5h1.5v1.5h3V5H15v3M2 21v-8l3.500-3L9 13m6 0 3.500-3 3.500 3v8zM1 21h22M11 21v-3a1 1 0 1 1 2 0v3"/>',
 wilde:'<path d="M4 21c2-8 7-14 16-18-1 9-6 14-13 15M4 21l7-9"/>',
 custom:'<path d="M1 21v-8h22v8M1 21h22M9 13v8m2-8v8m2-8v8m2-8v8M8 13l4-3 4 3M10 10V7h4v3M10 7a2 2 0 0 1 4 0M12 5V2M4 16v2m16-2v2"/>',
 beckett:'<path d="M1 18h22M5 18C4 10 8 4 17 2M17 2 9 18m8-16-4 16m4-16v16m0-16 4 16"/>',
 barracks:'<path d="M1 21V9h6v12M17 21V9h6v12M7 21V8h10v13M7 8l5-4 5 4M1 21h22M9 21v-4a1 1 0 0 1 2 0v4M13 21v-4a1 1 0 0 1 2 0v4M12 11v0M3 12h2m14 0h2"/>',
 joyce:'<path d="M6 21V6h12v15M4 21h16M5 6h14M8 3h3v3H8zM9 9h1.5v3H9zM13.500 9H15v3h-1.500zM13.500 15H15v3h-1.500zM8.500 21v-6h2.500v6"/>',
 garden:'<path d="M3 20h18M5 17c2 2 9 2 12 0 2-2 1-4-1-4-3 0-4 2-7 1C6 13 8 9 6 7.500 4.500 6.500 3 8 3 9M3 9l-1.500.5M12 13c1-3 4-5 7-5-1 2-1 4-2 5"/>',
 emmet:'<path d="M2 21h20M4 21V10h16v11M3 10h18L12 5zM7 10v11M10 10v11M14 10v11M17 10v11M15 6V3h4v5"/>',
 camino:'<path d="M12 20 4 11c0-4 4-7 8-7s8 3 8 7zM12 20V4M12 20 8 5M12 20l4-15M9 20h6"/>',
 kilmainham:'<path d="M4 21V4h16v17M2 21h20M9 21v-7a3 3 0 0 1 6 0v7M8 4v5M12 4v5M16 4v5M4 9h16"/>'
});

let noGL=false;
try{const probe=document.createElement('canvas'),gl=probe.getContext('webgl2');noGL=!gl;gl?.getExtension('WEBGL_lose_context')?.loseContext()}catch{noGL=true}
const markers=[
 ['guinness',11,64,'Storehouse'],['patricks',29,86,'St Patrick’s'],['castle',33,66,'Castle'],['templebar',24,48,'Temple Bar'],['hapenny',39,38,'Ha’penny'],['molly',49,69,'Molly'],['trinity',62,55,'Trinity'],['kells',77,65,'Book of Kells'],['green',57,86,'The Green'],['fortyfoot',89,87,'Forty Foot'],['oconnell',56,32,'O’Connell'],['spire',50,10,'Spire'],['gpo',36,20,'GPO'],['croke',75,11,'Croke Park'],['famine',84,34,'Memorial'],['fourcourts',15,30,'Four Courts'],['centre',44,86,'Glass centre'],['christ',19,79,'Christ Church'],['wilde',76,82,'Oscar Wilde'],['custom',74,41,'Custom House'],['beckett',92,51,'Beckett Bridge'],['barracks',6.5,21,'Collins Barracks'],['joyce',9,49,'Joyce House'],['garden',62,8,'Garden of Remembrance'],['emmet',22.5,62.5,'Robert Emmet'],['camino',9,91,'The Camino'],['kilmainham',5.5,78,'The Gaol']
];
const placeById=id=>markers.find(x=>x[0]===id);
let activePoint='',miss=null;
const clues={hapenny:'Find a white bridge that used to cost half a penny to cross.',templebar:'Look for the district famous for live music and a red pub.',molly:'Find a woman who sells seafood in a Dublin song.',trinity:'Visit the university where Oscar Wilde studied.',kells:'Find a book written by monks.',famine:'Find the memorial to people who died or had to leave Ireland in the 1840s.',oconnell:'Find a street named after the man known as the Liberator.',gpo:'Find the post office that was at the heart of the Easter Rising.',spire:'Find a very tall steel needle.',croke:'Find the stadium where you can watch hurling.',guinness:'Find a museum at a brewery.',patricks:'Find the cathedral where a famous writer is buried.',castle:'Find the castle near a dark pool.',green:'Visit a green park with a lake.',fortyfoot:'Find a place to swim by the sea.',fourcourts:'Find the building with a green dome where judges work.',centre:'Find a shopping centre that looks like a wedding cake.',christ:'Find a cathedral that a Viking king founded.',wilde:'Find a writer in a green jacket on a big stone.',custom:'Find a white building by the river where ships paid money.',beckett:'Find a white bridge that looks like a harp.',barracks:'Find a big yard by the river where soldiers lived.',joyce:'Find a brick house by a white bridge. A story takes place there.',garden:'Find a quiet garden with swans at the top of O’Connell Street.',emmet:'Find the church like a temple where a young hero died.',camino:'Follow the yellow shells to the church of the pilgrims.',kilmainham:'Find the old prison at the end of James’s Street.'};
const sequence=['hapenny','templebar','molly','trinity','kells','spire','gpo','oconnell','famine','croke','castle','patricks','guinness','green','fortyfoot','fourcourts','centre','christ','wilde','custom','beckett','barracks','joyce','garden','emmet','camino','kilmainham'];
function mapMode(){
 try{history.replaceState(null,'','#map')}catch{}
 mode='map';let log=d.stamps??={};for(const t of TOURISTS)if(saved().helped?.[t.id]&&!log[t.about]){log[t.about]=true;store()}
 let n=Object.keys(log).length,goal=sequence.find(id=>!log[id]);
 render(`<div class="lead" style="margin-bottom:15px"><div><div class="cap">City map · ${n}/${markers.length} stamps</div><h2>Help the visitors</h2></div><div class="flex">${B('3d','3D city','cube','chip')}${B('maplevel',easy()?'Easy':'Challenge','','chip')}</div></div>
 <div class="maptask"><div>${goal?`<b>Clue · </b>${E(clues[goal])} Visit any pin to collect a stamp.`:'<b>All ${markers.length} stamps collected!</b> Choose a place and retell its story to a partner.'}</div>${goal?B('clue','Show pin','','chip'):B('plan','Plan a trip','','chip')}</div>
 <div class="mapscroll"><div class="board"><svg viewBox="0 0 1000 550" aria-hidden="true" preserveAspectRatio="none"><defs><pattern id="bld" patternTransform="rotate(-10)" patternUnits="userSpaceOnUse" width="100" height="70"><rect width="100" height="70" fill="#fcf5dd"/><rect width="90" height="60" rx="8" fill="#e7d5b9"/><rect width="77" height="46" x="6" y="6" rx="5" fill="#ecddc6"/><path d="M37 0v60" stroke="#fcf5dd" stroke-width="5"/></pattern></defs>
 <rect width="1000" height="550" fill="url(#bld)"/>
 <g fill="#9dcc8b" stroke="#faf2ce" stroke-width="7"><path d="M0 0H212L165 127 0 170Z"/><rect x="503" y="443" width="175" height="110" rx="10"/><path d="M279 359l96-13 9 44-98 17Z"/><rect x="691" y="16" width="132" height="85" rx="36"/><rect x="673" y="265" width="127" height="67" rx="15"/></g>
 <path d="M0 178C215 186 278 274 489 237S727 201 980 230" fill="none" stroke="#7abec7" stroke-width="37"/><path d="M1000 119Q916 134 920 244T832 550H1000" fill="#7abec7"/>
 <g stroke="#fff9e6" fill="none" stroke-width="17"><path d="M35 404 320 359 555 294 691 401 853 369M167 0 566 211 850 164M415 0 544 219 473 346 507 550M118 177 180 0M396 162 380 280 201 525M719 0 709 212 551 308 467 353 395 550M33 282 344 321 487 286 663 239 919 268M210 530 338 404 472 357 800 520"/></g><g stroke="#a58866" stroke-width="3"><path d="M376 216 370 259m21-42-5 41m141-45 21 41m-6-48 21 41m136-59 2 43m16-43 1 43"/></g>
 <g fill="#067459" opacity=".8"><circle cx="31" cy="80" r="13"/><circle cx="76" cy="43" r="17"/><circle cx="118" cy="99" r="12"/><circle cx="40" cy="48" r="10"/><circle cx="86" cy="109" r="15"/><circle cx="644" cy="461" r="14"/><circle cx="629" cy="481" r="10"/><circle cx="520" cy="482" r="10"/><circle cx="749" cy="284" r="13"/></g><text x="14" y="183" transform="rotate(4 14 183)" fill="#09424b" font-size="17" font-weight="bold" letter-spacing="3">LIFFEY</text></svg>
 ${markers.map(([id,x,y,name],i)=>`<button class="pin ${log[id]?'collected':''}" data-a="visit:${id}" aria-label="${E(title(id))}${log[id]?', stamp collected':''}" style="left:${x}%;top:${y}%"><span>${log[id]?I('tick'):I(id)}</span><b>${name}</b></button>`).join('')}</div></div>
 <div class="tiny spacer">Game map · Distances and locations are simplified. Swipe sideways on a small screen.</div>
 <details><summary>All places</summary><div class="flex">${sequence.map(id=>B('visit:'+id,(log[id]?'✓ ':'')+E(title(id)),'','chip')).join('')}</div></details>`,'routes','mapwrap');
 if(noGL){let btn=A.querySelector('[data-a="3d"]');btn.textContent='3D unavailable';btn.disabled=true;btn.title='This browser has no WebGL 2 support.'}
}
function visit(id){
 mode='visit';activePoint=id;const tr=TOURISTS.find(t=>t.about===id),s=read(id,d.level),ok=d.stamps[id];
 render(`<div class="lead" style="margin-bottom:16px"><div><div class="cap">Dublin · City map</div><h2>${E(title(id))}</h2></div>${B('map','Back to map','map','chip')}</div><div class="lesson"><div class="block prose"><div class="cap">Travel guide</div>${s.text.map(p=>`<p>${wtext(p)}</p>`).join('')}<div class="tiny">Tap a highlighted word for the German meaning.</div><div class="meaning" id="meaning" role="status"></div></div><div class="block"><div class="cap">${E(tr.name)} · ${E(tr.from)}</div><h3>${E(tr.q)}</h3>
 ${choice(tr,id+'visit',ok?tr.correct:miss,tr.correct)}
 ${ok?`<p class="feed">✓ ${E(tr.thanks)}<br>Stamp collected · ${Object.keys(d.stamps).length}/${markers.length}</p>${B('map','Find another visitor','map')}`:miss!=null?'<p role="status" class="warn">Read the guide again. Which reply fits the question?</p>':''}</div></div>`)
}
function mapAction(act,arg){
 if(act==='map'){mapMode();return true}
 if(act==='maplevel'){d.level=easy()?'challenge':'easy';store();mapMode();return true}
 if(act==='clue'){const goal=sequence.find(id=>!d.stamps[id]),btn=A.querySelector('[data-a="visit:'+goal+'"]');btn.classList.add('showpin');btn.focus();btn.scrollIntoView({block:'center',inline:'center'});return true}
 if(act==='visit'){miss=null;visit(arg);return true}
 if(mode==='visit'&&act==='ans'){const t=TOURISTS.find(t=>t.about===activePoint);if(+arg===t.correct){d.stamps[activePoint]=true;store()}else miss=+arg;visit(activePoint);return true}
 return false
}

const options=[['Walk across Ha’penny Bridge',0,20,'out'],['Listen to a street musician',2,25,'out'],['Join a book workshop',6,45,'in'],['Tour Dublin Castle',5,50,'in'],['Have a picnic in the park',4,35,'out'],['Try a hurling lesson',8,60,'out']];
function plan(){
 const wasPlan=mode==='plan';mode='plan';const p=d.plan??={ids:[],text:''},chosen=p.ids.map(i=>options[i]),cost=chosen.reduce((n,x)=>n+x[1],0),time=chosen.reduce((n,x)=>n+x[2],0)+Math.max(chosen.length-1,0)*10;
 const tasks=[[chosen.length===3,'Pick three activities.'],[cost<=12,'Spend at most €12 per person.'],[time<=120,'Use at most 120 minutes, including 10 minutes between activities.'],[chosen.some(x=>x[3]==='in'),'Include one indoor activity in case it rains.']];
 let y=wasPlan?host.scrollTop:0;
 render(`<div class="cap">Class trip mission · A planning game</div><h2>Plan our class trip</h2><p>We have two hours in Dublin. ${pick('A wants to stay outdoors. B loves history. Find a compromise.','Choose a plan you can explain to your class.')} Prices and times are invented for this game.</p>
 <div class="lesson"><div class="block"><h3>Choose in order</h3>${options.map(([name,cost,m,place],i)=>{const j=p.ids.indexOf(i);return `<button class="answer ${j<0?'':'selected'}" aria-pressed="${j>=0}" data-a="pick:${i}"><span>${j<0?'+':j+1}</span><div>${name}<br><small class="tiny">€${cost} · ${m} min · ${place==='in'?'Indoors':'Outdoors'}</small></div></button>`}).join('')}</div>
 <div><div class="chapter" role="status"><div class="flex"><strong>€${cost} / €12</strong><strong class="push">${time} / 120 min</strong></div><div class="tiny">${chosen.map(x=>x[0]).join(' · ')||'Your plan is empty.'}</div></div>
 <div class="block"><ul class="check">${tasks.map(([ok,t])=>`<li class="${ok?'checked':''}"><b>${ok?'✓':'○'}</b>${t}</li>`).join('')}</ul>
 ${tasks.every(x=>x[0])?'<p class="feed">Your plan works! Now explain your choice.</p>':''}<label for="reason"><b>Explain your plan in two sentences.</b></label><textarea id="reason" maxlength="1600" style="min-height:119px" placeholder="First, we could … I think … because …">${E(p.text)}</textarea><div id="feedback" class="warn" role="status"></div><div class="after">${B('saveplan','Copy my plan','copy')}${B('resetplan','Start again','','chip')}</div></div></div></div>`);
 host.scrollTo(0,y);
 ctx=tasks.every(x=>x[0])?`Dublin Explorer · Our class trip\nGame prices and times\n${chosen.map((x,i)=>`${i+1}. ${x[0]} · €${x[1]} · ${x[2]} min`).join('\n')}\n€${cost} per person · ${time} minutes including travel\n\n`:''
}
function help(){
 mode='help';render(`<div class="cap">Dublin Explorer</div><h2>How to play</h2><div class="block spacer"><h3>Help the visitors</h3><p>Choose places on the city map. Read each guide and pick a helpful answer to the visitor’s question. Try to earn all 15 stamps.</p>${B('map','City map','map')}</div><div class="block"><h3>Walk around Dublin in 3D</h3><p>Create a character. Use a nickname or leave the name blank. Drag the joystick or press the arrow keys to walk. Drag the sky to look around. Tap <b>Map</b> to choose a destination. Read the green boards near the yellow pins.</p><p>After six sights, open <b>Final tasks</b> for the city quiz and your postcard. The map is a model for the game. You can also use an Xbox or PlayStation controller: connect it to your device and press any button. Distances and some locations differ from the real city.</p>${B('3d','Explore in 3D','cube')}</div>
 <div class="block"><h3>Take a guided route</h3><p>Visit five stops without walking. Tap a green word to see its German meaning. In Challenge a narrator reads the texts. In Easy, Listen uses an English voice of your device if it has one. Read a text, collect a stamp and answer the speaking question. In pairs, share one tablet and swap jobs after each stop.</p><p>Finish with six quiz questions and a short text. Show your result to your teacher or copy it.</p>${B('routes','Guided routes','map')}</div><div class="block"><h3>On a shared tablet</h3><p>The map, the 3D city and the guided routes save separately in this browser when storage is available. Don’t include real names or contact details. Save your work first, then clear the game before you pass on the tablet.</p>${B('clear','Clear this device','','chip')}</div>`,'home','narrow')
}
const links=[['','Startseite'],['music-pair','Musik und Bücher · zu zweit'],['freedom','Geschichte und Sport'],['castle','Orte vergleichen'],['plan','Klassenfahrt planen'],['map','Stadtplan und Besucherfragen'],['3d','3D-Erkundung']];
function teacher(){
 mode='teacher';render(`<div lang="de"><div class="cap">Für Lehrkräfte · Englisch</div><h2>Eine Stunde in Dublin</h2><p>In 67 Minuten erarbeiten die Jugendlichen eine Empfehlung für einen Nachmittag in Dublin. Pro Tandem genügt ein Tablet.</p><div class="block"><h3>Direkt zur Aufgabe</h3>${links.map(([key,name],i)=>`<div class="flex line"><a href="${base}${key?'#'+key:''}" target="_blank" rel="noopener">${name}</a>${B('copy:'+i,'Link kopieren','copy','chip')}</div>`).join('')}<p class="tiny">Die Links öffnen die öffentliche Spielversion. Der Partnerlink führt direkt zur ersten Station oder zum gespeicherten Stand auf diesem Gerät.</p></div>
 <div class="block"><h3>Stundenverlauf</h3>${[['0–5','Zeige das Startbild. „What would you like to find out about Dublin?“'],['5–10','Öffnet den Partnerlink. Legt fest, wer als A vorliest und wer als B die Textstelle zur Antwort findet.'],['10–35','Bearbeitet die fünf Stationen. A stellt die mündliche Frage, B antwortet. Wechselt nach jeder Station.'],['35–43','Löst abwechselnd die sechs Quizfragen. Begründet eure Wahl, bevor ihr tippt.'],['43–56','Schreibt gemeinsam eine Empfehlung für zwei Orte. Gebt zu jedem einen Grund an und belegt mindestens einen mit einer Information aus dem Text.'],['56–64','Tauscht die Empfehlungen mit einem anderen Tandem. Welche Begründung überzeugt euch? Verbessert einen Satz.'],['64–67','Sichert das Ergebnis. Jede Person nennt in einem Satz ihren Favoriten und begründet die Wahl.']].map(([t,p])=>`<div class="line"><b>${t} Min.</b> &nbsp;${p}</div>`).join('')}</div>
 <div class="block"><h3>Den Lernstand einschätzen</h3><p>Easy bietet kürzere Texte und verlangt drei Sätze, Challenge fünf. Die Häkchen beim Schreiben prüfen einzelne Wörter und Muster. Lies den Text selbst und achte auf Fakten, Begründungen und Verständlichkeit. Die Quizpunkte sind keine Note.</p><p>Die Ergebnisse bleiben im Browser. Es gibt keine automatische Abgabe. Nutzt „Copy my result“ und fügt den Text in ein Dokument ein, oder zeigt die Ergebnisse auf dem Tablet. Bei einem Gerätewechsel zuerst sichern, dann den lokalen Spielstand löschen.</p><p>Die geführten Routen brauchen keine 3D-Grafik. Für die Stadt ist WebGL 2 erforderlich. Beide Spielweisen haben eigene Spielstände. Wem in der 3D-Stadt geholfen wurde, dessen Stempel erscheint auch auf dem Stadtplan.</p>${B('routes','Zu den Routen','map')}</div></div>`,'home','narrow')
}
async function keep(t){
 try{await navigator.clipboard.writeText(t);note('Copied! Paste it into a document or a message.')}catch{
  const t2=document.createElement('textarea');t2.value=t;t2.readOnly=true;t2.style.cssText='position:fixed;left:0;bottom:0;opacity:0';A.append(t2);t2.select();let ok=false;try{ok=document.execCommand('copy')}catch{}t2.remove();
  note(ok?'Copied! Paste it into a document or a message.':'Copying is not possible here. Select the text and copy it.')}
}
function download(t,file){
 const u=URL.createObjectURL(new Blob(['\uFEFF',t],{type:'text/plain;charset=utf-8'})),a=document.createElement('a');a.href=u;a.download='Dublin-'+file+'.txt';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000)
}
function confirmClear(type){
 mode='confirm';const text=type==='clear'?'This removes your map stamps, all guided routes, the class trip plan and the 3D game saved in this browser.':type==='resetplan'?'This replaces your current plan and explanation.':'This replaces your answers and text for this route.';
 render(`<div class="block"><h2>${type==='clear'?'Clear this device?':'Start again?'}</h2><p>${text} Save your work first.</p><div class="after">${B('cancel:'+type,'Keep my work')}${B('yes:'+type,'Delete and start again','','btn soft red')}</div></div>`,'routes','narrow')
}
/** Leave the page for the 3D city. */
function openCity(){mode='city';stop();shell.hide()}
function nav(where){
 
 if(['home','routes','teacher','plan','help','3d'].includes(where)){try{history.replaceState(null,'',location.pathname+location.search+(where==='home'?'':'#'+where))}catch{}}
 if(where==='home')home();else if(where==='routes')routes();else if(where==='3d')openCity();else if(where==='teacher')teacher();else if(where==='help')help();else if(where==='plan')plan()
}
A.addEventListener('input',e=>{if(e.target.id==='draft'){run().text=e.target.value;store();updateText()}if(e.target.id==='reason'){d.plan.text=e.target.value;store()}});
A.addEventListener('click',async e=>{
 const b=e.target.closest('button');if(!b||b.disabled)return;
 if(b.dataset.word){const w=b.dataset.word;root.getElementById('meaning').textContent=w+' · '+(GLOSSARY[w]||GLOSSARY[w.toLowerCase()]||'—');return}
 if(!b.dataset.a)return;
 const [act,arg]=b.dataset.a.split(':'),k=+arg;
 if(mapAction(act,arg))return;
 if(['home','routes','3d','teacher','help','plan'].includes(act))return nav(act);
 if(act==='copy'){const key=links[k][0],url=base+(key?'#'+key:'');try{await navigator.clipboard.writeText(url);note('Link kopiert.')}catch{const inp=document.createElement('input');inp.value=url;inp.readOnly=true;b.parentElement.appendChild(inp);inp.select()}return}
 if(act==='large'){d.large=!d.large;store();A.classList.toggle('bigtype',d.large);b.setAttribute('aria-pressed',String(d.large));return}
 if(['easy','challenge','pair','solo'].includes(act)){if(act==='pair'||act==='solo')d.pair=act==='pair';else d.level=act;store();routes();return}
 if(act==='level'){d.level=easy()?'challenge':'easy';store();station();note(easy()?'Easy · shorter reading':'Challenge · longer reading');return}
 if(act==='listen')return listen(b);
 if(act==='route'){try{history.replaceState(null,'','#'+arg+(d.pair?'-pair':''))}catch{}return enter(arg)}
 if(['clear','resetplan','repeat'].includes(act))return confirmClear(act);
 if(act==='cancel')return arg==='repeat'?result():arg==='resetplan'?plan():routes();
 if(act==='yes'){
   if(arg==='clear'){try{for(const key of [K,'dublinExplorer.sound',CITY])localStorage.removeItem(key)}catch{}const again=shell.city?.forget();d={level:'easy',pair:false,large:false,runs:{}};store();if(again){try{history.replaceState(null,'',location.pathname+location.search)}catch{}location.reload();return}home();note('Game progress cleared.');return}
   if(arg==='resetplan'){delete d.plan;store();return plan()}
   d.runs[cur]=fresh();store();return station()
 }
 if(act==='pick'){const list=d.plan.ids,j=list.indexOf(k);if(j>=0)list.splice(j,1);else if(list.length===3)return note('Tap an activity to remove it first.');else list.push(k);store();plan();A.querySelector('[data-a="pick:'+k+'"]').focus({preventScroll:true});return}
 if(act==='saveplan'){let f=root.getElementById('feedback');if(!ctx){f.textContent='Look at the open points first.';return}if(sentencesCount(d.plan.text)<2){f.textContent='Write two sentences to explain your plan.';return}keep(ctx+d.plan.text);return}
 const s=run(),r=route();
 if(act==='ans'&&mode==='stop'){let id=r.places[s.step];if(s.solved[id])return;if(k===SIGHTS[id].check.correct)s.solved[id]=true;else s.bad[id]={last:k};store();updateStation();return}
 if(act==='next'&&s.solved[r.places[s.step]]){s.step++;store();enter(cur);return}
 if(act==='prev'&&s.step>0){s.step--;store();station();return}
 if(act==='ans'&&mode==='quiz'&&s.quiz[s.qi]==null){s.quiz[s.qi]=k;store();quiz();return}
 if(act==='more'&&s.quiz[s.qi]!=null){s.qi++;store();enter(cur);return}
 if(act==='phrase'){let ta=root.getElementById('draft');ta.value+=(ta.value?' ':'')+r.phrases[k].replace(/^…\s*/,'').replace(/\s*…\s*$/,' ');s.text=ta.value;ta.focus();updateText();store();return}
 if(act==='finish'||act==='anyway')return finish(act==='anyway');
 if(act==='edit'){d.level=s.level;d.pair=s.pair;s.finished=false;store();write();return}
 if(act==='keep')return keep(ctx);
 if(act==='print')window.print();
 if(act==='download')download(ctx,cur)
});
function initial(){
 const h=location.hash.slice(1);
 if(h==='map')return mapMode();if(['help','teacher','routes','plan','3d'].includes(h))return nav(h);
 const [key,pair]=h.split('-');if(ids.includes(key)){d.pair=pair==='pair';store();return enter(key)}
 home()
}
window.addEventListener('pagehide',stop);window.addEventListener('hashchange',()=>{if(shell.open)initial()});
initial();
