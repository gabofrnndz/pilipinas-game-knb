const $=s=>document.querySelector(s),R=a=>a[Math.random()*a.length|0],mix=a=>a.map(v=>[Math.random(),v]).sort((x,y)=>x[0]-y[0]).map(v=>v[1]);
const norm=s=>s.normalize('NFD').toLowerCase().replace(/^(the|ang|si) /,'').replace(/[\u0300-\u036f\s.,'’"-]/g,''),isRight=(v,q)=>(q.al||[q.a]).some(x=>norm(x)==norm(v)),esc=s=>String(s).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';'),peso=n=>'₱'+n.toLocaleString();
let cfg,players,defender,episode,bank=[],deck=[],stats;
const wait=async(f=1)=>{do await new Promise(r=>setTimeout(r,cfg.speed*f));while(paused)};
function show(h){$('#stage').innerHTML=h}
function log(t){$('#log').insertAdjacentHTML('afterbegin',`<li>${esc(t)}</li>`)}
function award(p,n){p.money+=n;log(`${p.name} wins ${peso(n)}`)}
function question(){if(!deck.length)deck=mix(bank);return deck.pop()}
// Buttons for humans, automatic pick for bots
async function choose(p,title,opts,bot,sec){
 if(p.bot){show(`<h2>${esc(p.name)}</h2><div>${title}</div>`);await wait();return bot}
 return new Promise(r=>{show(`<h2>${esc(p.name)}</h2><div>${title}</div><div class="${title.includes('class="q"')?'tiles':''}">`+opts.map((o,i)=>`<button data-i="${i}">${esc(o)}</button>`).join('')+'</div>');
  let left=sec,t;if(sec){$('#stage').insertAdjacentHTML('beforeend',`<div id="time">${sec}</div>`);t=setInterval(()=>{if(paused)return;$('#time').textContent=--left;if(left<=0){clearInterval(t);r(-1)}},1000)}
  const shown=Date.now();$('#stage').querySelectorAll('button').forEach(b=>b.onclick=()=>{if(cfg.buzz&&Date.now()-shown<300)return;clearInterval(t);r(+b.dataset.i)})})}
// Typed answer with a timer
async function type(p,title,sec,botText){
 if(p.bot){show(`<h2>${esc(p.name)}</h2><div>${title}</div>`);await wait();show(`<h2>${esc(p.name)}</h2><div>${title}</div><p>“${esc(botText||'Pass')}”</p>`);await wait(.6);return botText}
 const total=sec;
 return new Promise(r=>{show(`<h2>${esc(p.name)}</h2><div>${title}</div><div id="time">${sec}</div><div class="bar"><i id="fill-t"></i></div><input id="a" autocomplete="off" aria-label="Answer"> <button id="ok">Answer</button>`);
  const done=v=>{clearInterval(t);r(v)},t=setInterval(()=>{if(paused)return;$('#time').textContent=--sec;$('#fill-t').style.width=sec/total*100+'%';if(sec<=0)done('')},1000);
  let armed=false;const lock=()=>{if(cfg.sure&&!armed){armed=true;$('#ok').textContent='Sure na!';return}done($('#a').value)};
  $('#ok').onclick=lock;$('#a').onkeydown=e=>{if(e.key=='Enter'&&!e.repeat)lock()};$('#a').oninput=()=>{armed=false;$('#ok').textContent='Answer'};$('#a').focus()})}
async function ready(p,t){
 focus(p);
 if(p.bot)return wait();
 const run=choose(p,t,[cfg.buzz?'✋ Swipe or tap to buzz':'Game na!']);
 if(cfg.buzz){const b=$('#stage button');b.classList.add('pad');let x=null;b.onpointerdown=e=>x=e.clientX;b.onpointermove=e=>{if(x!==null&&Math.abs(e.clientX-x)>40){x=null;b.click()}};b.focus()}
 return run}
async function roulette(list,p){
 if(cfg.speed<900)return;show('<div class="big">Sino kaya?</div>');
 for(let i=0;i<8;i++){focus(R(list));await new Promise(r=>setTimeout(r,90+i*20))}focus(p)}
// Choices flash first, then the question is read out. Buzzing is allowed mid-read.
async function buzz(q,o,list){
 if(!cfg.speed)return{p:R(list),heard:q.q};
 show(card('Atras-Abante',q.c,'<span id="read">&nbsp;</span>')+`<div class="opts">${o.map((x,i)=>`<span style="animation-delay:${i*.3}s">${'ABCD'[i]}. ${esc(x)}</span>`).join('')||'<span>Open recall</span>'}</div><div class="buzzers">`+list.map((p,i)=>p.bot?'':`<button data-i="${i}" disabled>${i+1}. ${esc(p.name)} BUZZ</button>`).join('')+'</div><div id="time"></div>');
 document.querySelectorAll('[data-p]').forEach(e=>e.classList.remove('live'));
 await wait(1.8);
 const bots=list.filter(p=>p.bot).map(p=>({p,at:1500+Math.random()*7500*(1.3-p.skill)})).sort((a,b)=>a.at-b.at);
 const text=$('#stage .q .text'),plain=q.q.replace(/&#(\d+);/g,(m,n)=>String.fromCharCode(n));
 return new Promise(r=>{let ms=0,heard='';const end=p=>{clearInterval(t);r(p&&{p,heard})};
  const t=setInterval(()=>{if(paused)return;ms+=50*900/cfg.speed;heard=esc(plain.slice(0,ms/55|0));$('#read').innerHTML=heard;
   const over=ms-plain.length*55;if(over>0)$('#time').textContent=Math.max(0,Math.ceil(7-over/1000));
   if(bots[0]&&ms>=bots[0].at)end(bots[0].p);else if(over>=7000)end(null)},50);
  $('#stage').querySelectorAll('.buzzers button').forEach(b=>{b.disabled=false;b.onclick=()=>{if(!paused)end(list[+b.dataset.i])}})})}
async function spin(cat,l,cats=Object.keys(LISTS)){
 if(cfg.speed<900)return;
 show('<div class="slot"><div class="reel" id="r1"></div><div class="reel wide" id="r2"></div></div><p>Spinning…</p>');
 let n=0;await new Promise(r=>{const t=setInterval(()=>{if(paused)return;n++;
  $('#r1').textContent=n<16?R([...'ABCDEFGHIJKLMNOPRSTW']):l.toUpperCase();$('#r2').textContent=n<28?R(cats):cat;beep(300+n%3*60);
  if(n>=28){clearInterval(t);r()}},80)});await wait()}
let edeck=[];
async function elimQ(p){
 const usable=bank.filter(q=>/^[a-z]/i.test(q.a));if(!edeck.length)edeck=mix(usable);
 const q=edeck.pop(),l=q.a[0],ans=q.al;
 await ready(p,'Your turn at the slot machine.');await spin(q.c,l,[...new Set(usable.map(x=>x.c))]);
 const hit=v=>isRight(v,q),ask=`<div class="slot"><div class="reel">${l.toUpperCase()}</div><div class="reel wide">${q.c}</div></div><div class="q"><div class="text">${q.q}</div></div>`;
 const ok=hit(await type(p,ask,15,Math.random()<p.skill?R(ans):''));flash(ok);return{ok,ask,hit,ans}}
async function elimination(pool){
 if(pool.length<=5)return pool;
 await announce('Elimination Round','Spin the letters');
 const win=[];let queue=[...pool],out=[];
 while(win.length<5){
  if(!queue.length){queue=out;out=[]}
  board(`<p>Qualified ${win.length} of 5</p>`+rail(pool,win));
  const p=queue.splice(Math.random()*queue.length|0,1)[0];await roulette(queue.concat(p),p);
  const r=await elimQ(p);
  if(r.ok){win.push(p);log(`${p.name} advances`);continue}
  out.push(p);log(`${p.name} misses`);
  const x=R(queue);if(!x)continue;
  await ready(x,'Steal it!');
  const got=r.hit(await type(x,r.ask,7,Math.random()<x.skill?R(r.ans):''));flash(got);
  if(got){queue.splice(queue.indexOf(x),1);win.push(x);log(`${x.name} steals and advances`)}}
 return win}
let paused=false,pausedMs=0,since=0;
const tick=async()=>{do await tick();while(paused)};
const card=(round,cat,text,l)=>`<div class="q"><div class="tag"><b>${round}</b><span>${cat}</span></div><div class="text">${l?`<em>${l.toUpperCase()}</em>`:''}${text}</div></div>`;
const info=p=>`<small>₱${p.money.toLocaleString()}</small>`;
const pod=(p,on)=>{const i=players.indexOf(p);return`<div class="pod ${on?'in':''}" data-p="${i}" style="--h:${i*47}"><i>${esc(p.name[0]||'?')}</i><b>${esc(p.name)}</b>${info(p)}</div>`};
const rail=(ps,win)=>`<div class="pods">${ps.map(p=>pod(p,win?win.includes(p):true)).join('')}</div>`;
function focus(p){const i=players.indexOf(p);document.querySelectorAll('[data-p]').forEach(e=>e.classList.toggle('live',+e.dataset.p==i));
 const b=$('#board');b.style.transformOrigin=(20+(i%5)*15)+'% 60%';b.classList.remove('zoom');void b.offsetWidth;b.classList.add('zoom')}
async function announce(title,sub=''){if(!cfg.speed)return;const c=$('#curtain');c.innerHTML=`<h2>${title}</h2><p>${sub}</p>`;c.classList.add('go');await new Promise(r=>setTimeout(r,2200));c.classList.remove('go');while(paused)await wait()}
function board(h){const b=$('#board');b.dataset.k='';b.innerHTML=h}
let actx,mute=false;
function beep(...f){if(mute||!cfg.speed)return;try{actx||=new AudioContext();f.forEach((h,i)=>{const o=actx.createOscillator(),g=actx.createGain(),t=actx.currentTime+i*.13;o.frequency.value=h;g.gain.setValueAtTime(.12,t);g.gain.exponentialRampToValueAtTime(.001,t+.12);o.connect(g).connect(actx.destination);o.start(t);o.stop(t+.13)})}catch(e){}}
const hall=()=>{try{return JSON.parse(localStorage.getItem('aa-hall'))||[]}catch(e){return[]}};
function flash(ok){ok?beep(660,880):beep(220,150);if(cfg.speed){const f=$('#flash');f.className='';void f.offsetWidth;f.className=ok?'good':'poor';f.textContent=ok?'✓ TAMA':'✗ MALI'}const c=$('#stage').classList;c.remove('yes','no');void $('#stage').offsetWidth;c.add(ok?'yes':'no')}
function track(ps){const b=$('#board'),key=ps.map(p=>p.name).join();
 if(b.dataset.k!==key){b.innerHTML=`<div class="yl">Yellow Line</div><div class="floor">`+ps.map((p,i)=>`<div class="lane" data-p="${players.indexOf(p)}"><b>${players.indexOf(p)+1}. ${esc(p.name)} <small id="i${i}"></small></b><div class="run">${Array.from({length:cfg.goal+1},(_,k)=>`<em>${k==0?'START':k==cfg.goal?'YELLOW':k}</em>`).join('')}<span id="t${i}">${players.indexOf(p)+1}</span></div></div>`).join('')+'</div>';b.dataset.k=key}
 ps.forEach((p,i)=>{const t=$('#t'+i);t.style.bottom=`calc(${(p.pos+.5)/(cfg.goal+1)*100}% - 15px)`;t.className=p.pos>=cfg.goal?'won':'';$('#i'+i).textContent=`${'●'.repeat(p.atras)}${'○'.repeat(cfg.charges-p.atras)} Atras, step ${p.pos}/${cfg.goal}, ₱${p.money.toLocaleString()}`})}
async function line(ps){
 ps.forEach(p=>{p.pos=0;p.atras=cfg.charges});await announce('Atras-Abante','Race to the Yellow Line');document.body.classList.add('race');
 const done=[],need=Math.min(defender?2:3,ps.length);track(ps);
 for(let n=0;done.length<need&&n<200;n++){
  const q=question(),k=cfg.fmt=='mixed'?R([0,2,3,4]):+cfg.fmt;
  const wrong=[...new Set([q.w,...mix(bank.filter(x=>x.c==q.c)).flatMap(x=>[x.a,x.w]),...mix(bank).map(x=>x.a)])].filter(x=>x!=q.a);
  const o=k?mix([q.a,...wrong.slice(0,k-1)]):[];
  let open=ps.filter(x=>!done.includes(x)),p=null;
  while(open.length){
   const got=await buzz(q,o,open);if(!got){log(`No buzz. Answer: ${q.a}`);break}
   const x=got.p;focus(x);log(`${x.name} buzzed first`);
   const ask=card('Atras-Abante',q.c,got.heard+(got.heard.length<q.q.length?'…':'')),knows=Math.random()<x.skill;
   let ok;
   if(k){const c=await choose(x,ask,o,o.indexOf(knows?q.a:R(o)),10);ok=o[c]==q.a}
   else ok=isRight(await type(x,ask,10,knows?q.a:''),q);
   flash(ok);if(ok){p=x;break}
   log(`${x.name} misses`);open=open.filter(y=>y!=x);if(!cfg.steal)break}
  if(!p){await wait();continue}
  const foes=mix(ps.filter(x=>x!=p&&!done.includes(x)&&x.pos>0)).sort((a,b)=>b.pos-a.pos);
  let m=0;if(p.atras&&foes.length)m=await choose(p,'Correct! Choose your move.',['Abante ako!',`Atras! (${p.atras} left)`],Math.random()<({Aggressive:.8,Defensive:.15,Balanced:.45,Random:Math.random()}[p.style]||0)&&p.pos<cfg.goal-1?1:0);
  if(!m){p.pos++;log(`${p.name}: Abante ako!`)}else{
   p.atras--;track(ps);let left=[...foes];
   for(let k=0;k<2&&left.length;k++){const t=await choose(p,'Atras si…',left.map(x=>x.name).concat(k?['Enough']:[]),0);if(t>=left.length)break;left[t].pos--;log(`Atras si ${left[t].name}!`);left.splice(t,1);track(ps)}
   if(cfg.combo){await wait(.6);p.pos++;log(`${p.name}: Abante ako!`)}}
  if(p.pos>=cfg.goal){done.push(p);if(done.length==1)award(p,10000);log(`${p.name} reaches the Yellow Line first. Sayaw!`);beep(523,659,784,1047)}
  track(ps);await wait(.5)}
 document.body.classList.remove('race');
 return done.concat(ps.filter(p=>!done.includes(p)).sort((a,b)=>b.pos-a.pos)).slice(0,need)}
async function knockout(fin){
 let alive=[...fin],turn=0;await announce('Knock-Out','One survives');
 while(alive.length>1){
  board(rail(alive));const lead=alive.includes(defender)?defender:alive[0],sets=mix(Object.keys(LISTS)).slice(0,3);
  const cat=sets[await choose(lead,'Knock-Out: choose a word set.',sets,0)],list=LISTS[cat].split(','),used=[],target=Math.min(12,list.length);
  if(!lead.bot){show(`<h2>${cat}</h2><p>Thinking time</p><div id="time">20</div>`);for(let s=19;s>=0;s--){await tick();$('#time').textContent=s}}
  turn=alive.indexOf(lead);
  while(alive.length>1&&used.length<target){
   const p=alive[turn%alive.length];await ready(p,`${cat}: your turn.`);
   const v=norm(await type(p,card('Knock-Out',cat,`${used.length} of ${target} answered`)+used.map(u=>`<span class="chip">${u}</span>`).join(''),10,Math.random()<.55+p.skill*.4?R(list.filter(x=>!used.includes(x))):''));
   const hit=list.find(x=>norm(x)==v);
   flash(!!hit&&!used.includes(hit));if(hit&&!used.includes(hit)){used.push(hit);turn++;log(`${p.name}: ${hit}`);if(used.length==target)award(p,30000)}
   else{alive.splice(turn%alive.length,1);award(p,alive.length==2?10000:20000);log(`${p.name} is knocked out`)}}}
 award(alive[0],50000);return alive[0]}
function blurt(p,cat,set){
 const all=LISTS[cat].split(',');
 if(p.bot){const a=set.filter(()=>Math.random()<.6+p.skill*.38).map(l=>R(all.filter(x=>x[0]==l)));show(card('Jackpot',cat,'60 seconds')+a.map(x=>`<span class="chip">${x}</span>`).join(''));return wait(2).then(()=>a)}
 return new Promise(r=>{let s=60;const a=[];show(card('Jackpot',cat,set.join(' ').toUpperCase())+'<div id="time">60</div><input id="a" autocomplete="off" aria-label="Answer" placeholder="Type, then Enter"> <button id="add">Add</button> <button id="done">Done</button><div id="said"></div>');
  const end=()=>{clearInterval(t);r(a)},t=setInterval(()=>{if(paused)return;$('#time').textContent=--s;if(s<=0){if($('#a').value)a.push($('#a').value);end()}},1000);
  const add=()=>{const v=$('#a').value.trim();if(v){a.push(v);$('#said').insertAdjacentHTML('beforeend',`<span class="chip">${esc(v)}</span>`)}$('#a').value='';$('#a').focus()};
  $('#add').onclick=add;$('#done').onclick=()=>{add();end()};$('#a').onkeydown=e=>{if(e.key=='Enter')add()};$('#a').focus()})}
async function jackpot(p){
 await announce('Jackpot Round','₱'+cfg.jackpot.toLocaleString()+' for '+esc(p.name));board(`<div class="big">₱${cfg.jackpot.toLocaleString()}</div>`+rail([p]));
 const cats=Object.keys(LISTS),fits=ls=>cats.filter(c=>ls.every(l=>LISTS[c].split(',').some(x=>x[0]==l)));
 const set=[],open=()=>mix([...'abcdefghijklmnoprstvw'].filter(l=>!set.includes(l)&&fits([...set,l]).length));
 const tiles=()=>`<div class="slots">${[0,1,2,3,4,5].map(i=>`<i>${(set[i]||'?').toUpperCase()}</i>`).join('')}</div>`;
 while(set.length<3)set.push(open()[0]);
 await ready(p,'These three letters are yours to start.'+tiles());
 while(set.length<6){const o=open().slice(0,8);const c=await choose(p,tiles()+'Pick a hidden letter card.',o.map(()=>'?'),Math.random()*o.length|0);set.push(o[c])}
 await ready(p,'Your six letters are set. Shuffle the category.'+tiles());
 const cat=R(fits(set));await spin(cat,set[0]);
 await ready(p,card('Jackpot',cat,'Name one for each letter in 60 seconds')+tiles());
 const said=await blurt(p,cat,set),all=LISTS[cat].split(','),right=[],rows=[];
 for(const l of set){const mine=said.filter(v=>norm(v)[0]==l),hit=mine.find(v=>all.some(x=>norm(x)==norm(v)));
  if(hit)right.push(l);
  rows.push(`<p class="row ${hit?'good':'poor'}"><b>${l.toUpperCase()}</b> ${esc(hit||mine[0]||'no answer')} ${hit?'✓':'✗'}</p>`);
  show(`<h2>Checking: ${cat}</h2>`+rows.join(''));beep(hit?880:180);await wait()}
 await ready(p,rows.join('')+'Time to open the envelope.');
 const won=right.length==6;let msg;
 if(won){award(p,cfg.jackpot);stats.jackpots++;msg='JACKPOT! Plus the prize showcase';beep(523,659,784,1047,784,1047)}
 else{const l=R([...'gameknb']),extra=right.includes(l);if(extra)award(p,cfg.bonus);msg=`${right.length} of 6. Envelope letter ${l.toUpperCase()}: ${extra?'bonus won':'no bonus'}`}
 log(msg);flash(won);
 const out=`<div class="env"><h2>${msg}</h2><p>${esc(p.name)} takes home</p><div class="big">₱${p.money.toLocaleString()}</div></div>`;
 if(p.bot){show(out);await wait(3)}else await choose(p,out,['Continue']);
 return won}
let used=new Set();
function cast(){
 const need=defender?10:11,others=players.filter(p=>p!=defender);
 const pick=mix(others.filter(p=>!used.has(p))).slice(0,need);
 if(pick.length<need){used=new Set();pick.push(...mix(others.filter(p=>!pick.includes(p))).slice(0,need-pick.length))}
 pick.forEach(p=>used.add(p));return pick}
async function playEpisode(){
 episode++;log(`— Episode ${episode} —`);
 const d=defender,pool=cast();board(rail(d?[d,...pool]:pool));
 await announce('Pilipinas, game ka na ba?','Episode '+episode+(d?', defending winner: '+esc(d.name):''));
 const five=await elimination(mix(pool));if(cfg.seed)five.forEach(p=>award(p,cfg.seed));
 const top=await line(five);
 const champ=await knockout(defender?[defender,...top]:top);
 if(d&&champ!=d){log(`${d.name} takes home ${peso(d.money)}`);await announce(esc(d.name),'Takes home '+peso(d.money))}
 champ.wins++;if(champ==defender)champ.defenses++;champ.tries++;const won=await jackpot(champ);if(won){champ.jackpots++;beep(784,988,1175,1568)}
 if(cfg.mode!='sim')try{localStorage.setItem('aa-hall',JSON.stringify([{n:champ.name,w:won,d:new Date().toLocaleDateString()},...hall()].slice(0,30)))}catch(e){}
 defender=won?null:champ}
async function run(){
 $('#log').innerHTML='';
 do{await playEpisode()}while(cfg.mode=='sim'&&episode<cfg.episodes);
 if(cfg.mode!='sim')try{localStorage.setItem('aa-def',defender?.name||'')}catch(e){}
 const rank=[...players].sort((a,b)=>b.money-a.money);
 show(`<h2>After episode ${episode}</h2><p>Jackpots won: ${stats.jackpots}. Defending winner: ${esc(defender?.name||'none')}</p>`+rank.map(p=>`<div>${esc(p.name)}: ${peso(p.money)} (Knock-Out wins ${p.wins}, defenses ${p.defenses}, jackpots ${p.jackpots}/${p.tries})</div>`).join('')+(cfg.mode=='sim'?'':'<button id="next">Next episode</button>')+'<button onclick="location.reload()">Main menu</button>');
 if($('#next'))$('#next').onclick=run}
function menu(){board('<div class="big">Atras-Abante</div>');show('<h2>Choose a mode</h2><button data-m="friends">Play with friends</button><button data-m="bots">Play against bots</button><button data-m="sim">Auto simulation</button><button id="hall">Champion Hall</button>');
 $('#hall').onclick=()=>{show('<h2>Champion Hall</h2>'+(hall().map(h=>`<p>${esc(h.n)}: ${h.w?'won the jackpot':'Knock-Out champion'} (${esc(h.d)})</p>`).join('')||'<p>No champions yet. Play an episode to add one.</p>')+'<button onclick="location.reload()">Back</button>')};
 $('#stage').querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>setup(b.dataset.m))}
function setup(mode){
 const bots='Aling Nena,Mang Jun,Tess,Bong,Liza,Dodong,Marites,Kiko,Joy,Ramon';
 const def={friends:'Player 1\nPlayer 2\nPlayer 3\nPlayer 4\nPlayer 5',bots:'You',sim:bots.split(',').map(n=>n+':60').join('\n')}[mode];
 let saved='';try{saved=localStorage.getItem('aa-q')||''}catch(e){}
 show(`<h2>Setup</h2><label>${mode=='sim'?'Contestants, one per line as name:skill (20–95)':mode=='bots'?'Your name':'Names, one per line (3 or more; 11 play per episode)'}<textarea id="names">${def}</textarea></label>
 ${mode=='bots'?'<label>Bot difficulty <select id="diff"><option value=".4">Easy</option><option value=".6" selected>Normal</option><option value=".8">Hard</option><option value=".93">Expert</option></select></label>':''}
 ${mode=='sim'?'<label>Episodes <input id="eps" type="number" value="3" min="1" max="100"></label><label>Speed <select id="spd"><option value="900">Watch</option><option value="150">Fast</option><option value="0">Instant</option></select></label>':''}
 ${mode=='friends'?'<label><input id="fill" type="checkbox"> Fill empty seats with bots (10 contestants)</label>':''}
 <label><input id="steal" type="checkbox"> Reopen the buzzer after a wrong answer (Atras-Abante)</label>
 ${mode!='sim'?'<label><input id="sure" type="checkbox"> Confirm typed answers with “Sure na!”</label>':''}
 <label>Prize for each elimination qualifier ₱ <input id="seed" type="number" value="5000" min="0"></label>
 <label>Steps to the Yellow Line <input id="goal" type="number" value="4"></label><label>Atras powers each <input id="ch" type="number" value="2"></label>
 <label>Atras-Abante question format <select id="nc"><option value="mixed">Mixed</option><option value="0">Open recall</option><option value="2">2 choices</option><option value="3">3 choices</option><option value="4">4 choices</option></select></label>
 <label><input id="suf" type="checkbox"> Add ending-letter prompts in elimination</label><label><input id="combo" type="checkbox"> Atras also moves you forward (Atras first, then Abante)</label>
 ${mode!='sim'?'<label><input id="keep" type="checkbox" checked> Bring back the last defending winner (same name)</label>':''}
 ${mode!='sim'?'<label><input id="buzz" type="checkbox"> Swipe-to-buzz podium</label>':''}
 <label><input id="homecard" type="checkbox"> Show the home viewer sweepstakes card</label>
 <label>Jackpot ₱ <input id="jp" type="number" value="1000000"></label><label>Bonus prize ₱ <input id="bp" type="number" value="50000"></label>
 <label>Extra questions, one per line: Category|Question|Answer|Wrong choice<textarea id="extra">${esc(saved)}</textarea></label><button id="go">Start</button><button onclick="location.reload()">Back</button>`);
 $('#go').onclick=()=>{
  const mk=(name,bot,skill)=>({name,bot,skill,money:0,wins:0,defenses:0,tries:0,jackpots:0,style:R(['Aggressive','Defensive','Balanced','Random'])});
  let rows=$('#names').value.split('\n').map(s=>s.trim()).filter(Boolean);
  if(mode=='bots')players=[mk(rows[0]||'You',false,0),...bots.split(',').slice(0,9).map(n=>mk(n,true,+$('#diff').value))];
  else players=rows.map(r=>{const[n,s]=r.split(':');return mk(n,mode=='sim',Math.min(95,Math.max(20,+s||60))/100)});
  if($('#fill')?.checked)players.push(...bots.split(',').slice(0,Math.max(0,10-players.length)).map(n=>mk(n,true,.6)));
  if(players.length<3)return alert('Add at least 3 players.');
  const ex=$('#extra').value;try{localStorage.setItem('aa-q',ex)}catch(e){}
  bank=(QUESTIONS+'\n'+ex).split('\n').map(l=>l.split('|').map(s=>s.trim())).filter(a=>a.length==4&&a.every(Boolean)).map(([c,q,a,w])=>({c:esc(c),q:esc(q),a:a.split('/')[0],al:a.split('/'),w}));
  cfg={mode,buzz:$('#buzz')?.checked,home:$('#homecard').checked,goal:Math.max(2,Math.min(8,+$('#goal').value||4)),charges:Math.max(0,Math.min(5,+$('#ch').value||0)),fmt:$('#nc').value,suffix:$('#suf').checked,combo:$('#combo').checked,steal:$('#steal').checked,sure:$('#sure')?.checked,seed:+$('#seed').value||0,jackpot:+$('#jp').value,bonus:+$('#bp').value,episodes:+($('#eps')?.value||1),speed:+($('#spd')?.value??900)};
  deck=[];edeck=[];used=new Set();defender=null;
  if(mode!='sim'&&$('#keep').checked)try{defender=players.find(p=>p.name==localStorage.getItem('aa-def'))||null}catch(e){}
  episode=0;stats={jackpots:0};run()}}
$('#mute').onclick=()=>{mute=!mute;$('#mute').textContent=mute?'Sound off':'Sound on'};
$('#pause').onclick=()=>{paused=!paused;if(paused)since=Date.now();else pausedMs+=Date.now()-since;$('#pause').textContent=paused?'Resume':'Commercial break';document.body.classList.toggle('paused',paused)};
document.addEventListener('keydown',e=>{if(paused||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;const k=e.key.toLowerCase(),i='abcd'.includes(k)?'abcd'.indexOf(k):+k-1;document.querySelectorAll('.tiles button,.buzzers button')[i]?.click()});
$('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.();
$('#home').onclick=()=>location.reload();
menu();

// Show theme/logo.png in the header if you add one
const logo=new Image();logo.alt='Game logo';logo.onload=()=>$('header h1')?.replaceChildren(logo);logo.src='theme/logo.png';
