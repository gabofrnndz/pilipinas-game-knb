const $=s=>document.querySelector(s),R=a=>a[Math.random()*a.length|0],mix=a=>a.map(v=>[Math.random(),v]).sort((x,y)=>x[0]-y[0]).map(v=>v[1]);
const norm=s=>s.toLowerCase().replace(/[^a-z]/g,''),esc=s=>String(s).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';'),peso=n=>'₱'+n.toLocaleString();
let cfg,players,defender,episode,bank=[],deck=[],stats;
const wait=(f=1)=>new Promise(r=>setTimeout(r,cfg.speed*f));
function show(h){$('#stage').innerHTML=h}
function log(t){$('#log').insertAdjacentHTML('afterbegin',`<li>${esc(t)}</li>`)}
function award(p,n){p.money+=n;log(`${p.name} wins ${peso(n)}`)}
function question(){if(!deck.length)deck=mix(bank);return deck.pop()}
// Buttons for humans, automatic pick for bots
async function choose(p,title,opts,bot){
 if(p.bot){show(`<h2>${esc(p.name)}</h2><p>${title}</p>`);await wait();return bot}
 return new Promise(r=>{show(`<h2>${esc(p.name)}</h2><p>${title}</p>`+opts.map((o,i)=>`<button data-i="${i}">${esc(o)}</button>`).join(''));
  $('#stage').querySelectorAll('button').forEach(b=>b.onclick=()=>r(+b.dataset.i))})}
// Typed answer with a timer
async function type(p,title,sec,botText){
 if(p.bot){show(`<h2>${esc(p.name)}</h2><p>${title}</p>`);await wait();show(`<h2>${esc(p.name)}</h2><p>${title}</p><p>“${esc(botText||'Pass')}”</p>`);await wait(.6);return botText}
 return new Promise(r=>{show(`<h2>${esc(p.name)}</h2><p>${title}</p><div id="time">${sec}</div><input id="a" autocomplete="off" aria-label="Answer"> <button id="ok">Answer</button>`);
  const done=v=>{clearInterval(t);r(v)},t=setInterval(()=>{$('#time').textContent=--sec;if(sec<=0)done('')},1000);
  $('#ok').onclick=()=>done($('#a').value);$('#a').onkeydown=e=>{if(e.key=='Enter')done($('#a').value)};$('#a').focus()})}
const ready=(p,t)=>p.bot?wait():choose(p,t,['Game na!']);
async function elimination(pool){
 if(pool.length<=5)return pool;
 const win=[];let queue=[...pool],out=[];
 while(win.length<5){
  board(`<p>Qualified: ${win.length}/5</p>`+pool.map(x=>`<span class="chip ${win.includes(x)?'in':''}">${esc(x.name)}</span>`).join(''));
  if(!queue.length){queue=out;out=[]}
  const p=queue.shift(),c=R(Object.keys(LISTS)),l=R(LISTS[c].split(','))[0],ans=LISTS[c].split(',').filter(x=>x[0]==l);
  const ask=`Name one: <b>${c}</b><br>Starts with <b>${l.toUpperCase()}</b>`,hit=v=>ans.some(x=>norm(x)==norm(v));
  await ready(p,'Elimination round. Your turn is next.');
  const a=hit(await type(p,ask,10,Math.random()<p.skill?R(ans):''));flash(a);if(a){win.push(p);log(`${p.name} advances`);continue}
  out.push(p);log(`${p.name} misses`);
  const s=queue[0];if(!s)continue;
  await ready(s,'Steal it!');
  if(hit(await type(s,ask,7,Math.random()<s.skill?R(ans):''))){queue.shift();win.push(s);log(`${s.name} steals and advances`)}}
 return win}
function board(h){const b=$('#board');b.dataset.k='';b.innerHTML=h}
let actx,mute=false;
function beep(...f){if(mute||!cfg.speed)return;try{actx||=new AudioContext();f.forEach((h,i)=>{const o=actx.createOscillator(),g=actx.createGain(),t=actx.currentTime+i*.13;o.frequency.value=h;g.gain.setValueAtTime(.12,t);g.gain.exponentialRampToValueAtTime(.001,t+.12);o.connect(g).connect(actx.destination);o.start(t);o.stop(t+.13)})}catch(e){}}
const hall=()=>{try{return JSON.parse(localStorage.getItem('aa-hall'))||[]}catch(e){return[]}};
function flash(ok){ok?beep(660,880):beep(220,150);const c=$('#stage').classList;c.remove('yes','no');void $('#stage').offsetWidth;c.add(ok?'yes':'no')}
function track(ps){const b=$('#board'),key=ps.map(p=>p.name).join();
 if(b.dataset.k!==key){b.innerHTML='<div class="marks"><i>Start</i><i>1</i><i>2</i><i>3</i><i>Yellow Line</i></div>'+ps.map((p,i)=>`<div class="lane"><b>${players.indexOf(p)+1}. ${esc(p.name)} <small id="i${i}"></small></b><div class="run"><span id="t${i}">${players.indexOf(p)+1}</span></div></div>`).join('');b.dataset.k=key}
 ps.forEach((p,i)=>{const t=$('#t'+i);t.style.left=p.pos*21+'%';t.className=p.pos>=4?'won':'';$('#i'+i).textContent=`Atras ×${p.atras}, step ${p.pos}/4`})}
async function line(ps){
 ps.forEach(p=>{p.pos=0;p.atras=2});const done=[],need=Math.min(defender?2:3,ps.length);track(ps);
 for(let n=0;done.length<need&&n<200;n++){
  const p=ps[n%ps.length];if(done.includes(p))continue;
  const q=question(),o=mix([q.a,q.w]);await ready(p,'Atras-Abante round. Your turn.');
  const c=await choose(p,`${q.c}: ${q.q}`,o,o.indexOf(Math.random()<p.skill?q.a:q.w));
  flash(o[c]==q.a);if(o[c]!=q.a){log(`${p.name} misses`);continue}
  const foes=mix(ps.filter(x=>x!=p&&!done.includes(x)&&x.pos>0)).sort((a,b)=>b.pos-a.pos);
  let m=0;if(p.atras&&foes.length)m=await choose(p,'Correct! Choose your move.',['Abante ako!',`Atras! (${p.atras} left)`],Math.random()<({Aggressive:.8,Defensive:.15,Balanced:.45,Random:Math.random()}[p.style]||0)&&p.pos<3?1:0);
  if(!m){p.pos++;log(`${p.name}: Abante ako!`)}else{
   p.atras--;track(ps);let left=[...foes];
   for(let k=0;k<2&&left.length;k++){const t=await choose(p,'Atras si…',left.map(x=>x.name).concat(k?['Enough']:[]),0);if(t>=left.length)break;left[t].pos--;log(`Atras si ${left[t].name}!`);left.splice(t,1)}}
  if(p.pos>=4){done.push(p);if(done.length==1)award(p,10000);log(`${p.name} reaches the Yellow Line first. Sayaw!`);beep(523,659,784,1047)}
  track(ps);await wait(.5)}
 return done.concat(ps.filter(p=>!done.includes(p)).sort((a,b)=>b.pos-a.pos)).slice(0,need)}
async function knockout(fin){
 let alive=[...fin],turn=0;
 while(alive.length>1){
  board('<p>Knock-Out: '+alive.map(x=>`<span class="chip in">${esc(x.name)}</span>`).join('')+'</p>');const lead=alive.includes(defender)?defender:alive[0],sets=mix(Object.keys(LISTS)).slice(0,3);
  const cat=sets[await choose(lead,'Knock-Out: choose a word set.',sets,0)],list=LISTS[cat].split(','),used=[],target=Math.min(12,list.length);
  if(!lead.bot){show(`<h2>${cat}</h2><p>Thinking time</p><div id="time">20</div>`);for(let s=19;s>=0;s--){await new Promise(r=>setTimeout(r,1000));$('#time').textContent=s}}
  turn=alive.indexOf(lead);
  while(alive.length>1&&used.length<target){
   const p=alive[turn%alive.length];await ready(p,`${cat}: your turn.`);
   const v=norm(await type(p,`${cat} (${used.length}/${target})<br>Used: ${used.join(', ')||'none'}`,10,Math.random()<.55+p.skill*.4?R(list.filter(x=>!used.includes(x))):''));
   const hit=list.find(x=>norm(x)==v);
   flash(!!hit&&!used.includes(hit));if(hit&&!used.includes(hit)){used.push(hit);turn++;log(`${p.name}: ${hit}`);if(used.length==target)award(p,30000)}
   else{alive.splice(turn%alive.length,1);award(p,alive.length==2?10000:20000);log(`${p.name} is knocked out`)}}}
 award(alive[0],50000);return alive[0]}
async function jackpot(p){
 const cats=Object.keys(LISTS),has=l=>cats.filter(c=>LISTS[c].split(',').some(x=>x[0]==l));
 const abc=mix([...'abcdeghklmprst']),host=abc.splice(0,3),own=[];
 await ready(p,`₱1,000,000 Jackpot Round. Study the categories:<br><b>${cats.join(' · ')}</b>`);
 if(!p.bot){for(let s=10;s;s--){show(`<h2>${cats.join(' · ')}</h2><div id="time">${s}</div>`);await new Promise(r=>setTimeout(r,1000))}}
 while(own.length<3){const o=abc.filter(l=>!own.includes(l));own.push(o[await choose(p,`Host letters: ${host.join(' ').toUpperCase()}. Choose letter ${own.length+1} of 3.`,o.map(x=>x.toUpperCase()),Math.random()*o.length|0)])}
 const items=host.concat(own).map(l=>({l,c:R(has(l))})),right=[];let end=Date.now()+60000;
 for(const it of items){const left=Math.ceil((end-Date.now())/1000);if(left<=0)break;
  const ans=LISTS[it.c].split(',').filter(x=>x[0]==it.l);
  const v=norm(await type(p,`${it.c} starting with <b>${it.l.toUpperCase()}</b> (${right.length}/6 correct)`,left,Math.random()<.6+p.skill*.38?R(ans):''));
  it.v=v;it.ok=ans.some(x=>norm(x)==v);flash(it.ok);if(it.ok)right.push(it)}
 const audit='<h2>Answer check</h2>'+items.map(i=>`<p>${i.ok?'✓':'✗'} ${i.l.toUpperCase()}, ${i.c}: ${esc(i.v||'no answer')}${i.ok?'':' (e.g. '+LISTS[i.c].split(',').find(x=>x[0]==i.l)+')'}</p>`).join('');
 if(p.bot){show(audit);await wait(2)}else await choose(p,audit,['Continue']);
 if(right.length==6){award(p,cfg.jackpot);log(`JACKPOT! ${p.name} got all six`);stats.jackpots++;beep(523,659,784,1047,784,1047);return true}
 const o=[...'gameknb'];
 const l=o[await choose(p,`${right.length}/6. Draw a bonus letter.`,o.map(x=>'Envelope '+x.toUpperCase()),Math.random()*7|0)];
 log(`Bonus letter: ${l.toUpperCase()}`);if(right.some(x=>x.l==l))award(p,cfg.bonus);return false}
async function playEpisode(){
 episode++;log(`— Episode ${episode} —`);board('');
 const pool=mix(players.filter(p=>p!=defender));
 await ready(pool[0],'Pilipinas, game ka na ba?');log('Game na!');
 const top=await line(await elimination(pool));
 const champ=await knockout(defender?[defender,...top]:top);
 champ.wins++;if(champ==defender)champ.defenses++;champ.tries++;const won=await jackpot(champ);if(won)champ.jackpots++;if(cfg.mode!='sim')try{localStorage.setItem('aa-hall',JSON.stringify([{n:champ.name,w:won,d:new Date().toLocaleDateString()},...hall()].slice(0,30)))}catch(e){}
 defender=won?null:champ}
async function run(){
 $('#log').innerHTML='';
 do{await playEpisode()}while(cfg.mode=='sim'&&episode<cfg.episodes);
 const rank=[...players].sort((a,b)=>b.money-a.money);
 show(`<h2>After episode ${episode}</h2><p>Jackpots won: ${stats.jackpots}. Defending winner: ${esc(defender?.name||'none')}</p>`+rank.map(p=>`<div>${esc(p.name)}: ${peso(p.money)} (Knock-Out wins ${p.wins}, defenses ${p.defenses}, jackpots ${p.jackpots}/${p.tries})</div>`).join('')+(cfg.mode=='sim'?'':'<button id="next">Next episode</button>')+'<button onclick="location.reload()">Main menu</button>');
 if($('#next'))$('#next').onclick=run}
function menu(){show('<h2>Choose a mode</h2><button data-m="friends">Play with friends</button><button data-m="bots">Play against bots</button><button data-m="sim">Auto simulation</button><button id="hall">Champion Hall</button>');
 $('#hall').onclick=()=>{show('<h2>Champion Hall</h2>'+(hall().map(h=>`<p>${esc(h.n)}: ${h.w?'won the jackpot':'Knock-Out champion'} (${esc(h.d)})</p>`).join('')||'<p>No champions yet. Play an episode to add one.</p>')+'<button onclick="location.reload()">Back</button>')};
 $('#stage').querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>setup(b.dataset.m))}
function setup(mode){
 const bots='Aling Nena,Mang Jun,Tess,Bong,Liza,Dodong,Marites,Kiko,Joy,Ramon';
 const def={friends:'Player 1\nPlayer 2\nPlayer 3\nPlayer 4\nPlayer 5',bots:'You',sim:bots.split(',').map(n=>n+':60').join('\n')}[mode];
 let saved='';try{saved=localStorage.getItem('aa-q')||''}catch(e){}
 show(`<h2>Setup</h2><label>${mode=='sim'?'Contestants, one per line as name:skill (20–95)':mode=='bots'?'Your name':'Names, one per line (3–11)'}<textarea id="names">${def}</textarea></label>
 ${mode=='bots'?'<label>Bot difficulty <select id="diff"><option value=".4">Easy</option><option value=".6" selected>Normal</option><option value=".8">Hard</option><option value=".93">Expert</option></select></label>':''}
 ${mode=='sim'?'<label>Episodes <input id="eps" type="number" value="3" min="1" max="100"></label><label>Speed <select id="spd"><option value="900">Watch</option><option value="150">Fast</option><option value="0">Instant</option></select></label>':''}
 ${mode=='friends'?'<label><input id="fill" type="checkbox"> Fill empty seats with bots (10 contestants)</label>':''}
 <label>Jackpot ₱ <input id="jp" type="number" value="1000000"></label><label>Bonus prize ₱ <input id="bp" type="number" value="50000"></label>
 <label>Extra questions, one per line: Category|Question|Answer|Wrong choice<textarea id="extra">${esc(saved)}</textarea></label><button id="go">Start</button><button onclick="location.reload()">Back</button>`);
 $('#go').onclick=()=>{
  const mk=(name,bot,skill)=>({name,bot,skill,money:0,wins:0,defenses:0,tries:0,jackpots:0,style:R(['Aggressive','Defensive','Balanced','Random'])});
  let rows=$('#names').value.split('\n').map(s=>s.trim()).filter(Boolean).slice(0,11);
  if(mode=='bots')players=[mk(rows[0]||'You',false,0),...bots.split(',').slice(0,9).map(n=>mk(n,true,+$('#diff').value))];
  else players=rows.map(r=>{const[n,s]=r.split(':');return mk(n,mode=='sim',Math.min(95,Math.max(20,+s||60))/100)});
  if($('#fill')?.checked)players.push(...bots.split(',').slice(0,Math.max(0,10-players.length)).map(n=>mk(n,true,.6)));
  if(players.length<3)return alert('Add at least 3 players.');
  const ex=$('#extra').value;try{localStorage.setItem('aa-q',ex)}catch(e){}
  bank=(QUESTIONS+'\n'+ex).split('\n').map(l=>l.split('|').map(s=>s.trim())).filter(a=>a.length==4&&a.every(Boolean)).map(([c,q,a,w])=>({c:esc(c),q:esc(q),a,w}));
  cfg={mode,jackpot:+$('#jp').value,bonus:+$('#bp').value,episodes:+($('#eps')?.value||1),speed:+($('#spd')?.value??900)};
  deck=[];defender=null;episode=0;stats={jackpots:0};run()}}
$('#mute').onclick=()=>{mute=!mute;$('#mute').textContent=mute?'Sound off':'Sound on'};
$('#home').onclick=()=>location.reload();
menu();
