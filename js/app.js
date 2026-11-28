// Image paths (swap a file in assets/img, keep the name)
const IMG={
  yard:'assets/img/yard.jpg',
  basket:'assets/img/basket.jpg',
  badm:'assets/img/badm.jpg',
  tt:'assets/img/tt.jpg',
  carrom:'assets/img/carrom.jpg',
  chess:'assets/img/chess.jpg',
  ps5:'assets/img/ps5.jpg',
  logo:'assets/img/logo.png'
};
document.querySelectorAll('[data-img]').forEach(i=>i.src=IMG[i.dataset.img]);

// ---------- Config ----------
const CLOSED_DAYS=[5,6];               // 0=Sun … 5=Fri, 6=Sat
const HOURS=[9,10,11,12,13,14,15,16];  // last slot ends at 5 pm
const MAX_PER_DAY=2;
const REG_RE=/^\d{8}$/;
const ADMIN={user:'admin',pass:'uap-admin'}; // CHANGE THIS before sharing. Log in with these on the My bookings button.                // 8-digit registration number
const DEPTS=['CSE','EEE','Civil','Architecture','BBA','English','Law','Pharmacy','Other'];
const RES=[
 {id:'court',zone:'yard',name:'Multi-sport court',sports:['Futsal','Basketball','Badminton'],note:'One court shared by all three sports. Booking one blocks the others.',wide:1,
  imgs:{Futsal:['yard','center'],Basketball:['basket','center'],Badminton:['badm','center']}},
 {id:'tt',zone:'indoor',name:'Table tennis',note:'Rackets and balls at the desk.',img:'tt'},
 {id:'carrom',zone:'indoor',name:'Carrom',note:'Board and strikers provided.',img:'carrom'},
 {id:'chess',zone:'indoor',name:'Chess',note:'Boards and clocks provided.',img:'chess',pos:'50% 82%'},
 {id:'ludo',zone:'indoor',name:'Ludo',note:'Up to 4 players.'},
 {id:'ps5',zone:'indoor',name:'PS5',note:'Controllers at the desk. Up to 4 players.',img:'ps5'}
];

// ---------- State ----------
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
let zone='yard',date=null,sel={res:null,hs:[]},sport='Futsal',B=[];
try{B=JSON.parse(localStorage.getItem('uap-bookings')||'[]')}catch(e){}
const save=()=>{try{localStorage.setItem('uap-bookings',JSON.stringify(B))}catch(e){}};
const ymd=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const fmt=h=>(h%12||12)+(h<12?' am':' pm'),rng=h=>fmt(h)+' – '+fmt(h+1);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
// Demo only: some slots look already taken
const seeded=(r,d,h)=>{let n=h*7+RES.findIndex(x=>x.id===r)*13;for(const c of d)n+=c.charCodeAt(0);return n%6===0};
const taken=(r,d,h)=>seeded(r,d,h)||B.some(b=>b.res===r&&b.date===d&&b.h===h&&b.status!=='cancelled');
const past=(d,h)=>d===ymd(new Date())&&h<=new Date().getHours();

// ---------- Dates (Sunday to Thursday only) ----------
const days=[];for(let i=0;days.length<7;i++){const d=new Date();d.setDate(d.getDate()+i);if(!CLOSED_DAYS.includes(d.getDay()))days.push(d)}
date=ymd(days[0]);
function renderDates(){$('#dates').innerHTML=days.map(d=>`<button data-d="${ymd(d)}" aria-pressed="${ymd(d)===date}">${ymd(d)===ymd(new Date())?'Today':d.toLocaleDateString('en',{weekday:'short'})}<b>${d.getDate()}</b>${d.toLocaleDateString('en',{month:'short'})}</button>`).join('')}

// ---------- Cards ----------
function renderGrid(){
 $('#grid').innerHTML=RES.filter(r=>r.zone===zone).map(r=>{
  const chips=r.sports?`<div class="chips" role="group" aria-label="Sport">${r.sports.map(s=>`<button data-sport="${s}" aria-pressed="${s===sport}">${s}</button>`).join('')}</div>`:'';
  const slots=HOURS.map(h=>{const p=past(date,h),off=p||taken(r.id,date,h),on=sel.res===r.id&&sel.hs.includes(h);
   return `<button class="slot" data-r="${r.id}" data-h="${h}" aria-pressed="${on}" ${off?'disabled':''}>${rng(h)}<em>${off?(p?'passed':'booked'):'free'}</em></button>`}).join('');
  const [k,pos]=r.imgs?r.imgs[sport]:[r.img,r.pos||'center'];
  const media=k?`<img src="${IMG[k]}" alt="${r.sports?sport:r.name} at UAP" style="object-position:${pos}">`:`<div class="ludo" aria-hidden="true"><i></i><i></i><i></i><i></i></div>`;
  return `<article class="card${r.wide?' wide':''}"><div class="media">${media}</div><div class="body"><h3>${r.name}</h3><small>${r.note}</small>${chips}<div class="slots">${slots}</div></div></article>`}).join('');
 renderBar();
}
function renderBar(){
 const r=RES.find(x=>x.id===sel.res);
 if(!r||!sel.hs.length){$('#bar').classList.remove('on');return}
 const hs=[...sel.hs].sort((a,b)=>a-b);
 $('#barTxt').innerHTML=`<b>${r.sports?sport:r.name}</b> · ${fmt(hs[0])} – ${fmt(hs[hs.length-1]+1)}`;
 $('#bar').classList.add('on');
}

// ---------- Events ----------
document.addEventListener('click',e=>{
 const t=e.target.closest('button');if(!t)return;
 if(t.dataset.zone){zone=t.dataset.zone;sel={res:null,hs:[]};$$('.zones button').forEach(b=>b.setAttribute('aria-pressed',b===t));renderGrid()}
 else if(t.dataset.d){date=t.dataset.d;sel={res:null,hs:[]};renderDates();renderGrid()}
 else if(t.dataset.sport){sport=t.dataset.sport;renderGrid()}
 else if(t.classList.contains('slot')){
  const h=+t.dataset.h,r=t.dataset.r;
  if(sel.res!==r)sel={res:r,hs:[h]};
  else if(sel.hs.includes(h))sel.hs=sel.hs.filter(x=>x!==h);
  else{const n=[...sel.hs,h].sort((a,b)=>a-b);sel.hs=(n.length<=MAX_PER_DAY&&n[n.length-1]-n[0]===n.length-1)?n:[h]}
  renderGrid()}
 else if(t.id==='go'){if(!me())openAcct('login','Log in to book this slot.');else if(me().admin)openAcct('bookings');else openForm()}
 else if(t.dataset.cancel)cancelBk(t.dataset.cancel)
});
document.addEventListener('input',e=>{if(e.target.id==='rg')e.target.value=e.target.value.replace(/\D/g,'').slice(0,8)});

// ---------- Accounts (demo: saved in this browser only) ----------
let U=[],S=null,acctMode='login',acctMsg='',adminTab='bookings',pending=null;
try{U=JSON.parse(localStorage.getItem('uap-users')||'[]');S=localStorage.getItem('uap-session')}catch(e){}
const saveU=()=>{try{localStorage.setItem('uap-users',JSON.stringify(U))}catch(e){}};
const setS=v=>{S=v;try{v?localStorage.setItem('uap-session',v):localStorage.removeItem('uap-session')}catch(e){}};
const me=()=>S==='@admin'?{admin:1,name:'Admin'}:(U.find(u=>u.reg===S)||null);
async function hash(s){try{const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('uap:'+s));return[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}catch(e){return'p:'+btoa(s)}}
const key=b=>b.date+String(b.h).padStart(2,'0');
const nowKey=()=>ymd(new Date())+String(new Date().getHours()).padStart(2,'0');
const live=b=>b.status!=='cancelled', upcoming=b=>live(b)&&key(b)>=nowKey();
const where=b=>(RES.find(r=>r.id===b.res)||{}).zone==='indoor'?'Indoor games room':'Front yard';
const stat=b=>!live(b)?`Cancelled${b.cancelledBy==='admin'?' by admin':''}`:upcoming(b)?'Booked':'Done';
const badge=b=>`<span class="badge${upcoming(b)?'':' x'}">${stat(b)}</span>`;
const $d=(iso)=>iso?new Date(iso).toLocaleString('en',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'}):'';
function refresh(){$('#acctBtn').textContent=me()&&me().admin?'Admin':'My bookings';renderGrid();if(!$('#acct').hidden)renderAcct();if($('#adm').open)admBody()}
function openAcct(mode,msg){acctMode=mode;acctMsg=msg||'';$('#acct').hidden=false;$('#acctBtn').setAttribute('aria-expanded','true');renderAcct()}
function closeAcct(){$('#acct').hidden=true;$('#acctBtn').setAttribute('aria-expanded','false')}
function bkRow(b,adm){return `<div class="bk"><span><b>${esc(b.sport)}</b> · ${where(b)}<br>${b.date} · ${rng(b.h)}<small>${b.code} ${badge(b)}</small></span>${upcoming(b)?`<button data-cancel="${b.code+b.h}">Cancel</button>`:''}</div>`}
function renderAcct(){
 const u=me(),el=$('#acct'),m=acctMsg?`<p class="sub" style="margin:6px 0 0">${esc(acctMsg)}</p>`:'';
 if(!u&&acctMode==='signup'){
  el.innerHTML=`<h3>Create account</h3>${m}<form id="fSignup" novalidate>
  <label for="rn">Full name</label><input id="rn" autocomplete="name">
  <label for="rg">Registration no. (8 digits)</label><input id="rg" inputmode="numeric" maxlength="8" placeholder="e.g. 22101045">
  <div class="row"><div><label for="rd">Department</label><select id="rd">${DEPTS.map(d=>`<option>${d}</option>`).join('')}</select></div><div><label for="rp">Mobile</label><input id="rp" inputmode="tel" placeholder="01XXXXXXXXX"></div></div>
  <div class="row"><div><label for="rw">Password</label><input id="rw" type="password" autocomplete="new-password"></div><div><label for="rw2">Confirm</label><input id="rw2" type="password" autocomplete="new-password"></div></div>
  <div class="err" id="aerr" role="alert"></div><button class="btn" type="submit">Create account</button>
  <p class="sub" style="margin-top:12px">Have an account? <button type="button" class="link" data-act="login">Log in</button></p></form>`}
 else if(!u){
  el.innerHTML=`<h3>Log in</h3>${m||'<p class="sub" style="margin:6px 0 0">See and manage your bookings.</p>'}<form id="fLogin" novalidate>
  <label for="lid">Registration no.</label><input id="lid" inputmode="text" autocomplete="username" placeholder="8-digit registration no.">
  <label for="lpw">Password</label><input id="lpw" type="password" autocomplete="current-password">
  <div class="err" id="aerr" role="alert"></div><button class="btn" type="submit">Log in</button>
  <p class="sub" style="margin-top:12px">New here? <button type="button" class="link" data-act="signup">Create new account</button></p></form>`}
 else if(u.admin){
  el.innerHTML=`<div class="who"><h3>Admin</h3><button class="link" data-act="logout">Log out</button></div><p class="sub">${B.filter(live).length} active bookings · ${U.length} students</p><p style="margin-top:14px"><button class="btn" data-act="adm">Open admin panel</button></p>`}
 else{
  const mine=B.filter(b=>b.sid===u.reg),up=mine.filter(upcoming).sort((a,b)=>key(a)<key(b)?-1:1),old=mine.filter(b=>!upcoming(b)).sort((a,b)=>key(a)<key(b)?1:-1);
  el.innerHTML=`<div class="who"><div><h3>${esc(u.name)}</h3><p class="sub" style="margin:2px 0 0">${u.reg} · ${esc(u.dept)} · ${esc(u.phone)}</p></div><button class="link" data-act="logout">Log out</button></div>
  <div class="grp">Upcoming (${up.length})</div>${up.map(b=>bkRow(b)).join('')||'<p class="sub">Nothing booked. Pick a slot to get started.</p>'}
  <div class="grp">Previous bookings (${old.length})</div>${old.map(b=>bkRow(b)).join('')||'<p class="sub">No past bookings yet.</p>'}`}
}
function cancelBk(k){
 const by=me()&&me().admin?'admin':'student',rows=B.filter(b=>b.code+b.h===k&&live(b));if(!rows.length)return;
 if(!confirm(by==='admin'?'Cancel this booking for the student?':'Cancel this booking?'))return;
 rows.forEach(b=>{b.status='cancelled';b.cancelledBy=by;b.cancelledAt=new Date().toISOString()});save();refresh();
}
document.addEventListener('submit',async e=>{
 e.preventDefault();const id=e.target.id,v=x=>$('#'+x).value.trim(),err=m=>{$('#aerr').textContent=m};
 if(id==='fSignup'){
  const name=v('rn'),reg=v('rg'),ph=v('rp'),pw=$('#rw').value;
  if(name.length<3)return err('Enter your full name.');
  if(!REG_RE.test(reg))return err('Registration number must be exactly 8 digits.');
  if(!/^01[3-9]\d{8}$/.test(ph))return err('Enter an 11-digit mobile number starting with 01.');
  if(pw.length<6)return err('Password needs at least 6 characters.');
  if(pw!==$('#rw2').value)return err('Passwords do not match.');
  if(U.some(u=>u.reg===reg))return err('An account with this registration number already exists. Log in instead.');
  U.push({reg,name,dept:v('rd'),phone:ph,pw:await hash(pw),joined:new Date().toISOString()});saveU();setS(reg);afterLogin()}
 else if(id==='fLogin'){
  const i=v('lid'),pw=$('#lpw').value;
  if(i.toLowerCase()===ADMIN.user){if(pw!==ADMIN.pass)return err('Incorrect admin password.');setS('@admin')}
  else{const u=U.find(x=>x.reg===i);if(!u||u.pw!==await hash(pw))return err('Registration number or password is incorrect.');setS(u.reg)}
  afterLogin()}
 else if(id==='f'&&pending)submit(pending.r,pending.hs);
});
function afterLogin(){acctMsg='';if(sel.res&&!me().admin){closeAcct();refresh();openForm()}else refresh()}
document.addEventListener('click',e=>{
 const a=e.target.closest('[data-act]'),t=e.target.closest('button');
 if(t&&t.id==='acctBtn'){$('#acct').hidden?openAcct(me()?'bookings':'login'):closeAcct();return}
 if(!a){if(!e.composedPath().some(n=>n.id==='acct'||n.id==='go'))closeAcct();return}
 const act=a.dataset.act;
 if(act==='login'||act==='signup'){acctMode=act;acctMsg='';renderAcct()}
 else if(act==='logout'){setS(null);acctMode='login';acctMsg='';sel={res:null,hs:[]};if($('#adm').open)$('#adm').close();refresh()}
 else if(act==='adm'){closeAcct();openAdm()}
 else if(act==='tab'){adminTab=a.dataset.tab;openAdm()}
 else if(act==='csv')csv();
 else if(act==='admx')$('#adm').close();
});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeAcct()});

// ---------- Booking form ----------
function openForm(){
 const u=me(),r=RES.find(x=>x.id===sel.res),hs=[...sel.hs].sort((a,b)=>a-b);pending={r,hs};
 $('#dlg').innerHTML=`<form id="f" novalidate>
 <h3>Confirm your booking</h3>
 <p class="sub">${r.sports?sport:r.name} · ${new Date(date+'T00:00').toLocaleDateString('en',{weekday:'long',day:'numeric',month:'short'})} · ${fmt(hs[0])} – ${fmt(hs[hs.length-1]+1)}</p>
 <div class="bk"><span><b>${esc(u.name)}</b><small>${u.reg} · ${esc(u.dept)} · ${esc(u.phone)}</small></span></div>
 <label style="display:flex;gap:8px;align-items:flex-start;font-weight:600;margin-top:16px"><input type="checkbox" id="ck" style="width:20px;margin-top:3px"> I will carry my UAP ID card to the venue.</label>
 <div class="err" id="err" role="alert"></div>
 <div style="display:flex;gap:10px;margin-top:8px"><button class="btn" type="submit">Confirm booking</button><button class="btn alt" type="button" id="x">Cancel</button></div></form>`;
 $('#dlg').showModal();$('#x').onclick=()=>$('#dlg').close();
}
// Replace with a real lookup against the university database when a backend exists.
function submit(r,hs){
 const u=me(),err=m=>{$('#err').textContent=m};
 if(!u||u.admin)return err('Log in with a student account to book.');
 if(!$('#ck').checked)return err('Tick the box to confirm you will carry your ID card.');
 if(hs.some(h=>taken(r.id,date,h)))return err('That slot was just booked. Pick another.');
 const used=B.filter(b=>b.sid===u.reg&&b.date===date&&live(b)).length;
 if(used+hs.length>MAX_PER_DAY)return err(`The limit is ${MAX_PER_DAY} hours per student per day. You already have ${used}.`);
 const code='UAP-'+Math.random().toString(36).slice(2,6).toUpperCase(),at=new Date().toISOString();
 hs.forEach(h=>B.push({code,res:r.id,sport:r.sports?sport:r.name,date,h,sid:u.reg,name:u.name,phone:u.phone,dept:u.dept,createdAt:at,status:'active'}));
 save();sel={res:null,hs:[]};refresh();
 $('#dlg').innerHTML=`<div class="ticket"><h3>You’re booked, ${esc(u.name.split(' ')[0])}.</h3>
 <div class="code">${code}</div><p>${esc(r.sports?sport:r.name)} · ${date} · ${fmt(hs[0])} – ${fmt(hs[hs.length-1]+1)}</p>
 <p class="sub" style="margin:8px 0 16px">Show this code and your ID card at the venue. Find it under My bookings.</p><button class="btn" onclick="dlg.close()">Done</button></div>`;
}

// ---------- Admin panel ----------
function openAdm(){
 if(!me()||!me().admin)return;
 $('#adm').innerHTML=`<div class="who"><h3>Admin panel</h3><button class="btn alt sm" data-act="admx">Close</button></div><p class="sub" id="admSum"></p>
 <div class="tabs"><button data-act="tab" data-tab="bookings" aria-pressed="${adminTab==='bookings'}">Bookings</button><button data-act="tab" data-tab="students" aria-pressed="${adminTab==='students'}">Students</button></div>
 ${adminTab==='bookings'?`<div class="filters"><input id="aq" placeholder="Search name, reg no. or code" aria-label="Search"><input id="ad" type="date" aria-label="Date"><select id="as" aria-label="Status"><option value="">All statuses</option><option value="booked">Booked</option><option value="done">Done</option><option value="cancelled">Cancelled</option></select><button class="btn alt sm" data-act="csv">Download CSV</button></div>`:''}
 <div class="tw" id="admBody"></div>`;
 if(!$('#adm').open)$('#adm').showModal();admBody();
}
const admRows=()=>{
 const q=($('#aq')?$('#aq').value:'').toLowerCase(),d=$('#ad')?$('#ad').value:'',s=$('#as')?$('#as').value:'';
 return B.filter(b=>(!q||(b.name+b.sid+b.code).toLowerCase().includes(q))&&(!d||b.date===d)&&(!s||stat(b).toLowerCase().startsWith(s))).sort((a,b)=>key(a)<key(b)?1:-1)};
function admBody(){
 $('#admSum').textContent=`${B.filter(live).length} active bookings · ${B.length} in total · ${U.length} students`;
 if(adminTab==='students'){$('#admBody').innerHTML=`<table><tr><th>Name</th><th>Reg. no.</th><th>Department</th><th>Mobile</th><th>Joined</th><th>Bookings</th></tr>${U.map(u=>`<tr><td>${esc(u.name)}</td><td>${u.reg}</td><td>${esc(u.dept)}</td><td>${esc(u.phone)}</td><td>${$d(u.joined)}</td><td>${B.filter(b=>b.sid===u.reg&&live(b)).length}</td></tr>`).join('')||'<tr><td colspan="6">No students have signed up yet.</td></tr>'}</table>`;return}
 const rows=admRows();
 $('#admBody').innerHTML=`<table><tr><th>Code</th><th>Name</th><th>Reg. no.</th><th>Dept</th><th>Mobile</th><th>Field</th><th>Date</th><th>Time</th><th>Booked on</th><th>Status</th><th></th></tr>${rows.map(b=>`<tr><td>${b.code}</td><td>${esc(b.name)}</td><td>${b.sid}</td><td>${esc(b.dept)}</td><td>${esc(b.phone)}</td><td>${esc(b.sport)} (${where(b)})</td><td>${b.date}</td><td>${rng(b.h)}</td><td>${$d(b.createdAt)}</td><td>${badge(b)}</td><td>${live(b)?`<button class="btn alt sm" data-cancel="${b.code+b.h}">Cancel</button>`:''}</td></tr>`).join('')||'<tr><td colspan="11">No bookings match.</td></tr>'}</table>`;
}
document.addEventListener('input',e=>{if(['aq','ad','as'].includes(e.target.id))admBody()});
function csv(){
 const q=v=>'"'+String(v??'').replace(/"/g,'""')+'"',head=['Code','Name','Reg no','Dept','Mobile','Field','Zone','Date','Time','Booked on','Status'];
 const out=[head.map(q).join(',')].concat(admRows().map(b=>[b.code,b.name,b.sid,b.dept,b.phone,b.sport,where(b),b.date,rng(b.h),b.createdAt,stat(b)].map(q).join(',')));
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([out.join('\n')],{type:'text/csv'}));a.download='uap-playdeck-bookings.csv';a.click();
}
refresh();renderDates();
